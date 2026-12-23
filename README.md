# DanVic Hunter

Caza mayor y menor arcade en 3D (three.js) para móvil, PC y mando de Xbox 360, por los Montes de Toledo. Daniel o Victor, siempre acompañados de Miguel, el Abuelo Miguel, David y los perros Zas, Pancho y Toby. La web es estática (GitHub Pages) y no necesita servidor propio. Solo o dos jugadores online.

- `npm install` y `npm run build` generan `game.js` a partir de `src/`.
- `npm start` abre un servidor local y muestra la dirección para entrar desde el móvil en la misma wifi.

Reglas: un tiro a la cabeza, el corazón o los pulmones tumba la pieza casi al momento, según la potencia del arma y la distancia; en otras zonas (también en la pata) huye herida y muere al rato, o se remata. Los puntos son de quien la abate. Si cae a 20 m o menos va a cobrarla el cazador; más lejos va su perro (Pancho con Daniel, Toby con Victor). Un tiro a la cabeza da trofeo seguro: piel (+150), cráneo (+300) o cornamenta (+500) según distancia y limpieza. Cada arma multiplica los puntos según lo difícil que es (de ×1 el cerrojo a ×2,2 la ballesta y ×2,5 el arco). El tiro legendario es solo a la cabeza, con armas sin mira telescópica y desde muy lejos (80 m con el arco, 150 con el cerrojo clásico): los puntos se doblan y da el trofeo legendario: la cabeza del animal en oro (+1500). En el rececho se elige la dificultad de los objetivos, y cuanto más difíciles, más premio. Dar a alguien del equipo resta 500; abatir un águila, un buitre o un lince también resta. Casas, árboles, rocas y torretas paran los disparos; las matas y la hierba, no. El arco se tensa manteniendo pulsado disparar. En el móvil, un toque corto en Disparar dispara; si se mantiene, abre la mira para apuntar arrastrando y dispara al soltar. El juego, menú incluido, siempre se ve en horizontal, aunque el giro de pantalla esté bloqueado. Gana quien más puntos sume, y a igualdad, quien tenga más trofeos.

Los logros (puntos, nivel, trofeos y estrellas) se guardan solo en el navegador de cada jugador. En Ajustes hay un botón para borrarlos todos.

Online: los móviles se encuentran por internet con servicios públicos (PeerJS y dos repetidores MQTT). Cada personaje se reserva por sala y solo entra un jugador en cada uno. Los datos van directos por WebRTC y, si la red no lo permite, por el repetidor.
