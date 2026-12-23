export const CHARS = {
  daniel: { name: 'Daniel', line: 'Pequeño y rápido', perk: 'Corre más y hace menos ruido', speed: 1.16, noise: .7, steady: 1, col: 0x3f7fb0 },
  victor: { name: 'Victor', line: 'Grande y con pulso firme', perk: 'Más potencia y menos retroceso', speed: 1, noise: 1, steady: .45, dmg: 1.15, col: 0xb5532c },
  miguel: { name: 'Miguel', line: 'Guía de la cuadrilla', col: 0x7d8a4a },
  abuelo: { name: 'Abuelo Miguel', line: 'El que más sabe del monte', col: 0x9aa3ad },
  david: { name: 'David', line: 'Joven y fuerte, abre camino', col: 0xe0b23e }
};
export const GUIDES = ['miguel', 'abuelo', 'david'];
/* Perros: lead = a quien siguen; own = para quien cobran (Zas no puntua). No se enseña en pantalla de quien es cada uno */
export const DOGS = { zas: { name: 'Zas', sp: 'perro', lead: 'miguel', sc: .66 }, pancho: { name: 'Pancho', sp: 'pancho', lead: 'daniel', own: 'daniel', sc: .7 }, toby: { name: 'Toby', sp: 'toby', lead: 'victor', own: 'victor', sc: .65 } };
/* pts base; peso y puntuacion de trofeo por rango; herd = tamaño de grupo */
export const SPECIES = {
  ciervo: { name: 'Venado', plural: 'venados', hp: 100, walk: 1.3, run: 11.5, scale: 1.18, pts: 300, kg: [90, 165], trophy: [110, 210], herd: [1, 4], female: 'Cierva', call: 'berrea', r: .3 },
  corzo: { name: 'Corzo', plural: 'corzos', hp: 48, walk: 1.2, run: 12, scale: .74, pts: 260, kg: [18, 30], trophy: [70, 150], herd: [1, 2], female: 'Corza', call: 'ladra', r: .22 },
  gamo: { name: 'Gamo', plural: 'gamos', hp: 80, walk: 1.2, run: 11, scale: .97, pts: 280, kg: [60, 100], trophy: [120, 200], herd: [2, 4], female: 'Gama', call: 'ronca', r: .27 },
  muflon: { name: 'Muflón', plural: 'muflones', hp: 72, walk: 1.1, run: 10.5, scale: .82, pts: 320, kg: [35, 60], trophy: [140, 230], herd: [2, 5], female: 'Muflona', call: 'balido', r: .27 },
  jabali: { name: 'Jabalí', plural: 'jabalíes', hp: 115, walk: 1.2, run: 9.5, scale: .98, pts: 340, kg: [60, 130], trophy: [70, 125], herd: [1, 4], female: 'Jabalina', call: 'gruñido', r: .3, charge: true },
  cabra: { name: 'Macho montés', plural: 'machos monteses', hp: 78, walk: 1.1, run: 10, scale: .9, pts: 380, kg: [60, 110], trophy: [160, 260], herd: [2, 4], female: 'Cabra montés', call: 'balido', r: .27 },
  zorro: { name: 'Zorro', plural: 'zorros', hp: 25, walk: 1.5, run: 10.5, scale: .62, pts: 150, kg: [5, 9], trophy: [20, 40], herd: [1, 1], r: .17 },
  lince: { name: 'Lince ibérico', plural: 'linces', hp: 40, walk: 1.2, run: 12, scale: .72, pts: -800, kg: [10, 15], trophy: [0, 0], herd: [1, 1], protected: true, r: .2 },
  // Caza menor (al final, para no cambiar los indices). ear = distancia a la que se asusta; fly = altura de vuelo
  conejo: { name: 'Conejo', plural: 'conejos', hp: 12, walk: 1, run: 8.5, scale: .5, pts: 90, kg: [.9, 1.5], herd: [2, 4], female: 'Coneja', call: 'chillido', r: .12, small: true, ear: .5, zig: .9 },
  liebre: { name: 'Liebre', plural: 'liebres', hp: 18, walk: 1, run: 13, scale: .58, pts: 140, kg: [2, 3.2], herd: [1, 2], female: 'Liebre', call: 'chillido', r: .12, small: true, ear: .55, zig: .6 },
  perdiz: { name: 'Perdiz roja', plural: 'perdices', hp: 11, walk: .9, run: 13, scale: .5, pts: 130, kg: [.4, .5], herd: [3, 6], female: 'Perdiz roja', call: 'cuchicheo', r: .12, small: true, ear: .65, zig: .2, fly: 4 },
  faisan: { name: 'Faisán', plural: 'faisanes', hp: 14, walk: .9, run: 11, scale: .62, pts: 120, kg: [1.1, 1.6], herd: [1, 3], female: 'Faisana', call: 'faisan', r: .13, small: true, ear: .55, zig: .15, fly: 7 },
  paloma: { name: 'Paloma torcaz', plural: 'palomas torcaces', hp: 10, walk: .6, run: 15, scale: .48, pts: 120, kg: [.4, .55], herd: [3, 6], female: 'Paloma torcaz', call: 'arrullo', r: .12, small: true, ear: .8, zig: .25, fly: 13 },
  // Aves del cielo: sky = [altura min, max, radio min, max]. Aguilas y buitres estan protegidos y restan
  corneja: { name: 'Corneja', plural: 'cornejas', hp: 11, walk: 9, run: 12, scale: .62, pts: 110, kg: [.4, .6], herd: [2, 4], female: 'Corneja', r: .12, small: true, fly: 20, sky: [13, 24, 14, 30] },
  buitre: { name: 'Buitre leonado', plural: 'buitres', hp: 40, walk: 8, run: 10, scale: 1.4, pts: -600, kg: [7, 10], herd: [1, 1], female: 'Buitre leonado', r: .2, small: true, fly: 45, sky: [34, 56, 26, 46], protected: true },
  aguila: { name: 'Águila imperial', plural: 'águilas', hp: 30, walk: 10, run: 13, scale: 1.1, pts: -800, kg: [3, 4], herd: [1, 1], female: 'Águila imperial', r: .2, small: true, fly: 35, sky: [25, 42, 22, 38], protected: true }
};
/* bono: por cuanto multiplica los puntos, mas cuanto mas dificil es el arma. lej: metros desde los que un tiro a la cabeza es legendario (solo armas sin mira telescopica) */
export const WEAPONS = [
  { id: 'cerrojo', name: 'Cerrojo .30-06', type: 'Rifle con visor', bono: 1, dmg: 95, rof: 1.05, mag: 5, reload: 2.2, fov: 17, scope: true, spread: .012, noise: 1, kick: .035, lvl: 1, desc: 'El clásico. Preciso y contundente.' },
  { id: 'mauser', name: 'Cerrojo clásico 7x57', type: 'Rifle con mira de hierro', bono: 1.4, lej: 150, dmg: 88, rof: .85, mag: 5, reload: 2, fov: 32, spread: .012, noise: 1, kick: .032, lvl: 1, desc: 'Cerrojo sin visor: alza, punto de mira y puntería limpia.', drop: 150 },
  { id: 'escopeta', name: 'Escopeta cal. 12', type: 'Bala Brenneke, punto de mira', bono: 1.6, lej: 85, dmg: 130, rof: .55, mag: 2, reload: 1.5, fov: 48, spread: .018, noise: 1, kick: .05, lvl: 1, desc: 'Demoledora hasta 35 m. De lejos la bala pierde casi toda la fuerza.' , drop: 35, fall: 35, min: .1 },
  { id: 'arco', name: 'Arco de poleas', type: 'Arco con pines', bono: 2.5, lej: 80, dmg: 92, rof: .95, mag: 1, reload: .7, fov: 34, spread: .004, noise: .08, kick: .008, vel: 95, zero: 20, lvl: 1, desc: 'Silencioso. Mantén pulsado disparar para tensar y suelta en lo alto de la barra. Pines a 20, 40 y 60 m.' , drop: 60, auto: true },
  { id: 'semi', name: 'Semiautomático .308', type: 'Rifle con punto rojo', bono: 1.1, lej: 150, dmg: 74, rof: .28, mag: 8, reload: 2.1, fov: 34, holo: true, spread: .016, noise: 1, kick: .024, lvl: 2, desc: 'Punto rojo y disparo rápido para la montería.' },
  { id: 'palanca', name: 'Palanca .45-70', type: 'Rifle con mira de hierro', bono: 1.5, lej: 130, dmg: 112, rof: .62, mag: 6, reload: 2.4, fov: 40, spread: .014, noise: 1, kick: .04, lvl: 3, desc: 'Sabor clásico con pegada de monte cerrado.' , drop: 110 },
  { id: 'ballesta', name: 'Ballesta', type: 'Ballesta con visor', bono: 2.2, dmg: 118, rof: 1, mag: 1, reload: 1.25, fov: 24, scope: true, spread: .006, noise: .12, kick: .012, vel: 130, zero: 30, lvl: 4, desc: 'Silenciosa y con visor.', drop: 90, auto: true },
  { id: 'express', name: 'Express 9,3x74R', type: 'Rifle doble, mira de hierro', bono: 1.3, lej: 140, dmg: 150, rof: .25, mag: 2, reload: 1.6, fov: 42, spread: .015, noise: 1.1, kick: .06, lvl: 5, desc: 'Dos cañones, dos disparos, cero dudas.' },
  { id: 'magnum', name: 'Magnum .300 WM', type: 'Largo alcance con visor', bono: 1, dmg: 170, rof: 1.25, mag: 4, reload: 2.5, fov: 9, scope: true, spread: .015, noise: 1.2, kick: .055, lvl: 6, desc: 'Para el rececho largo en la sierra.' },
  { id: 'superpuesta', name: 'Superpuesta cal. 12', type: 'Perdigones, para caza menor', bono: 1.2, lej: 70, dmg: 62, rof: .28, mag: 2, reload: 1.3, fov: 50, spread: .012, noise: .8, kick: .03, lvl: 1, pel: .034, small: true, drop: 28, fall: 40, min: .08, desc: 'Dos tiros de perdigón que abren abanico: perfecta al vuelo hasta 55 m. En caza mayor apenas hace daño.' },
  { id: 'carabina', name: 'Carabina .22', type: 'Rifle ligero con visor', bono: 1.3, dmg: 30, rof: .5, mag: 10, reload: 1.9, fov: 18, scope: true, spread: .006, noise: .3, kick: .008, lvl: 1, small: true, drop: 90, desc: 'Precisa y poco ruidosa: conejos y liebres sin espantar al resto.' }
];
export const WIDX = Object.fromEntries(WEAPONS.map((w, i) => [w.id, i]));

/* Los colores de cada mapa: cielo, luz y suelo */
export const MAPS = {
  sanpablo: {
    name: 'San Pablo de los Montes', sub: 'Robledal al amanecer', seed: 1103, info: 'Robles en otoño, jaras y arroyo de sierra',
    sky: [0x3f78b5, 0xf6c795], sun: [-.55, .42, -.6], sunC: 0xffdcae, sunI: 2.5, hemi: [0xbdd3ea, 0x6b5a3c, 1.35], fog: [0xe4c6a2, 70, 360],
    grd: [0x6f7a37, 0x97834a, 0x7d6a48, 0x8b8578], grass: 0xa9ae5c, grassD: .9, clouds: .5, part: ['leaf', 0xd08a35, 60],
    trees: [['roble', 760], ['encina', 120], ['jara', 520], ['romero', 220], ['roca', 130]], tree: 1,
    spawn: { ciervo: 4, corzo: 3, jabali: 3, zorro: .6, lince: .35 }, count: 15,
    goals: [{ k: 'sp', sp: 'ciervo', n: 3 }, { k: 'sp', sp: 'jabali', n: 2 }, { k: 'pts', n: 6000 }],
    menor: { conejo: 4, paloma: 3, perdiz: 2, liebre: 1 },
    goalsM: [{ k: 'sp', sp: 'conejo', n: 4 }, { k: 'vuelo', n: 3 }, { k: 'pts', n: 3000 }]
  },
  galvez: {
    name: 'Pulgar', sub: 'Cereal y olivos al atardecer', seed: 2207, info: 'Rastrojos, olivares y el castillo',
    sky: [0x5a83b8, 0xffb168], sun: [.75, .28, -.4], sunC: 0xffbf78, sunI: 2.9, hemi: [0xd6cbe0, 0x8a6a3a, 1.25], fog: [0xf0bd85, 90, 430],
    grd: [0xb8953f, 0x93803c, 0x9a6b40, 0x9b8a6d], grass: 0xe6c66a, grassD: 1, clouds: .4, part: ['dust', 0xffe2a8, 70],
    trees: [['encina', 60], ['romero', 160], ['roca', 45], ['jara', 60]], tree: 1,
    spawn: { jabali: 4, corzo: 4, gamo: 2, zorro: 1.2 }, count: 14,
    goals: [{ k: 'sp', sp: 'corzo', n: 3 }, { k: 'dist', n: 90 }, { k: 'pts', n: 6500 }],
    menor: { perdiz: 5, liebre: 3, conejo: 2, paloma: 1.5 },
    goalsM: [{ k: 'sp', sp: 'perdiz', n: 4 }, { k: 'sp', sp: 'liebre', n: 2 }, { k: 'pts', n: 3500 }]
  },
  yebenes: {
    name: 'Los Yébenes', sub: 'Dehesa y molinos a mediodía', seed: 3301, info: 'Encinas, alcornoques y charca bajo los molinos',
    sky: [0x2c74c4, 0xc3dff0], sun: [.35, .85, .4], sunC: 0xfff3dc, sunI: 2.9, hemi: [0xcfe4f7, 0x7c6b45, 1.4], fog: [0xc9dbe3, 100, 460],
    grd: [0x8c8a42, 0xb19a55, 0x9c7a4e, 0x9a9384], grass: 0xcdbb68, grassD: .85, clouds: .6, part: ['dust', 0xffffff, 40],
    trees: [['encina', 260], ['alcornoque', 150], ['jara', 330], ['romero', 220], ['roca', 90]], tree: 1.1,
    spawn: { ciervo: 3, gamo: 4, muflon: 4, jabali: 2, lince: .4 }, count: 16,
    goals: [{ k: 'sp', sp: 'gamo', n: 2 }, { k: 'sp', sp: 'muflon', n: 2 }, { k: 'vital', n: 4 }],
    menor: { perdiz: 3, conejo: 4, faisan: 3, paloma: 1.5 },
    goalsM: [{ k: 'sp', sp: 'faisan', n: 3 }, { k: 'sp', sp: 'conejo', n: 3 }, { k: 'cobro', n: 5 }]
  },
  toledo: {
    name: 'Toledo', sub: 'Aguardo nocturno junto al Tajo', seed: 4409, info: 'Cigarrales con la ciudad iluminada al fondo', night: true,
    sky: [0x0c1836, 0x3b4c78], sun: [-.4, .6, .55], sunC: 0xb9ceff, sunI: 2.4, hemi: [0x8ea4da, 0x434c66, 2.1], fog: [0x2a3a62, 80, 520],
    grd: [0x6c7a4c, 0x7d7a52, 0x7a6848, 0x7f7c78], grass: 0x93a06a, grassD: .7, clouds: .3, part: ['fire', 0xd8ff7a, 60],
    trees: [['olivo', 170], ['encina', 130], ['pino', 60], ['jara', 200], ['romero', 220], ['roca', 110]], tree: 1,
    spawn: { jabali: 7, corzo: 2, zorro: 1.4, ciervo: 1 }, count: 15,
    goals: [{ k: 'sp', sp: 'jabali', n: 4 }, { k: 'vital', n: 3 }, { k: 'pts', n: 6000 }],
    menor: { conejo: 6, liebre: 3 },
    goalsM: [{ k: 'sp', sp: 'conejo', n: 5 }, { k: 'sp', sp: 'liebre', n: 2 }, { k: 'cobro', n: 5 }]
  },
  gredos: {
    name: 'Sierra nevada de Gredos', sub: 'Nieve y machos monteses', seed: 5507, info: 'Alta montaña al norte de Toledo, laguna helada', snow: true,
    sky: [0x3f78b5, 0xd3e2ef], sun: [.5, .5, .45], sunC: 0xfff1de, sunI: 2.5, hemi: [0xcfe2f8, 0x8ea2ba, 1.15], fog: [0xb4cade, 70, 720],
    grd: [0xeef3f8, 0xdde7f0, 0xbfcad6, 0x7d7f84], grass: 0xb9b48c, grassD: .16, clouds: .75, part: ['snow', 0xffffff, 1400],
    trees: [['pinonieve', 520], ['piorno', 200], ['roca', 260]], tree: 1,
    spawn: { cabra: 6, ciervo: 2, jabali: 1.4, corzo: 1, zorro: .5 }, count: 15,
    goals: [{ k: 'sp', sp: 'cabra', n: 3 }, { k: 'dist', n: 110 }, { k: 'pts', n: 7000 }],
    menor: { liebre: 4, perdiz: 4 },
    goalsM: [{ k: 'sp', sp: 'liebre', n: 3 }, { k: 'sp', sp: 'perdiz', n: 3 }, { k: 'pts', n: 3000 }]
  }
};
export const MAPIDS = Object.keys(MAPS);
export const MEDALS = [['Selectivo', 1], ['Bronce', 1.2], ['Plata', 1.5], ['Oro', 2]];
export const ZONES = { heart: ['Corazón', 1.6], lung: ['Pulmones', 1.4], head: ['Cabeza', 1.6], neck: ['Cuello', 1.25], body: ['Cuerpo', 1], leg: ['Pata', .8] };
/* Heridas. LIFE = segundos que aguanta segun donde le den; LENTA = cuanto corre herida. Cabeza, corazon y pulmones la tumban casi al momento: cuanta mas potencia y menos distancia, antes */
export const LIFE = { head: .15, heart: .5, lung: .9, neck: 7, body: 20, leg: 38 };
export const LENTA = { head: .05, heart: .3, lung: .35, neck: .65, body: .75, leg: .5 };
export const FLOJO = .22; // por debajo de esta potencia, ni la cabeza es mortal
export const FUEGO = 500; // puntos que cuesta dar a alguien del equipo
export const VITAL = { head: 1, heart: 1, lung: 1 };
export const CERCA = 20; // metros: hasta aqui la cobra a mano el cazador que la abatio; mas lejos va su perro
/* Trofeos. A la cabeza es seguro; con los demas tiros, solo a veces */
export const TROFEOS = [null, { name: 'Piel', plural: 'pieles', pts: 150 }, { name: 'Cráneo', plural: 'cráneos', pts: 300 }, { name: 'Cornamenta', plural: 'cornamentas', pts: 500 }, { name: 'Cabeza de oro', plural: 'cabezas de oro', pts: 1500 }];
export const LEGEND = 2; // un tiro legendario (cabeza, muy lejos y sin visor) multiplica ademas los puntos y da la cabeza de oro
export const veces = n => '×' + String(n).replace('.', ',');
export const TROF_P = { heart: .45, lung: .3, neck: .15, body: .05, leg: 0 };
export const CUERNOS = ['ciervo', 'corzo', 'gamo', 'muflon', 'cabra'];
export const PHRASES = ['¡Buen tiro!', '¡Mira allí!', '¡Ven conmigo!', '¡Silencio!', '¡Esa es mía!', '¡A por ellos!'];
export const QUALITY = [
  { name: 'Baja', pr: 1, shadow: 0, grass: 2200, gr: 24, view: 190, veg: .55, terr: 100, cloud: 0 },
  { name: 'Media', pr: 1.35, shadow: 1024, grass: 7000, gr: 32, view: 270, veg: .8, terr: 130, cloud: 1 },
  { name: 'Alta', pr: 1.8, shadow: 2048, grass: 17000, gr: 42, view: 380, veg: 1, terr: 160, cloud: 1 },
  { name: 'Ultra', pr: 2.5, shadow: 4096, grass: 38000, gr: 55, view: 560, veg: 1.35, terr: 200, cloud: 1 }
];
export const goalText = g => g.k === 'sp' ? `${g.n} ${g.n === 1 ? SPECIES[g.sp].name.toLowerCase() : SPECIES[g.sp].plural}` : g.k === 'pts' ? `${g.n} puntos entre todos` : g.k === 'dist' ? `Un abate a más de ${g.n} m` : g.k === 'vuelo' ? `${g.n} piezas al vuelo` : g.k === 'cobro' ? `${g.n} piezas cobradas` : `${g.n} tiros a corazón o pulmones`;
/* Caza mayor, menor o las dos juntas */
export const CAZA = { mixta: 'mayor y menor', mayor: 'mayor', menor: 'menor' };
/* Dificultad de los objetivos del rececho: k = cantidad, d = distancia, pts = premio por cada uno */
export const DIF = [{ name: 'Fáciles', k: .5, d: .6, pts: 250 }, { name: 'Normales', k: 1, d: 1, pts: 500 }, { name: 'Difíciles', k: 1.5, d: 1.3, pts: 1000 }, { name: 'Extremos', k: 2.5, d: 1.6, pts: 2000 }];
const ajusta = (g, { k, d }) => ({ ...g, n: g.k === 'dist' ? Math.round(g.n * d / 5) * 5 : g.k === 'pts' ? Math.round(g.n * k / 100) * 100 : Math.max(1, Math.round(g.n * k)) });
export const goalsOf = (map, caza, dif = 1) => baseGoals(map, caza).map(g => ajusta(g, DIF[dif]));
const baseGoals = (map, caza) => { const m = MAPS[map]; return caza === 'mayor' ? m.goals : caza === 'menor' ? m.goalsM : [m.goals[0], m.goalsM[0], m.goals.find(g => g.k === 'pts') || m.goals[2]]; };
export const faunaOf = (map, caza) => { const m = MAPS[map]; return [...(caza === 'menor' ? [] : Object.keys(m.spawn)), ...(caza === 'mayor' ? [] : Object.keys(m.menor))].filter(k => !SPECIES[k].protected); };
