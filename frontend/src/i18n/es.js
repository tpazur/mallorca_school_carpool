export default {
  meta: { title: 'School Carpool · Mallorca' },
  demo: { banner: 'Modo demo: funciona por completo en tu navegador, sin servidor', reset: 'Restablecer datos de demo', confirmReset: '¿Restablecer todos los datos de demo al estado inicial?' },
  nav: {
    about: 'Sobre nosotros', schoolAdmin: 'Administración del colegio', myFamily: 'Mi familia', bookings: 'Reservas',
    signIn: 'Iniciar sesión', signOut: 'Cerrar sesión', language: 'Idioma',
  },
  common: {
    save: 'Guardar', cancel: 'Cancelar', edit: 'Editar', delete: 'Eliminar', choose: 'Elegir…',
    approve: 'Aprobar', reject: 'Rechazar', revoke: 'Revocar', accept: 'Aceptar', decline: 'Rechazar',
    cancelBooking: 'Anular', seats: 'Plazas libres: {n}', footer: 'School Carpool · una prueba de concepto para Mallorca',
    backendDown: 'No se puede conectar con el servidor. ¿Está Flask funcionando en el puerto 5000 y con datos de demo (python seed.py)?',
  },
  status: {
    pending: 'pendiente', approved: 'aprobado', rejected: 'rechazado', accepted: 'aceptada',
    declined: 'rechazada', cancelled: 'anulada', paused: 'en pausa',
  },
  days: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'],
  dir: { to_school: 'Al colegio', from_school: 'Del colegio' },

  landing: {
    eyebrow: 'Mallorca · movilidad escolar',
    title: 'Llena los asientos vacíos del trayecto al cole.',
    lead: 'Cada mañana, madres y padres recorren las mismas calles hacia los mismos colegios, muchas veces con un solo niño en el coche. <strong>School Carpool</strong> conecta a familias verificadas de tu colegio para que un coche haga el trabajo de cuatro.',
    ctaSignIn: 'Iniciar sesión', ctaDashboard: 'Ir a mi panel', ctaAbout: 'Conoce la idea',
    today: 'Hoy', withUs: 'Con School Carpool', todayCaption: '4 coches · 4 niños', withUsCaption: '1 coche · 4 niños',
    howTitle: 'Cómo funciona', step: 'Paso {n}',
    steps: [
      { title: 'El colegio verifica', text: 'Tu colegio confirma a cada familia. Solo comparten coche familias del mismo colegio.' },
      { title: 'Las familias comparten plazas', text: '¿Te sobran asientos de camino al cole? Ofrécelos una vez para toda la semana.' },
      { title: 'Nosotros unimos rutas', text: 'Mismo colegio, mismo barrio, misma hora. Recibes sugerencias y el conductor confirma.' },
    ],
    benefitsTitle: 'Por qué les encantará a las familias',
    benefits: [
      { title: 'Menos coches', text: 'Menos colas en la puerta del colegio y en las calles de alrededor.' },
      { title: 'Más tiempo', text: 'Conduce tus días y descansa los demás.' },
      { title: 'Círculo de confianza', text: 'Cada familia está verificada por el colegio, no son desconocidos.' },
      { title: 'Una isla más verde', text: 'Menos trayectos, menos combustible y menos emisiones.' },
    ],
    bandTitle: '¿Listo para compartir el trayecto al cole?', bandRead: 'Lee la propuesta',
  },

  about: {
    eyebrow: 'La propuesta',
    title: 'El trayecto al cole no funciona. Lo arreglamos asiento a asiento.',
    lead: 'Las carreteras de Mallorca se atascan dos veces al día, y gran parte se debe a familias que llevan a un solo niño cada una a los mismos colegios. School Carpool convierte esos asientos vacíos en trayectos compartidos entre familias verificadas por el colegio.',
    problem: {
      kicker: '01 · El problema', title: 'Coches casi vacíos, todos en la misma dirección.',
      text: 'Cada día lectivo se repite la misma escena: colas en la puerta del colegio, coches en doble fila y familias dedicando tiempo a un trayecto que su vecino también está haciendo. En una isla que además soporta el tráfico turístico, el trayecto escolar es un atasco que nadie necesita.',
    },
    solution: {
      kicker: '02 · La solución', title: 'Un coche compartido avalado por tu colegio.',
      text: 'Los colegios verifican a sus familias. Quien tiene plazas libres publica su horario semanal; quien necesita un trayecto, el suyo. Las emparejamos por colegio, barrio y hora. La familia solicita una plaza y el conductor la acepta. Los datos de contacto solo se comparten cuando ambas partes están de acuerdo.',
      cta: 'Prueba la demo →',
    },
    moat: {
      kicker: '03 · Por qué ganamos', title: 'La confianza es lo difícil. Empezamos por ahí.',
      items: [
        { title: 'El colegio como garante', text: 'Las familias solo viajan con familias verificadas por el colegio. Esa confianza es el producto, y es difícil de copiar.' },
        { title: 'Emparejamiento hiperlocal', text: 'Mismo colegio, misma zona o zona vecina, ±15 minutos. La coincidencia es evidente, así que las familias dicen que sí.' },
        { title: 'Hábitos semanales, no viajes sueltos', text: 'Una sola configuración sirve para todo el curso. Cada emparejamiento se repite hasta 10 veces por semana.' },
        { title: 'Efecto red en cada colegio', text: 'Cada nueva familia aporta plazas y demanda. Cuando un colegio alcanza masa crítica, sigue creciendo solo.' },
      ],
    },
    model: {
      kicker: '04 · Modelo de negocio', title: 'Gratis para las familias, valioso para los municipios.',
      items: [
        { who: 'Familias', what: 'Registro y emparejamiento gratuitos. Funciones premium opcionales (estado del trayecto en directo, cambios flexibles, prioridad).' },
        { who: 'Colegios', what: 'Herramientas gratuitas para verificar familias y supervisar el programa. Menos colas en su puerta.' },
        { who: 'Ayuntamientos y programas de movilidad', what: 'Licencia por distrito escolar: datos de movilidad anonimizados y una reducción medible del tráfico, ideal para presupuestos de movilidad sostenible.' },
        { who: 'Socios locales', what: 'Ventajas patrocinadas para quienes comparten coche (combustible, lavado, comercios locales), algo natural en un producto de comunidad.' },
      ],
    },
    roadmap: {
      kicker: '05 · Hoja de ruta', title: 'De la puerta de un colegio a toda la isla.',
      items: [
        { when: 'Ahora', what: 'Prueba de concepto funcional: verificación por el colegio, ofertas y solicitudes semanales, emparejamiento y reservas.' },
        { when: 'Piloto', what: '2–3 colegios en Palma y Marratxí durante un trimestre. Medimos coches ahorrados y satisfacción de las familias.' },
        { when: 'Escalar', what: 'Direcciones reales y emparejamiento por ruta, app móvil, notificaciones, calendarios escolares.' },
        { when: 'Expandir', what: 'Toda Mallorca, después Baleares y otras regiones escolares densas de España y Europa.' },
      ],
    },
    ask: {
      kicker: '06 · Lo que buscamos', title: 'Ayúdanos a lanzar el primer piloto.',
      text: 'Buscamos colegios piloto, un ayuntamiento socio e inversores tempranos para llevar School Carpool de un prototipo funcional a las primeras puertas de colegio en Mallorca.',
    },
    band: { title: 'Míralo en acción.', signIn: 'Entrar en la demo', home: 'Volver al inicio' },
  },

  signin: {
    title: 'Iniciar sesión',
    intro: 'Esto es una demo, no hay contraseñas. Elige una de las cuentas de ejemplo para ver School Carpool desde el punto de vista de un colegio o de una familia.',
    adminsTitle: '🏫 Administración de colegios', adminsText: 'Verifica a las familias de tu colegio.',
    parentsTitle: '👨‍👩‍👧 Familias', parentsText: 'Ofrece plazas libres en tu coche o busca un trayecto para tu hijo o hija.',
    noSchool: 'Todavía sin colegio',
  },

  admin: {
    zone: 'Zona: {zone}',
    intro: 'Verificas que las familias pertenecen realmente a este colegio antes de que puedan compartir coche.',
    statOffers: 'ofertas de trayecto', statRequests: 'solicitudes de trayecto', statSeats: 'plazas semanales ocupadas',
    pendingTitle: 'Pendientes de verificación ({n})', nobody: 'No hay nadie esperando.', children: 'Hijos: {list}',
    parentsTitle: 'Familias', offersTitle: 'Ofertas de trayecto', requestsTitle: 'Solicitudes de trayecto', seatsN: '{n} plazas',
  },

  parent: {
    hi: 'Hola, {name} 👋',
    notApproved: 'Tu colegio todavía tiene que verificarte. Una vez aprobado podrás ofrecer y solicitar trayectos.',
    notApprovedDemo: '(Demo: inicia sesión como administración del colegio y apruébate.)',
    joinPlaceholder: 'Unirse a otro colegio…', requestMembership: 'Solicitar acceso',
    childrenTitle: 'Hijos', childName: 'Nombre del niño o niña', schoolPlaceholder: 'Colegio…', addChild: 'Añadir hijo',
    offersTitle: '🚗 Trayectos que ofrezco', offerRide: 'Ofrecer trayecto', noOffers: 'No ofreces ningún trayecto.',
    offerLine: 'desde {zone} · {n} plazas',
    needsTitle: '🙋 Trayectos que necesito', requestRide: 'Solicitar trayecto', noRequests: 'Todavía no hay solicitudes.',
    homeZone: 'zona de casa {zone}', confirmed: '{n} confirmados', waiting: '{n} en espera', open: '{n} abiertos',
    findRides: 'Buscar trayectos',
    confirmDeleteOffer: '¿Eliminar esta oferta y sus reservas?',
    confirmDeleteRequest: '¿Eliminar esta solicitud y sus reservas?',
  },

  schedule: { copy: 'Lun → todos', copyTitle: 'Copiar el lunes a todos los días' },

  offerForm: {
    titleNew: 'Ofrecer un trayecto', titleEdit: 'Editar oferta',
    intro: 'Indica a otras familias verificadas de tu colegio cuándo conduces y cuántas plazas libres tienes.',
    school: 'Colegio', homeZone: 'Zona de casa (donde empieza / termina el trayecto)', seats: 'Plazas libres para otros niños',
    schedule: 'Horario semanal (hora de salida / recogida)', active: 'Oferta activa',
  },

  requestForm: {
    titleNew: 'Solicitar un trayecto', titleEdit: 'Editar solicitud',
    intro: '¿Cuándo necesita tu hijo o hija un trayecto? Te sugeriremos familias de tu colegio que salen de tu zona o de una zona vecina.',
    child: 'Hijo/a', homeZone: 'Zona de casa (lugar de recogida / entrega)', schedule: 'Horario semanal (hora deseada)',
    active: 'Solicitud activa', save: 'Guardar y buscar trayectos',
  },

  matches: {
    title: 'Trayectos para {name}', viewBookings: 'Ver mis reservas →',
    info: '{school} · zona de casa {zone} · conductores de la misma zona o de zonas vecinas, con ±15 min.',
    confirmed: 'trayecto confirmado', waiting: 'esperando al conductor', none: 'Todavía no hay trayectos compatibles. 😕',
    sameZone: 'misma zona', neighbourZone: 'zona vecina', leaves: 'Sale a las {time}',
    diff: '({n} min de diferencia)', requestSeat: 'Solicitar plaza',
  },

  bookings: {
    driverTitle: '🚗 Niños que quieren ir conmigo', noDriver: 'No hay solicitudes de plaza para tus trayectos.',
    driverDetail: '(familia {parent}, zona {zone}, desea {time})', seatsLeft: 'Plazas libres en este trayecto: {n}',
    myTitle: '🙋 Trayectos de mis hijos', noMine: 'Todavía no hay reservas. Abre «Mi familia» y pulsa «Buscar trayectos».',
    withDriver: '{child} con {driver}', fromZone: '(desde {zone})',
  },
}
