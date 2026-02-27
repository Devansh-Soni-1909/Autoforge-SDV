"""Telemetry Engine - Real-time vehicle data simulation via WebSocket."""
import asyncio
import json
import math
import random
import time
from typing import Set
from fastapi import WebSocket

# Global state
_connected_clients: Set[WebSocket] = set()
_fault_injected = False
_telemetry_running = False
_alert_threshold = 60.0  # configurable via OTA

# Simulated vehicle state
_vehicle_state = {
    "battery_temp": 42.0,
    "tire_fl": 32.5,
    "tire_fr": 32.3,
    "tire_rl": 31.8,
    "tire_rr": 32.1,
    "engine_health": 97.0,
    "voltage": 400.2,
    "soc": 87.0,
    "speed": 0.0,
    "timestamp": time.time(),
}


def update_threshold(new_threshold: float):
    """Update the telemetry alert threshold (called by OTA engine)."""
    global _alert_threshold
    _alert_threshold = new_threshold


def get_threshold() -> float:
    """Return current alert threshold."""
    return _alert_threshold


def inject_fault():
    """Inject a simulated fault for demo purposes."""
    global _fault_injected
    _fault_injected = True


def clear_fault():
    """Clear injected fault."""
    global _fault_injected
    _fault_injected = False


def _simulate_battery_temp(t: float) -> float:
    """Simulate realistic battery temperature with noise."""
    global _fault_injected
    base = 45.0 + 8.0 * math.sin(t / 30)
    noise = random.gauss(0, 0.3)
    fault_spike = random.uniform(20, 30) if _fault_injected else 0
    return round(base + noise + fault_spike, 1)


def _simulate_tire_pressure(base: float, t: float) -> float:
    """Simulate tire pressure with temperature-dependent variation."""
    drift = 0.1 * math.sin(t / 60)
    noise = random.gauss(0, 0.05)
    return round(base + drift + noise, 2)


def _simulate_engine_health(current: float) -> float:
    """Simulate gradual engine health degradation."""
    delta = random.gauss(-0.001, 0.01)
    return round(max(60.0, min(100.0, current + delta)), 1)


def _simulate_soc(current: float, t: float) -> float:
    """Simulate battery state of charge."""
    delta = -0.01 * math.sin(t / 120) + random.gauss(0, 0.02)
    return round(max(10.0, min(100.0, current + delta)), 1)


def generate_telemetry_frame() -> dict:
    """Generate a single telemetry data frame."""
    t = time.time()
    state = _vehicle_state

    state["battery_temp"] = _simulate_battery_temp(t)
    state["tire_fl"] = _simulate_tire_pressure(32.5, t)
    state["tire_fr"] = _simulate_tire_pressure(32.3, t + 10)
    state["tire_rl"] = _simulate_tire_pressure(31.8, t + 20)
    state["tire_rr"] = _simulate_tire_pressure(32.1, t + 30)
    state["engine_health"] = _simulate_engine_health(state["engine_health"])
    state["voltage"] = round(400.0 + random.gauss(0, 0.5), 2)
    state["soc"] = _simulate_soc(state["soc"], t)
    state["speed"] = round(max(0, 65 + 20 * math.sin(t / 45) + random.gauss(0, 2)), 1)
    state["timestamp"] = t

    # Determine alerts using configurable threshold
    alerts = []
    if state["battery_temp"] > _alert_threshold:
        alerts.append({"type": "CRITICAL", "message": f"Battery temperature critical: {state['battery_temp']}°C (threshold: {_alert_threshold}°C)", "severity": "critical"})
    elif state["battery_temp"] > _alert_threshold - 5:
        alerts.append({"type": "WARNING", "message": f"Battery temperature elevated: {state['battery_temp']}°C (threshold: {_alert_threshold}°C)", "severity": "warning"})

    for wheel, psi in [("FL", state["tire_fl"]), ("FR", state["tire_fr"]),
                       ("RL", state["tire_rl"]), ("RR", state["tire_rr"])]:
        if psi < 28:
            alerts.append({"type": "WARNING", "message": f"Low tire pressure {wheel}: {psi} PSI", "severity": "warning"})

    if state["engine_health"] < 80:
        alerts.append({"type": "WARNING", "message": f"Engine health degraded: {state['engine_health']}%", "severity": "warning"})

    return {
        **state,
        "alerts": alerts,
        "fault_active": _fault_injected,
        "alert_threshold": _alert_threshold,
    }


async def telemetry_broadcaster(websocket: WebSocket):
    """Stream telemetry data to a connected WebSocket client."""
    _connected_clients.add(websocket)
    try:
        while True:
            frame = generate_telemetry_frame()
            await websocket.send_text(json.dumps(frame))
            await asyncio.sleep(1.0)
    except Exception:
        pass
    finally:
        _connected_clients.discard(websocket)
