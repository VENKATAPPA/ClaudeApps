"""Classifies detected issue severity based on class and confidence."""


class SeverityClassifier:
    # (class_name → base_severity) — elevated by confidence
    _BASE = {
        "open_manhole": "critical",
        "flooded_road": "critical",
        "broken_road": "high",
        "pothole": "high",
        "fallen_tree": "high",
        "waterlogging": "high",
        "crack": "medium",
        "garbage_pile": "medium",
        "illegal_dump": "medium",
        "debris": "medium",
        "broken_streetlight": "medium",
        "sign_damage": "low",
        "dead_animal": "medium",
        "tree": "low",
        "garbage": "medium",
    }

    def classify(self, label: str, confidence: float) -> str:
        base = self._BASE.get(label.lower(), "low")

        if confidence >= 0.90:
            return self._escalate(base)
        if confidence < 0.50:
            return self._deescalate(base)
        return base

    @staticmethod
    def _escalate(severity: str) -> str:
        order = ["low", "medium", "high", "critical"]
        idx = order.index(severity)
        return order[min(idx + 1, len(order) - 1)]

    @staticmethod
    def _deescalate(severity: str) -> str:
        order = ["low", "medium", "high", "critical"]
        idx = order.index(severity)
        return order[max(idx - 1, 0)]
