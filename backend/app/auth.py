"""POC-only 'auth': the frontend sends the acting user's id in the X-User-Id header.

Replace with real authentication (sessions/JWT + passwords or SSO) before any real use.
"""
from functools import wraps

from flask import request

from . import ApiError, db
from .models import User


def current_user():
    uid = request.headers.get("X-User-Id")
    user = db.session.get(User, int(uid)) if uid and uid.isdigit() else None  # identity-map cached
    if user is None:
        raise ApiError("Unknown or missing X-User-Id", 401)
    return user


def require_role(role):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            if current_user().role != role:
                raise ApiError("Requires role {role}", 403, role=role)
            return fn(*args, **kwargs)

        return wrapper

    return decorator
