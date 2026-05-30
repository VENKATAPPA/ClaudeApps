"""
Smart frame extractor for video streams.
Extracts the most informative frames for AI analysis,
skipping blurry, dark, or redundant frames.
"""

import cv2
import numpy as np
import logging

logger = logging.getLogger(__name__)


class FrameExtractor:
    def __init__(
        self,
        fps_target: int = 2,
        blur_threshold: float = 100.0,
        similarity_threshold: float = 0.95,
        min_brightness: int = 40,
    ):
        self.fps_target = fps_target
        self.blur_threshold = blur_threshold
        self.similarity_threshold = similarity_threshold
        self.min_brightness = min_brightness
        self._prev_frame_gray: np.ndarray | None = None

    def extract_frames(self, video_path: str) -> list[np.ndarray]:
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            logger.error("Cannot open video: %s", video_path)
            return []

        video_fps = cap.get(cv2.CAP_PROP_FPS) or 30
        frame_interval = max(1, int(video_fps / self.fps_target))
        frames = []
        frame_idx = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                break
            if frame_idx % frame_interval == 0 and self._is_usable(frame):
                frames.append(frame.copy())
            frame_idx += 1

        cap.release()
        logger.info("Extracted %d usable frames from %d total", len(frames), frame_idx)
        return frames

    def extract_from_stream(self, frame: np.ndarray) -> bool:
        """Return True if this live frame should be sent for AI analysis."""
        return self._is_usable(frame)

    def _is_usable(self, frame: np.ndarray) -> bool:
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

        # Brightness check
        if gray.mean() < self.min_brightness:
            return False

        # Blur check (Laplacian variance)
        lap_var = cv2.Laplacian(gray, cv2.CV_64F).var()
        if lap_var < self.blur_threshold:
            return False

        # Similarity to previous frame
        if self._prev_frame_gray is not None:
            prev_resized = cv2.resize(self._prev_frame_gray, (gray.shape[1], gray.shape[0]))
            score = float(np.corrcoef(prev_resized.flatten(), gray.flatten())[0, 1])
            if score > self.similarity_threshold:
                return False

        self._prev_frame_gray = gray
        return True

    def reset(self) -> None:
        self._prev_frame_gray = None
