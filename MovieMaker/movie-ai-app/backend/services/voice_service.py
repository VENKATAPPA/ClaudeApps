import os
import asyncio
from pathlib import Path


class VoiceService:
    _tts = None

    def __init__(self):
        self.output_dir = Path("output/audio")
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def _get_tts(self, model_name: str):
        from TTS.api import TTS
        if VoiceService._tts is None or VoiceService._tts.model_name != model_name:
            VoiceService._tts = TTS(model_name=model_name, progress_bar=False)
        return VoiceService._tts

    async def synthesize(
        self,
        text: str,
        model_name: str,
        speed: float,
        output_filename: str,
    ) -> dict:
        out_path = self.output_dir / f"{output_filename}.wav"

        loop = asyncio.get_event_loop()
        await loop.run_in_executor(
            None,
            lambda: self._get_tts(model_name).tts_to_file(
                text=text,
                file_path=str(out_path),
            ),
        )

        if speed != 1.0 and out_path.exists():
            await loop.run_in_executor(None, lambda: self._adjust_speed(out_path, speed))

        size_kb = round(out_path.stat().st_size / 1024, 1) if out_path.exists() else 0

        return {
            "filename": out_path.name,
            "url": f"/static/audio/{out_path.name}",
            "size_kb": size_kb,
            "text_length": len(text),
            "model": model_name,
            "speed": speed,
        }

    def _adjust_speed(self, path: Path, speed: float):
        import librosa
        import soundfile as sf

        y, sr = librosa.load(str(path), sr=None)
        y_stretched = librosa.effects.time_stretch(y, rate=speed)
        sf.write(str(path), y_stretched, sr)

    def list_models(self) -> list:
        try:
            from TTS.api import TTS
            manager = TTS().list_models()
            return manager.list_tts_models() if hasattr(manager, "list_tts_models") else []
        except Exception:
            return [
                "tts_models/en/ljspeech/tacotron2-DDC",
                "tts_models/en/ljspeech/glow-tts",
                "tts_models/en/vctk/vits",
                "tts_models/multilingual/multi-dataset/xtts_v2",
            ]
