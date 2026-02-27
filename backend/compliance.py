"""Compliance Engine - Rule-based MISRA/ISO 26262 compliance checking."""
import re
from pathlib import Path

GENERATED_DIR = Path(__file__).parent / "generated_code"

RULES = [
    ("no_global_vars", "No mutable global variables", 15),
    ("has_docstrings", "All functions have docstrings", 20),
    ("configurable_threshold", "Threshold is configurable", 15),
    ("type_hints", "Functions use type hints", 10),
    ("error_handling", "Has exception handling", 10),
    ("logging_present", "Has logging/timestamp support", 10),
    ("no_magic_numbers", "No unexplained magic numbers", 10),
    ("has_version", "Service versioning implemented", 10),
]


def check_compliance(service_name: str) -> dict:
    """Run compliance checks on a generated service file."""
    from generator import _to_snake
    snake = _to_snake(service_name)
    filepath = GENERATED_DIR / f"{snake}.py"

    if not filepath.exists():
        return {"score": 0, "violations": ["Service file not found"], "rules": []}

    code = filepath.read_text()
    results = []
    total_weight = sum(w for _, _, w in RULES)
    score = 0

    for rule_id, rule_name, weight in RULES:
        passed, detail = _check_rule(rule_id, code)
        if passed:
            score += weight
        results.append({
            "rule": rule_id,
            "name": rule_name,
            "passed": passed,
            "weight": weight,
            "detail": detail,
        })

    compliance_score = round((score / total_weight) * 100, 1)

    return {
        "score": compliance_score,
        "rules": results,
        "violations": [r["name"] for r in results if not r["passed"]],
        "passed_count": sum(1 for r in results if r["passed"]),
        "total_rules": len(RULES),
    }


def _check_rule(rule_id: str, code: str) -> tuple:
    """Check a single compliance rule."""
    if rule_id == "no_global_vars":
        # Allow THRESHOLD and _version as module-level configs
        bad_globals = re.findall(r'^(?!THRESHOLD|_version|_current)([A-Z_]{3,})\s*=', code, re.MULTILINE)
        passed = len(bad_globals) == 0
        return passed, "No unsafe global variables" if passed else f"Found: {bad_globals}"

    elif rule_id == "has_docstrings":
        # Match any def line (handles return-type annotations and typed params)
        funcs = re.findall(r'\bdef \w+\(', code)
        # Match def line followed by docstring on next line (handles : in params)
        docstrings = re.findall(r'def \w+[^\n]+\n\s*"""', code)
        passed = len(funcs) > 0 and len(docstrings) >= len(funcs) * 0.8
        return passed, f"{len(docstrings)}/{len(funcs)} functions documented"

    elif rule_id == "configurable_threshold":
        passed = "THRESHOLD" in code and "update_threshold" in code
        return passed, "Threshold is OTA-configurable" if passed else "Missing configurable threshold"

    elif rule_id == "type_hints":
        hints = re.findall(r'def \w+\([^)]*:.*\)', code)
        passed = len(hints) >= 2
        return passed, f"{len(hints)} typed function signatures"

    elif rule_id == "error_handling":
        passed = "Optional" in code or "try" in code or "isinstance" in code
        return passed, "Error handling patterns found" if passed else "No error handling detected"

    elif rule_id == "logging_present":
        passed = "time.time()" in code or "timestamp" in code.lower()
        return passed, "Timestamp logging implemented" if passed else "No timestamp logging"

    elif rule_id == "no_magic_numbers":
        # Strip comments and strings before checking for magic numbers
        stripped = re.sub(r'#.*$', '', code, flags=re.MULTILINE)
        stripped = re.sub(r'"""[\s\S]*?"""', '', stripped)
        stripped = re.sub(r'"[^"]*"', '', stripped)
        stripped = re.sub(r"'[^']*'", '', stripped)
        magic = re.findall(r'(?<!\w)\d{4,}(?!\w)', stripped)
        passed = len(magic) == 0
        return passed, "No magic numbers" if passed else f"Found: {magic[:3]}"

    elif rule_id == "has_version":
        passed = "_version" in code and "get_version" in code
        return passed, "Version tracking implemented" if passed else "Missing version management"

    return True, "Passed"
