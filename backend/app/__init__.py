import os

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


db = SQLAlchemy(model_class=Base)


class ApiError(Exception):
    """`message` is an English template (also the translation key, see i18n.py); params fill its {placeholders}."""

    def __init__(self, message, status=400, **params):
        super().__init__(message)
        self.message = message
        self.status = status
        self.params = params


DEFAULT_DIST = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "dist"))


def _serve_frontend(app):
    """Serve the built Vue app (frontend/dist) for every non-/api path, with SPA fallback to index.html."""
    dist = os.environ.get("FRONTEND_DIST", DEFAULT_DIST)

    @app.get("/", defaults={"path": ""})
    @app.get("/<path:path>")
    def frontend(path):
        if path.startswith("api/"):
            raise ApiError("Not found", 404)
        if not os.path.isfile(os.path.join(dist, "index.html")):
            return "Frontend not built. Run ./run.sh (or: cd frontend && npm run build).", 404
        if path and os.path.isfile(os.path.join(dist, path)):
            return send_from_directory(dist, path)
        return send_from_directory(dist, "index.html")


def create_app(config=None):
    app = Flask(__name__, instance_relative_config=True)
    os.makedirs(app.instance_path, exist_ok=True)
    app.config.update(
        SQLALCHEMY_DATABASE_URI="sqlite:///" + os.path.join(app.instance_path, "carpool.db"),
        MATCH_TIME_WINDOW_MIN=15,
    )
    if config:
        app.config.update(config)

    db.init_app(app)
    CORS(app)

    @app.errorhandler(ApiError)
    def handle_api_error(err):
        from .i18n import translate

        return jsonify(error=translate(err.message, **err.params)), err.status

    from .routes import bookings, offers, parents, requests, schools, zones

    for module in (zones, schools, parents, offers, requests, bookings):
        app.register_blueprint(module.bp, url_prefix="/api")

    _serve_frontend(app)

    with app.app_context():
        from . import models  # noqa: F401

        db.create_all()

    return app
