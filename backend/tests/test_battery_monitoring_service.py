"""
AutoForge-SDV Generated Tests: BatteryMonitoringService
Auto-generated | Target Coverage: >90% | ISO 26262 Part 6
"""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'generated_code'))

import pytest
import battery_monitoring_service as svc


THRESHOLD = 60.0


class TestServiceHealth:
    """Tests for service health and initialization."""

    def test_get_health_returns_dict(self):
        """Service health endpoint must return a dict."""
        result = svc.get_health()
        assert isinstance(result, dict)

    def test_get_health_has_required_keys(self):
        """Health dict must contain required fields."""
        result = svc.get_health()
        assert "service" in result
        assert "status" in result
        assert "version" in result

    def test_health_status_is_healthy(self):
        """Service must report healthy status."""
        result = svc.get_health()
        assert result["status"] == "healthy"


class TestThresholdLogic:
    """Tests for threshold detection logic."""

    def test_reading_below_threshold(self):
        """Reading below threshold should not trigger alert."""
        assert svc.check_threshold(THRESHOLD - 1.0) is False

    def test_reading_above_threshold(self):
        """Reading above threshold must trigger alert."""
        assert svc.check_threshold(THRESHOLD + 1.0) is True

    def test_reading_at_threshold(self):
        """Reading exactly at threshold should not trigger (strict >)."""
        assert svc.check_threshold(float(THRESHOLD)) is False

    def test_custom_threshold_override(self):
        """Custom threshold override must take precedence."""
        custom = THRESHOLD + 5.0
        assert svc.check_threshold(THRESHOLD + 1.0, threshold=custom) is False

    def test_zero_reading(self):
        """Zero reading should never exceed positive threshold."""
        assert svc.check_threshold(0.0) is False

    def test_extreme_high_reading(self):
        """Extreme reading must always trigger alert."""
        assert svc.check_threshold(9999.0) is True


class TestAlertStatus:
    """Tests for alert status generation."""

    def test_normal_status(self):
        """Reading well below threshold returns NORMAL."""
        result = svc.get_alert_status(THRESHOLD - 15.0)
        assert result["severity"] == "NORMAL"
        assert result["exceeded"] is False

    def test_warning_status(self):
        """Reading just above threshold returns WARNING."""
        result = svc.get_alert_status(THRESHOLD + 5.0)
        assert result["severity"] == "WARNING"
        assert result["exceeded"] is True

    def test_critical_status(self):
        """Reading >10 above threshold returns CRITICAL."""
        result = svc.get_alert_status(THRESHOLD + 15.0)
        assert result["severity"] == "CRITICAL"
        assert result["exceeded"] is True

    def test_alert_contains_timestamp(self):
        """Alert status must include timestamp."""
        result = svc.get_alert_status(THRESHOLD - 5.0)
        assert "timestamp" in result
        assert result["timestamp"] > 0

    def test_alert_contains_recommendation(self):
        """Alert status must include actionable recommendation."""
        result = svc.get_alert_status(THRESHOLD + 1.0)
        assert "recommendation" in result
        assert len(result["recommendation"]) > 0


class TestOTAUpdate:
    """Tests for OTA threshold update capability."""

    def test_update_threshold_changes_value(self):
        """OTA update must change the threshold."""
        new_val = THRESHOLD - 5.0
        result = svc.update_threshold(new_val)
        assert result["threshold"] == new_val

    def test_update_increments_version(self):
        """OTA update must increment the version."""
        v_before = svc.get_version()
        svc.update_threshold(THRESHOLD)
        v_after = svc.get_version()
        assert v_before != v_after

    def test_update_returns_status(self):
        """OTA update result must include status field."""
        result = svc.update_threshold(THRESHOLD)
        assert result["status"] == "updated"


class TestSensorReading:
    """Tests for sensor reading simulation."""

    def test_get_reading_returns_float(self):
        """Sensor reading must be a float."""
        reading = svc.get_current_reading()
        assert isinstance(reading, float)

    def test_get_reading_is_positive(self):
        """Sensor reading must be positive."""
        for _ in range(10):
            assert svc.get_current_reading() > 0
