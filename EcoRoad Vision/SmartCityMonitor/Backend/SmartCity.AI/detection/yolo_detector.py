"""
YOLOv8 Object Detector using ONNX Runtime for production inference.
Falls back to ultralytics YOLOv8 when ONNX model is not available.
"""

import os
import logging
from typing import Any

import cv2
import numpy as np

logger = logging.getLogger(__name__)

SMARTCITY_CLASSES = [
    "pothole",
    "crack",
    "broken_road",
    "garbage_pile",
    "illegal_dump",
    "fallen_tree",
    "tree",
    "waterlogging",
    "open_manhole",
    "broken_streetlight",
    "sign_damage",
    "flooded_road",
    "debris",
    "dead_animal",
]


class YOLODetector:
    """
    Wraps YOLOv8 inference via ONNX Runtime (preferred) or ultralytics.

    The model input is expected to be 640x640 RGB normalized to [0, 1].
    Output format: [batch, num_detections, 4 + num_classes]
    """

    MODEL_VERSION = "yolov8-smartcity-v1.0"

    def __init__(self, model_path: str, confidence_threshold: float = 0.45,
                 iou_threshold: float = 0.45):
        self.confidence_threshold = confidence_threshold
        self.iou_threshold = iou_threshold
        self.input_size = (640, 640)
        self._session = None
        self._yolo = None
        self.model_version = self.MODEL_VERSION

        self._load_model(model_path)

    def _load_model(self, model_path: str) -> None:
        if os.path.exists(model_path) and model_path.endswith(".onnx"):
            try:
                import onnxruntime as ort
                opts = ort.SessionOptions()
                opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
                providers = ["CUDAExecutionProvider", "CPUExecutionProvider"]
                self._session = ort.InferenceSession(model_path, opts, providers=providers)
                self._input_name = self._session.get_inputs()[0].name
                logger.info("ONNX model loaded: %s", model_path)
                return
            except Exception as e:
                logger.warning("ONNX load failed, trying ultralytics: %s", e)

        # Fallback: ultralytics
        try:
            from ultralytics import YOLO
            pt_path = model_path.replace(".onnx", ".pt")
            if not os.path.exists(pt_path):
                logger.warning("No model found at %s. Using YOLOv8n pretrained.", model_path)
                pt_path = "yolov8n.pt"
            self._yolo = YOLO(pt_path)
            logger.info("Ultralytics YOLO loaded: %s", pt_path)
        except Exception as e:
            logger.error("Failed to load any model: %s", e)
            raise RuntimeError(f"Could not load AI model: {e}") from e

    def detect(self, image: np.ndarray) -> list[dict[str, Any]]:
        """
        Run detection on a preprocessed BGR image.
        Returns list of {label, confidence, x, y, width, height} dicts.
        """
        if self._session is not None:
            return self._detect_onnx(image)
        if self._yolo is not None:
            return self._detect_ultralytics(image)
        return []

    def _detect_onnx(self, image: np.ndarray) -> list[dict[str, Any]]:
        h, w = image.shape[:2]
        resized = cv2.resize(image, self.input_size)
        rgb = cv2.cvtColor(resized, cv2.COLOR_BGR2RGB)
        blob = rgb.transpose(2, 0, 1).astype(np.float32) / 255.0
        blob = np.expand_dims(blob, 0)

        outputs = self._session.run(None, {self._input_name: blob})
        predictions = outputs[0][0]  # shape: [num_dets, 4 + num_classes]

        results = []
        for pred in predictions:
            cx, cy, bw, bh = pred[:4]
            class_scores = pred[4:]
            class_id = int(np.argmax(class_scores))
            confidence = float(class_scores[class_id])

            if confidence < self.confidence_threshold:
                continue
            if class_id >= len(SMARTCITY_CLASSES):
                continue

            # Convert from normalized to pixel coords
            x = float((cx - bw / 2) * w / self.input_size[0])
            y = float((cy - bh / 2) * h / self.input_size[1])
            box_w = float(bw * w / self.input_size[0])
            box_h = float(bh * h / self.input_size[1])

            results.append({
                "label": SMARTCITY_CLASSES[class_id],
                "confidence": round(confidence, 4),
                "x": round(x, 2), "y": round(y, 2),
                "width": round(box_w, 2), "height": round(box_h, 2),
            })

        return self._apply_nms(results)

    def _detect_ultralytics(self, image: np.ndarray) -> list[dict[str, Any]]:
        results = self._yolo(image, conf=self.confidence_threshold,
                             iou=self.iou_threshold, verbose=False)
        detections = []
        for result in results:
            boxes = result.boxes
            if boxes is None:
                continue
            for box in boxes:
                cls_id = int(box.cls[0])
                label = self._yolo.names.get(cls_id, f"class_{cls_id}")
                confidence = float(box.conf[0])
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                detections.append({
                    "label": label,
                    "confidence": round(confidence, 4),
                    "x": round(x1, 2), "y": round(y1, 2),
                    "width": round(x2 - x1, 2), "height": round(y2 - y1, 2),
                })
        return detections

    def _apply_nms(self, detections: list[dict]) -> list[dict]:
        if not detections:
            return []
        boxes = [[d["x"], d["y"], d["width"], d["height"]] for d in detections]
        scores = [d["confidence"] for d in detections]
        indices = cv2.dnn.NMSBoxes(boxes, scores,
                                   self.confidence_threshold, self.iou_threshold)
        if len(indices) == 0:
            return []
        return [detections[i] for i in indices.flatten()]
