from pathlib import Path
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel

from services.voice_service import VoiceService

router = APIRouter(prefix="/voice", tags=["Voice"])
_service = VoiceService()


class VoiceRequest(BaseModel):
    text: str
    model_name: str = "tts_models/en/ljspeech/tacotron2-DDC"
    speed: float = 1.0
    output_filename: str = "narration"


@router.post("/synthesize")
async def synthesize_voice(req: VoiceRequest):
    """Synthesize speech from text using local TTS."""
    result = await _service.synthesize(
        text=req.text,
        model_name=req.model_name,
        speed=req.speed,
        output_filename=req.output_filename,
    )
    return result


@router.get("/models")
async def list_models():
    """Return all available local TTS models."""
    models = _service.list_models()
    return {"models": models}


@router.get("/{filename}")
async def get_audio(filename: str):
    """Stream audio file by filename."""
    path = Path(f"output/audio/{filename}")
    if not path.suffix:
        path = path.with_suffix(".wav")
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"Audio '{filename}' not found")
    return FileResponse(path, media_type="audio/wav", filename=path.name)


@router.get("/")
async def list_audio():
    """List all synthesized audio files."""
    audio_dir = Path("output/audio")
    files = [
        {"filename": f.name, "url": f"/static/audio/{f.name}", "size_kb": round(f.stat().st_size / 1024, 1)}
        for f in sorted(audio_dir.glob("*.wav"))
    ]
    return {"audio": files, "total": len(files)}
