/**
 * @file definitions.js
 * @desc Catálogo de piezas, categorías y colores
 * @project Sandbox — taller de inventos
 * @author Federico Pantalone
 * @license MIT
 */

import { MI } from "./namespace.js";
/* Definiciones de piezas: geometría, tipo de cuerpo y comportamiento. */
  const TAU = Math.PI * 2;

/**
 * @typedef {Object} PartDefinition
 * @property {string} name - Nombre visible de la pieza.
 * @property {string} cat - Categoría: bolas, estructuras, mecanismos, etc.
 * @property {string} shape - Forma física (box, circle, tri, sensor, composite...).
 * @property {number} [w] - Ancho en metros.
 * @property {number} [h] - Alto en metros.
 * @property {number} [r] - Radio en metros.
 * @property {boolean} [dynamic] - Si el cuerpo es dinámico.
 * @property {number} [density] - Densidad del cuerpo.
 * @property {number} [friction] - Coeficiente de fricción.
 * @property {number} [restitution] - Coeficiente de rebote.
 * @property {string} [link] - Tipo de unión: rope, bungee o belt.
 * @property {boolean} [hidden] - Si se oculta en la paleta.
 */

/**
 * @typedef {Object} Category
 * @property {string} name - Nombre visible.
 * @property {string} color - Color hexadecimal.
 */

/** @type {Record<string, PartDefinition>} */
  const COL = {
    amber: '#ffb547',
    glow: '#ffd88a',
    teal: '#5fd3a8',
    red: '#ff6b6b',
    blue: '#6ba8ff',
    steel: '#8b9bb0',
    steelDark: '#4d5b6e',
    wood: '#a9743f',
    woodDark: '#6d4a28',
    brick: '#a94f38',
    concrete: '#7f8b99',
    ink: '#0d141d'
  };

/** @type {Category[]} */
  const CATS = [
    { id: 'bolas', name: 'Bolas' },
    { id: 'estructuras', name: 'Estructuras' },
    { id: 'mecanismos', name: 'Mecanismos' },
    { id: 'cuerdas', name: 'Cuerdas y tubos' },
    { id: 'electrico', name: 'Electricidad' },
    { id: 'fluidos', name: 'Arena y agua' },
    { id: 'aire', name: 'Aire' },
    { id: 'luz', name: 'Luz y fuego' },
    { id: 'herramientas', name: 'Herramientas' },
    { id: 'varios', name: 'Comida y varios' },
    { id: 'vida', name: 'Seres y metas' }
  ];

  /* ------------------------------------------------------------------ */
  /* definiciones físicas                                                */
  /* ------------------------------------------------------------------ */
/** @type {Record<string, PartDefinition>} */
  const DEFS = {
    /* bolas */
    boliche:   { name: 'Bola de boliche', cat: 'bolas', shape: 'circle', r: 1.1, density: 2.2, friction: 0.5, restitution: 0.2, ball: true, ferro: true, color: '#233040', hi: '#4d6480' },
    basket:    { name: 'Balón de básquet', cat: 'bolas', shape: 'circle', r: 0.95, density: 0.9, friction: 0.5, restitution: 0.82, ball: true, color: '#c9682c', hi: '#f0934f' },
    tenis:     { name: 'Pelota de tenis', cat: 'bolas', shape: 'circle', r: 0.5, density: 0.8, friction: 0.4, restitution: 0.85, ball: true, color: '#b5cd4f', hi: '#e2f58a' },
    superbola: { name: 'Superbola', cat: 'bolas', shape: 'circle', r: 0.5, density: 1.2, friction: 0.2, restitution: 0.97, ball: true, color: '#2f9fc4', hi: '#8ce7ff' },
    pinball:   { name: 'Bola de pinball', cat: 'bolas', shape: 'circle', r: 0.45, density: 6, friction: 0.2, restitution: 0.15, ball: true, ferro: true, color: '#929eae', hi: '#eef4fb' },
    beisbol:   { name: 'Pelota de béisbol', cat: 'bolas', shape: 'circle', r: 0.42, density: 1.1, friction: 0.5, restitution: 0.4, ball: true, color: '#e6e1d3', hi: '#ffffff' },
    billar:    { name: 'Bola de billar', cat: 'bolas', shape: 'circle', r: 0.5, density: 2.6, friction: 0.12, restitution: 0.75, ball: true, color: '#12151b', hi: '#69727f' },
    canion:    { name: 'Bala de cañón', cat: 'bolas', shape: 'circle', r: 0.62, density: 6, friction: 0.4, restitution: 0.08, ball: true, ferro: true, color: '#262b33', hi: '#6b7482' },
    pingpong:  { name: 'Pelota de ping-pong', cat: 'bolas', shape: 'circle', r: 0.3, density: 0.15, friction: 0.2, restitution: 0.9, ball: true, color: '#f1ead7', hi: '#ffffff' },
    playa:     { name: 'Pelota de playa', cat: 'bolas', shape: 'circle', r: 1.35, density: 0.07, friction: 0.4, restitution: 0.7, damp: 0.25, ball: true, color: '#ffd35a', hi: '#fff1b8' },

    /* estructuras */
    muroLadrillo: { name: 'Muro de ladrillo', cat: 'estructuras', shape: 'box', w: 4, h: 0.6, friction: 0.6, restitution: 0.2, destructible: true, mat: 'brick' },
    muroMadera:   { name: 'Muro de madera', cat: 'estructuras', shape: 'box', w: 4, h: 0.6, friction: 0.5, restitution: 0.2, destructible: true, flammable: true, mat: 'wood' },
    muroConcreto: { name: 'Muro de concreto', cat: 'estructuras', shape: 'box', w: 4, h: 0.6, friction: 0.7, restitution: 0.15, mat: 'concrete' },
    rampa:        { name: 'Rampa de madera', cat: 'estructuras', shape: 'tri', w: 4, h: 1.3, friction: 0.45, restitution: 0.2, mat: 'wood' },
    caja:         { name: 'Caja de madera', cat: 'estructuras', shape: 'box', w: 1.6, h: 1.6, dynamic: true, density: 0.8, friction: 0.6, restitution: 0.1, mat: 'crate' },
    balancin:     { name: 'Balancín', cat: 'estructuras', shape: 'box', w: 7, h: 0.4, dynamic: true, density: 1.4, friction: 0.5, restitution: 0.1, anchor: true, mat: 'plank' },
    trampolin:    { name: 'Trampolín', cat: 'estructuras', shape: 'box', w: 3, h: 0.35, restitution: 1.25, friction: 0.3, mat: 'spring' },
    plataforma:   { name: 'Plataforma', cat: 'estructuras', shape: 'box', w: 4, h: 0.5, friction: 0.6, restitution: 0.1, mat: 'steel' },
    cinta:        { name: 'Cinta transportadora', cat: 'estructuras', shape: 'box', w: 4, h: 0.45, friction: 0.9, restitution: 0.1, sink: true, mat: 'belt' },
    trampilla:    { name: 'Trampilla', cat: 'estructuras', shape: 'box', w: 3, h: 0.35, friction: 0.5, restitution: 0.1, mat: 'hatch' },
    rampaGrande:{ name: 'Rampa grande', cat: 'estructuras', shape: 'tri', w: 6.5, h: 2.4, friction: 0.45, restitution: 0.2 },
    domino:     { name: 'Dominó', cat: 'estructuras', shape: 'box', w: 0.38, h: 1.8, dynamic: true, density: 1, friction: 0.5, restitution: 0.08 },
    tablon:     { name: 'Tablón de madera', cat: 'estructuras', shape: 'box', w: 5, h: 0.35, dynamic: true, density: 0.6, friction: 0.55, restitution: 0.1, flammable: true },
    barril:     { name: 'Barril rodante', cat: 'estructuras', shape: 'circle', r: 0.75, density: 0.7, friction: 0.6, restitution: 0.25, flammable: true },
    yunque:     { name: 'Yunque', cat: 'estructuras', shape: 'box', w: 1.5, h: 1.0, dynamic: true, density: 7, friction: 0.5, restitution: 0.02, ferro: true },
    hielo:      { name: 'Bloque de hielo', cat: 'estructuras', shape: 'box', w: 4, h: 0.6, friction: 0.01, restitution: 0.1 },
    goma:       { name: 'Muro de goma', cat: 'estructuras', shape: 'box', w: 4, h: 0.6, friction: 0.9, restitution: 1.1 },
    bumper:     { name: 'Bumper', cat: 'estructuras', shape: 'circle', r: 0.85, friction: 0.2, restitution: 1.5, bump: true },
    acelerador: { name: 'Acelerador', cat: 'estructuras', shape: 'box', w: 3, h: 0.35, friction: 0.05, restitution: 0.1, boost: true },

    /* mecanismos */
    engranaje:  { name: 'Engranaje grande', cat: 'mecanismos', shape: 'gear', r: 1.4, friction: 0.4, restitution: 0.2, gear: true },
    engranajeP: { name: 'Engranaje chico', cat: 'mecanismos', shape: 'gear', r: 0.8, friction: 0.4, restitution: 0.2, gear: true },
    motor:      { name: 'Motor eléctrico', cat: 'mecanismos', shape: 'box', w: 1.5, h: 1.2, friction: 0.5, sink: true, motor: true, mat: 'motor' },
    enchufe:    { name: 'Enchufe', cat: 'mecanismos', shape: 'box', w: 0.9, h: 0.9, source: true, alwaysOn: true, outlet: true },
    interruptor:{ name: 'Enchufe con interruptor', cat: 'mecanismos', shape: 'box', w: 0.9, h: 0.9, source: true, toggle: true, outlet: true, tether: true, tetherToggle: true },
    laser:      { name: 'Láser', cat: 'mecanismos', shape: 'box', w: 1.1, h: 0.9, sink: true, laser: true },
    espejo:     { name: 'Espejo', cat: 'mecanismos', shape: 'box', w: 1.5, h: 0.22, mirror: true },
    detector:   { name: 'Detector láser', cat: 'mecanismos', shape: 'box', w: 1.1, h: 1.1, sink: true, detector: true },
    movil:        { name: 'Plataforma móvil', cat: 'mecanismos', shape: 'box', w: 3.4, h: 0.45, friction: 0.9, restitution: 0.1, kinematic: true, sink: true, mover: true, range: 3 },
    boton:        { name: 'Botón de presión', cat: 'mecanismos', shape: 'box', w: 1.5, h: 0.35, friction: 0.6, restitution: 0.05, source: true, press: true },
    temporizador: { name: 'Temporizador', cat: 'mecanismos', shape: 'box', w: 1, h: 1, source: true, timer: true },
    iman:         { name: 'Electroimán', cat: 'mecanismos', shape: 'box', w: 1.3, h: 1.2, sink: true, magnet: true },
    gatillo:      { name: 'Gatillo atado', cat: 'mecanismos', shape: 'box', w: 1.3, h: 1.1, source: true, outlet: true, tether: true, tetherSource: true },
    canon:        { name: 'Cañón', cat: 'mecanismos', shape: 'box', w: 1.24, h: 1.24, sink: true, cannon: true, ammoType: 'canion', ammo: 5, speed: 30 },
    dispensador:  { name: 'Dispensador', cat: 'mecanismos', shape: 'box', w: 1.4, h: 1.4, sink: true, dispenser: true, ammoType: 'tenis', ammo: 8 },
    pendulo:      { name: 'Péndulo', cat: 'mecanismos', shape: 'pendulo', composite: true, w: 1.3, h: 4.2, icy: -1.95, dynamic: true, pivot: true, selR: 1.0, adamp: 0.02 },
    molinete:     { name: 'Molinete', cat: 'mecanismos', shape: 'cross', composite: true, r: 1.5, w: 3, h: 3, dynamic: true, pivot: true, adamp: 0.15 },
    catapulta:    { name: 'Catapulta', cat: 'mecanismos', shape: 'cata', composite: true, w: 4.8, h: 1.2, icx: -1.2, icy: 0.4, dynamic: true, pivot: true, limit: 0.5, selR: 1.8, adamp: 0.2 },

    /* aire */
    globo:      { name: 'Globo', cat: 'aire', shape: 'circle', r: 0.9, density: 0.12, friction: 0.2, restitution: 0.5, buoyant: true, poppable: true },
    ventilador: { name: 'Ventilador', cat: 'aire', shape: 'box', w: 1.2, h: 1.2, sink: true, wind: true, mat: 'fan' },
    tachuela:   { name: 'Tachuelas', cat: 'aire', shape: 'tri', w: 1.8, h: 0.9, spike: true },
    globoGrande:{ name: 'Globo gigante', cat: 'aire', shape: 'circle', r: 1.35, density: 0.1, friction: 0.2, restitution: 0.4, damp: 2.5, buoyant: true, lift: 6.5, poppable: true, big: true },
    aspiradora: { name: 'Aspiradora', cat: 'aire', shape: 'box', w: 1.4, h: 1, sink: true, wind: true, suck: true },

    /* luz y fuego */
    vela:     { name: 'Vela', cat: 'luz', shape: 'box', w: 0.6, h: 1.1, candle: true },
    linterna: { name: 'Linterna', cat: 'luz', shape: 'box', w: 1.2, h: 0.7, flash: true },
    lupa:     { name: 'Lupa', cat: 'luz', shape: 'box', w: 1, h: 1, lens: true },
    dinamita: { name: 'Dinamita', cat: 'luz', shape: 'box', w: 1.4, h: 1, bomb: true },
    cohete:   { name: 'Cohete', cat: 'luz', shape: 'box', w: 1.9, h: 0.7, dynamic: true, density: 0.8, friction: 0.3, restitution: 0.15, rocket: true, damp: 0.4, adamp: 0.6 },
    antorcha: { name: 'Antorcha', cat: 'luz', shape: 'box', w: 0.5, h: 1.6, torch: true },
    tnt:      { name: 'Caja de TNT', cat: 'luz', shape: 'box', w: 1.5, h: 1.3, dynamic: true, density: 0.9, friction: 0.5, restitution: 0.1, bomb: true, radius: 6.8, power: 30 },

    /* seres y metas */
    mel:    { name: 'Mel (lemming)', cat: 'vida', shape: 'box', w: 0.85, h: 1.35, dynamic: true, density: 0.8, friction: 0.3, npc: 'mel' },
    casa:   { name: 'Casa de Mel', cat: 'vida', shape: 'sensor', w: 4.2, h: 3.6, house: true },
    raton:  { name: 'Ratón Newton', cat: 'vida', shape: 'circle', r: 0.42, dynamic: true, density: 0.9, friction: 0.3, npc: 'mouse' },
    queso:  { name: 'Queso', cat: 'vida', shape: 'sensor', w: 1.5, h: 1.2, cheese: true },
    meta:   { name: 'Meta (cubo)', cat: 'vida', shape: 'sensor', w: 2.4, h: 1.8, bucket: true },
    gato:    { name: 'Gato Bigotes', cat: 'vida', shape: 'box', w: 1.3, h: 0.85, dynamic: true, density: 0.9, friction: 0.3, npc: 'cat' },
    campana: { name: 'Campana', cat: 'vida', shape: 'box', w: 1.1, h: 1.2, restitution: 0.3, bell: true, pitch: 740 },
    diana:   { name: 'Diana', cat: 'vida', shape: 'circle', r: 0.9, friction: 0.4, restitution: 0.3, target: true },
    /* ====== lista ampliada ====== */
    futbol:   { name: 'Pelota de fútbol', cat: 'bolas', shape: 'circle', r: 0.8, density: 0.5, friction: 0.5, restitution: 0.6, ball: true, color: '#f1f1ec', hi: '#ffffff' },
    canica:   { name: 'Canica', cat: 'bolas', shape: 'circle', r: 0.22, density: 2, friction: 0.3, restitution: 0.5, ball: true, color: '#2f7fd0', hi: '#bfe3ff' },

    caiman:     { name: 'Ernie (caimán)', cat: 'vida', shape: 'box', w: 2.6, h: 1.0, friction: 0.5, eater: true },
    ratonRueda: { name: 'Ratón en rueda', cat: 'vida', shape: 'box', w: 2.2, h: 2.2, friction: 0.5, motor: true, wheel: true },
    mono:       { name: 'Monito en bicicleta', cat: 'vida', shape: 'box', w: 2.0, h: 1.6, dynamic: true, density: 1.2, friction: 0.5, restitution: 0.1, npc: 'mono', monkey: true },
    murcielago: { name: 'Murciélago', cat: 'vida', shape: 'box', w: 0.9, h: 0.9, density: 0.3, friction: 0.2, restitution: 0.2, damp: 0.5, bat: true },
    papelera:   { name: 'Papelera (meta)', cat: 'vida', shape: 'sensor', w: 1.6, h: 2.0, bucket: true, trash: true },
    buzon:      { name: 'Buzón (meta)', cat: 'vida', shape: 'sensor', w: 1.4, h: 1.8, bucket: true, anyObj: true, mailbox: true },

    cuerda: { name: 'Cuerda', cat: 'cuerdas', shape: 'box', w: 2, h: 0.6, link: 'rope' },
    bungee: { name: 'Cuerda elástica', cat: 'cuerdas', shape: 'box', w: 2, h: 0.6, link: 'bungee' },
    correa: { name: 'Correa', cat: 'cuerdas', shape: 'box', w: 2, h: 0.6, link: 'belt' },
    polea:  { name: 'Polea', cat: 'cuerdas', shape: 'circle', r: 0.6, friction: 0.3, pulley: true },
    tubo:   { name: 'Tubería recta', cat: 'cuerdas', shape: 'tube', composite: true, w: 3.2, h: 1.5 },
    codo:   { name: 'Tubería curva', cat: 'cuerdas', shape: 'elbow', composite: true, w: 2.15, h: 2.15, icx: -1.075, icy: 1.075, selR: 1.6 },
    tuboT:  { name: 'Tubería en T', cat: 'cuerdas', shape: 'tee', composite: true, w: 4, h: 3.15, icy: -0.825, selR: 1.2 },
    tuboAcel:{ name: 'Tubería aceleradora', cat: 'cuerdas', shape: 'tube', composite: true, w: 3.2, h: 1.5, tubeBoost: true },

    bateria:   { name: 'Batería', cat: 'electrico', shape: 'box', w: 0.8, h: 1.2, source: true, alwaysOn: true, battery: true, outlet: true },
    panelSolar:{ name: 'Panel solar', cat: 'electrico', shape: 'box', w: 1.8, h: 0.4, source: true, solar: true },
    bombilla:  { name: 'Bombilla', cat: 'electrico', shape: 'box', w: 0.7, h: 1.0, sink: true, bulb: true },
    intGravedad:{ name: 'Interruptor de gravedad', cat: 'electrico', shape: 'box', w: 0.9, h: 0.9, gravsw: true, tether: true, tetherFlip: true },
    bobina:    { name: 'Bobina de Tesla', cat: 'electrico', shape: 'box', w: 1.0, h: 2.2, sink: true, tesla: true },
    tostadora: { name: 'Tostadora', cat: 'electrico', shape: 'box', w: 1.3, h: 0.9, sink: true, toaster: true, ammoType: 'tostada', ammo: 6, speed: 15 },
    batidora:  { name: 'Batidora', cat: 'electrico', shape: 'box', w: 0.9, h: 1.4, sink: true, blender: true },
    tele:      { name: 'Televisor', cat: 'electrico', shape: 'box', w: 1.6, h: 1.2, sink: true, tv: true },
    control:   { name: 'Control remoto', cat: 'electrico', shape: 'box', w: 0.5, h: 1.0, source: true, toggle: true, remote: true, tether: true, tetherToggle: true },
    prisma:    { name: 'Espejo divisor', cat: 'mecanismos', shape: 'box', w: 1.3, h: 0.5, prism: true },

    dirigible: { name: 'Dirigible', cat: 'aire', shape: 'box', w: 3.2, h: 1.5, density: 0.2, friction: 0.3, restitution: 0.2, damp: 3, buoyant: true, lift: 3.4, hmax: 3, airship: true },
    secador:   { name: 'Secador de pelo', cat: 'aire', shape: 'box', w: 1.2, h: 0.8, sink: true, wind: true, dryer: true },

    cerilla:    { name: 'Cerilla', cat: 'luz', shape: 'box', w: 0.2, h: 1.0, dynamic: true, density: 0.2, friction: 0.5, restitution: 0.1, match: true },
    encendedor: { name: 'Encendedor', cat: 'luz', shape: 'box', w: 0.5, h: 0.9, sink: true, lighter: true },
    soplete:    { name: 'Soplete', cat: 'luz', shape: 'box', w: 1.3, h: 0.7, sink: true, blowtorch: true },
    bomba:      { name: 'Bomba', cat: 'luz', shape: 'circle', r: 0.55, density: 1.5, friction: 0.4, restitution: 0.3, bomb: true, impact: 7, radius: 4.2, power: 20 },
    fuegos:     { name: 'Fuegos artificiales', cat: 'luz', shape: 'box', w: 1.4, h: 0.4, dynamic: true, density: 0.5, friction: 0.3, restitution: 0.15, rocket: true, firework: true, damp: 0.3, adamp: 0.6 },
    nitro:      { name: 'Nitroglicerina', cat: 'luz', shape: 'box', w: 0.5, h: 1.0, dynamic: true, density: 0.8, friction: 0.4, restitution: 0.1, bomb: true, impact: 2.5, radius: 5, power: 24, nitro: true },
    fogata:     { name: 'Fogata', cat: 'luz', shape: 'box', w: 1.8, h: 0.9, torch: true, campfire: true },
    cuboHielo:  { name: 'Cubo de hielo', cat: 'luz', shape: 'box', w: 1.2, h: 1.2, dynamic: true, density: 0.9, friction: 0.05, restitution: 0.1, meltable: true },

    tijeras:    { name: 'Tijeras', cat: 'herramientas', shape: 'box', w: 1.4, h: 0.9, scissors: true, reach: 1.3 },
    guillotina: { name: 'Guillotina', cat: 'herramientas', shape: 'box', w: 1.5, h: 3, sink: true, guillo: true, reach: 1.9 },
    martillo:   { name: 'Martillo', cat: 'herramientas', shape: 'martillo', composite: true, w: 1.2, h: 3.4, icy: -1.3, dynamic: true, pivot: true, selR: 1.0, adamp: 0.02 },
    llave:      { name: 'Llave inglesa', cat: 'herramientas', shape: 'box', w: 1.6, h: 0.35, dynamic: true, density: 3, friction: 0.4, restitution: 0.1, ferro: true },
    clavo:      { name: 'Clavo', cat: 'herramientas', shape: 'box', w: 0.12, h: 0.8, dynamic: true, density: 3, friction: 0.4, restitution: 0.05, ferro: true, sharp: true },
    resorte:    { name: 'Resorte', cat: 'herramientas', shape: 'box', w: 0.9, h: 1.4, friction: 0.3, restitution: 1.6, coil: true },
    ballesta:   { name: 'Ballesta', cat: 'herramientas', shape: 'box', w: 1.8, h: 1.0, sink: true, cannon: true, ammoType: 'flecha', ammo: 6, speed: 26, xbow: true },
    blaster:    { name: 'Pistola de rayos', cat: 'herramientas', shape: 'box', w: 1.4, h: 0.9, sink: true, cannon: true, ammoType: 'pulso', ammo: 12, speed: 18, cd: 0.35, blaster: true },
    guante:     { name: 'Guante de boxeo', cat: 'herramientas', shape: 'box', w: 1.4, h: 0.9, kinematic: true, glove: true, range: 2.4 },
    jaula:      { name: 'Jaula', cat: 'herramientas', shape: 'jaula', composite: true, w: 2.6, h: 2.6, dynamic: true, adamp: 0.1 },
    balde:      { name: 'Balde', cat: 'herramientas', shape: 'balde', composite: true, w: 1.6, h: 1.4, dynamic: true, adamp: 0.1 },
    bocina:     { name: 'Bocina', cat: 'herramientas', shape: 'box', w: 1.0, h: 0.8, honk: true, press: true },
    bascula:    { name: 'Báscula', cat: 'herramientas', shape: 'box', w: 2.0, h: 0.4, press: true, minMass: 1.5, source: true, scale: true },
    antigrav:   { name: 'Pad antigravedad', cat: 'herramientas', shape: 'box', w: 3, h: 0.35, antigrav: true },
    portal:     { name: 'Teletransportador', cat: 'herramientas', shape: 'circle', r: 0.8, portal: true },

    platano:   { name: 'Cáscara de plátano', cat: 'varios', shape: 'box', w: 1.1, h: 0.25, friction: 0.1, banana: true },
    manzana:   { name: 'Manzana', cat: 'varios', shape: 'circle', r: 0.38, density: 0.6, friction: 0.4, restitution: 0.3 },
    zanahoria: { name: 'Zanahoria', cat: 'varios', shape: 'box', w: 1.3, h: 0.35, dynamic: true, density: 0.4, friction: 0.5, restitution: 0.2 },
    pecera:    { name: 'Pecera', cat: 'varios', shape: 'box', w: 1.2, h: 1.1, dynamic: true, density: 0.8, friction: 0.4, restitution: 0.1, fragile: 6, splash: true, lure: true },
    maceta:    { name: 'Planta en maceta', cat: 'varios', shape: 'box', w: 0.9, h: 1.2, dynamic: true, density: 1.1, friction: 0.5, restitution: 0.1, fragile: 7 },
    piano:     { name: 'Piano', cat: 'varios', shape: 'box', w: 3.2, h: 1.8, dynamic: true, density: 3.5, friction: 0.5, restitution: 0.05, piano: true },
    tambor:    { name: 'Tambor', cat: 'varios', shape: 'box', w: 1.6, h: 0.9, friction: 0.4, restitution: 1.05, drum: true },
    platillos: { name: 'Platillos', cat: 'varios', shape: 'box', w: 1.2, h: 1.0, restitution: 0.3, bell: true, pitch: 1800, noisy: true },
    regalo:    { name: 'Caja sorpresa', cat: 'varios', shape: 'box', w: 1.2, h: 1.2, dynamic: true, density: 0.6, friction: 0.5, restitution: 0.1, gift: true },

    tostada: { name: 'Tostada', cat: 'varios', hidden: true, shape: 'box', w: 0.8, h: 0.2, dynamic: true, density: 0.3, friction: 0.5, restitution: 0.2 },
    flecha:  { name: 'Flecha', cat: 'varios', hidden: true, shape: 'box', w: 1.2, h: 0.12, dynamic: true, density: 1, friction: 0.4, restitution: 0.05, align: true, sharp: true },
    pulso:   { name: 'Pulso de energía', cat: 'varios', hidden: true, shape: 'circle', r: 0.2, density: 0.5, friction: 0, restitution: 0, gscale: 0, pulse: true },
    muneco:  { name: 'Muñeco', cat: 'varios', hidden: true, shape: 'box', w: 0.6, h: 1.3, dynamic: true, density: 0.4, friction: 0.4, restitution: 0.3 },

    tolva:  { name: 'Tolva de arena', cat: 'fluidos', shape: 'box', w: 1.6, h: 1.6, emit: 'sand', rate: 40, ammo: 500, press: true },
    grifo:  { name: 'Grifo de agua', cat: 'fluidos', shape: 'box', w: 1.4, h: 1.4, emit: 'water', rate: 45, ammo: 600, press: true },
    tanque: { name: 'Tanque', cat: 'fluidos', shape: 'tanque', composite: true, w: 5, h: 3 }
  };

MI.PARTS = DEFS;
MI.CATS = CATS;
MI.COL = COL;
export { TAU, COL, CATS, DEFS };
