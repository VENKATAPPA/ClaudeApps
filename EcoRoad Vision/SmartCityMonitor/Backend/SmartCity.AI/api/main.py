"""
SmartCity AI Detection Service
YOLOv8-based road issue and environmental problem detection.
"""

import os
import io
import time
import logging
from contextlib import asynccontextmanager
from typing import Optional

import cv2
import numpy as np
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from ..detection.yolo_detector import YOLODetector
from ..detection.frame_extractor import FrameExtractor
from ..detection.severity_classifier import SeverityClassifier
from ..detection.duplicate_checker import DuplicateChecker
from ..utils.image_utils import preprocess_image, encode_image_base64

logger = logging.getLogger(__name__)

# ── Global detector instances ─────────────────────────────────────────────────
detector: Optional[YOLODetector] = None
severity_clf: Optional[SeverityClassifier] = None
dup_checker: Optional[DuplicateChecker] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load models on startup, release on shutdown."""
    global detector, severity_clf, dup_checker

    model_path = os.getenv("MODEL_PATH", "models/yolov8_smartcity.onnx")
    logger.info("Loading YOLOv8 model from %s", model_path)

    detector = YOLODetector(
        model_path=model_path,
        confidence_threshold=float(os.getenv("CONFIDENCE_THRESHOLD", "0.45")),
        iou_threshold=float(os.getenv("IOU_THRESHOLD", "0.45")),
    )
    severity_clf = SeverityClassifier()
    dup_checker = DuplicateChecker()

    logger.info("AI Service ready.")
    yield

    logger.info("AI Service shutting down.")


app = FastAPI(
    title="SmartCity AI Detection Service",
    description="YOLOv8-powered road issue and environmental detection",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Request / Response models ─────────────────────────────────────────────────

class BoundingBox(BaseModel):
    label: str
    confidence: float
    x: float
    y: float
    width: float
    height: float


class DetectionResponse(BaseModel):
    has_detection: bool
    detected_class: str
    confidence: float
    model_version: str
    detections: list[BoundingBox]
    severity: str
    is_environmental: bool
    processing_time_ms: float


class BatchDetectionRequest(BaseModel):
    frame_urls: list[str]
    latitude: float
    longitude: float


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "healthy", "model_loaded": detector is not None}


@app.post("/api/detect", response_model=DetectionResponse)
async def detect_image(
    file: UploadFile = File(...),
    latitude: float = Form(0.0),
    longitude: float = Form(0.0),
):
    """Detect road issues and environmental problems in an uploaded image."""
    if detector is None:
        raise HTTPException(503, "Model not loaded")

    start = time.perf_counter()

    # Read and preprocess image
    contents = await file.read()
    np_array = np.frombuffer(contents, np.uint8)
    image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)

    if image is None:
        raise HTTPException(400, "Invalid image file")

    image = preprocess_image(image)

    # Run detection
    results = detector.detect(image)
    elapsed_ms = (time.perf_counter() - start) * 1000

    if not results:
        return DetectionResponse(
            has_detection=False,
            detected_class="",
            confidence=0.0,
            model_version=detector.model_version,
            detections=[],
            severity="none",
            is_environmental=False,
            processing_time_ms=round(elapsed_ms, 2),
        )

    # Pick top detection
    top = max(results, key=lambda r: r["confidence"])
    severity = severity_clf.classify(top["label"], top["confidence"])

    boxes = [
        BoundingBox(
            label=r["label"],
            confidence=round(r["confidence"], 4),
            x=r["x"], y=r["y"],
            width=r["width"], height=r["height"],
        )
        for r in results
    ]

    env_classes = {"garbage", "garbage_pile", "illegal_dump", "fallen_tree", "tree", "dead_animal"}
    is_env = top["label"].lower() in env_classes

    return DetectionResponse(
        has_detection=True,
        detected_class=top["label"],
        confidence=round(top["confidence"], 4),
        model_version=detector.model_version,
        detections=boxes,
        severity=severity,
        is_environmental=is_env,
        processing_time_ms=round(elapsed_ms, 2),
    )


@app.post("/api/detect/video-frame")
async def detect_video_frame(
    file: UploadFile = File(...),
    frame_number: int = Form(0),
    latitude: float = Form(0.0),
    longitude: float = Form(0.0),
):
    """Process a single video frame extracted by the mobile app."""
    return await detect_image(file, latitude, longitude)


@app.post("/api/detect/batch")
async def batch_detect(files: list[UploadFile] = File(...),
                       latitude: float = Form(0.0),
                       longitude: float = Form(0.0)):
    """Batch process multiple frames and return aggregated results."""
    if detector is None:
        raise HTTPException(503, "Model not loaded")

    all_detections = []
    for file in files[:10]:  # cap at 10 frames per batch
        contents = await file.read()
        np_array = np.frombuffer(contents, np.uint8)
        image = cv2.imdecode(np_array, cv2.IMREAD_COLOR)
        if image is None:
            continue
        image = preprocess_image(image)
        results = detector.detect(image)
        all_detections.extend(results)

    if not all_detections:
        return {"has_detection": False, "detections": []}

    # Aggregate: find most confident detection
    top = max(all_detections, key=lambda r: r["confidence"])
    return {
        "has_detection": True,
        "detected_class": top["label"],
        "confidence": round(top["confidence"], 4),
        "total_frames": len(files),
        "frames_with_detections": len([d for d in all_detections if d["confidence"] > 0.45]),
        "all_detections": all_detections[:20],
        "model_version": detector.model_version,
    }


@app.get("/api/classes")
async def get_supported_classes():
    """Return all supported detection classes."""
    return {
        "classes": [
            {"id": "pothole", "label": "Pothole", "category": "road"},
            {"id": "crack", "label": "Road Crack", "category": "road"},
            {"id": "broken_road", "label": "Broken Road", "category": "road"},
            {"id": "garbage_pile", "label": "Garbage Pile", "category": "environment"},
            {"id": "illegal_dump", "label": "Illegal Dumping", "category": "environment"},
            {"id": "fallen_tree", "label": "Fallen Tree", "category": "tree"},
            {"id": "tree", "label": "Tree", "category": "tree"},
            {"id": "waterlogging", "label": "Waterlogging", "category": "road"},
            {"id": "open_manhole", "label": "Open Manhole", "category": "infrastructure"},
            {"id": "broken_streetlight", "label": "Broken Streetlight", "category": "infrastructure"},
            {"id": "sign_damage", "label": "Traffic Sign Damage", "category": "infrastructure"},
            {"id": "flooded_road", "label": "Flooded Road", "category": "road"},
            {"id": "debris", "label": "Construction Debris", "category": "environment"},
            {"id": "dead_animal", "label": "Dead Animal", "category": "environment"},
        ]
    }
