# Sandbox — taller de inventos

> ## 🎮 [JUGAR AHORA EN GITHUB PAGES](https://federicopantalone.github.io/sandbox/)
>
> Abrí el juego directamente en el navegador, sin instalar nada.

Juego de puzzles físicos 2D con editor. Armá máquinas con bolas, rampas,
engranajes, láseres, cuerdas y seres que caminan. Todo el arte es vectorial
y original, sin recursos externos.

## Ejecutar directamente desde GitHub

La versión publicada se actualiza automáticamente en cada push a `main`:

**https://federicopantalone.github.io/sandbox/**

El flujo `.github/workflows/deploy.yml` compila el proyecto con Vite y publica `dist/` en GitHub Pages. Si querés probar el juego sin clonar el repo, usá ese link.

## Requisitos

- Node.js 18 o superior
- npm

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev        # servidor de desarrollo (Vite, HMR)
```

## Producción

```bash
npm run build      # genera /dist
npm run preview    # sirve el build localmente
```

## Calidad

```bash
npm run lint       # ESLint: falla con variables no definidas, código muerto, etc.
npm run format     # Prettier: formatea el código
```

## Estructura del proyecto

```
sandbox/
├── index.html            # Estructura HTML (sin estilos ni lógica embebida)
├── vite.config.js        # Configuración de Vite
├── public/               # Recursos estáticos
├── src/
│   ├── main.js           # Punto de entrada: cableado de la interfaz
│   ├── styles.css        # Todos los estilos CSS
│   └── js/
│       ├── namespace.js   # Espacio de nombres compartido (window.MI)
│       ├── definitions.js # Catálogo de piezas, categorías y colores
│       ├── render.js      # Dibujo vectorial de todas las piezas (Canvas 2D)
│       ├── levels.js      # Definición de los 4 niveles
│       ├── audio.js       # Sonidos sintéticos (Web Audio API)
│       └── simulation.js  # Motor físico, editor y render del tablero
├── Sandbox.html          # Versión original monolítica (referencia)
└── spec.html             # Especificación del juego
```

## Arquitectura

El juego usa [Planck.js](https://piqnt.com/planck.js/) (motor físico 2D,
implementación JS de Box2D) instalado como dependencia npm. El estado del
juego se organiza en un espacio de nombres `MI` compartido entre módulos:

| Módulo | Exporta a `MI` |
|--------|----------------|
| `definitions.js` | `PARTS`, `CATS`, `COL` |
| `render.js` | `drawPart`, `iconFor` |
| `levels.js` | `LEVELS`, `expandPalette` |
| `simulation.js` | `Sim`, `Sound`, `WORLD`, `canRotate` |

## Controles

| Acción | Control |
|--------|---------|
| Colocar / seleccionar pieza | Clic |
| Mover pieza | Arrastrar |
| Rotar pieza | Asa naranja, rueda, `R`/`Q` (15°, con `Mayús` 1°) |
| Borrar pieza | `Supr` |
| Jugar / pausar | `Espacio` |
| Paso a paso | `.` |
| Deshacer / rehacer | `Ctrl+Z` / `Ctrl+Y` |
| Guardar / cargar (localStorage) | Botones "Guardar" / "Cargar" |
| Exportar / importar nivel JSON | Botones "Exportar" / "Importar" |

## Licencia

MIT — Federico Pantalone.

El motor físico [Planck.js](https://github.com/piqnt/planck.js) se usa bajo
licencia MIT (Copyright © 2026 Erin Catto, Ali Shakiba).
