// Stage: owns the kitchen, cast, props, lights, camera and post. Any time t renders on its own (no hidden state).
import * as THREE from 'three';
import { V, noise1, pulse, clamp } from './core/util.js';
import { G } from './core/toon.js';
import { Ball } from './chars/ball.js';
import { buildKitchen, drawBoard } from './world/kitchen.js';
import { buildSky } from './world/sky.js';
import { PROPS } from './world/props.js';
import { FX } from './fx.js';
import { Post } from './post.js';
import { UI } from './ui.js';
import { SHOTS } from './scenes/index.js';
export const ENV = {
  day: { top: '#2b6fd6', mid: '#8fccf6', low: '#fbe6c6', cl: '#ffffff', csh: '#a8c0e4', key: '#fff0d6', ki: 2.35, dir: [0.5, 1.0, 0.8], hs: '#d3dcf6', hg: '#b58d88', hi: 1.35, fog: '#d5e2f2', fd: [24, 90], rim: '#dcecff', ra: 0.7 },
  dusk: { top: '#3a4fa8', mid: '#f0a47a', low: '#ffd9a0', cl: '#ffd9c4', csh: '#b77f9a', key: '#ffd3a0', ki: 2.4, dir: [0.8, 0.8, 0.7], hs: '#b0b0ee', hg: '#96626c', hi: 1.2, fog: '#e8b49c', fd: [24, 90], rim: '#ffd2a0', ra: 1.0 },
  hot: { top: '#6a1424', mid: '#e0442c', low: '#ffae4a', cl: '#ff8a5a', csh: '#8a2430', key: '#ffb070', ki: 2.7, dir: [0.4, 0.9, 0.8], hs: '#ff9c80', hg: '#a8302c', hi: 1.35, fog: '#d8482c', fd: [18, 70], rim: '#ffd070', ra: 1.3 },
  night: { top: '#0a0b24', mid: '#1c1b48', low: '#3a2a5c', cl: '#2b2750', csh: '#15142e', key: '#ffe2b0', ki: 1.75, dir: [0.1, 1.0, 0.75], hs: '#6a6cc8', hg: '#3a2648', hi: 0.8, fog: '#1a1738', fd: [14, 52], rim: '#ffd27a', ra: 1.3 },
  void: { top: '#1a1540', mid: '#2b2160', low: '#40297a', cl: '#3a2f78', csh: '#1c1646', key: '#fff0d6', ki: 2.2, dir: [0.4, 0.9, 1.0], hs: '#b8b4ff', hg: '#54407a', hi: 1.35, fog: '#2b2160', fd: [30, 90], rim: '#ffd27a', ra: 1.2 },
  space: { top: '#070716', mid: '#0b0a24', low: '#120e30', cl: '#000000', csh: '#000000', key: '#fff2da', ki: 2.9, dir: [0.7, 0.7, 0.8], hs: '#8f9cff', hg: '#3f2a6a', hi: 1.0, fog: '#0b0a24', fd: [60, 200], rim: '#b8c8ff', ra: 1.3 },
};
const CAST = { ch: { seed: 1, res: 768 }, it: { seed: 2, stache: 'big', stacheCol: '#3a221a' }, us: { seed: 3 }, uz: { seed: 4, brow: '#17131a', browW: 44 }, in: { seed: 5, stache: 'curl' }, jp: { seed: 6 }, kr: { seed: 7, brow: '#4a2fa0' }, mx: { seed: 8, stache: 'droop' }, fr: { seed: 9, stache: 'thin' }, pl: { seed: 10 }, an1: { seed: 11, flag: 'ch', hat: 'anc', stache: 'beard', stacheCol: '#e8eefc', brow: '#e8eefc' }, an2: { seed: 12, flag: 'ch', hat: 'anc', stache: 'big', stacheCol: '#e8eefc', brow: '#e8eefc' } };
export class Stage {
  constructor({ w = 1920, h = 1080, T, samples = 4 }) {
    const r = this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.Fog(0xffffff, 16, 70); this.cam3 = new THREE.PerspectiveCamera(34, w / h, 0.05, 400); this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); s.add(this.hemi); const k = this.key = new THREE.DirectionalLight(0xffffff, 1); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0008; k.shadow.normalBias = 0.03; s.add(k, k.target);
    this.sky = buildSky(); s.add(this.sky); this.A = buildKitchen(); s.add(this.A.group); this.fx = new FX(s); this.c = {}; this.P = {}; this.ui = new UI(w, h, T); this.post = new Post(r, w, h, this.ui.t, samples); this.pu = this.post.u; this.T = T; this.aspect = w / h;
  }
  env(n, focus = V(0, 1, -1), size = 9) { const e = ENV[n], u = this.sky.userData.u; u.uTop.value.set(e.top); u.uMid.value.set(e.mid); u.uLow.value.set(e.low); u.uCloud.value.set(e.cl); u.uCloudSh.value.set(e.csh); u.uStars.value = n === 'space' ? 1 : 0; u.uAmt.value = n === 'space' || n === 'void' ? 0 : 1; u.uSunA.value = n === 'space' || n === 'void' || n === 'night' ? 0 : 1; this.scene.fog.color.set(e.fog); this.scene.fog.near = e.fd[0]; this.scene.fog.far = e.fd[1]; this.key.color.set(e.key); this.key.intensity = e.ki; this.hemi.color.set(e.hs); this.hemi.groundColor.set(e.hg); this.hemi.intensity = e.hi; const d = V(...e.dir).normalize(); this.key.target.position.copy(focus); this.key.position.copy(focus).addScaledVector(d, 24); const c = this.key.shadow.camera; Object.assign(c, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 60 }); c.updateProjectionMatrix(); G.uRimCol.value.set(e.rim); G.uRimAmt.value = e.ra; u.uSun.value.copy(V(d.x * 0.5, 0.42, -0.9).normalize()); this.A.group.visible = n !== 'space' && n !== 'void'; }
  cam(pos, look, fov = 32, { roll = 0, hand = 0.03 } = {}) { const c = this.cam3, t = this.t, n = f => noise1(t * 0.8 + f) * hand; c.position.set(pos[0] + n(1.3), pos[1] + n(5.7), pos[2]); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(...look); c.fov = fov; c.updateProjectionMatrix(); c.updateMatrixWorld(); G.uFov.value = Math.tan(fov * Math.PI / 360) * 2.2; }
  shake(t0, amt = 0.1, dec = 0.16) { const a = pulse(this.t, t0, 0.001, dec) * amt; if (a < 1e-4) return; const c = this.cam3, t = this.t * 24; c.position.x += noise1(t) * a; c.position.y += noise1(t + 40) * a; c.rotateZ(noise1(t + 80) * a * 0.18); c.updateMatrixWorld(); }
  /** Loudness smoothed over +-w seconds: a narrow window drives the lips, a wide one the body, so speech never shakes a head. */
  lvs(who, w) { let v = 0, n = 0; for (let i = -4; i <= 4; i++) { const k = 5 - Math.abs(i); v += k * this.lv(who, this.t + i * w / 4); n += k; } return v / n; }
  lv(who, t = this.t) { let v = 0; for (const L of this.T.lines) if (L.who === who && t >= L.at && t < L.at + L.src[1] - L.src[0]) { const i = (t - L.at) * 60, a = Math.floor(i); v = Math.max(v, (L.env[a] || 0) * (1 - i + a) + (L.env[a + 1] || 0) * (i - a)); } return v; }
  b(id, p) { const b = this.c[id] ||= (() => { const q = new Ball(id, CAST[id]); this.scene.add(q.root); return q; })(); this.used.add(b); return b.set(p, this.t, this.lvs(id, 0.03), this.lvs(id, 0.13)); }
  p(key, x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, order = 'XYZ' } = {}) { const g = this.P[key] ||= (() => { const [n, a] = key.split(':'), q = PROPS[n](a === undefined ? 0 : isNaN(a) ? a : +a); this.scene.add(q); return q; })(); g.visible = true; g.position.set(x, y, z); g.rotation.set(rx, ry, rz, order); Array.isArray(s) ? g.scale.set(...s) : g.scale.setScalar(s); return g; }
  /** Put a prop into a character's hand ('l' = screen left) or relative to the body. */
  on(id, k, key, { d = [0, 0, 0], ...o } = {}) { const b = this.c[id], q = b.at(k), a = b.p.ry, s = b.p.s; return this.p(key, q.x + (d[0] * Math.cos(a) + d[2] * Math.sin(a)) * s, q.y + d[1] * s, q.z + (-d[0] * Math.sin(a) + d[2] * Math.cos(a)) * s, { ...o, order: 'YXZ', ry: (o.ry || 0) + a, s: typeof o.s === 'object' ? o.s : (o.s || 1) * s }); }
  board(d) { drawBoard(this.A, d, this.t); }
  /** Runs the shot that owns time t (also used by the rewind gag). */
  play(t) { this.t = t; G.uTime.value = t; const q = SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1]; q[2](this, t, t - q[0], clamp((t - q[0]) / (q[1] - q[0]))); }
  render(t) {
    this.t = t; G.uTime.value = t; this.post.reset(); this.ui.begin(); this.fx.begin(); this.used = new Set(); for (const k in this.c) this.c[k].root.visible = false; for (const k in this.P) this.P[k].visible = false; const A = this.A; A.cheer.value = 0.2; A.jt.visible = true; A.lt.visible = false; A.stand.visible = true; A.st.forEach(s => s.visible = true); A.group.visible = true; this.sky.visible = true; A.board.visible = true; A.crowd.visible = true; A.banners.forEach((b, i) => { b.rotation.x = 0.04 * Math.sin(t * 1.3 + i); });
    this.board({ mode: 'idle' }); this.env('day'); this.cam([0, 3, 12], [0, 1.4, 0]); this.play(t); this.ui.subtitles(t); this.ui.end(); this.fx.end(); this.post.render(this.scene, this.cam3, t);
  }
}
