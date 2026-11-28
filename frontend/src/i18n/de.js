export default {
  meta: { title: 'School Carpool · Mallorca' },
  demo: { banner: 'Demo-Modus – läuft komplett im Browser, kein Server nötig', reset: 'Demodaten zurücksetzen', confirmReset: 'Alle Demodaten auf den Anfangszustand zurücksetzen?' },
  nav: {
    about: 'Über uns', schoolAdmin: 'Schulverwaltung', myFamily: 'Meine Familie', bookings: 'Buchungen',
    signIn: 'Anmelden', signOut: 'Abmelden', language: 'Sprache',
  },
  common: {
    save: 'Speichern', cancel: 'Abbrechen', edit: 'Bearbeiten', delete: 'Löschen', choose: 'Auswählen…',
    approve: 'Bestätigen', reject: 'Ablehnen', revoke: 'Widerrufen', accept: 'Annehmen', decline: 'Ablehnen',
    cancelBooking: 'Stornieren', seats: 'Freie Plätze: {n}', footer: 'School Carpool · ein Proof of Concept für Mallorca',
    backendDown: 'Server nicht erreichbar – läuft Flask auf Port 5000 und sind Demodaten geladen (python seed.py)?',
  },
  status: {
    pending: 'ausstehend', approved: 'bestätigt', rejected: 'abgelehnt', accepted: 'angenommen',
    declined: 'abgelehnt', cancelled: 'storniert', paused: 'pausiert',
  },
  days: ['Mo', 'Di', 'Mi', 'Do', 'Fr'],
  dir: { to_school: 'Zur Schule', from_school: 'Von der Schule' },

  landing: {
    eyebrow: 'Mallorca · Schulmobilität',
    title: 'Füll die leeren Sitze auf dem Schulweg.',
    lead: 'Jeden Schulmorgen fahren Eltern dieselben Straßen zu denselben Schulen – oft mit nur einem Kind im Auto. <strong>School Carpool</strong> verbindet verifizierte Eltern deiner Schule, damit ein Auto die Arbeit von vieren erledigt.',
    ctaSignIn: 'Anmelden', ctaDashboard: 'Zu meinem Bereich', ctaAbout: 'Mehr zur Idee',
    today: 'Heute', withUs: 'Mit School Carpool', todayCaption: '4 Autos · 4 Kinder', withUsCaption: '1 Auto · 4 Kinder',
    howTitle: "So funktioniert's", step: 'Schritt {n}',
    steps: [
      { title: 'Die Schule verifiziert', text: 'Deine Schule bestätigt jede Familie. Nur Familien derselben Schule fahren gemeinsam.' },
      { title: 'Eltern teilen Plätze', text: 'Freie Sitze auf dem Weg zur Schule? Biete sie an – einmal, für die ganze Woche.' },
      { title: 'Wir verbinden Routen', text: 'Gleiche Schule, gleiches Viertel, gleiche Uhrzeit. Du bekommst Vorschläge, der Fahrer sagt zu.' },
    ],
    benefitsTitle: 'Warum Familien es lieben werden',
    benefits: [
      { title: 'Weniger Autos', text: 'Weniger Stau am Schultor und auf den Straßen rundherum.' },
      { title: 'Mehr Zeit', text: 'An deinen Tagen fährst du, an den anderen entspannst du.' },
      { title: 'Vertrauenskreis', text: 'Jede Familie ist von der Schule verifiziert – keine Fremden.' },
      { title: 'Grünere Insel', text: 'Weniger Fahrten, weniger Kraftstoff, weniger Emissionen.' },
    ],
    bandTitle: 'Bereit, den Schulweg zu teilen?', bandRead: 'Zum Pitch',
  },

  about: {
    eyebrow: 'Der Pitch',
    title: 'Der Schulweg ist kaputt. Wir reparieren ihn – Sitz für Sitz.',
    lead: 'Mallorcas Straßen stauen sich zweimal am Tag, und ein großer Teil davon sind Eltern, die jeweils ein Kind zu denselben Schulen fahren. School Carpool macht aus diesen leeren Sitzen gemeinsame Fahrten zwischen Eltern, die die Schule verifiziert hat.',
    problem: {
      kicker: '01 · Das Problem', title: 'Fast leere Autos, alle in dieselbe Richtung.',
      text: 'Jeden Schultag dasselbe Bild: Schlangen am Schultor, Autos in zweiter Reihe und Eltern, die Zeit für eine Fahrt aufwenden, die ihr Nachbar auch macht. Für eine Insel, die zusätzlich den Tourismusverkehr stemmen muss, ist der Schulweg ein Stau, den niemand braucht.',
    },
    solution: {
      kicker: '02 · Die Lösung', title: 'Eine Fahrgemeinschaft, für die deine Schule bürgt.',
      text: 'Schulen verifizieren ihre Eltern. Eltern mit freien Plätzen veröffentlichen ihren Wochenplan, Eltern mit Bedarf ihren. Wir verbinden sie nach Schule, Viertel und Uhrzeit. Die anfragende Familie bittet um einen Platz, der Fahrer nimmt an. Kontaktdaten werden erst geteilt, wenn beide Seiten zustimmen.',
      cta: 'Demo ausprobieren →',
    },
    moat: {
      kicker: '03 · Warum wir gewinnen', title: 'Vertrauen ist das Schwierige. Damit fangen wir an.',
      items: [
        { title: 'Die Schule als Vertrauensanker', text: 'Eltern fahren nur mit Familien, die die Schule verifiziert hat. Dieses Vertrauen ist das Produkt – und schwer zu kopieren.' },
        { title: 'Hyperlokales Matching', text: 'Gleiche Schule, gleiche oder benachbarte Zone, ±15 Minuten. Der Treffer ist offensichtlich, also sagen Familien ja.' },
        { title: 'Wöchentliche Routinen statt Einzelfahrten', text: 'Einmal eingerichtet, gilt es das ganze Schuljahr. Jedes Match wiederholt sich bis zu 10-mal pro Woche.' },
        { title: 'Netzwerkeffekte pro Schule', text: 'Jede neue Familie bringt Plätze und Nachfrage. Hat eine Schule die kritische Masse erreicht, wächst sie von selbst.' },
      ],
    },
    model: {
      kicker: '04 · Geschäftsmodell', title: 'Kostenlos für Familien, wertvoll für Gemeinden.',
      items: [
        { who: 'Familien', what: 'Registrierung und Matching kostenlos. Optionale Premium-Funktionen (Live-Fahrtstatus, flexible Tausche, Prioritäts-Matching).' },
        { who: 'Schulen', what: 'Kostenlose Werkzeuge, um Eltern zu verifizieren und das Programm zu begleiten. Kürzere Schlangen am Schultor.' },
        { who: 'Gemeinden & Mobilitätsprogramme', what: 'Lizenz pro Schulbezirk: anonymisierte Mobilitätsdaten und messbar weniger Verkehr – passend für Budgets für nachhaltige Mobilität.' },
        { who: 'Lokale Partner', what: 'Gesponserte Vorteile für aktive Fahrgemeinschaften (Tanken, Autowäsche, lokale Geschäfte) – natürlich für ein Community-Produkt.' },
      ],
    },
    roadmap: {
      kicker: '05 · Roadmap', title: 'Vom ersten Schultor auf die ganze Insel.',
      items: [
        { when: 'Jetzt', what: 'Funktionierender Proof of Concept: Verifizierung durch die Schule, wöchentliche Angebote & Anfragen, Matching, Buchungen.' },
        { when: 'Pilot', what: '2–3 Schulen in Palma und Marratxí, ein Trimester. Wir messen eingesparte Autos und die Zufriedenheit der Eltern.' },
        { when: 'Skalieren', what: 'Echte Adressen & routenbasiertes Matching, mobile App, Benachrichtigungen, Schulkalender.' },
        { when: 'Expandieren', what: 'Ganz Mallorca, dann die Balearen und weitere dicht besiedelte Schulregionen in Spanien und Europa.' },
      ],
    },
    ask: {
      kicker: '06 · Was wir suchen', title: 'Hilf uns, den ersten Pilot zu starten.',
      text: 'Wir suchen Pilotschulen, eine Partnergemeinde und frühe Investoren, um School Carpool vom funktionierenden Prototyp an die ersten Schultore Mallorcas zu bringen.',
    },
    band: { title: 'Sieh es dir in Aktion an.', signIn: 'Zur Demo anmelden', home: 'Zur Startseite' },
  },

  signin: {
    title: 'Anmelden',
    intro: 'Das ist eine Demo – es gibt keine Passwörter. Wähle eines der Beispielkonten, um School Carpool aus Sicht einer Schule oder einer Familie zu sehen.',
    adminsTitle: '🏫 Schulverwaltungen', adminsText: 'Verifiziere die Eltern deiner Schule.',
    parentsTitle: '👨‍👩‍👧 Eltern', parentsText: 'Biete freie Plätze in deinem Auto an oder finde eine Fahrt für dein Kind.',
    noSchool: 'Noch keine Schule',
  },

  admin: {
    zone: 'Zone: {zone}',
    intro: 'Du bestätigst, dass Eltern wirklich zu dieser Schule gehören, bevor sie Fahrten teilen können.',
    statOffers: 'Fahrtangebote', statRequests: 'Fahrtanfragen', statSeats: 'belegte Wochenplätze',
    pendingTitle: 'Warten auf Verifizierung ({n})', nobody: 'Niemand wartet.', children: 'Kinder: {list}',
    parentsTitle: 'Eltern', offersTitle: 'Fahrtangebote', requestsTitle: 'Fahrtanfragen', seatsN: '{n} Plätze',
  },

  parent: {
    hi: 'Hallo {name} 👋',
    notApproved: 'Deine Schule muss dich noch verifizieren. Danach kannst du Fahrten anbieten und anfragen.',
    notApprovedDemo: '(Demo: Melde dich als Schulverwaltung an und bestätige dich selbst.)',
    joinPlaceholder: 'Einer weiteren Schule beitreten…', requestMembership: 'Mitgliedschaft anfragen',
    childrenTitle: 'Kinder', childName: 'Name des Kindes', schoolPlaceholder: 'Schule…', addChild: 'Kind hinzufügen',
    offersTitle: '🚗 Meine Fahrtangebote', offerRide: 'Fahrt anbieten', noOffers: 'Du bietest keine Fahrten an.',
    offerLine: 'ab {zone} · {n} Plätze',
    needsTitle: '🙋 Fahrten, die ich brauche', requestRide: 'Fahrt anfragen', noRequests: 'Noch keine Fahrtanfragen.',
    homeZone: 'Wohnzone {zone}', confirmed: '{n} bestätigt', waiting: '{n} wartend', open: '{n} offen',
    findRides: 'Fahrten finden',
    confirmDeleteOffer: 'Dieses Fahrtangebot und seine Buchungen löschen?',
    confirmDeleteRequest: 'Diese Fahrtanfrage und ihre Buchungen löschen?',
  },

  schedule: { copy: 'Mo → alle', copyTitle: 'Montag auf alle Tage kopieren' },

  offerForm: {
    titleNew: 'Fahrt anbieten', titleEdit: 'Fahrtangebot bearbeiten',
    intro: 'Sag anderen verifizierten Eltern deiner Schule, wann du fährst und wie viele Plätze frei sind.',
    school: 'Schule', homeZone: 'Wohnzone (Start / Ende der Fahrt)', seats: 'Freie Plätze für andere Kinder',
    schedule: 'Wochenplan (Abfahrts- / Abholzeit)', active: 'Angebot ist aktiv',
  },

  requestForm: {
    titleNew: 'Fahrt anfragen', titleEdit: 'Fahrtanfrage bearbeiten',
    intro: 'Wann braucht dein Kind eine Fahrt? Wir schlagen Eltern deiner Schule vor, die aus deiner oder einer benachbarten Zone fahren.',
    child: 'Kind', homeZone: 'Wohnzone (Abhol- / Bringort)', schedule: 'Wochenplan (gewünschte Uhrzeit)',
    active: 'Anfrage ist aktiv', save: 'Speichern & Fahrten finden',
  },

  matches: {
    title: 'Fahrten für {name}', viewBookings: 'Meine Buchungen →',
    info: '{school} · Wohnzone {zone} · Fahrer aus derselben oder einer benachbarten Zone, ±15 Min.',
    confirmed: 'Fahrt bestätigt', waiting: 'wartet auf Fahrer', none: 'Noch keine passenden Fahrten. 😕',
    sameZone: 'gleiche Zone', neighbourZone: 'Nachbarzone', leaves: 'Abfahrt {time}',
    diff: '({n} Min. Unterschied)', requestSeat: 'Platz anfragen',
  },

  bookings: {
    driverTitle: '🚗 Kinder, die bei mir mitfahren möchten', noDriver: 'Keine Platzanfragen für deine Fahrten.',
    driverDetail: '(Elternteil {parent}, Zone {zone}, gewünscht {time})', seatsLeft: 'Freie Plätze auf dieser Fahrt: {n}',
    myTitle: '🙋 Fahrten meiner Kinder', noMine: 'Noch keine Buchungen. Öffne „Meine Familie“ und klicke auf „Fahrten finden“.',
    withDriver: '{child} mit {driver}', fromZone: '(ab {zone})',
  },
}
