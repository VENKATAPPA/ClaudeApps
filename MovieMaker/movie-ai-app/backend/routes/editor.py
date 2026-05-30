import uuid
from pathlib import Path
from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List, Optional

from services.editor_service import EditorService

router = APIRouter(prefix="/editor", tags=["Editor"])
_service = EditorService()


class ClipInput(BaseModel):
    path: str
    trim_start: float = 0.0
    trim_end: Optional[float] = None


class AudioTrack(BaseModel):
    path: str
    volume: float = 1.0


class SubtitleEntry(BaseModel):
    text: str
    start: float
    end: float


class AssembleRequest(BaseModel):
    clips: List[ClipInput]
    voice: Optional[AudioTrack] = None
    music: Optional[AudioTrack] = None
    transition: str = "dissolve"
    color_grade: str = "teal_orange"
    subtitles: List[SubtitleEntry] = []
    resolution: str = "1080p"
    fps: int = 24
    output_filename: str = "final_movie"


@router.post("/assemble")
async def assemble_movie(req: AssembleRequest, background_tasks: BackgroundTasks):
    """Assemble clips, audio, and subtitles into a final movie."""
    job_id = str(uuid.uuid4())[:8]
    background_tasks.add_task(
        _service.assemble,
        job_id=job_id,
        clips=[c.dict() for c in req.clips],
        voice=req.voice.dict() if req.voice else None,
        music=req.music.dict() if req.music else None,
        transition=req.transition,
        color_grade=req.color_grade,
        subtitles=[s.dict() for s in req.subtitles],
        resolution=req.resolution,
        fps=req.fps,
        output_filename=req.output_filename,
    )
    return {"job_id": job_id, "status": "processing", "message": "Assembly started"}


@router.get("/status/{job_id}")
async def get_status(job_id: str):
    """Poll assembly job progress."""
    status = _service.get_job_status(job_id)
    if status is None:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    return status


@router.get("/preview/{filename}")
async def preview_video(filename: str):
    """Stream the assembled movie for preview."""
    path = Path(f"output/final/{filename}")
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"'{filename}' not found in final output")
    return FileResponse(path, media_type="video/mp4", filename=filename)


@router.get("/list")
async def list_finals():
    """List all assembled movies."""
    final_dir = Path("output/final")
    movies = [
        {
            "filename": f.name,
            "url": f"/static/final/{f.name}",
            "size_mb": round(f.stat().st_size / 1024 / 1024, 2),
        }
        for f in sorted(final_dir.glob("*.mp4"))
    ]
    return {"movies": movies, "total": len(movies)}
