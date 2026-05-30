import pytest


def test_health_endpoint(client):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert "model_loaded" in data


def test_classes_endpoint(client, patch_yolo):
    resp = client.get("/api/classes")
    assert resp.status_code == 200
    data = resp.json()
    assert "classes" in data
    assert len(data["classes"]) == 14


def test_detect_single_image(client, sample_image_bytes):
    resp = client.post(
        "/api/detect",
        files={"file": ("test.jpg", sample_image_bytes, "image/jpeg")},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert "detections" in data
    assert "processingTimeMs" in data
    assert isinstance(data["detections"], list)


def test_detect_returns_detection_fields(client, sample_image_bytes):
    resp = client.post(
        "/api/detect",
        files={"file": ("frame.jpg", sample_image_bytes, "image/jpeg")},
    )
    assert resp.status_code == 200
    detections = resp.json()["detections"]
    if detections:
        det = detections[0]
        assert "class" in det
        assert "confidence" in det
        assert "severity" in det
        assert 0.0 <= det["confidence"] <= 1.0


def test_detect_batch_up_to_10(client, sample_image_bytes):
    files = [
        ("files", (f"frame{i}.jpg", sample_image_bytes, "image/jpeg"))
        for i in range(3)
    ]
    resp = client.post("/api/detect/batch", files=files)
    assert resp.status_code == 200
    data = resp.json()
    assert "results" in data
    assert len(data["results"]) == 3


def test_detect_batch_rejects_over_10(client, sample_image_bytes):
    files = [
        ("files", (f"frame{i}.jpg", sample_image_bytes, "image/jpeg"))
        for i in range(11)
    ]
    resp = client.post("/api/detect/batch", files=files)
    assert resp.status_code == 400


def test_detect_invalid_file_type(client):
    resp = client.post(
        "/api/detect",
        files={"file": ("doc.pdf", b"%PDF-1.4 fake", "application/pdf")},
    )
    # Should reject non-image content types
    assert resp.status_code in (400, 422)


def test_video_frame_endpoint(client, sample_image_bytes):
    resp = client.post(
        "/api/detect/video-frame",
        files={"file": ("frame.jpg", sample_image_bytes, "image/jpeg")},
        data={"frame_number": "10", "fps": "1"},
    )
    assert resp.status_code == 200
