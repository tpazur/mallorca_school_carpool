from flask import Blueprint, current_app, jsonify, request

from .. import ApiError, db
from ..auth import current_user, require_role
from ..matching import find_matches
from ..models import DIRECTIONS, Booking, OfferSlot, RequestSlot, RideOffer, RideRequest, Child
from . import get_or_404, require_fields

bp = Blueprint("bookings", __name__)


@bp.post("/bookings")
@require_role("parent")
def create_booking():
    data = request.get_json(force=True)
    require_fields(data, "request_slot_id", "offer_slot_id")
    rs = get_or_404(RequestSlot, int(data["request_slot_id"]))
    os_ = get_or_404(OfferSlot, int(data["offer_slot_id"]))
    if rs.request.child.parent_id != current_user().id:
        raise ApiError("Not your request", 403)
    if rs.booking_status() is not None:
        raise ApiError("This slot already has a pending or accepted booking")
    valid = {m.offer_slot.id for m in find_matches(rs, current_app.config["MATCH_TIME_WINDOW_MIN"])}
    if os_.id not in valid:
        raise ApiError("That offer does not match this request (any more)")
    b = Booking(request_slot=rs, offer_slot=os_)
    db.session.add(b)
    db.session.commit()
    return jsonify(b.to_dict()), 201


@bp.get("/bookings")
@require_role("parent")
def list_bookings():
    user = current_user()
    role = request.args.get("role", "requester")
    q = Booking.query
    if role == "driver":
        q = q.join(OfferSlot).join(RideOffer).filter(RideOffer.parent_id == user.id)
    else:
        q = q.join(RequestSlot).join(RideRequest).join(Child).filter(Child.parent_id == user.id)
    bookings = sorted(q.all(), key=lambda b: (b.request_slot.weekday, DIRECTIONS.index(b.request_slot.direction), b.id))
    return jsonify([b.to_dict() for b in bookings])


@bp.post("/bookings/<int:booking_id>/<action>")
@require_role("parent")
def booking_action(booking_id, action):
    b = get_or_404(Booking, booking_id)
    user = current_user()
    is_driver = b.offer_slot.offer.parent_id == user.id
    is_requester = b.request_slot.request.child.parent_id == user.id

    if action in ("accept", "decline"):
        if not is_driver:
            raise ApiError("Only the driver can do that", 403)
        if b.status != "pending":
            raise ApiError("Booking is already {status}", status=b.status)
        if action == "accept" and b.offer_slot.seats_free() <= 0:
            raise ApiError("No free seats left on this ride")
        b.status = "accepted" if action == "accept" else "declined"
    elif action == "cancel":
        if not (is_driver or is_requester):
            raise ApiError("Not your booking", 403)
        if b.status not in ("pending", "accepted"):
            raise ApiError("Booking is already {status}", status=b.status)
        b.status = "cancelled"
    else:
        raise ApiError("Unknown action", 404)

    db.session.commit()
    return jsonify(b.to_dict())
