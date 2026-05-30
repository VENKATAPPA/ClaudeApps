import os
import asyncio
from pathlib import Path
from typing import AsyncIterator


class ScriptService:
    def __init__(self):
        self.output_dir = Path("output/scripts")
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.model = os.getenv("OLLAMA_MODEL", "llama3")
        self.ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434")

    async def generate_stream(
        self,
        title: str,
        genre: str,
        premise: str,
        tone: str,
        scene_count: int,
    ) -> AsyncIterator[str]:
        import ollama

        prompt = f"""You are a professional screenplay writer. Write a complete movie screenplay.

TITLE: {title}
GENRE: {genre}
TONE: {tone}
PREMISE: {premise}
NUMBER OF SCENES: {scene_count}

Write a full {scene_count}-scene screenplay with:
- Proper screenplay format (INT./EXT. scene headings, action lines, dialogue)
- Compelling characters with distinct voices
- Vivid scene descriptions suitable for filming
- Natural flowing dialogue

Begin the screenplay now:"""

        full_text = []

        client = ollama.AsyncClient(host=self.ollama_url)
        async for chunk in await client.generate(model=self.model, prompt=prompt, stream=True):
            token = chunk.get("response", "")
            if token:
                full_text.append(token)
                yield token
            if chunk.get("done"):
                break

        script_path = self.output_dir / f"{self._sanitize(title)}.txt"
        script_path.write_text("".join(full_text), encoding="utf-8")

    def get_script_path(self, title: str) -> Path | None:
        path = self.output_dir / f"{self._sanitize(title)}.txt"
        return path if path.exists() else None

    def _sanitize(self, name: str) -> str:
        return "".join(c if c.isalnum() or c in " _-" else "_" for c in name).strip().replace(" ", "_")
