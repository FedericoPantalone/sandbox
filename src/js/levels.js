/**
 * @file levels.js
 * @desc Definición de los niveles
 * @project Sandbox — taller de inventos
 * @author Federico Pantalone
 * @license MIT
 */

import { MI } from "./namespace.js";

/**
 * @typedef {Object} Level
 * @property {string} id - Identificador único.
 * @property {string} name - Nombre visible.
 * @property {Object} goal - Objetivo del nivel.
 * @property {string} hint - Pista mostrada al jugador.
 * @property {string[]} palette - Piezas disponibles.
 * @property {Object[]} spawn - Piezas iniciales.
 */

/** @type {Level[]} */
  const LEVELS = [
    {
      id: 'l1',
      name: '1 · Embocá la bola',
      goal: { kind: 'bucket', text: 'Meté una bola en el cubo dorado.' },
      hint: 'La bola rueda desde la repisa. Armá un camino con rampas y plataformas hasta el cubo.',
      palette: ['@bolas', 'rampa', 'muroLadrillo', 'plataforma', 'caja', 'trampolin', 'rampaGrande', 'goma', 'hielo', 'bumper', 'acelerador', 'domino', 'tablon', 'barril', 'pendulo', 'molinete', 'catapulta'],
      spawn: [
        { type: 'plataforma', x: 6, y: 12.6, w: 7, h: 0.5, a: 0.12 },
        { type: 'basket', x: 6.4, y: 13.85 },
        { type: 'plataforma', x: 27, y: 4.4, w: 5, h: 0.5 },
        { type: 'meta', x: 27, y: 5.55 }
      ]
    },
    {
      id: 'l2',
      name: '2 · Encendé la vela',
      goal: { kind: 'lit', text: 'Encendé la vela del rincón derecho.' },
      hint: 'La linterna se enciende cuando algo pesa encima; también podés usar un láser y alimentarlo con un enchufe cercano.',
      palette: ['linterna', 'lupa', 'laser', 'espejo', 'enchufe', 'interruptor', 'muroLadrillo', 'plataforma', 'caja', 'boton', 'temporizador'],
      spawn: [
        { type: 'vela', x: 28, y: 1.25 },
        { type: 'enchufe', x: 4, y: 1.25 },
        { type: 'plataforma', x: 16, y: 3.2, w: 6, h: 0.5, a: Math.PI / 2 }
      ]
    },
    {
      id: 'l3',
      name: '3 · Mel cruza el abismo',
      goal: { kind: 'mel', text: 'Llevá a Mel hasta su casa.' },
      hint: 'Mel camina solo y se cae al pozo. Tendé un puente con plataformas de 4 unidades.',
      failIfFalls: true,
      pit: { x1: 8.2, x2: 22.8 },
      palette: ['plataforma', 'muroLadrillo', 'muroMadera', 'rampa', 'balancin', 'trampolin', 'caja', 'tablon', 'hielo', 'goma', 'rampaGrande', 'acelerador', 'globo', 'globoGrande'],
      spawn: [
        { type: 'plataforma', x: 4, y: 4.1, w: 8, h: 0.5 },
        { type: 'plataforma', x: 27.5, y: 4.1, w: 9, h: 0.5 },
        { type: 'mel', x: 2.4, y: 5.03, dir: 1 },
        { type: 'casa', x: 29.4, y: 6.15 }
      ]
    }
  ];

  /** Taller libre: sin objetivo y con todo el inventario disponible. */
  /** @type {Level} */
  const FREE_LEVEL = {
    id: 'free',
    name: 'Taller libre',
    goal: { kind: 'none', text: 'Modo libre: construí lo que quieras y probalo.' },
    hint: 'Sin objetivo. Inventario completo, gravedad y capricho.',
    palette: ['@bolas', '@estructuras', '@mecanismos', '@cuerdas', '@electrico', '@fluidos', '@aire', '@luz', '@herramientas', '@varios', '@vida'],
    spawn: [
      { type: 'plataforma', x: 9, y: 9, w: 6, h: 0.5 },
      { type: 'boliche', x: 8, y: 10.8 },
      { type: 'plataforma', x: 22, y: 1.05, w: 4, h: 0.5 },
      { type: 'balancin', x: 22, y: 1.5 },
      { type: 'basket', x: 21.4, y: 2.9 }
    ]
  };

  const ALL = Object.keys(MI.PARTS);

/**
 * Expande atajos de categoría (@nombre) a tipos de pieza concretos.
 * @param {string[]} list - Lista de ids o atajos de categoría.
 * @returns {string[]}
 */
  function expand(list) {
    const out = [];
    (list || []).forEach((id) => {
      if (id.charAt(0) === '@') {
        const cat = id.slice(1);
        ALL.forEach((t) => { if (MI.PARTS[t].cat === cat && !MI.PARTS[t].hidden) out.push(t); });
      } else if (MI.PARTS[id] && out.indexOf(id) < 0) out.push(id);
    });
    return out;
  }

  MI.LEVELS = LEVELS;
  MI.FREE_LEVEL = FREE_LEVEL;
  MI.expandPalette = expand;

export { LEVELS, FREE_LEVEL, expand };
