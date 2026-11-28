from datetime import datetime

from .. import ApiError, db
from ..models import DIRECTIONS


def get_or_404(model, obj_id):
    obj = db.session.get(model, obj_id)
    if obj is None:
        raise ApiError("Not found", 404)
    return obj


def require_fields(data, *fields):
    missing = [f for f in fields if data.get(f) in (None, "")]
    if missing:
        raise ApiError("Missing fields: {fields}", fields=", ".join(missing))


def parse_slots(raw, slot_cls):
    """[{weekday: 0-4, direction: to_school|from_school, time: "HH:MM"}] -> slot objects."""
    if not raw:
        raise ApiError("At least one weekly slot is required")
    seen, slots = set(), []
    for s in raw:
        try:
            weekday = int(s["weekday"])
            direction = s["direction"]
            t = datetime.strptime(s["time"], "%H:%M").time()
        except (KeyError, ValueError, TypeError):
            raise ApiError("Invalid weekly slot")
        if weekday not in range(5) or direction not in DIRECTIONS:
            raise ApiError("Invalid weekly slot")
        if (weekday, direction) in seen:
            raise ApiError("Duplicate weekly slot")
        seen.add((weekday, direction))
        slots.append(slot_cls(weekday=weekday, direction=direction, time=t))
    return slots
