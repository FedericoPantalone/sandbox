/**
 * @file main.js
 * @desc Punto de entrada: cableado de la interfaz
 * @project Sandbox — taller de inventos
 * @author Federico Pantalone
 * @license MIT
 */

import "./styles.css";
import "./js/definitions.js";
import "./js/render.js";
import "./js/levels.js";
import "./js/simulation.js";
import { MI } from "./js/namespace.js";
  const $ = (id) => document.getElementById(id);

  const canvas = $('board');
  const sim = new MI.Sim(canvas);
  const palGrid = $('palGrid');
  const catBar = $('catBar');
  const goalText = $('goalText');
  const statusEl = $('status');
  const selCard = $('selCard');
  const winEl = $('win');
  const winText = $('winText');
  const winNext = $('winNext');
  const levelTabs = $('levelTabs');
  const btnPlay = $('btnPlay');
  const btnStop = $('btnStop');
  const btnFree = $('btnFree');
  const btnUndo = $('btnUndo');
  const btnRedo = $('btnRedo');
  const btnSave = $('btnSave');
  const btnLoad = $('btnLoad');
  const btnMute = $('btnMute');
  const palHint = $('palHint');
  const snapBox = $('snap');
  const toastEl = $('toast');
  const PAL_COLS = 8;
  let toastTimer = null;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  let levelIndex = 0;
  let freeMode = false;
  let filter = 'todas';
  let lastWinShown = null;

  const SAVE_KEY = 'maquina_imposible_save_v1';
  /* panel derecho ocultable */
  const btnSide = document.getElementById('btnSide');
  const isNarrow = () => window.matchMedia('(max-width: 1180px)').matches;
  try { if (localStorage.getItem('sandbox_hide_side') === '1') document.body.classList.add('hide-side'); } catch (e) {}
  const syncSideBtn = () => btnSide.classList.toggle('on', isNarrow() ? document.body.classList.contains('show-side') : !document.body.classList.contains('hide-side'));
  btnSide.addEventListener('click', () => {
    if (isNarrow()) document.body.classList.toggle('show-side');
    else {
      document.body.classList.toggle('hide-side');
      try { localStorage.setItem('sandbox_hide_side', document.body.classList.contains('hide-side') ? '1' : '0'); } catch (e) {}
    }
    syncSideBtn();
    setTimeout(() => window.dispatchEvent(new Event('resize')), 40);
  });
  syncSideBtn();

  /* ------------------------------ niveles ---------------------------- */
  function renderLevelTabs() {
    levelTabs.innerHTML = '';
    MI.LEVELS.forEach((lv, i) => {
      const b = document.createElement('button');
      b.className = 'lv' + (!freeMode && i === levelIndex ? ' active' : '');
      b.textContent = lv.name.split(' · ')[0];
      b.title = lv.name;
      b.addEventListener('click', () => goLevel(i));
      levelTabs.appendChild(b);
    });
    btnFree.classList.toggle('active', freeMode);
  }

  function loadGame(lv) {
    sim.loadLevel(lv);
    expandPalette();
    filter = 'todas';
    hideWin();
    sim.pending = null;
    renderLevelTabs();
    renderCats();
    renderPalette();
    goalText.textContent = lv.goal.text;
    palHint.textContent = lv.hint;
    updateUI();
  }

  function goLevel(i) {
    freeMode = false;
    levelIndex = (i + MI.LEVELS.length) % MI.LEVELS.length;
    loadGame(MI.LEVELS[levelIndex]);
  }

  function goFree() {
    freeMode = true;
    loadGame(MI.FREE_LEVEL);
  }

  function expandPalette() {
    sim.palette = MI.expandPalette(sim.level.palette);
    if (!sim.palette.length) sim.palette = MI.expandPalette(['@bolas']);
  }

  /* ------------------------------ paleta ----------------------------- */
  function availableCats() {
    const set = [];
    sim.palette.forEach(t => {
      const c = MI.PARTS[t].cat;
      if (set.indexOf(c) < 0) set.push(c);
    });
    return set;
  }

  function renderCats() {
    catBar.innerHTML = '';
    const chips = [{ id: 'todas', name: 'Todas' }].concat(
      MI.CATS.filter(c => availableCats().indexOf(c.id) >= 0)
    );
    chips.forEach(c => {
      const b = document.createElement('button');
      b.className = 'chip' + (filter === c.id ? ' active' : '');
      b.textContent = c.name;
      b.addEventListener('click', () => { filter = c.id; renderCats(); renderPalette(); });
      catBar.appendChild(b);
    });
  }

  /** Ajusta las filas de la paleta para que entren todas las piezas sin scroll. */
  function applyPaletteFit() {
    const rows = Math.max(1, parseInt(palGrid.dataset.rows || '1', 10));
    palGrid.classList.remove('fit');
    palGrid.style.removeProperty('--pal-rows');
    if (!palGrid.clientHeight) return;
    if (rows * 32 + (rows - 1) * 3 + 8 > palGrid.clientHeight + 1) {
      palGrid.style.setProperty('--pal-rows', String(rows));
      palGrid.classList.add('fit');
    }
  }

  function renderPalette() {
    palGrid.innerHTML = '';
    palGrid.classList.remove('fit');
    palGrid.style.removeProperty('--pal-rows');
    const types = sim.palette.filter(t => {
      const c = MI.PARTS[t].cat;
      return filter === 'todas' || c === filter;
    });
    types.forEach(t => {
      const def = MI.PARTS[t];
      const b = document.createElement('button');
      b.className = 'part' + (sim.pending === t ? ' active' : '');
      b.dataset.type = t;
      b.dataset.cat = def.cat;
      b.title = def.name;
      b.setAttribute('aria-label', def.name);
      b.appendChild(MI.iconFor(t, 26));
      b.addEventListener('click', () => {
        if (b._noClick) { b._noClick = false; return; }
        sim.setPending(t);
        renderPalette();
      });
      /* arrastrar desde la paleta hasta el tablero */
      b.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || e.button !== 0) return;
        const sx = e.clientX, sy = e.clientY;
        let dragging = false;
        const inside = (ev) => { const r = sim.canvas.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; };
        const move = (ev) => {
          if (!dragging && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) {
            dragging = true;
            sim.setPending(t);
            document.body.classList.add('dragging-part');
          }
          if (dragging) {
            if (inside(ev)) { const w = sim.toWorld(ev.clientX, ev.clientY); sim.mouse.x = w.x; sim.mouse.y = w.y; sim.mouse.inside = true; }
            else sim.mouse.inside = false;
          }
        };
        const up = (ev) => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          document.body.classList.remove('dragging-part');
          if (!dragging) return;
          b._noClick = true; setTimeout(() => { b._noClick = false; }, 60);
          if (inside(ev)) sim.onPointerDown(sim.toWorld(ev.clientX, ev.clientY));
          else { sim.pending = null; sim.ropeStart = null; sim.emit(); }
          renderPalette();
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
      });
      palGrid.appendChild(b);
    });
    if (!types.length) {
      const p = document.createElement('div');
      p.className = 'pal-empty';
      p.textContent = 'Sin piezas en esta categoría';
      palGrid.appendChild(p);
      palGrid.dataset.rows = '1';
    } else {
      palGrid.dataset.rows = String(Math.max(1, Math.ceil(types.length / PAL_COLS)));
    }
    applyPaletteFit();
  }

  /* ------------------------------- UI -------------------------------- */
  function fmtMass(m) {
    if (!isFinite(m) || m <= 0) return 'fija';
    return m.toFixed(1) + ' u';
  }

  function updateUI() {
    const lv = sim.level;
    btnPlay.textContent = sim.running ? '▶ Jugando' : '▶ Jugar';
    btnPlay.classList.toggle('running', sim.running);
    btnPlay.disabled = sim.running;
    btnStop.disabled = !(sim.running || sim.finished);
    btnStop.classList.toggle('on', sim.running);
    btnUndo.disabled = sim.undoStack.length < 2 || sim.running;
    btnRedo.disabled = !sim.redoStack.length || sim.running;

    let st = sim.running ? '● SIMULANDO' : '✎ EDICIÓN';
    if (sim.finished) st = '✔ RESUELTO';
    statusEl.textContent = st;
    statusEl.className = 'status ' + (sim.running ? 'live' : sim.finished ? 'done' : '');

    if (sim.pending) {
      palHint.textContent = MI.PARTS[sim.pending].link
        ? MI.PARTS[sim.pending].name + ': clic en el punto inicial y otro clic en el final (sobre una pieza para atarla). Esc cancela.'
        : 'Clic (o soltá) en el tablero para colocar: ' + MI.PARTS[sim.pending].name + '. R/Q o la rueda la giran (Mayús = 1°).';
    } else if (lv) {
      palHint.textContent = lv.hint;
    }

    if (sim.finished && !freeMode && lastWinShown !== lv.id) {
      lastWinShown = lv.id;
      showWin();
    }

    /* inspector */
    const p = sim.selected;
    selCard.innerHTML = '';
    const title = document.createElement('div');
    title.className = 'card-title';
    title.textContent = 'Selección';
    selCard.appendChild(title);
    if (!p) {
      const e = document.createElement('p');
      e.className = 'muted';
      e.textContent = 'Nada seleccionado. Tocá una pieza del tablero o elegí una de la paleta.';
      selCard.appendChild(e);
    } else {
      const h = document.createElement('div');
      h.className = 'sel-name';
      h.textContent = MI.PARTS[p.type].name;
      selCard.appendChild(h);
      const rows = [
        ['Masa', fmtMass(p.body.getMass())],
        ['Tipo', p.def.dynamic ? 'móvil' : 'fija']
      ];
      const dl = document.createElement('div');
      dl.className = 'kv';
      rows.forEach(([k, v]) => {
        const r = document.createElement('div');
        r.innerHTML = '<span></span><b></b>';
        r.firstChild.textContent = k;
        r.lastChild.textContent = v;
        dl.appendChild(r);
      });
      selCard.appendChild(dl);

      if (p.type === 'laser') {
        const lab = document.createElement('label');
        lab.className = 'color-row';
        lab.textContent = 'Color del haz';
        const sel = document.createElement('select');
        [['#ff5a5a', 'Rojo'], ['#5fe07a', 'Verde'], ['#6ba8ff', 'Azul']].forEach(([v, n]) => {
          const o = document.createElement('option');
          o.value = v; o.textContent = n;
          if (p.colorHex === v) o.selected = true;
          sel.appendChild(o);
        });
        sel.addEventListener('change', () => {
          p.colorHex = sel.value;
          sim.pushHistory();
          sim.emit();
        });
        lab.appendChild(sel);
        selCard.appendChild(lab);
      }

      const mk = (txt, cb, cls) => {
        const b = document.createElement('button');
        b.className = 'mini ' + (cls || '');
        b.textContent = txt;
        b.addEventListener('click', cb);
        return b;
      };
      if (MI.canRotate(p)) {
        const deg0 = Math.round(((p.angle * 180 / Math.PI) % 360 + 360) % 360) % 360;
        const box = document.createElement('div');
        box.className = 'rot-box';
        const top = document.createElement('div');
        top.className = 'rot-top';
        const lab = document.createElement('span');
        lab.textContent = 'Rotación (0–360°)';
        const num = document.createElement('input');
        num.type = 'number'; num.min = 0; num.max = 359; num.step = 1; num.value = deg0;
        num.className = 'rot-num';
        top.appendChild(lab); top.appendChild(num);
        const sl = document.createElement('input');
        sl.type = 'range'; sl.min = 0; sl.max = 359; sl.step = 1; sl.value = deg0;
        sl.className = 'rot-slider';
        sl.disabled = num.disabled = sim.running;
        sl.addEventListener('input', () => {
          num.value = sl.value;
          sim.setPartAngle(p, (+sl.value) * Math.PI / 180, false);
        });
        sl.addEventListener('change', () => sim.commitRotation());
        num.addEventListener('change', () => {
          let d = parseFloat(num.value);
          if (!isFinite(d)) d = 0;
          d = ((d % 360) + 360) % 360;
          sim.setPartAngle(p, d * Math.PI / 180, true);
        });
        box.appendChild(top); box.appendChild(sl);
        selCard.appendChild(box);
        const r1 = document.createElement('div');
        r1.className = 'row';
        r1.appendChild(mk('⟲ 15°', () => sim.rotateSelected(-15)));
        r1.appendChild(mk('⟳ 15°', () => sim.rotateSelected(15)));
        [0, 90, 180, 270].forEach(d => r1.appendChild(mk(d + '°', () => { if (!sim.running) sim.setPartAngle(p, d * Math.PI / 180, true); })));
        selCard.appendChild(r1);
        const tip = document.createElement('p');
        tip.className = 'muted tip';
        tip.textContent = 'También: arrastrá el asa naranja del tablero (Mayús = pasos de 15°) o usá la rueda del mouse.';
        selCard.appendChild(tip);
      } else {
        const np = document.createElement('p');
        np.className = 'muted';
        np.textContent = 'Esta pieza no gira.';
        selCard.appendChild(np);
      }
      const row2 = document.createElement('div');
      row2.className = 'row';
      if (!p.def.link) row2.appendChild(mk('Duplicar', () => {
        if (sim.running) return;
        const np = sim.addPart(p.type, p.x + 1.2, p.y + 0.6, p.angle, { color: p.colorHex, w: p.template.w, h: p.template.h });
        sim.select(np);
      }));
      row2.appendChild(mk('Borrar', () => sim.deleteSelected(), 'danger'));
      selCard.appendChild(row2);
    }

  }

  /* ------------------------------- win ------------------------------- */
  function showWin() {
    const lv = sim.level;
    if (!lv || lv.id === 'free' || !lv.goal || lv.goal.kind === 'none') return;
    const idx = MI.LEVELS.indexOf(lv);
    winText.textContent = 'El objetivo se cumplió: ' + lv.goal.text;
    winNext.textContent = idx < MI.LEVELS.length - 1 ? 'Siguiente nivel →' : 'Volver al nivel 1';
    winNext.dataset.idx = String(idx < MI.LEVELS.length - 1 ? idx + 1 : 0);
    winEl.hidden = false;
    setTimeout(() => winNext.focus(), 60);
  }

  function hideWin() {
    winEl.hidden = true;
    lastWinShown = null;
  }

  sim.onWin = () => { updateUI(); };
  sim.onLose = (msg) => {
    palHint.textContent = msg;
    toast(msg);
  };
  sim.onStop = () => { hideWin(); updateUI(); };
  sim.onChange = () => {
    updateUI();
    const active = palGrid.querySelector('.part.active');
    if (sim.pending) {
      if (!active) {
        const b = palGrid.querySelector('.part[data-type="' + sim.pending + '"]');
        if (b) b.classList.add('active');
      }
    } else if (active) active.classList.remove('active');
  };

  /* ----------------------------- acciones ---------------------------- */
  btnPlay.addEventListener('click', () => {
    if (sim.finished) { hideWin(); sim.reset(); }
    sim.start();
  });
  btnStop.addEventListener('click', () => { hideWin(); sim.stop(); });
  btnFree.addEventListener('click', goFree);
  $('btnStep').addEventListener('click', () => sim.stepOnce());
  btnUndo.addEventListener('click', () => sim.undo());
  btnRedo.addEventListener('click', () => sim.redo());
  btnMute.addEventListener('click', () => {
    MI.Sound.init();
    MI.Sound.muted = !MI.Sound.muted;
    btnMute.textContent = MI.Sound.muted ? '🔇' : '🔊';
  });
  snapBox.addEventListener('change', () => { sim.snap = snapBox.checked; });

  btnSave.addEventListener('click', () => {
    const data = { level: sim.level.id, parts: sim.serialize(), date: new Date().toISOString() };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      palHint.textContent = 'Partida guardada en este navegador.';
      toast('Partida guardada');
    } catch (e) {
      palHint.textContent = 'No se pudo guardar: almacenamiento lleno.';
      toast('No se pudo guardar');
    }
    updateUI();
  });

  btnLoad.addEventListener('click', () => {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!data) { palHint.textContent = 'No hay partida guardada.'; return; }
      const idx = MI.LEVELS.findIndex(l => l.id === data.level);
      if (data.level === MI.FREE_LEVEL.id || data.level === 'l4') goFree();
      else goLevel(idx >= 0 ? idx : 0);
      sim.build(data.parts, true);
      sim.runSnapshot = null;
      hideWin();
      palHint.textContent = 'Partida cargada.';
      toast('Partida cargada');
    } catch (e) {
      palHint.textContent = 'La partida guardada está dañada.';
      toast('No se pudo cargar la partida');
    }
  });

  $('btnExport').addEventListener('click', () => {
    const data = { level: sim.level.id, parts: sim.serialize() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'maquina-' + sim.level.id + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    palHint.textContent = 'Nivel exportado como JSON.';
    toast('Nivel exportado');
  });

  $('btnImport').addEventListener('click', () => $('fileImport').click());
  $('fileImport').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        const parts = Array.isArray(data) ? data : data.parts;
        if (!Array.isArray(parts)) throw new Error('formato');
        sim.stop();
        sim.build(parts, true);
        sim.runSnapshot = null;
        hideWin();
        palHint.textContent = 'Nivel importado.';
        toast('Nivel importado');
      } catch (err) {
        palHint.textContent = 'El archivo no tiene un nivel válido.';
        toast('Archivo inválido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  $('btnClear').addEventListener('click', () => {
    if (!confirm('¿Quitar todas las piezas que agregaste?')) return;
    sim.clearPlayerParts();
    hideWin();
    toast('Piezas extra eliminadas');
  });

  winNext.addEventListener('click', () => {
    hideWin();
    goLevel(parseInt(winNext.dataset.idx, 10) || 0);
  });
  $('winAgain').addEventListener('click', () => { hideWin(); sim.reset(); });
  $('winClose').addEventListener('click', () => hideWin());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hideWin();
      if (sim.pending) { sim.pending = null; sim.ropeStart = null; sim.emit(); renderPalette(); }
    }
  });
  window.addEventListener('resize', applyPaletteFit);

  /* --------------------------- arranque ------------------------------ */
  goLevel(0);
  updateUI();

  window.MI_APP = { sim, goLevel, goFree, FREE_LEVEL: MI.FREE_LEVEL };
