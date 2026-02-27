"""OTA Engine - Over-the-Air update management simulation."""
import time
from pathlib import Path

GENERATED_DIR = Path(__file__).parent / "generated_code"

_ota_history = []
_current_version = {"major": 1, "minor": 0, "patch": 0}


def deploy_update(service_name: str, new_threshold: float) -> dict:
    """Deploy an OTA update to a service with new threshold."""
    from generator import _to_snake

    snake = _to_snake(service_name)
    service_file = GENERATED_DIR / f"{snake}.py"

    if not service_file.exists():
        return {"status": "FAILED", "error": "Service not found"}

    # Read current code
    code = service_file.read_text()

    # Update threshold value
    import re
    old_threshold_match = re.search(r'THRESHOLD = ([\d.]+)', code)
    old_threshold = float(old_threshold_match.group(1)) if old_threshold_match else 60.0

    new_code = re.sub(r'THRESHOLD = [\d.]+', f'THRESHOLD = {new_threshold}', code)

    # Increment version
    _current_version["patch"] += 1
    new_version = f"{_current_version['major']}.{_current_version['minor']}.{_current_version['patch']}"

    new_code = re.sub(r'_version = "[^"]*"', f'_version = "{new_version}"', new_code)

    service_file.write_text(new_code)

    # Also update the test file so regression tests use the new threshold
    test_file = Path(__file__).parent / "tests" / f"test_{snake}.py"
    if test_file.exists():
        test_code = test_file.read_text()
        test_code = re.sub(r'THRESHOLD = [\d.]+', f'THRESHOLD = {new_threshold}', test_code)
        test_file.write_text(test_code)

    # Record history
    record = {
        "version": new_version,
        "service": service_name,
        "old_threshold": old_threshold,
        "new_threshold": new_threshold,
        "timestamp": time.time(),
        "status": "SUCCESS",
    }
    _ota_history.append(record)

    return {
        "status": "SUCCESS",
        "version": new_version,
        "service": service_name,
        "old_threshold": old_threshold,
        "new_threshold": new_threshold,
        "changelog": f"Updated safety threshold from {old_threshold}°C to {new_threshold}°C",
        "hash": f"sha256:{hash(new_code) & 0xFFFFFFFF:08x}",
    }


def get_ota_history() -> list:
    """Return OTA deployment history."""
    return _ota_history


def get_current_version() -> str:
    """Return current system version string."""
    v = _current_version
    return f"{v['major']}.{v['minor']}.{v['patch']}"
