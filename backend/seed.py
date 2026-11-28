"""Reset the database and fill it with demo data.

    python seed.py
"""
from datetime import time

from app import create_app, db
from app.models import (Booking, Child, OfferSlot, RequestSlot, RideOffer, RideRequest, School,
                        SchoolMembership, User, Zone, ZoneAdjacency)

ZONES = ["Palma Centro", "Santa Catalina", "Son Armadams", "Son Espanyolet", "Portixol", "Es Molinar",
         "Marratxí", "Pòrtol", "Santa Ponça", "Llucmajor"]
ADJACENT = [
    ("Palma Centro", "Santa Catalina"), ("Palma Centro", "Son Espanyolet"), ("Palma Centro", "Portixol"),
    ("Santa Catalina", "Son Armadams"), ("Son Armadams", "Son Espanyolet"), ("Portixol", "Es Molinar"),
    ("Es Molinar", "Llucmajor"), ("Son Espanyolet", "Marratxí"), ("Marratxí", "Pòrtol"),
]
WEEK = range(5)


def slots(cls, days, direction, hhmm):
    h, m = map(int, hhmm.split(":"))
    return [cls(weekday=d, direction=direction, time=time(h, m)) for d in days]


def seed():
    db.drop_all()
    db.create_all()

    z = {name: Zone(name=name) for name in ZONES}
    db.session.add_all(z.values())
    db.session.flush()
    db.session.add_all(ZoneAdjacency(zone_a_id=z[a].id, zone_b_id=z[b].id) for a, b in ADJACENT)

    s_cat = School(name="Escola Santa Catalina (demo)", zone=z["Santa Catalina"])
    s_mar = School(name="Col·legi Marratxí (demo)", zone=z["Marratxí"])
    db.session.add_all([s_cat, s_mar])
    db.session.flush()

    def admin(name, email, school):
        u = User(name=name, email=email, role="school_admin", admin_school=school)
        db.session.add(u)
        return u

    def parent(name, email, phone, school, status, kids):
        u = User(name=name, email=email, phone=phone, role="parent")
        u.memberships.append(SchoolMembership(school=school, status=status))
        u.children.extend(Child(name=k, school=school) for k in kids)
        db.session.add(u)
        return u

    admin("Admin Santa Catalina", "admin@santacatalina.example", s_cat)
    admin("Admin Marratxí", "admin@marratxi.example", s_mar)

    marta = parent("Marta Ferrer", "marta@example.com", "+34 600 111 001", s_cat, "approved", ["Pau"])
    joan = parent("Joan Riera", "joan@example.com", "+34 600 111 002", s_cat, "approved", ["Aina"])
    laura = parent("Laura Vidal", "laura@example.com", "+34 600 111 003", s_cat, "approved", ["Nil"])
    pedro = parent("Pedro Gómez", "pedro@example.com", "+34 600 111 004", s_cat, "approved", ["Lucía"])
    carlos = parent("Carlos Martín", "carlos@example.com", "+34 600 111 005", s_cat, "approved", ["Leo"])
    parent("Ana Serra", "ana@example.com", "+34 600 111 006", s_cat, "pending", ["Marc"])
    sofia = parent("Sofía Pons", "sofia@example.com", "+34 600 222 001", s_mar, "approved", ["Bruno"])
    miguel = parent("Miguel Torres", "miguel@example.com", "+34 600 222 002", s_mar, "approved", ["Clara"])
    parent("Elena Bauzà", "elena@example.com", "+34 600 222 003", s_mar, "pending", ["Joana"])
    db.session.flush()

    # --- Offers ---
    marta_offer = RideOffer(parent=marta, school=s_cat, home_zone=z["Santa Catalina"], seats=3,
                            slots=slots(OfferSlot, WEEK, "to_school", "08:30")
                            + slots(OfferSlot, [0, 2], "from_school", "16:30"))
    joan_offer = RideOffer(parent=joan, school=s_cat, home_zone=z["Son Armadams"], seats=2,
                           slots=slots(OfferSlot, [1, 3], "to_school", "08:25")
                           + slots(OfferSlot, [1, 2, 3], "from_school", "16:35"))
    sofia_offer = RideOffer(parent=sofia, school=s_mar, home_zone=z["Marratxí"], seats=4,
                            slots=slots(OfferSlot, WEEK, "to_school", "08:40")
                            + slots(OfferSlot, WEEK, "from_school", "14:00"))
    db.session.add_all([marta_offer, joan_offer, sofia_offer])

    # --- Requests ---
    def req(p, home, slot_list):
        r = RideRequest(child=p.children[0], home_zone=z[home], slots=slot_list)
        db.session.add(r)
        return r

    laura_req = req(laura, "Santa Catalina",
                    slots(RequestSlot, WEEK, "to_school", "08:35") + slots(RequestSlot, WEEK, "from_school", "16:30"))
    pedro_req = req(pedro, "Palma Centro", slots(RequestSlot, WEEK, "to_school", "08:20"))
    req(carlos, "Portixol", slots(RequestSlot, WEEK, "to_school", "08:30"))  # neighbours Centro only -> no match
    req(miguel, "Pòrtol", slots(RequestSlot, WEEK, "to_school", "08:45") + slots(RequestSlot, [4], "from_school", "14:00"))
    db.session.flush()

    # --- A couple of bookings so every state is visible in the demo ---
    def slot_of(obj, weekday, direction):
        return next(s for s in obj.slots if s.weekday == weekday and s.direction == direction)

    db.session.add(Booking(request_slot=slot_of(laura_req, 0, "to_school"),
                           offer_slot=slot_of(marta_offer, 0, "to_school"), status="accepted"))
    db.session.add(Booking(request_slot=slot_of(pedro_req, 0, "to_school"),
                           offer_slot=slot_of(marta_offer, 0, "to_school"), status="pending"))
    db.session.commit()


if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        seed()
        print("Seeded:", User.query.count(), "users,", RideOffer.query.count(), "offers,",
              RideRequest.query.count(), "requests")
