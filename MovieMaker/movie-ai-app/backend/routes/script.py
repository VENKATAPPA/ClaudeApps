import os
from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse, FileResponse
from pydantic import BaseModel

from services.script_service import ScriptService

router = APIRouter(prefix="/script", tags=["Script"])
_service = ScriptService()


class ScriptRequest(BaseModel):
    title: str
    genre: str = "Drama"
    premise: str
    scene_count: int = 10
    tone: str = "Emotional"


@router.post("/generate")
async def generate_script(req: ScriptRequest):
    """Stream screenplay generation token-by-token via Ollama."""
    try:
        gen = _service.stream_generate(
            title=req.title,
            genre=req.genre,
            premise=req.premise,
            scene_count=req.scene_count,
            tone=req.tone,
        )
        word_count_estimate = req.scene_count * 200
        runtime_estimate = round(word_count_estimate / 130)  # ~130 wpm average page

        return StreamingResponse(
            gen,
            media_type="text/plain",
            headers={
                "X-Estimated-Words": str(word_count_estimate),
                "X-Estimated-Runtime-Min": str(runtime_estimate),
                "X-Script-Title": req.title,
                "Cache-Control": "no-cache",
            },
        )
    except ConnectionError as exc:
        raise HTTPException(
            status_code=503,
            detail={
                "error": str(exc),
                "fix": "Install Ollama from https://ollama.ai then run: ollama pull llama3",
            },
        )


@router.get("/{title}")
async def get_script(title: str):
    """Return a previously generated script file."""
    safe = title.replace(" ", "_").replace("/", "_")
    path = Path(f"output/scripts/{safe}.txt")
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Script '{title}' not found")
    return FileResponse(path, media_type="text/plain", filename=f"{safe}.txt")


@router.get("/")
async def list_scripts():
    """List all saved scripts."""
    scripts_dir = Path("output/scripts")
    files = [
        {"title": f.stem.replace("_", " "), "filename": f.name, "size_kb": round(f.stat().st_size / 1024, 1)}
        for f in scripts_dir.glob("*.txt")
    ]
    return {"scripts": sorted(files, key=lambda x: x["title"])}
