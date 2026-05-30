import asyncio
from datetime import datetime
from collections import defaultdict

from services.script_service import ScriptService
from services.storyboard_service import StoryboardService
from services.voice_service import VoiceService
from services.video_service import VideoService
from services.editor_service import EditorService


class PipelineService:
    def __init__(self):
        self._messages: dict[str, list] = {}
        self._jobs: dict[str, dict] = {}
        self._script = ScriptService()
        self._storyboard = StoryboardService()
        self._voice = VoiceService()
        self._video = VideoService()
        self._editor = EditorService()

    def get_messages(self, job_id: str) -> list | None:
        return self._messages.get(job_id)

    def list_jobs(self) -> list:
        return [
            {"job_id": jid, **info}
            for jid, info in self._jobs.items()
        ]

    def get_job(self, job_id: str) -> dict | None:
        job = self._jobs.get(job_id)
        if job is None:
            return None
        return {**job, "messages": self._messages.get(job_id, [])}

    def _push(self, job_id: str, step: str, message: str, status: str = "progress", data: dict = None):
        msg = {
            "job_id": job_id,
            "step": step,
            "message": message,
            "status": status,
            "timestamp": datetime.utcnow().isoformat(),
        }
        if data:
            msg.update(data)
        self._messages[job_id].append(msg)

    async def run(
        self,
        job_id: str,
        title: str,
        genre: str,
        premise: str,
        tone: str,
        scene_count: int,
        voice_text: str,
    ):
        self._messages[job_id] = []
        self._jobs[job_id] = {
            "job_id": job_id,
            "title": title,
            "started_at": datetime.utcnow().isoformat(),
            "status": "running",
        }

        storyboard_paths = []
        voice_path = None
        video_paths = []

        try:
            # Step 1: Generate script
            self._push(job_id, "script", "Generating screenplay with Ollama...", "progress")
            script_text = []
            async for token in self._script.generate_stream(title, genre, premise, tone, scene_count):
                script_text.append(token)
            full_script = "".join(script_text)
            self._push(job_id, "script", f"Screenplay complete ({len(full_script)} chars)", "step_done",
                       {"script_preview": full_script[:500]})

            # Step 2: Generate storyboard frames
            self._push(job_id, "storyboard", f"Generating {scene_count} storyboard frames...", "progress")
            scene_lines = [l.strip() for l in full_script.split("\n") if l.strip() and not l.startswith("#")]
            for i in range(scene_count):
                desc = scene_lines[i * max(1, len(scene_lines) // scene_count)] if scene_lines else f"Scene {i+1} of {title}"
                desc = desc[:200]
                try:
                    result = await self._storyboard.generate_frame(
                        scene_description=desc,
                        style="Cinematic Realism",
                        shot_type="Wide / Establishing",
                        scene_index=i,
                    )
                    storyboard_paths.append(result["url"])
                    self._push(job_id, "storyboard", f"Frame {i+1}/{scene_count} done", "progress",
                               {"frame_url": result["url"]})
                except Exception as e:
                    self._push(job_id, "storyboard", f"Frame {i+1} failed: {e}", "warning")

            self._push(job_id, "storyboard", "Storyboard complete", "step_done",
                       {"frame_urls": storyboard_paths})

            # Step 3: Synthesize voice
            self._push(job_id, "voice", "Synthesizing voiceover...", "progress")
            try:
                voice_result = await self._voice.synthesize(
                    text=voice_text,
                    model_name="tts_models/en/ljspeech/tacotron2-DDC",
                    speed=1.0,
                    output_filename=f"narration_{job_id}",
                )
                voice_path = f"output/audio/{voice_result['filename']}"
                self._push(job_id, "voice", "Voiceover complete", "step_done",
                           {"audio_url": voice_result["url"]})
            except Exception as e:
                self._push(job_id, "voice", f"Voice synthesis failed: {e}", "warning")

            # Step 4: Generate video clips
            self._push(job_id, "video", f"Generating {min(scene_count, 3)} video clips (this may take a while)...", "progress")
            video_job_ids = []
            for i in range(min(scene_count, 3)):
                desc = scene_lines[i * max(1, len(scene_lines) // scene_count)] if scene_lines else f"Scene {i+1}"
                vid_job_id = f"{job_id}_v{i}"
                asyncio.create_task(self._video.generate_clip(
                    job_id=vid_job_id,
                    prompt=desc[:200],
                    negative_prompt="blurry, low quality, watermark, text, ugly",
                    num_frames=16,
                    fps=8,
                    width=512,
                    height=288,
                ))
                video_job_ids.append(vid_job_id)

            for attempt in range(120):
                await asyncio.sleep(5)
                done_count = sum(
                    1 for jid in video_job_ids
                    if self._video.get_job_status(jid) and
                       self._video.get_job_status(jid).get("status") in ("complete", "error")
                )
                self._push(job_id, "video", f"Clips ready: {done_count}/{len(video_job_ids)}", "progress")
                if done_count == len(video_job_ids):
                    break

            for jid in video_job_ids:
                status = self._video.get_job_status(jid)
                if status and status.get("status") == "complete" and status.get("filename"):
                    video_paths.append(f"output/video/{status['filename']}")

            self._push(job_id, "video", f"Video generation complete: {len(video_paths)} clips", "step_done",
                       {"clip_count": len(video_paths)})

            # Step 5: Assemble final movie
            self._push(job_id, "assembly", "Assembling final movie...", "progress")
            clips = [{"path": p} for p in video_paths if p]

            if clips:
                assembly_job = f"{job_id}_final"
                voice_track = {"path": voice_path, "volume": 1.0} if voice_path else None
                await self._editor.assemble(
                    job_id=assembly_job,
                    clips=clips,
                    voice=voice_track,
                    music=None,
                    transition="dissolve",
                    color_grade="teal_orange",
                    subtitles=[],
                    resolution="720p",
                    fps=24,
                    output_filename=f"movie_{job_id}",
                )

                for attempt in range(60):
                    await asyncio.sleep(5)
                    status = self._editor.get_job_status(assembly_job)
                    if status and status.get("status") in ("complete", "error"):
                        break

                final_status = self._editor.get_job_status(assembly_job)
                if final_status and final_status.get("status") == "complete":
                    self._push(job_id, "assembly", "Assembly complete!", "step_done",
                               {"movie_url": final_status.get("url"), "size_mb": final_status.get("size_mb")})
                    self._jobs[job_id]["movie_url"] = final_status.get("url")
                else:
                    self._push(job_id, "assembly", "Assembly failed or timed out", "warning")
            else:
                self._push(job_id, "assembly", "No video clips to assemble — skipped", "warning")

            # Step 6: Done
            self._jobs[job_id]["status"] = "complete"
            self._jobs[job_id]["completed_at"] = datetime.utcnow().isoformat()
            self._push(job_id, "done", f"Pipeline complete for '{title}'", "complete",
                       {"storyboard_frames": storyboard_paths, "video_clips": video_paths})

        except Exception as e:
            self._jobs[job_id]["status"] = "error"
            self._jobs[job_id]["error"] = str(e)
            self._push(job_id, "error", f"Pipeline failed: {e}", "error")
