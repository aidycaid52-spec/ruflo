// The unknown god: a rigged character plus cloak, hood and a golden mask that can crack and shatter.
// Under the mask is the hero's own face and hair (same seed, same painter), only older and scarred.
import * as THREE from 'three';
import { V, rng, hash, clamp } from '../core/util.js';
import { toon, ink } from '../core/toon.js';
import { Character } from '../chars/character.js';
import { headGeometry } from '../chars/face.js';
import { HERO } from '../chars/cast.js';
export const GOD = { ...HERO, name: 'god', scale: 1.2, shoulder: 0.170, arm: 1.03, leg: 1.07, bulk: 1.03, outfit: 'coat', hood: false, collar: true, panel: true, wear: 0, scar: true, gap: [0.24, 0.12, 0.10, 0.34],
  col: { ...HERO.col, coat: '#191624', panel: '#0f0d17', cuff: '#c9973a', trim: '#d9a63a', trim2: '#d9a63a', shirt: '#100e18', pants: '#14121c', belt: '#c9973a', shoe: '#1b1824', sole: '#c9973a', glove: '#2c2739' } };
const flex = (g, f) => { const p = g.attributes.position, a = new Float32Array(p.count), b = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { a[i] = f(p.getX(i), p.getY(i), p.getZ(i)); b[i] = 0.5 + 0.5 * Math.sin(p.getX(i) * 9); } g.setAttribute('aFlex', new THREE.BufferAttribute(a, 1)); g.setAttribute('aPhase', new THREE.BufferAttribute(b, 1)); return g; };
/** Surface from fn(u, v) -> Vector3, optionally with holes. */
function surface(nu, nv, fn, keep = () => true, colour = null) {
  const P = [], C = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); P.push(p.x, p.y, p.z); const c = new THREE.Color(colour ? colour(i / nu, j / nv) : '#ffffff'); C.push(c.r, c.g, c.b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) if (keep((i + 0.5) / nu, (j + 0.5) / nv)) { const a = j * (nu + 1) + i; I.push(a, a + nu + 1, a + 1, a + 1, a + nu + 1, a + nu + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const CRACKS = (() => { const r = rng(12), L = []; for (let i = 0; i < 15; i++) { let a = i / 15 * 6.283 + r() * 0.3, x = 540, y = 520; const pts = [[x, y]]; for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 1.1; const s = 34 + 60 * r(); x += Math.cos(a) * s; y += Math.sin(a) * s * 1.15; pts.push([x, y]); } L.push(pts); } return L; })();
export class God extends Character {
  constructor() {
    super(GOD); const h = this.B.head, k = GOD.headK || 1.2, dark = '#191624', gold = '#d9a63a';
    const cloth = () => toon({ vertexColors: true, side: THREE.DoubleSide, flex: this.flexBody, rim: 0.7 });
    // cloak: from the shoulders to the ankles, open at the front
    const top = this.sk.rest.chest.y, A = 2.25;
    const cape = flex(surface(44, 22, (u, v) => { const a = (u - 0.5) * 2 * A, w = v ** 0.8, R = 0.105 + 0.30 * w + 0.022 * Math.sin(a * 7) * w, sh = Math.max(0, 1 - Math.abs(v - 0.10) / 0.16); return V(Math.sin(a) * (R + 0.155 * sh * Math.abs(Math.sin(a)) + 0.02), 0.195 - v * (top + 0.125), -Math.cos(a) * R * 0.92 - 0.012); }, () => true, (u, v) => v > 0.955 || u < 0.03 || u > 0.97 ? gold : v < 0.05 ? gold : dark), (x, y) => clamp((0.15 - y) / 1.1));
    this.cape = new THREE.Mesh(cape, cloth()); this.B.chest.add(this.cape); ink(this.cape, { width: 0.0021, flex: this.flexBody });
    // hood up (while masked)
    // built as rings from the rim of the opening to the back of the head, so the edge stays smooth
    const hood = surface(64, 18, (u, v) => { const a = u * 2 * Math.PI, sx = Math.sin(a), cy = Math.cos(a), low = Math.max(0, -cy), e = Math.min(1, v / 0.14), b = clamp((v - 0.14) / 0.86), r = Math.cos(b * Math.PI / 2) ** 0.62, W = 0.112 + 0.022 * e + 0.035 * low * low, H = cy > 0 ? 0.150 + 0.020 * e : 0.185 + 0.02 * e, pk = Math.max(0, cy) ** 3;
      return V(sx * W * r, 0.118 + cy * H * r + 0.022 * pk * b * (1 - b) * 4, 0.112 - 0.020 * e + 0.026 * pk * (1 - b) - 0.055 * low * (1 - b) - 0.262 * b - 0.03 * pk * b); }, () => true, (u, v) => v < 0.085 ? gold : dark);
    this.hoodUp = new THREE.Mesh(hood, toon({ vertexColors: true, side: THREE.DoubleSide, rim: 0.8 })); this.hoodUp.scale.setScalar(k); h.add(this.hoodUp); ink(this.hoodUp, { width: 0.0021 });
    // mask: the front of the sculpted head, pushed outwards, painted gold
    const g = headGeometry(1), p = g.attributes.position, ix = [...g.index.array], keep = []; for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every(j => p.getZ(ix[i + j]) > 0.012)) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep);
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; return c; }; this.mc = mk(); this.me = mk(); const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }; this.mt = T(this.mc); this.mg = T(this.me);
    this.mask = new THREE.Mesh(g, toon({ map: this.mt, emissiveMap: this.mg, emissive: 0xffffff, emissiveIntensity: 1.6, rim: 0.9, spec: 0.25, lift: 0.10 })); this.mask.scale.set(k * 1.07, k * 1.03, k * 1.10); this.mask.position.set(0, -0.004, 0.004); h.add(this.mask); ink(this.mask, { width: 0.0021 });
    [this.cape, this.hoodUp, this.mask].forEach(m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; });
    // shards of the mask
    const sg = new THREE.ConeGeometry(1, 1.5, 3).scale(1, 1, 0.16); this.shards = new THREE.InstancedMesh(sg, toon({ color: '#ffc648', emissive: '#a86a10', emissiveIntensity: 0.35, rim: 1.2, side: THREE.DoubleSide, flatShading: true }), 90); this.shards.frustumCulled = false; ink(this.shards, { width: 0.0014 }); this.M = new THREE.Matrix4(); this.key2 = '';
    this.masked = true; this.m = { open: 1, crack: 0, reflect: 0 };
  }
  /** m: {open: eye size, crack: 0..1, reflect: 0..1, src: canvas of the reflected face} */
  drawMask(m) {
    const key = [m.open, m.crack, m.reflect].map(v => Math.round((v || 0) * 200)).join() + (m.reflect ? Math.random() : ''); if (key === this.key2) return; this.key2 = key; const x = this.mc.getContext('2d'), e = this.me.getContext('2d');
    const q = x.createLinearGradient(120, 100, 900, 1000); q.addColorStop(0, '#ffe08a'); q.addColorStop(0.45, '#e2a838'); q.addColorStop(1, '#b0741c'); x.fillStyle = q; x.fillRect(0, 0, 1024, 1024); e.fillStyle = '#000'; e.fillRect(0, 0, 1024, 1024);
    if (m.reflect && m.src) { x.save(); x.beginPath(); x.ellipse(512, 330, 150, 118, 0, 0, 7); x.clip(); x.globalAlpha = 0.62 * m.reflect; x.globalCompositeOperation = 'multiply'; x.translate(512, 0); x.scale(-1, 1); x.drawImage(m.src, 0.18 * m.src.width, 0.36 * m.src.height, 0.64 * m.src.width, 0.50 * m.src.height, -150, 212, 300, 236); x.restore(); }
    const line = (w, c) => { x.lineWidth = w; x.strokeStyle = c; x.lineCap = 'round'; x.lineJoin = 'round'; };
    const eng = () => { x.beginPath(); for (const s of [-1, 1]) { const X = u => 512 + s * u; x.moveTo(X(0), 60); x.lineTo(X(0), 210); x.moveTo(X(52), 90); x.quadraticCurveTo(X(70), 300, X(250), 400); x.lineTo(X(330), 390); x.moveTo(X(60), 650); x.lineTo(X(150), 720); x.lineTo(X(130), 860); x.moveTo(X(200), 690); x.lineTo(X(290), 660); x.lineTo(X(330), 560); x.moveTo(X(0), 770); x.lineTo(X(70), 800); x.lineTo(X(0), 870); x.moveTo(X(100), 130); x.lineTo(X(190), 260); } x.stroke(); };
    line(16, '#7a4a10'); eng(); x.save(); x.translate(4, 5); line(5, '#fff0b8'); eng(); x.restore();
    x.fillStyle = '#7a4a10'; x.beginPath(); x.moveTo(512, 236); x.lineTo(546, 290); x.lineTo(512, 344); x.lineTo(478, 290); x.fill(); x.fillStyle = '#fff3c0'; x.beginPath(); x.moveTo(512, 254); x.lineTo(534, 290); x.lineTo(512, 326); x.lineTo(490, 290); x.fill();
    const o = m.open ?? 1; for (const s of [-1, 1]) { const cx = 512 + s * 158, cy = 556, H = 40 * o; const eye = (c, k) => { c.beginPath(); c.moveTo(cx - s * 104 * k, cy + 20); c.quadraticCurveTo(cx - s * 10, cy - H * 1.5 * k, cx + s * 116 * k, cy - 34 - H * 0.35); c.quadraticCurveTo(cx + s * 40, cy + H * 1.25 * k, cx - s * 104 * k, cy + 20); c.closePath(); };
      eye(x, 1.16); x.fillStyle = '#1a0f08'; x.fill(); line(9, '#6a3f0c'); x.stroke(); eye(x, 1); x.fillStyle = '#3a2005'; x.fill(); for (const c of [x, e]) { c.save(); eye(c, 1); c.clip(); const r = 34 + 13 * o, gq = c.createRadialGradient(cx, cy - 4, 4, cx, cy - 4, r); gq.addColorStop(0, '#fffbe0'); gq.addColorStop(0.42, '#ffd23c'); gq.addColorStop(1, '#c06a00'); c.fillStyle = c === e ? '#5a3204' : '#8a4e08'; c.fillRect(cx - 140, cy - 140, 280, 280); c.fillStyle = gq; c.beginPath(); c.arc(cx, cy - 4, r, 0, 7); c.fill(); if (o > 1.3) { c.fillStyle = '#2a1402'; c.beginPath(); c.arc(cx, cy - 4, 9, 0, 7); c.fill(); } c.restore(); } }
    if (m.crack > 0) for (const L of CRACKS) { const n = m.crack * (L.length - 1); for (const c of [x, e]) { c.beginPath(); c.moveTo(...L[0]); for (let i = 1; i < L.length; i++) { const f = clamp(n - i + 1); if (f <= 0) break; c.lineTo(L[i - 1][0] + (L[i][0] - L[i - 1][0]) * f, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * f); } c.lineWidth = c === e ? 7 : 17; c.strokeStyle = c === e ? '#ffffff' : '#241204'; c.lineJoin = 'round'; c.stroke(); } }
    this.mt.needsUpdate = this.mg.needsUpdate = true;
  }
  update(t) { super.update(t); this.hoodUp.visible = this.mask.visible = this.masked; this.hair.visible = !this.masked; if (this.hair.userData.ink) this.hair.userData.ink.visible = !this.masked; this.head.visible = !this.masked; if (this.masked) this.drawMask(this.m); }
  /** Shards leave point p along +dir; a = seconds since the break (already slowed). */
  burst(a, p, dir = V(0, 0, -1)) {
    this.shards.visible = a >= 0; if (a < 0) return; const r = rng(77); for (let i = 0; i < 90; i++) { const an = r() * 6.283, s = 0.5 + 2.3 * r(), f = r() * 1.6 - 0.5, k = (1 - Math.exp(-a * 1.5)) / 1.5, v = V(Math.cos(an) * s, Math.sin(an) * s + 0.6, 0).addScaledVector(dir, f * 1.6), q = p.clone().add(V(Math.cos(an) * 0.08, Math.sin(an) * 0.11, 0)).addScaledVector(v, k); q.y = Math.max(0.03, q.y - 1.1 * a * a); const z = 0.010 + 0.034 * r() ** 2, w = 2 + 5 * r();
      this.M.compose(q, new THREE.Quaternion().setFromEuler(new THREE.Euler(a * w + i, a * w * 0.7 + i * 2, a * w * 0.4)), V(z, z * (0.8 + r()), z)); this.shards.setMatrixAt(i, this.M); } this.shards.instanceMatrix.needsUpdate = true;
  }
}
/** Free-standing stone wall that breaks around the impact point. */
export class Wall {
  constructor(scene) {
    this.z = 8.7; this.B = []; const r = rng(5), W = 0.62, H = 0.36; for (let j = 0; j < 10; j++) for (let i = -7; i <= 7; i++) this.B.push({ x: i * W + (j % 2) * W / 2, y: H / 2 + j * H, r: [r(), r(), r(), r()], s: 0.94 + 0.1 * r() });
    const g = new THREE.BoxGeometry(W * 0.97, H * 0.95, 0.5); this.m = new THREE.InstancedMesh(g, toon({ color: '#a2949c', rim: 0.35 }), this.B.length); this.B.forEach((b, i) => this.m.setColorAt(i, new THREE.Color().setScalar(0.78 + 0.3 * b.r[3]))); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; scene.add(this.m); ink(this.m, { width: 0.0018 }); this.M = new THREE.Matrix4(); this.m.visible = false;
  }
  set(a) { // a: seconds since the impact, < 0 = intact
    this.m.visible = true; this.B.forEach((b, i) => { const d = Math.hypot(b.x * 0.85, b.y - 1.25), hit = d < 1.25 + 0.5 * b.r[0]; let p = V(b.x, b.y, this.z + 0.02 * b.r[1]), e = [0, 0, 0];
      if (a > 0 && hit) { const vy = 1.2 + 3.4 * b.r[1], q = a, y = b.y + vy * q - 4.9 * q * q, fl = 0.16 + 0.25 * b.r[2], land = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, b.y - fl))) / 9.8, s = Math.min(q, land), back = b.r[2] < 0.62 ? 1 : -1; p.set(b.x + b.x * 1.5 * s + (b.r[3] - 0.5) * 1.6 * s, q > land ? fl : y, this.z + back * (0.9 + 1.7 * b.r[0]) * s); e = [s * 7 * (b.r[0] - 0.5), s * 6 * (b.r[1] - 0.5), s * 8 * (b.r[2] - 0.5)]; }
      this.M.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)), V(b.s, 1, b.s)); this.m.setMatrixAt(i, this.M); }); this.m.instanceMatrix.needsUpdate = true;
  }
}
/** Energy rings that orbit a character. */
export class Halo {
  constructor(scene) { this.r = [0, 1, 2, 3].map(i => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012 + 0.006 * (i % 2), 6, 90, Math.PI * (1.45 + 0.12 * i)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.visible = false; m.frustumCulled = false; scene.add(m); return m; }); }
  set(t, p, amt) { this.r.forEach((m, i) => { m.visible = amt > 0.01; const R = (0.62 + 0.11 * i) * (0.6 + 0.4 * amt); m.position.set(p.x, p.y + [0.45, 0.95, 1.3, 0.75][i] + 0.06 * Math.sin(t * 2 + i * 2), p.z); m.scale.setScalar(R); m.rotation.set(Math.PI / 2 + 0.30 * Math.sin(t * 1.3 + i * 1.7), 0.32 * Math.cos(t * 1.1 + i), t * (2.4 + i * 0.7) * (i % 2 ? -1 : 1)); m.material.color.setRGB(1.5 * amt, 1.6 * amt, 1.9 * amt); }); }
  hide() { this.r.forEach(m => m.visible = false); }
}
export const frozen = (t, n, box, c, put) => { for (let i = 0; i < n; i++) put(c.x + (hash(i) - 0.5) * box, 0.15 + hash(i + 200) * box * 0.6, c.z + (hash(i + 400) - 0.5) * box, 0.03 + 0.05 * hash(i + 600), i); };
