"""
Pre-download all required models to local cache.
Run once before starting the app:
    python backend/scripts/download_models.py
"""
import os
import sys

SD_MODEL = os.getenv("SD_MODEL", "runwayml/stable-diffusion-v1-5")
ANIMATEDIFF_ADAPTER = os.getenv("ANIMATEDIFF_ADAPTER", "guoyww/animatediff-motion-adapter-v1-5-3")
TTS_MODEL = "tts_models/en/ljspeech/tacotron2-DDC"
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3")


def download_stable_diffusion():
    print(f"[1/4] Downloading Stable Diffusion: {SD_MODEL}")
    try:
        import torch
        from diffusers import StableDiffusionPipeline
        dtype = torch.float16 if torch.cuda.is_available() else torch.float32
        pipe = StableDiffusionPipeline.from_pretrained(SD_MODEL, torch_dtype=dtype, safety_checker=None)
        print(f"      ✓ Stable Diffusion downloaded ({SD_MODEL})")
    except Exception as e:
        print(f"      ✗ Failed: {e}", file=sys.stderr)


def download_animatediff():
    print(f"[2/4] Downloading AnimateDiff adapter: {ANIMATEDIFF_ADAPTER}")
    try:
        from diffusers import MotionAdapter
        import torch
        dtype = torch.float16 if torch.cuda.is_available() else torch.float32
        adapter = MotionAdapter.from_pretrained(ANIMATEDIFF_ADAPTER, torch_dtype=dtype)
        print(f"      ✓ AnimateDiff adapter downloaded")
    except Exception as e:
        print(f"      ✗ Failed: {e}", file=sys.stderr)


def download_tts():
    print(f"[3/4] Downloading Coqui TTS model: {TTS_MODEL}")
    try:
        from TTS.api import TTS
        tts = TTS(model_name=TTS_MODEL, progress_bar=True)
        print(f"      ✓ TTS model downloaded")
    except Exception as e:
        print(f"      ✗ Failed: {e}", file=sys.stderr)


def pull_ollama_model():
    print(f"[4/4] Pulling Ollama model: {OLLAMA_MODEL}")
    try:
        import subprocess
        result = subprocess.run(["ollama", "pull", OLLAMA_MODEL], capture_output=False)
        if result.returncode == 0:
            print(f"      ✓ Ollama model pulled ({OLLAMA_MODEL})")
        else:
            print(f"      ✗ ollama pull returned {result.returncode}", file=sys.stderr)
    except FileNotFoundError:
        print("      ✗ ollama CLI not found. Install from https://ollama.com", file=sys.stderr)
    except Exception as e:
        print(f"      ✗ Failed: {e}", file=sys.stderr)


if __name__ == "__main__":
    print("=" * 60)
    print("MovieAI — Pre-downloading all AI models")
    print("=" * 60)
    import torch
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"Device: {device}")
    if device == "cuda":
        print(f"GPU: {torch.cuda.get_device_name(0)}")
    print()
    download_stable_diffusion()
    download_animatediff()
    download_tts()
    pull_ollama_model()
    print()
    print("=" * 60)
    print("All models downloaded. You can now start the app.")
    print("  Backend:  uvicorn main:app --reload --port 8000")
    print("  Frontend: npm start (in frontend/)")
    print("=" * 60)
