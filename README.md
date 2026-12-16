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
│       ├── levels.js      # Niveles (3) y Taller libre (FREE_LEVEL)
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
| `levels.js` | `LEVELS`, `FREE_LEVEL`, `expandPalette` |
| `simulation.js` | `Sim`, `Sound`, `WORLD`, `canRotate` |

## Controles

| Acción | Control |
|--------|---------|
| Colocar / seleccionar pieza | Clic |
| Mover pieza | Arrastrar |
| Rotar pieza | Asa naranja, rueda, `R`/`Q` (15°, con `Mayús` 1°) |
| Borrar pieza | `Supr` |
| Jugar | `Espacio` o botón `▶` |
| Detener y reiniciar (conserva tus piezas) | `Espacio` o botón `■` |
| Paso a paso | `.` |
| Deshacer / rehacer | `Ctrl+Z` / `Ctrl+Y` |
| Guardar / cargar (localStorage) | Botones "Guardar" / "Cargar" |
| Exportar / importar nivel JSON | Botones "Exportar" / "Importar" |
| Taller libre (todas las piezas, sin objetivo) | Botón `🧰 Taller libre` |

## Activación durante la simulación

Durante la simulación el tablero no responde a clics: cada pieza tiene un único
método de activación.

- **Presión**: linterna, tolva, grifo, bocina y báscula reaccionan cuando algo
  dinámico las presiona (la tolva y el grifo sueltan granos/gotas; la linterna
  se enciende; la bocina suena; la báscula además alimenta aparatos).
- **Electricidad**: encendedor, soplete, cañón, ballesta, blaster y guillotina
  funcionan al recibir corriente de una fuente cercana.
- **Cuerda (gatillo atado)**: el gatillo, el enchufe con interruptor, el control
  remoto y el inversor de gravedad se activan cuando una cuerda los tira hacia
  su lado activador. El gatillo queda activo un instante (~0.3 s) y alimenta
  aparatos cercanos; si el otro extremo de la cuerda no se mueve, no hace nada.
- **Fuego / calor**: el cohete se enciende con fuego, luz o calor.
- **Choque**: el guante, la caja sorpresa y las tijeras se activan al chocar.

Los portales encadenan cualquier cuerpo dinámico al siguiente portal de la
cadena conservando su velocidad y permiten vueltas infinitas. El monito en
bicicleta cae por gravedad y pedalea al tocar el suelo. La arena y el agua usan
granos más pequeños; la arena se asienta hacia abajo y el agua hace flotar lo
liviano.

## Licencia

MIT — Federico Pantalone.

El motor físico [Planck.js](https://github.com/piqnt/planck.js) se usa bajo
licencia MIT (Copyright © 2026 Erin Catto, Ali Shakiba).
