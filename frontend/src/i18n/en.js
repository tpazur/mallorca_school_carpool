export default {
  meta: { title: 'School Carpool · Mallorca' },
  demo: { banner: 'Demo mode – runs entirely in your browser, no server needed', reset: 'Reset demo data', confirmReset: 'Reset all demo data to the initial state?' },
  nav: {
    about: 'About', schoolAdmin: 'School admin', myFamily: 'My family', bookings: 'Bookings',
    signIn: 'Sign in', signOut: 'Sign out', language: 'Language',
  },
  common: {
    save: 'Save', cancel: 'Cancel', edit: 'Edit', delete: 'Delete', choose: 'Choose…',
    approve: 'Approve', reject: 'Reject', revoke: 'Revoke', accept: 'Accept', decline: 'Decline',
    cancelBooking: 'Cancel', seats: 'Free seats: {n}', footer: 'School Carpool · a proof of concept for Mallorca',
    backendDown: 'Backend not reachable – is Flask running on port 5000 and seeded (python seed.py)?',
  },
  status: {
    pending: 'pending', approved: 'approved', rejected: 'rejected', accepted: 'accepted',
    declined: 'declined', cancelled: 'cancelled', paused: 'paused',
  },
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  dir: { to_school: 'To school', from_school: 'From school' },

  landing: {
    eyebrow: 'Mallorca · school mobility',
    title: 'Fill the empty seats on the school run.',
    lead: 'Every school morning, parents drive the same streets to the same schools – often with just one child in the car. <strong>School Carpool</strong> connects verified parents from your school so one car can do the job of four.',
    ctaSignIn: 'Sign in', ctaDashboard: 'Go to my dashboard', ctaAbout: 'About the idea',
    today: 'Today', withUs: 'With School Carpool', todayCaption: '4 cars · 4 kids', withUsCaption: '1 car · 4 kids',
    howTitle: 'How it works', step: 'Step {n}',
    steps: [
      { title: 'Schools verify', text: 'Your school confirms every parent. Only families from the same school can share rides.' },
      { title: 'Parents share seats', text: 'Got free seats on your way to school? Offer them – once, for the whole week.' },
      { title: 'We match routes', text: 'Same school, same neighbourhood, same time. You get suggestions, the driver says yes.' },
    ],
    benefitsTitle: 'Why families will love it',
    benefits: [
      { title: 'Fewer cars', text: 'Less queueing at the school gate and on the roads around it.' },
      { title: 'Time back', text: 'Drive on your days, relax on the others.' },
      { title: 'Trusted circle', text: 'Every parent is verified by the school, not by strangers.' },
      { title: 'Greener island', text: 'Fewer journeys, less fuel and lower emissions.' },
    ],
    bandTitle: 'Ready to share the school run?', bandRead: 'Read the pitch',
  },

  about: {
    eyebrow: 'The pitch',
    title: 'The school run is broken. We fill it, one empty seat at a time.',
    lead: "Mallorca's roads jam twice a day, and much of that is parents driving one child each to the same schools. School Carpool turns those empty seats into shared rides between parents the school has verified.",
    problem: {
      kicker: '01 · The problem', title: 'Near-empty cars, all going the same way.',
      text: 'Every school day the same scene plays out: queues at the school gate, double-parked cars, and parents spending time on a trip their neighbour is making too. For an island that also has to handle peak tourism traffic, the school run is congestion that nobody needs.',
    },
    solution: {
      kicker: '02 · The solution', title: 'A carpool your school vouches for.',
      text: 'Schools verify their parents. Parents with free seats publish a weekly schedule; parents who need a ride publish theirs. We match them by school, neighbourhood and time. The requesting parent asks for a seat and the driver accepts. Contact details are only shared once both sides agree.',
      cta: 'Try the demo →',
    },
    moat: {
      kicker: '03 · Why we win', title: 'Trust is the hard part. We start with it.',
      items: [
        { title: 'Schools as the trust anchor', text: 'Parents only ride with families the school has verified. That trust is the product – and it is hard to copy.' },
        { title: 'Hyper-local matching', text: 'Same school, same or neighbouring zone, ±15 minutes. The match feels obvious, so families say yes.' },
        { title: 'Weekly habits, not one-off trips', text: 'A single setup covers the whole school year. Every match repeats up to 10 times a week.' },
        { title: 'Network effects per school', text: 'Each new family adds seats and demand. Once a school reaches critical mass, it keeps growing.' },
      ],
    },
    model: {
      kicker: '04 · Business model', title: 'Free for families, valuable for cities.',
      items: [
        { who: 'Families', what: 'Free to join and match. Optional premium features (live trip status, flexible swaps, priority matching).' },
        { who: 'Schools', what: 'Free admin tools for verifying parents and overseeing the scheme. It shortens the queue at their gate.' },
        { who: 'Councils & mobility programmes', what: 'Licence for school districts: anonymised mobility insights and measurable traffic reduction, a good fit for sustainable-mobility budgets.' },
        { who: 'Local partners', what: 'Sponsored perks for active carpoolers (fuel, car wash, local shops) – a natural fit for a community product.' },
      ],
    },
    roadmap: {
      kicker: '05 · Roadmap', title: 'From one school gate to the whole island.',
      items: [
        { when: 'Now', what: 'Working proof of concept: school verification, weekly offers & requests, matching, bookings.' },
        { when: 'Pilot', what: '2–3 schools in Palma and Marratxí, one term. Measure cars saved and parent satisfaction.' },
        { when: 'Scale', what: 'Real addresses & route-aware matching, mobile app, notifications, school calendars.' },
        { when: 'Expand', what: 'All of Mallorca, then the Balearics and other dense school regions in Spain and Europe.' },
      ],
    },
    ask: {
      kicker: '06 · The ask', title: 'Help us run the first pilot.',
      text: 'We are looking for pilot schools, a council partner and early investors to take School Carpool from a working prototype to the first school gates in Mallorca.',
    },
    band: { title: 'See it in action.', signIn: 'Sign in to the demo', home: 'Back to home' },
  },

  signin: {
    title: 'Sign in',
    intro: "This is a demo – there are no passwords. Pick one of the seeded accounts to see School Carpool from a school's or a parent's point of view.",
    adminsTitle: '🏫 School admins', adminsText: 'Verify the parents of your school.',
    parentsTitle: '👨‍👩‍👧 Parents', parentsText: 'Offer free seats in your car or find a ride for your child.',
    noSchool: 'No school yet',
  },

  admin: {
    zone: 'Zone: {zone}',
    intro: 'You verify that parents really belong to this school before they can share rides.',
    statOffers: 'ride offers', statRequests: 'ride requests', statSeats: 'weekly seat-trips filled',
    pendingTitle: 'Pending verification ({n})', nobody: 'Nobody waiting.', children: 'Children: {list}',
    parentsTitle: 'Parents', offersTitle: 'Ride offers', requestsTitle: 'Ride requests', seatsN: '{n} seats',
  },

  parent: {
    hi: 'Hi {name} 👋',
    notApproved: 'Your school still has to verify you. Once approved you can offer and request rides.',
    notApprovedDemo: '(Demo: sign in as the school admin and approve yourself.)',
    joinPlaceholder: 'Join another school…', requestMembership: 'Request membership',
    childrenTitle: 'Children', childName: "Child's name", schoolPlaceholder: 'School…', addChild: 'Add child',
    offersTitle: '🚗 Rides I offer', offerRide: 'Offer a ride', noOffers: 'You are not offering any rides.',
    offerLine: 'from {zone} · {n} seats',
    needsTitle: '🙋 Rides I need', requestRide: 'Request a ride', noRequests: 'No ride requests yet.',
    homeZone: 'home zone {zone}', confirmed: '{n} confirmed', waiting: '{n} waiting', open: '{n} open',
    findRides: 'Find rides',
    confirmDeleteOffer: 'Delete this ride offer and its bookings?',
    confirmDeleteRequest: 'Delete this ride request and its bookings?',
  },

  schedule: { copy: 'Mon → all', copyTitle: 'Copy Monday to all days' },

  offerForm: {
    titleNew: 'Offer a ride', titleEdit: 'Edit ride offer',
    intro: 'Tell other verified parents at your school when you drive and how many free seats you have.',
    school: 'School', homeZone: 'Home zone (where you start / end the trip)', seats: 'Free seats for other children',
    schedule: 'Weekly schedule (departure / pick-up time)', active: 'Offer is active',
  },

  requestForm: {
    titleNew: 'Request a ride', titleEdit: 'Edit ride request',
    intro: "When does your child need a ride? We'll suggest parents from your school driving from your zone or a neighbouring one.",
    child: 'Child', homeZone: 'Home zone (pick-up / drop-off area)', schedule: 'Weekly schedule (desired time)',
    active: 'Request is active', save: 'Save & find rides',
  },

  matches: {
    title: 'Rides for {name}', viewBookings: 'View my bookings →',
    info: '{school} · home zone {zone} · showing drivers from the same or neighbouring zones within ±15 min.',
    confirmed: 'ride confirmed', waiting: 'waiting for driver', none: 'No matching rides yet. 😕',
    sameZone: 'same zone', neighbourZone: 'neighbouring zone', leaves: 'Leaves {time}',
    diff: '({n} min difference)', requestSeat: 'Request seat',
  },

  bookings: {
    driverTitle: '🚗 Children who want to ride with me', noDriver: 'No seat requests for your rides.',
    driverDetail: '(parent {parent}, zone {zone}, wants {time})', seatsLeft: 'Free seats on this trip: {n}',
    myTitle: "🙋 My children's rides", noMine: 'No bookings yet. Open "My family" and click "Find rides".',
    withDriver: '{child} with {driver}', fromZone: '(from {zone})',
  },
}
