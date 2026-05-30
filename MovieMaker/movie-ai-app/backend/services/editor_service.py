import asyncio
from pathlib import Path
from datetime import datetime


_GRADES = {
    "teal_orange": {"teal": (0, 128, 128), "orange": (255, 128, 0)},
    "cool_blue": {"teal": (0, 100, 200), "orange": (150, 200, 255)},
    "warm_golden": {"teal": (200, 150, 50), "orange": (255, 200, 100)},
    "desaturated": {"teal": (128, 128, 128), "orange": (180, 160, 140)},
    "none": None,
}


class EditorService:
    def __init__(self):
        self.output_dir = Path("output/final")
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self._jobs: dict[str, dict] = {}

    def get_job_status(self, job_id: str) -> dict | None:
        return self._jobs.get(job_id)

    async def assemble(
        self,
        job_id: str,
        clips: list,
        voice: dict | None,
        music: dict | None,
        transition: str,
        color_grade: str,
        subtitles: list,
        resolution: str,
        fps: int,
        output_filename: str,
    ):
        self._jobs[job_id] = {
            "job_id": job_id,
            "status": "processing",
            "progress": 0,
            "started_at": datetime.utcnow().isoformat(),
        }

        try:
            loop = asyncio.get_event_loop()
            out_path = self.output_dir / f"{output_filename}_{job_id}.mp4"

            await loop.run_in_executor(
                None,
                lambda: self._run_assembly(
                    out_path, clips, voice, music, transition,
                    color_grade, subtitles, resolution, fps, job_id,
                ),
            )

            size_mb = round(out_path.stat().st_size / 1024 / 1024, 2) if out_path.exists() else 0
            self._jobs[job_id].update({
                "status": "complete",
                "progress": 100,
                "filename": out_path.name,
                "url": f"/static/final/{out_path.name}",
                "size_mb": size_mb,
                "completed_at": datetime.utcnow().isoformat(),
            })

        except Exception as e:
            self._jobs[job_id].update({
                "status": "error",
                "error": str(e),
                "completed_at": datetime.utcnow().isoformat(),
            })

    def _run_assembly(
        self, out_path, clips, voice, music, transition,
        color_grade, subtitles, resolution, fps, job_id,
    ):
        from moviepy.editor import (
            VideoFileClip, AudioFileClip, CompositeAudioClip,
            concatenate_videoclips, TextClip, CompositeVideoClip,
        )
        import numpy as np

        res_map = {"1080p": (1920, 1080), "720p": (1280, 720), "480p": (854, 480)}
        target_w, target_h = res_map.get(resolution, (1920, 1080))

        video_clips = []
        for c in clips:
            path = Path(c["path"])
            if not path.exists():
                continue
            clip = VideoFileClip(str(path))
            if c.get("trim_start") or c.get("trim_end"):
                clip = clip.subclip(c.get("trim_start", 0), c.get("trim_end"))
            clip = clip.resize((target_w, target_h)).set_fps(fps)
            video_clips.append(clip)

        if not video_clips:
            raise ValueError("No valid clips to assemble")

        if transition == "dissolve" and len(video_clips) > 1:
            from moviepy.video.fx.fadein import fadein
            from moviepy.video.fx.fadeout import fadeout
            blended = []
            for i, clip in enumerate(video_clips):
                dur = clip.duration
                clip = clip.fx(fadeout, min(0.5, dur * 0.1))
                if i > 0:
                    clip = clip.fx(fadein, min(0.5, dur * 0.1))
                blended.append(clip)
            video_clips = blended

        final = concatenate_videoclips(video_clips, method="compose")

        if color_grade != "none" and color_grade in _GRADES:
            final = final.fl_image(lambda f: self._apply_grade(f, color_grade))

        audio_tracks = []
        if voice:
            vpath = Path(voice["path"])
            if vpath.exists():
                va = AudioFileClip(str(vpath)).volumex(voice.get("volume", 1.0))
                audio_tracks.append(va)
        if music:
            mpath = Path(music["path"])
            if mpath.exists():
                ma = AudioFileClip(str(mpath)).volumex(music.get("volume", 0.3))
                ma = ma.subclip(0, min(ma.duration, final.duration))
                audio_tracks.append(ma)
        if audio_tracks:
            composite_audio = CompositeAudioClip(audio_tracks)
            final = final.set_audio(composite_audio)

        subtitle_clips = []
        for sub in subtitles:
            try:
                txt = TextClip(
                    sub["text"],
                    fontsize=36,
                    color="white",
                    stroke_color="black",
                    stroke_width=2,
                    method="caption",
                    size=(target_w - 80, None),
                ).set_start(sub["start"]).set_end(sub["end"]).set_position(("center", target_h - 100))
                subtitle_clips.append(txt)
            except Exception:
                pass

        if subtitle_clips:
            final = CompositeVideoClip([final] + subtitle_clips)

        final.write_videofile(
            str(out_path),
            fps=fps,
            codec="libx264",
            audio_codec="aac",
            temp_audiofile="temp_audio.m4a",
            remove_temp=True,
            threads=4,
            verbose=False,
            logger=None,
        )

        for clip in video_clips:
            clip.close()

    def _apply_grade(self, frame, grade_name: str):
        import numpy as np

        colors = _GRADES.get(grade_name)
        if not colors:
            return frame

        result = frame.astype(np.float32)
        r, g, b = result[:, :, 0], result[:, :, 1], result[:, :, 2]

        teal = colors["teal"]
        orange = colors["orange"]

        shadows_mask = (r + g + b) / 3 < 128
        highlights_mask = ~shadows_mask

        result[:, :, 0] = np.where(shadows_mask, r * 0.9 + teal[0] * 0.1, r * 0.9 + orange[0] * 0.1)
        result[:, :, 1] = np.where(shadows_mask, g * 0.9 + teal[1] * 0.1, g * 0.9 + orange[1] * 0.1)
        result[:, :, 2] = np.where(shadows_mask, b * 0.9 + teal[2] * 0.1, b * 0.9 + orange[2] * 0.1)

        return np.clip(result, 0, 255).astype(np.uint8)
