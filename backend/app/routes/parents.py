from flask import Blueprint, jsonify, request

from .. import ApiError, db
from ..auth import current_user, require_role
from ..models import Child, School
from . import get_or_404, require_fields

bp = Blueprint("parents", __name__)


@bp.get("/me")
def me():
    return jsonify(current_user().to_dict())


@bp.get("/children")
@require_role("parent")
def list_children():
    return jsonify([c.to_dict() for c in current_user().children])


@bp.post("/children")
@require_role("parent")
def add_child():
    data = request.get_json(force=True)
    require_fields(data, "name", "school_id")
    get_or_404(School, int(data["school_id"]))
    user = current_user()
    if not any(m.school_id == int(data["school_id"]) for m in user.memberships):
        raise ApiError("Join the school first")
    child = Child(name=data["name"], school_id=int(data["school_id"]), parent_id=user.id)
    db.session.add(child)
    db.session.commit()
    return jsonify(child.to_dict()), 201
