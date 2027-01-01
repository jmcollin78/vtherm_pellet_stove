"""Track power command attempts separately from requested levels."""

from __future__ import annotations

from datetime import datetime, timedelta
import math


class PowerStabilizer:
    """Track command timing and accepted values for individual targets."""

    def __init__(self) -> None:
        self.last_attempt: datetime | None = None
        self.target: float | None = None
        self.commands: dict[tuple[str, str], tuple[str, int | None]] = {}
        self.targets: tuple[str, ...] | None = None

    def update_target(self, target: float) -> None:
        """Release the interval after an actual setpoint change."""
        if self.target is not None and target != self.target:
            self.last_attempt = None
        self.target = target

    def due_at(self, minutes: int) -> datetime | None:
        """Return the next permitted command time."""
        if self.last_attempt is None or minutes == 0:
            return None
        return self.last_attempt + timedelta(minutes=minutes)

    def update_targets(self, entities: list[str]) -> bool:
        """Invalidate prior commands when the configured targets change."""
        targets = tuple(sorted(set(entities)))
        changed = self.targets is not None and targets != self.targets
        if changed:
            self.commands.clear()
        self.targets = targets
        return changed

    def pending(self, entities: list[str], attribute: str, value: str) -> list[str]:
        """Return targets lacking an accepted command for the requested value."""
        return [
            entity_id for entity_id in entities
            if self.commands.get((entity_id, attribute), (None, None))[0] != value
        ]

    def save_state(self) -> dict:
        """Return JSON-compatible command metadata."""
        return {
            "last_attempt": self.last_attempt.isoformat() if self.last_attempt else None,
            "target": self.target,
            "targets": list(self.targets) if self.targets is not None else None,
            "commands": [
                {"entity_id": entity_id, "attribute": attribute, "value": value, "index": index}
                for (entity_id, attribute), (value, index) in self.commands.items()
            ],
        }

    def restore_state(self, data: dict, now: datetime) -> None:
        """Restore valid metadata without inventing a past attempt."""
        raw_attempt = data.get("last_attempt")
        if raw_attempt is not None:
            if not isinstance(raw_attempt, str):
                raise ValueError("Invalid power command timestamp")
            attempt = datetime.fromisoformat(raw_attempt)
            if attempt.tzinfo is None or attempt > now:
                raise ValueError("Invalid power command timestamp")
            self.last_attempt = attempt
        target = data.get("target")
        if target is not None and (
            isinstance(target, bool)
            or not isinstance(target, (int, float))
            or not math.isfinite(target)
        ):
            raise ValueError("Invalid power command setpoint")
        self.target = target
        targets = data.get("targets")
        if targets is not None:
            if not isinstance(targets, list) or not all(
                isinstance(entity_id, str) for entity_id in targets
            ):
                raise ValueError("Invalid power command target list")
            self.targets = tuple(sorted(set(targets)))
        commands = data.get("commands", [])
        if not isinstance(commands, list):
            raise ValueError("Invalid power command targets")
        for command in commands:
            if not isinstance(command, dict):
                raise ValueError("Invalid power command target")
            entity_id, attribute, value, index = (
                command.get("entity_id"), command.get("attribute"),
                command.get("value"), command.get("index")
            )
            if not all(isinstance(item, str) for item in (entity_id, attribute, value)):
                raise ValueError("Invalid power command target")
            if index is not None and (isinstance(index, bool) or not isinstance(index, int)):
                raise ValueError("Invalid power command index")
            self.commands[(entity_id, attribute)] = (value, index)
