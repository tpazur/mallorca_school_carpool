from flask import Blueprint, jsonify, request

from .. import ApiError, db
from ..auth import current_user, require_role
from ..models import RideOffer, RideRequest, Child, School, SchoolMembership
from . import get_or_404

bp = Blueprint("schools", __name__)


@bp.get("/schools")
def list_schools():
    return jsonify([s.to_dict() for s in School.query.order_by(School.name)])


@bp.post("/schools/<int:school_id>/join")
@require_role("parent")
def join_school(school_id):
    get_or_404(School, school_id)
    user = current_user()
    existing = SchoolMembership.query.filter_by(parent_id=user.id, school_id=school_id).first()
    if existing:
        if existing.status == "rejected":
            existing.status = "pending"  # allow re-applying
            db.session.commit()
        return jsonify(existing.to_dict())
    m = SchoolMembership(parent_id=user.id, school_id=school_id)
    db.session.add(m)
    db.session.commit()
    return jsonify(m.to_dict()), 201


def _require_admin_of(school_id):
    user = current_user()
    if user.role != "school_admin" or user.admin_school_id != school_id:
        raise ApiError("Only this school's admin can do that", 403)


@bp.get("/schools/<int:school_id>/memberships")
def list_memberships(school_id):
    _require_admin_of(school_id)
    q = SchoolMembership.query.filter_by(school_id=school_id)
    if status := request.args.get("status"):
        q = q.filter_by(status=status)
    return jsonify([m.to_dict() for m in q.order_by(SchoolMembership.id)])


@bp.post("/memberships/<int:membership_id>/<action>")
def decide_membership(membership_id, action):
    if action not in ("approve", "reject"):
        raise ApiError("Unknown action", 404)
    m = get_or_404(SchoolMembership, membership_id)
    _require_admin_of(m.school_id)
    m.status = "approved" if action == "approve" else "rejected"
    db.session.commit()
    return jsonify(m.to_dict())


@bp.get("/schools/<int:school_id>/overview")
def school_overview(school_id):
    """Admin dashboard: offers and requests at this school."""
    _require_admin_of(school_id)
    offers = RideOffer.query.filter_by(school_id=school_id).all()
    requests_ = RideRequest.query.join(Child).filter(Child.school_id == school_id).all()
    seats = sum(o.seats * len(o.slots) for o in offers if o.active)
    filled = sum(s.seats_taken() for o in offers for s in o.slots)
    return jsonify({
        "offers": [o.to_dict() for o in offers],
        "requests": [r.to_dict() for r in requests_],
        "stats": {"seat_trips_offered": seats, "seat_trips_filled": filled},
    })
