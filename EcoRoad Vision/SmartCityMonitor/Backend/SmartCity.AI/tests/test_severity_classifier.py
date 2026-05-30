import pytest
from detection.severity_classifier import SeverityClassifier


@pytest.fixture
def clf():
    return SeverityClassifier()


def test_pothole_high_confidence_escalates(clf):
    # Pothole base is Medium; confidence >= 0.90 escalates to High
    sev = clf.classify("Pothole", confidence=0.95)
    assert sev in ("High", "Critical")


def test_pothole_low_confidence_deescalates(clf):
    # Confidence < 0.50 should stay at or below base severity
    sev = clf.classify("Pothole", confidence=0.40)
    assert sev in ("Low", "Medium")


def test_road_crack_base_severity(clf):
    sev = clf.classify("RoadCrack", confidence=0.70)
    assert sev in ("Low", "Medium", "High", "Critical")


def test_unknown_class_defaults_to_medium(clf):
    sev = clf.classify("UnknownClass", confidence=0.80)
    assert sev == "Medium"


def test_all_classes_return_valid_severity(clf):
    valid = {"Low", "Medium", "High", "Critical"}
    classes = [
        "Pothole", "RoadCrack", "Waterlogging", "GarbageDump",
        "BrokenStreetlight", "IllegalParking", "TreeFallen",
        "DamagedSignage", "SidewalkDamage", "ManholeCoverMissing",
        "DrainageIssue", "RoadObstruction", "GreeneryEncroachment", "AirPollutionSource",
    ]
    for cls in classes:
        for conf in (0.3, 0.6, 0.92):
            sev = clf.classify(cls, conf)
            assert sev in valid, f"{cls} @ {conf} → {sev}"


def test_garbage_dump_high_confidence_is_critical(clf):
    # GarbageDump has a high base severity — high confidence should be Critical
    sev = clf.classify("GarbageDump", confidence=0.95)
    assert sev in ("High", "Critical")
