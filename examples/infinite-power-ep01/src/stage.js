// Stage: owns the world, cast, lights, camera and post; renders any time t deterministically.
import * as THREE from 'three';
import { V, noise1, pulse, clamp } from './core/util.js';
import { G } from './core/toon.js';
import { Character, POSE0 } from './chars/character.js';
import { HERO, RIVAL, STUDENTS } from './chars/cast.js';
import { buildArena, buildSky } from './world/arena.js';
import { FX } from './fx/fx.js';
import { Post } from './post.js';
import { UI } from './ui.js';
import { SCENES } from './scenes/index.js';
export const ENV = {
  day: { top: '#2b6fd6', mid: '#93ccf6', low: '#fbe6c6', cl: '#ffffff', csh: '#a8c0e4', key: '#fff0d6', ki: 3.1, dir: [0.55, 1.0, 0.75], hs: '#cfe0ff', hg: '#b39a90', hi: 1.95, fog: '#cfdcf0', fd: [16, 70], rim: '#cfe2ff', ra: 0.8 },
  duel: { top: '#3a4fa8', mid: '#f0a47a', low: '#ffd9a0', cl: '#ffd9c4', csh: '#b77f9a', key: '#ffd3a0', ki: 3.0, dir: [0.9, 0.75, 0.6], hs: '#a9b2f5', hg: '#8a5f70', hi: 1.5, fog: '#e8b49c', fd: [16, 70], rim: '#ffd2a0', ra: 1.0 },
  storm: { top: '#171a3d', mid: '#47407c', low: '#e08a58', cl: '#6d5b90', csh: '#2b2750', key: '#ffcf96', ki: 2.1, dir: [-0.6, 0.8, 0.7], hs: '#8c8ff0', hg: '#5a3f5c', hi: 1.15, fog: '#6a527a', fd: [14, 60], rim: '#ffc66a', ra: 1.35 },
  void: { top: '#05060f', mid: '#0a0b1c', low: '#141530', cl: '#15172e', csh: '#0a0b1c', key: '#ffd27a', ki: 1.5, dir: [-0.3, 0.9, 1.0], hs: '#5a68b8', hg: '#262044', hi: 0.85, fog: '#06070f', fd: [2.2, 8], rim: '#ffc95a', ra: 1.5 },
};
export class Stage {
  constructor({ w = 1080, h = 1920, T, samples = 4 }) {
    const r = this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(w, h); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.Fog(0xffffff, 16, 70); this.cam = new THREE.PerspectiveCamera(34, w / h, 0.03, 400); this.hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1); s.add(this.hemi); const k = this.key = new THREE.DirectionalLight(0xffffff, 1); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -0.0008; k.shadow.normalBias = 0.014; s.add(k, k.target);
    this.sky = buildSky(); s.add(this.sky); this.arena = buildArena(); s.add(this.arena.group); this.fx = new FX(s); this.hero = new Character(HERO); this.rival = new Character(RIVAL); this.students = STUDENTS.map(c => new Character(c)); this.cast = [this.hero, this.rival, ...this.students]; this.cast.forEach(c => s.add(c.root));
    this.ui = new UI(w, h, T); this.post = new Post(r, w, h, this.ui.t, samples); this.pu = this.post.u; this.T = T; this.crystalBase = 1.32;
  }
  env(n, focus = V(0, 1, 0), size = 5) { const e = ENV[n], u = this.sky.userData.u; u.uTop.value.set(e.top); u.uMid.value.set(e.mid); u.uLow.value.set(e.low); u.uCloud.value.set(e.cl); u.uCloudSh.value.set(e.csh); this.scene.fog.color.set(e.fog); this.scene.fog.near = e.fd[0]; this.scene.fog.far = e.fd[1]; this.key.color.set(e.key); this.key.intensity = e.ki; this.hemi.color.set(e.hs); this.hemi.groundColor.set(e.hg); this.hemi.intensity = e.hi; const d = V(...e.dir).normalize(); this.key.target.position.copy(focus); this.key.position.copy(focus).addScaledVector(d, 16); const c = this.key.shadow.camera; Object.assign(c, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 40 }); c.updateProjectionMatrix(); G.uRimCol.value.set(e.rim); G.uRimAmt.value = e.ra; u.uSun.value.copy(V(d.x * 0.5, 0.42, -0.9).normalize()); }
  shot(pos, look, fov = 34, roll = 0, hand = 0.004) { const c = this.cam, t = this.t; c.position.set(...pos); const n = f => noise1(t * 0.9 + f) * hand; const l = V(...look); c.position.x += n(1.3); c.position.y += n(5.7); c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(l); if (c.fov !== fov) { c.fov = fov; } c.updateProjectionMatrix(); c.updateMatrixWorld(); G.uFov.value = Math.tan(fov * Math.PI / 360) * 2.2; }
  /** Motivated impact shake only: decays from t0 */
  shake(t0, amt = 0.03, dec = 0.16) { const a = pulse(this.t, t0, 0.001, dec) * amt; if (a < 1e-4) return; const c = this.cam, t = this.t * 24; c.position.x += noise1(t) * a; c.position.y += noise1(t + 40) * a; c.rotateZ(noise1(t + 80) * a * 0.6); c.updateMatrixWorld(); }
  hitFlash(t0, { inv = 1, col = null } = {}) { const a = this.t - t0; if (a >= 0 && a < 0.034 * inv) this.pu.uInv.value = 1; else if (a >= 0 && a < 0.2) { this.pu.uFlash.value = 0.55 * (1 - a / 0.2); if (col) this.pu.uFC.value.set(...col); } }
  use(ch, anim, vis = true) { ch.root.visible = vis; ch.anim = anim; ch.used = vis; }
  render(t) {
    this.t = t; G.uTime.value = t; this.post.reset(); this.ui.begin(); this.fx.begin(); const A = this.arena; this.cast.forEach(c => { c.root.visible = false; c.used = false; c.wind.set(0, 0, 0); c.gust = 0.010; }); A.floorMat.map = A.floorTex[0]; A.rubble.visible = false; A.crystal.visible = false; A.group.visible = true; A.cheer.value = 0.15; A.meter.visible = true; A.crowd.visible = true; const u = this.sky.userData.u; u.uCrack.value = 0; u.uAmt.value = 1; u.uSunA.value = 1; A.banners.forEach((b, i) => { b.rotation.x = 0.05 * Math.sin(t * 1.3 + i); });
    const sc = SCENES.find(s => t >= s.t0 && t < s.t1) || SCENES[SCENES.length - 1]; sc.run(this, t); this.ui.subtitles(t); this.ui.end(); this.fx.end(); this.post.render(this.scene, this.cam, t);
  }
  /** evaluate characters (call after assigning anims, before placing camera/fx that read bones) */
  act() { for (const c of this.cast) if (c.used) c.update(this.t); }
}
export { POSE0 };
