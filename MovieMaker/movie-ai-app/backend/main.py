import logging
from pathlib import Path
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI

try:
    import torch
    _TORCH_AVAILABLE = True
except ImportError:
    _TORCH_AVAILABLE = False
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routes import script, storyboard, voice, video, editor, pipeline

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

for subdir in ["scripts", "storyboard", "audio", "video", "final"]:
    Path(f"output/{subdir}").mkdir(parents=True, exist_ok=True)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("=" * 55)
    logger.info("  Movie AI App — local AI, zero cloud")
    logger.info("=" * 55)

    if _TORCH_AVAILABLE and torch.cuda.is_available():
        gpu = torch.cuda.get_device_name(0)
        vram = torch.cuda.get_device_properties(0).total_memory / 1024 ** 3
        logger.info(f"GPU  : {gpu}  ({vram:.1f} GB VRAM)")
    elif _TORCH_AVAILABLE:
        logger.warning("GPU  : not found — running on CPU (slow)")
    else:
        logger.warning("GPU  : torch not installed — AI features need: pip install torch")

    try:
        import ollama
        info = ollama.list()
        names = [m["name"] for m in info.get("models", [])]
        logger.info(f"Ollama models : {', '.join(names) if names else 'none (run: ollama pull llama3)'}")
    except Exception as exc:
        logger.warning(f"Ollama : unavailable ({exc})")
        logger.warning("        Install from https://ollama.ai then: ollama pull llama3")

    logger.info("Docs  : http://localhost:8000/docs")
    logger.info("=" * 55)
    yield
    logger.info("Movie AI App stopped.")


app = FastAPI(
    title="Movie AI App",
    description="Production-ready local AI movie creation — zero cloud, zero API keys",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="output"), name="static")

app.include_router(script.router,     prefix="/api")
app.include_router(storyboard.router, prefix="/api")
app.include_router(voice.router,      prefix="/api")
app.include_router(video.router,      prefix="/api")
app.include_router(editor.router,     prefix="/api")
app.include_router(pipeline.router,   prefix="/api")


@app.get("/")
async def root():
    gpu = "CPU"
    if _TORCH_AVAILABLE and torch.cuda.is_available():
        gpu = torch.cuda.get_device_name(0)
    return {
        "status": "running",
        "gpu": gpu,
        "docs": "http://localhost:8000/docs",
    }


@app.get("/health")
async def health():
    gpu_available = _TORCH_AVAILABLE and torch.cuda.is_available()
    return {
        "status": "ok",
        "gpu_available": gpu_available,
        "cuda_device_count": torch.cuda.device_count() if gpu_available else 0,
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
