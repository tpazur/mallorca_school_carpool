from datetime import time

from app import db
from app.matching import find_matches
from app.models import Booking, RideRequest


def request_of(user):
    return RideRequest.query.filter_by(child_id=user.children[0].id).one()


def slot(req, weekday, direction):
    return next(s for s in req.slots if s.weekday == weekday and s.direction == direction)


def drivers(matches):
    return [m.offer_slot.offer.parent.name for m in matches]


def test_same_zone_match(user):
    laura_req = request_of(user("laura"))
    matches = find_matches(slot(laura_req, 2, "to_school"))  # Wed 08:35, Santa Catalina
    assert drivers(matches) == ["Marta Ferrer"]
    assert matches[0].same_zone and matches[0].time_diff_min == 5


def test_adjacent_zone_match_ranked_after_same_zone(user):
    laura_req = request_of(user("laura"))
    matches = find_matches(slot(laura_req, 1, "from_school"))  # Tue 16:30; only Joan (Son Armadams, adjacent)
    assert drivers(matches) == ["Joan Riera"]
    assert not matches[0].same_zone

    # Tue to_school: Marta 08:30 same zone, Joan 08:25 adjacent -> Marta first
    matches = find_matches(slot(laura_req, 1, "to_school"))
    assert drivers(matches) == ["Marta Ferrer", "Joan Riera"]


def test_non_adjacent_zone_does_not_match(user):
    carlos_req = request_of(user("carlos"))  # Portixol is not next to Santa Catalina / Son Armadams
    assert find_matches(slot(carlos_req, 0, "to_school")) == []


def test_time_window(user):
    laura_req = request_of(user("laura"))
    s = slot(laura_req, 0, "from_school")  # Marta offers Mon 16:30
    s.time = time(17, 0)
    assert find_matches(s) == []
    assert drivers(find_matches(s, window_min=30)) == ["Marta Ferrer"]


def test_full_car_is_excluded(user):
    laura_req = request_of(user("laura"))
    s = slot(laura_req, 0, "to_school")
    marta_slot = find_matches(slot(request_of(user("pedro")), 0, "to_school"))[0].offer_slot
    assert marta_slot.seats_free() == 2  # 3 seats, Laura already accepted
    for b in marta_slot.bookings:
        b.status = "accepted"  # Pedro accepted too -> 1 left
    db.session.add(Booking(request_slot=slot(request_of(user("carlos")), 0, "to_school"),
                           offer_slot=marta_slot, status="accepted"))  # now full
    db.session.flush()
    assert marta_slot.seats_free() == 0
    assert find_matches(s) == []


def test_unapproved_driver_excluded(user):
    marta = user("marta")
    marta.memberships[0].status = "pending"
    db.session.flush()
    laura_req = request_of(user("laura"))
    assert find_matches(slot(laura_req, 2, "to_school")) == []


def test_unapproved_requester_gets_nothing(user):
    laura = user("laura")
    laura.memberships[0].status = "rejected"
    db.session.flush()
    assert find_matches(slot(request_of(laura), 2, "to_school")) == []


def test_other_school_not_matched(user):
    miguel_req = request_of(user("miguel"))  # Pòrtol, Marratxí school -> Sofía only
    assert drivers(find_matches(slot(miguel_req, 0, "to_school"))) == ["Sofía Pons"]
