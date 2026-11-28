from flask import Blueprint, current_app, jsonify, request

from .. import ApiError, db
from ..auth import current_user, require_role
from ..matching import match_summary
from ..models import Child, RequestSlot, RideRequest, Zone
from . import get_or_404, parse_slots, require_fields

bp = Blueprint("requests", __name__)


def _own_request(request_id):
    req = get_or_404(RideRequest, request_id)
    if req.child.parent_id != current_user().id:
        raise ApiError("Not your request", 403)
    return req


def _apply(req, data):
    require_fields(data, "child_id", "home_zone_id", "slots")
    child = get_or_404(Child, int(data["child_id"]))
    if child.parent_id != current_user().id:
        raise ApiError("Not your child", 403)
    if not current_user().is_approved_at(child.school_id):
        raise ApiError("You must be approved by the school before requesting rides", 403)
    get_or_404(Zone, int(data["home_zone_id"]))
    req.child_id = child.id
    req.home_zone_id = int(data["home_zone_id"])
    req.active = bool(data.get("active", True))
    new_slots = parse_slots(data["slots"], RequestSlot)
    existing = {(s.weekday, s.direction): s for s in req.slots}
    kept = []
    for ns in new_slots:
        if (old := existing.get((ns.weekday, ns.direction))) is not None:
            old.time = ns.time
            kept.append(old)
        else:
            kept.append(ns)
    req.slots = kept


@bp.get("/requests")
@require_role("parent")
def list_requests():
    child_ids = [c.id for c in current_user().children]
    reqs = RideRequest.query.filter(RideRequest.child_id.in_(child_ids)).all()
    return jsonify([r.to_dict() for r in reqs])


@bp.post("/requests")
@require_role("parent")
def create_request():
    req = RideRequest()
    _apply(req, request.get_json(force=True))
    db.session.add(req)
    db.session.commit()
    return jsonify(req.to_dict()), 201


@bp.get("/requests/<int:request_id>")
@require_role("parent")
def get_request(request_id):
    return jsonify(_own_request(request_id).to_dict())


@bp.put("/requests/<int:request_id>")
@require_role("parent")
def update_request(request_id):
    req = _own_request(request_id)
    _apply(req, request.get_json(force=True))
    db.session.commit()
    return jsonify(req.to_dict())


@bp.delete("/requests/<int:request_id>")
@require_role("parent")
def delete_request(request_id):
    db.session.delete(_own_request(request_id))
    db.session.commit()
    return "", 204


@bp.get("/requests/<int:request_id>/matches")
@require_role("parent")
def request_matches(request_id):
    req = _own_request(request_id)
    return jsonify({
        "request": req.to_dict(),
        "slots": match_summary(req, current_app.config["MATCH_TIME_WINDOW_MIN"]),
    })
