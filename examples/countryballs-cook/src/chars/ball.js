// A countryball: flag sphere with a painted face, squash & stretch, stuffed cheeks, floating gloves and a hat.
import { mk, G, THREE } from '../core/mk.js';
import { toon, outlineMat } from '../core/toon.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { flagTex } from './flags.js';
import { Face } from './face2d.js';
import { HATS } from './hats.js';
import { clamp, hash, noise1 } from '../core/util.js';
export const POSE = { x: 0, y: 0, z: 0, ry: 0, rx: 0, rz: 0, s: 1, sq: 0, cheek: 0, red: 0, open: 1, lx: 0, ly: 0, pup: 1, brow: 0, browY: 0, mouth: 0, curve: 0.5, mw: 1, eyes: '', blush: 0, sweat: 0, tear: 0, shade: 0, chew: 0, hl: null, hr: null, hlr: 0, hrr: 0, hands: 1, fist: 0, hat: 1, mute: 0, blink: 1, idle: 1 };
const CHEEK = `uniform float uCheek; float bump(vec3 p,float s){ vec3 c=vec3(s*.62,-.38,.68); vec3 d=p-c; return .46*uCheek*exp(-dot(d,d)/.15); }`;
const CHN = `{ vec3 c1=vec3(  .62,-.38,.68),c2=vec3(-  .62,-.38,.68); vec3 gr=-2.*(position-c1)/.15*bump(position,1.)-2.*(position-c2)/.15*bump(position,-1.); objectNormal=normalize(objectNormal-(gr-objectNormal*dot(gr,objectNormal))); }`;
const CHP = `transformed+=normalize(position)*(bump(position,1.)+bump(position,-1.));`;
const hand = open => { const p = [G.sph(0.21, 16, 12).scale(1, 1.05, 0.8)]; for (let i = -1; i <= 1; i++) p.push(open ? G.cap(0.075, 0.16).rotateZ(-i * 0.32).translate(i * 0.13, 0.25 - Math.abs(i) * 0.03, 0) : G.sph(0.092, 10, 8).translate(i * 0.12, 0.10, 0.14)); p.push(G.cap(0.07, 0.10).rotateZ(-1.0).translate(0.24, 0.02, 0.05)); return mergeGeometries(p.map(q => q.toNonIndexed())); };
const HO = hand(true), HF = hand(false), BODY = G.sph(1, 72, 48);
export class Ball {
  constructor(id, cfg = {}) {
    this.id = id; this.cfg = cfg; const root = this.root = new THREE.Group(), body = this.body = new THREE.Group(); root.add(body); root.visible = false; this.face = new Face(cfg, cfg.res || 640);
    const u = this.u = { uFlag: { value: flagTex(cfg.flag || id) }, uFace: { value: this.face.t }, uCheek: { value: 0 }, uRed: { value: 0 }, uGhost: { value: 0 } };
    const m = toon({ color: '#ffffff', rim: 0.55 }), old = m.onBeforeCompile; m.onBeforeCompile = s => { old(s); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${CHEEK}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${CHN}`).replace('vRest=position;', `vRest=position; ${CHP}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uFlag,uFace; uniform float uRed,uGhost;').replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 d=normalize(vRest); float lon=atan(d.x,d.z),lat=asin(clamp(d.y,-1.,1.)); float px=length(fwidth(vRest)); vec3 fl=textureLod(uFlag,vec2(.5+lon/3.5,.5+lat/2.9),log2(max(1.,px*220.))).rgb;
          diffuseColor.rgb=mix(fl,vec3(.93,.07,.03),uRed*(.55+.45*smoothstep(-.6,.7,d.y))); vec2 fu=vec2(.5+lon/2.5,.5+lat/2.5); vec4 fc=textureLod(uFace,fu,log2(max(1.,px*float(textureSize(uFace,0).x)/2.5))); if(abs(lon)<1.25&&abs(lat)<1.25) diffuseColor.rgb=diffuseColor.rgb*(1.-fc.a)+fc.rgb; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.75,1.),uGhost*.45); }`); }; m.customProgramCacheKey = () => 'ball';
    const b = this.mesh = new THREE.Mesh(BODY, m); b.castShadow = b.receiveShadow = true; body.add(b);
    const om = outlineMat({ width: 0.0032 }); om.uniforms.uCheek = u.uCheek; om.vertexShader = om.vertexShader.replace('#include <common>', `#include <common>\n${CHEEK}`).replace('vec3 transformed=position;', `vec3 transformed=position; ${CHP}`); const o = new THREE.Mesh(BODY, om); o.frustumCulled = false; b.add(o);
    this.hat = (HATS[cfg.hat || id] || (() => new THREE.Group()))(); body.add(this.hat);
    this.H = {}; for (const k of ['l', 'r']) { const g = new THREE.Group(); g.userData.o = mk(HO, '#fbfbff', { parent: g, w: 0.0026 }); g.userData.f = mk(HF, '#fbfbff', { parent: g, w: 0.0026 }); root.add(g); this.H[k] = g; }
  }
  /** Applies a pose at time t; lv is the current voice loudness (lip-sync), lb the same smoothed for the body. */
  set(p, t, lv = 0, lb = lv) {
    p = { ...POSE, ...p }; this.p = p; const seed = this.cfg.seed || 1, R = this.root; R.visible = true; if (p.mute) lv = lb = 0;
    const br = p.idle * 0.018 * Math.sin(t * 3.1 + seed * 2), sq = clamp(p.sq + br + lb * 0.06, -0.6, 0.9), sy = 1 + sq, sx = 1 / Math.sqrt(sy);
    R.position.set(p.x, p.y, p.z); R.rotation.set(0, p.ry, 0); R.scale.setScalar(p.s); this.body.position.y = sy; this.body.scale.set(sx, sy, sx); this.body.rotation.set(p.rx + lb * -0.055, 0, p.rz + p.idle * 0.012 * Math.sin(t * 1.7 + seed));
    const f = { ...p }, bl = p.blink && !p.eyes ? (() => { const c = t * 0.31 + seed * 0.37, k = Math.floor(c), a = (c - k) / 0.31 - 1.6 * hash(k + seed * 9); return a > 0 && a < 0.14 ? Math.abs(a / 0.07 - 1) : 1; })() : 1; f.open = p.open * bl; f.mouth = Math.max(p.mouth, lv > 0.05 ? 0.12 + lv * 0.72 : 0); f.lx += p.idle * 0.12 * noise1(t * 0.7 + seed * 5); f.browY += lb * 0.28; this.face.draw(f, t);
    this.u.uCheek.value = p.cheek; this.u.uRed.value = p.red; this.u.uGhost.value = p.ghost || 0; this.hat.visible = !!p.hat; if (p.hat) { this.hat.position.y = (p.hatY || 0) + Math.max(0, sq) * -0.03; }
    for (const [k, s] of [['l', -1], ['r', 1]]) { const h = this.H[k], q = p['h' + k] || [s * 1.22, -0.28 + 0.06 * Math.sin(t * 2.6 + seed + s), 0.42]; h.visible = !!p.hands; h.position.set(q[0], sy + q[1], q[2]); h.scale.set(s > 0 ? 1 : -1, 1, 1).multiplyScalar(1.18); h.rotation.set(q[3] || 0, q[4] || 0, (p['h' + k + 'r'] || 0) + (p['h' + k] ? 0 : s * 0.25)); const fist = p.fist === 1 || p.fist === k; h.userData.o.visible = !fist; h.userData.f.visible = fist; }
    R.updateMatrixWorld(true); return this;
  }
  at(k) { const o = k === 'body' ? this.body : this.H[k]; return new THREE.Vector3().setFromMatrixPosition(o.matrixWorld); }
}
