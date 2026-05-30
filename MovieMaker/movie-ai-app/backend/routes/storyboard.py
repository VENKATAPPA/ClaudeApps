from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import List

from services.storyboard_service import StoryboardService

router = APIRouter(prefix="/storyboard", tags=["Storyboard"])
_service = StoryboardService()


class StoryboardRequest(BaseModel):
    scene_description: str
    style: str = "Cinematic Realism"
    shot_type: str = "Wide / Establishing"
    scene_index: int = 0


class BatchStoryboardRequest(BaseModel):
    scenes: List[StoryboardRequest]


@router.post("/generate")
async def generate_frame(req: StoryboardRequest):
    """Generate a single storyboard frame for a scene."""
    result = await _service.generate_frame(
        scene_description=req.scene_description,
        style=req.style,
        shot_type=req.shot_type,
        scene_index=req.scene_index,
    )
    return result


@router.post("/batch")
async def batch_generate(req: BatchStoryboardRequest):
    """Generate storyboard frames for multiple scenes."""
    frames = []
    for scene in req.scenes:
        result = await _service.generate_frame(
            scene_description=scene.scene_description,
            style=scene.style,
            shot_type=scene.shot_type,
            scene_index=scene.scene_index,
        )
        frames.append(result)
    return {"frames": frames, "total": len(frames)}


@router.get("/{scene_index}")
async def get_frame(scene_index: int):
    """Return a storyboard frame image by scene index."""
    path = Path(f"output/storyboard/scene_{scene_index:02d}.png")
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Frame {scene_index} not found")
    return FileResponse(path, media_type="image/png")


@router.get("/")
async def list_frames():
    """List all generated storyboard frames."""
    frames_dir = Path("output/storyboard")
    frames = [
        {"scene_index": int(f.stem.split("_")[1]), "filename": f.name, "url": f"/static/storyboard/{f.name}"}
        for f in sorted(frames_dir.glob("scene_*.png"))
    ]
    return {"frames": frames, "total": len(frames)}
