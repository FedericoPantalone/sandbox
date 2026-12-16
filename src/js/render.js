/**
 * @file render.js
 * @desc Dibujo vectorial de todas las piezas
 * @project Sandbox — taller de inventos
 * @author Federico Pantalone
 * @license MIT
 */

import { MI } from "./namespace.js";
import { TAU, CATS, COL, DEFS } from "./definitions.js";
  /* ------------------------------------------------------------------ */
  /* utilidades de dibujo                                                */
  /* ------------------------------------------------------------------ */
  function rr(ctx, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    const x = -w / 2, y = -h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function hash(n) {
    const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function plate(ctx, w, h, c1, c2) {
    const g = ctx.createLinearGradient(0, h / 2, 0, -h / 2);
    g.addColorStop(0, c1);
    g.addColorStop(0.45, c2);
    g.addColorStop(1, c1);
    rr(ctx, w, h, Math.min(0.12, h * 0.25));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 0.05;
    ctx.strokeStyle = 'rgba(10,16,24,.55)';
    ctx.stroke();
  }

  function bolts(ctx, w, h, n) {
    ctx.fillStyle = 'rgba(12,18,26,.55)';
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 0.22 + (w - 0.44) * (i / Math.max(1, n - 1));
      ctx.beginPath(); ctx.arc(x, h / 2 - 0.16, 0.055, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x, -h / 2 + 0.16, 0.055, 0, TAU); ctx.fill();
    }
  }

  /* --------------------------- materiales --------------------------- */
  function wallBrick(ctx, w, h) {
    plate(ctx, w, h, '#8d3f2c', COL.brick);
    ctx.save();
    rr(ctx, w, h, 0.06); ctx.clip();
    const rows = Math.max(2, Math.round(h / 0.3));
    const bh = h / rows;
    ctx.strokeStyle = 'rgba(28,14,10,.55)';
    ctx.lineWidth = 0.035;
    for (let r = 0; r < rows; r++) {
      const y = -h / 2 + r * bh;
      ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y); ctx.stroke();
      const off = r % 2 ? bh * 1.1 : 0;
      for (let x = -w / 2 + off; x < w / 2; x += bh * 2.2) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + bh); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function wallWood(ctx, w, h) {
    plate(ctx, w, h, '#7c5228', COL.wood);
    ctx.save();
    rr(ctx, w, h, 0.06); ctx.clip();
    ctx.strokeStyle = 'rgba(52,32,14,.5)';
    ctx.lineWidth = 0.03;
    const rows = Math.max(2, Math.round(h / 0.24));
    for (let r = 1; r < rows; r++) {
      const y = -h / 2 + r * (h / rows);
      ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.lineTo(w / 2, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,220,170,.12)';
    for (let i = 0; i < 6; i++) {
      const y = -h / 2 + h * hash(i + w);
      ctx.beginPath(); ctx.moveTo(-w / 2, y); ctx.bezierCurveTo(-w / 4, y + 0.06, w / 4, y - 0.06, w / 2, y); ctx.stroke();
    }
    ctx.restore();
  }

  function wallConcrete(ctx, w, h) {
    plate(ctx, w, h, '#616b78', COL.concrete);
    ctx.save();
    rr(ctx, w, h, 0.06); ctx.clip();
    for (let i = 0; i < 40; i++) {
      const x = -w / 2 + w * hash(i * 3.1 + 1);
      const y = -h / 2 + h * hash(i * 7.7 + 2);
      ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(20,28,38,.16)';
      ctx.beginPath(); ctx.arc(x, y, 0.035 + hash(i) * 0.05, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(20,28,38,.3)';
    ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.stroke();
    ctx.restore();
  }

  function wallSteel(ctx, w, h) {
    plate(ctx, w, h, '#5b6a7d', '#93a3b6');
    bolts(ctx, w, h, Math.max(2, Math.round(w / 0.8)));
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.lineWidth = 0.035;
    ctx.beginPath(); ctx.moveTo(-w / 2 + 0.15, h / 2 - 0.14); ctx.lineTo(w / 2 - 0.15, h / 2 - 0.14); ctx.stroke();
  }

  function drawMaterial(ctx, w, h, mat) {
    if (mat === 'brick') return wallBrick(ctx, w, h);
    if (mat === 'wood' || mat === 'plank') return wallWood(ctx, w, h);
    if (mat === 'concrete') return wallConcrete(ctx, w, h);
    if (mat === 'steel' || mat === 'motor') return wallSteel(ctx, w, h);
    if (mat === 'ice') {
      plate(ctx, w, h, '#7fb9d6', '#cdeeff');
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.moveTo(-w * 0.3, h * 0.15); ctx.lineTo(-w * 0.15, -h * 0.2);
      ctx.moveTo(w * 0.1, h * 0.2); ctx.lineTo(w * 0.28, -h * 0.18); ctx.stroke();
      return;
    }
    if (mat === 'rubber') {
      plate(ctx, w, h, '#8c2a3a', '#d9566c');
      ctx.strokeStyle = 'rgba(40,8,16,.45)'; ctx.lineWidth = 0.05;
      for (let x = -w / 2 + 0.3; x < w / 2; x += 0.4) { ctx.beginPath(); ctx.moveTo(x, -h / 2 + 0.1); ctx.lineTo(x, h / 2 - 0.1); ctx.stroke(); }
      return;
    }
    if (mat === 'domino') {
      plate(ctx, w, h, '#c9c4b3', '#f4f1e8');
      ctx.fillStyle = '#1b1f27'; ctx.fillRect(-w / 2 + 0.05, -0.03, w - 0.1, 0.06);
      [[0, 0.5], [0, 0.72], [0, -0.5], [0, -0.72]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.07, 0, TAU); ctx.fill(); });
      return;
    }
    if (mat === 'crate') {
      plate(ctx, w, h, '#7f5429', '#b07a3f');
      ctx.strokeStyle = 'rgba(48,28,10,.55)'; ctx.lineWidth = 0.07;
      ctx.beginPath(); ctx.moveTo(-w / 2 + 0.12, -h / 2 + 0.12); ctx.lineTo(w / 2 - 0.12, h / 2 - 0.12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-w / 2 + 0.12, h / 2 - 0.12); ctx.lineTo(w / 2 - 0.12, -h / 2 + 0.12); ctx.stroke();
      ctx.lineWidth = 0.1; ctx.strokeStyle = 'rgba(60,38,16,.7)';
      rr(ctx, w, h, 0.08); ctx.stroke();
      return;
    }
    plate(ctx, w, h, '#5b6a7d', '#93a3b6');
  }

  /* ----------------------------- bolas ------------------------------ */
  function drawBall(ctx, p) {
    const d = p.def, r = d.r;
    const g = ctx.createRadialGradient(-r * 0.35, r * 0.35, r * 0.08, 0, 0, r * 1.05);
    g.addColorStop(0, d.hi); g.addColorStop(1, d.color);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = r * 0.1; ctx.strokeStyle = 'rgba(8,12,18,.5)'; ctx.stroke();

    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    if (p.type === 'boliche') {
      ctx.fillStyle = 'rgba(6,10,16,.85)';
      [[-0.3, 0.45], [0.05, 0.55], [-0.12, 0.22]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x * r, y * r, r * 0.13, 0, TAU); ctx.fill();
      });
    } else if (p.type === 'basket') {
      ctx.strokeStyle = 'rgba(40,18,6,.8)'; ctx.lineWidth = r * 0.07;
      ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-r * 0.55, 0, r * 0.5, r, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(r * 0.55, 0, r * 0.5, r, 0, 0, TAU); ctx.stroke();
    } else if (p.type === 'tenis') {
      ctx.strokeStyle = 'rgba(250,255,235,.9)'; ctx.lineWidth = r * 0.14;
      ctx.beginPath(); ctx.arc(-r * 1.1, 0, r * 1.1, -1.1, 1.1); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 1.1, 0, r * 1.1, Math.PI - 1.1, Math.PI + 1.1); ctx.stroke();
    } else if (p.type === 'superbola') {
      ctx.fillStyle = 'rgba(255,245,120,.85)';
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r * 0.3, 0.5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,90,140,.75)';
      ctx.beginPath(); ctx.ellipse(0, 0, r * 1.2, r * 0.16, 0.5, 0, TAU); ctx.fill();
    } else if (p.type === 'pinball') {
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = r * 0.12;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.stroke();
    } else if (p.type === 'beisbol') {
      ctx.strokeStyle = 'rgba(200,40,40,.9)'; ctx.lineWidth = r * 0.09;
      ctx.beginPath(); ctx.arc(-r * 1.15, 0, r * 0.9, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(r * 1.15, 0, r * 0.9, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    } else if (p.type === 'billar') {
      ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#111'; ctx.lineWidth = r * 0.07;
      ctx.beginPath(); ctx.arc(0, r * 0.13, r * 0.12, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -r * 0.13, r * 0.12, 0, TAU); ctx.stroke();
    } else if (p.type === 'canion') {
      ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = r * 0.08;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, TAU); ctx.stroke();
    } else if (p.type === 'pingpong') {
      ctx.strokeStyle = 'rgba(240,140,40,.55)'; ctx.lineWidth = r * 0.12;
      ctx.beginPath(); ctx.arc(0, 0, r * 0.55, 0, TAU); ctx.stroke();
    } else if (p.type === 'futbol') {
      ctx.fillStyle = '#20252d';
      const pent = (cx, cy, k) => { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - Math.PI / 2; const x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.fill(); };
      pent(0, 0, r * 0.3);
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; pent(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.28); }
    } else if (p.type === 'canica') {
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = r * 0.18;
      ctx.beginPath(); ctx.arc(-r * 0.2, 0, r * 0.55, 0.5, 3.6); ctx.stroke();
    } else if (p.type === 'playa') {
      const cols = ['#ff5a5a', '#ffd35a', '#5aa8ff', '#f4f4f4', '#5fd3a8', '#ff9a3c'];
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.arc(0, 0, r * 1.2, i * TAU / 6, (i + 1) * TAU / 6); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, TAU); ctx.fill();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(-r * 0.34, r * 0.42, r * 0.28, r * 0.14, -0.7, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.38)';
    ctx.fill();
  }

  /* ----------------------------- rampa ------------------------------ */
  function drawRamp(ctx, p) {
    const w = p.w, h = p.h;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.closePath();
    const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    g.addColorStop(0, '#7c5228'); g.addColorStop(1, '#b5824a');
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 0.06; ctx.strokeStyle = 'rgba(10,16,24,.55)'; ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.strokeStyle = 'rgba(50,30,12,.35)'; ctx.lineWidth = 0.05;
    for (let i = -6; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(i * 0.5, -h / 2); ctx.lineTo(i * 0.5 + h, h / 2 + 0.2); ctx.stroke();
    }
    ctx.restore();
  }

  /* --------------------------- estructuras -------------------------- */
  function drawBalancin(ctx, p) {
    const w = p.w;
    ctx.fillStyle = '#3b4a5c';
    ctx.beginPath();
    ctx.moveTo(-0.55, -p.h / 2); ctx.lineTo(0.55, -p.h / 2); ctx.lineTo(0, -p.h / 2 - 0.75);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.lineWidth = 0.05; ctx.stroke();
    drawMaterial(ctx, w, p.h, 'plank');
    ctx.fillStyle = 'rgba(20,28,38,.8)';
    [-w / 2 + 0.4, w / 2 - 0.4].forEach(x => { ctx.beginPath(); ctx.arc(x, 0, 0.09, 0, TAU); ctx.fill(); });
    ctx.beginPath(); ctx.arc(0, 0, 0.16, 0, TAU); ctx.fill();
  }

  function drawSpring(ctx, p) {
    plate(ctx, p.w, p.h, '#2f7d63', '#59c79c');
    ctx.strokeStyle = 'rgba(12,26,22,.65)';
    ctx.lineWidth = 0.05;
    for (let i = 0; i < 3; i++) {
      const x = -p.w / 2 + 0.35 + i * 0.35;
      ctx.beginPath(); ctx.moveTo(x, -p.h / 2); ctx.lineTo(x, -p.h / 2 - 0.35); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.35)';
    ctx.lineWidth = 0.06;
    ctx.beginPath(); ctx.moveTo(-p.w / 2 + 0.2, p.h / 2 - 0.08); ctx.lineTo(p.w / 2 - 0.2, p.h / 2 - 0.08); ctx.stroke();
  }

  function drawBelt(ctx, p, t, on) {
    drawMaterial(ctx, p.w, p.h, 'steel');
    ctx.save();
    rr(ctx, p.w, p.h, 0.06); ctx.clip();
    const speed = on ? 1 : 0;
    const off = (t * 2 * speed) % 0.5;
    ctx.strokeStyle = on ? 'rgba(255,181,71,.75)' : 'rgba(180,200,220,.25)';
    ctx.lineWidth = 0.06;
    for (let x = -p.w / 2 - 0.5; x < p.w / 2 + 0.5; x += 0.5) {
      ctx.beginPath(); ctx.moveTo(x + off, p.h / 2 - 0.05); ctx.lineTo(x + off + 0.22, p.h / 2 - 0.05); ctx.stroke();
    }
    ctx.restore();
    if (on) {
      ctx.fillStyle = 'rgba(255,181,71,.9)';
      ctx.beginPath();
      const ax = ((t * 2.4) % (p.w - 0.5)) - p.w / 2 + 0.25;
      ctx.moveTo(ax, p.h / 2 + 0.05); ctx.lineTo(ax - 0.18, p.h / 2 + 0.35); ctx.lineTo(ax + 0.18, p.h / 2 + 0.35);
      ctx.closePath(); ctx.fill();
    }
  }

  function drawHatch(ctx, p, open) {
    ctx.save();
    if (open) { ctx.translate(-p.w / 2, 0); ctx.rotate(-0.85); ctx.translate(p.w / 2, 0); }
    plate(ctx, p.w, p.h, '#5a4526', '#9a7742');
    ctx.strokeStyle = 'rgba(30,20,8,.55)'; ctx.lineWidth = 0.04;
    for (let x = -p.w / 2 + 0.15; x < p.w / 2; x += 0.2) {
      ctx.beginPath(); ctx.moveTo(x, -p.h / 2); ctx.lineTo(x, p.h / 2); ctx.stroke();
    }
    ctx.fillStyle = '#d7b16a';
    ctx.beginPath(); ctx.arc(0, 0, 0.09, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* --------------------------- mecanismos --------------------------- */
  function drawGear(ctx, p, spin) {
    const r = p.def.r, teeth = p.type === 'engranajeP' ? 12 : 18;
    ctx.save();
    ctx.rotate(spin);
    ctx.fillStyle = '#6e7f93';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8b9bb0';
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * TAU;
      ctx.save(); ctx.rotate(a); ctx.fillRect(r - 0.02, -0.11, 0.22, 0.22); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU);
    ctx.fillStyle = '#33404f'; ctx.fill();
    ctx.strokeStyle = 'rgba(210,225,240,.25)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.strokeStyle = '#7d8da1'; ctx.lineWidth = r * 0.12;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.2, 0, TAU);
    ctx.fillStyle = '#ffb547'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.08, 0, TAU); ctx.fillStyle = '#1a2430'; ctx.fill();
    ctx.restore();
  }

  function drawMotor(ctx, p, spin, powered) {
    drawMaterial(ctx, p.w, p.h, 'motor');
    ctx.fillStyle = '#33404f';
    ctx.beginPath(); ctx.arc(0, 0, 0.42, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(spin);
    ctx.strokeStyle = powered ? '#ffb547' : '#7b8a9c';
    ctx.lineWidth = 0.11;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 0.34, Math.sin(a) * 0.34); ctx.stroke();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, 0.1, 0, TAU); ctx.fillStyle = '#d9e3ee'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.w / 2 - 0.22, p.h / 2 - 0.2, 0.075, 0, TAU);
    ctx.fillStyle = powered ? '#5fd3a8' : '#485564'; ctx.fill();
  }

  function drawOutlet(ctx, p, on) {
    plate(ctx, p.w, p.h, '#cfd7e1', '#f0f4f9');
    ctx.fillStyle = '#2b3543';
    ctx.beginPath(); ctx.arc(-0.16, 0.08, 0.075, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0.16, 0.08, 0.075, 0, TAU); ctx.fill();
    ctx.fillRect(-0.12, -0.28, 0.24, 0.16);
    ctx.beginPath(); ctx.arc(0, -0.02, 0.04, 0, TAU);
    ctx.fillStyle = on ? '#5fd3a8' : '#8794a4'; ctx.fill();
  }

  function drawSwitch(ctx, p, on) {
    plate(ctx, p.w, p.h, '#cfd7e1', '#eef3f9');
    ctx.fillStyle = '#39485a';
    rr(ctx, 0.42, 0.58, 0.08);
    ctx.save(); ctx.translate(0, 0);
    ctx.fillStyle = '#2b3543';
    ctx.beginPath();
    ctx.moveTo(-0.1, on ? 0.2 : -0.2); ctx.lineTo(0.1, on ? 0.24 : -0.16); ctx.lineTo(0.1, on ? 0.05 : -0.35); ctx.lineTo(-0.1, on ? 0.01 : -0.29);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(-p.w / 2 + 0.18, p.h / 2 - 0.18, 0.065, 0, TAU);
    ctx.fillStyle = on ? '#5fd3a8' : '#8a97a6'; ctx.fill();
  }

  function drawLaser(ctx, p, on, color) {
    drawMaterial(ctx, p.w, p.h, 'motor');
    ctx.save();
    ctx.translate(p.w / 2 - 0.06, 0);
    ctx.fillStyle = '#2a3442';
    ctx.fillRect(-0.24, -0.18, 0.3, 0.36);
    ctx.beginPath(); ctx.arc(0, 0, 0.15, 0, TAU);
    ctx.fillStyle = on ? color : '#5b6a7c';
    ctx.fill();
    ctx.restore();
  }

  function drawMirror(ctx, p) {
    ctx.fillStyle = '#36434f';
    rr(ctx, p.w + 0.1, p.h + 0.22, 0.08); ctx.fill();
    const g = ctx.createLinearGradient(-p.w / 2, 0, p.w / 2, 0);
    g.addColorStop(0, '#9fd8ff'); g.addColorStop(0.45, '#f3fbff'); g.addColorStop(1, '#7fb6dd');
    ctx.fillStyle = g;
    ctx.fillRect(-p.w / 2 + 0.05, -p.h / 2 + 0.05, p.w - 0.1, p.h - 0.1);
  }

  function drawDetector(ctx, p, active) {
    plate(ctx, p.w, p.h, '#3d4b5c', '#617286');
    ctx.beginPath(); ctx.arc(0, 0.06, 0.3, 0, TAU);
    ctx.fillStyle = '#1d2733'; ctx.fill();
    ctx.strokeStyle = 'rgba(190,210,230,.35)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0.06, 0.19, 0, TAU);
    ctx.fillStyle = active ? '#5fd3a8' : '#563b3b';
    ctx.fill();
    if (active) {
      ctx.beginPath(); ctx.arc(0, 0.06, 0.34, 0, TAU);
      ctx.strokeStyle = 'rgba(95,211,168,.55)'; ctx.lineWidth = 0.05; ctx.stroke();
    }
    ctx.fillStyle = '#2a3442';
    ctx.fillRect(-0.24, -0.42, 0.48, 0.14);
  }

  /* ----------------------------- aire ------------------------------- */
  function drawBalloon(ctx, p, t, c1, c2) {
    const sway = Math.sin(t * 1.6 + p.x) * 0.12;
    ctx.save();
    ctx.rotate(sway * 0.4);
    const g = ctx.createRadialGradient(-0.28, 0.35, 0.1, 0, 0.15, 1.05);
    g.addColorStop(0, c1 || '#ff9d9d'); g.addColorStop(1, c2 || '#d9425a');
    ctx.beginPath(); ctx.ellipse(0, 0.15, 0.78, 0.95, 0, 0, TAU);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(90,20,32,.5)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.12, -0.76); ctx.lineTo(0, -0.98); ctx.lineTo(0.12, -0.76); ctx.closePath();
    ctx.fillStyle = '#b8334a'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -0.96);
    ctx.bezierCurveTo(0.25, -1.5, -0.25, -1.9, 0.06, -2.4);
    ctx.strokeStyle = 'rgba(220,230,240,.55)'; ctx.lineWidth = 0.035; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-0.26, 0.5, 0.16, 0.28, -0.3, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    ctx.restore();
  }

  function drawFan(ctx, p, spin, on) {
    plate(ctx, p.w, p.h, '#3b4a5c', '#697b90');
    ctx.beginPath(); ctx.arc(0, 0, p.w * 0.36, 0, TAU);
    ctx.fillStyle = '#1c2531'; ctx.fill();
    ctx.save(); ctx.rotate(spin);
    ctx.fillStyle = on ? '#ffb547' : '#8798ab';
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * TAU / 4);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(0.28, 0.16, 0.12, 0.42); ctx.quadraticCurveTo(-0.02, 0.2, 0, 0); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, 0.09, 0, TAU); ctx.fillStyle = '#d7e2ee'; ctx.fill();
    ctx.strokeStyle = 'rgba(200,220,240,.4)'; ctx.lineWidth = 0.035;
    for (let r = 0.18; r < p.w * 0.36; r += 0.12) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); }
  }

  function drawSpike(ctx, p) {
    ctx.fillStyle = '#9aa8b8';
    ctx.strokeStyle = '#2a3442'; ctx.lineWidth = 0.04;
    for (let i = 0; i < 5; i++) {
      const x = -p.w / 2 + 0.18 + i * (p.w - 0.36) / 4;
      ctx.beginPath(); ctx.moveTo(x - 0.14, -p.h / 2); ctx.lineTo(x, p.h / 2); ctx.lineTo(x + 0.14, -p.h / 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#4a5868';
    ctx.fillRect(-p.w / 2, -p.h / 2 - 0.08, p.w, 0.16);
  }

  /* -------------------------- luz y fuego --------------------------- */
  function flame(ctx, t, scale) {
    const s = scale || 1;
    const wob = Math.sin(t * 14) * 0.06;
    const g = ctx.createRadialGradient(0, 0.24 * s, 0.02, 0, 0.22 * s, 0.42 * s);
    g.addColorStop(0, 'rgba(255,250,210,.95)');
    g.addColorStop(0.4, 'rgba(255,190,80,.9)');
    g.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.save();
    ctx.translate(wob, 0);
    ctx.beginPath();
    ctx.moveTo(0, -0.05 * s);
    ctx.bezierCurveTo(0.26 * s, 0.12 * s, 0.18 * s, 0.55 * s, 0, 0.62 * s);
    ctx.bezierCurveTo(-0.18 * s, 0.55 * s, -0.26 * s, 0.12 * s, 0, -0.05 * s);
    ctx.fillStyle = g; ctx.fill();
    ctx.restore();
  }

  function drawCandle(ctx, p, t, lit) {
    const h = p.h;
    ctx.fillStyle = '#e7e2d2';
    rr(ctx, 0.5, h, 0.08); ctx.fill();
    ctx.strokeStyle = 'rgba(60,60,60,.35)'; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.fillRect(-0.1, -h / 2 + 0.08, 0.12, h - 0.16);
    ctx.beginPath(); ctx.moveTo(-0.32, h / 2); ctx.quadraticCurveTo(0, h / 2 + 0.16, 0.32, h / 2);
    ctx.lineTo(0.32, h / 2 - 0.08); ctx.quadraticCurveTo(0, h / 2 + 0.06, -0.32, h / 2 - 0.08); ctx.closePath();
    ctx.fillStyle = 'rgba(250,240,210,.75)'; ctx.fill();
    ctx.strokeStyle = '#3a2e22'; ctx.lineWidth = 0.045;
    ctx.beginPath(); ctx.moveTo(0, h / 2 + 0.02); ctx.lineTo(0.03, h / 2 + 0.2); ctx.stroke();
    if (lit) {
      ctx.save(); ctx.translate(0, h / 2 + 0.2);
      const g = ctx.createRadialGradient(0, 0.2, 0.05, 0, 0.2, 2.6);
      g.addColorStop(0, 'rgba(255,190,90,.35)'); g.addColorStop(1, 'rgba(255,150,60,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0.2, 2.6, 0, TAU); ctx.fill();
      flame(ctx, t, 0.85);
      ctx.restore();
    }
  }

  function drawFlashlight(ctx, p, on) {
    plate(ctx, p.w, p.h, '#3f4d3f', '#6d8060');
    ctx.beginPath(); ctx.arc(p.w / 2 - 0.16, 0, 0.24, -1.57, 1.57);
    ctx.fillStyle = on ? '#ffe9a8' : '#8a9478'; ctx.fill();
    ctx.strokeStyle = 'rgba(20,28,20,.6)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.fillRect(-p.w / 2 + 0.12, -p.h / 2 + 0.1, 0.3, 0.1);
    ctx.beginPath(); ctx.arc(-p.w / 2 + 0.24, -0.1, 0.06, 0, TAU);
    ctx.fillStyle = on ? '#5fd3a8' : '#54604a'; ctx.fill();
  }

  function drawLens(ctx, p, t, hot) {
    ctx.strokeStyle = '#c9d6e4'; ctx.lineWidth = 0.11;
    ctx.beginPath(); ctx.arc(-0.12, 0.12, 0.4, 0, TAU); ctx.stroke();
    const g = ctx.createRadialGradient(-0.24, 0.24, 0.02, -0.12, 0.12, 0.38);
    g.addColorStop(0, 'rgba(230,250,255,.85)'); g.addColorStop(1, 'rgba(140,200,235,.25)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(-0.12, 0.12, 0.36, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 0.13;
    ctx.beginPath(); ctx.moveTo(0.16, -0.16); ctx.lineTo(0.46, -0.46); ctx.stroke();
    if (hot) {
      ctx.beginPath(); ctx.arc(-0.12, 0.12, 0.5 + Math.sin(t * 9) * 0.06, 0, TAU);
      ctx.strokeStyle = 'rgba(255,220,120,.7)'; ctx.lineWidth = 0.05; ctx.stroke();
    }
  }

  function drawDynamite(ctx, p, t, fuse) {
    const lit = fuse > 0;
    for (let i = 0; i < 3; i++) {
      const x = -0.36 + i * 0.36;
      const g = ctx.createLinearGradient(x - 0.15, 0, x + 0.15, 0);
      g.addColorStop(0, '#8e2b2b'); g.addColorStop(0.5, '#e05555'); g.addColorStop(1, '#7d2424');
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(x, -0.03);
      rr(ctx, 0.3, 0.95, 0.06);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(30,20,20,.5)';
    ctx.fillRect(-0.55, 0.18, 1.1, 0.12);
    ctx.fillRect(-0.55, -0.42, 1.1, 0.12);
    ctx.strokeStyle = '#d9c9a0'; ctx.lineWidth = 0.045;
    ctx.beginPath();
    ctx.moveTo(0.2, 0.46);
    ctx.bezierCurveTo(0.45, 0.8, 0.1, 0.95, 0.32, 1.2);
    ctx.stroke();
    if (lit) {
      ctx.save(); ctx.translate(0.32, 1.2 + Math.sin(t * 20) * 0.03);
      ctx.fillStyle = 'rgba(255,220,110,.95)';
      ctx.beginPath(); ctx.arc(0, 0, 0.1 + Math.random() * 0.04, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,50,.5)';
      ctx.beginPath(); ctx.arc(0, 0, 0.24, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  /* ---------------------------- seres ------------------------------- */
  function drawMel(ctx, p, t) {
    const walk = p.npcMoving ? Math.sin(t * 12) : 0;
    const dir = p.dir >= 0 ? 1 : -1;
    ctx.save();
    ctx.scale(dir, 1);
    ctx.fillStyle = '#2f3540';
    ctx.beginPath(); ctx.ellipse(-0.08, -0.58 + walk * 0.04, 0.2, 0.09, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.3, -0.58 - walk * 0.04, 0.22, 0.09, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, 0.6, 0, -0.65);
    g.addColorStop(0, '#d8c257'); g.addColorStop(1, '#a08a33');
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.4, 0.62, 0.05, 0, TAU);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(30,26,10,.55)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#e6d98d';
    ctx.beginPath(); ctx.ellipse(0.14, -0.14, 0.2, 0.26, -0.2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0.3, 0.16, 0.09, 0, TAU); ctx.fillStyle = '#1a1a14'; ctx.fill();
    ctx.beginPath(); ctx.arc(0.33, 0.19, 0.03, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.beginPath(); ctx.arc(0.33, 0.44, 0.06, 0, TAU); ctx.fillStyle = '#c98f7a'; ctx.fill();
    ctx.restore();
  }

  function drawHouse(ctx, p, glow) {
    const w = p.w, h = p.h;
    const bodyH = h * 0.62;
    ctx.fillStyle = '#6f5138';
    ctx.fillRect(-w / 2, -h / 2, w, bodyH);
    ctx.strokeStyle = 'rgba(20,14,8,.6)'; ctx.lineWidth = 0.06;
    ctx.strokeRect(-w / 2, -h / 2, w, bodyH);
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 0.3, -h / 2 + bodyH);
    ctx.lineTo(0, h / 2);
    ctx.lineTo(w / 2 + 0.3, -h / 2 + bodyH);
    ctx.closePath();
    ctx.fillStyle = '#b0553f'; ctx.fill(); ctx.strokeStyle = 'rgba(20,14,8,.55)'; ctx.stroke();
    ctx.save(); ctx.translate(w * 0.22, -h * 0.05);
    const g = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 0.9);
    g.addColorStop(0, glow ? 'rgba(255,214,130,.9)' : 'rgba(150,180,200,.4)');
    g.addColorStop(1, 'rgba(120,140,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 0.9, 0, TAU); ctx.fill();
    ctx.fillStyle = glow ? '#ffd88a' : '#9db4c4';
    ctx.fillRect(-0.3, -0.3, 0.6, 0.6);
    ctx.restore();
    const doorW = 0.95, doorH = 1.55;
    ctx.fillStyle = glow ? '#2b1c10' : '#1a140c';
    rr(ctx, doorW, doorH, 0.1);
    ctx.save(); ctx.translate(-w * 0.18, -h / 2 + doorH / 2); ctx.fill(); ctx.restore();
    if (glow) {
      ctx.save(); ctx.translate(-w * 0.18, -h / 2 + doorH / 2);
      const g = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 0.9);
      g.addColorStop(0, 'rgba(255,205,120,.35)'); g.addColorStop(1, 'rgba(255,205,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 0.9, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  function drawMouse(ctx, p, t) {
    ctx.save();
    ctx.scale(p.dir >= 0 ? 1 : -1, 1);
    ctx.fillStyle = 'rgba(200,210,220,.55)';
    ctx.beginPath();
    ctx.moveTo(-0.35, 0);
    ctx.bezierCurveTo(-0.9, 0.1, -0.95, -0.5, -1.15, -0.55);
    ctx.strokeStyle = 'rgba(200,210,220,.6)'; ctx.lineWidth = 0.06; ctx.stroke();
    ctx.fillStyle = '#9aa6b4';
    ctx.beginPath(); ctx.ellipse(0, 0, 0.35, 0.28, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.3, 0.05, 0.2, 0.18, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0.16, 0.27, 0.14, 0, TAU); ctx.fillStyle = '#b8c3cf'; ctx.fill();
    ctx.beginPath(); ctx.arc(0.16, 0.27, 0.09, 0, TAU); ctx.fillStyle = '#e2a1b0'; ctx.fill();
    ctx.beginPath(); ctx.arc(0.42, 0.1, 0.05, 0, TAU); ctx.fillStyle = '#141a22'; ctx.fill();
    ctx.beginPath(); ctx.arc(0.5, 0.04, 0.035, 0, TAU); ctx.fillStyle = '#e2a1b0'; ctx.fill();
    ctx.restore();
  }

  function drawCheese(ctx, p, t) {
    const w = p.w, h = p.h;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    ctx.lineTo(w / 2, h / 2 - 0.2);
    ctx.lineTo(-w / 2 + 0.15, h / 2);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, h / 2, 0, -h / 2);
    g.addColorStop(0, '#ffd766'); g.addColorStop(1, '#d9a02c');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,10,.55)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = 'rgba(150,100,20,.55)';
    [[-0.3, 0.05, 0.12], [0.2, -0.18, 0.1], [0.45, 0.2, 0.08], [-0.05, 0.32, 0.07]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x * w, y * h, r, 0, TAU); ctx.fill();
    });
  }

  function drawBucket(ctx, p, t) {
    const w = p.w, h = p.h;
    ctx.beginPath();
    ctx.moveTo(-w / 2, h / 2);
    ctx.lineTo(w / 2, h / 2);
    ctx.lineTo(w / 2 - 0.2, -h / 2);
    ctx.lineTo(-w / 2 + 0.2, -h / 2);
    ctx.closePath();
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, '#4c5a6c'); g.addColorStop(0.45, '#93a3b6'); g.addColorStop(1, '#4c5a6c');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.lineWidth = 0.06; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,181,71,.55)'; ctx.lineWidth = 0.05;
    for (let y = -h / 2 + 0.25; y < h / 2; y += 0.28) {
      ctx.beginPath(); ctx.moveTo(-w / 2 + 0.18, y); ctx.lineTo(w / 2 - 0.18, y); ctx.stroke();
    }
    ctx.strokeStyle = '#9fb0c2'; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.ellipse(0, h / 2, w / 2, 0.22, 0, 0, TAU); ctx.stroke();
    const pulse = 0.55 + Math.sin(t * 3) * 0.25;
    ctx.strokeStyle = 'rgba(255,181,71,' + pulse + ')';
    ctx.beginPath(); ctx.ellipse(0, h / 2, w / 2 + 0.1, 0.28, 0, 0, TAU); ctx.stroke();
  }

  /* ------------------------------------------------------------------ */
  /* dibujo principal                                                    */
  /* ------------------------------------------------------------------ */
  /* ====================== piezas nuevas (dibujo) ====================== */
  function drawBarrel(ctx, p) {
    const r = p.def.r;
    const g = ctx.createRadialGradient(-r * 0.3, r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#c9904f'); g.addColorStop(1, '#7a4f26');
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(40,22,8,.55)'; ctx.lineWidth = 0.04;
    for (let i = -2; i <= 2; i++) {
      const x = i * r * 0.32, y = Math.sqrt(Math.max(0, r * r - x * x));
      ctx.beginPath(); ctx.moveTo(x, -y); ctx.lineTo(x, y); ctx.stroke();
    }
    ctx.strokeStyle = '#3a4552'; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, TAU); ctx.stroke();
    ctx.lineWidth = 0.07; ctx.strokeStyle = 'rgba(10,16,24,.6)';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  }

  function drawAnvil(ctx, p) {
    const w = p.w, h = p.h;
    const pts = [[-.5, .5], [.5, .5], [.38, .22], [.2, .1], [.28, -.2], [.45, -.5], [-.45, -.5], [-.28, -.2], [-.2, .1], [-.5, .28]];
    const g = ctx.createLinearGradient(0, h / 2, 0, -h / 2);
    g.addColorStop(0, '#8e9bab'); g.addColorStop(1, '#2f3945');
    ctx.beginPath();
    pts.forEach(([x, y], i) => i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h));
    ctx.closePath(); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 0.06; ctx.strokeStyle = 'rgba(10,16,24,.65)'; ctx.stroke();
  }

  function drawBumper(ctx, p, fl) {
    const r = p.def.r;
    const g = ctx.createRadialGradient(-r * 0.3, r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ff8a8a'); g.addColorStop(1, '#b82f45');
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 0.08; ctx.strokeStyle = '#f4e3b0';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#f4e3b0'; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, TAU); ctx.fill();
    ctx.lineWidth = 0.06; ctx.strokeStyle = 'rgba(10,16,24,.6)';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    if (fl > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, fl * 4);
      ctx.beginPath(); ctx.arc(0, 0, r * 1.25, 0, TAU); ctx.fillStyle = 'rgba(255,220,150,.6)'; ctx.fill();
      ctx.restore();
    }
  }

  function drawBoost(ctx, p, t) {
    plate(ctx, p.w, p.h, '#2c3a4a', '#43586e');
    ctx.save(); rr(ctx, p.w - 0.1, p.h - 0.1, 0.08); ctx.clip();
    ctx.fillStyle = '#ffb547';
    const step = 0.7, off = (t * 1.4) % step, a = p.h * 0.3;
    for (let x = -p.w / 2 - step + off; x < p.w / 2; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, -a); ctx.lineTo(x + 0.22, 0); ctx.lineTo(x, a);
      ctx.lineTo(x + 0.1, a); ctx.lineTo(x + 0.32, 0); ctx.lineTo(x + 0.1, -a);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawMover(ctx, p, on) {
    plate(ctx, p.w, p.h, '#4a5868', '#8798ab');
    ctx.save(); rr(ctx, p.w - 0.06, p.h - 0.06, 0.08); ctx.clip();
    [-1, 1].forEach(sd => {
      for (let i = 0; i < 4; i++) {
        const x0 = sd * (p.w / 2 - 0.1) - sd * i * 0.2;
        ctx.fillStyle = i % 2 ? '#ffb547' : '#1c2531';
        ctx.fillRect(Math.min(x0, x0 - sd * 0.2), -p.h / 2, 0.2, p.h);
      }
    });
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    [-1, 1].forEach(sd => {
      ctx.beginPath(); ctx.moveTo(sd * 0.7, 0); ctx.lineTo(sd * 0.45, 0.1); ctx.lineTo(sd * 0.45, -0.1); ctx.fill();
    });
    ctx.beginPath(); ctx.arc(0, 0, 0.07, 0, TAU); ctx.fillStyle = on ? '#5fd3a8' : '#54604a'; ctx.fill();
  }

  function drawButton(ctx, p, pressed) {
    const w = p.w, h = p.h;
    ctx.fillStyle = '#34414f'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.5);
    ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.lineWidth = 0.04; ctx.strokeRect(-w / 2, -h / 2, w, h * 0.5);
    ctx.fillStyle = pressed ? '#4fe0a8' : '#e0555f';
    const ch = pressed ? 0.06 : 0.18;
    rr(ctx, w * 0.7, ch, 0.04);
    ctx.save(); ctx.translate(0, ch / 2); rr(ctx, w * 0.7, ch, 0.04); ctx.fill(); ctx.restore();
  }

  function drawTimer(ctx, p, t, on) {
    plate(ctx, p.w, p.h, '#3b4a5c', '#697b90');
    ctx.beginPath(); ctx.arc(0, 0, p.w * 0.34, 0, TAU); ctx.fillStyle = '#e8edf3'; ctx.fill();
    ctx.strokeStyle = '#1c2531'; ctx.lineWidth = 0.05; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2);
      ctx.beginPath(); ctx.moveTo(0, p.w * 0.28); ctx.lineTo(0, p.w * 0.33); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.rotate(-t * 1.6);
    ctx.strokeStyle = '#d33'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, p.w * 0.26); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.arc(p.w * 0.36, p.h * 0.36, 0.07, 0, TAU); ctx.fillStyle = on ? '#5fd3a8' : '#54604a'; ctx.fill();
  }

  function drawMagnet(ctx, p, on, t) {
    plate(ctx, p.w, p.h, '#2f3b4a', '#4b5c70');
    ctx.lineCap = 'butt'; ctx.lineWidth = 0.26;
    ctx.strokeStyle = '#9aa8b8';
    ctx.beginPath(); ctx.arc(0, 0.05, 0.3, 0, Math.PI); ctx.stroke();
    ctx.strokeStyle = '#d9435a'; ctx.beginPath(); ctx.moveTo(-0.3, 0.05); ctx.lineTo(-0.3, -0.38); ctx.stroke();
    ctx.strokeStyle = '#4a86e0'; ctx.beginPath(); ctx.moveTo(0.3, 0.05); ctx.lineTo(0.3, -0.38); ctx.stroke();
    ctx.fillStyle = '#e8edf3'; ctx.fillRect(-0.43, -0.4, 0.26, 0.06); ctx.fillRect(0.17, -0.4, 0.26, 0.06);
    if (on) {
      for (let i = 0; i < 3; i++) {
        const r = 3 - ((t * 1.5 + i) % 3);
        ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
        ctx.strokeStyle = 'rgba(120,180,255,' + (0.35 * (1 - r / 3)) + ')'; ctx.lineWidth = 0.05; ctx.stroke();
      }
    }
  }

  function drawCannon(ctx, p, on, rec) {
    ctx.save(); ctx.translate(-rec * 0.15, 0);
    const g = ctx.createLinearGradient(0, 0.34, 0, -0.34);
    g.addColorStop(0, '#2a3340'); g.addColorStop(0.5, '#6a7a8e'); g.addColorStop(1, '#2a3340');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-0.5, 0.36); ctx.lineTo(0.8, 0.28); ctx.lineTo(0.8, -0.28); ctx.lineTo(-0.5, -0.36); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.7)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#2a3340'; ctx.fillRect(0.74, -0.34, 0.24, 0.68);
    ctx.restore();
    ctx.fillStyle = '#6d4a28'; ctx.beginPath(); ctx.arc(-0.25, -0.15, 0.38, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2b1c0e'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.beginPath(); ctx.arc(-0.25, -0.15, 0.08, 0, TAU); ctx.fillStyle = '#c9a36a'; ctx.fill();
    ctx.beginPath(); ctx.arc(-0.55, 0.28, 0.06, 0, TAU); ctx.fillStyle = on ? '#5fd3a8' : '#54604a'; ctx.fill();
  }

  function drawDispenser(ctx, p, on, ammo) {
    ctx.save(); ctx.translate(-0.2, 0);
    plate(ctx, 0.9, 1.3, '#3b4a5c', '#697b90');
    ctx.fillStyle = 'rgba(14,21,31,.8)'; ctx.fillRect(-0.32, -0.1, 0.64, 0.55);
    for (let i = 0; i < 8; i++) {
      if (i >= (ammo || 0)) continue;
      ctx.beginPath(); ctx.arc(-0.22 + (i % 4) * 0.15, 0.05 + Math.floor(i / 4) * 0.2, 0.065, 0, TAU);
      ctx.fillStyle = '#b5cd4f'; ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(0.25, -0.22, 0.45, 0.44);
    ctx.fillStyle = '#ffb547';
    ctx.beginPath(); ctx.moveTo(0.62, 0); ctx.lineTo(0.42, 0.12); ctx.lineTo(0.42, -0.12); ctx.fill();
    ctx.beginPath(); ctx.arc(-0.2, 0.5, 0.06, 0, TAU); ctx.fillStyle = on ? '#5fd3a8' : '#54604a'; ctx.fill();
  }

  function drawPendulo(ctx, p) {
    const g = ctx.createLinearGradient(-0.09, 0, 0.09, 0);
    g.addColorStop(0, '#6b7a8d'); g.addColorStop(0.5, '#c7d3e0'); g.addColorStop(1, '#6b7a8d');
    ctx.fillStyle = g; ctx.fillRect(-0.09, -3.1, 0.18, 3.1);
    const bg = ctx.createRadialGradient(-0.2, -3.2, 0.1, 0, -3.4, 0.7);
    bg.addColorStop(0, '#e6c88a'); bg.addColorStop(1, '#8c5d22');
    ctx.beginPath(); ctx.arc(0, -3.4, 0.65, 0, TAU); ctx.fillStyle = bg; ctx.fill();
    ctx.lineWidth = 0.06; ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 0.17, 0, TAU); ctx.fillStyle = '#d7e2ee'; ctx.fill(); ctx.stroke();
  }

  function drawMolinete(ctx, p) {
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2);
      ctx.fillStyle = i % 2 ? '#ffb547' : '#aab7c6';
      ctx.fillRect(0.1, -0.14, 1.4, 0.28);
      ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.lineWidth = 0.04; ctx.strokeRect(0.1, -0.14, 1.4, 0.28);
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, 0.26, 0, TAU); ctx.fillStyle = '#3b4a5c'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 0.08, 0, TAU); ctx.fillStyle = '#d7e2ee'; ctx.fill();
  }

  function drawCata(ctx, p) {
    ctx.save(); ctx.rotate(-(p.angle || 0));
    ctx.fillStyle = '#3b4a5c';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-0.6, -1.3); ctx.lineTo(0.6, -1.3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.translate(-1.2, 0); drawMaterial(ctx, 4.8, 0.34, 'plank'); ctx.restore();
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(-3.6, 0.05, 0.2, 0.9); ctx.fillRect(-2.4, 0.1, 0.2, 0.6);
    ctx.strokeStyle = 'rgba(10,16,24,.5)'; ctx.lineWidth = 0.04;
    ctx.strokeRect(-3.6, 0.05, 0.2, 0.9); ctx.strokeRect(-2.4, 0.1, 0.2, 0.6);
    ctx.beginPath(); ctx.arc(0, 0, 0.2, 0, TAU); ctx.fillStyle = '#d7e2ee'; ctx.fill(); ctx.stroke();
  }

  function drawVacuum(ctx, p, spin, on) {
    ctx.save(); ctx.translate(-0.2, 0); plate(ctx, 0.9, 1, '#3b4a5c', '#697b90'); ctx.restore();
    ctx.fillStyle = '#4d5b6e';
    ctx.beginPath(); ctx.moveTo(0.25, 0.2); ctx.lineTo(0.7, 0.45); ctx.lineTo(0.7, -0.45); ctx.lineTo(0.25, -0.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.beginPath(); ctx.arc(-0.3, 0, 0.2, 0, TAU); ctx.fillStyle = '#1c2531'; ctx.fill();
    ctx.save(); ctx.translate(-0.3, 0); ctx.rotate(-spin);
    ctx.strokeStyle = on ? '#5fd3a8' : '#8798ab'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(-0.15, 0); ctx.lineTo(0.15, 0); ctx.moveTo(0, -0.15); ctx.lineTo(0, 0.15); ctx.stroke(); ctx.restore();
    if (on) {
      const off = (spin * 0.3) % 1;
      for (let i = 0; i < 3; i++) {
        const x = 0.9 + (2 - ((i + off) % 3)) * 0.8;
        ctx.strokeStyle = 'rgba(95,211,168,' + (0.6 - i * 0.15) + ')'; ctx.lineWidth = 0.06;
        ctx.beginPath(); ctx.moveTo(x + 0.2, 0.2); ctx.lineTo(x, 0); ctx.lineTo(x + 0.2, -0.2); ctx.stroke();
      }
    }
  }

  function drawRocket(ctx, p, t, burning, fused) {
    ctx.fillStyle = '#c0394d';
    ctx.beginPath(); ctx.moveTo(-0.8, 0.3); ctx.lineTo(-1.0, 0.65); ctx.lineTo(-0.4, 0.3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.8, -0.3); ctx.lineTo(-1.0, -0.65); ctx.lineTo(-0.4, -0.3); ctx.closePath(); ctx.fill();
    const g = ctx.createLinearGradient(0, 0.3, 0, -0.3);
    g.addColorStop(0, '#f1f4f8'); g.addColorStop(1, '#9aa8b8');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-0.85, 0.28); ctx.lineTo(0.3, 0.3); ctx.quadraticCurveTo(0.95, 0.2, 0.95, 0);
    ctx.quadraticCurveTo(0.95, -0.2, 0.3, -0.3); ctx.lineTo(-0.85, -0.28); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.6)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#c0394d';
    ctx.beginPath(); ctx.moveTo(0.35, 0.3); ctx.quadraticCurveTo(0.95, 0.2, 0.95, 0); ctx.quadraticCurveTo(0.95, -0.2, 0.35, -0.3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(-0.1, 0, 0.14, 0, TAU); ctx.fillStyle = '#6ba8ff'; ctx.fill(); ctx.stroke();
    if (burning || fused) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.translate(-0.9, 0); ctx.rotate(Math.PI / 2);
      flame(ctx, t, burning ? 2.2 : 0.6);
      ctx.restore();
    }
  }

  function drawTorch(ctx, p, t) {
    ctx.fillStyle = '#7a4f26'; ctx.fillRect(-0.09, -0.8, 0.18, 1.15);
    ctx.fillStyle = '#3a2e22'; ctx.fillRect(-0.17, 0.25, 0.34, 0.3);
    ctx.save(); ctx.translate(0, 0.5);
    const g = ctx.createRadialGradient(0, 0.2, 0.05, 0, 0.2, 2.4);
    g.addColorStop(0, 'rgba(255,190,90,.3)'); g.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0.2, 2.4, 0, TAU); ctx.fill();
    flame(ctx, t, 1.3);
    ctx.restore();
  }

  function drawTNT(ctx, p, t, fuse) {
    const w = p.w, h = p.h;
    plate(ctx, w, h, '#8e2b2b', '#e05555');
    ctx.fillStyle = 'rgba(30,20,20,.55)';
    ctx.fillRect(-w / 2, h * 0.28, w, 0.1); ctx.fillRect(-w / 2, -h * 0.38, w, 0.1);
    ctx.save(); ctx.scale(0.01, -0.01);
    ctx.fillStyle = '#f4e6c8'; ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('TNT', 0, 0); ctx.restore();
    ctx.strokeStyle = '#d9c9a0'; ctx.lineWidth = 0.045;
    ctx.beginPath(); ctx.moveTo(0.2, h / 2); ctx.bezierCurveTo(0.45, h / 2 + 0.3, 0.1, h / 2 + 0.4, 0.3, h / 2 + 0.6); ctx.stroke();
    if (fuse > 0) {
      ctx.save(); ctx.translate(0.3, h / 2 + 0.6 + Math.sin(t * 20) * 0.03);
      ctx.fillStyle = 'rgba(255,220,110,.95)'; ctx.beginPath(); ctx.arc(0, 0, 0.12, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,140,50,.5)'; ctx.beginPath(); ctx.arc(0, 0, 0.26, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }

  function drawCat(ctx, p, t) {
    const mv = p.npcMoving ? 1 : 0, dir = p.dir >= 0 ? 1 : -1;
    ctx.save(); ctx.scale(dir, 1);
    ctx.strokeStyle = '#d58a3a'; ctx.lineWidth = 0.12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.5, -0.02); ctx.bezierCurveTo(-0.85, 0.05, -0.8, 0.45, -0.55 + Math.sin(t * 6) * 0.05, 0.5); ctx.stroke();
    ctx.fillStyle = '#b9722d';
    [[-0.32, 0], [-0.12, Math.PI], [0.2, 0], [0.38, Math.PI]].forEach(([x, ph]) => {
      ctx.fillRect(x - 0.05 + Math.sin(t * 14 + ph) * 0.1 * mv, -0.43, 0.11, 0.22);
    });
    ctx.fillStyle = '#e29a48';
    ctx.beginPath(); ctx.ellipse(-0.02, -0.08, 0.5, 0.28, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(120,60,10,.45)'; ctx.lineWidth = 0.05;
    [-0.25, -0.05, 0.15].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 0.1); ctx.lineTo(x + 0.04, -0.05); ctx.stroke(); });
    ctx.fillStyle = '#e29a48';
    ctx.beginPath(); ctx.arc(0.48, 0.1, 0.25, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.3, 0.27); ctx.lineTo(0.34, 0.5); ctx.lineTo(0.5, 0.33); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.52, 0.33); ctx.lineTo(0.66, 0.46); ctx.lineTo(0.7, 0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a2230'; ctx.beginPath(); ctx.arc(0.56, 0.15, 0.04, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e58a9b'; ctx.beginPath(); ctx.arc(0.7, 0.08, 0.04, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(240,240,240,.7)'; ctx.lineWidth = 0.02;
    [[0.1, 0.04], [0.04, -0.04]].forEach(([a, b]) => {
      ctx.beginPath(); ctx.moveTo(0.68, 0.06); ctx.lineTo(0.68 + 0.3, 0.06 + a); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.68, 0.04); ctx.lineTo(0.68 + 0.3, 0.04 + b); ctx.stroke();
    });
    ctx.restore();
  }

  function drawBell(ctx, p, ring) {
    ctx.save(); ctx.translate(0, 0.5); ctx.rotate(Math.sin(ring * 30) * ring * 0.4); ctx.translate(0, -0.5);
    const g = ctx.createLinearGradient(-0.5, 0, 0.5, 0);
    g.addColorStop(0, '#a8791f'); g.addColorStop(0.45, '#ffd766'); g.addColorStop(1, '#a8791f');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-0.5, -0.4); ctx.quadraticCurveTo(-0.45, 0.2, -0.2, 0.42);
    ctx.lineTo(0.2, 0.42); ctx.quadraticCurveTo(0.45, 0.2, 0.5, -0.4); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,45,5,.6)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0.5, 0.1, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -0.5, 0.1, 0, TAU); ctx.fillStyle = '#7a5a1a'; ctx.fill();
    ctx.restore();
  }

  function drawTarget(ctx, p, fl) {
    const r = p.def.r;
    ['#e8edf3', '#d9435a', '#e8edf3', '#d9435a'].forEach((c, i) => {
      ctx.beginPath(); ctx.arc(0, 0, r * (1 - i * 0.25), 0, TAU); ctx.fillStyle = c; ctx.fill();
    });
    ctx.lineWidth = 0.05; ctx.strokeStyle = 'rgba(10,16,24,.6)';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    if (fl > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, fl);
      ctx.beginPath(); ctx.arc(0, 0, r * 1.3, 0, TAU); ctx.fillStyle = 'rgba(255,220,150,.7)'; ctx.fill(); ctx.restore();
    }
  }

  /* ================= lista ampliada: dibujo ================= */
  const OUT = 'rgba(10,16,24,.6)';
  function circ(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 0.05; ctx.stroke(); }
  }
  function led(ctx, x, y, on) { circ(ctx, x, y, 0.065, on ? '#5fd3a8' : '#54604a'); }

  function drawLinkIcon(ctx, p) {
    const k = p.def.link;
    ctx.lineCap = 'round';
    if (k === 'belt') {
      ctx.strokeStyle = '#2a2f38'; ctx.lineWidth = 0.14;
      ctx.beginPath(); ctx.moveTo(-0.7, 0.3); ctx.lineTo(0.7, 0.3); ctx.moveTo(-0.7, -0.3); ctx.lineTo(0.7, -0.3); ctx.stroke();
      circ(ctx, -0.7, 0, 0.3, null, '#8798ab', 0.09); circ(ctx, 0.7, 0, 0.3, null, '#8798ab', 0.09);
    } else if (k === 'bungee') {
      ctx.strokeStyle = '#ff7a59'; ctx.lineWidth = 0.1; ctx.beginPath();
      for (let i = 0; i <= 40; i++) { const x = -0.9 + i * 0.045, y = Math.sin(i * 0.9) * 0.18; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#c9a36a'; ctx.lineWidth = 0.1;
      ctx.beginPath(); ctx.moveTo(-0.9, 0.2); ctx.quadraticCurveTo(0, -0.5, 0.9, 0.2); ctx.stroke();
      ctx.strokeStyle = 'rgba(80,50,20,.5)'; ctx.lineWidth = 0.03; ctx.stroke();
    }
    circ(ctx, -0.9, k === 'belt' ? 0 : 0.2, 0.07, '#d7e2ee'); circ(ctx, 0.9, k === 'belt' ? 0 : 0.2, 0.07, '#d7e2ee');
  }

  function drawPulley(ctx, p) {
    const r = p.def.r;
    circ(ctx, 0, 0, r, '#4d5b6e', OUT, 0.07);
    circ(ctx, 0, 0, r * 0.72, '#1c2531');
    circ(ctx, 0, 0, r * 0.22, '#d7e2ee');
    ctx.strokeStyle = '#8798ab'; ctx.lineWidth = 0.05;
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(-r * 0.7, 0); ctx.lineTo(r * 0.7, 0); ctx.stroke(); ctx.restore(); }
  }

  function pipeRect(ctx, x, y, w, h) {
    const g = ctx.createLinearGradient(0, y + h, 0, y);
    g.addColorStop(0, '#5b6a7d'); g.addColorStop(0.5, '#a9b8c9'); g.addColorStop(1, '#5b6a7d');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.strokeRect(x, y, w, h);
  }
  function drawTube(ctx, p, t, boost) {
    pipeRect(ctx, -1.6, 0.55, 3.2, 0.2); pipeRect(ctx, -1.6, -0.75, 3.2, 0.2);
    ctx.fillStyle = '#7d8da0'; ctx.fillRect(-1.7, 0.5, 0.18, 0.3); ctx.fillRect(-1.7, -0.8, 0.18, 0.3);
    ctx.fillRect(1.52, 0.5, 0.18, 0.3); ctx.fillRect(1.52, -0.8, 0.18, 0.3);
    if (boost) {
      ctx.fillStyle = 'rgba(255,181,71,.85)';
      const step = 0.8, off = (t * 1.6) % step;
      for (let x = -1.5 + off; x < 1.4; x += step) {
        ctx.beginPath(); ctx.moveTo(x, -0.2); ctx.lineTo(x + 0.25, 0); ctx.lineTo(x, 0.2); ctx.lineTo(x + 0.1, 0); ctx.closePath(); ctx.fill();
      }
    }
  }
  function drawElbow(ctx) {
    [[1.05, '#8d9db0'], [2.15, '#8d9db0']].forEach(([r, c]) => {
      ctx.strokeStyle = c; ctx.lineWidth = 0.2;
      ctx.beginPath(); ctx.arc(0, 0, r, Math.PI / 2, Math.PI); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.arc(0, 0, r + 0.04, Math.PI / 2, Math.PI); ctx.stroke();
    });
    ctx.fillStyle = '#7d8da0';
    ctx.fillRect(-0.05, 0.95, 0.18, 1.3); ctx.fillRect(-2.25, -0.05, 1.3, 0.18);
  }
  function drawTee(ctx) {
    pipeRect(ctx, -2, 0.55, 4, 0.2);
    pipeRect(ctx, -2, -0.75, 1.45, 0.2); pipeRect(ctx, 0.55, -0.75, 1.45, 0.2);
    pipeRect(ctx, -0.75, -2.4, 0.2, 1.65); pipeRect(ctx, 0.55, -2.4, 0.2, 1.65);
    ctx.fillStyle = '#7d8da0'; ctx.fillRect(-0.8, -2.45, 0.3, 0.18); ctx.fillRect(0.5, -2.45, 0.3, 0.18);
  }

  function drawBattery(ctx, p) {
    plate(ctx, p.w, p.h, '#2e3a2e', '#587a52');
    ctx.fillStyle = '#c9d4de'; ctx.fillRect(-0.12, p.h / 2, 0.24, 0.1);
    ctx.fillStyle = '#ffb547'; ctx.fillRect(-p.w / 2 + 0.1, 0.05, p.w - 0.2, 0.12);
    ctx.fillStyle = '#e8edf3'; ctx.fillRect(-0.04, -0.18, 0.08, 0.3); ctx.fillRect(-0.15, -0.07, 0.3, 0.08);
  }
  function drawSolar(ctx, p, hit) {
    plate(ctx, p.w, p.h, '#18243a', hit ? '#3b6ec0' : '#27406d');
    ctx.strokeStyle = 'rgba(160,200,255,.5)'; ctx.lineWidth = 0.03;
    for (let x = -p.w / 2 + 0.3; x < p.w / 2; x += 0.3) { ctx.beginPath(); ctx.moveTo(x, -p.h / 2 + 0.04); ctx.lineTo(x, p.h / 2 - 0.04); ctx.stroke(); }
    if (hit) { ctx.fillStyle = 'rgba(255,230,140,.35)'; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
  }
  function drawBulb(ctx, p, on) {
    ctx.fillStyle = '#6b7a8d'; ctx.fillRect(-0.18, -0.5, 0.36, 0.3);
    if (on) {
      const g = ctx.createRadialGradient(0, 0.15, 0.05, 0, 0.15, 2.6);
      g.addColorStop(0, 'rgba(255,230,140,.45)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0.15, 2.6, 0, TAU); ctx.fill();
    }
    circ(ctx, 0, 0.1, 0.3, on ? '#ffe9a8' : '#cfd8e2', OUT, 0.04);
    ctx.strokeStyle = on ? '#ff9d3c' : '#7b8896'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.moveTo(-0.1, -0.15); ctx.lineTo(-0.06, 0.1); ctx.lineTo(0.06, 0.1); ctx.lineTo(0.1, -0.15); ctx.stroke();
  }
  function drawGravSwitch(ctx, p, down) {
    plate(ctx, p.w, p.h, '#3b2e5c', '#6d58a8');
    ctx.fillStyle = '#ffd88a';
    ctx.beginPath();
    if (down) { ctx.moveTo(0, -0.25); ctx.lineTo(0.22, 0.1); ctx.lineTo(-0.22, 0.1); }
    else { ctx.moveTo(0, 0.25); ctx.lineTo(0.22, -0.1); ctx.lineTo(-0.22, -0.1); }
    ctx.closePath(); ctx.fill();
  }
  function drawTesla(ctx, p, on, t) {
    plate(ctx, 0.9, 0.4, '#3b4a5c', '#697b90');
    ctx.save(); ctx.translate(0, -0.7);
    ctx.fillStyle = '#8c5d22'; ctx.beginPath(); ctx.moveTo(-0.28, 0); ctx.lineTo(0.28, 0); ctx.lineTo(0.18, 1.2); ctx.lineTo(-0.18, 1.2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,.5)'; ctx.lineWidth = 0.03;
    for (let y = 0.15; y < 1.1; y += 0.14) { ctx.beginPath(); ctx.moveTo(-0.25 + y * 0.08, y); ctx.lineTo(0.25 - y * 0.08, y); ctx.stroke(); }
    ctx.restore();
    circ(ctx, 0, 0.7, 0.3, on ? '#bfe0ff' : '#aab7c6', OUT, 0.05);
    if (on) { circ(ctx, 0, 0.7, 0.55 + Math.sin(t * 30) * 0.05, null, 'rgba(150,200,255,.5)', 0.05); }
  }
  function drawToaster(ctx, p, on) {
    plate(ctx, p.w, p.h, '#8e9bab', '#d7e0ea');
    ctx.fillStyle = '#1c2531'; ctx.fillRect(-0.4, p.h / 2 - 0.08, 0.35, 0.1); ctx.fillRect(0.05, p.h / 2 - 0.08, 0.35, 0.1);
    ctx.fillStyle = on ? '#ff8a3c' : '#6b7a8d'; ctx.fillRect(-0.5, -0.05, 0.12, 0.3);
    led(ctx, 0.5, -0.2, on);
  }
  function drawBlender(ctx, p, on, t) {
    ctx.fillStyle = '#2f3b4a'; ctx.fillRect(-0.4, -0.7, 0.8, 0.4);
    ctx.fillStyle = 'rgba(180,215,240,.45)';
    ctx.beginPath(); ctx.moveTo(-0.35, -0.3); ctx.lineTo(0.35, -0.3); ctx.lineTo(0.42, 0.7); ctx.lineTo(-0.42, 0.7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.save(); ctx.translate(0, -0.15); ctx.rotate(on ? t * 40 : 0);
    ctx.strokeStyle = '#d7e2ee'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.25, 0); ctx.lineTo(0.25, 0); ctx.stroke(); ctx.restore();
    led(ctx, 0.3, -0.5, on);
  }
  function drawTV(ctx, p, on, t) {
    plate(ctx, p.w, p.h, '#232c38', '#3d4b5e');
    const g = ctx.createLinearGradient(-0.6, 0.4, 0.6, -0.4);
    if (on) { g.addColorStop(0, '#6ba8ff'); g.addColorStop(0.5, '#ff7ab6'); g.addColorStop(1, '#ffd36b'); } else { g.addColorStop(0, '#0f1620'); g.addColorStop(1, '#1b2635'); }
    ctx.fillStyle = g; ctx.fillRect(-0.68, -0.4, 1.36, 0.85);
    if (on) { ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-0.68, ((t * 1.2) % 1) * 0.85 - 0.4, 1.36, 0.08); }
    ctx.fillStyle = '#8798ab'; ctx.fillRect(-0.3, -p.h / 2 - 0.02, 0.6, 0.06);
  }
  function drawRemote(ctx, p, on) {
    plate(ctx, p.w, p.h, '#232c38', '#46566b');
    circ(ctx, 0, 0.3, 0.12, on ? '#ff5a5a' : '#8a4343');
    ctx.fillStyle = '#8798ab'; [[-0.1, -0.05], [0.1, -0.05], [-0.1, -0.28], [0.1, -0.28]].forEach(([x, y]) => ctx.fillRect(x - 0.05, y - 0.05, 0.1, 0.1));
    if (on) { ctx.strokeStyle = 'rgba(255,90,90,.6)'; ctx.lineWidth = 0.04; for (let i = 1; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0.5, 0.2 * i, 0.9, 2.2); ctx.stroke(); } }
  }
  function drawPrism(ctx, p) {
    const g = ctx.createLinearGradient(-p.w / 2, 0, p.w / 2, 0);
    g.addColorStop(0, 'rgba(190,230,255,.55)'); g.addColorStop(0.5, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(150,200,255,.5)');
    rr(ctx, p.w, p.h, 0.08); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#d7e8f8'; ctx.lineWidth = 0.06; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.moveTo(-p.w / 2 + 0.1, -0.05); ctx.lineTo(p.w / 2 - 0.1, 0.08); ctx.stroke();
  }
  function drawAirship(ctx, p, t) {
    const g = ctx.createLinearGradient(0, 0.7, 0, -0.7);
    g.addColorStop(0, '#e8d9a8'); g.addColorStop(1, '#a98d4a');
    ctx.beginPath(); ctx.ellipse(0, 0.15, 1.6, 0.75, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#c0394d'; ctx.beginPath(); ctx.moveTo(-1.4, 0.4); ctx.lineTo(-1.8, 0.9); ctx.lineTo(-1.0, 0.6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1.4, -0.1); ctx.lineTo(-1.8, -0.6); ctx.lineTo(-1.0, -0.2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-0.5, -0.85, 1.0, 0.25);
    ctx.save(); ctx.translate(-1.9, 0.15); ctx.rotate(t * 30); ctx.fillStyle = '#d7e2ee'; ctx.fillRect(-0.04, -0.3, 0.08, 0.6); ctx.restore();
  }
  function drawDryer(ctx, p, spin, on) {
    ctx.fillStyle = on ? '#e0556b' : '#8e4552';
    ctx.beginPath(); ctx.moveTo(-0.55, 0.25); ctx.quadraticCurveTo(0.2, 0.45, 0.6, 0.15); ctx.lineTo(0.6, -0.15); ctx.quadraticCurveTo(0.2, -0.2, -0.55, -0.1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#3b4a5c'; ctx.fillRect(-0.45, -0.38, 0.28, 0.5);
    ctx.fillStyle = '#1c2531'; ctx.fillRect(0.52, -0.15, 0.1, 0.3);
    if (on) { ctx.strokeStyle = 'rgba(255,170,120,.6)'; ctx.lineWidth = 0.05; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(0.7, i * 0.12); ctx.lineTo(1.1 + ((spin * 0.2) % 0.4), i * 0.12); ctx.stroke(); } }
  }

  function drawMatch(ctx, p, lit, t) {
    ctx.fillStyle = '#c9a36a'; ctx.fillRect(-0.04, -0.5, 0.08, 0.85);
    circ(ctx, 0, 0.38, 0.11, lit ? '#3a2a22' : '#c0394d');
    if (lit) { ctx.save(); ctx.translate(0, 0.45); flame(ctx, t, 0.6); ctx.restore(); }
  }
  function drawLighter(ctx, p, on, t) {
    plate(ctx, p.w, p.h * 0.75, '#6b7a8d', '#b8c4d2');
    ctx.translate(0, -0.05);
    ctx.fillStyle = '#3b4a5c'; ctx.fillRect(-0.15, p.h / 2 - 0.1, 0.3, 0.12);
    if (on) { ctx.save(); ctx.translate(0, p.h / 2 + 0.05); flame(ctx, t, 0.8); ctx.restore(); }
  }
  function drawBlowtorch(ctx, p, on, t) {
    plate(ctx, 0.9, 0.55, '#c0394d', '#e8707f');
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(0.35, -0.12, 0.45, 0.24); ctx.fillStyle = '#2a3340'; ctx.fillRect(0.7, -0.17, 0.1, 0.34);
    ctx.fillStyle = '#8798ab'; ctx.fillRect(-0.2, 0.25, 0.14, 0.15);
    if (on) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const len = 3.4 - i * 0.7 + Math.sin(t * 25 + i) * 0.15;
        const g = ctx.createLinearGradient(0.85, 0, 0.85 + len, 0);
        g.addColorStop(0, i === 2 ? 'rgba(180,220,255,.9)' : 'rgba(255,200,100,.8)'); g.addColorStop(1, 'rgba(255,90,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0.85, 0.12 - i * 0.03); ctx.lineTo(0.85 + len, 0); ctx.lineTo(0.85, -0.12 + i * 0.03); ctx.fill();
      }
      ctx.restore();
    }
  }
  function drawBomb(ctx, p, t, fuse) {
    const r = p.def.r;
    const g = ctx.createRadialGradient(-r * 0.3, r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#5b6678'); g.addColorStop(1, '#161b24');
    circ(ctx, 0, 0, r, g, OUT, 0.06);
    ctx.fillStyle = '#3b4a5c'; ctx.fillRect(-0.12, r - 0.05, 0.24, 0.16);
    ctx.strokeStyle = '#d9c9a0'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, r + 0.1); ctx.quadraticCurveTo(0.25, r + 0.4, 0.1, r + 0.55); ctx.stroke();
    if (fuse > 0) { circ(ctx, 0.1, r + 0.55, 0.12 + Math.random() * 0.04, 'rgba(255,220,110,.95)'); circ(ctx, 0.1, r + 0.55, 0.26, 'rgba(255,140,50,.45)'); }
  }
  function drawFirework(ctx, p, t, burning, fused) {
    ctx.fillStyle = '#d9435a'; ctx.fillRect(-0.55, -0.15, 1.0, 0.3);
    ctx.fillStyle = '#ffd766'; ctx.fillRect(-0.2, -0.15, 0.12, 0.3); ctx.fillRect(0.15, -0.15, 0.12, 0.3);
    ctx.beginPath(); ctx.moveTo(0.45, 0.15); ctx.lineTo(0.7, 0); ctx.lineTo(0.45, -0.15); ctx.closePath(); ctx.fillStyle = '#6ba8ff'; ctx.fill();
    ctx.strokeStyle = '#8c5d22'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-0.55, 0); ctx.lineTo(-0.7, 0); ctx.stroke();
    if (burning || fused) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(-0.7, 0); ctx.rotate(Math.PI / 2); flame(ctx, t, burning ? 1.6 : 0.5); ctx.restore(); }
  }
  function drawNitro(ctx, p) {
    ctx.fillStyle = 'rgba(160,230,150,.55)';
    ctx.beginPath(); ctx.moveTo(-0.18, 0.5); ctx.lineTo(-0.18, 0.2); ctx.quadraticCurveTo(-0.3, 0.05, -0.28, -0.2); ctx.lineTo(-0.25, -0.45); ctx.lineTo(0.25, -0.45); ctx.lineTo(0.28, -0.2); ctx.quadraticCurveTo(0.3, 0.05, 0.18, 0.2); ctx.lineTo(0.18, 0.5); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = 'rgba(200,255,150,.85)'; ctx.fillRect(-0.24, -0.4, 0.48, 0.38);
    ctx.fillStyle = '#6b4a2b'; ctx.fillRect(-0.12, 0.44, 0.24, 0.12);
    ctx.fillStyle = '#c0394d'; ctx.fillRect(-0.2, -0.05, 0.4, 0.08);
  }
  function drawCampfire(ctx, p, t) {
    ctx.fillStyle = '#6d4a28';
    [[-0.5, -0.3, 0.4], [0.5, -0.3, -0.4], [0, -0.35, 0]].forEach(([x, y, a]) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillRect(-0.7, -0.1, 1.4, 0.2); ctx.restore(); });
    const g = ctx.createRadialGradient(0, 0.2, 0.1, 0, 0.2, 3);
    g.addColorStop(0, 'rgba(255,170,70,.35)'); g.addColorStop(1, 'rgba(255,140,50,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0.2, 3, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(-0.3, -0.15); flame(ctx, t, 1.5); ctx.restore();
    ctx.save(); ctx.translate(0.3, -0.15); flame(ctx, t + 1, 1.2); ctx.restore();
  }
  function drawIceCube(ctx, p, melt) {
    const k = 1 - melt * 0.55, w = p.w * k, h = p.h * k;
    ctx.save(); ctx.translate(0, -(p.h - h) / 2);
    rr(ctx, w, h, 0.12);
    const g = ctx.createLinearGradient(-w / 2, h / 2, w / 2, -h / 2); g.addColorStop(0, 'rgba(150,210,240,.8)'); g.addColorStop(1, 'rgba(225,248,255,.9)');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(70,130,170,.7)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-w * 0.3, h * 0.2); ctx.lineTo(-w * 0.1, h * 0.38); ctx.stroke();
    ctx.restore();
    if (melt > 0.05) { ctx.fillStyle = 'rgba(120,190,230,.5)'; ctx.beginPath(); ctx.ellipse(0, -p.h / 2 + 0.05, p.w * 0.5 * (0.5 + melt), 0.1, 0, 0, TAU); ctx.fill(); }
  }

  function drawScissors(ctx, p, snip) {
    const o = snip > 0 ? 0.05 : 0.38;
    ctx.fillStyle = '#c9d4de'; ctx.strokeStyle = OUT; ctx.lineWidth = 0.04;
    [-1, 1].forEach(s => {
      ctx.save(); ctx.rotate(s * o);
      ctx.beginPath(); ctx.moveTo(-0.1, 0); ctx.lineTo(0.7, s * 0.07); ctx.lineTo(0.7, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(-0.55, s * 0.22); circ(ctx, 0, 0, 0.17, null, '#c0394d', 0.09); ctx.restore();
    });
    circ(ctx, 0, 0, 0.06, '#3b4a5c');
  }
  function drawGuillotine(ctx, p, snip) {
    ctx.fillStyle = '#6d4a28'; ctx.fillRect(-0.75, -1.5, 0.18, 3); ctx.fillRect(0.57, -1.5, 0.18, 3); ctx.fillRect(-0.75, 1.3, 1.5, 0.2); ctx.fillRect(-0.75, -1.5, 1.5, 0.2);
    const y = snip > 0 ? -1.0 : 0.7;
    ctx.fillStyle = '#c9d4de'; ctx.beginPath(); ctx.moveTo(-0.57, y + 0.3); ctx.lineTo(0.57, y + 0.3); ctx.lineTo(0.57, y); ctx.lineTo(-0.57, y + 0.05); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.stroke();
  }
  function drawHammer(ctx, p) {
    ctx.fillStyle = '#8c5d22'; ctx.fillRect(-0.07, -2.9, 0.14, 2.9);
    ctx.fillStyle = '#6b7a8d'; ctx.fillRect(-0.55, -3.2, 1.1, 0.6);
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.strokeRect(-0.55, -3.2, 1.1, 0.6);
    circ(ctx, 0, 0, 0.15, '#d7e2ee', OUT, 0.04);
  }
  function drawWrench(ctx, p) {
    ctx.fillStyle = '#9aa8b8'; ctx.fillRect(-0.55, -0.09, 1.1, 0.18);
    ctx.beginPath(); ctx.arc(0.65, 0, 0.22, 0.5, TAU - 0.5); ctx.lineTo(0.5, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(-0.65, 0, 0.18, 0, TAU); ctx.fill();
    circ(ctx, -0.65, 0, 0.07, '#1c2531');
  }
  function drawNail(ctx, p) {
    ctx.fillStyle = '#aab7c6'; ctx.fillRect(-0.03, -0.38, 0.06, 0.65);
    ctx.fillRect(-0.1, 0.27, 0.2, 0.06);
    ctx.beginPath(); ctx.moveTo(-0.03, -0.38); ctx.lineTo(0, -0.5); ctx.lineTo(0.03, -0.38); ctx.fill();
  }
  function drawCoil(ctx, p) {
    ctx.strokeStyle = '#c9d4de'; ctx.lineWidth = 0.07; ctx.beginPath();
    for (let i = 0; i <= 5; i++) { const y = -0.55 + i * 0.22; ctx.moveTo(-0.32, y); ctx.lineTo(0.32, y + 0.11); ctx.moveTo(0.32, y + 0.11); ctx.lineTo(-0.32, y + 0.22); }
    ctx.stroke();
    ctx.fillStyle = '#c0394d'; ctx.fillRect(-0.4, 0.62, 0.8, 0.08); ctx.fillRect(-0.4, -0.7, 0.8, 0.08);
  }
  function drawCrossbow(ctx, p, on, rec) {
    ctx.fillStyle = '#8c5d22'; ctx.fillRect(-0.7, -0.1, 1.4, 0.2);
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 0.1;
    ctx.beginPath(); ctx.moveTo(0.25, 0.5); ctx.quadraticCurveTo(0.55 - rec * 0.1, 0, 0.25, -0.5); ctx.stroke();
    ctx.strokeStyle = '#e8edf3'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(0.25, 0.5); ctx.lineTo(0.1 - rec * 0.05, 0); ctx.lineTo(0.25, -0.5); ctx.stroke();
    ctx.fillStyle = '#9aa8b8'; ctx.fillRect(-0.1, 0.1, 0.8, 0.05);
    led(ctx, -0.55, 0.25, on);
  }
  function drawBlaster(ctx, p, on, rec) {
    const g = ctx.createLinearGradient(0, 0.3, 0, -0.3); g.addColorStop(0, '#3b4a5c'); g.addColorStop(0.5, '#8ea3bb'); g.addColorStop(1, '#3b4a5c');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-0.6, 0.25); ctx.lineTo(0.4, 0.22); ctx.lineTo(0.7, 0.1); ctx.lineTo(0.7, -0.1); ctx.lineTo(0.4, -0.22); ctx.lineTo(-0.6, -0.25); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#3b4a5c'; ctx.fillRect(-0.4, -0.62, 0.22, 0.4);
    circ(ctx, 0.1, 0, 0.12, on ? '#7affd0' : '#2f6b58');
    ctx.fillStyle = '#c0394d'; ctx.fillRect(0.5, -0.06, 0.2, 0.12);
  }
  function drawGlove(ctx, p, off) {
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-0.7, -0.35, 0.4, 0.7);
    ctx.strokeStyle = '#8798ab'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(-0.3, 0); ctx.lineTo(0.05, 0); ctx.stroke();
    const g = ctx.createRadialGradient(0.3, 0.1, 0.05, 0.35, 0, 0.5); g.addColorStop(0, '#ff7a7a'); g.addColorStop(1, '#b02a3a');
    ctx.fillStyle = g; rr(ctx, 0.7, 0.62, 0.22); ctx.save(); ctx.translate(0.4, 0); rr(ctx, 0.62, 0.6, 0.22); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke(); ctx.restore();
  }
  function drawCage(ctx, p) {
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-1.3, 1.15, 2.6, 0.18);
    ctx.fillRect(-1.3, -1.3, 0.18, 2.5); ctx.fillRect(1.12, -1.3, 0.18, 2.5);
    ctx.strokeStyle = '#8798ab'; ctx.lineWidth = 0.07;
    for (let x = -0.85; x <= 0.9; x += 0.5) { ctx.beginPath(); ctx.moveTo(x, 1.15); ctx.lineTo(x, 1.3); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(135,152,171,.55)'; ctx.lineWidth = 0.04;
    for (let x = -0.9; x <= 0.9; x += 0.35) { ctx.beginPath(); ctx.moveTo(x, -1.3); ctx.lineTo(x, 1.15); ctx.stroke(); }
    circ(ctx, 0, 1.45, 0.14, null, '#c9d4de', 0.06);
  }
  function drawBucketTool(ctx, p) {
    ctx.fillStyle = '#7d8da0';
    ctx.beginPath(); ctx.moveTo(-0.8, 0.6); ctx.lineTo(0.8, 0.6); ctx.lineTo(0.55, -0.7); ctx.lineTo(-0.55, -0.7); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.strokeStyle = '#4d5b6e'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(0, 0.6, 0.8, Math.PI, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-0.45, -0.6, 0.12, 1.1);
  }
  function drawHorn(ctx, p, ring) {
    ctx.fillStyle = '#e0a02c';
    ctx.beginPath(); ctx.moveTo(-0.4, 0.15); ctx.lineTo(0.1, 0.15); ctx.lineTo(0.5, 0.4); ctx.lineTo(0.5, -0.4); ctx.lineTo(0.1, -0.15); ctx.lineTo(-0.4, -0.15); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#c0394d'; circ(ctx, -0.45, 0, 0.18, '#c0394d', OUT, 0.04);
    if (ring > 0) { ctx.strokeStyle = 'rgba(255,220,120,' + ring + ')'; ctx.lineWidth = 0.05; for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.arc(0.5, 0, 0.3 * i + (1 - ring) * 0.6, -0.7, 0.7); ctx.stroke(); } }
  }
  function drawScale(ctx, p, pressed) {
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-1, -0.2, 2, 0.2);
    ctx.fillStyle = pressed ? '#c9d4de' : '#e8edf3'; ctx.fillRect(-0.9, pressed ? 0.0 : 0.02, 1.8, 0.14);
    circ(ctx, 0, -0.08, 0.06, pressed ? '#5fd3a8' : '#ff6b6b');
  }
  function drawAntigrav(ctx, p, t) {
    plate(ctx, p.w, p.h, '#2c4a5e', '#4aa3c7');
    ctx.fillStyle = 'rgba(120,220,255,.55)';
    const off = (t * 1.2) % 1;
    for (let k = 0; k < 4; k++) for (let i = 0; i < 3; i++) {
      const x = -1.1 + i * 1.1 + (k % 2) * 0.2, y = 0.3 + ((k + off) % 4) * 0.9;
      ctx.beginPath(); ctx.moveTo(x, y + 0.2); ctx.lineTo(x + 0.15, y); ctx.lineTo(x - 0.15, y); ctx.closePath(); ctx.fill();
    }
  }
  function drawPortal(ctx, p, t) {
    const idx = p.portalIdx || 0, hue = (idx >> 1) * 70 + 200;
    const r = p.def.r;
    const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.3);
    g.addColorStop(0, 'hsla(' + hue + ',90%,10%,1)'); g.addColorStop(0.6, 'hsla(' + hue + ',90%,45%,.9)'); g.addColorStop(1, 'hsla(' + hue + ',90%,60%,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.3, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(t * 2); ctx.strokeStyle = 'hsla(' + hue + ',100%,75%,.8)'; ctx.lineWidth = 0.06;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, 4.5); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, r * 0.45, 2, 5.8); ctx.stroke(); ctx.restore();
  }
  function drawTrash(ctx, p) {
    ctx.fillStyle = '#6b7a8d';
    ctx.beginPath(); ctx.moveTo(-0.7, 0.9); ctx.lineTo(0.7, 0.9); ctx.lineTo(0.55, -0.9); ctx.lineTo(-0.55, -0.9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-0.78, 0.9, 1.56, 0.12);
    ctx.strokeStyle = 'rgba(30,40,55,.7)'; ctx.lineWidth = 0.05;
    for (let x = -0.35; x <= 0.36; x += 0.23) { ctx.beginPath(); ctx.moveTo(x, 0.7); ctx.lineTo(x * 0.85, -0.7); ctx.stroke(); }
  }
  function drawMailbox(ctx, p) {
    ctx.fillStyle = '#5b6a7d'; ctx.fillRect(-0.08, -0.9, 0.16, 0.9);
    ctx.fillStyle = '#c0394d'; rr(ctx, 1.3, 0.85, 0.4); ctx.save(); ctx.translate(0, 0.45); rr(ctx, 1.3, 0.85, 0.4); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#1c2531'; ctx.fillRect(-0.35, 0.05, 0.7, 0.09); ctx.restore();
    ctx.fillStyle = '#ffd766'; ctx.fillRect(0.55, 0.45, 0.08, 0.4);
  }

  function drawGator(ctx, p, t, chomp) {
    const open = chomp > 0 ? 0.35 : 0.08 + Math.sin(t * 2) * 0.03;
    ctx.fillStyle = '#4f8a3c';
    ctx.beginPath(); ctx.moveTo(-1.3, -0.1); ctx.lineTo(-1.3, 0.15); ctx.quadraticCurveTo(-0.5, 0.45, 0.2, 0.35); ctx.lineTo(1.3, 0.22); ctx.lineTo(1.3, 0.05 + open * 0.3); ctx.lineTo(0.2, 0.05 + open * 0.3); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1.3, -0.1); ctx.lineTo(1.3, -0.05 - open); ctx.lineTo(1.3, -0.22 - open); ctx.lineTo(0.2, -0.35 - open * 0.8); ctx.quadraticCurveTo(-0.6, -0.4, -1.3, -0.1); ctx.fill();
    ctx.fillStyle = '#e8edf3';
    for (let x = 0.3; x < 1.3; x += 0.2) { ctx.beginPath(); ctx.moveTo(x, 0.05 + open * 0.3); ctx.lineTo(x + 0.06, 0.18 + open * 0.3); ctx.lineTo(x + 0.12, 0.05 + open * 0.3); ctx.fill(); }
    circ(ctx, 0.35, -0.3 - open * 0.6, 0.09, '#ffd766'); circ(ctx, 0.35, -0.3 - open * 0.6, 0.04, '#111');
    ctx.fillStyle = '#3f7230'; ctx.beginPath(); ctx.moveTo(-1.3, -0.1); ctx.lineTo(-1.9 - 0, -0.35); ctx.lineTo(-1.3, 0.1); ctx.fill();
  }
  function drawWheelMouse(ctx, p, spin, running) {
    circ(ctx, 0, 0, 1.0, 'rgba(30,40,55,.5)', '#8798ab', 0.09);
    ctx.save(); ctx.rotate(spin);
    ctx.strokeStyle = '#8798ab'; ctx.lineWidth = 0.05;
    for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * TAU / 8); ctx.beginPath(); ctx.moveTo(0, 0.12); ctx.lineTo(0, 1.0); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    circ(ctx, 0, 0, 0.1, '#d7e2ee');
    ctx.save(); ctx.translate(0, -0.78);
    ctx.fillStyle = '#9aa6b4'; ctx.beginPath(); ctx.ellipse(0, 0.1, 0.22, 0.14, 0, 0, TAU); ctx.fill();
    circ(ctx, 0.17, 0.15, 0.08, '#9aa6b4'); circ(ctx, 0.21, 0.17, 0.02, '#111');
    ctx.fillStyle = '#9aa6b4'; ctx.fillRect(-0.12 + Math.sin(spin * 6) * 0.05, -0.05, 0.05, 0.1);
    ctx.restore();
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-1.1, -1.1, 0.12, 2.2 * 0); ctx.fillRect(-1.1, -1.1, 2.2, 0.1 * 0);
    ctx.fillStyle = '#3b4a5c'; ctx.fillRect(-1.05, -1.1, 2.1, 0.1);
  }
  function drawMonkey(ctx, p, spin, on) {
    [-0.55, 0.55].forEach(x => {
      circ(ctx, x, -0.35, 0.42, null, '#c9d4de', 0.07);
      ctx.save(); ctx.translate(x, -0.35); ctx.rotate(-spin);
      ctx.strokeStyle = 'rgba(201,212,222,.7)'; ctx.lineWidth = 0.03;
      for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 4); ctx.beginPath(); ctx.moveTo(-0.4, 0); ctx.lineTo(0.4, 0); ctx.stroke(); ctx.restore(); }
      ctx.restore();
    });
    ctx.strokeStyle = '#c0394d'; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(-0.55, -0.35); ctx.lineTo(-0.1, 0.1); ctx.lineTo(0.55, -0.35); ctx.moveTo(-0.1, 0.1); ctx.lineTo(-0.15, 0.35); ctx.stroke();
    ctx.fillStyle = '#8c5d22'; ctx.beginPath(); ctx.ellipse(-0.1, 0.35, 0.22, 0.28, 0.2, 0, TAU); ctx.fill();
    circ(ctx, 0, 0.75, 0.22, '#8c5d22'); circ(ctx, 0.08, 0.72, 0.13, '#e8c79a'); circ(ctx, 0.12, 0.76, 0.03, '#111');
    circ(ctx, -0.12, 0.85, 0.1, '#8c5d22');
    ctx.strokeStyle = '#8c5d22'; ctx.lineWidth = 0.08; ctx.lineCap = 'round';
    const k = Math.sin(spin * 3) * 0.12;
    ctx.beginPath(); ctx.moveTo(-0.1, 0.25); ctx.lineTo(0.15 + k, -0.1); ctx.lineTo(0.5, -0.3 + k); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.1, 0.25); ctx.lineTo(-0.2 - k, -0.12); ctx.lineTo(-0.1 - k, -0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.15, 0.5); ctx.quadraticCurveTo(-0.7, 0.3, -0.6, 0.8); ctx.stroke();
    led(ctx, 0.85, 0.65, on);
  }
  function drawBat(ctx, p, t, fly) {
    const fl = fly ? Math.sin(t * 22) * 0.55 : 0.05;
    ctx.save(); if (!fly) ctx.scale(1, -1);
    ctx.fillStyle = '#3b2f4a';
    [-1, 1].forEach(s => {
      ctx.save(); ctx.scale(s, 1);
      ctx.beginPath(); ctx.moveTo(0.1, 0.05); ctx.quadraticCurveTo(0.5, 0.3 + fl, 0.8, 0.05 + fl * 0.6);
      ctx.quadraticCurveTo(0.65, -0.05, 0.55, -0.1); ctx.quadraticCurveTo(0.4, 0.0, 0.3, -0.12); ctx.quadraticCurveTo(0.2, -0.05, 0.1, -0.15); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    ctx.beginPath(); ctx.ellipse(0, -0.02, 0.16, 0.24, 0, 0, TAU); ctx.fill();
    circ(ctx, 0, 0.2, 0.14, '#4d3d62');
    ctx.beginPath(); ctx.moveTo(-0.12, 0.3); ctx.lineTo(-0.1, 0.45); ctx.lineTo(-0.02, 0.32); ctx.moveTo(0.12, 0.3); ctx.lineTo(0.1, 0.45); ctx.lineTo(0.02, 0.32); ctx.fill();
    circ(ctx, -0.05, 0.22, 0.025, fly ? '#ffd766' : '#111'); circ(ctx, 0.05, 0.22, 0.025, fly ? '#ffd766' : '#111');
    ctx.restore();
  }

  function drawBanana(ctx, p) {
    ctx.fillStyle = '#ffd93d'; ctx.beginPath(); ctx.moveTo(-0.55, -0.1); ctx.quadraticCurveTo(0, 0.28, 0.55, -0.1); ctx.quadraticCurveTo(0, 0.02, -0.55, -0.1); ctx.fill();
    ctx.strokeStyle = 'rgba(120,80,10,.7)'; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = '#ffe36b'; ctx.beginPath(); ctx.moveTo(-0.3, -0.1); ctx.quadraticCurveTo(-0.5, 0.1, -0.15, 0.12); ctx.quadraticCurveTo(-0.1, 0, -0.3, -0.1); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.3, -0.1); ctx.quadraticCurveTo(0.5, 0.1, 0.15, 0.12); ctx.quadraticCurveTo(0.1, 0, 0.3, -0.1); ctx.fill(); ctx.stroke();
  }
  function drawApple(ctx, p) {
    const r = p.def.r; const g = ctx.createRadialGradient(-r * 0.3, r * 0.3, r * 0.1, 0, 0, r * 1.1);
    g.addColorStop(0, '#ff8a7a'); g.addColorStop(1, '#c0212f'); circ(ctx, 0, 0, r, g, OUT, 0.04);
    ctx.strokeStyle = '#5a3a1c'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, r * 0.9); ctx.lineTo(0.05, r * 1.3); ctx.stroke();
    ctx.fillStyle = '#4fae3c'; ctx.beginPath(); ctx.ellipse(0.17, r * 1.15, 0.15, 0.07, 0.5, 0, TAU); ctx.fill();
  }
  function drawCarrot(ctx, p) {
    ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(-0.65, 0); ctx.lineTo(0.35, 0.17); ctx.lineTo(0.35, -0.17); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = '#4fae3c'; [[-0.1, 0.9], [0, 0], [0.1, -0.9]].forEach(([a, k]) => { ctx.save(); ctx.translate(0.35, 0); ctx.rotate(a * 1.5); ctx.beginPath(); ctx.ellipse(0.2, 0, 0.22, 0.07, 0, 0, TAU); ctx.fill(); ctx.restore(); });
  }
  function drawFishbowl(ctx, p, t) {
    ctx.fillStyle = 'rgba(120,190,235,.35)'; circ(ctx, 0, 0.05, 0.52, 'rgba(120,190,235,.35)', 'rgba(210,235,250,.9)', 0.05);
    ctx.fillStyle = 'rgba(80,160,230,.45)'; ctx.fillRect(-0.45, -0.45, 0.9, 0.5);
    ctx.save(); ctx.translate(Math.sin(t * 1.5) * 0.15, -0.1); ctx.fillStyle = '#ff8a2a';
    ctx.beginPath(); ctx.ellipse(0, 0, 0.17, 0.1, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-0.15, 0); ctx.lineTo(-0.28, 0.08); ctx.lineTo(-0.28, -0.08); ctx.fill(); circ(ctx, 0.08, 0.02, 0.02, '#111'); ctx.restore();
    ctx.fillStyle = '#c9d4de'; ctx.fillRect(-0.4, -p.h / 2, 0.8, 0.08);
  }
  function drawPlant(ctx, p) {
    ctx.fillStyle = '#b5532f'; ctx.beginPath(); ctx.moveTo(-0.4, 0.05); ctx.lineTo(0.4, 0.05); ctx.lineTo(0.28, -0.6); ctx.lineTo(-0.28, -0.6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.stroke(); ctx.fillStyle = '#8f3f22'; ctx.fillRect(-0.45, 0.0, 0.9, 0.12);
    ctx.fillStyle = '#3f9a3c';
    [[-0.3, 0.45, -0.6], [0, 0.6, 0], [0.3, 0.45, 0.6], [-0.15, 0.3, -0.2], [0.15, 0.3, 0.2]].forEach(([x, y, a]) => { ctx.save(); ctx.translate(x * 0.6, 0.15); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, y * 0.6, 0.12, y * 0.55, 0, 0, TAU); ctx.fill(); ctx.restore(); });
  }
  function drawPiano(ctx, p) {
    plate(ctx, p.w, p.h, '#111418', '#2a313c');
    ctx.fillStyle = '#f4f1e8'; ctx.fillRect(-1.45, -0.05, 2.9, 0.38);
    ctx.fillStyle = '#111'; for (let i = 0; i < 14; i++) { if ([2, 6, 9, 13].indexOf(i) < 0) ctx.fillRect(-1.45 + i * 0.207 + 0.15, 0.08, 0.12, 0.25); }
    ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.02; for (let i = 1; i < 14; i++) { ctx.beginPath(); ctx.moveTo(-1.45 + i * 0.207, -0.05); ctx.lineTo(-1.45 + i * 0.207, 0.33); ctx.stroke(); }
    ctx.fillStyle = '#111418'; ctx.fillRect(-1.5, -p.h / 2, 0.15, 0.2); ctx.fillRect(1.35, -p.h / 2, 0.15, 0.2);
  }
  function drawDrum(ctx, p) {
    const w = p.w, h = p.h;
    ctx.fillStyle = '#c0394d'; ctx.fillRect(-w / 2, -h / 2, w, h * 0.7);
    ctx.fillStyle = '#e8edf3'; ctx.beginPath(); ctx.ellipse(0, h * 0.2, w / 2, 0.16, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.strokeStyle = '#ffd766'; ctx.lineWidth = 0.04; for (let x = -w / 2 + 0.2; x < w / 2; x += 0.3) { ctx.beginPath(); ctx.moveTo(x, h * 0.2); ctx.lineTo(x + 0.15, -h / 2); ctx.stroke(); }
  }
  function drawCymbals(ctx, p, ring) {
    ctx.save(); ctx.rotate(Math.sin(ring * 40) * ring * 0.15);
    const g = ctx.createLinearGradient(-0.6, 0, 0.6, 0); g.addColorStop(0, '#a8791f'); g.addColorStop(0.5, '#ffe08a'); g.addColorStop(1, '#a8791f');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0.3, 0.6, 0.14, -0.15, 0, TAU); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -0.1, 0.6, 0.14, 0.15, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-0.04, -0.5, 0.08, 0.2); ctx.fillRect(-0.3, -0.5, 0.6, 0.06);
  }
  function drawGift(ctx, p) {
    plate(ctx, p.w, p.h, '#2f6bd0', '#5a9aff');
    ctx.fillStyle = '#ffd766'; ctx.fillRect(-0.09, -p.h / 2, 0.18, p.h); ctx.fillRect(-p.w / 2, -0.09, p.w, 0.18);
    ctx.beginPath(); ctx.ellipse(-0.18, p.h / 2 + 0.08, 0.2, 0.12, 0.5, 0, TAU); ctx.ellipse(0.18, p.h / 2 + 0.08, 0.2, 0.12, -0.5, 0, TAU); ctx.fill();
  }
  function drawToast(ctx, p) {
    ctx.fillStyle = '#d9a35a'; rr(ctx, 0.75, 0.18, 0.06); ctx.fill(); ctx.strokeStyle = 'rgba(80,45,10,.7)'; ctx.lineWidth = 0.03; ctx.stroke();
  }
  function drawArrow(ctx, p) {
    ctx.fillStyle = '#8c5d22'; ctx.fillRect(-0.58, -0.025, 1.0, 0.05);
    ctx.fillStyle = '#c9d4de'; ctx.beginPath(); ctx.moveTo(0.42, 0.08); ctx.lineTo(0.62, 0); ctx.lineTo(0.42, -0.08); ctx.fill();
    ctx.fillStyle = '#d9435a'; ctx.beginPath(); ctx.moveTo(-0.58, 0); ctx.lineTo(-0.42, 0.09); ctx.lineTo(-0.38, 0); ctx.lineTo(-0.42, -0.09); ctx.fill();
  }
  function drawPulse(ctx, p, t) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    circ(ctx, 0, 0, 0.3, 'rgba(122,255,208,.35)'); circ(ctx, 0, 0, 0.14, 'rgba(210,255,240,.95)'); ctx.restore();
  }
  function drawDoll(ctx, p) {
    ctx.strokeStyle = '#c9d4de'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0, -0.65); for (let i = 0; i < 4; i++) ctx.lineTo(i % 2 ? -0.12 : 0.12, -0.65 + (i + 1) * 0.12); ctx.stroke();
    ctx.fillStyle = '#ff7ab6'; ctx.beginPath(); ctx.moveTo(-0.28, -0.15); ctx.lineTo(0.28, -0.15); ctx.lineTo(0.18, 0.3); ctx.lineTo(-0.18, 0.3); ctx.closePath(); ctx.fill();
    circ(ctx, 0, 0.45, 0.2, '#ffd9a8', OUT, 0.03); circ(ctx, -0.07, 0.48, 0.025, '#111'); circ(ctx, 0.07, 0.48, 0.025, '#111');
    ctx.fillStyle = '#6ba8ff'; ctx.beginPath(); ctx.moveTo(-0.2, 0.55); ctx.lineTo(0, 0.78); ctx.lineTo(0.2, 0.55); ctx.fill();
  }

  /* ================= Sandbox: seres vivos rediseñados ================= */
  function blinkAt(p, t) { return ((t + (p.uid || 0) * 1.7) % 3.4) < 0.12; }
  function limb(ctx, x, y, ang, len, w, col) {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ang) * len, y - Math.cos(ang) * len); ctx.stroke();
  }
  function eyeDraw(ctx, x, y, r, look, blink, col) {
    if (blink) {
      ctx.strokeStyle = '#1c2531'; ctx.lineWidth = r * 0.35;
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke(); return;
    }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.15, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.55)'; ctx.lineWidth = r * 0.2; ctx.stroke();
    ctx.fillStyle = col || '#1c2531'; ctx.beginPath(); ctx.arc(x + look * r * 0.35, y, r * 0.58, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + look * r * 0.35 + r * 0.2, y + r * 0.22, r * 0.2, 0, TAU); ctx.fill();
  }
  function shade(ctx, x0, y0, x1, y1, c0, c1) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g;
  }

  function drawMel2(ctx, p, t) {
    const st = p.state || {}, mv = p.npcMoving ? 1 : 0, dir = p.dir >= 0 ? 1 : -1;
    const ph = t * 11, sw = Math.sin(ph) * mv, bob = Math.abs(Math.cos(ph)) * 0.035 * mv, stun = st.stun > 0;
    ctx.save(); ctx.scale(dir, 1); ctx.translate(0, bob); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    /* brazo trasero */
    limb(ctx, -0.02, 0.14, -sw * 0.75 - 0.12, 0.33, 0.1, '#a88a2c');
    circ(ctx, -0.02 + Math.sin(-sw * 0.75 - 0.12) * 0.33, 0.14 - Math.cos(-sw * 0.75 - 0.12) * 0.33, 0.06, '#d9a077');
    /* piernas con zapatos */
    [[-1, '#222c47'], [1, '#33426b']].forEach(([s, c]) => {
      const a = s * sw * 0.7, fx = -0.02 + Math.sin(a) * 0.4, fy = -0.2 - Math.cos(a) * 0.4;
      limb(ctx, -0.02, -0.2, a, 0.4, 0.15, c);
      ctx.fillStyle = '#4a2f1d'; ctx.beginPath(); ctx.ellipse(fx + 0.06, fy - 0.02, 0.14, 0.075, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(10,16,24,.5)'; ctx.lineWidth = 0.03; ctx.stroke();
    });
    /* torso */
    ctx.fillStyle = shade(ctx, -0.25, 0.3, 0.25, -0.3, '#f4d95e', '#c9a83a');
    ctx.beginPath(); ctx.ellipse(0, 0.02, 0.26, 0.29, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(60,45,10,.55)'; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = '#3a4a78'; ctx.beginPath(); ctx.ellipse(0, -0.15, 0.26, 0.14, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#26324d'; ctx.fillRect(-0.26, -0.18, 0.52, 0.045);
    ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.moveTo(-0.08, 0.28); ctx.lineTo(0.06, 0.1); ctx.lineTo(0.16, 0.27); ctx.closePath(); ctx.fill();
    /* brazo delantero */
    const fa = sw * 0.75 + 0.12;
    limb(ctx, 0.02, 0.14, fa, 0.33, 0.105, '#d9b43f');
    circ(ctx, 0.02 + Math.sin(fa) * 0.33, 0.14 - Math.cos(fa) * 0.33, 0.065, '#e8b58c', 'rgba(10,16,24,.4)', 0.025);
    /* cabeza */
    ctx.fillStyle = shade(ctx, -0.2, 0.7, 0.25, 0.2, '#ffd9b3', '#e8aa80');
    ctx.beginPath(); ctx.arc(0.03, 0.42, 0.25, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(80,40,10,.5)'; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = '#d99a72'; ctx.beginPath(); ctx.arc(-0.2, 0.4, 0.06, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.arc(0.03, 0.42, 0.265, 0.12 * Math.PI, 0.95 * Math.PI); ctx.lineTo(0.03, 0.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.08, 0.66); ctx.lineTo(0.22, 0.78); ctx.lineTo(0.2, 0.62); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0.3, 0.38, 0.08, 0, TAU); ctx.fillStyle = '#f0a98a'; ctx.fill();
    if (stun) {
      ctx.strokeStyle = '#1c2531'; ctx.lineWidth = 0.035;
      ctx.beginPath(); ctx.moveTo(0.1, 0.5); ctx.lineTo(0.22, 0.4); ctx.moveTo(0.22, 0.5); ctx.lineTo(0.1, 0.4); ctx.stroke();
      circ(ctx, 0.16, 0.27, 0.04, '#7a2f2f');
      ctx.fillStyle = '#ffd766';
      for (let i = 0; i < 3; i++) { const a = t * 6 + i * 2.1; circ(ctx, 0.03 + Math.cos(a) * 0.3, 0.74 + Math.sin(a) * 0.06, 0.04, '#ffd766'); }
    } else {
      eyeDraw(ctx, 0.15, 0.47, 0.068, 1, blinkAt(p, t));
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(0.08, 0.56); ctx.lineTo(0.22, 0.58); ctx.stroke();
      ctx.strokeStyle = '#8a3a2a'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(0.17, 0.33, 0.07, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    }
    ctx.restore();
  }

  function drawMouse2(ctx, p, t) {
    const st = p.state || {}, mv = p.npcMoving ? 1 : 0, dir = p.dir >= 0 ? 1 : -1, ph = t * 16;
    ctx.save(); ctx.scale(dir, 1); ctx.lineCap = 'round';
    ctx.translate(0, Math.abs(Math.sin(ph)) * 0.03 * mv - 0.04);
    ctx.strokeStyle = '#d9a3b0'; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(-0.34, -0.02); ctx.bezierCurveTo(-0.62, 0.02 + Math.sin(t * 5) * 0.08, -0.72, 0.28, -0.52, 0.4 + Math.sin(t * 5) * 0.05); ctx.stroke();
    ctx.fillStyle = '#c98f9d';
    [[-0.18, 0], [0.18, Math.PI]].forEach(([x, o]) => { ctx.beginPath(); ctx.ellipse(x + Math.sin(ph + o) * 0.07 * mv, -0.28, 0.09, 0.045, 0, 0, TAU); ctx.fill(); });
    ctx.fillStyle = shade(ctx, 0, 0.3, 0, -0.3, '#b9c4d0', '#8895a5');
    ctx.beginPath(); ctx.ellipse(-0.04, -0.03, 0.38, 0.26, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(30,40,55,.55)'; ctx.lineWidth = 0.035; ctx.stroke();
    ctx.fillStyle = '#e8edf3'; ctx.beginPath(); ctx.ellipse(0, -0.12, 0.26, 0.12, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = shade(ctx, 0, 0.3, 0, -0.2, '#c4cdd8', '#8e9bab');
    ctx.beginPath(); ctx.moveTo(0.25, 0.2); ctx.quadraticCurveTo(0.55, 0.09, 0.6, -0.03); ctx.quadraticCurveTo(0.45, -0.15, 0.22, -0.16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(30,40,55,.55)'; ctx.stroke();
    circ(ctx, 0.12, 0.27, 0.15, '#aab5c2', 'rgba(30,40,55,.5)', 0.03);
    circ(ctx, 0.12, 0.27, 0.095, '#eaa7b8');
    circ(ctx, 0.61, -0.01, 0.05, '#e58a9b');
    eyeDraw(ctx, 0.35, 0.08, 0.055, 1, blinkAt(p, t), '#101820');
    ctx.strokeStyle = 'rgba(235,240,245,.8)'; ctx.lineWidth = 0.02;
    [[0.1, 0.06], [0.0, 0], [-0.1, -0.06]].forEach(([a]) => { ctx.beginPath(); ctx.moveTo(0.5, 0.0); ctx.lineTo(0.78, 0.0 + a); ctx.stroke(); });
    ctx.restore();
  }

  function drawCat2(ctx, p, t) {
    const st = p.state || {}, mv = p.npcMoving ? 1 : 0, dir = p.dir >= 0 ? 1 : -1, ph = t * 13, scare = st.scare > 0;
    ctx.save(); ctx.scale(dir, 1); ctx.lineCap = 'round'; ctx.translate(0, Math.abs(Math.sin(ph)) * 0.025 * mv);
    ctx.strokeStyle = shade(ctx, -0.9, 0, -0.4, 0.5, '#c8741f', '#f0a24a'); ctx.lineWidth = 0.14;
    ctx.beginPath(); ctx.moveTo(-0.5, 0.0); ctx.bezierCurveTo(-0.9, 0.05, -0.85 + Math.sin(t * 3) * 0.08, 0.5, -0.55, 0.55 + Math.sin(t * 3) * 0.05); ctx.stroke();
    ctx.strokeStyle = '#4a2a10'; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(-0.62, 0.52); ctx.lineTo(-0.55, 0.55); ctx.stroke();
    [[-0.34, 0], [-0.14, Math.PI], [0.2, Math.PI], [0.4, 0]].forEach(([x, o], i) => {
      const sx = Math.sin(ph + o) * 0.11 * mv;
      ctx.fillStyle = i < 2 ? '#b5651c' : '#d98a2f';
      ctx.fillRect(x - 0.055 + sx, -0.43, 0.11, 0.22);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + sx, -0.41, 0.08, 0.04, 0, 0, TAU); ctx.fill();
    });
    ctx.fillStyle = shade(ctx, 0, 0.3, 0, -0.3, '#f6ae58', '#d6811f');
    ctx.beginPath(); ctx.ellipse(-0.02, -0.06, 0.52, 0.29, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,45,10,.55)'; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = '#fff3df'; ctx.beginPath(); ctx.ellipse(0.02, -0.18, 0.34, 0.12, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(110,50,10,.5)'; ctx.lineWidth = 0.05;
    [-0.3, -0.12, 0.06].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 0.2); ctx.quadraticCurveTo(x + 0.06, 0.08, x, 0.0); ctx.stroke(); });
    ctx.fillStyle = shade(ctx, 0.3, 0.4, 0.7, -0.1, '#f8b866', '#e0892c');
    ctx.beginPath(); ctx.arc(0.5, 0.1, 0.27, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(90,45,10,.55)'; ctx.lineWidth = 0.04; ctx.stroke();
    ctx.fillStyle = '#d6811f';
    ctx.beginPath(); ctx.moveTo(0.3, 0.28); ctx.lineTo(0.33, 0.56); ctx.lineTo(0.52, 0.34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.54, 0.34); ctx.lineTo(0.7, 0.55); ctx.lineTo(0.74, 0.24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f2a0b0'; ctx.beginPath(); ctx.moveTo(0.35, 0.3); ctx.lineTo(0.36, 0.48); ctx.lineTo(0.47, 0.34); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.57, 0.35); ctx.lineTo(0.67, 0.48); ctx.lineTo(0.69, 0.3); ctx.closePath(); ctx.fill();
    const bl = blinkAt(p, t);
    [[0.44, 0.15], [0.62, 0.13]].forEach(([x, y]) => {
      if (bl) { ctx.strokeStyle = '#2a1a08'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(x - 0.07, y); ctx.lineTo(x + 0.07, y); ctx.stroke(); return; }
      ctx.fillStyle = scare ? '#ffffff' : '#c9e65a'; ctx.beginPath(); ctx.ellipse(x, y, 0.075, scare ? 0.1 : 0.085, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(40,30,5,.6)'; ctx.lineWidth = 0.025; ctx.stroke();
      ctx.fillStyle = '#10140a'; ctx.beginPath(); ctx.ellipse(x + 0.015, y, scare ? 0.05 : 0.022, 0.07, 0, 0, TAU); ctx.fill();
    });
    ctx.fillStyle = '#e58a9b'; ctx.beginPath(); ctx.moveTo(0.69, 0.06); ctx.lineTo(0.76, 0.06); ctx.lineTo(0.725, 0.01); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6a3a1c'; ctx.lineWidth = 0.025;
    ctx.beginPath(); ctx.moveTo(0.725, 0.01); ctx.lineTo(0.725, -0.03); ctx.moveTo(0.725, -0.03); ctx.quadraticCurveTo(0.68, -0.07, 0.65, -0.03); ctx.moveTo(0.725, -0.03); ctx.quadraticCurveTo(0.77, -0.07, 0.8, -0.03); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.02;
    [[0.1, 0.05], [0, 0], [-0.1, -0.05]].forEach(([a]) => { ctx.beginPath(); ctx.moveTo(0.7, 0.03); ctx.lineTo(1.0, 0.03 + a); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0.35, 0.03); ctx.lineTo(0.08, 0.03 + a); ctx.stroke(); });
    ctx.restore();
  }

  function drawGator2(ctx, p, t, chomp) {
    const open = chomp > 0 ? 0.5 : 0.1 + Math.sin(t * 2) * 0.03;
    ctx.save(); ctx.lineJoin = 'round';
    const body = shade(ctx, 0, 0.45, 0, -0.5, '#6fb04a', '#3c7a2c');
    ctx.fillStyle = '#3c7a2c';
    [[-0.7, -0.35], [0.2, -0.38]].forEach(([x, y]) => { ctx.fillRect(x - 0.12, y - 0.12, 0.24, 0.3); ctx.fillStyle = '#e8edf3'; ctx.fillRect(x - 0.1, y - 0.14, 0.05, 0.06); ctx.fillRect(x, y - 0.14, 0.05, 0.06); ctx.fillStyle = '#3c7a2c'; });
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-1.9, -0.05); ctx.quadraticCurveTo(-1.5, 0.1, -1.0, 0.28); ctx.lineTo(0.35, 0.3); ctx.lineTo(0.35, -0.3); ctx.lineTo(-1.0, -0.32); ctx.quadraticCurveTo(-1.5, -0.2, -1.9, -0.05); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,50,15,.6)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#c9e39a'; ctx.beginPath(); ctx.moveTo(-1.0, -0.32); ctx.lineTo(0.35, -0.3); ctx.lineTo(0.3, -0.1); ctx.quadraticCurveTo(-0.5, -0.2, -1.0, -0.12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2d5e22';
    for (let i = 0; i < 9; i++) { const x = -1.6 + i * 0.22; ctx.beginPath(); ctx.moveTo(x, 0.12 + (i < 3 ? -0.06 : 0.12)); ctx.lineTo(x + 0.08, 0.36 + (i < 3 ? -0.2 + i * 0.03 : 0)); ctx.lineTo(x + 0.18, 0.2 + (i < 3 ? -0.08 : 0.1)); ctx.closePath(); ctx.fill(); }
    /* mandíbula inferior */
    ctx.save(); ctx.translate(0.3, -0.05); ctx.rotate(-open * 0.5);
    ctx.fillStyle = shade(ctx, 0, 0, 0, -0.4, '#5fa23f', '#3f7f2f');
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(1.0, -0.05); ctx.lineTo(1.0, -0.2); ctx.lineTo(0, -0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9556a'; ctx.beginPath(); ctx.moveTo(0.05, 0.0); ctx.lineTo(0.95, -0.04); ctx.lineTo(0.95, -0.08); ctx.lineTo(0.05, -0.06); ctx.fill();
    ctx.fillStyle = '#fff'; for (let x = 0.15; x < 1.0; x += 0.16) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 0.04, 0.12); ctx.lineTo(x + 0.08, 0); ctx.fill(); }
    ctx.restore();
    /* cabeza superior */
    ctx.save(); ctx.translate(0.3, 0.0); ctx.rotate(open * 0.3);
    ctx.fillStyle = shade(ctx, 0, 0.4, 0, -0.1, '#7cc055', '#4a8b36');
    ctx.beginPath(); ctx.moveTo(0, -0.05); ctx.lineTo(0, 0.34); ctx.quadraticCurveTo(0.5, 0.36, 1.0, 0.22); ctx.lineTo(1.05, 0.12); ctx.lineTo(1.0, -0.04); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; for (let x = 0.2; x < 1.0; x += 0.16) { ctx.beginPath(); ctx.moveTo(x, -0.02); ctx.lineTo(x + 0.04, -0.14); ctx.lineTo(x + 0.08, -0.02); ctx.fill(); }
    circ(ctx, 0.95, 0.17, 0.035, '#1c3010');
    ctx.fillStyle = '#4a8b36'; ctx.beginPath(); ctx.arc(0.32, 0.36, 0.17, 0, Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe36b'; ctx.beginPath(); ctx.ellipse(0.34, 0.38, 0.09, 0.075, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(0.36, 0.38, 0.025, 0.07, 0, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawBat2(ctx, p, t, fly) {
    const fl = fly ? Math.sin(t * 22) : 0.1;
    ctx.save(); if (!fly) ctx.scale(1, -1);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    [-1, 1].forEach(s => {
      ctx.save(); ctx.scale(s, 1);
      const tipx = 0.85, tipy = 0.08 + fl * 0.4;
      ctx.fillStyle = shade(ctx, 0.1, 0.2, 0.85, 0, '#4a3a63', '#2e2342');
      ctx.beginPath(); ctx.moveTo(0.1, 0.05);
      ctx.quadraticCurveTo(0.45, 0.3 + fl * 0.35, tipx, tipy);
      ctx.quadraticCurveTo(0.75, -0.02 + fl * 0.1, 0.66, -0.12);
      ctx.quadraticCurveTo(0.52, -0.02 + fl * 0.05, 0.42, -0.16);
      ctx.quadraticCurveTo(0.3, -0.04, 0.2, -0.2);
      ctx.quadraticCurveTo(0.1, -0.1, 0.08, -0.16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(20,12,35,.8)'; ctx.lineWidth = 0.035; ctx.stroke();
      ctx.strokeStyle = '#1b1230'; ctx.lineWidth = 0.03;
      [[0.66, -0.12], [0.42, -0.16], [0.2, -0.2]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(0.12, 0.04); ctx.lineTo(x, y + fl * (x > 0.5 ? 0.08 : 0.02)); ctx.stroke(); });
      ctx.restore();
    });
    ctx.fillStyle = shade(ctx, 0, 0.3, 0, -0.3, '#5d4a7d', '#3a2c52');
    ctx.beginPath(); ctx.ellipse(0, -0.04, 0.17, 0.26, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7a6a98'; ctx.beginPath(); ctx.ellipse(0, -0.08, 0.1, 0.15, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5d4a7d'; ctx.beginPath(); ctx.arc(0, 0.22, 0.15, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-0.13, 0.3); ctx.lineTo(-0.12, 0.5); ctx.lineTo(-0.03, 0.34); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.13, 0.3); ctx.lineTo(0.12, 0.5); ctx.lineTo(0.03, 0.34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e8a0c0'; ctx.beginPath(); ctx.moveTo(-0.11, 0.32); ctx.lineTo(-0.11, 0.44); ctx.lineTo(-0.05, 0.34); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0.11, 0.32); ctx.lineTo(0.11, 0.44); ctx.lineTo(0.05, 0.34); ctx.fill();
    const eye = fly ? '#ffd766' : '#10161f';
    circ(ctx, -0.055, 0.24, 0.03, eye); circ(ctx, 0.055, 0.24, 0.03, eye);
    if (fly) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-0.04, 0.15); ctx.lineTo(-0.025, 0.1); ctx.lineTo(-0.01, 0.15); ctx.moveTo(0.01, 0.15); ctx.lineTo(0.025, 0.1); ctx.lineTo(0.04, 0.15); ctx.fill(); }
    ctx.restore();
  }

  function drawMonkey2(ctx, p, spin, on) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [-0.62, 0.62].forEach(x => {
      circ(ctx, x, -0.4, 0.42, null, '#222c3a', 0.09);
      circ(ctx, x, -0.4, 0.42, null, '#c9d4de', 0.04);
      ctx.save(); ctx.translate(x, -0.4); ctx.rotate(-spin);
      ctx.strokeStyle = 'rgba(201,212,222,.75)'; ctx.lineWidth = 0.025;
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); ctx.beginPath(); ctx.moveTo(-0.4, 0); ctx.lineTo(0.4, 0); ctx.stroke(); ctx.restore(); }
      ctx.restore();
      circ(ctx, x, -0.4, 0.05, '#8798ab');
    });
    ctx.strokeStyle = '#d9435a'; ctx.lineWidth = 0.07;
    ctx.beginPath(); ctx.moveTo(-0.62, -0.4); ctx.lineTo(-0.15, 0.08); ctx.lineTo(0.62, -0.4); ctx.moveTo(-0.15, 0.08); ctx.lineTo(-0.2, 0.3); ctx.moveTo(0.4, 0.2); ctx.lineTo(0.55, 0.15); ctx.lineTo(0.62, -0.4); ctx.stroke();
    ctx.fillStyle = '#2a2f38'; ctx.fillRect(-0.33, 0.28, 0.28, 0.07);
    /* mono */
    const fur = '#8c5a2b', furD = '#6b4220';
    ctx.strokeStyle = furD; ctx.lineWidth = 0.1;
    const k = Math.sin(spin * 2.2) * 0.12;
    ctx.beginPath(); ctx.moveTo(-0.15, 0.38); ctx.lineTo(0.0 + k, 0.1); ctx.lineTo(-0.1 + k * 1.5, -0.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.15, 0.38); ctx.lineTo(0.12 - k, 0.12); ctx.lineTo(0.1 - k * 1.5, -0.12); ctx.stroke();
    ctx.strokeStyle = fur; ctx.lineWidth = 0.11;
    ctx.beginPath(); ctx.moveTo(-0.55, 0.55); ctx.bezierCurveTo(-1.0, 0.45, -0.95, 0.95, -0.7, 0.9); ctx.stroke();
    ctx.fillStyle = shade(ctx, -0.3, 0.8, 0.2, 0.3, '#a8703a', fur);
    ctx.beginPath(); ctx.ellipse(-0.13, 0.55, 0.26, 0.32, 0.25, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8c79a'; ctx.beginPath(); ctx.ellipse(-0.08, 0.5, 0.15, 0.2, 0.25, 0, TAU); ctx.fill();
    ctx.strokeStyle = fur; ctx.lineWidth = 0.09;
    ctx.beginPath(); ctx.moveTo(-0.05, 0.7); ctx.lineTo(0.25, 0.4 + k * 0.5); ctx.lineTo(0.5, 0.18); ctx.stroke();
    circ(ctx, 0.5, 0.18, 0.06, '#e8c79a');
    ctx.fillStyle = '#a8703a'; ctx.beginPath(); ctx.arc(0.0, 0.92, 0.26, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(40,20,5,.5)'; ctx.lineWidth = 0.035; ctx.stroke();
    circ(ctx, -0.22, 0.97, 0.11, '#a8703a', 'rgba(40,20,5,.5)', 0.03); circ(ctx, -0.22, 0.97, 0.06, '#e8a8a0');
    circ(ctx, 0.2, 0.99, 0.1, '#a8703a'); circ(ctx, 0.2, 0.99, 0.055, '#e8a8a0');
    ctx.fillStyle = '#f0d3a8'; ctx.beginPath(); ctx.ellipse(0.1, 0.87, 0.17, 0.15, 0, 0, TAU); ctx.fill();
    eyeDraw(ctx, 0.04, 0.95, 0.045, 1, ((spin * 0.3) % 4) < 0.1);
    eyeDraw(ctx, 0.17, 0.95, 0.045, 1, false);
    ctx.strokeStyle = '#6a3a1c'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.arc(0.11, 0.82, 0.06, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    led(ctx, 0.9, 0.7, on);
    ctx.restore();
  }

  function drawWheelMouse2(ctx, p, spin, on) {
    ctx.save(); ctx.lineCap = 'round';
    ctx.fillStyle = '#3b4a5c';
    ctx.beginPath(); ctx.moveTo(-1.05, -1.1); ctx.lineTo(0, -0.05); ctx.lineTo(1.05, -1.1); ctx.lineTo(0.9, -1.1); ctx.lineTo(0, -0.2); ctx.lineTo(-0.9, -1.1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a3442'; ctx.fillRect(-1.1, -1.1, 2.2, 0.1);
    circ(ctx, 0, 0, 1.0, 'rgba(25,35,50,.45)', '#9aa8b8', 0.08);
    circ(ctx, 0, 0, 0.88, null, 'rgba(200,215,230,.35)', 0.03);
    ctx.save(); ctx.rotate(spin * (on ? 1 : 0.2));
    ctx.strokeStyle = '#aab7c6'; ctx.lineWidth = 0.035;
    for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * TAU / 12); ctx.beginPath(); ctx.moveTo(0, 0.14); ctx.lineTo(0, 0.94); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    circ(ctx, 0, 0, 0.1, '#d7e2ee', OUT, 0.03);
    const run = on ? 1 : 0, ph = spin * 4;
    ctx.save(); ctx.translate(0, -0.7); ctx.lineJoin = 'round';
    ctx.strokeStyle = '#e29db0'; ctx.lineWidth = 0.045;
    ctx.beginPath(); ctx.moveTo(-0.2, 0.0); ctx.bezierCurveTo(-0.45, 0.02, -0.5, 0.2, -0.38 + Math.sin(ph) * 0.04, 0.26); ctx.stroke();
    ctx.fillStyle = '#d9a3b0';
    [[-0.1, 0], [0.12, Math.PI]].forEach(([x, o]) => { ctx.beginPath(); ctx.ellipse(x + Math.sin(ph * 2 + o) * 0.08 * run, -0.1 + Math.max(0, Math.cos(ph * 2 + o)) * 0.04 * run, 0.07, 0.035, 0, 0, TAU); ctx.fill(); });
    ctx.fillStyle = shade(ctx, 0, 0.3, 0, -0.1, '#dfe5ec', '#aab5c2');
    ctx.beginPath(); ctx.ellipse(0, 0.1, 0.27, 0.19, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(30,40,55,.5)'; ctx.lineWidth = 0.03; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0.26, 0.14, 0.15, 0.12, 0, 0, TAU); ctx.fill(); ctx.stroke();
    circ(ctx, 0.05, 0.27, 0.1, '#c4cdd8', 'rgba(30,40,55,.5)', 0.025); circ(ctx, 0.05, 0.27, 0.06, '#eaa7b8');
    circ(ctx, 0.38, 0.14, 0.035, '#e58a9b'); circ(ctx, 0.31, 0.18, 0.03, '#101820'); circ(ctx, 0.32, 0.19, 0.01, '#fff');
    ctx.restore();
    ctx.restore();
  }

  /* ============ enchufe con interruptor y linterna con botón ============ */
  function drawOutlet2(ctx, p, on, used) {
    plate(ctx, p.w, p.h, '#cfd7e1', '#f0f4f9');
    ctx.fillStyle = '#2b3543';
    ctx.beginPath(); ctx.arc(-0.16, 0.08, 0.075, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(0.16, 0.08, 0.075, 0, TAU); ctx.fill();
    ctx.fillRect(-0.12, -0.28, 0.24, 0.16);
    circ(ctx, 0, -0.02, 0.04, used ? '#ffb547' : (on ? '#5fd3a8' : '#8794a4'));
  }
  function drawSwitchOutlet(ctx, p, on, used) {
    plate(ctx, p.w, p.h, '#cfd7e1', '#eef3f9');
    ctx.fillStyle = '#2b3543';
    ctx.fillRect(-0.2, 0.2, 0.05, 0.16); ctx.fillRect(0.15, 0.2, 0.05, 0.16);
    circ(ctx, 0, 0.14, 0.04, '#2b3543');
    ctx.fillStyle = '#9fadbd'; rr(ctx, 0.5, 0.3, 0.12); ctx.save(); ctx.translate(0, -0.22); rr(ctx, 0.5, 0.3, 0.12); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,24,.5)'; ctx.lineWidth = 0.03; ctx.stroke(); ctx.restore();
    ctx.fillStyle = on ? '#5fd3a8' : '#4a5668';
    ctx.save(); ctx.translate(on ? 0.1 : -0.1, -0.22); rr(ctx, 0.22, 0.22, 0.09); ctx.fill(); ctx.restore();
    circ(ctx, -p.w / 2 + 0.14, p.h / 2 - 0.14, 0.05, on ? (used ? '#ffb547' : '#5fd3a8') : '#8a97a6');
  }
  function drawFlashlight2(ctx, p, on, press) {
    const g = ctx.createLinearGradient(0, p.h / 2, 0, -p.h / 2); g.addColorStop(0, '#2f3b2f'); g.addColorStop(1, '#6d8060');
    ctx.fillStyle = g; rr(ctx, p.w - 0.2, p.h * 0.7, 0.1); ctx.fill();
    ctx.strokeStyle = 'rgba(20,28,20,.65)'; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.fillStyle = '#2a3442'; ctx.beginPath(); ctx.moveTo(p.w / 2 - 0.35, 0.25); ctx.lineTo(p.w / 2 + 0.02, 0.4); ctx.lineTo(p.w / 2 + 0.02, -0.4); ctx.lineTo(p.w / 2 - 0.35, -0.25); ctx.closePath(); ctx.fill();
    const lg = ctx.createRadialGradient(p.w / 2 - 0.04, 0, 0.02, p.w / 2 - 0.04, 0, 0.36);
    lg.addColorStop(0, on ? '#fffbe6' : '#9aa6b0'); lg.addColorStop(1, on ? '#ffd766' : '#5b6a7c');
    ctx.fillStyle = lg; ctx.beginPath(); ctx.ellipse(p.w / 2 - 0.04, 0, 0.12, 0.32, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-p.w / 2 + 0.15, 0.1); ctx.lineTo(0.1, 0.1); ctx.stroke();
    /* botón superior */
    const by = p.h / 2 - 0.02 - (press > 0 ? 0.06 : 0);
    ctx.fillStyle = '#7a1f2a'; ctx.fillRect(-0.28, p.h / 2 - 0.12, 0.34, 0.1);
    ctx.fillStyle = on ? '#6bf0b0' : '#ff5a68';
    ctx.beginPath(); ctx.ellipse(-0.11, by - 0.04, 0.14, 0.07, 0, Math.PI, TAU); ctx.fill();
    ctx.fillRect(-0.25, by - 0.04, 0.28, 0.04);
  }

  /* ================= arena y agua ================= */
  function drawSandHopper(ctx, p, on, ammo, tt) {
    const max = (p.def && p.def.ammo) || 500, k = Math.max(0, Math.min(1, (ammo == null ? max : ammo) / max));
    const g = ctx.createLinearGradient(-0.8, 0, 0.8, 0); g.addColorStop(0, '#5b6a7d'); g.addColorStop(0.5, '#9aa8b8'); g.addColorStop(1, '#5b6a7d');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-0.8, 0.8); ctx.lineTo(0.8, 0.8); ctx.lineTo(0.2, -0.55); ctx.lineTo(-0.2, -0.55); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.05; ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.moveTo(-0.72, 0.74); ctx.lineTo(0.72, 0.74); ctx.lineTo(0.18, -0.5); ctx.lineTo(-0.18, -0.5); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#e0c27a'; ctx.fillRect(-1, -0.6, 2, 0.6 + 1.3 * k);
    ctx.fillStyle = 'rgba(160,120,50,.5)';
    for (let i = 0; i < 14; i++) ctx.fillRect(-0.6 + ((i * 37) % 12) * 0.1, -0.4 + ((i * 53) % 10) * 0.1, 0.04, 0.04);
    ctx.restore();
    ctx.fillStyle = '#3b4a5c'; ctx.fillRect(-0.2, -0.7, 0.4, 0.2);
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-0.9, 0.78, 1.8, 0.1);
    ctx.fillStyle = on ? '#5fd3a8' : '#54604a'; circ(ctx, 0.62, 0.55, 0.06, on ? '#5fd3a8' : '#54604a');
    if (on && p.body && ammo > 0) { ctx.fillStyle = 'rgba(224,194,122,.9)'; for (let i = 0; i < 6; i++) { const y = -0.7 - ((tt * 3 + i * 0.37) % 1) * 0.6; ctx.fillRect(-0.04 + Math.sin(i * 7) * 0.08, y, 0.06, 0.06); } }
  }
  function drawTap(ctx, p, on, ammo, tt) {
    const g = ctx.createLinearGradient(0, 0.5, 0, 0.2); g.addColorStop(0, '#8a96a6'); g.addColorStop(1, '#d9e2ec');
    ctx.fillStyle = g; ctx.fillRect(-0.7, 0.22, 0.75, 0.28);
    ctx.fillRect(-0.15, -0.35, 0.3, 0.7);
    ctx.fillStyle = '#9aa8b8'; ctx.fillRect(-0.22, -0.55, 0.44, 0.22);
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.strokeRect(-0.7, 0.22, 0.75, 0.28); ctx.strokeRect(-0.22, -0.55, 0.44, 0.22);
    ctx.fillStyle = '#4d5b6e'; ctx.fillRect(-0.7, 0.16, 0.12, 0.4);
    ctx.save(); ctx.translate(-0.35, 0.5); ctx.rotate(on ? 0.6 : 0);
    ctx.fillStyle = on ? '#4aa3e8' : '#d9435a'; ctx.fillRect(-0.2, 0, 0.4, 0.08); circ(ctx, 0, 0.2, 0.09, on ? '#4aa3e8' : '#d9435a'); ctx.fillRect(-0.03, 0.04, 0.06, 0.12);
    ctx.restore();
    if (on && p.body && ammo > 0) { ctx.strokeStyle = 'rgba(100,180,240,.8)'; ctx.lineWidth = 0.1; ctx.setLineDash([0.2, 0.15]); ctx.lineDashOffset = -tt * 3; ctx.beginPath(); ctx.moveTo(0, -0.58); ctx.lineTo(0, -1.4); ctx.stroke(); ctx.setLineDash([]); }
  }
  function drawTank(ctx, p) {
    ctx.fillStyle = 'rgba(120,190,235,.08)'; ctx.fillRect(-2.4, -1.4, 4.8, 2.8);
    ctx.fillStyle = shade(ctx, 0, -1.3, 0, -1.5, '#aab7c6', '#6b7a8d'); ctx.fillRect(-2.5, -1.5, 5, 0.2);
    ctx.fillStyle = shade(ctx, -2.5, 0, -2.3, 0, '#7b8a9d', '#c0ccd8'); ctx.fillRect(-2.5, -1.5, 0.2, 3);
    ctx.fillStyle = shade(ctx, 2.3, 0, 2.5, 0, '#c0ccd8', '#7b8a9d'); ctx.fillRect(2.3, -1.5, 0.2, 3);
    ctx.strokeStyle = OUT; ctx.lineWidth = 0.04; ctx.strokeRect(-2.5, -1.5, 5, 0.2); ctx.strokeRect(-2.5, -1.5, 0.2, 3); ctx.strokeRect(2.3, -1.5, 0.2, 3);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(-2.2, -1.2, 0.5, 2.5);
  }

/**
 * Dibuja una pieza en el contexto 2D.
 * @param {CanvasRenderingContext2D} ctx - Contexto de dibujo.
 * @param {Object} p - Pieza con type, def, w, h, x, y, angle y state.
 * @param {number} t - Tiempo de simulación (segundos).
 * @returns {void}
 */
  function draw(ctx, p, t) {
    const d = p.def;
    const st = p.state || {};
    if (d.ball) return drawBall(ctx, p);
    switch (p.type) {
      case 'rampa': return drawRamp(ctx, p);
      case 'muroLadrillo': return drawMaterial(ctx, p.w, p.h, 'brick');
      case 'muroMadera': return drawMaterial(ctx, p.w, p.h, 'wood');
      case 'muroConcreto': return drawMaterial(ctx, p.w, p.h, 'concrete');
      case 'plataforma': return drawMaterial(ctx, p.w, p.h, 'steel');
      case 'caja': return drawMaterial(ctx, p.w, p.h, 'crate');
      case 'balancin': return drawBalancin(ctx, p);
      case 'trampolin': return drawSpring(ctx, p);
      case 'cinta': return drawBelt(ctx, p, t, st.on);
      case 'trampilla': return drawHatch(ctx, p, st.open);
      case 'engranaje':
      case 'engranajeP': return drawGear(ctx, p, st.spin || 0);
      case 'motor': return drawMotor(ctx, p, st.spin || 0, st.on);
      case 'enchufe': return drawOutlet2(ctx, p, st.on, st.used);
      case 'interruptor': return drawSwitchOutlet(ctx, p, st.on, st.used);
      case 'laser': return drawLaser(ctx, p, st.on, p.colorHex || '#ff5a5a');
      case 'espejo': return drawMirror(ctx, p);
      case 'detector': return drawDetector(ctx, p, st.hit);
      case 'globo': return drawBalloon(ctx, p, t);
      case 'ventilador': return drawFan(ctx, p, st.spin || 0, st.on);
      case 'tachuela': return drawSpike(ctx, p);
      case 'vela': return drawCandle(ctx, p, t, st.lit);
      case 'linterna': return drawFlashlight2(ctx, p, st.on, st.press || 0);
      case 'lupa': return drawLens(ctx, p, t, st.hot);
      case 'dinamita': return drawDynamite(ctx, p, t, st.fuse || 0);
      case 'mel': return drawMel2(ctx, p, t);
      case 'casa': return drawHouse(ctx, p, st.glow);
      case 'raton': return drawMouse2(ctx, p, t);
      case 'queso': return drawCheese(ctx, p, t);
      case 'meta': return drawBucket(ctx, p, t);
      case 'rampaGrande': return drawRamp(ctx, p);
      case 'domino': return drawMaterial(ctx, p.w, p.h, 'domino');
      case 'tablon': return drawMaterial(ctx, p.w, p.h, 'plank');
      case 'barril': return drawBarrel(ctx, p);
      case 'yunque': return drawAnvil(ctx, p);
      case 'hielo': return drawMaterial(ctx, p.w, p.h, 'ice');
      case 'goma': return drawMaterial(ctx, p.w, p.h, 'rubber');
      case 'bumper': return drawBumper(ctx, p, st.flash || 0);
      case 'acelerador': return drawBoost(ctx, p, t);
      case 'movil': return drawMover(ctx, p, st.on);
      case 'boton': return drawButton(ctx, p, st.pressed);
      case 'temporizador': return drawTimer(ctx, p, t, st.timerOn);
      case 'iman': return drawMagnet(ctx, p, st.on, t);
      case 'canon': return drawCannon(ctx, p, st.on, st.recoil || 0);
      case 'dispensador': return drawDispenser(ctx, p, st.on, st.ammo);
      case 'pendulo': return drawPendulo(ctx, p);
      case 'molinete': return drawMolinete(ctx, p);
      case 'catapulta': return drawCata(ctx, p);
      case 'globoGrande': {
        const k = p.def.r / 0.9;
        ctx.save(); ctx.scale(k, k); drawBalloon(ctx, p, t, '#9dc8ff', '#3a6fd0'); ctx.restore();
        return;
      }
      case 'aspiradora': return drawVacuum(ctx, p, st.spin || 0, st.on);
      case 'cohete': return drawRocket(ctx, p, t, st.thrust > 0, st.fuse > 0);
      case 'antorcha': return drawTorch(ctx, p, t);
      case 'tnt': return drawTNT(ctx, p, t, st.fuse || 0);
      case 'gato': return drawCat2(ctx, p, t);
      case 'campana': return drawBell(ctx, p, st.ring || 0);
      case 'diana': return drawTarget(ctx, p, st.flash || 0);
      case 'cuerda': case 'bungee': case 'correa': return drawLinkIcon(ctx, p);
      case 'polea': return drawPulley(ctx, p);
      case 'tubo': return drawTube(ctx, p, t, false);
      case 'tuboAcel': return drawTube(ctx, p, t, true);
      case 'codo': return drawElbow(ctx);
      case 'tuboT': return drawTee(ctx);
      case 'bateria': return drawBattery(ctx, p);
      case 'panelSolar': return drawSolar(ctx, p, st.hit);
      case 'bombilla': return drawBulb(ctx, p, st.on);
      case 'intGravedad': return drawGravSwitch(ctx, p, !st.on);
      case 'bobina': return drawTesla(ctx, p, st.on, t);
      case 'tostadora': return drawToaster(ctx, p, st.on);
      case 'batidora': return drawBlender(ctx, p, st.on, t);
      case 'tele': return drawTV(ctx, p, st.on, t);
      case 'control': return drawRemote(ctx, p, st.on);
      case 'prisma': return drawPrism(ctx, p);
      case 'dirigible': return drawAirship(ctx, p, t);
      case 'secador': return drawDryer(ctx, p, st.spin || 0, st.on);
      case 'cerilla': return drawMatch(ctx, p, st.lit, t);
      case 'encendedor': return drawLighter(ctx, p, st.on, t);
      case 'soplete': return drawBlowtorch(ctx, p, st.on, t);
      case 'bomba': return drawBomb(ctx, p, t, st.fuse || 0);
      case 'fuegos': return drawFirework(ctx, p, t, st.thrust > 0, st.fuse > 0);
      case 'nitro': return drawNitro(ctx, p);
      case 'fogata': return drawCampfire(ctx, p, t);
      case 'cuboHielo': return drawIceCube(ctx, p, st.melt || 0);
      case 'tijeras': return drawScissors(ctx, p, st.snip);
      case 'guillotina': return drawGuillotine(ctx, p, st.snip);
      case 'martillo': return drawHammer(ctx, p);
      case 'llave': return drawWrench(ctx, p);
      case 'clavo': return drawNail(ctx, p);
      case 'resorte': return drawCoil(ctx, p);
      case 'ballesta': return drawCrossbow(ctx, p, st.on, st.recoil || 0);
      case 'blaster': return drawBlaster(ctx, p, st.on, st.recoil || 0);
      case 'guante': return drawGlove(ctx, p, 0);
      case 'jaula': return drawCage(ctx, p);
      case 'balde': return drawBucketTool(ctx, p);
      case 'bocina': return drawHorn(ctx, p, st.ring || 0);
      case 'bascula': return drawScale(ctx, p, st.pressed);
      case 'antigrav': return drawAntigrav(ctx, p, t);
      case 'portal': return drawPortal(ctx, p, t);
      case 'platano': return drawBanana(ctx, p);
      case 'manzana': return drawApple(ctx, p);
      case 'zanahoria': return drawCarrot(ctx, p);
      case 'pecera': return drawFishbowl(ctx, p, t);
      case 'maceta': return drawPlant(ctx, p);
      case 'piano': return drawPiano(ctx, p);
      case 'tambor': return drawDrum(ctx, p);
      case 'platillos': return drawCymbals(ctx, p, st.ring || 0);
      case 'regalo': return drawGift(ctx, p);
      case 'tostada': return drawToast(ctx, p);
      case 'flecha': return drawArrow(ctx, p);
      case 'pulso': return drawPulse(ctx, p, t);
      case 'muneco': return drawDoll(ctx, p);
      case 'caiman': return drawGator2(ctx, p, t, st.chomp);
      case 'ratonRueda': return drawWheelMouse2(ctx, p, st.spin || 0, st.on);
      case 'mono': return drawMonkey2(ctx, p, st.spin || 0, st.on);
      case 'murcielago': return drawBat2(ctx, p, t, st.fly);
      case 'papelera': return drawTrash(ctx, p);
      case 'buzon': return drawMailbox(ctx, p);
      case 'tolva': return drawSandHopper(ctx, p, st.on, st.ammo, t);
      case 'grifo': return drawTap(ctx, p, st.on, st.ammo, t);
      case 'tanque': return drawTank(ctx, p);
      default: return drawMaterial(ctx, p.w, p.h, 'steel');
    }
  }

  /* icono de paleta */
/**
 * Genera un canvas con el icono de una pieza para la paleta.
 * @param {string} type - Tipo de pieza.
 * @param {number} [size=46] - Tamaño en píxeles.
 * @returns {HTMLCanvasElement}
 */
  function iconFor(type, size) {
    size = size || 46;
    const def = DEFS[type];
    const cv = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = size * dpr; cv.height = size * dpr;
    cv.style.width = size + 'px'; cv.style.height = size + 'px';
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    const w = def.w || (def.r ? def.r * 2 : 2);
    const h = def.h || (def.r ? def.r * 2 : 2);
    const pad = 0.35;
    const s = (size - 8) / Math.max(w + pad, h + pad);
    ctx.save();
    ctx.translate(size / 2 - (def.icx || 0) * s, size / 2 + (def.icy || 0) * s);
    ctx.scale(s, -s);
    const fake = { type, def, w, h, x: 0, angle: 0, state: { spin: 0.5, lit: true, on: true, hit: true, fuse: 0, ammo: 5, thrust: 0, timerOn: true } };
    draw(ctx, fake, 1.2);
    ctx.restore();
    return cv;
  }

  MI.PARTS = DEFS;
  MI.CATS = CATS;
  MI.COL = COL;
  MI.drawPart = draw;
  MI.iconFor = iconFor;

export { draw, iconFor };
