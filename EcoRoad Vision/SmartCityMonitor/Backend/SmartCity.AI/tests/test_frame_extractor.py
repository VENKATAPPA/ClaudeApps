import io
import numpy as np
import pytest
from PIL import Image

from detection.frame_extractor import FrameExtractor


@pytest.fixture
def extractor():
    return FrameExtractor(target_fps=1, blur_threshold=50.0, similarity_threshold=0.95)


def make_frame(brightness: int = 128, noise: bool = True) -> np.ndarray:
    arr = np.ones((480, 640, 3), dtype=np.uint8) * brightness
    if noise:
        arr += np.random.randint(0, 30, arr.shape, dtype=np.uint8)
    return arr


def test_bright_frame_passes(extractor):
    frame = make_frame(brightness=150)
    assert extractor.is_quality_frame(frame) is True


def test_dark_frame_rejected(extractor):
    dark = make_frame(brightness=5, noise=False)
    assert extractor.is_quality_frame(dark) is False


def test_blurry_frame_rejected(extractor):
    # Uniform flat image has zero Laplacian variance → blurry
    flat = np.zeros((480, 640, 3), dtype=np.uint8) + 100
    assert extractor.is_quality_frame(flat) is False


def test_distinct_frames_not_similar(extractor):
    frame_a = make_frame(brightness=100)
    frame_b = make_frame(brightness=200)
    assert extractor.are_similar(frame_a, frame_b) is False


def test_identical_frames_are_similar(extractor):
    frame = make_frame(brightness=128, noise=False)
    assert extractor.are_similar(frame, frame) is True


def test_should_process_skips_duplicate(extractor):
    frame = make_frame(brightness=150)
    # First frame always processed
    assert extractor.should_process(frame, frame_idx=0) is True
    # Same frame again should be skipped
    assert extractor.should_process(frame, frame_idx=1) is False


def test_should_process_accepts_new_frame(extractor):
    frame_a = make_frame(brightness=100)
    frame_b = make_frame(brightness=210)
    extractor.should_process(frame_a, frame_idx=0)
    assert extractor.should_process(frame_b, frame_idx=30) is True
