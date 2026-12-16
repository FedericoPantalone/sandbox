/**
 * @file namespace.js
 * @desc Espacio de nombres compartido del juego
 * @project Sandbox — taller de inventos
 * @author Federico Pantalone
 * @license MIT
 */

/**
 * Espacio de nombres global donde los módulos registran sus piezas, niveles y utilidades.
 * Se expone también en `window.MI` para depuración desde la consola.
 * @type {Record<string, any>}
 */
export const MI = {};
if (typeof window !== "undefined") window.MI = MI;
