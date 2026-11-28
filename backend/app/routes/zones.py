from flask import Blueprint, jsonify

from ..models import User, Zone

bp = Blueprint("zones", __name__)


@bp.get("/zones")
def list_zones():
    return jsonify([z.to_dict() for z in Zone.query.order_by(Zone.name)])


@bp.get("/users")
def list_users():
    """For the POC 'act as' user switcher."""
    return jsonify([u.to_dict() for u in User.query.order_by(User.role.desc(), User.name)])
