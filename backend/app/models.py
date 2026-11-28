from datetime import time

from sqlalchemy import ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from . import db

WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"]
DIRECTIONS = ("to_school", "from_school")


class Zone(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(unique=True)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "neighbours": sorted(neighbour_ids(self.id))}


class ZoneAdjacency(db.Model):
    zone_a_id: Mapped[int] = mapped_column(ForeignKey("zone.id"), primary_key=True)
    zone_b_id: Mapped[int] = mapped_column(ForeignKey("zone.id"), primary_key=True)


def neighbour_ids(zone_id):
    rows = ZoneAdjacency.query.filter(
        (ZoneAdjacency.zone_a_id == zone_id) | (ZoneAdjacency.zone_b_id == zone_id)
    ).all()
    return {r.zone_b_id if r.zone_a_id == zone_id else r.zone_a_id for r in rows}


class School(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    zone_id: Mapped[int] = mapped_column(ForeignKey("zone.id"))
    zone: Mapped[Zone] = relationship()

    def to_dict(self):
        return {"id": self.id, "name": self.name, "zone": self.zone.to_dict()}


class User(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    phone: Mapped[str | None]
    role: Mapped[str]  # "school_admin" | "parent"
    admin_school_id: Mapped[int | None] = mapped_column(ForeignKey("school.id"))
    admin_school: Mapped[School | None] = relationship()
    memberships: Mapped[list["SchoolMembership"]] = relationship(back_populates="parent")
    children: Mapped[list["Child"]] = relationship(back_populates="parent")

    def is_approved_at(self, school_id):
        return any(m.school_id == school_id and m.status == "approved" for m in self.memberships)

    def to_dict(self):
        d = {"id": self.id, "name": self.name, "email": self.email, "phone": self.phone, "role": self.role}
        if self.role == "school_admin":
            d["admin_school"] = self.admin_school.to_dict() if self.admin_school else None
        else:
            d["memberships"] = [m.to_dict(include_parent=False) for m in self.memberships]
        return d

    def public_dict(self):
        """What another verified parent may see."""
        return {"id": self.id, "name": self.name, "phone": self.phone}


class SchoolMembership(db.Model):
    __table_args__ = (UniqueConstraint("parent_id", "school_id"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    school_id: Mapped[int] = mapped_column(ForeignKey("school.id"))
    status: Mapped[str] = mapped_column(default="pending")  # pending | approved | rejected
    parent: Mapped[User] = relationship(back_populates="memberships")
    school: Mapped[School] = relationship()

    def to_dict(self, include_parent=True):
        d = {"id": self.id, "school": {"id": self.school.id, "name": self.school.name}, "status": self.status}
        if include_parent:
            d["parent"] = {"id": self.parent.id, "name": self.parent.name, "email": self.parent.email,
                           "phone": self.parent.phone,
                           "children": [c.name for c in self.parent.children if c.school_id == self.school_id]}
        return d


class Child(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str]
    parent_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    school_id: Mapped[int] = mapped_column(ForeignKey("school.id"))
    parent: Mapped[User] = relationship(back_populates="children")
    school: Mapped[School] = relationship()

    def to_dict(self):
        return {"id": self.id, "name": self.name, "school": {"id": self.school.id, "name": self.school.name}}


def _fmt(t: time):
    return t.strftime("%H:%M")


class RideOffer(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    parent_id: Mapped[int] = mapped_column(ForeignKey("user.id"))
    school_id: Mapped[int] = mapped_column(ForeignKey("school.id"))
    home_zone_id: Mapped[int] = mapped_column(ForeignKey("zone.id"))
    seats: Mapped[int]
    active: Mapped[bool] = mapped_column(default=True)
    parent: Mapped[User] = relationship()
    school: Mapped[School] = relationship()
    home_zone: Mapped[Zone] = relationship()
    slots: Mapped[list["OfferSlot"]] = relationship(back_populates="offer", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id, "parent": self.parent.public_dict(),
            "school": {"id": self.school.id, "name": self.school.name},
            "home_zone": {"id": self.home_zone.id, "name": self.home_zone.name},
            "seats": self.seats, "active": self.active,
            "slots": [s.to_dict() for s in sorted(self.slots, key=lambda s: (s.weekday, DIRECTIONS.index(s.direction)))],
        }


class OfferSlot(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    offer_id: Mapped[int] = mapped_column(ForeignKey("ride_offer.id"))
    weekday: Mapped[int]  # 0 = Monday ... 4 = Friday
    direction: Mapped[str]  # to_school | from_school
    time: Mapped[time]
    offer: Mapped[RideOffer] = relationship(back_populates="slots")
    bookings: Mapped[list["Booking"]] = relationship(back_populates="offer_slot", cascade="all, delete-orphan")

    def seats_taken(self):
        return sum(1 for b in self.bookings if b.status == "accepted")

    def seats_free(self):
        return self.offer.seats - self.seats_taken()

    def to_dict(self):
        return {"id": self.id, "weekday": self.weekday, "direction": self.direction, "time": _fmt(self.time),
                "seats_free": self.seats_free()}


class RideRequest(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    child_id: Mapped[int] = mapped_column(ForeignKey("child.id"))
    home_zone_id: Mapped[int] = mapped_column(ForeignKey("zone.id"))
    active: Mapped[bool] = mapped_column(default=True)
    child: Mapped[Child] = relationship()
    home_zone: Mapped[Zone] = relationship()
    slots: Mapped[list["RequestSlot"]] = relationship(back_populates="request", cascade="all, delete-orphan")

    @property
    def school_id(self):
        return self.child.school_id

    def to_dict(self):
        return {
            "id": self.id, "child": self.child.to_dict(),
            "home_zone": {"id": self.home_zone.id, "name": self.home_zone.name},
            "active": self.active,
            "slots": [s.to_dict() for s in sorted(self.slots, key=lambda s: (s.weekday, DIRECTIONS.index(s.direction)))],
        }


class RequestSlot(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    request_id: Mapped[int] = mapped_column(ForeignKey("ride_request.id"))
    weekday: Mapped[int]
    direction: Mapped[str]
    time: Mapped[time]
    request: Mapped[RideRequest] = relationship(back_populates="slots")
    bookings: Mapped[list["Booking"]] = relationship(back_populates="request_slot", cascade="all, delete-orphan")

    def booking_status(self):
        """Most relevant booking state for this slot: accepted > pending > None."""
        statuses = {b.status for b in self.bookings}
        for s in ("accepted", "pending"):
            if s in statuses:
                return s
        return None

    def to_dict(self):
        return {"id": self.id, "weekday": self.weekday, "direction": self.direction, "time": _fmt(self.time),
                "booking_status": self.booking_status()}


class Booking(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    request_slot_id: Mapped[int] = mapped_column(ForeignKey("request_slot.id"))
    offer_slot_id: Mapped[int] = mapped_column(ForeignKey("offer_slot.id"))
    status: Mapped[str] = mapped_column(default="pending")  # pending | accepted | declined | cancelled
    request_slot: Mapped[RequestSlot] = relationship(back_populates="bookings")
    offer_slot: Mapped[OfferSlot] = relationship(back_populates="bookings")

    def to_dict(self):
        rs, os_ = self.request_slot, self.offer_slot
        req, offer = rs.request, os_.offer
        return {
            "id": self.id, "status": self.status,
            "weekday": rs.weekday, "direction": rs.direction,
            "requested_time": _fmt(rs.time), "offered_time": _fmt(os_.time),
            "child": {"id": req.child.id, "name": req.child.name},
            "requester": req.child.parent.public_dict(),
            "driver": offer.parent.public_dict(),
            "school": {"id": offer.school.id, "name": offer.school.name},
            "request_zone": req.home_zone.name, "offer_zone": offer.home_zone.name,
            "seats_free": os_.seats_free(),
        }
