"""Recent temperature samples used for power regulation."""

from __future__ import annotations

from collections import deque
from datetime import datetime, timedelta
from math import isfinite


class TemperatureHistory:
    """Calculate a slope from samples in a 15-minute window."""

    def __init__(self) -> None:
        self._samples: deque[tuple[datetime, float]] = deque()

    def sample(self, now: datetime, temperature: float | None) -> float | None:
        """Record a valid sample and return its slope in degrees per hour."""
        if self._samples and now <= self._samples[-1][0]:
            return None

        cutoff = now - timedelta(minutes=15)
        while self._samples and self._samples[0][0] < cutoff:
            self._samples.popleft()

        if temperature is None or not isfinite(temperature):
            return None

        self._samples.append((now, temperature))
        first_time, first_temp = self._samples[0]
        elapsed = (now - first_time).total_seconds()
        if elapsed < 600:
            return None
        return round((temperature - first_temp) * 3600 / elapsed, 12)
