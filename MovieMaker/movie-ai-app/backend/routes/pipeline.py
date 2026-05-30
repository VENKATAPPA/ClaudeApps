import uuid
import asyncio
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, BackgroundTasks, HTTPException
from pydantic import BaseModel

from services.pipeline_service import PipelineService

router = APIRouter(prefix="/pipeline", tags=["Pipeline"])
_service = PipelineService()


class PipelineRequest(BaseModel):
    title: str
    genre: str = "Drama"
    premise: str
    tone: str = "Emotional"
    scene_count: int = 5
    voice_text: str = ""


@router.post("/run")
async def run_pipeline(req: PipelineRequest, background_tasks: BackgroundTasks):
    """Start a full pipeline run. Poll progress via WebSocket."""
    job_id = str(uuid.uuid4())[:8]
    background_tasks.add_task(
        _service.run,
        job_id=job_id,
        title=req.title,
        genre=req.genre,
        premise=req.premise,
        tone=req.tone,
        scene_count=req.scene_count,
        voice_text=req.voice_text or f"Now presenting: {req.title}. {req.premise}",
    )
    return {"job_id": job_id, "status": "started", "ws_url": f"ws://localhost:8000/api/pipeline/ws/{job_id}"}


@router.websocket("/ws/{job_id}")
async def pipeline_ws(websocket: WebSocket, job_id: str):
    """Stream pipeline progress events over WebSocket."""
    await websocket.accept()
    try:
        last_idx = 0
        while True:
            messages = _service.get_messages(job_id)
            if messages is None:
                await websocket.send_json({"error": f"Job {job_id} not found"})
                break

            for msg in messages[last_idx:]:
                await websocket.send_json(msg)
                last_idx += 1

            if messages and messages[-1].get("status") in ("complete", "error"):
                break

            await asyncio.sleep(0.5)
    except WebSocketDisconnect:
        pass
    finally:
        await websocket.close()


@router.get("/jobs")
async def list_jobs():
    """Return all past pipeline runs."""
    return {"jobs": _service.list_jobs()}


@router.get("/jobs/{job_id}")
async def get_job(job_id: str):
    """Return details of a specific pipeline run."""
    job = _service.get_job(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail=f"Job {job_id} not found")
    return job
