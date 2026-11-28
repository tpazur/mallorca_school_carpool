"""Translation of API error messages.

Messages are written in English in the code (they double as lookup keys) and translated here based on
the request's Accept-Language header, which the frontend sets to the language chosen in the UI.
"""
from flask import has_request_context, request

SUPPORTED = ("es", "de", "en")
DEFAULT = "es"

MESSAGES = {
    "es": {
        "Unknown or missing X-User-Id": "Usuario desconocido o no indicado",
        "Requires role {role}": "Se requiere el rol {role}",
        "Not found": "No encontrado",
        "Unknown action": "Acción desconocida",
        "Missing fields: {fields}": "Faltan campos: {fields}",
        "At least one weekly slot is required": "Indica al menos un horario semanal",
        "Invalid weekly slot": "Horario semanal no válido",
        "Duplicate weekly slot": "Horario semanal duplicado",
        "Only this school's admin can do that": "Solo la administración de este colegio puede hacerlo",
        "Join the school first": "Primero únete al colegio",
        "Not your offer": "Esta oferta no es tuya",
        "Not your request": "Esta solicitud no es tuya",
        "Not your child": "Este niño no es tuyo",
        "Not your booking": "Esta reserva no es tuya",
        "You must be approved by the school before offering rides":
            "El colegio tiene que aprobarte antes de que puedas ofrecer trayectos",
        "You must be approved by the school before requesting rides":
            "El colegio tiene que aprobarte antes de que puedas solicitar trayectos",
        "Seats must be between 1 and 8": "Las plazas deben estar entre 1 y 8",
        "This slot already has a pending or accepted booking":
            "Este horario ya tiene una reserva pendiente o aceptada",
        "That offer does not match this request (any more)": "Esa oferta ya no encaja con esta solicitud",
        "Only the driver can do that": "Solo el conductor puede hacerlo",
        "Booking is already {status}": "La reserva ya está {status}",
        "No free seats left on this ride": "No quedan plazas libres en este trayecto",
    },
    "de": {
        "Unknown or missing X-User-Id": "Unbekannter oder fehlender Benutzer",
        "Requires role {role}": "Erfordert die Rolle {role}",
        "Not found": "Nicht gefunden",
        "Unknown action": "Unbekannte Aktion",
        "Missing fields: {fields}": "Fehlende Felder: {fields}",
        "At least one weekly slot is required": "Mindestens ein Zeitfenster pro Woche ist erforderlich",
        "Invalid weekly slot": "Ungültiges Zeitfenster",
        "Duplicate weekly slot": "Doppeltes Zeitfenster",
        "Only this school's admin can do that": "Das darf nur die Verwaltung dieser Schule",
        "Join the school first": "Tritt zuerst der Schule bei",
        "Not your offer": "Das ist nicht dein Angebot",
        "Not your request": "Das ist nicht deine Anfrage",
        "Not your child": "Das ist nicht dein Kind",
        "Not your booking": "Das ist nicht deine Buchung",
        "You must be approved by the school before offering rides":
            "Die Schule muss dich bestätigen, bevor du Fahrten anbieten kannst",
        "You must be approved by the school before requesting rides":
            "Die Schule muss dich bestätigen, bevor du Fahrten anfragen kannst",
        "Seats must be between 1 and 8": "Die Anzahl der Plätze muss zwischen 1 und 8 liegen",
        "This slot already has a pending or accepted booking":
            "Für dieses Zeitfenster gibt es schon eine offene oder angenommene Buchung",
        "That offer does not match this request (any more)": "Dieses Angebot passt nicht (mehr) zu dieser Anfrage",
        "Only the driver can do that": "Das darf nur der Fahrer",
        "Booking is already {status}": "Die Buchung ist bereits {status}",
        "No free seats left on this ride": "Auf dieser Fahrt sind keine Plätze mehr frei",
    },
}

STATUS = {
    "es": {"pending": "pendiente", "accepted": "aceptada", "declined": "rechazada", "cancelled": "anulada"},
    "de": {"pending": "ausstehend", "accepted": "angenommen", "declined": "abgelehnt", "cancelled": "storniert"},
}


def current_lang():
    if not has_request_context():
        return "en"
    header = request.headers.get("Accept-Language", "")
    for part in header.split(","):
        code = part.split(";")[0].strip()[:2].lower()
        if code in SUPPORTED:
            return code
    return DEFAULT


def translate(template, **params):
    lang = current_lang()
    text = MESSAGES.get(lang, {}).get(template, template)
    if "status" in params:
        params["status"] = STATUS.get(lang, {}).get(params["status"], params["status"])
    return text.format(**params)
