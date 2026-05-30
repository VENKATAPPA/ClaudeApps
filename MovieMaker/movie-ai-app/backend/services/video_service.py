import os
import asyncio
from pathlib import Path
from datetime import datetime


class VideoService:
    _adapter = None
    _pipe = None

    def __init__(self):
        self.output_dir = Path("output/video")
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self._jobs: dict[str, dict] = {}

    def _get_pipe(self):
        if VideoService._pipe is None:
            import torch
            from diffusers import AnimateDiffPipeline, MotionAdapter, EulerDiscreteScheduler
            from diffusers.utils import export_to_video
            from huggingface_hub import hf_hub_download

            device = "cuda" if torch.cuda.is_available() else "cpu"
            dtype = torch.float16 if device == "cuda" else torch.float32

            adapter_id = os.getenv("ANIMATEDIFF_ADAPTER", "guoyww/animatediff-motion-adapter-v1-5-3")
            sd_model = os.getenv("SD_MODEL", "runwayml/stable-diffusion-v1-5")

            adapter = MotionAdapter.from_pretrained(adapter_id, torch_dtype=dtype)
            pipe = AnimateDiffPipeline.from_pretrained(sd_model, motion_adapter=adapter, torch_dtype=dtype)
            pipe.scheduler = EulerDiscreteScheduler.from_config(
                pipe.scheduler.config, beta_schedule="linear", clip_sample=False
            )
            pipe = pipe.to(device)
            if device == "cuda":
                pipe.enable_attention_slicing()
            VideoService._pipe = pipe

        return VideoService._pipe

    def get_job_status(self, job_id: str) -> dict | None:
        return self._jobs.get(job_id)

    async def generate_clip(
        self,
        job_id: str,
        prompt: str,
        negative_prompt: str,
        num_frames: int,
        fps: int,
        width: int,
        height: int,
    ):
        from diffusers.utils import export_to_video

        self._jobs[job_id] = {
            "job_id": job_id,
            "status": "processing",
            "progress": 0,
            "started_at": datetime.utcnow().isoformat(),
        }

        try:
            out_path = self.output_dir / f"clip_{job_id}.mp4"
            loop = asyncio.get_event_loop()

            frames = await loop.run_in_executor(
                None,
                lambda: self._get_pipe()(
                    prompt=prompt,
                    negative_prompt=negative_prompt,
                    num_frames=num_frames,
                    num_inference_steps=20,
                    guidance_scale=7.5,
                    width=width,
                    height=height,
                ).frames[0],
            )

            await loop.run_in_executor(
                None,
                lambda: export_to_video(frames, str(out_path), fps=fps),
            )

            self._jobs[job_id].update({
                "status": "complete",
                "progress": 100,
                "filename": out_path.name,
                "url": f"/static/video/{out_path.name}",
                "completed_at": datetime.utcnow().isoformat(),
            })

        except Exception as e:
            self._jobs[job_id].update({
                "status": "error",
                "error": str(e),
                "completed_at": datetime.utcnow().isoformat(),
            })
