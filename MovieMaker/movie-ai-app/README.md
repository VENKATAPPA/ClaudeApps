# MovieAI — Local AI Movie Studio

A fully local, production-ready AI movie making application. No API keys. No cloud. Everything runs on your machine.

## Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI + Python 3.11 |
| Script AI | Ollama (llama3) |
| Storyboard | Stable Diffusion v1.5 |
| Voice | Coqui TTS |
| Video | AnimateDiff |
| Editor | MoviePy |
| Frontend | React 18 + React Router |
| Container | Docker Compose |

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- [Ollama](https://ollama.com) installed and running
- NVIDIA GPU recommended (8GB+ VRAM) — CPU works but is very slow for video

### 1. Download models (first time only)

```bash
cd movie-ai-app
pip install -r backend/requirements.txt
python backend/scripts/download_models.py
```

### 2. Start backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 3. Start frontend

```bash
cd frontend
npm install
npm start
```

App: http://localhost:3000

## Docker (with GPU)

```bash
docker compose up --build
```

Frontend: http://localhost:3000  
Backend: http://localhost:8000

## Features

### Pipeline (Full Auto)
Run the entire pipeline end-to-end: enter a title + premise and watch it go through all stages with live WebSocket progress updates.

### Script Generator
Streams a complete screenplay from Ollama (llama3) token by token. Downloads as `.txt`.

### Storyboard
Generates cinematic storyboard frames via Stable Diffusion. Supports single or batch generation with multiple visual styles and shot types.

### Voice Synthesis
Narration synthesis using Coqui TTS. Speed control (0.5x–2.0x), multiple models, in-browser playback.

### Video Clips
Animated video clips via AnimateDiff. Background job processing with polling. GPU strongly recommended.

### Video Editor
Assemble clips, mix audio (voice + music), apply color grades, add subtitles, and export final movie via MoviePy.

## Output Directory

```
backend/output/
├── scripts/       # Generated screenplays (.txt)
├── storyboard/    # Storyboard frames (.png)
├── audio/         # Voice narration (.wav)
├── video/         # Generated clips (.mp4)
└── final/         # Assembled movies (.mp4)
```

All output files are served statically at `http://localhost:8000/static/`.

## Hardware Recommendations

| Task | Minimum | Recommended |
|---|---|---|
| Script (Ollama) | 8GB RAM | 16GB RAM |
| Storyboard (SD) | 4GB VRAM | 8GB VRAM |
| Video (AnimateDiff) | 8GB VRAM | 16GB VRAM |
| Assembly (MoviePy) | CPU only | CPU only |
