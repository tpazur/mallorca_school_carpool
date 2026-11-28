from flask import Blueprint, jsonify, request

from .. import ApiError, db
from ..auth import current_user, require_role
from ..models import OfferSlot, RideOffer, School, Zone
from . import get_or_404, parse_slots, require_fields

bp = Blueprint("offers", __name__)


def _own_offer(offer_id):
    offer = get_or_404(RideOffer, offer_id)
    if offer.parent_id != current_user().id:
        raise ApiError("Not your offer", 403)
    return offer


def _apply(offer, data):
    require_fields(data, "school_id", "home_zone_id", "seats", "slots")
    school_id = int(data["school_id"])
    get_or_404(School, school_id)
    get_or_404(Zone, int(data["home_zone_id"]))
    if not current_user().is_approved_at(school_id):
        raise ApiError("You must be approved by the school before offering rides", 403)
    seats = int(data["seats"])
    if not 1 <= seats <= 8:
        raise ApiError("Seats must be between 1 and 8")
    offer.school_id = school_id
    offer.home_zone_id = int(data["home_zone_id"])
    offer.seats = seats
    offer.active = bool(data.get("active", True))
    new_slots = parse_slots(data["slots"], OfferSlot)
    # Keep existing slots (and their bookings) when weekday/direction is unchanged.
    existing = {(s.weekday, s.direction): s for s in offer.slots}
    kept = []
    for ns in new_slots:
        if (old := existing.get((ns.weekday, ns.direction))) is not None:
            old.time = ns.time
            kept.append(old)
        else:
            kept.append(ns)
    offer.slots = kept


@bp.get("/offers")
@require_role("parent")
def list_offers():
    return jsonify([o.to_dict() for o in RideOffer.query.filter_by(parent_id=current_user().id)])


@bp.post("/offers")
@require_role("parent")
def create_offer():
    offer = RideOffer(parent_id=current_user().id)
    _apply(offer, request.get_json(force=True))
    db.session.add(offer)
    db.session.commit()
    return jsonify(offer.to_dict()), 201


@bp.get("/offers/<int:offer_id>")
@require_role("parent")
def get_offer(offer_id):
    return jsonify(_own_offer(offer_id).to_dict())


@bp.put("/offers/<int:offer_id>")
@require_role("parent")
def update_offer(offer_id):
    offer = _own_offer(offer_id)
    _apply(offer, request.get_json(force=True))
    db.session.commit()
    return jsonify(offer.to_dict())


@bp.delete("/offers/<int:offer_id>")
@require_role("parent")
def delete_offer(offer_id):
    db.session.delete(_own_offer(offer_id))
    db.session.commit()
    return "", 204
