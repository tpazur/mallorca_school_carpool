# School Carpool – Mallorca

**App para que familias verificadas del mismo colegio compartan el coche en el trayecto escolar.**

## ¿A quién ayuda?

A **Ana**, madre en **Son Armadams (Palma)**, que cada mañana lleva en coche a su hijo **Marc** a la
**Escola Santa Catalina**. Casi siempre va sola con él en el coche.

## El problema

Cada día de colegio Ana hace dos veces el mismo trayecto de 10–15 minutos y se queda atascada en la
puerta del colegio, mientras otras familias del mismo colegio y de su barrio hacen la misma ruta con
asientos libres, sin que ella tenga una forma de confianza de encontrarlas.

## Qué hemos construido y cómo se usa

Una aplicación web (Vue + Flask) con tres roles:

- **Colegio:** verifica a cada familia. Solo los padres aprobados por el colegio pueden ofrecer o pedir plazas.
- **Padres que ofrecen plazas:** indican su zona, el número de asientos libres y un horario semanal
  (lunes a viernes, ida y/o vuelta, con hora).
- **Padres que buscan plaza:** registran a su hijo, su zona y los trayectos que necesitan cada semana.

**Emparejamiento automático:** para cada trayecto pedido, la app propone ofertas del **mismo colegio**,
el **mismo día y sentido**, con una diferencia de **±15 minutos** como máximo y de la **misma zona o una
zona vecina**, siempre que quede un asiento libre. Las ofertas de la misma zona aparecen primero.

**Uso en 4 pasos:**
1. El padre o la madre entra y el colegio lo aprueba.
2. Pide un trayecto para su hijo (zona, días y hora).
3. Ve los conductores sugeridos y pulsa *Request seat*.
4. El conductor acepta. A partir de ahí ambas familias ven el teléfono de la otra para organizarse.

## Qué mejora

- **Menos coches:** cuatro niños de la misma zona pueden ir al colegio en **1 coche en vez de 4**.
- **Tiempo para Ana:** si Joan, su vecino, lleva a Marc los martes y jueves, Ana se ahorra **4 de sus
  10 trayectos semanales (−40 %)**, es decir, unas **1–2 horas** al volante cada semana, además de la
  gasolina de esos trayectos.
- **Confianza:** solo familias verificadas por el propio colegio. No se viaja con desconocidos.
- **Menos atascos y emisiones** en la puerta del colegio y en las calles de alrededor.

*Las cifras son estimaciones a partir del ejemplo, no datos medidos.*

## Qué está simulado o aún no funciona

- **Sin inicio de sesión real:** se elige cualquier usuario de demostración. Los colegios no pueden darse de alta solos.
- **Zonas fijas:** lista predefinida de barrios con vecinos fijos. No hay direcciones, GPS ni rutas con varias recogidas.
- **Solo datos de demostración** (SQLite, generados con `seed.py`).
- **Sin notificaciones**, sin festivos y sin cambios puntuales: las reservas son por trayecto semanal.
- **Seguridad no modelada:** sillas infantiles, comprobación de conductores y consentimientos.
- La interfaz de la app está en **inglés**.

## Cómo probarlo

**Demo:** _enlace pendiente_ <!-- TODO: añadir URL de la demo -->

**Sin servidor:** abre [`demo/demo.html`](demo/demo.html) directamente en el navegador. Es la misma
interfaz en un solo archivo, con una copia del API que se ejecuta en el navegador
(`frontend/src/demo/mockBackend.js`) y los mismos datos demo. Los cambios se guardan en el navegador y el
botón *Restablecer datos de demo* los reinicia. Tras cambiar el frontend o el API, regenérala con
`cd frontend && npm run build:demo`.

**En local** (requiere Python 3.11+; si no hay Node 18+, `run.sh` lo descarga):

```bash
./run.sh          # compila el frontend, prepara el backend y carga los datos demo → http://127.0.0.1:5000
./run.sh --seed   # igual, pero reinicia los datos demo
```

**Recorrido de prueba con los datos demo** (botón *Sign in* → elegir usuario):

1. Entra como **Admin Santa Catalina** y aprueba a **Ana Serra**.
2. Entra como **Ana Serra** → *Rides I need* → *Request a ride*: hijo **Marc**, zona **Son Armadams**,
   **martes y jueves, ida al colegio a las 08:30**.
3. Aparecen las sugerencias: **Joan Riera** (misma zona) va por delante de **Marta Ferrer** (zona vecina).
   Pulsa *Request seat*.
4. Entra como **Joan Riera** → *Bookings* → acepta. Baja el número de plazas libres y ambos ven el teléfono del otro.

Otros casos incluidos:
- **Carlos Martín** vive en Portixol, que no es vecina de ninguna zona con conductor, así que no recibe sugerencias.
- Las familias del **Col·legi Marratxí** nunca se emparejan con las de Santa Catalina.
