import io
import pytest
import numpy as np
from PIL import Image
from fastapi.testclient import TestClient
from unittest.mock import MagicMock, patch

from api.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def sample_image_bytes() -> bytes:
    """256×256 green JPEG in memory."""
    img = Image.fromarray(np.zeros((256, 256, 3), dtype=np.uint8) + 100)
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    return buf.read()


@pytest.fixture
def mock_detection_result():
    return [
        {
            "class": "Pothole",
            "confidence": 0.92,
            "severity": "High",
            "bbox": [10, 20, 100, 150],
        }
    ]


@pytest.fixture(autouse=True)
def patch_yolo(mock_detection_result):
    """Stub out YOLO model so tests don't require a real model file."""
    with patch("api.main.detector") as mock_detector:
        mock_detector.detect.return_value = mock_detection_result
        mock_detector.classes = [
            "Pothole", "RoadCrack", "Waterlogging", "GarbageDump",
            "BrokenStreetlight", "IllegalParking", "TreeFallen",
            "DamagedSignage", "SidewalkDamage", "ManholeCoverMissing",
            "DrainageIssue", "RoadObstruction", "GreeneryEncroachment", "AirPollutionSource",
        ]
        yield mock_detector
