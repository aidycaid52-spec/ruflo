// EP02 stage: the EP01 stage plus the god, the breakable wall, energy rings and a world frozen in time.
import * as THREE from 'three';
import { Stage, ENV } from '../stage.js';
import { G } from '../core/toon.js';
import { V, hash } from '../core/util.js';
import { P, F } from '../scenes/poses.js';
import { God, Wall, Halo } from './god.js';
import { UI2 } from './ui2.js';
import { HZ, PP } from './const.js';
ENV.blood = { top: '#16020a', mid: '#5c0d18', low: '#d8503a', cl: '#a32028', csh: '#2a0610', key: '#ffb08a', ki: 2.3, dir: [-0.75, 0.80, 0.15], hs: '#e0a4ac', hg: '#7a4a58', hi: 1.75, fog: '#6a1c28', fd: [14, 60], rim: '#ff9a5a', ra: 1.3 };
ENV.white = { ...ENV.blood, key: '#ffffff', ki: 2.7, hs: '#dccfe8', hg: '#8a7a98', hi: 1.8, rim: '#e8f0ff', ra: 1.5 };
export class Stage2 extends Stage {
  constructor(o) {
    super({ ...o, T: { narration: [], words: [], god: { chunks: [], times: [], at: 0 } } }); this.T = o.T; const ui = new UI2(this.ui.c.width, this.ui.c.height, o.T); this.ui = ui; this.post.u.ui.value = ui.t;
    this.god = new God(); this.cast.push(this.god); this.scene.add(this.god.root, this.god.shards); this.wall = new Wall(this.scene); this.halo = new Halo(this.scene); this.fell = false;
  }
  render(t) { this.god.shards.visible = false; this.god.masked = true; this.god.m = { open: 1, crack: 0, reflect: 0 }; this.wall.m.visible = false; this.halo.hide(); this.arena.sway.value = 1; const u = this.sky.userData.u; u.uSpiral.value = 0; this.fx.portal.material.uniforms.uB.value = 0; this.sky.visible = true; this.collapse(-1); super.render(t); }
  /** Colonnade falls outwards; a = seconds since the shockwave, < 0 = standing. */
  collapse(a) {
    if (a < 0 && !this.fell) return; this.fell = a >= 0; const A = this.arena, C = A.columns, M = new THREE.Matrix4(), R = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < C.n; i++) { const an = (i + 0.5) / C.n * Math.PI * 2, s = Math.max(0, a - 0.05 - 0.30 * hash(i + 5)), th = Math.min(1.42, 2.1 * s * s), d = an + (hash(i + 50) - 0.5) * 1.5; q.setFromAxisAngle(V(Math.cos(d), 0, -Math.sin(d)), th); M.makeTranslation(Math.sin(an) * C.r, C.y - 0.3, Math.cos(an) * C.r).multiply(R.makeRotationFromQuaternion(q)).multiply(R.makeTranslation(0, 4.7, 0)).multiply(R.makeRotationY(an)); C.mesh.setMatrixAt(i, M); }
    C.mesh.instanceMatrix.needsUpdate = true; const s = Math.max(0, a - 0.12); A.ring.position.y = C.y + 9.6 - Math.min(9.2, 9 * s * s); A.ring.rotation.y = 0.10 * Math.min(1, s); A.banners.forEach((b, i) => { b.position.y = C.y + 6.4 - Math.min(9, 7 * Math.max(0, a - 0.1 - 0.2 * hash(i)) ** 2); });
  }
  /** Red sky, black portal, everybody but the hero and the god stopped in time. */
  world(t, focus, size = 5, { env = 'blood', open = 1, stop = true, crowd = true } = {}) {
    const A = this.arena, u = this.sky.userData.u; this.env(env, focus, size); A.floorMat.map = A.floorTex[1]; A.rubble.visible = true; A.cheer.value = 0; A.sway.value = stop ? 0 : 1; A.crowd.visible = crowd; u.uSpiral.value = 1; u.uAmt.value = 1.25; u.uPD.value.copy(PP).normalize(); u.uSunA.value = 0;
    A.dial.draw('ERR', 'NO SIGNAL', '#ff4038', 0.9, 1, 0); if (open > 0) { this.fx.setPortal(PP, 32, open, 0, V(0, 3, HZ)); this.fx.portal.material.uniforms.uB.value = 1; }
  }
  /** Students and the rival, frozen mid-gesture. */
  bystanders(vis = true) {
    const st = [[-3.3, -3.0], [3.7, -4.2], [-4.3, -0.6], [4.4, 0.4]]; this.students.forEach((s, i) => { this.use(s, () => ({ ...P.stand, x: st[i][0], z: st[i][1], yaw: Math.atan2(-st[i][0], 2.4 - st[i][1]), np: -0.35, breath: 0, noBlink: true, lh: [0.30, 1.05 + 0.1 * i, 0.26], rh: [-0.34, 0.9 + 0.1 * (i % 2), 0.2], lc: 0.2, rc: 0.2, sp: -0.12, face: { ...F.shock, pupil: 0.4 } }), vis); s.gust = 0; });
    this.use(this.rival, () => ({ ...P.stand, x: 2.5, z: -2.55, yaw: -1.0, np: -0.08, sp: -0.08, lc: 0.6, rc: 0.6, breath: 0, noBlink: true, face: F.shock }), vis); this.rival.gust = 0;
  }
  /** Rain, dust and stones that hang motionless in the air. */
  still(c = V(), n = 1) { const s = this.fx.spark, d = this.fx.puff; for (let i = 0; i < 130 * n; i++) s.put(c.x + (hash(i) - 0.5) * 9, 0.1 + 4.4 * hash(i + 300), c.z + (hash(i + 700) - 0.5) * 9, 0.035 + 0.05 * hash(i + 900), 0.8, 0, 0, 1.3, 0.55, 0.75, 1.0); this.fx.floaters(3.3, c, { n: 60 * n, r0: 1.1, r1: 7, h: 3.8, k: 1 }); for (let i = 0; i < 6; i++) d.put(c.x + (i % 2 ? 1 : -1) * (2.2 + 2 * hash(i + 40)), 0.3 + 0.3 * hash(i), c.z - 2 + 3 * hash(i + 60), 0.9, 0.5, i, i * 3, 0, 0.62, 0.42, 0.44); }
  godDust(t, p, amt = 1) { this.fx.motes(t, p, { n: 70, rad: 0.95, h: 2.7, amt: 0.9 * amt, size: 0.07, speed: 0.22, col: [1, 0.72, 0.2] }); this.fx.aura('god', this.god, 0.35 * amt, '#6a4310', '#c98a20', 3.0, 2.3, this.cam); }
  /** Replays a moment of EP01 as a memory. */
  memory(scene, t1) { const t = this.t; this.t = t1; G.uTime.value = t1; const A = this.arena; A.floorMat.map = A.floorTex[0]; scene.run(this, t1); this.t = t; const p = this.pu; p.uSat.value = 0.30; p.uTint.value.setRGB(1.12, 1.0, 0.84); p.uVig.value = 0.8; p.uInv.value = 0; p.uFlash.value *= 0.3; }
  say(t, who, face) { const m = this.ui.talk(t, who); return m > 0 ? { ...face, mouth: m, mw: 0.34, teeth: 0 } : face; }
}
