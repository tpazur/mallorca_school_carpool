def test_missing_user_header(client):
    assert client.get("/api/offers").status_code == 401


def test_full_demo_flow(api, user):
    """Admin approves Ana -> Ana requests a ride -> sees matches -> books -> driver accepts."""
    admin = api("admin@santacatalina")
    school_id = user("admin@santacatalina").admin_school_id
    ana = api("ana")

    # Ana is pending: cannot request yet
    child_id = user("ana").children[0].id
    zones = {z["name"]: z["id"] for z in api("ana").get("/api/zones").get_json()}
    payload = {"child_id": child_id, "home_zone_id": zones["Son Armadams"],
               "slots": [{"weekday": 1, "direction": "to_school", "time": "08:30"},
                         {"weekday": 3, "direction": "from_school", "time": "16:40"}]}
    assert ana.post("/api/requests", payload).status_code == 403

    pending = admin.get(f"/api/schools/{school_id}/memberships?status=pending").get_json()
    assert [m["parent"]["name"] for m in pending] == ["Ana Serra"]
    # Other school's admin cannot approve
    assert api("admin@marratxi").post(f"/api/memberships/{pending[0]['id']}/approve").status_code == 403
    assert admin.post(f"/api/memberships/{pending[0]['id']}/approve").get_json()["status"] == "approved"

    r = ana.post("/api/requests", payload)
    assert r.status_code == 201
    req_id = r.get_json()["id"]

    result = ana.get(f"/api/requests/{req_id}/matches").get_json()
    tue = result["slots"][0]
    assert [m["driver"]["name"] for m in tue["matches"]] == ["Joan Riera", "Marta Ferrer"]  # Joan same zone

    joan_match = tue["matches"][0]
    b = ana.post("/api/bookings", {"request_slot_id": tue["request_slot"]["id"],
                                   "offer_slot_id": joan_match["offer_slot"]["id"]})
    assert b.status_code == 201
    booking = b.get_json()
    # No double booking of the same slot
    assert ana.post("/api/bookings", {"request_slot_id": tue["request_slot"]["id"],
                                      "offer_slot_id": tue["matches"][1]["offer_slot"]["id"]}).status_code == 400

    joan = api("joan")
    incoming = joan.get("/api/bookings?role=driver").get_json()
    assert [x["child"]["name"] for x in incoming] == ["Marc"]
    assert ana.post(f"/api/bookings/{booking['id']}/accept").status_code == 403  # requester can't accept
    accepted = joan.post(f"/api/bookings/{booking['id']}/accept").get_json()
    assert accepted["status"] == "accepted" and accepted["seats_free"] == 1

    mine = ana.get("/api/bookings?role=requester").get_json()
    assert mine[0]["status"] == "accepted"


def test_create_offer_validation(api, user):
    marta = api("marta")
    school_id = user("marta").memberships[0].school_id
    zone_id = user("marta").children[0].school.zone_id
    bad = {"school_id": school_id, "home_zone_id": zone_id, "seats": 2,
           "slots": [{"weekday": 7, "direction": "to_school", "time": "08:00"}]}
    assert marta.post("/api/offers", bad).status_code == 400
    good = dict(bad, slots=[{"weekday": 4, "direction": "from_school", "time": "13:30"}])
    r = marta.post("/api/offers", good)
    assert r.status_code == 201 and r.get_json()["slots"][0]["time"] == "13:30"
    # Pending parent cannot offer
    assert api("ana").post("/api/offers", good).status_code == 403


def test_offer_update_keeps_bookings(api):
    marta = api("marta")
    offer = marta.get("/api/offers").get_json()[0]
    slots = [{"weekday": s["weekday"], "direction": s["direction"], "time": s["time"]} for s in offer["slots"]]
    r = marta.put(f"/api/offers/{offer['id']}", {"school_id": offer["school"]["id"],
                                                 "home_zone_id": offer["home_zone"]["id"],
                                                 "seats": 3, "slots": slots})
    assert r.status_code == 200
    assert len(marta.get("/api/bookings?role=driver").get_json()) == 2


def test_error_messages_are_translated(api):
    ana = api("ana")  # pending parent -> cannot offer
    body = {"school_id": 1, "home_zone_id": 1, "seats": 2,
            "slots": [{"weekday": 0, "direction": "to_school", "time": "08:00"}]}
    for lang, expected in [("es", "El colegio tiene que aprobarte"), ("de", "Die Schule muss dich"),
                           ("en", "You must be approved")]:
        r = ana.client.post("/api/offers", json=body, headers={**ana.headers, "Accept-Language": lang})
        assert r.status_code == 403 and r.get_json()["error"].startswith(expected)
    # No header -> Spanish default; parameters are translated too
    r = ana.client.post("/api/offers", json={}, headers=ana.headers)
    assert r.get_json()["error"].startswith("Faltan campos")
