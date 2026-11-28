import pytest

from app import create_app, db
from app.models import User
from seed import seed


@pytest.fixture
def app():
    app = create_app({"SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:", "TESTING": True})
    with app.app_context():
        seed()
        yield app
        db.session.remove()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def user(app):
    """user('marta') -> User whose email starts with 'marta'."""
    return lambda prefix: User.query.filter(User.email.like(f"{prefix}%")).one()


@pytest.fixture
def api(client, user):
    """api('marta').get('/api/offers') -> response, acting as that user."""
    class As:
        def __init__(self, who):
            self.headers = {"X-User-Id": str(user(who).id)}
            self.client = client

        def get(self, url):
            return client.get(url, headers=self.headers)

        def post(self, url, json=None):
            return client.post(url, json=json or {}, headers=self.headers)

        def put(self, url, json):
            return client.put(url, json=json, headers=self.headers)

        def delete(self, url):
            return client.delete(url, headers=self.headers)

    return As
