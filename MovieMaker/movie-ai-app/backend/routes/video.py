import uuid
from pathlib import Path
from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional

from services.video_service import VideoService

router = APIRouter(prefix="/video", tags=["Video"])
_service = VideoService()


class VideoRequest(BaseModel):
    prompt: str
    negative_prompt: str = "blurry, low quality, watermark, text, ugly, distorted"
    num_frames: int = 16
    fps: int = 8
    width: int = 512
    height: int = 288
    model: str = "animatediff"


@router.post("/generate")
async def generate_video(req: VideoRequest, background_tasks: BackgroundTasks):
    """Start async video clip generation. Returns job_id to poll."""
    job_id = str(uuid.uuid4())[:8]
    background_tasks.add_task(
        _service.generate_clip,
        job_id=job_id,
        prompt=req.prompt,
        negative_prompt=req.negative_prompt,
        num_frames=req.num_frames,
        fps=req.fps,
        width=req.width,
        height=req.height,
    )
    return {"job_id": job_id, "status": "processing", "message": "Video generation started"}


@router.get("/status/{job_id}")
async def get_status(job_id: str):
    """Poll generation progress for a job."""
    status = _service.get_job_status(job_id)
    if status is None:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    return status


@router.get("/list")
async def list_videos():
    """List all generated video clips."""
    video_dir = Path("output/video")
    clips = []
    for f in sorted(video_dir.glob("*.mp4")):
        job_id = f.stem.replace("clip_", "")
        clips.append({
            "job_id": job_id,
            "filename": f.name,
            "url": f"/static/video/{f.name}",
            "size_mb": round(f.stat().st_size / 1024 / 1024, 2),
        })
    return {"clips": clips, "total": len(clips)}


@router.get("/{filename}")
async def stream_video(filename: str):
    """Stream a generated video clip."""
    path = Path(f"output/video/{filename}")
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Video '{filename}' not found")
    return FileResponse(path, media_type="video/mp4", filename=filename)
