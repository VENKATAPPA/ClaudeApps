import base64
import cv2
import numpy as np


def preprocess_image(image: np.ndarray, target_size: tuple[int, int] = (640, 640)) -> np.ndarray:
    """Resize and normalize image for YOLO inference."""
    h, w = image.shape[:2]
    scale = min(target_size[0] / w, target_size[1] / h)
    new_w, new_h = int(w * scale), int(h * scale)
    resized = cv2.resize(image, (new_w, new_h))

    # Letterbox padding
    canvas = np.full((target_size[1], target_size[0], 3), 114, dtype=np.uint8)
    x_off = (target_size[0] - new_w) // 2
    y_off = (target_size[1] - new_h) // 2
    canvas[y_off:y_off + new_h, x_off:x_off + new_w] = resized
    return canvas


def encode_image_base64(image: np.ndarray) -> str:
    _, buffer = cv2.imencode(".jpg", image)
    return base64.b64encode(buffer).decode("utf-8")


def draw_detections(image: np.ndarray, detections: list[dict]) -> np.ndarray:
    """Draw bounding boxes on image for visualization."""
    COLOR_MAP = {
        "pothole": (0, 0, 255),
        "crack": (0, 165, 255),
        "broken_road": (0, 0, 200),
        "garbage_pile": (0, 200, 0),
        "open_manhole": (128, 0, 128),
        "flooded_road": (255, 165, 0),
    }
    out = image.copy()
    for det in detections:
        x, y, w, h = int(det["x"]), int(det["y"]), int(det["width"]), int(det["height"])
        color = COLOR_MAP.get(det["label"], (255, 255, 255))
        cv2.rectangle(out, (x, y), (x + w, y + h), color, 2)
        label = f"{det['label']} {det['confidence']:.2f}"
        (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1)
        cv2.rectangle(out, (x, y - th - 4), (x + tw, y), color, -1)
        cv2.putText(out, label, (x, y - 2),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 0, 0), 1)
    return out
