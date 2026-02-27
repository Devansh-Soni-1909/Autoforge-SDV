"""AI Engine - Simulates GenAI processing for SDV artifact generation."""
import hashlib
import random
import re
from typing import Optional


ASIL_MAPPING = {
    "battery": "ASIL-D",
    "temperature": "ASIL-C",
    "brake": "ASIL-D",
    "steering": "ASIL-D",
    "airbag": "ASIL-D",
    "tire": "ASIL-B",
    "engine": "ASIL-C",
    "fuel": "ASIL-B",
    "alert": "ASIL-A",
    "diagnostic": "ASIL-A",
    "ota": "ASIL-B",
    "camera": "ASIL-B",
    "lidar": "ASIL-C",
}

REFINEMENT_TEMPLATES = [
    "The {domain} system SHALL continuously monitor {metric} at a sampling rate of ≥10Hz. "
    "When {metric} exceeds the configurable threshold of {threshold}, "
    "the system SHALL trigger a priority-{priority} alert within {latency}ms. "
    "All events SHALL be logged with ISO 8601 timestamps for traceability.",

    "REQ-{domain_upper}: The vehicle control unit SHALL implement a {domain} monitoring service "
    "with configurable threshold parameters. The service SHALL publish events via the "
    "vehicular message bus and SHALL achieve {coverage}% functional coverage under SOTIF analysis.",
]

SERVICE_MAP = {
    "battery": ["BatteryMonitoringService", "DiagnosticsService", "AlertService", "OTAService"],
    "temperature": ["ThermalManagementService", "DiagnosticsService", "AlertService"],
    "brake": ["BrakeControlService", "SafetyMonitorService", "DiagnosticsService", "AlertService"],
    "tire": ["TirePressureService", "DiagnosticsService", "AlertService"],
    "engine": ["EngineControlService", "DiagnosticsService", "AlertService", "OTAService"],
    "default": ["BatteryMonitoringService", "DiagnosticsService", "AlertService", "OTAService"],
}


def _get_seed(text: str) -> int:
    return int(hashlib.md5(text.encode()).hexdigest(), 16) % (2**32)


def _detect_domain(requirement: str) -> str:
    req_lower = requirement.lower()
    for domain in ASIL_MAPPING:
        if domain in req_lower:
            return domain
    return "default"


def refine_requirement(requirement: str, deterministic: bool = False) -> dict:
    """Refine a raw requirement into a structured engineering specification."""
    if deterministic:
        random.seed(_get_seed(requirement))

    domain = _detect_domain(requirement)
    asil = ASIL_MAPPING.get(domain, "ASIL-B")

    # Extract threshold if present
    numbers = re.findall(r'\d+', requirement)
    threshold = numbers[0] if numbers else str(random.randint(55, 75))

    priority = "1" if asil in ["ASIL-D", "ASIL-C"] else "2"
    latency = random.choice([50, 100, 200]) if not deterministic else 100
    coverage = random.randint(90, 99) if not deterministic else 95

    domain_display = domain.replace("_", " ").title()
    metric = f"{domain_display} sensor reading"

    refined = (
        f"REQ-{domain.upper()}-001: The {domain_display} Monitoring Service SHALL continuously "
        f"sample {metric} at ≥10Hz with <{latency}ms end-to-end latency. "
        f"When the reading exceeds the configurable threshold (default: {threshold}°C / configurable via OTA), "
        f"the system SHALL emit a PRIORITY-{priority} CAN bus alert within {latency}ms and log all events "
        f"with ISO 8601 timestamps. The implementation SHALL achieve ≥{coverage}% MC/DC coverage "
        f"per ISO 26262 Part 6 and comply with MISRA-C:2012 guidelines. "
        f"Safety classification: {asil}."
    )

    confidence = round(random.uniform(0.87, 0.99) if not deterministic else 0.94, 3)
    services = SERVICE_MAP.get(domain, SERVICE_MAP["default"])

    return {
        "refined_requirement": refined,
        "safety_level": asil,
        "confidence_score": confidence,
        "services": services,
        "domain": domain,
        "threshold": float(threshold),
    }


def generate_requirement_id(requirement: str, deterministic: bool = False) -> str:
    """Generate a unique requirement ID."""
    if deterministic:
        suffix = hashlib.md5(requirement.encode()).hexdigest()[:8].upper()
    else:
        suffix = hashlib.md5((requirement + str(random.random())).encode()).hexdigest()[:8].upper()
    domain = _detect_domain(requirement).upper()[:4]
    return f"REQ-{domain}-{suffix}"
