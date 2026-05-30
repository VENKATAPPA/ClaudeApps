import os
import asyncio
from pathlib import Path


class StoryboardService:
    _pipe = None

    def __init__(self):
        self.output_dir = Path("output/storyboard")
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.model_id = os.getenv("SD_MODEL", "runwayml/stable-diffusion-v1-5")

    def _get_pipe(self):
        if StoryboardService._pipe is None:
            import torch
            from diffusers import StableDiffusionPipeline

            device = "cuda" if torch.cuda.is_available() else "cpu"
            dtype = torch.float16 if device == "cuda" else torch.float32

            pipe = StableDiffusionPipeline.from_pretrained(
                self.model_id,
                torch_dtype=dtype,
                safety_checker=None,
                requires_safety_checker=False,
            )
            pipe = pipe.to(device)
            if device == "cuda":
                pipe.enable_attention_slicing()
            StoryboardService._pipe = pipe

        return StoryboardService._pipe

    async def generate_frame(
        self,
        scene_description: str,
        style: str,
        shot_type: str,
        scene_index: int,
    ) -> dict:
        out_path = self.output_dir / f"scene_{scene_index:02d}.png"

        shot_map = {
            "Wide / Establishing": "wide establishing shot",
            "Medium Shot": "medium shot",
            "Close-Up": "close-up shot",
            "Over-the-Shoulder": "over-the-shoulder shot",
            "Low Angle": "low angle shot",
            "High Angle": "high angle shot",
            "Dutch Angle": "dutch angle shot",
        }
        style_map = {
            "Cinematic Realism": "cinematic, photorealistic, film still, 8k, dramatic lighting",
            "Anime": "anime style, vibrant colors, detailed, studio quality",
            "Noir": "film noir, black and white, high contrast, dramatic shadows",
            "Watercolor": "watercolor painting, artistic, soft colors, illustrated",
            "Sketch": "pencil sketch, storyboard style, black and white illustration",
        }

        shot_str = shot_map.get(shot_type, "medium shot")
        style_str = style_map.get(style, "cinematic, photorealistic")
        prompt = f"{scene_description}, {shot_str}, {style_str}, professional storyboard frame"
        negative = "text, watermark, logo, blur, low quality, distorted, ugly, duplicate"

        loop = asyncio.get_event_loop()
        image = await loop.run_in_executor(
            None,
            lambda: self._get_pipe()(
                prompt=prompt,
                negative_prompt=negative,
                num_inference_steps=25,
                guidance_scale=7.5,
                width=768,
                height=432,
            ).images[0],
        )
        image.save(out_path)

        return {
            "scene_index": scene_index,
            "filename": out_path.name,
            "url": f"/static/storyboard/{out_path.name}",
            "prompt": prompt,
            "style": style,
            "shot_type": shot_type,
        }
