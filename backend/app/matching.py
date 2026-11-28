"""Matching of ride requests to ride offers.

A request slot (child X needs a ride on weekday D, direction to/from school, around time T)
matches an offer slot when:
  * same school, weekday and direction
  * times are within the configured window (default +-15 min)
  * the offer's home zone is the request's zone or a neighbouring one
  * both parents are approved members of the school, and they are not the same parent
  * the offer slot still has a free seat
Results are ranked: same zone before neighbouring zone, then by smallest time difference.
"""
from dataclasses import dataclass

from .models import DIRECTIONS, OfferSlot, RideOffer, RequestSlot, neighbour_ids


@dataclass
class Match:
    offer_slot: OfferSlot
    same_zone: bool
    time_diff_min: int

    @property
    def score(self):
        # Higher is better. Same zone outweighs any time difference within the window.
        return (100 if self.same_zone else 50) - self.time_diff_min

    def to_dict(self):
        offer = self.offer_slot.offer
        return {
            "offer_slot": self.offer_slot.to_dict(),
            "offer_id": offer.id,
            "driver": offer.parent.public_dict(),
            "home_zone": offer.home_zone.name,
            "same_zone": self.same_zone,
            "time_diff_min": self.time_diff_min,
            "score": self.score,
        }


def minutes(t):
    return t.hour * 60 + t.minute


def find_matches(request_slot: RequestSlot, window_min: int = 15) -> list[Match]:
    request = request_slot.request
    requester = request.child.parent
    school_id = request.school_id
    if not request.active or not requester.is_approved_at(school_id):
        return []

    zone_ids = {request.home_zone_id} | neighbour_ids(request.home_zone_id)
    candidates = (
        OfferSlot.query.join(RideOffer)
        .filter(
            RideOffer.active.is_(True),
            RideOffer.school_id == school_id,
            RideOffer.home_zone_id.in_(zone_ids),
            RideOffer.parent_id != requester.id,
            OfferSlot.weekday == request_slot.weekday,
            OfferSlot.direction == request_slot.direction,
        )
        .all()
    )

    matches = []
    for slot in candidates:
        diff = abs(minutes(slot.time) - minutes(request_slot.time))
        if diff > window_min:
            continue
        if not slot.offer.parent.is_approved_at(school_id):
            continue
        if slot.seats_free() <= 0:
            continue
        matches.append(Match(slot, slot.offer.home_zone_id == request.home_zone_id, diff))

    matches.sort(key=lambda m: -m.score)
    return matches


def match_summary(request, window_min: int = 15):
    """Matches for every slot of a request, ordered by weekday then direction."""
    result = []
    for slot in sorted(request.slots, key=lambda s: (s.weekday, DIRECTIONS.index(s.direction))):
        result.append({
            "request_slot": slot.to_dict(),
            "matches": [m.to_dict() for m in find_matches(slot, window_min)],
        })
    return result
