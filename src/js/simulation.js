/**
 * @file simulation.js
 * @desc Motor físico, editor y render del tablero
 * @project Sandbox — taller de inventos
 * @author Federico Pantalone
 * @license MIT
 */

import * as planck from "planck";
import { MI } from "./namespace.js";
import { Sound } from "./audio.js";
  const pl = planck;
  const Vec2 = pl.Vec2;

  const W = 32, H = 18, FLOOR = 0.7;
  const FIXED_DT = 1 / 60;
  const TAU = Math.PI * 2;
  const POWER_RANGE = 13;

  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function isDyn(p) { return !!p.body && p.body.getType() === 'dynamic'; }
  function deepCopy(o) { return JSON.parse(JSON.stringify(o)); }
  function normAngle(a) { a = a % TAU; return a < 0 ? a + TAU : a; }
  function canRotate(x) {
    const d = x.def || x;
    return !(d.npc || d.link || d.bat || d.shape === 'sensor' || d.shape === 'circle' || d.shape === 'gear');
  }
  function partRadius(p) { return p.def.selR || Math.max(p.w, p.h) / 2 + 0.25; }
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
  }
  function segInter(a, b, c, d) {
    const rx = b.x - a.x, ry = b.y - a.y, sx = d.x - c.x, sy = d.y - c.y, den = rx * sy - ry * sx;
    if (Math.abs(den) < 1e-9) return false;
    const u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / den, t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
  }

  /* Audio sintético importado desde './audio.js' */

  /* ==================================================================== */
  /* Simulación                                                           */
  /* ==================================================================== */
/**
 * Motor principal del juego: gestiona el mundo físico, las piezas, el editor
 * de niveles, la entrada del usuario, el audio y el render en canvas.
 *
 * @class
 * @param {HTMLCanvasElement} canvas - Lienzo donde se dibuja el tablero.
 * @property {planck.World} world - Mundo físico de Planck.js.
 * @property {Object[]} parts - Piezas colocadas en el tablero.
 * @property {Object|null} level - Nivel actual.
 * @property {boolean} running - Si la simulación está en marcha.
 * @property {string[]} undoStack - Historial para deshacer.
 */
  function Sim(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.world = null;
    this.parts = [];
    this.uid = 1;
    this.level = null;
    this.running = false;
    this.finished = false;
    this.time = 0;
    this.acc = 0;
    this.last = performance.now();
    this.palette = [];
    this.pending = null;
    this.pendingAngle = 0;
    this.selected = null;
    this.drag = null;
    this.mouse = { x: 16, y: 9, down: false };
    this.particles = [];
    this.beams = [];
    this.cords = [];
    this.shake = 0;
    this.flash = 0;
    this.message = '';
    this.onChange = null;
    this.onWin = null;
    this.onLose = null;
    this.undoStack = [];
    this.redoStack = [];
    this.runSnapshot = null;
    this.hover = null;
    this.note = '';
    this.contactCooldown = 0;
    this.dpr = 1;
    this.view = { s: 40, ox: 0, oy: 0, w: 0, h: 0 };
    this.bindEvents();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    requestAnimationFrame(() => this.loop());
  }

  /* ------------------------------ setup ------------------------------ */
  Sim.prototype.resize = function () {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.dpr = dpr;
    this.canvas.width = Math.max(320, Math.round(rect.width * dpr));
    this.canvas.height = Math.max(180, Math.round(rect.height * dpr));
    const cw = this.canvas.width / dpr, ch = this.canvas.height / dpr;
    const s = Math.min(cw / W, ch / H);
    this.view = { s, ox: (cw - W * s) / 2, oy: (ch - H * s) / 2, w: cw, h: ch };
  };

  Sim.prototype.toWorld = function (clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const mx = clientX - r.left, my = clientY - r.top;
    const v = this.view;
    return { x: (mx - v.ox) / v.s, y: H - (my - v.oy) / v.s };
  };

  Sim.prototype.bindEvents = function () {
    const cv = this.canvas;
    cv.addEventListener('contextmenu', (e) => e.preventDefault());

    cv.addEventListener('pointerdown', (e) => {
      if (e.button === 2) { this.rotateAt(e); return; }
      this.mouse.down = true;
      cv.setPointerCapture(e.pointerId);
      const p = this.toWorld(e.clientX, e.clientY);
      this.shiftDown = e.shiftKey;
      this.onPointerDown(p);
    });
    cv.addEventListener('pointermove', (e) => {
      const p = this.toWorld(e.clientX, e.clientY);
      this.mouse.x = p.x; this.mouse.y = p.y; this.mouse.inside = true;
      this.shiftDown = e.shiftKey;
      this.hover = this.partAt(p.x, p.y);
      if (this.rotDrag) this.onRotDrag(p);
      else if (this.drag) this.onDrag(p);
      cv.style.cursor = this.rotDrag ? 'grabbing' : (this.handleHit(p) ? 'grab' : '');
    });
    cv.addEventListener('pointerup', (e) => {
      this.mouse.down = false;
      if (this.rotDrag) this.endRotDrag();
      if (this.drag) this.endDrag();
    });
    cv.addEventListener('pointerleave', () => { this.mouse.inside = false; this.hover = null; });

    cv.addEventListener('wheel', (e) => {
      const ok = this.pending || (this.selected && !this.running && canRotate(this.selected));
      if (!ok) return;
      e.preventDefault();
      this.rotateSelected((e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 1 : 15));
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'r' || k === 'e') { this.rotateSelected(e.shiftKey ? 1 : 15); e.preventDefault(); }
      if (k === 'q') { this.rotateSelected(e.shiftKey ? -1 : -15); e.preventDefault(); }
      if (k === 'delete' || k === 'backspace') { this.deleteSelected(); e.preventDefault(); }
      if (k === 'escape') { this.pending = null; this.select(null); this.emit(); }
      if (k === ' ') {
        if (this.running || this.finished) this.stop();
        else this.start();
        e.preventDefault();
      }
      if (k === '.' || k === 'n') { this.stepOnce(); e.preventDefault(); }
      if (k === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) { this.undo(); e.preventDefault(); }
      if ((k === 'y' || (k === 'z' && e.shiftKey)) && (e.ctrlKey || e.metaKey)) { this.redo(); e.preventDefault(); }
    });
  };

  /* ---------------------------- level load --------------------------- */
/**
 * Carga un nivel: reinicia el mundo y coloca las piezas iniciales.
 * @param {Object} level - Nivel a cargar.
 * @returns {void}
 */
  Sim.prototype.loadLevel = function (level) {
    this.level = level;
    this.palette = level.palette.slice();
    this.pending = null;
    this.undoStack = []; this.redoStack = [];
    this.finished = false;
    this.running = false;
    this.build(level.spawn || [], true);
    this.runSnapshot = null;
    this.note = level.hint || '';
    this.emit();
  };

  Sim.prototype.build = function (spawn, resetHistory) {
    this.world = new pl.World({ gravity: Vec2(0, -9.8) });
    this.parts = [];
    this.uid = 1;
    this.time = 0; this.acc = 0;
    this.particles = [];
    this.selected = null;
    this.beams = []; this.cords = []; this.heat = []; this.dead = []; this.grains = [];
    this.gravityDown = true; this.linksReady = false; this.ropeStart = null;

    const g = this.world.createBody({ type: 'static', position: Vec2(W / 2, FLOOR - 2.6) });
    g.createFixture(pl.Box(W / 2 + 2, 2.6), { friction: 0.8, restitution: 0.1, filterCategoryBits: 0x0005 });
    this.ground = g;
    const left = this.world.createBody({ type: 'static', position: Vec2(-1.2, 10) });
    left.createFixture(pl.Box(1.2, 12), { friction: 0.3, filterCategoryBits: 0x0005 });
    const right = this.world.createBody({ type: 'static', position: Vec2(W + 1.2, 10) });
    right.createFixture(pl.Box(1.2, 12), { friction: 0.3, filterCategoryBits: 0x0005 });
    const ceil = this.world.createBody({ type: 'static', position: Vec2(W / 2, 19.4) });
    ceil.createFixture(pl.Box(W / 2 + 2, 1.2), { friction: 0.2, filterCategoryBits: 0x0005 });

    this.world.on('begin-contact', (c) => {
      const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody();
      const va = a.getLinearVelocity(), vb = b.getLinearVelocity();
      const rel = Math.hypot(va.x - vb.x, va.y - vb.y);
      const uA = a.getUserData(), uB = b.getUserData();
      if (rel > 5 && this.contactCooldown <= 0 && !(uA && (uA.particle || uA.rope)) && !(uB && (uB.particle || uB.rope))) {
        Sound.clank(Math.min(1, rel / 25));
        this.contactCooldown = 0.06;
      }
      const ua = a.getUserData(), ub = b.getUserData();
      if (ua && ua.def && ua.def.flash) this.flashPress(c, ua, b);
      if (ub && ub.def && ub.def.flash) this.flashPress(c, ub, a);
      [[ua, ub], [ub, ua]].forEach(([q, o]) => {
        if (!q || !q.def) return;
        if (q.def.bump && rel > 1) { q.state.flash = 0.25; Sound.tone(500 + Math.random() * 200, 0.08, 'square', 0.05, 900); }
        if (q.def.bell && rel > 1.2) {
          q.state.ring = 1; if (!q.def.noisy) this.noise(q.x, q.y, 6);
          Sound.tone(q.def.pitch, 0.9, 'sine', 0.12); Sound.tone(q.def.pitch * 2.01, 0.5, 'sine', 0.05);
        }
        if (q.def.target && rel > 2.5 && o && o.def && o.def.ball) { q.state.flash = 1; this.win(); }
        const od = o && o.def;
        if (q.def.bell && q.def.noisy && rel > 1.2) this.noise(q.x, q.y, 10);
        if (q.def.scissors && rel > 2) this.snip(q);
        if (q.def.glove && rel > 1.2) this.punch(q);
        if (q.def.banana && od && od.npc && !(o.state.stun > 0)) {
          o.state.stun = 1.3; o.body.setLinearVelocity(Vec2((o.dir || 1) * 5, 6));
          this.spark(q.x, q.y + 0.3, '#ffd93d', 6, 0.8); Sound.tone(300, 0.25, 'sine', 0.08, 700);
        }
        if (q.def.fragile && rel > q.def.fragile) this.dead.push({ p: q, fx: 'break' });
        if (q.def.bomb && q.def.impact && rel > q.def.impact && !q.state.fuse) q.state.fuse = 0.05;
        if (q.def.firework && q.state.thrust > 0 && rel > 4) this.dead.push({ p: q, fx: 'burst' });
        if (q.def.bat && rel > 2.5) this.wakeBat(q);
        if (q.def.gift && rel > 3) this.dead.push({ p: q, fx: 'gift' });
        if (q.def.piano && rel > 3) { Sound.tone(220, 0.6, 'triangle', 0.1); Sound.tone(277, 0.6, 'triangle', 0.08); Sound.tone(330, 0.6, 'triangle', 0.08); this.noise(q.x, q.y, 8); }
        if (q.def.drum && rel > 1.5) { Sound.tone(110, 0.2, 'sine', 0.15, 60); this.noise(q.x, q.y, 7); }
        if (q.def.pulse) { if (od && od.destructible) this.dead.push({ p: o, fx: 'smash' }); this.dead.push({ p: q, fx: 'zap' }); }
        if (q.def.match && rel > 3.5 && !q.state.lit) { q.state.lit = true; q.state.lt = 0; }
      });
    });

    const made = [];
    spawn.forEach((sp, i) => {
      try { made[i] = this.addPart(sp.type, sp.x, sp.y, sp.a || 0, sp, true); }
      catch (err) { console.warn('pieza inválida', sp, err); }
    });
    spawn.forEach((sp, i) => {
      const l = made[i];
      if (!l || !l.def.link || !sp.saved) return;
      const L = l.link;
      L.len = sp.len || Math.hypot(sp.x - sp.x2, sp.y - sp.y2);
      if (sp.la != null && made[sp.la]) { L.a.part = made[sp.la]; L.a.lx = sp.lax; L.a.ly = sp.lay; }
      if (sp.lb != null && made[sp.lb]) { L.b.part = made[sp.lb]; L.b.lx = sp.lbx; L.b.ly = sp.lby; }
    });
    if (resetHistory) {
      this.undoStack = [JSON.stringify(this.serialize())];
      this.redoStack = [];
    }
    this.emit();
  };

/**
 * Añade una pieza al mundo físico.
 * @param {string} type - Tipo de pieza (clave de MI.PARTS).
 * @param {number} x - Posición horizontal en metros.
 * @param {number} y - Posición vertical en metros.
 * @param {number} angle - Ángulo inicial en radianes.
 * @param {Object} [opts] - Opciones adicionales (color, dimensiones...).
 * @param {boolean} [silent] - Si se omite el sonido y el historial.
 * @returns {Object} La pieza creada.
 */
  Sim.prototype.addPart = function (type, x, y, angle, opts, silent) {
    const def = MI.PARTS[type];
    if (!def) throw new Error('tipo desconocido ' + type);
    opts = opts || {};
    const w = opts.w || def.w || (def.r ? def.r * 2 : 1);
    const h = opts.h || def.h || (def.r ? def.r * 2 : 1);
    x = clamp(x, 0.4, W - 0.4);
    y = clamp(y, 0.2, H - 0.2);

    const bodyDef = {
      position: Vec2(x, y),
      angle: angle || 0,
      fixedRotation: !!def.npc || !!def.bat || type === 'balancin',
      gravityScale: def.gscale == null ? 1 : def.gscale,
      linearDamping: def.damp || 0,
      angularDamping: def.adamp || 0
    };
    if (def.kinematic) bodyDef.type = 'kinematic';
    else if (def.dynamic || def.npc || def.density) bodyDef.type = 'dynamic';
    else bodyDef.type = 'static';
    if (def.bat) bodyDef.type = 'static';
    if (def.ball || def.pulse || def.align) bodyDef.bullet = true;

    const body = this.world.createBody(bodyDef);
    if (def.composite) {
      this.buildComposite(body, def);
    } else if (def.link) {
      /* las cuerdas no tienen forma propia */
    } else {
      let shape;
      if (def.shape === 'circle' || def.shape === 'gear') shape = pl.Circle(def.r);
      else if (def.shape === 'tri') {
        shape = pl.Polygon([
          Vec2(-w / 2, -h / 2), Vec2(w / 2, -h / 2), Vec2(w / 2, h / 2)
        ]);
      } else shape = pl.Box(w / 2, h / 2);

      const fdef = {
        friction: def.friction == null ? 0.5 : def.friction,
        restitution: def.restitution == null ? 0.2 : def.restitution,
        isSensor: def.shape === 'sensor' || !!def.portal
      };
      if (bodyDef.type === 'dynamic' || def.bat) fdef.density = def.density || 1;
      body.createFixture(shape, fdef);
    }

    if (def.npc === 'mel') body.setFixedRotation(true);

    const part = {
      uid: this.uid++,
      type, def, w, h, body,
      state: {
        on: !!def.alwaysOn,
        lit: !!def.torch,
        hit: false,
        hot: false,
        open: false,
        fuse: 0,
        spin: 0,
        spinVel: 0,
        timed: 0,
        burn: 0,
        glow: false,
        ammo: def.ammo || 0,
        cool: 0, flash: 0, ring: 0, recoil: 0, phase: 0,
        pressed: false, timerOn: false, thrust: 0, wasOn: false, spent: false, pulled: false, wasPressed: false, latch: 0,
        snip: 0, punch: 0, melt: 0, life: 0, stun: 0, scare: 0, chomp: 0, fly: false, lt: 0, arc: 0
      },
      colorHex: opts.color || '#ff5a5a',
      dir: opts.dir || 1,
      alive: true,
      x, y, angle: angle || 0,
      template: { w: opts.w, h: opts.h }
    };

    body.setUserData(part);
    part.base = { x, y };
    if (def.link) {
      part.w = part.h = 0.1;
      part.link = { kind: def.link, a: { part: null, lx: x, ly: y },
        b: { part: null, lx: opts.x2 == null ? x + 2 : opts.x2, ly: opts.y2 == null ? y : opts.y2 }, joint: null, len: 0 };
      if (!opts.saved) {
        this.attachEnd(part.link.a, x, y, part);
        this.attachEnd(part.link.b, part.link.b.lx, part.link.b.ly, part);
        const le = this.linkEnds(part);
        part.link.len = Math.hypot(le.a.x - le.b.x, le.a.y - le.b.y);
      }
    }
    if (type === 'balancin' || def.pivot) {
      part.anchorBody = this.world.createBody({ type: 'static', position: Vec2(x, y) });
      this.makePivot(part);
    }

    this.parts.push(part);
    if (!silent) { Sound.place(); this.pushHistory(); }
    if (!this.running) this.syncPart(part);
    return part;
  };

  Sim.prototype.removePart = function (part) {
    if (!part || !part.alive) return;
    part.alive = false;
    if (part.link) this.destroyLinkPhysics(part);
    for (const l of this.parts.slice()) {
      if (l.alive && l.def.link && (l.link.a.part === part || l.link.b.part === part)) this.removePart(l);
    }
    if (part.anchorBody) { try { this.world.destroyBody(part.anchorBody); } catch (e) {} }
    try { this.world.destroyBody(part.body); } catch (e) {}
    this.parts = this.parts.filter(p => p !== part);
    if (this.selected === part) this.selected = null;
  };

  Sim.prototype.syncPart = function (p) {
    const pos = p.body.getPosition();
    p.x = pos.x; p.y = pos.y; p.angle = p.body.getAngle();
    if (!this.running && p.def.mover) { p.base = { x: p.x, y: p.y }; p.state.phase = 0; }
  };

/**
 * Serializa las piezas actuales a un array de objetos planos (para guardar/exportar).
 * @returns {Object[]}
 */
  Sim.prototype.serialize = function () {
    return this.parts.map(p => {
      const o = {
        type: p.type, x: +p.x.toFixed(3), y: +p.y.toFixed(3), a: +p.angle.toFixed(3),
        color: p.colorHex, dir: p.dir, w: p.template.w, h: p.template.h
      };
      if (p.def.link) {
        const L = p.link, a = this.endPos(L.a), b = this.endPos(L.b);
        o.x = +a.x.toFixed(3); o.y = +a.y.toFixed(3); o.x2 = +b.x.toFixed(3); o.y2 = +b.y.toFixed(3);
        o.saved = 1; o.len = +(L.len || 0).toFixed(3);
        if (L.a.part && L.a.part.alive) { o.la = this.parts.indexOf(L.a.part); o.lax = +L.a.lx.toFixed(3); o.lay = +L.a.ly.toFixed(3); }
        if (L.b.part && L.b.part.alive) { o.lb = this.parts.indexOf(L.b.part); o.lbx = +L.b.lx.toFixed(3); o.lby = +L.b.ly.toFixed(3); }
      }
      return o;
    });
  };

  Sim.prototype.pushHistory = function () {
    if (this.running) return;
    this.invalidateLinks();
    this.runSnapshot = null;
    const snap = JSON.stringify(this.serialize());
    if (this.undoStack.length && this.undoStack[this.undoStack.length - 1] === snap) return;
    this.undoStack.push(snap);
    if (this.undoStack.length > 40) this.undoStack.shift();
    this.redoStack = [];
    this.emit();
  };

  Sim.prototype.restore = function (json) {
    const arr = JSON.parse(json);
    this.build(arr, false);
    this.emit();
  };

  Sim.prototype.undo = function () {
    if (this.undoStack.length < 2) return;
    this.stop();
    this.redoStack.push(this.undoStack.pop());
    this.restore(this.undoStack[this.undoStack.length - 1]);
    Sound.click();
  };

  Sim.prototype.redo = function () {
    if (!this.redoStack.length) return;
    this.stop();
    const next = this.redoStack.pop();
    this.undoStack.push(next);
    this.restore(next);
    Sound.click();
  };

  /* ----------------------------- running ----------------------------- */
  Sim.prototype.start = function () {
    if (this.finished) return;
    if (!this.running) {
      if (!this.runSnapshot) this.runSnapshot = JSON.stringify(this.serialize());
      this.running = true;
      this.acc = 0;
      this.pending = null;
      Sound.init();
      Sound.click();
    }
    this.emit();
  };

  /**
   * Detiene la simulación y vuelve al estado previo a "Jugar",
   * conservando las piezas colocadas por el jugador.
   * @returns {void}
   */
  Sim.prototype.stop = function () {
    const snap = this.runSnapshot || JSON.stringify(this.serialize());
    this.finished = false;
    this.running = false;
    this.runSnapshot = null;
    this.restore(snap);
    this.note = this.level ? (this.level.hint || '') : '';
    Sound.click();
    if (this.onStop) this.onStop();
  };

  Sim.prototype.reset = function () { this.stop(); };

  Sim.prototype.stepOnce = function () {
    if (this.finished) return;
    if (!this.running) {
      this.running = true;
      this.step(FIXED_DT);
      this.running = false;
      this.emit();
    }
  };

  Sim.prototype.select = function (p) {
    this.selected = p;
    this.emit();
  };

  Sim.prototype.partAt = function (x, y, noLinks) {
    let best = null, bestD = 1e9;
    const P = Vec2(x, y);
    for (const p of this.parts) {
      if (!p.alive) continue;
      if (p.def.link) {
        if (noLinks) continue;
        const dd = this.linkDist(p, x, y);
        if (dd < 0.35) { const d = 0.5 + dd * 0.1; if (d < bestD) { bestD = d; best = p; } }
        continue;
      }
      if (p.def.shape === 'sensor') {
        if (Math.abs(x - p.x) < p.w / 2 && Math.abs(y - p.y) < p.h / 2) {
          const d = Math.abs(x - p.x) + Math.abs(y - p.y);
          if (d < bestD) { bestD = d; best = p; }
        }
        continue;
      }
      let exact = false;
      for (let f = p.body.getFixtureList(); f; f = f.getNext()) { if (f.testPoint(P)) { exact = true; break; } }
      const dc = Math.hypot(x - p.x, y - p.y);
      let d;
      if (exact) d = dc * 0.001 - 1;
      else if (dc < partRadius(p)) d = dc + 1;
      else continue;
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  };

  Sim.prototype.onPointerDown = function (pt) {
    if (!this.pending && this.handleHit(pt)) {
      this.rotDrag = { part: this.selected, moved: false };
      this.emit();
      return;
    }
    if (this.pending) {
      if (pt.x > 0 && pt.x < W && pt.y > 0 && pt.y < H) {
        /* elegir una pieza durante la simulación y colocarla detiene el intento */
        if (this.running) this.stop();
        const pdef = MI.PARTS[this.pending];
        if (pdef.link) {
          if (!this.ropeStart) { this.ropeStart = { x: pt.x, y: pt.y }; Sound.click(); this.emit(); return; }
          const s0 = this.ropeStart;
          if (Math.hypot(pt.x - s0.x, pt.y - s0.y) < 0.6) return;
          this.ropeStart = null;
          const lk = this.addPart(this.pending, s0.x, s0.y, 0, { x2: pt.x, y2: pt.y });
          this.select(lk);
          if (!this.keepTool) this.pending = null;
          this.emit();
          return;
        }
        const p = this.addPart(this.pending, pt.x, pt.y, this.pendingAngle || 0, { color: this.pendingColor });
        this.select(p);
        if (!this.keepTool) { this.pending = null; }
      }
      this.emit();
      return;
    }
    /* Durante la simulación el tablero no responde a clics:
       todo se activa por electricidad, presión, fuego o cuerda. */
    if (this.running) return;
    const hit = this.partAt(pt.x, pt.y);
    this.select(hit);
    if (hit) {
      this.drag = { part: hit, ox: pt.x - hit.x, oy: pt.y - hit.y, moved: false };
    }
  };

  Sim.prototype.onDrag = function (pt) {
    const d = this.drag;
    if (!d) return;
    const p = d.part;
    let nx = clamp(pt.x - d.ox, 0.3, W - 0.3);
    let ny = clamp(pt.y - d.oy, 0.3, H - 0.3);
    if (this.snap) { nx = Math.round(nx * 4) / 4; ny = Math.round(ny * 4) / 4; }
    p.body.setPosition(Vec2(nx, ny));
    p.body.setAngle(p.angle);
    p.body.setLinearVelocity(Vec2(0, 0));
    p.body.setAngularVelocity(0);
    p.x = nx; p.y = ny;
    if (p.anchorBody) this.makePivot(p);
    d.moved = true;
  };

  Sim.prototype.endDrag = function () {
    if (this.drag && this.drag.moved) this.pushHistory();
    this.drag = null;
  };

  Sim.prototype.setPending = function (type) {
    this.pending = type;
    this.ropeStart = null;
    this.pendingAngle = 0;
    this.pendingColor = '#ff5a5a';
    this.emit();
  };

  Sim.prototype.deleteSelected = function () {
    if (!this.selected || this.running) return;
    this.removePart(this.selected);
    this.pushHistory();
    this.emit();
    Sound.click();
  };

  Sim.prototype.clearPlayerParts = function () {
    if (this.running) this.stop();
    const keep = this.level && this.level.spawn ? this.level.spawn.length : 0;
    while (this.parts.length > keep) this.removePart(this.parts[this.parts.length - 1]);
    this.pushHistory();
    this.emit();
  };

  /* ==================== piezas nuevas (simulación) ==================== */
  Sim.prototype.buildComposite = function (body, def) {
    const f = (shape, d, fr, re) => body.createFixture(shape, { density: d, friction: fr, restitution: re });
    if (def.shape === 'pendulo') {
      f(pl.Box(0.09, 1.55, Vec2(0, -1.55), 0), 0.4, 0.4, 0.2);
      f(pl.Circle(Vec2(0, -3.4), 0.65), 3, 0.4, 0.35);
    } else if (def.shape === 'cross') {
      f(pl.Box(1.5, 0.14), 1, 0.6, 0.2);
      f(pl.Box(0.14, 1.5), 1, 0.6, 0.2);
    } else if (def.shape === 'tanque') {
      f(pl.Box(2.5, 0.1, Vec2(0, -1.4), 0), 0, 0.3, 0.05);
      f(pl.Box(0.1, 1.5, Vec2(-2.4, 0), 0), 0, 0.3, 0.05);
      f(pl.Box(0.1, 1.5, Vec2(2.4, 0), 0), 0, 0.3, 0.05);
    } else if (def.shape === 'tube') {
      f(pl.Box(1.6, 0.1, Vec2(0, 0.65), 0), 0, 0.2, 0.2);
      f(pl.Box(1.6, 0.1, Vec2(0, -0.65), 0), 0, 0.2, 0.2);
    } else if (def.shape === 'elbow') {
      const N = 8;
      [1.05, 2.15].forEach((r) => {
        for (let i = 0; i < N; i++) {
          const a0 = Math.PI / 2 + i * (Math.PI / 2) / N, a1 = a0 + (Math.PI / 2) / N, am = (a0 + a1) / 2;
          f(pl.Box(r * Math.sin((a1 - a0) / 2) + 0.02, 0.1, Vec2(Math.cos(am) * r, Math.sin(am) * r), am + Math.PI / 2), 0, 0.2, 0.2);
        }
      });
    } else if (def.shape === 'tee') {
      f(pl.Box(2, 0.1, Vec2(0, 0.65), 0), 0, 0.2, 0.2);
      f(pl.Box(0.725, 0.1, Vec2(-1.275, -0.65), 0), 0, 0.2, 0.2);
      f(pl.Box(0.725, 0.1, Vec2(1.275, -0.65), 0), 0, 0.2, 0.2);
      f(pl.Box(0.1, 0.9, Vec2(-0.65, -1.5), 0), 0, 0.2, 0.2);
      f(pl.Box(0.1, 0.9, Vec2(0.65, -1.5), 0), 0, 0.2, 0.2);
    } else if (def.shape === 'martillo') {
      f(pl.Box(0.07, 1.45, Vec2(0, -1.45), 0), 0.4, 0.4, 0.2);
      f(pl.Box(0.55, 0.3, Vec2(0, -2.9), 0), 4, 0.4, 0.2);
    } else if (def.shape === 'jaula') {
      f(pl.Box(1.3, 0.1, Vec2(0, 1.2), 0), 0.6, 0.5, 0.1);
      f(pl.Box(0.1, 1.2, Vec2(-1.2, 0), 0), 0.6, 0.5, 0.1);
      f(pl.Box(0.1, 1.2, Vec2(1.2, 0), 0), 0.6, 0.5, 0.1);
    } else if (def.shape === 'balde') {
      f(pl.Box(0.5, 0.07, Vec2(0, -0.65), 0), 0.7, 0.5, 0.1);
      f(pl.Box(0.06, 0.67, Vec2(-0.675, -0.05), 0.19), 0.7, 0.5, 0.1);
      f(pl.Box(0.06, 0.67, Vec2(0.675, -0.05), -0.19), 0.7, 0.5, 0.1);
    } else if (def.shape === 'cata') {
      f(pl.Box(2.4, 0.17, Vec2(-1.2, 0), 0), 0.8, 0.6, 0.1);
      f(pl.Box(0.1, 0.45, Vec2(-3.5, 0.5), 0), 0.8, 0.6, 0.1);
      f(pl.Box(0.1, 0.3, Vec2(-2.3, 0.4), 0), 0.8, 0.6, 0.1);
    }
  };

  Sim.prototype.makePivot = function (part) {
    if (!part.anchorBody) return;
    if (part.joint) { try { this.world.destroyJoint(part.joint); } catch (e) {} part.joint = null; }
    const pos = part.body.getPosition();
    part.anchorBody.setTransform(Vec2(pos.x, pos.y), 0);
    const opts = {};
    if (part.def.limit) { opts.enableLimit = true; opts.lowerAngle = -part.def.limit; opts.upperAngle = part.def.limit; }
    part.joint = this.world.createJoint(pl.RevoluteJoint(opts, part.body, part.anchorBody, Vec2(pos.x, pos.y)));
  };

  /* ---------------------- rotación libre 0–360° ---------------------- */
  Sim.prototype.setPartAngle = function (p, ang, commit) {
    ang = normAngle(ang);
    p.angle = ang;
    p.body.setTransform(p.body.getPosition(), ang);
    p.body.setAngularVelocity(0);
    if (p.anchorBody) this.makePivot(p);
    if (commit) { this.pushHistory(); this.emit(); }
  };

  Sim.prototype.commitRotation = function () { this.pushHistory(); this.emit(); };

  Sim.prototype.rotateSelected = function (deg) {
    deg = deg || 15;
    if (this.pending) {
      this.pendingAngle = normAngle((this.pendingAngle || 0) + deg * Math.PI / 180);
      this.emit();
      return;
    }
    const p = this.selected;
    if (!p || this.running || !canRotate(p)) return;
    this.setPartAngle(p, p.angle + deg * Math.PI / 180, true);
    Sound.click();
  };

  Sim.prototype.rotateAt = function (e) {
    if (this.pending) { this.rotateSelected(90); return; }
    const pt = this.toWorld(e.clientX, e.clientY);
    const hit = this.partAt(pt.x, pt.y);
    if (!hit || this.running) return;
    this.select(hit);
    this.rotateSelected(90);
  };

  Sim.prototype.handlePos = function (p) {
    const R = partRadius(p) + 0.85;
    return { x: p.x + Math.cos(p.angle) * R, y: p.y + Math.sin(p.angle) * R, R };
  };

  Sim.prototype.handleHit = function (pt) {
    const p = this.selected;
    if (!p || !p.alive || this.running || this.pending || !canRotate(p)) return false;
    const h = this.handlePos(p);
    return Math.hypot(pt.x - h.x, pt.y - h.y) < 0.6;
  };

  Sim.prototype.onRotDrag = function (pt) {
    const d = this.rotDrag;
    if (!d) return;
    const p = d.part;
    if (!p.alive) { this.rotDrag = null; return; }
    let deg = Math.atan2(pt.y - p.y, pt.x - p.x) * 180 / Math.PI;
    if (this.shiftDown) deg = Math.round(deg / 15) * 15;
    else { const q = Math.round(deg / 45) * 45; if (Math.abs(deg - q) < 2.5) deg = q; }
    this.setPartAngle(p, deg * Math.PI / 180, false);
    d.moved = true;
    this.emit();
  };

  Sim.prototype.endRotDrag = function () {
    if (this.rotDrag && this.rotDrag.moved) this.pushHistory();
    this.rotDrag = null;
    this.emit();
  };

  /* ---------------------- mecanismos nuevos ------------------------- */
  Sim.prototype.updateSensors = function () {
    for (const p of this.parts) {
      if (p.def.press) {
        let sum = 0;
        for (let ce = p.body.getContactList(); ce; ce = ce.next) {
          if (ce.contact.isTouching() && ce.other.isDynamic() && ce.other.getMass() > 0.15) sum += ce.other.getMass();
        }
        const on = sum >= (p.def.minMass || 0.15);
        if (on && !p.state.pressed) Sound.tone(300, 0.06, 'square', 0.05);
        p.state.pressed = on;
      }
      if (p.def.timer) p.state.timerOn = (this.time % 4) >= 2.4;
      if (p.def.solar && this.parts.some(q => q.def.bulb && q.state.on && dist(q, p) < 5)) p.state.hit = true;
      /* la linterna se enciende mientras una pieza dinámica la presiona desde arriba */
      if (p.def.flash) {
        let down = false;
        for (let ce = p.body.getContactList(); ce; ce = ce.next) {
          if (!ce.contact.isTouching() || !ce.other || !ce.other.isDynamic() || ce.other.getMass() <= 0.15) continue;
          const wm = ce.contact.getWorldManifold(null), pt = wm && wm.points && wm.points[0];
          if (!pt) continue;
          const lp = p.body.getLocalPoint(Vec2(pt.x, pt.y));
          if (lp.y > p.h / 2 - 0.28 && Math.abs(lp.x) < p.w / 2 + 0.3) { down = true; break; }
        }
        if (down) { if (!p.state.on) Sound.toggle(); p.state.press = 0.25; }
        const lit = down || p.state.press > 0.04;
        if (lit !== p.state.on) p.state.on = lit;
      }
    }
  };

  Sim.prototype.igniteRocket = function (r, delay) {
    if (!r.alive || r.state.fuse > 0 || r.state.thrust > 0 || r.state.spent) return;
    r.state.fuse = delay || 0.8;
    Sound.tone(600, 0.15, 'sawtooth', 0.04, 300);
  };

  Sim.prototype.fire = function (c) {
    if (!c.alive || (c.state.ammo || 0) <= 0 || c.state.cool > 0) return;
    c.state.ammo--; c.state.cool = c.def.cd || 0.6; c.state.recoil = 1;
    const dx = Math.cos(c.angle), dy = Math.sin(c.angle);
    const mx = c.x + dx * 1.75, my = c.y + dy * 1.75;
    const shot = this.addPart(c.def.ammoType, mx, my, MI.PARTS[c.def.ammoType].align ? c.angle : 0, {}, true);
    shot.body.setLinearVelocity(Vec2(dx * c.def.speed, dy * c.def.speed));
    Sound.noise(0.25, 0.3, 900); Sound.tone(110, 0.2, 'sawtooth', 0.08, 50);
    this.shake = Math.max(this.shake, 0.25);
    this.spark(mx, my, '#ffb547', 14, 1.4);
    this.spark(mx, my, '#9aa8b8', 8, 1);
    this.noise(c.x, c.y, 9);
  };

  Sim.prototype.fireUp = function (c) {
    if (c.alive === false) return;
    if ((c.state.ammo || 0) <= 0 || c.state.cool > 0) return;
    c.state.ammo--; c.state.cool = 0.6; c.state.recoil = 1;
    const mx = c.x + c.w / 2, my = c.y;
    const shot = this.addPart(c.def.ammoType, mx, my, 0, {}, true);
    shot.body.setLinearVelocity(Vec2(0, 16)); /* la tostada sale hacia arriba (y+) */
    Sound.noise(0.25, 0.3, 900); Sound.tone(110, 0.2, 'sawtooth', 0.08, 50);
    this.shake = Math.max(this.shake, 0.25);
    this.spark(mx, my, '#ffb547', 14, 1.4);
    this.spark(mx, my, '#9aa8b8', 8, 1);
    this.noise(c.x, c.y, 9);
  };

  Sim.prototype.dispense = function (d) {
    const dx = Math.cos(d.angle), dy = Math.sin(d.angle);
    const ball = this.addPart(d.def.ammoType, d.x + dx * 1.35, d.y + dy * 1.35, 0, {}, true);
    ball.body.setLinearVelocity(Vec2(dx * 3, dy * 3));
    d.state.ammo--;
    Sound.tone(420, 0.08, 'triangle', 0.06, 640);
  };

  Sim.prototype.updateNewMachines = function (dt) {
    for (const p of this.parts.slice()) {
      if (!p.alive) continue;
      const st = p.state, d = p.def;
      if (st.flash > 0) st.flash -= dt;
      if (st.ring > 0) st.ring = Math.max(0, st.ring - dt * 1.2);

      if (d.mover) {
        const om = 1.2;
        if (st.on) st.phase += dt * om;
        const ax = Math.cos(p.angle), ay = Math.sin(p.angle);
        const off = d.range * Math.sin(st.phase);
        const tx = p.base.x + ax * off, ty = p.base.y + ay * off;
        const vm = st.on ? d.range * om * Math.cos(st.phase) : 0;
        const cur = p.body.getPosition();
        p.body.setLinearVelocity(Vec2(ax * vm + (tx - cur.x) * 8, ay * vm + (ty - cur.y) * 8));
      }

      if (d.magnet && st.on) {
        for (const b of this.parts) {
          if (!b.def.ferro || !isDyn(b)) continue;
          const dd = dist(p, b);
          if (dd > 7 || dd < 0.2) continue;
          const m = b.body.getMass(), f = m * 55 / (1 + dd * dd * 0.6);
          b.body.applyForceToCenter(Vec2((p.x - b.x) / dd * f, (p.y - b.y) / dd * f), true);
          if (dd < 1.8) { const v = b.body.getLinearVelocity(); b.body.setLinearVelocity(Vec2(v.x * 0.96, v.y * 0.96)); }
        }
      }

      if (d.boost) {
        const c = Math.cos(p.angle), s = Math.sin(p.angle);
        for (const b of this.parts) {
          if (!isDyn(b)) continue;
          const dx = b.x - p.x, dy = b.y - p.y;
          const lx = dx * c + dy * s, ly = -dx * s + dy * c;
          if (Math.abs(lx) < p.w / 2 + 0.1 && ly > -0.1 && ly < 1.7) {
            const v = b.body.getLinearVelocity();
            if (v.x * c + v.y * s < 9) {
              const m = b.body.getMass();
              b.body.applyForceToCenter(Vec2(c * 28 * m, s * 28 * m), true);
            }
          }
        }
      }

      if (d.cannon) {
        st.cool = Math.max(0, (st.cool || 0) - dt);
        st.recoil = Math.max(0, (st.recoil || 0) - dt * 4);
        if (st.on && !st.wasOn) this.fire(p);
        st.wasOn = st.on;
      }
      if (d.dispenser && st.on && st.ammo > 0) {
        st.cool -= dt;
        if (st.cool <= 0) { st.cool = 1.5; this.dispense(p); }
      }

      if (d.rocket) {
        if (st.fuse > 0) {
          st.fuse -= dt;
          this.spark(p.x - Math.cos(p.angle) * 0.95, p.y - Math.sin(p.angle) * 0.95, '#ffb547', 1, 0.5);
          if (st.fuse <= 0) { st.fuse = 0; st.thrust = 2.6; Sound.noise(0.6, 0.25, 1500); }
        }
        if (st.thrust > 0) {
          st.thrust -= dt;
          const m = p.body.getMass();
          p.body.applyForceToCenter(Vec2(Math.cos(p.angle) * m * 9.8 * 2.3, Math.sin(p.angle) * m * 9.8 * 2.3), true);
          this.spark(p.x - Math.cos(p.angle) * 1.0, p.y - Math.sin(p.angle) * 1.0, Math.random() < 0.5 ? '#ffb547' : '#ff6b6b', 2, 0.9);
          if (st.thrust <= 0) st.spent = true;
        }
      }
    }
  };

  Sim.prototype.drawLinkGhost = function (ctx) {
    const s = this.ropeStart, m = this.mouse;
    ctx.save();
    ctx.globalAlpha = 0.8; ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 0.06; ctx.setLineDash([0.2, 0.2]);
    if (s) {
      ctx.beginPath(); ctx.moveTo(s.x, s.y); if (m.inside) ctx.lineTo(m.x, m.y); ctx.stroke();
      ctx.setLineDash([]); ctx.beginPath(); ctx.arc(s.x, s.y, 0.2, 0, TAU); ctx.fillStyle = '#ffb547'; ctx.fill();
    }
    if (m.inside) { ctx.setLineDash([]); ctx.beginPath(); ctx.arc(m.x, m.y, 0.2, 0, TAU); ctx.stroke(); }
    ctx.restore();
  };

  /* ===================== lista ampliada (simulación) ===================== */
  Sim.prototype.noise = function (x, y, r) {
    for (const p of this.parts) {
      if (!p.alive) continue;
      if (Math.hypot(p.x - x, p.y - y) > r) continue;
      if (p.def.bat) this.wakeBat(p);
      if (p.type === 'gato' || p.type === 'raton') { p.state.scare = 1.8; p.scareX = x; }
    }
  };

  Sim.prototype.wakeBat = function (p) {
    if (!p.alive || p.state.fly) return;
    p.state.fly = true;
    p.body.setType('dynamic');
    p.body.setAwake(true);
    p.body.setLinearVelocity(Vec2(0, 2));
    Sound.tone(1400, 0.1, 'square', 0.03, 2200);
  };

  Sim.prototype.snip = function (c) {
    if (!c.alive) return;
    c.state.snip = 0.35;
    Sound.tone(1200, 0.06, 'square', 0.05, 600);
    for (const l of this.parts.slice()) {
      if (!l.alive || !l.def.link) continue;
      const e = this.linkEnds(l);
      if (segDist(c.x, c.y, e.a.x, e.a.y, e.b.x, e.b.y) < c.def.reach) this.cutLink(l);
    }
  };

  Sim.prototype.honk = function (h) {
    h.state.ring = 1;
    Sound.tone(260, 0.35, 'sawtooth', 0.12, 240);
    this.noise(h.x, h.y, 12);
  };

  Sim.prototype.flipGravity = function (p) {
    this.gravityDown = !this.gravityDown;
    this.world.setGravity(Vec2(0, this.gravityDown ? -9.8 : 9.8));
    p.state.on = !this.gravityDown;
    for (let b = this.world.getBodyList(); b; b = b.getNext()) b.setAwake(true);
    Sound.tone(220, 0.4, 'sine', 0.1, this.gravityDown ? 140 : 420);
  };

  Sim.prototype.punch = function (g) { if (!(g.state.punch > 0)) { g.state.punch = 0.55; Sound.tone(160, 0.12, 'square', 0.08, 80); } };

  Sim.prototype.openGift = function (g) {
    if (!g.alive) return;
    const x = g.x, y = g.y;
    this.spark(x, y, '#ffd766', 18, 1.3); Sound.pop();
    this.removePart(g);
    const d = this.addPart('muneco', x, y + 0.3, 0, {}, true);
    d.body.setLinearVelocity(Vec2(0, 10));
  };

  Sim.prototype.burst = function (p) {
    if (!p.alive) return;
    const x = p.x, y = p.y;
    ['#ff5a5a', '#ffd766', '#6ba8ff', '#5fd3a8', '#ff7ab6'].forEach(c => this.spark(x, y, c, 14, 2.2));
    Sound.noise(0.5, 0.25, 1800); this.shake = Math.max(this.shake, 0.25);
    for (const b of this.parts.slice()) {
      if (b === p || !b.alive) continue;
      const d = dist(b, p);
      if (d < 2.6) {
        if (b.def.poppable) this.popBalloon(b);
        else if (isDyn(b)) { const m = b.body.getMass(); b.body.applyLinearImpulse(Vec2((b.x - x) / (d + 0.2) * m * 4, (b.y - y) / (d + 0.2) * m * 4), b.body.getWorldCenter(), true); }
      }
    }
    this.noise(x, y, 10);
    this.removePart(p);
  };

  Sim.prototype.flushDead = function () {
    if (!this.dead || !this.dead.length) return;
    const list = this.dead; this.dead = [];
    for (const it of list) {
      const p = it.p;
      if (!p || !p.alive) continue;
      if (it.fx === 'break') {
        this.spark(p.x, p.y, p.def.splash ? '#6ba8ff' : '#b5532f', 16, 1.2);
        Sound.pop();
        if (p.def.splash) {
          for (const c of this.parts) {
            if ((c.def.candle || c.def.torch) && c.state.lit && dist(c, p) < 2.6) c.state.lit = false;
          }
        }
        this.removePart(p);
      } else if (it.fx === 'burst') this.burst(p);
      else if (it.fx === 'gift') this.openGift(p);
      else if (it.fx === 'smash') { this.spark(p.x, p.y, '#b5532f', 14, 1.4); Sound.pop(); this.removePart(p); }
      else if (it.fx === 'zap') { this.spark(p.x, p.y, '#7affd0', 8, 1); this.removePart(p); }
    }
  };

  /* ---------- cuerdas, elásticos, correas y poleas ---------- */
  Sim.prototype.endPos = function (e) {
    if (e.part && e.part.alive) { const w = e.part.body.getWorldPoint(Vec2(e.lx, e.ly)); return { x: w.x, y: w.y }; }
    return { x: e.lx, y: e.ly };
  };

  Sim.prototype.linkEnds = function (p) {
    const L = p.link;
    let a = this.endPos(L.a), b = this.endPos(L.b);
    if (L.kind === 'belt') {
      if (L.a.part && L.a.part.alive) a = { x: L.a.part.x, y: L.a.part.y };
      if (L.b.part && L.b.part.alive) b = { x: L.b.part.x, y: L.b.part.y };
    }
    const adj = (e, other) => (e.part && e.part.alive && e.part.def.pulley)
      ? { x: e.part.x + (other.x < e.part.x ? -1 : 1) * e.part.def.r, y: e.part.y } : null;
    const na = adj(L.a, b), nb = adj(L.b, a);
    if (na) a = na;
    if (nb) b = nb;
    return { a, b };
  };

  Sim.prototype.attachEnd = function (e, wx, wy, self) {
    const t = this.partAt(wx, wy, true);
    if (t && t !== self && t.alive) {
      e.part = t;
      const l = t.body.getLocalPoint(Vec2(wx, wy));
      e.lx = l.x; e.ly = l.y;
    } else { e.part = null; e.lx = wx; e.ly = wy; }
  };

  Sim.prototype.invalidateLinks = function () {
    for (const l of this.parts) {
      if (l.link && l.link.joint) { try { this.world.destroyJoint(l.link.joint); } catch (e) {} l.link.joint = null; }
    }
    this.linksReady = false;
  };

  Sim.prototype.ensureLinkJoints = function () {
    const links = this.parts.filter(l => l.def.link);
    const mk = (l) => {
      const L = l.link;
      if (L.joint || L.kind === 'belt') return;
      const A = L.a.part, B = L.b.part;
      if ((A && A.def.pulley) || (B && B.def.pulley)) return;
      const bodyA = A ? A.body : this.ground, bodyB = B ? B.body : this.ground;
      if (bodyA === bodyB) return;
      if (bodyA.getType() !== 'dynamic' && bodyB.getType() !== 'dynamic' && bodyA.getType() !== 'kinematic' && bodyB.getType() !== 'kinematic') return;
      const pa = this.endPos(L.a), pb = this.endPos(L.b);
      const len = Math.hypot(pa.x - pb.x, pa.y - pb.y);
      if (len < 0.2) return;
      L.len = len;
      try {
        if (L.kind === 'bungee') {
          L.joint = this.world.createJoint(pl.DistanceJoint({ length: len, frequencyHz: 1.6, dampingRatio: 0.2 }, bodyA, bodyB, Vec2(pa.x, pa.y), Vec2(pb.x, pb.y)));
        } else {
          L.joint = this.world.createJoint(pl.RopeJoint({ maxLength: len, localAnchorA: bodyA.getLocalPoint(Vec2(pa.x, pa.y)), localAnchorB: bodyB.getLocalPoint(Vec2(pb.x, pb.y)) }, bodyA, bodyB));
        }
      } catch (err) { console.warn('cuerda', err); }
    };
    links.forEach(mk);
    /* poleas: dos cuerdas atadas a la misma polea */
    this.parts.filter(q => q.def.pulley).forEach((pu) => {
      const ropes = links.filter(l => l.link.kind === 'rope' && !l.link.joint && (l.link.a.part === pu || l.link.b.part === pu));
      if (ropes.length < 2) return;
      const other = (l) => (l.link.a.part === pu ? l.link.b : l.link.a);
      ropes.sort((r1, r2) => this.endPos(other(r1)).x - this.endPos(other(r2)).x);
      const e1 = other(ropes[0]), e2 = other(ropes[1]);
      const b1 = e1.part ? e1.part.body : this.ground, b2 = e2.part ? e2.part.body : this.ground;
      if (b1 === b2) return;
      const p1 = this.endPos(e1), p2 = this.endPos(e2);
      try {
        const j = this.world.createJoint(pl.PulleyJoint({}, b1, b2, Vec2(pu.x - pu.def.r, pu.y), Vec2(pu.x + pu.def.r, pu.y), Vec2(p1.x, p1.y), Vec2(p2.x, p2.y), 1));
        ropes[0].link.joint = j; ropes[1].link.joint = j; ropes[0].link.pulley = ropes[1].link.pulley = true;
      } catch (err) { console.warn('polea', err); }
    });
  };

  Sim.prototype.cutLink = function (l) {
    if (!l || !l.alive) return;
    const e = this.linkEnds(l);
    this.spark((e.a.x + e.b.x) / 2, (e.a.y + e.b.y) / 2, '#c9a36a', 8, 0.9);
    Sound.tone(900, 0.05, 'square', 0.05, 400);
    this.removePart(l);
  };

  Sim.prototype.resolveLinks = function () {
    const links = this.parts.filter(l => l.def.link && l.alive);
    if (!links.length) return;
    for (const l of links) {
      if (!l.alive) continue;
      const e = this.linkEnds(l);
      let cut = false;
      for (const bm of this.beams) { if (segInter(bm.a, bm.b, e.a, e.b)) { cut = true; break; } }
      if (!cut) {
        for (const h of this.heat) {
          if (!h.fire) continue;
          if (segDist(h.x, h.y, e.a.x, e.a.y, e.b.x, e.b.y) < h.r) { cut = true; break; }
        }
      }
      if (cut) this.cutLink(l);
    }
  };

  Sim.prototype.drawLink = function (ctx, p, t) {
    const L = p.link, e = this.linkEnds(p);
    const a = e.a, b = e.b, d = Math.hypot(a.x - b.x, a.y - b.y);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (L.kind === 'belt') {
      const ok = L.a.part && L.b.part && L.a.part.alive && L.b.part.alive;
      const ra = ok ? (L.a.part.def.r || 0.8) : 0, rb = ok ? (L.b.part.def.r || 0.8) : 0;
      const nx = d ? -(b.y - a.y) / d : 0, ny = d ? (b.x - a.x) / d : 1;
      ctx.strokeStyle = '#2a2f38'; ctx.lineWidth = ok ? 0.13 : 0.06;
      [-1, 1].forEach(s => {
        ctx.beginPath(); ctx.moveTo(a.x + nx * ra * s, a.y + ny * ra * s); ctx.lineTo(b.x + nx * rb * s, b.y + ny * rb * s); ctx.stroke();
      });
      if (ok) {
        ctx.beginPath(); ctx.arc(a.x, a.y, ra, 0, TAU); ctx.moveTo(b.x + rb, b.y); ctx.arc(b.x, b.y, rb, 0, TAU);
        ctx.lineWidth = 0.1; ctx.stroke();
      }
    } else if (L.kind === 'bungee') {
      const n = Math.max(6, Math.round(d * 4));
      const nx = d ? -(b.y - a.y) / d : 0, ny = d ? (b.x - a.x) / d : 1;
      const amp = 0.14 * Math.max(0.4, Math.min(1.5, (L.len || d) / Math.max(d, 0.2)));
      ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 0.1; ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = Math.sin(i * 2.2) * amp * (i === 0 || i === n ? 0 : 1);
        const x = a.x + (b.x - a.x) * k + nx * w, y = a.y + (b.y - a.y) * k + ny * w;
        i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    } else {
      const len = L.len || d, slack = Math.max(0, len - d);
      const sag = Math.min(2.2, Math.sqrt(slack * (d + slack * 0.5)) * 0.5);
      ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - sag * 2, b.x, b.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(80,50,20,.45)'; ctx.lineWidth = 0.03; ctx.setLineDash([0.12, 0.12]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#d7e2ee';
    [a, b].forEach(q => { ctx.beginPath(); ctx.arc(q.x, q.y, 0.08, 0, TAU); ctx.fill(); });
    ctx.restore();
  };

  /* ---------- calor, llamas y luz ---------- */
  Sim.prototype.heatIgnite = function (t, h) {
    if (t.def.rocket) this.igniteRocket(t, 0.8);
    else if (t.def.bomb) { if (!t.state.fuse) t.state.fuse = 1.5; }
    else if (h.fire && t.def.flammable) { if (!t.state.burn) t.state.burn = 0.01; }
    else if (h.fire && t.def.candle) this.igniteCandle(t);
    else if (h.fire && t.def.poppable) this.popBalloon(t);
    else if (t.def.meltable) t.state.melt = Math.min(1, (t.state.melt || 0) + h.dt * (h.fire ? 0.5 : 0.25));
  };

  Sim.prototype.resolveHeat = function (dt) {
    const H2 = [];
    const dir = (p) => ({ x: Math.cos(p.angle), y: Math.sin(p.angle) });
    for (const p of this.parts) {
      if (!p.alive) continue;
      const d = p.def, s = p.state;
      if (d.candle && s.lit) H2.push({ x: p.x, y: p.y + 0.8, r: 0.8, fire: true, src: p });
      else if (d.torch && s.lit) H2.push({ x: p.x, y: p.y + (d.campfire ? 0.5 : 0.8), r: d.campfire ? 1.5 : 0.9, fire: true, src: p });
      else if (d.lighter && s.on) H2.push({ x: p.x, y: p.y + 0.7, r: 0.7, fire: true, src: p });
      else if (d.match && s.lit) H2.push({ x: p.x, y: p.y + 0.6, r: 0.6, fire: true, src: p });
      else if (d.blowtorch && s.on) {
        const u = dir(p);
        for (let k = 0.9; k <= 4.2; k += 0.55) H2.push({ x: p.x + u.x * k, y: p.y + u.y * k, r: 0.65, fire: true, src: p });
      } else if (d.bulb && s.on) H2.push({ x: p.x, y: p.y, r: 2.2, fire: false, src: p });
      else if (d.dryer && s.on) {
        const u = dir(p);
        for (let k = 0.8; k <= 5; k += 0.6) H2.push({ x: p.x + u.x * k, y: p.y + u.y * k, r: 0.9, fire: false, ign: true, src: p });
      }
    }
    this.heat = H2;
    for (const h of H2) {
      h.dt = dt;
      for (const t of this.parts) {
        if (!t.alive || t === h.src) continue;
        const d = Math.hypot(t.x - h.x, t.y - h.y);
        if (d > h.r + Math.min(t.w, t.h) * 0.4) continue;
        if (h.fire || h.ign) { if (t.def.rocket || t.def.bomb || t.def.flammable || t.def.meltable || (h.fire && (t.def.candle || t.def.poppable))) this.heatIgnite(t, h); }
        else if (t.def.meltable) this.heatIgnite(t, h);
      }
    }
    /* derretir y apagar */
    for (const t of this.parts.slice()) {
      if (t.def.meltable && t.state.melt >= 1) { this.spark(t.x, t.y, '#9dd4f0', 12, 1); Sound.tone(500, 0.2, 'sine', 0.05, 200); this.removePart(t); }
    }
  };

  /* ---------- máquinas de la lista ampliada ---------- */
  Sim.prototype.updateMore = function (dt) {
    for (const p of this.parts.slice()) {
      if (!p.alive) continue;
      const d = p.def, st = p.state;
      if (st.snip > 0) st.snip -= dt;
      if (st.press > 0) st.press -= dt;
      if (d.emit) {
        st.on = !!st.pressed;
        if (st.on && st.ammo > 0) {
          st.acc = (st.acc || 0) + dt * d.rate;
          while (st.acc >= 1 && st.ammo > 0) {
            st.acc -= 1;
            const sa = Math.sin(p.angle), ca = Math.cos(p.angle), lat = (Math.random() - 0.5) * 0.35;
            const ox = p.x + sa * (p.h / 2 + 0.15) + ca * lat, oy = p.y - ca * (p.h / 2 + 0.15) + sa * lat;
            const sp = d.emit === 'water' ? 2.5 : 1.2;
            if (!this.spawnGrain(d.emit, ox, oy, sa * sp + (Math.random() - 0.5) * 0.4, -ca * sp)) break;
            st.ammo--;
          }
        }
      }
      if (d.honk) {
        if (st.pressed && !st.wasPressed) this.honk(p);
        st.wasPressed = st.pressed;
      }
      if (d.match && st.lit) { st.lt += dt; if (st.lt > 6) st.lit = false; }
      if (d.meltable && st.melt > 0 && !st.hot) st.melt = Math.max(0, st.melt - dt * 0.02);

      if (d.glove) {
        let off = 0;
        if (st.punch > 0) {
          st.punch -= dt;
          const k = 0.55 - st.punch;
          off = k < 0.12 ? d.range * (k / 0.12) : d.range * Math.max(0, 1 - (k - 0.12) / 0.43);
        }
        const ax = Math.cos(p.angle), ay = Math.sin(p.angle), cur = p.body.getPosition();
        const tx = p.base.x + ax * off, ty = p.base.y + ay * off;
        const f = 1 / Math.max(dt, 1e-3);
        p.body.setLinearVelocity(Vec2(clamp((tx - cur.x) * f, -30, 30), clamp((ty - cur.y) * f, -30, 30)));
      }
      if (d.guillo) { if (st.on && !st.wasOn) this.snip(p); st.wasOn = st.on; }

      if (d.toaster && st.on && st.ammo > 0) {
        st.cool -= dt;
        if (st.cool <= 0) { this.fireUp(p); st.cool = 3.2; }
      } else if (d.toaster) st.cool = Math.max(0, st.cool - dt);

      if (d.blender && st.on) {
        for (const b of this.parts.slice()) {
          if (!b.alive || b === p || !isDyn(b) || b.def.npc) continue;
          if (Math.abs(b.x - p.x) < p.w / 2 + 0.2 && b.y > p.y && b.y < p.y + 1.6 && b.body.getMass() < 1.3) {
            this.spark(b.x, b.y, '#ff8a8a', 10, 1); Sound.tone(180, 0.15, 'sawtooth', 0.06, 90); this.removePart(b);
          }
        }
      }

      if (d.tesla && st.on) {
        st.arc = (st.arc || 0) - dt;
        if (st.arc <= 0) {
          st.arc = 0.18;
          let tg = null, bd = 4.8;
          for (const t of this.parts) {
            if (t === p || !t.alive) continue;
            if (!(t.def.candle || t.def.bomb || t.def.rocket || t.def.flammable || t.def.poppable)) continue;
            const dd = dist(p, t); if (dd < bd) { bd = dd; tg = t; }
          }
          if (tg) {
            this.beams.push({ a: { x: p.x, y: p.y + 0.7 }, b: { x: tg.x, y: tg.y }, color: '#9ad0ff' });
            this.heatIgnite(tg, { fire: true, dt: 0.3 });
            Sound.tone(900 + Math.random() * 600, 0.05, 'sawtooth', 0.05);
          }
        }
      }

      if (d.antigrav) {
        const c = Math.cos(p.angle), s = Math.sin(p.angle), g = this.world.getGravity().y;
        for (const b of this.parts) {
          if (!isDyn(b)) continue;
          const dx = b.x - p.x, dy = b.y - p.y;
          const lx = dx * c + dy * s, ly = -dx * s + dy * c;
          if (Math.abs(lx) < p.w / 2 && ly > 0 && ly < 7) {
            const m = b.body.getMass();
            b.body.applyForceToCenter(Vec2(-s * Math.abs(g) * m * 1.3, c * Math.abs(g) * m * 1.3), true);
            const v = b.body.getLinearVelocity(); b.body.setLinearVelocity(Vec2(v.x * 0.99, v.y * 0.985));
          }
        }
      }

      if (d.eater) {
        st.chomp = Math.max(0, (st.chomp || 0) - dt);
        const mx = p.x + Math.cos(p.angle) * (p.w / 2 + 0.3), my = p.y + Math.sin(p.angle) * (p.w / 2 + 0.3);
        for (const b of this.parts.slice()) {
          if (b === p || !b.alive || !isDyn(b)) continue;
          if (Math.hypot(b.x - mx, b.y - my) < 1.1) {
            st.chomp = 0.4; this.spark(mx, my, '#9be07a', 8, 1); Sound.tone(150, 0.15, 'square', 0.08, 70);
            this.removePart(b);
          }
        }
      }

      if (d.wheel) {
        st.on = this.parts.some(q => q.type === 'queso' && Math.abs(q.x - p.x) < 10 && Math.abs(q.y - p.y) < 6);
      }

      if (d.bat && st.fly) {
        st.lt += dt;
        const m = p.body.getMass();
        p.body.applyForceToCenter(Vec2(0, m * 9.8 * (this.gravityDown ? 1 : -1)), true);
        const vx = Math.cos(st.lt * 1.1 + p.uid) * 3.2;
        let vy = Math.sin(st.lt * 1.9 + p.uid) * 1.6;
        if (p.y < 4) vy += 2; if (p.y > H - 3) vy -= 2;
        p.body.setLinearVelocity(Vec2(vx, vy));
      }

      if (d.pulse) { st.life += dt; if (st.life > 4) { this.spark(p.x, p.y, '#7affd0', 5, 0.8); this.removePart(p); } }

      if (d.tubeBoost) {
        const c = Math.cos(p.angle), s = Math.sin(p.angle);
        for (const b of this.parts) {
          if (!isDyn(b)) continue;
          const dx = b.x - p.x, dy = b.y - p.y, lx = dx * c + dy * s, ly = -dx * s + dy * c;
          if (Math.abs(lx) < 1.6 && Math.abs(ly) < 0.6) {
            const v = b.body.getLinearVelocity();
            if (v.x * c + v.y * s < 12) { const m = b.body.getMass(); b.body.applyForceToCenter(Vec2(c * 45 * m, s * 45 * m), true); }
          }
        }
      }
    }
  };

  /* ---------- gatillo atado: se activa tirando de una soga hacia su lado ---------- */
  /**
   * Comprueba si una pieza con `tether` está siendo tirada por una soga atada
   * a otro cuerpo en movimiento, en la dirección de su lado activador (+X local).
   * @param {Object} p - Pieza con la bandera `tether`.
   * @returns {boolean} `true` si la soga tira hacia el lado activador.
   */
  Sim.prototype.tetherPulled = function (p) {
    const ang = p.body.getAngle(), ux = Math.cos(ang), uy = Math.sin(ang);
    for (const l of this.parts) {
      if (!l.alive || !l.def.link) continue;
      const L = l.link;
      if (L.kind !== 'rope' && L.kind !== 'bungee') continue;
      let end = null, other = null;
      if (L.a.part === p) { end = L.a; other = L.b; }
      else if (L.b.part === p) { end = L.b; other = L.a; }
      else continue;
      const q = other.part;
      if (!q || !q.alive || !q.body) continue; /* el otro extremo debe ser un cuerpo móvil */
      const qt = q.body.getType();
      if (qt !== 'dynamic' && qt !== 'kinematic') continue; /* atado a algo fijo: no hace nada */
      const ep = this.endPos(end), eo = this.endPos(other);
      const dx = eo.x - ep.x, dy = eo.y - ep.y, dd = Math.hypot(dx, dy);
      if (dd < 0.05) continue;
      const nx = dx / dd, ny = dy / dd;
      if (nx * ux + ny * uy < 0.3) continue; /* la soga debe salir por el lado activador */
      const rest = L.len || dd;
      if (dd < rest * 0.9) continue; /* la soga tiene que estar tensa */
      /* el otro extremo tiene que estar moviéndose (una cuerda tensa no deja
         que su extremo se aleje, así que se mide la velocidad del punto atado) */
      const v = q.body.getLinearVelocityFromWorldPoint(Vec2(eo.x, eo.y));
      if (Math.hypot(v.x, v.y) < 0.25) continue;
      return true;
    }
    return false;
  };

  /**
   * Actualiza los mecanismos activados por gatillo atado: el gatillo (fuente
   * momentánea), el enchufe con interruptor, el control remoto y el inversor
   * de gravedad.
   * @param {number} dt - Delta de tiempo en segundos.
   * @returns {void}
   */
  Sim.prototype.updateTether = function (dt) {
    for (const p of this.parts) {
      if (!p.alive || !p.def.tether) continue;
      const d = p.def, st = p.state;
      if (st.latch > 0) st.latch = Math.max(0, st.latch - dt);
      const pulled = this.tetherPulled(p);
      if (d.tetherSource) {
        if (pulled) {
          if (!st.on) Sound.toggle();
          st.latch = 0.3;
        }
        st.on = st.latch > 0;
      } else if (d.tetherToggle) {
        if (pulled && !st.pulled) { st.on = !st.on; Sound.toggle(); }
      } else if (d.tetherFlip) {
        if (pulled && !st.pulled) this.flipGravity(p);
      }
      st.pulled = pulled;
    }
  };

  /* ---------- portales: cadena cíclica sin bloqueo por tiempo ---------- */
  /**
   * Teletransporta cuerpos dinámicos que tocan un portal al siguiente portal
   * de la cadena. Un cuerpo que acaba de salir de un portal lo ignora hasta
   * salir de su radio, de modo que puede volver a entrar y encadenar vueltas.
   * @returns {void}
   */
  Sim.prototype.updatePortals = function () {
    const pts = this.parts.filter(q => q.def.portal && q.alive);
    if (!pts.length) return;
    pts.forEach((q, i) => { q.portalIdx = i; });
    for (const b of this.parts.slice()) {
      if (!b.alive || !isDyn(b) || b.def.portal || b.anchorBody) continue;
      let hit = null;
      for (const q of pts) if (dist(b, q) < q.def.r * 0.8) { hit = q; break; }
      if (!hit) { b.tpExit = null; continue; } /* fuera de todos: queda armado de nuevo */
      if (b.tpExit === hit) continue; /* todavía saliendo de este portal */
      const tg = pts.length > 1 ? pts[(pts.indexOf(hit) + 1) % pts.length] : null;
      if (tg) {
        b.body.setTransform(Vec2(tg.x, tg.y), b.body.getAngle());
        b.tpExit = tg;
        this.spark(hit.x, hit.y, '#8aa0ff', 8, 1); this.spark(tg.x, tg.y, '#8aa0ff', 8, 1);
        Sound.tone(700, 0.15, 'sine', 0.07, 1400);
      } else {
        this.spark(hit.x, hit.y, '#8aa0ff', 10, 1);
        this.removePart(b);
      }
    }
  };

  /* ===================== Sandbox: partículas, cuerdas, elástico ===================== */
  const MAX_GRAINS = 1400;

  Sim.prototype.spawnGrain = function (kind, x, y, vx, vy) {
    if (this.grains.length >= MAX_GRAINS) return null;
    const water = kind === 'water', r = water ? 0.08 : 0.075;
    const b = this.world.createBody({
      type: 'dynamic',
      position: Vec2(x, y),
      gravityScale: water ? 1 : 1.25,
      linearDamping: water ? 0.3 : 0.05,
      angularDamping: water ? 4 : 1.2
    });
    b.createFixture(pl.Circle(r), { density: water ? 1.0 : 1.7, friction: water ? 0.0 : 0.7, restitution: 0 });
    b.setUserData({ particle: true, kind: kind });
    b.setLinearVelocity(Vec2(vx || 0, vy || 0));
    const g = { b: b, kind: kind, r: r, c: (Math.random() * 3) | 0, x: x, y: y };
    this.grains.push(g);
    return g;
  };

  Sim.prototype.pushGrains = function (x, y, radius, power) {
    for (const g of this.grains) {
      const p = g.b.getPosition(), d = Math.hypot(p.x - x, p.y - y);
      if (d > radius || d < 0.01) continue;
      const k = (1 - d / radius) * power * 0.12;
      g.b.applyLinearImpulse(Vec2((p.x - x) / d * k, (p.y - y) / d * k), p, true);
    }
  };

  /**
   * Actualiza los granos de arena y gotas de agua: viscosidad, flotación,
   * apagado de llamas y decantación de la arena hacia abajo.
   * @param {number} dt - Delta de tiempo en segundos.
   * @returns {void}
   */
  Sim.prototype.updateGrains = function (dt) {
    const gs = this.grains;
    if (!gs.length) return;
    for (let i = gs.length - 1; i >= 0; i--) {
      const p = gs[i].b.getPosition();
      if (p.y < -3 || p.x < -2 || p.x > W + 2 || p.y > 25) { this.world.destroyBody(gs[i].b); gs.splice(i, 1); }
    }
    const C = 0.35, grid = new Map(), water = [];
    for (const g of gs) {
      if (g.kind !== 'water') continue;
      const p = g.b.getPosition(); g.x = p.x; g.y = p.y;
      water.push(g);
      const k = Math.floor(p.x / C) * 1000 + Math.floor(p.y / C);
      const cell = grid.get(k); if (cell) cell.push(g); else grid.set(k, [g]);
    }
    if (water.length) {
      /* viscosidad: el agua tiende a moverse en bloque */
      for (const g of water) {
        const ix = Math.floor(g.x / C), iy = Math.floor(g.y / C);
        let sx = 0, sy = 0, n = 0;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
          const cell = grid.get((ix + dx) * 1000 + iy + dy);
          if (!cell) continue;
          for (const o of cell) {
            if (o === g) continue;
            if ((o.x - g.x) * (o.x - g.x) + (o.y - g.y) * (o.y - g.y) < 0.22 * 0.22) { const v = o.b.getLinearVelocity(); sx += v.x; sy += v.y; n++; }
          }
        }
        const v = g.b.getLinearVelocity();
        let nx = v.x, ny = v.y;
        if (n) { nx += (sx / n - v.x) * 0.08; ny += (sy / n - v.y) * 0.08; }
        const sp = Math.hypot(nx, ny);
        if (sp > 22) { nx *= 22 / sp; ny *= 22 / sp; }
        if (n || sp > 22) g.b.setLinearVelocity(Vec2(nx, ny));
      }
      const countNear = (x, y, R) => {
        let n = 0;
        const rc = Math.ceil(R / C), ix = Math.floor(x / C), iy = Math.floor(y / C), R2 = R * R;
        for (let dx = -rc; dx <= rc; dx++) for (let dy = -rc; dy <= rc; dy++) {
          const cell = grid.get((ix + dx) * 1000 + iy + dy);
          if (!cell) continue;
          for (const o of cell) if ((o.x - x) * (o.x - x) + (o.y - y) * (o.y - y) < R2) n++;
        }
        return n;
      };
      /* flotación y arrastre */
      const grav = this.world.getGravity().y;
      for (const b of this.parts) {
        if (!b.alive || !isDyn(b) || b.def.composite) continue;
        const circle = b.def.shape === 'circle';
        const R = circle ? b.def.r : Math.max(b.w, b.h) * 0.5 * 0.85;
        const n = countNear(b.x, b.y, R + 0.08);
        if (!n) continue;
        const f = Math.min(1, n / Math.max(1, (R / 0.08) * (R / 0.08) * 0.75));
        const area = circle ? Math.PI * R * R : b.w * b.h;
        b.body.applyForceToCenter(Vec2(0, -grav * area * f * 0.75), true);
        const v = b.body.getLinearVelocity(), dmp = 1 - Math.min(0.08, f * 0.05);
        b.body.setLinearVelocity(Vec2(v.x * dmp, v.y * dmp));
        b.body.setAngularVelocity(b.body.getAngularVelocity() * (1 - f * 0.04));
      }
      /* el agua apaga llamas */
      for (const p of this.parts) {
        if (!p.alive) continue;
        const fire = ((p.def.candle || p.def.torch) && p.state.lit) || p.state.burn > 0 || (p.def.lighter && p.state.on);
        if (!fire) continue;
        if (countNear(p.x, p.y + 0.3, 0.9)) {
          if (p.def.candle || p.def.torch) p.state.lit = false;
          if (p.def.lighter) p.state.on = false;
          p.state.burn = 0;
          this.spark(p.x, p.y + 0.5, '#cfe6f5', 6, 0.7);
        }
      }
    }
    /* decantación de la arena: compacta hacia abajo y rompe puentes */
    for (const g of gs) {
      if (g.kind !== 'sand') continue;
      const b = g.b, v = b.getLinearVelocity();
      if (Math.hypot(v.x, v.y) > 4.5) continue;
      let support = false;
      for (let ce = b.getContactList(); ce; ce = ce.next) {
        if (ce.contact.isTouching()) { support = true; break; }
      }
      if (!support) continue;
      const m = b.getMass();
      b.applyForceToCenter(Vec2((Math.random() - 0.5) * m * 1.4, -m * 7), true);
      if (Math.abs(v.x) < 0.18) b.setLinearVelocity(Vec2(v.x + (Math.random() - 0.5) * 0.14, v.y));
    }
  };

  Sim.prototype.drawGrains = function (ctx) {
    const gs = this.grains;
    if (!gs || !gs.length) return;
    ctx.save();
    const cols = ['#d9b866', '#ecd08a', '#c4a050'];
    for (let ci = 0; ci < 3; ci++) {
      ctx.beginPath();
      let any = false;
      for (const g of gs) {
        if (g.kind !== 'sand' || g.c !== ci) continue;
        const p = g.b.getPosition(), rr = g.r * 0.75;
        ctx.moveTo(p.x + rr, p.y); ctx.arc(p.x, p.y, rr, 0, TAU); any = true;
      }
      if (any) { ctx.fillStyle = cols[ci]; ctx.fill(); }
    }
    const pass = (k, col) => {
      ctx.beginPath();
      for (const g of gs) {
        if (g.kind !== 'water') continue;
        const p = g.b.getPosition(), rr = g.r * k;
        ctx.moveTo(p.x + rr, p.y); ctx.arc(p.x, p.y, rr, 0, TAU);
      }
      ctx.fillStyle = col; ctx.fill();
    };
    pass(1.25, 'rgba(70,160,240,.45)');
    pass(0.95, 'rgba(36,120,222,.82)');
    ctx.restore();
  };

  /* ---------- cuerdas con cadena de segmentos ---------- */
  Sim.prototype.destroyLinkPhysics = function (l) {
    const L = l.link;
    if (!L) return;
    if (L.chain) { L.chain.forEach(b => { try { this.world.destroyBody(b); } catch (e) {} }); L.chain = null; }
    if (L.joint) { try { this.world.destroyJoint(L.joint); } catch (e) {} L.joint = null; }
    L.pulley = false;
  };

  Sim.prototype.invalidateLinks = function () {
    for (const l of this.parts) if (l.link) this.destroyLinkPhysics(l);
    this.linksReady = false;
  };

  Sim.prototype.buildRopeChain = function (l, bodyA, bodyB, pa, pb, len) {
    const L = l.link;
    const N = Math.max(3, Math.min(70, Math.round(len / 0.42)));
    const sl = len / N, ux = (pb.x - pa.x) / len, uy = (pb.y - pa.y) / len, ang = Math.atan2(uy, ux);
    const segs = [];
    for (let i = 0; i < N; i++) {
      const b = this.world.createBody({ type: 'dynamic', position: Vec2(pa.x + ux * sl * (i + 0.5), pa.y + uy * sl * (i + 0.5)), angle: ang, linearDamping: 0.15, angularDamping: 0.6 });
      b.createFixture(pl.Box(sl / 2, 0.05), { density: 0.35, friction: 0.3, restitution: 0, filterCategoryBits: 0x0002, filterMaskBits: 0x0004 });
      b.setUserData({ rope: true });
      segs.push(b);
    }
    L.chain = segs; L.sl = sl;
    this.world.createJoint(pl.RevoluteJoint({}, bodyA, segs[0], Vec2(pa.x, pa.y)));
    for (let i = 0; i < N - 1; i++) {
      this.world.createJoint(pl.RevoluteJoint({}, segs[i], segs[i + 1], Vec2(pa.x + ux * sl * (i + 1), pa.y + uy * sl * (i + 1))));
    }
    this.world.createJoint(pl.RevoluteJoint({}, segs[N - 1], bodyB, Vec2(pb.x, pb.y)));
    L.joint = this.world.createJoint(pl.RopeJoint({
      maxLength: len * 1.01, collideConnected: true,
      localAnchorA: bodyA.getLocalPoint(Vec2(pa.x, pa.y)), localAnchorB: bodyB.getLocalPoint(Vec2(pb.x, pb.y))
    }, bodyA, bodyB));
  };

  Sim.prototype.ensureLinkJoints = function () {
    const links = this.parts.filter(l => l.def.link);
    for (const l of links) {
      const L = l.link;
      if (L.kind === 'bungee' || L.kind === 'belt') {
        const e = this.linkEnds(l); L.len = Math.hypot(e.a.x - e.b.x, e.a.y - e.b.y);
        continue;
      }
      if (L.joint || L.chain) continue;
      const A = L.a.part, B = L.b.part;
      if ((A && A.def.pulley) || (B && B.def.pulley)) continue;
      const bodyA = A ? A.body : this.ground, bodyB = B ? B.body : this.ground;
      if (bodyA === bodyB) continue;
      if (bodyA.getType() === 'static' && bodyB.getType() === 'static') continue;
      const pa = this.endPos(L.a), pb = this.endPos(L.b);
      const len = Math.hypot(pa.x - pb.x, pa.y - pb.y);
      if (len < 0.2) continue;
      L.len = len;
      try { this.buildRopeChain(l, bodyA, bodyB, pa, pb, len); } catch (err) { console.warn('cuerda', err); this.destroyLinkPhysics(l); }
    }
    /* poleas: dos cuerdas atadas a la misma polea */
    this.parts.filter(q => q.def.pulley).forEach((pu) => {
      const ropes = links.filter(l => l.link.kind === 'rope' && !l.link.joint && !l.link.chain && (l.link.a.part === pu || l.link.b.part === pu));
      if (ropes.length < 2) return;
      const other = (l) => (l.link.a.part === pu ? l.link.b : l.link.a);
      ropes.sort((r1, r2) => this.endPos(other(r1)).x - this.endPos(other(r2)).x);
      const e1 = other(ropes[0]), e2 = other(ropes[1]);
      const b1 = e1.part ? e1.part.body : this.ground, b2 = e2.part ? e2.part.body : this.ground;
      if (b1 === b2) return;
      const p1 = this.endPos(e1), p2 = this.endPos(e2);
      try {
        const j = this.world.createJoint(pl.PulleyJoint({}, b1, b2, Vec2(pu.x - pu.def.r, pu.y), Vec2(pu.x + pu.def.r, pu.y), Vec2(p1.x, p1.y), Vec2(p2.x, p2.y), 1));
        ropes[0].link.joint = j; ropes[1].link.joint = j; ropes[0].link.pulley = ropes[1].link.pulley = true;
      } catch (err) { console.warn('polea', err); }
    });
  };

  Sim.prototype.linkPoly = function (l) {
    const e = this.linkEnds(l), L = l.link;
    if (L.chain && L.chain.length) {
      const pts = [e.a];
      for (const b of L.chain) { const p = b.getPosition(); pts.push({ x: p.x, y: p.y }); }
      pts.push(e.b);
      return pts;
    }
    return [e.a, e.b];
  };

  Sim.prototype.linkDist = function (l, x, y) {
    const pts = this.linkPoly(l);
    let m = 1e9;
    for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, segDist(x, y, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y));
    return m;
  };

  Sim.prototype.snip = function (c) {
    if (!c.alive) return;
    c.state.snip = 0.35;
    Sound.tone(1200, 0.06, 'square', 0.05, 600);
    for (const l of this.parts.slice()) {
      if (!l.alive || !l.def.link) continue;
      if (this.linkDist(l, c.x, c.y) < c.def.reach) this.cutLink(l);
    }
  };

  Sim.prototype.resolveLinks = function () {
    const links = this.parts.filter(l => l.def.link && l.alive);
    if (!links.length) return;
    for (const l of links) {
      if (!l.alive) continue;
      const pts = this.linkPoly(l);
      let cut = false;
      for (let i = 0; i < pts.length - 1 && !cut; i++) {
        for (const bm of this.beams) { if (segInter(bm.a, bm.b, pts[i], pts[i + 1])) { cut = true; break; } }
      }
      if (!cut) {
        for (const h of this.heat) {
          if (!h.fire) continue;
          if (this.linkDist(l, h.x, h.y) < h.r) { cut = true; break; }
        }
      }
      if (cut) this.cutLink(l);
    }
  };

  Sim.prototype.springBungees = function () {
    for (const l of this.parts) {
      if (!l.alive || !l.def.link || l.link.kind !== 'bungee') continue;
      const L = l.link, e = this.linkEnds(l);
      const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, dd = Math.hypot(dx, dy);
      L.cur = dd;
      if (dd < 1e-3 || dd <= L.len) continue;
      const nx = dx / dd, ny = dy / dd;
      const A = L.a.part && L.a.part.alive ? L.a.part.body : null, B = L.b.part && L.b.part.alive ? L.b.part.body : null;
      const ma = A && A.isDynamic() ? A.getMass() : 0, mb = B && B.isDynamic() ? B.getMass() : 0;
      if (!ma && !mb) continue;
      const meff = (ma && mb) ? ma * mb / (ma + mb) : (ma || mb);
      const k = meff * Math.pow(2 * Math.PI * 0.6, 2), c = 2 * 0.12 * Math.sqrt(k * meff);
      const va = A ? A.getLinearVelocityFromWorldPoint(Vec2(e.a.x, e.a.y)) : { x: 0, y: 0 };
      const vb = B ? B.getLinearVelocityFromWorldPoint(Vec2(e.b.x, e.b.y)) : { x: 0, y: 0 };
      const rel = (vb.x - va.x) * nx + (vb.y - va.y) * ny;
      const F = Math.min(meff * 260, Math.max(0, k * (dd - L.len) + c * rel));
      if (ma) A.applyForce(Vec2(nx * F, ny * F), Vec2(e.a.x, e.a.y), true);
      if (mb) B.applyForce(Vec2(-nx * F, -ny * F), Vec2(e.b.x, e.b.y), true);
    }
  };

  Sim.prototype.flashPress = function (c, q, ob) {
    if (!ob.isDynamic()) return;
    const wm = c.getWorldManifold(null), pt = wm && wm.points && wm.points[0];
    if (!pt) return;
    const lp = q.body.getLocalPoint(Vec2(pt.x, pt.y));
    if (lp.y > q.h / 2 - 0.25 && Math.abs(lp.x) < q.w / 2 + 0.3) {
      q.state.press = 0.25;
      if (!q.state.on) { q.state.on = true; Sound.toggle(); }
    }
  };

  Sim.prototype.drawLink = function (ctx, p, t) {
    const L = p.link, e = this.linkEnds(p);
    const a = e.a, b = e.b, d = Math.hypot(a.x - b.x, a.y - b.y);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (L.kind === 'belt') {
      const ok = L.a.part && L.b.part && L.a.part.alive && L.b.part.alive;
      const ra = ok ? (L.a.part.def.r || 0.8) : 0, rb = ok ? (L.b.part.def.r || 0.8) : 0;
      const nx = d ? -(b.y - a.y) / d : 0, ny = d ? (b.x - a.x) / d : 1;
      ctx.strokeStyle = '#2a2f38'; ctx.lineWidth = ok ? 0.13 : 0.06;
      [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(a.x + nx * ra * s, a.y + ny * ra * s); ctx.lineTo(b.x + nx * rb * s, b.y + ny * rb * s); ctx.stroke(); });
      if (ok) { ctx.beginPath(); ctx.arc(a.x, a.y, ra, 0, TAU); ctx.moveTo(b.x + rb, b.y); ctx.arc(b.x, b.y, rb, 0, TAU); ctx.lineWidth = 0.1; ctx.stroke(); }
    } else if (L.kind === 'bungee') {
      const len = L.len || d;
      if (d >= len * 0.995) {
        const n = Math.max(8, Math.round(d * 5));
        const nx = d ? -(b.y - a.y) / d : 0, ny = d ? (b.x - a.x) / d : 1;
        const amp = Math.max(0.03, 0.15 * Math.min(1.3, len / Math.max(d, 0.2)) * Math.min(1, 2.2 - d / len));
        ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = Math.max(0.05, 0.1 * Math.min(1, len / d)); ctx.beginPath();
        for (let i = 0; i <= n; i++) {
          const k = i / n, w = Math.sin(i * 2.2) * amp * (i === 0 || i === n ? 0 : 1);
          const x = a.x + (b.x - a.x) * k + nx * w, y = a.y + (b.y - a.y) * k + ny * w;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      } else {
        const slack = len - d, sag = Math.min(2.4, Math.sqrt(slack * (d + slack * 0.5)) * 0.5);
        ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 0.1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - sag * 2, b.x, b.y); ctx.stroke();
        ctx.strokeStyle = 'rgba(120,30,10,.4)'; ctx.lineWidth = 0.03; ctx.setLineDash([0.1, 0.1]); ctx.stroke(); ctx.setLineDash([]);
      }
    } else if (L.chain && L.chain.length) {
      const pts = this.linkPoly(p);
      const path = () => {
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      };
      ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 0.14; path(); ctx.stroke();
      ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 0.09; path(); ctx.stroke();
      ctx.strokeStyle = 'rgba(80,50,20,.5)'; ctx.lineWidth = 0.03; ctx.setLineDash([0.1, 0.13]); path(); ctx.stroke(); ctx.setLineDash([]);
    } else {
      const len = L.len || d, slack = Math.max(0, len - d);
      const sag = Math.min(2.2, Math.sqrt(slack * (d + slack * 0.5)) * 0.5);
      ctx.strokeStyle = '#7a5a30'; ctx.lineWidth = 0.14;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - sag * 2, b.x, b.y); ctx.stroke();
      ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 0.09; ctx.stroke();
      ctx.strokeStyle = 'rgba(80,50,20,.5)'; ctx.lineWidth = 0.03; ctx.setLineDash([0.1, 0.13]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#d7e2ee';
    [a, b].forEach(q => { ctx.beginPath(); ctx.arc(q.x, q.y, 0.08, 0, TAU); ctx.fill(); });
    ctx.restore();
  };

  /* ----------------------------- física ------------------------------ */
/**
 * Avanza un paso fijo de la simulación física.
 * @param {number} dt - Delta de tiempo en segundos.
 * @returns {void}
 */
  Sim.prototype.step = function (dt) {
    this.time += dt;
    this.contactCooldown = Math.max(0, this.contactCooldown - dt);
    this.beams = [];
    this.cords = [];
    this.parts.forEach(p => {
      p.state.hit = false;
      p.state.hot = false;
      p.state.glow = false;
    });
    if (!this.linksReady) { this.ensureLinkJoints(); this.linksReady = true; }
    this.updateSensors();
    this.updateTether(dt);
    this.resolveBeams(dt);
    this.resolvePower(dt);
    this.resolveFire(dt);
    this.resolveHeat(dt);
    this.resolveLinks(dt);
    this.updateMachines(dt);
    this.updateNewMachines(dt);
    this.updateMore(dt);
    this.updatePortals();
    this.springBungees();
    this.updateGrains(dt);
    this.updateNpcs(dt);
    this.updateGoals();
    this.world.step(dt, 8, 3);
    this.flushDead();
    this.parts.forEach(p => this.syncPart(p));
    this.parts.forEach(p => {
      if (p.body.getPosition().y < -4) this.removePart(p);
    });
    this.updateParticles(dt);
  };

  Sim.prototype.sources = function () {
    const list = [];
    for (const p of this.parts) {
      if (p.def.alwaysOn) list.push(p);
      else if (p.def.toggle && p.state.on && !p.def.flash) list.push(p);
      else if ((p.def.detector || p.def.solar) && p.state.hit) list.push(p);
      else if (p.def.source && p.def.press && p.state.pressed) list.push(p);
      else if (p.def.tetherSource && p.state.on) list.push(p);
      else if (p.def.timer && p.state.timerOn) list.push(p);
    }
    return list;
  };

  Sim.prototype.resolvePower = function () {
    const src = this.sources();
    const pairs = [];
    for (const s of src) if (s.def.outlet) s.state.used = false;
    for (const p of this.parts) {
      if (!p.def.sink) continue;
      p.state.on = false;
      for (const s of src) {
        const d = dist(p, s);
        if (d < POWER_RANGE) pairs.push({ p: p, s: s, d: d });
      }
    }
    pairs.sort((x, y) => x.d - y.d);
    for (const pr of pairs) {
      if (pr.p.state.on) continue;
      if (pr.s.def.outlet && pr.s.state.used) continue; /* un enchufe alimenta una sola cosa */
      pr.p.state.on = true;
      if (pr.s.def.outlet) pr.s.state.used = true;
      this.cords.push({ a: pr.s, b: pr.p, live: true });
    }
  };

  Sim.prototype.updateMachines = function (dt) {
    const poweredMotors = this.parts.filter(p => p.def.motor && p.state.on);
    for (const m of poweredMotors) m.state.spin += dt * 7;

    for (const p of this.parts) {
      if (p.def.gear) {
        let speed = 0, belt = null;
        for (const m of poweredMotors) {
          if (dist(m, p) < p.def.r + 1.9) { speed = 4.6 * (1.4 / p.def.r); belt = m; break; }
        }
        if (!speed) {
          for (const g of this.parts) {
            if (g === p || !g.def.gear || !g.state.spinVel) continue;
            if (dist(g, p) < g.def.r + p.def.r + 0.2) {
              speed = -g.state.spinVel * (g.def.r / p.def.r);
              p.beltTo = g;
              break;
            }
          }
        }
        if (!speed) {
          for (const bl of this.parts) {
            if (!bl.def.link || bl.link.kind !== 'belt') continue;
            const A = bl.link.a.part, B = bl.link.b.part;
            const o = A === p ? B : (B === p ? A : null);
            if (!o || !o.alive) continue;
            if (o.def.motor && o.state.on) { speed = 4.6 * (1.4 / p.def.r); break; }
            if (o.def.gear && o.state.spinVel) { speed = o.state.spinVel * (o.def.r / p.def.r); break; }
          }
        }
        p.state.spinVel += (speed - p.state.spinVel) * Math.min(1, dt * 6);
        if (Math.abs(p.state.spinVel) < 0.02) p.state.spinVel = 0;
        p.state.spin += p.state.spinVel * dt;
        p.driveBelt = belt;
        if (belt) this.cords.push({ a: belt, b: p, live: true });
        if (p.beltTo) this.cords.push({ a: p.beltTo, b: p, live: true });
      }
      if (p.def.wind) p.state.spin += dt * (p.state.on ? 14 : 0);
      if (p.type === 'linterna') p.state.spin = 0;
    }

    /* cintas, ventiladores y trampillas */
    for (const p of this.parts) {
      if (p.type === 'cinta' && p.state.on) {
        const dir = Vec2(Math.cos(p.angle), Math.sin(p.angle));
        for (const b of this.parts) {
          if (!isDyn(b)) continue;
          const dx = b.x - p.x, dy = b.y - p.y;
          const local = { x: dx * Math.cos(-p.angle) - dy * Math.sin(-p.angle), y: dx * Math.sin(-p.angle) + dy * Math.cos(-p.angle) };
          if (Math.abs(local.x) < p.w / 2 && local.y > -0.2 && local.y < 1.5) {
            const v = b.body.getLinearVelocity();
            const along = v.x * dir.x + v.y * dir.y;
            if (along < 4) {
              const m = b.body.getMass();
              b.body.applyForceToCenter(Vec2(dir.x * 9 * m, dir.y * 9 * m), true);
            }
          }
        }
      }
      if ((p.type === 'ventilador' || p.def.suck || p.def.dryer) && p.state.on) {
        const a = p.angle, sg = p.def.suck ? -0.85 : (p.def.dryer ? 0.6 : 1);
        for (const b of this.parts) {
          if (!isDyn(b)) continue;
          const dx = b.x - p.x, dy = b.y - p.y;
          const along = dx * Math.cos(a) + dy * Math.sin(a);
          const perp = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
          if (along > 0.4 && along < (p.def.dryer ? 6 : 9) && perp < 0.6 + along * 0.35) {
            const m = Math.max(0.2, b.body.getMass());
            b.body.applyForceToCenter(Vec2(Math.cos(a) * 16 * m * sg, Math.sin(a) * 16 * m * sg), true);
          }
        }
      }
      if (p.type === 'trampilla' && !p.state.open) {
        for (const b of this.parts) {
          if (!isDyn(b)) continue;
          if (Math.abs(b.x - p.x) < p.w / 2 && b.y > p.y && b.y < p.y + 1.6 && b.body.getMass() > 0.7) {
            p.state.timed += dt;
            if (p.state.timed > 0.45) {
              p.state.open = true;
              p.body.getFixtureList().setSensor(true);
              Sound.tone(180, 0.25, 'sawtooth', 0.06, 90);
              this.shake = Math.max(this.shake, 0.2);
            }
            break;
          }
        }
      }
    }
  };

  /* ----------------------------- luz --------------------------------- */
  Sim.prototype.raycast = function (ox, oy, dx, dy, maxDist, ignore) {
    let best = null;
    if (dy < -1e-6 && oy > FLOOR) {
      const t = (FLOOR - oy) / dy;
      if (t > 0 && t < maxDist) best = { dist: t, part: null, point: { x: ox + dx * t, y: FLOOR } };
    }
    for (const p of this.parts) {
      if (p === ignore || p.def.shape === 'sensor' || !p.alive) continue;
      const h = this.rayPart(p, ox, oy, dx, dy, best ? best.dist : maxDist);
      if (h && (!best || h.dist < best.dist)) best = h;
    }
    return best;
  };

  Sim.prototype.rayPart = function (p, ox, oy, dx, dy, maxDist) {
    if (p.def.link || p.def.portal || (p.def.composite && p.def.shape !== 'cross')) return null;
    const c = Math.cos(p.angle), s = Math.sin(p.angle);
    const lx = ox - p.x, ly = oy - p.y;
    const rx = lx * c + ly * s, ry = -lx * s + ly * c;
    const rdx = dx * c + dy * s, rdy = -dx * s + dy * c;

    if (p.def.shape === 'circle' || p.def.shape === 'gear' || p.def.shape === 'cross') {
      const b = rx * rdx + ry * rdy;
      const cc = rx * rx + ry * ry - p.def.r * p.def.r;
      const disc = b * b - cc;
      if (disc < 0) return null;
      let t = -b - Math.sqrt(disc);
      if (t < 0) t = -b + Math.sqrt(disc);
      if (t < 0 || t > maxDist) return null;
      const px = lx + dx * t, py = ly + dy * t;
      const nlen = Math.hypot(px, py) || 1;
      return { dist: t, part: p, point: { x: ox + dx * t, y: oy + dy * t }, normal: { x: px / nlen, y: py / nlen } };
    }

    const hw = p.w / 2, hh = p.h / 2;
    let tmin = -1e9, tmax = 1e9;
    const axes = [[rdx, rx, hw], [rdy, ry, hh]];
    if (p.def.shape === 'box') {
      for (const [d, o, h] of axes) {
        if (Math.abs(d) < 1e-9) { if (Math.abs(o) > h) return null; continue; }
        let t1 = (-h - o) / d, t2 = (h - o) / d;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
        if (tmin > tmax) return null;
      }
    } else {
      const verts = [[-hw, -hh], [hw, -hh], [hw, hh]];
      let bestT = 1e9;
      for (let i = 0; i < 3; i++) {
        const A = verts[i], B = verts[(i + 1) % 3];
        const ex = B[0] - A[0], ey = B[1] - A[1];
        const den = rdx * ey - rdy * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((A[0] - rx) * ey - (A[1] - ry) * ex) / den;
        const u = ((A[0] - rx) * rdy - (A[1] - ry) * rdx) / den;
        if (t > 0 && t < bestT && u >= -0.001 && u <= 1.001) bestT = t;
      }
      if (bestT > maxDist) return null;
      if (bestT > 1e9) return null;
      return { dist: bestT, part: p, point: { x: ox + dx * bestT, y: oy + dy * bestT }, normal: { x: -rdy, y: rdx } };
    }

    if (tmin < 0 || tmin > maxDist) return null;
    const px = rx + rdx * tmin, py = ry + rdy * tmin;
    let nx = 0, ny = 0;
    if (Math.abs(Math.abs(px) - hw) < Math.abs(Math.abs(py) - hh)) nx = Math.sign(px);
    else ny = Math.sign(py);
    return {
      dist: tmin, part: p,
      point: { x: ox + dx * tmin, y: oy + dy * tmin },
      normal: { x: nx * c - ny * s, y: nx * s + ny * c }
    };
  };

  Sim.prototype.resolveBeams = function (dt, fx) {
    fx = fx !== false;
    const lasers = this.parts.filter(p => p.def.laser && p.state.on);
    let budget = 800; /* tramos por cuadro: el rebote es prácticamente infinito */
    for (const l of lasers) {
      const a0 = l.angle;
      const stack = [{ origin: { x: l.x + Math.cos(a0) * 0.55, y: l.y + Math.sin(a0) * 0.55 }, dir: { x: Math.cos(a0), y: Math.sin(a0) }, source: l }];
      while (stack.length && budget > 0) {
        let ray = stack.pop();
        for (;;) {
          if (budget-- <= 0) break;
          const origin = ray.origin, dir = ray.dir;
          const hit = this.raycast(origin.x, origin.y, dir.x, dir.y, 60, ray.source);
          const end = hit ? hit.point : { x: origin.x + dir.x * 60, y: origin.y + dir.y * 60 };
          this.beams.push({ a: origin, b: end, color: l.colorHex || '#ff5a5a' });
          if (!hit || !hit.part) break;
          const p = hit.part;
          if (p.def.mirror || p.def.prism) {
            const c = Math.cos(p.angle), s = Math.sin(p.angle);
            const nx = -s, ny = c;
            const dot = dir.x * nx + dir.y * ny;
            const rd = { x: dir.x - 2 * dot * nx, y: dir.y - 2 * dot * ny };
            const refl = { origin: { x: hit.point.x + rd.x * 0.06, y: hit.point.y + rd.y * 0.06 }, dir: rd, source: p };
            if (p.def.prism) {
              stack.push(refl);
              ray = { origin: { x: hit.point.x + dir.x * 0.2, y: hit.point.y + dir.y * 0.2 }, dir: dir, source: p };
            } else ray = refl;
            continue;
          }
          if (p.def.detector || p.def.solar) p.state.hit = true;
          else if (fx) {
            if (p.def.candle) this.igniteCandle(p);
            else if (p.def.bomb) p.state.fuse = p.state.fuse > 0 ? p.state.fuse : 1.1;
            else if (p.def.lens) { p.state.hot = true; this.focusLens(p); }
            else if (p.def.poppable) this.popBalloon(p);
            else if (p.def.rocket) this.igniteRocket(p, 0.9);
            else if (p.def.bat) this.wakeBat(p);
            else if (p.def.flammable) p.state.burn = 0.01;
          }
          break;
        }
      }
    }

    /* linternas */
    if (fx) {
      for (const l of this.parts) {
        if (l.type !== 'linterna' || !l.state.on) continue;
        const a = l.angle;
        const origin = { x: l.x + Math.cos(a) * 0.65, y: l.y + Math.sin(a) * 0.65 };
        this.lightCone(origin, a, 0.3, 14, l);
      }
    }
  };

  Sim.prototype.lightCone = function (origin, angle, spread, range, sourcePart) {
    for (const t of this.parts) {
      if (t === sourcePart) continue;
      if (!(t.def.candle || t.def.lens || t.def.bomb || t.def.poppable || t.def.rocket || t.def.solar || t.def.bat)) continue;
      const dx = t.x - origin.x, dy = t.y - origin.y;
      const d = Math.hypot(dx, dy);
      if (d > range || d < 0.2) continue;
      const ang = Math.atan2(dy, dx) - angle;
      const diff = Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang)));
      if (diff > spread + Math.atan2(0.45, d)) continue;
      const hit = this.raycast(origin.x, origin.y, dx / d, dy / d, d - 0.35, sourcePart);
      if (hit && hit.part !== t) continue;
      if (t.def.candle) this.igniteCandle(t);
      else if (t.def.lens) { t.state.hot = true; this.focusLens(t); }
      else if (t.def.bomb) { if (!t.state.fuse) t.state.fuse = 1.6; }
      else if (t.def.rocket) this.igniteRocket(t, 1.0);
      else if (t.def.solar) t.state.hit = true;
      else if (t.def.bat) this.wakeBat(t);
      else if (t.def.poppable) this.popBalloon(t);
    }
  };

  Sim.prototype.focusLens = function (lens) {
    const a = lens.angle;
    const origin = { x: lens.x + Math.cos(a) * 0.4, y: lens.y + Math.sin(a) * 0.4 };
    for (const t of this.parts) {
      if (t === lens) continue;
      if (!(t.def.candle || t.def.bomb || t.def.flammable || t.def.poppable || t.def.rocket)) continue;
      const dx = t.x - origin.x, dy = t.y - origin.y;
      const d = Math.hypot(dx, dy);
      if (d > 6) continue;
      const ang = Math.atan2(dy, dx) - a;
      const diff = Math.abs(Math.atan2(Math.sin(ang), Math.cos(ang)));
      if (diff > 0.45 + Math.atan2(0.4, d)) continue;
      const hit = this.raycast(origin.x, origin.y, dx / d, dy / d, d - 0.3, lens);
      if (hit && hit.part !== t) continue;
      if (t.def.candle) this.igniteCandle(t);
      else if (t.def.bomb) { if (!t.state.fuse) t.state.fuse = 1.2; }
      else if (t.def.rocket) this.igniteRocket(t, 0.8);
      else if (t.def.flammable) t.state.burn = Math.max(t.state.burn, 0.01);
      else if (t.def.poppable) this.popBalloon(t);
    }
    this.beams.push({ a: origin, b: { x: origin.x + Math.cos(a) * 5, y: origin.y + Math.sin(a) * 5 }, color: '#ffd88a', focus: true });
  };

  Sim.prototype.igniteCandle = function (c) {
    if (c.state.lit) return;
    c.state.lit = true;
    Sound.tone(520, 0.18, 'sine', 0.06, 720);
    this.spark(c.x, c.y + 1, '#ffb547', 12);
  };

  Sim.prototype.resolveFire = function (dt) {
    for (const p of this.parts) {
      if ((p.def.candle || p.def.torch) && p.state.lit) {
        for (const b of this.parts) {
          if (b === p) continue;
          const d = dist(p, b);
          if (b.def.candle && d < 1.4) this.igniteCandle(b);
          if (b.def.rocket && d < 2.2) this.igniteRocket(b, 0.8);
          if (b.def.bomb && d < 2.2 && !b.state.fuse) b.state.fuse = 2.2;
          if (b.def.poppable && d < 2.0) this.popBalloon(b);
          if (b.def.flammable && d < 1.6) b.state.burn = Math.max(b.state.burn, 0.01);
        }
        if (Math.random() < dt * 8) this.spark(p.x, p.y + 0.9, '#ffb547', 1, 0.7);
      }
      if (p.def.flammable && p.state.burn > 0) {
        p.state.burn += dt;
        if (p.state.burn > 2.6) {
          this.spark(p.x, p.y, '#ff8a3c', 16);
          this.removePart(p);
          this.pushHistory();
        }
      }
      if (p.def.bomb && p.state.fuse > 0) {
        const prev = p.state.fuse;
        p.state.fuse -= dt;
        if (prev > 0 && p.state.fuse <= 0) this.explode(p, p.def.radius || 4.6, p.def.power || 17);
      }
      if (p.def.spike || p.def.sharp) {
        for (const b of this.parts) {
          if (!b.def.poppable) continue;
          if (p.def.sharp ? Math.hypot(b.x - p.x, b.y - p.y) < Math.max(p.w, p.h) / 2 + 1.25 : (Math.abs(b.x - p.x) < p.w / 2 + 0.4 && Math.abs(b.y - p.y) < 1)) this.popBalloon(b);
        }
      }
      if (p.def.buoyant && p.alive) {
        const m = p.body.getMass();
        const lift = p.def.lift || 1.28;
        if (p.y < H - 1.4) p.body.applyForceToCenter(Vec2(0, m * 9.8 * lift), true);
        const v = p.body.getLinearVelocity();
        const hm = p.def.hmax || 0.35;
        if (v.x > hm) p.body.setLinearVelocity(Vec2(hm, v.y));
        if (v.x < -hm) p.body.setLinearVelocity(Vec2(-hm, v.y));
      }
    }
  };

  Sim.prototype.popBalloon = function (b) {
    if (!b.alive || b.popping) return;
    b.popping = true;
    this.spark(b.x, b.y, '#ff7d8d', 18);
    Sound.pop();
    this.removePart(b);
    this.pushHistory();
    setTimeout(() => { if (b) b.popping = false; }, 50);
  };

  Sim.prototype.explode = function (src, radius, power) {
    this.pushGrains(src.x, src.y, radius, power);
    this.shake = 0.9;
    this.flash = 1;
    Sound.boom();
    this.spark(src.x, src.y, '#ffb547', 60, 3);
    this.spark(src.x, src.y, '#ff6b6b', 30, 2);
    for (const p of this.parts.slice()) {
      if (p === src) continue;
      const d = dist(p, src);
      if (d > radius) continue;
      const fall = 1 - d / radius;
      if (p.def.destructible) {
        this.spark(p.x, p.y, p.def.mat === 'brick' ? '#c96a4e' : '#b08a5c', 12);
        this.removePart(p);
        continue;
      }
      if (p.def.poppable) { this.popBalloon(p); continue; }
      if (p.def.bomb && !p.state.fuse) p.state.fuse = 0.28 + Math.random() * 0.15;
      if (isDyn(p)) {
        const dx = (p.x - src.x) / (d || 1), dy = (p.y - src.y) / (d || 1);
        const m = p.body.getMass();
        p.body.applyLinearImpulse(Vec2(dx * power * fall * m * 0.35, dy * power * fall * m * 0.35), p.body.getWorldCenter(), true);
      }
      if (p.def.npc) {
        const dx = (p.x - src.x) / (d || 1), dy = (p.y - src.y) / (d || 1);
        p.body.applyLinearImpulse(Vec2(dx * 6 * fall, dy * 6 * fall), p.body.getWorldCenter(), true);
      }
    }
    this.removePart(src);
    this.pushHistory();
  };

  /* ----------------------------- NPCs -------------------------------- */
  Sim.prototype.updateNpcs = function (dt) {
    const house = this.parts.find(p => p.def.house);
    const cheese = this.parts.find(p => p.def.cheese);
    for (const p of this.parts) {
      if (!p.def.npc || !p.alive) continue;
      if (p.state.stun > 0) { p.state.stun -= dt; p.npcMoving = false; continue; }
      if (p.state.scare > 0 && (p.type === 'gato' || p.type === 'raton')) {
        p.state.scare -= dt;
        p.dir = Math.sign(p.x - (p.scareX || 0)) || p.dir;
        const v0 = p.body.getLinearVelocity();
        p.body.setLinearVelocity(Vec2(p.dir * 3.6, v0.y));
        p.npcMoving = true;
        continue;
      }
      if (p.type === 'gato') {
        let target = null, bd = 8;
        for (const q of this.parts) {
          if (q.type !== 'raton' || !q.alive || Math.abs(q.y - p.y) > 2.5) continue;
          const dd = Math.abs(q.x - p.x);
          if (dd < bd) { bd = dd; target = q; }
        }
        let lure = null;
        if (!target) lure = this.parts.find(q => ((q.def.tv && q.state.on) || q.def.lure) && Math.abs(q.x - p.x) < 9 && Math.abs(q.y - p.y) < 3) || null;
        const v = p.body.getLinearVelocity();
        if (target) p.dir = Math.sign(target.x - p.x) || p.dir;
        else if (lure) p.dir = Math.sign(lure.x - p.x) || p.dir;
        else {
          const hit = this.raycast(p.x + p.dir * 0.8, p.y - 0.2, p.dir, 0, 0.9, p);
          if (hit && hit.part) p.dir *= -1;
        }
        p.body.setLinearVelocity(Vec2((lure && !target && Math.abs(lure.x - p.x) < 0.9) ? 0 : p.dir * (target ? 3.2 : 1.6), v.y));
        p.npcMoving = true;
        const prey = this.parts.find(q => q.type === 'raton' && q.alive && dist(p, q) < 0.95);
        if (prey) {
          this.spark(prey.x, prey.y, '#9aa6b4', 14);
          Sound.pop();
          this.removePart(prey);
          this.fail('¡El gato atrapó al ratón!');
        }
      } else if (p.type === 'mel') {
        const v = p.body.getLinearVelocity();
        p.body.setLinearVelocity(Vec2(p.dir * 2.3, v.y));
        p.npcMoving = true;
        const ax = p.x + p.dir * 0.75, ay = p.y - 0.25;
        const hit = this.raycast(ax, ay, p.dir, 0, 0.9, p);
        if (hit && hit.part) { p.dir *= -1; p.state.timed = 0; }
        if (this.level && this.level.failIfFalls && p.y < 3.1 && !this.melFalling) {
          this.melFalling = 1.1;
          this.fail('Mel se cayó al pozo. Reiniciando el intento…');
        }
        if (this.melFalling > 0) {
          this.melFalling -= dt;
          if (this.melFalling <= 0) { this.melFalling = 0; this.reset(); }
        }
        if (house) {
          const doorX = house.x - house.w * 0.18;
          if (Math.abs(p.x - doorX) < 0.9 && p.y > house.y - house.h / 2 && p.y < house.y + house.h / 2) {
            house.state.glow = true;
            this.win();
          }
        }
        if (v.y < -6) p.state.timed = 1;
      } else if (p.type === 'raton') {
        let target = cheese || this.parts.find(q => q.def.tv && q.state.on && Math.abs(q.x - p.x) < 10) || house;
        if (target) {
          const dx = target.x - p.x;
          const dir = Math.abs(dx) < 0.2 ? 0 : Math.sign(dx);
          p.dir = dir || p.dir;
          const v = p.body.getLinearVelocity();
          p.body.setLinearVelocity(Vec2(dir * 2.2, v.y));
        }
        if (cheese && Math.abs(p.x - cheese.x) < 0.8 && Math.abs(p.y - cheese.y) < 1.2) {
          cheese.state.glow = true;
          this.win();
        }
      } else if (p.type === 'mono') {
        /* el monito cae por gravedad y pedalea en cuanto toca el suelo */
        let grounded = false;
        for (let ce = p.body.getContactList(); ce; ce = ce.next) {
          if (!ce.contact.isTouching() || !ce.other) continue;
          if (ce.other.getType() !== 'dynamic') { grounded = true; break; }
        }
        const v = p.body.getLinearVelocity();
        if (grounded) {
          if (p.x < 1.6) p.dir = 1; else if (p.x > W - 1.6) p.dir = -1;
          const hit = this.raycast(p.x + p.dir * 1.15, p.y - 0.1, p.dir, 0, 0.75, p);
          if (hit && hit.part) p.dir *= -1;
          p.body.setLinearVelocity(Vec2(p.dir * 2.6, v.y));
          p.state.spin += dt * 9 * p.dir;
          p.npcMoving = true;
        } else {
          p.npcMoving = false;
        }
      }
    }
  };

  /* ----------------------------- metas ------------------------------- */
  Sim.prototype.updateGoals = function () {
    if (this.finished) return;
    if (!this.level || !this.level.goal || this.level.goal.kind === 'none') return;
    if (this.checkGoal()) { this.win(); return; }
    for (const g of this.parts) {
      if (!g.def.bucket) continue;
      for (const b of this.parts) {
        if (!(b.def.ball || (g.def.anyObj && isDyn(b) && !b.def.npc))) continue;
        if (Math.abs(b.x - g.x) < g.w / 2 - 0.1 && b.y > g.y - g.h / 2 && b.y < g.y + g.h / 2 + 0.85) {
          this.win();
          return;
        }
      }
    }
  };

  Sim.prototype.checkGoal = function () {
    const goal = this.level && this.level.goal;
    if (!goal || goal.kind === 'none') return false;
    if (goal.kind === 'lit') {
      return this.parts.some(p => p.def.candle && p.state.lit);
    }
    return false;
  };

  Sim.prototype.win = function () {
    if (this.finished) return;
    if (this.level && this.level.goal && this.level.goal.kind === 'none') return;
    if (this.level && this.level.id === 'free') return;
    this.finished = true;
    this.running = false;
    this.shake = 0.3;
    Sound.win();
    for (let i = 0; i < 5; i++) this.spark(16 + (Math.random() - 0.5) * 8, 8 + Math.random() * 6, ['#ffb547', '#5fd3a8', '#6ba8ff'][i % 3], 20, 2);
    if (this.onWin) this.onWin(this.level);
    this.emit();
  };

  Sim.prototype.fail = function (msg) {
    if (this.finished) return;
    this.message = msg;
    Sound.fail();
    if (this.onLose) this.onLose(msg);
    this.emit();
  };

  /* --------------------------- partículas ---------------------------- */
  Sim.prototype.spark = function (x, y, color, n, power) {
    power = power || 1;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, sp = (0.5 + Math.random() * 2.2) * power;
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + 0.6,
        life: 0.4 + Math.random() * 0.7, max: 1, color, size: 0.06 + Math.random() * 0.14
      });
    }
    if (this.particles.length > 500) this.particles.splice(0, this.particles.length - 500);
  };

  Sim.prototype.updateParticles = function (dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.vy -= 4 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= 0.98;
    }
    this.particles = this.particles.filter(p => p.life > 0);
  };

  /* ------------------------------ loop ------------------------------- */
  Sim.prototype.loop = function () {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    /* el temblor y el destello se apagan siempre, también fuera de la simulación */
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 2.4);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 3);
    if (this.running) {
      this.acc += dt;
      let steps = 0;
      while (this.acc >= FIXED_DT && steps < 4) {
        this.step(FIXED_DT);
        this.acc -= FIXED_DT;
        steps++;
        if (this.finished || !this.running) break;
      }
      if (steps === 4) this.acc = 0;
    } else {
      this.time += dt * 0.6;
      this.beams = [];
      this.cords = [];
      this.updateParticles(dt);
      this.updateIdle(dt);
    }
    this.render();
    requestAnimationFrame(() => this.loop());
  };

  Sim.prototype.updateIdle = function (dt) {
    this.parts.forEach(p => { this.syncPart(p); });
    /* vista previa de cables y láseres mientras se edita */
    this.beams = [];
    this.cords = [];
    this.parts.forEach(p => { p.state.hit = false; p.state.hot = false; p.state.pressed = false; p.state.timerOn = false; if (p.def.wheel) p.state.on = false; });
    this.resolvePower();
    this.resolveBeams(0, false);
  };

  /* ------------------------------ render ----------------------------- */
  Sim.prototype.render = function () {
    const ctx = this.ctx, dpr = this.dpr;
    const v = this.view;
    const shakeX = this.shake ? (Math.random() - 0.5) * this.shake * 0.5 : 0;
    const shakeY = this.shake ? (Math.random() - 0.5) * this.shake * 0.5 : 0;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, v.w, v.h);
    const bg = ctx.createLinearGradient(0, 0, 0, v.h);
    bg.addColorStop(0, '#0c131d');
    bg.addColorStop(0.55, '#111b28');
    bg.addColorStop(1, '#0a1017');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, v.w, v.h);
    const bloom = ctx.createRadialGradient(v.w * 0.5, v.h * 0.08, 0, v.w * 0.5, v.h * 0.08, v.w * 0.72);
    bloom.addColorStop(0, 'rgba(107,168,255,.08)');
    bloom.addColorStop(1, 'rgba(107,168,255,0)');
    ctx.fillStyle = bloom;
    ctx.fillRect(0, 0, v.w, v.h);

    const s = v.s;
    const ox = v.ox + shakeX * s, oy = v.oy + shakeY * s;
    const base = [dpr * s, 0, 0, -dpr * s, dpr * ox, dpr * (oy + H * s)];

    ctx.setTransform(base[0], base[1], base[2], base[3], base[4], base[5]);

    /* rejilla */
    ctx.lineWidth = 0.02;
    for (let x = 1; x < W; x++) {
      ctx.strokeStyle = x % 5 === 0 ? 'rgba(130,165,200,.16)' : 'rgba(120,150,180,.06)';
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 1; y < H; y++) {
      ctx.strokeStyle = y % 5 === 0 ? 'rgba(130,165,200,.16)' : 'rgba(120,150,180,.06)';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(150,185,220,.18)';
    for (let x = 5; x < W; x += 5) for (let y = 5; y < H; y += 5) { ctx.beginPath(); ctx.arc(x, y, 0.045, 0, TAU); ctx.fill(); }

    /* suelo */
    const gg = ctx.createLinearGradient(0, FLOOR, 0, -2);
    gg.addColorStop(0, '#2c3a4a');
    gg.addColorStop(1, '#151d27');
    ctx.fillStyle = gg;
    ctx.fillRect(0, FLOOR, W, -3);
    ctx.strokeStyle = 'rgba(255,181,71,.45)';
    ctx.lineWidth = 0.06;
    ctx.beginPath(); ctx.moveTo(0, FLOOR); ctx.lineTo(W, FLOOR); ctx.stroke();
    ctx.strokeStyle = 'rgba(140,170,200,.14)';
    ctx.lineWidth = 0.03;
    for (let x = 0.6; x < W; x += 1.2) {
      ctx.beginPath(); ctx.moveTo(x, FLOOR); ctx.lineTo(x - 0.6, FLOOR - 0.7); ctx.stroke();
    }
    for (let x = 0.8; x < W; x += 2.4) {
      ctx.beginPath(); ctx.arc(x, FLOOR - 0.32, 0.07, 0, TAU); ctx.fillStyle = 'rgba(12,18,26,.6)'; ctx.fill();
    }

    /* pozo: zanja de peligro a nivel del suelo */
    if (this.level && this.level.pit) {
      const x1 = this.level.pit.x1, x2 = this.level.pit.x2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x1, 0, x2 - x1, FLOOR);
      ctx.clip();
      ctx.fillStyle = '#1b0c0c';
      ctx.fillRect(x1, 0, x2 - x1, FLOOR);
      ctx.strokeStyle = 'rgba(255,90,70,.35)';
      ctx.lineWidth = 0.16;
      for (let x = x1 - FLOOR; x < x2 + FLOOR; x += 0.7) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + FLOOR, FLOOR); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,107,107,.55)';
      ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.moveTo(x1, FLOOR); ctx.lineTo(x2, FLOOR); ctx.stroke();
    }

    /* marcos laterales */
    ctx.fillStyle = 'rgba(60,74,90,.35)';
    ctx.fillRect(-0.6, 0, 0.6, H);
    ctx.fillRect(W, 0, 0.6, H);
    ctx.fillStyle = 'rgba(60,74,90,.2)';
    ctx.fillRect(0, H, W, 0.3);

    /* zonas de meta */
    for (const p of this.parts) {
      if (p.def.shape !== 'sensor') continue;
      ctx.save();
      ctx.setLineDash([0.25, 0.18]);
      ctx.lineWidth = 0.05;
      ctx.strokeStyle = p.def.bucket ? 'rgba(255,181,71,.5)' : p.def.house ? 'rgba(255,181,71,.25)' : 'rgba(95,211,168,.45)';
      ctx.strokeRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
      ctx.restore();
    }

    /* haces tenues entre portales consecutivos */
    const portals = this.parts.filter(q => q.alive && q.def.portal);
    if (portals.length > 1) {
      ctx.save();
      ctx.lineWidth = 0.06;
      ctx.setLineDash([0.35, 0.3]);
      ctx.lineDashOffset = -this.time * 1.5;
      for (let i = 0; i < portals.length; i++) {
        const a = portals[i], b = portals[(i + 1) % portals.length];
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, 'rgba(138,160,255,.38)');
        grad.addColorStop(1, 'rgba(138,160,255,.08)');
        ctx.strokeStyle = grad;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      ctx.restore();
    }

    /* sombras de contacto sobre el suelo */
    for (const p of this.parts) {
      if (!p.alive || p.def.link || p.def.shape === 'sensor') continue;
      const bottom = p.y - (p.def.r || (p.h || 1) / 2);
      if (bottom < FLOOR - 0.15 || bottom > FLOOR + 1.4) continue;
      const k = 1 - Math.min(1, Math.max(0, (bottom - FLOOR) / 1.4));
      const rw = Math.max(0.55, (p.def.r || (p.w || 1) / 2) * 1.05);
      ctx.save();
      ctx.translate(p.x, FLOOR - 0.02);
      ctx.scale(1, 0.22);
      const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, rw);
      sg.addColorStop(0, 'rgba(0,0,0,' + (0.34 * k).toFixed(3) + ')');
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(0, 0, rw, 0, TAU); ctx.fill();
      ctx.restore();
    }

    /* piezas */
    const order = { casa: 0, queso: 0, meta: 0 };
    const sorted = this.parts.slice().sort((a, b) => (order[a.type] || 2) - (order[b.type] || 2));
    for (const p of sorted) this.drawOne(p);
    this.drawGrains(ctx);

    /* cables de alimentación */
    for (const c of this.cords) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,181,71,.55)';
      ctx.lineWidth = 0.05;
      ctx.setLineDash([0.25, 0.22]);
      ctx.lineDashOffset = -this.time * 0.8;
      ctx.beginPath();
      ctx.moveTo(c.a.x, c.a.y);
      const mx = (c.a.x + c.b.x) / 2, my = Math.min(c.a.y, c.b.y) - 1.2;
      ctx.quadraticCurveTo(mx, my, c.b.x, c.b.y);
      ctx.stroke();
      ctx.restore();
    }

    /* haces */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of this.beams) {
      const grad = ctx.createLinearGradient(b.a.x, b.a.y, b.b.x, b.b.y);
      grad.addColorStop(0, b.color);
      grad.addColorStop(1, b.color + '55');
      ctx.strokeStyle = grad;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 0.32;
      ctx.beginPath(); ctx.moveTo(b.a.x, b.a.y); ctx.lineTo(b.b.x, b.b.y); ctx.stroke();
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 0.09;
      ctx.beginPath(); ctx.moveTo(b.a.x, b.a.y); ctx.lineTo(b.b.x, b.b.y); ctx.stroke();
    }

    /* luz de linternas */
    for (const p of this.parts) {
      if (p.type !== 'linterna' || !p.state.on) continue;
      const a = p.angle;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(a);
      const g = ctx.createLinearGradient(0.4, 0, 15, 0);
      g.addColorStop(0, 'rgba(255,235,160,.33)');
      g.addColorStop(1, 'rgba(255,235,160,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0.4, 0);
      ctx.lineTo(15, Math.tan(0.3) * 15);
      ctx.lineTo(15, -Math.tan(0.3) * 15);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    /* partículas */
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    /* resaltados (en pantalla, sin distorsión) */
    this.drawOverlay(ctx, base, s);

    /* viñeta */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const vg = ctx.createRadialGradient(v.w / 2, v.h / 2, v.h * 0.35, v.w / 2, v.h / 2, v.h * 0.95);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, v.w, v.h);

    if (this.flash > 0) {
      ctx.fillStyle = 'rgba(255,220,150,' + (this.flash * 0.35) + ')';
      ctx.fillRect(0, 0, v.w, v.h);
    }
  };

  Sim.prototype.drawOne = function (p) {
    const ctx = this.ctx;
    if (!p.alive) return;
    if (p.def.link) { this.drawLink(ctx, p, this.time); return; }
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.def.shape !== 'sensor' && p.type !== 'mel' && p.type !== 'raton' && p.type !== 'casa' && p.type !== 'gato') {
      ctx.rotate(p.angle);
    }
    MI.drawPart(ctx, p, this.time);
    /* fuego sobre madera ardiendo */
    if (p.state.burn > 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const fx = -p.w / 2 + (i + 0.5) * (p.w / 3);
        ctx.save(); ctx.translate(fx, p.h / 2);
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = 'rgba(255,150,60,.7)';
        ctx.beginPath(); ctx.ellipse(0, 0.15 + Math.sin(this.time * 9 + i) * 0.06, 0.2, 0.4, 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  };

  Sim.prototype.drawOverlay = function (ctx, base, s) {
    const dpr = this.dpr;
    ctx.setTransform(base[0], base[1], base[2], base[3], base[4], base[5]);
    /* selección */
    const p = this.selected;
    if (p && p.alive) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,181,71,.9)';
      ctx.lineWidth = 0.07;
      ctx.setLineDash([0.3, 0.2]);
      ctx.lineDashOffset = this.running ? 0 : -this.time * 1.2;
      if (p.def.shape === 'sensor') ctx.strokeRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h);
      else {
        if (p.def.link) {
          const le = this.linkEnds(p);
          ctx.beginPath(); ctx.moveTo(le.a.x, le.a.y); ctx.lineTo(le.b.x, le.b.y); ctx.stroke();
          [le.a, le.b].forEach(q => { ctx.beginPath(); ctx.arc(q.x, q.y, 0.22, 0, TAU); ctx.stroke(); });
        } else {
          const r = partRadius(p);
          ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
        }
      }
      ctx.restore();
      if (!this.running && !this.pending && canRotate(p)) this.drawRotHandle(ctx, p);
    }
    /* fantasma de colocación */
    if (this.pending && !this.running && MI.PARTS[this.pending].link) this.drawLinkGhost(ctx);
    if (this.pending && this.mouse.inside && !this.running && !MI.PARTS[this.pending].link) {
      const def = MI.PARTS[this.pending];
      const ang = this.pendingAngle || 0;
      const fake = {
        type: this.pending, def, angle: ang, w: def.w || (def.r ? def.r * 2 : 1), h: def.h || (def.r ? def.r * 2 : 1),
        x: this.mouse.x, state: { on: false, spin: 0, lit: false }
      };
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.translate(this.mouse.x, this.mouse.y);
      ctx.rotate(ang);
      if (def.shape === 'sensor') {
        ctx.strokeStyle = 'rgba(255,181,71,.8)'; ctx.setLineDash([0.3, 0.2]); ctx.lineWidth = 0.07;
        ctx.strokeRect(-fake.w / 2, -fake.h / 2, fake.w, fake.h);
      } else MI.drawPart(ctx, fake, this.time);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 0.04; ctx.setLineDash([0.2, 0.25]);
      ctx.beginPath(); ctx.arc(this.mouse.x, this.mouse.y, 0.5, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    /* etiquetas de metas */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const v = this.view;
    const sx = (x) => v.ox + x * v.s;
    const sy = (y) => v.oy + (H - y) * v.s;
    ctx.font = '600 10px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    if (this.selected && this.selected.alive && !this.running && !this.pending && canRotate(this.selected)) {
      const sp = this.selected, hp = this.handlePos(sp);
      ctx.fillStyle = '#ffb547';
      ctx.fillText(Math.round(normAngle(sp.angle) * 180 / Math.PI) % 360 + '°', sx(hp.x), sy(hp.y) - 0.45 * v.s);
    }
    if (this.pending && this.mouse.inside && !this.running && canRotate(MI.PARTS[this.pending])) {
      ctx.fillStyle = '#ffb547';
      ctx.fillText(Math.round(normAngle(this.pendingAngle || 0) * 180 / Math.PI) % 360 + '°', sx(this.mouse.x), sy(this.mouse.y) + 0.95 * v.s);
    }
    for (const q of this.parts) {
      if (q.def.bucket) {
        ctx.fillStyle = 'rgba(255,181,71,.9)';
        ctx.fillText('META', sx(q.x), sy(q.y + q.h / 2 + 0.9));
      }
      if (q.def.candle && this.level && this.level.goal && this.level.goal.kind === 'lit') {
        ctx.fillStyle = 'rgba(255,181,71,.9)';
        ctx.fillText('ENCENDER', sx(q.x), sy(q.y + 1.6));
      }
      if (q.def.house) {
        ctx.fillStyle = 'rgba(255,181,71,.85)';
        ctx.fillText('CASA', sx(q.x), sy(q.y + q.h / 2 + 0.8));
      }
    }
    if (this.level && this.level.pit) {
      ctx.fillStyle = 'rgba(255,107,107,.75)';
      ctx.fillText('POZO', sx((this.level.pit.x1 + this.level.pit.x2) / 2), sy(1.15));
    }
  };

  Sim.prototype.drawRotHandle = function (ctx, p) {
    const hp = this.handlePos(p), R = partRadius(p), c = Math.cos(p.angle), s = Math.sin(p.angle);
    const drag = !!this.rotDrag;
    ctx.save();
    ctx.setLineDash([]);
    if (drag) {
      ctx.fillStyle = 'rgba(255,181,71,.1)';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, hp.R, 0, p.angle); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,181,71,.4)'; ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.arc(p.x, p.y, hp.R, 0, TAU); ctx.stroke();
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12, len = i % 3 === 0 ? 0.32 : 0.16;
        ctx.beginPath();
        ctx.moveTo(p.x + Math.cos(a) * (hp.R - len), p.y + Math.sin(a) * (hp.R - len));
        ctx.lineTo(p.x + Math.cos(a) * hp.R, p.y + Math.sin(a) * hp.R); ctx.stroke();
      }
    }
    ctx.strokeStyle = 'rgba(255,181,71,.6)'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(p.x + c * R, p.y + s * R); ctx.lineTo(hp.x, hp.y); ctx.stroke();
    ctx.beginPath(); ctx.arc(hp.x, hp.y, 0.34, 0, TAU);
    ctx.fillStyle = drag ? '#ffb547' : '#18212d'; ctx.fill();
    ctx.strokeStyle = '#ffb547'; ctx.lineWidth = 0.07; ctx.stroke();
    ctx.strokeStyle = drag ? '#1a1205' : '#ffb547'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.arc(hp.x, hp.y, 0.15, 0.4, TAU - 1.0); ctx.stroke();
    ctx.restore();
  };

  Sim.prototype.emit = function () {
    if (this.onChange) this.onChange(this);
  };

  MI.Sim = Sim;
  MI.canRotate = canRotate;
  MI.Sound = Sound;
  MI.WORLD = { W, H, FLOOR };

export { Sim, Sound, canRotate, dist, clamp, isDyn, deepCopy, normAngle, partRadius, segDist, segInter, W, H, FLOOR, FIXED_DT, POWER_RANGE };
