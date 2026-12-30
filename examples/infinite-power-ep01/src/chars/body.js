// Skeleton + skinned body/clothes for a character config.
import * as THREE from 'three';
import { V } from '../core/util.js';
import { Loft } from './loft.js';
const C = h => new THREE.Color(h);
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), S2 = Math.SQRT1_2;

export function buildSkeleton(cfg) {
  const sw = cfg.shoulder, up = 0.255 * cfg.arm, fo = 0.235 * cfg.arm, L = cfg.leg;
  const defs = [], pos = {}, add = (n, par, p) => { defs.push([n, par]); pos[n] = p; };
  const hy = 0.86 * L;
  add('hips', null, V(0, hy, 0)); add('spine', 'hips', V(0, hy + 0.11, 0)); add('chest', 'spine', V(0, hy + 0.27, 0));
  add('neck', 'chest', V(0, hy + 0.455, -0.006)); add('head', 'neck', V(0, hy + 0.508, 0.006));
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    const sh = V(m * sw, hy + 0.392, 0), dA = V(m * S2, -S2, 0);
    add('ua' + s, 'chest', sh); add('fa' + s, 'ua' + s, sh.clone().addScaledVector(dA, up)); add('hd' + s, 'fa' + s, sh.clone().addScaledVector(dA, up + fo));
    const h = pos['hd' + s], nrm = V(-m * S2, -S2, 0);
    const F = [['f1', 0.026, 0.078, 0.036, 0.034], ['f2', 0.009, 0.082, 0.040, 0.037], ['f3', -0.009, 0.079, 0.037, 0.035], ['f4', -0.026, 0.072, 0.029, 0.028]];
    for (const [f, z, st, l1] of F) {
      const a = h.clone().addScaledVector(dA, st).addScaledVector(Z, z); add(f + 'a' + s, 'hd' + s, a); add(f + 'b' + s, f + 'a' + s, a.clone().addScaledVector(dA, l1));
    }
    const ta = h.clone().addScaledVector(dA, 0.026).addScaledVector(Z, 0.026).addScaledVector(nrm, 0.004), td = dA.clone().multiplyScalar(0.62).addScaledVector(Z, 0.72).addScaledVector(nrm, 0.25).normalize();
    add('tha' + s, 'hd' + s, ta); add('thb' + s, 'tha' + s, ta.clone().addScaledVector(td, 0.036));
    add('th' + s, 'hips', V(m * 0.082, hy - 0.03, 0)); add('kn' + s, 'th' + s, V(m * 0.086, hy * 0.53, 0.004)); add('ft' + s, 'kn' + s, V(m * 0.088, 0.075, -0.012));
  }
  const bones = {}, list = [], idx = {};
  defs.forEach(([n, par], i) => { const b = new THREE.Bone(); b.name = n; bones[n] = b; list.push(b); idx[n] = i; b.position.copy(pos[n]); if (par) { b.position.sub(pos[par]); bones[par].add(b); } });
  return { bones, list, idx, rest: pos, len: { up, fo, th: pos.thL.distanceTo(pos.knL), sh: pos.knL.distanceTo(pos.ftL) } };
}

export function buildBody(cfg, sk) {
  const g = new Loft(sk.idx), P = sk.rest, hy = P.hips.y, k = cfg.bulk, c = Object.fromEntries(Object.entries(cfg.col).map(([a, b]) => [a, C(b)]));
  const r = (y, rx, rz, w, col, o = {}) => ({ c: V(0, hy + y, o.z || 0), u: X, v: Z, rx: rx * k, rz: rz * k, w, col, ...o });
  const coat = cfg.outfit === 'coat';
  // neck (skin) and shirt
  g.loft([r(0.40, 0.056, 0.05, { chest: 1 }, c.skin), r(0.475, 0.044, 0.044, { neck: 1 }, c.skin), r(0.56, 0.042, 0.044, { neck: 0.2, head: 0.8 }, c.skin, { z: 0.004 })], { seg: 14 });
  g.loft([r(-0.08, 0.118, 0.085, { hips: 1 }, c.shirt), r(0.10, 0.106, 0.076, { spine: 1 }, c.shirt), r(0.27, 0.13, 0.088, { chest: 1 }, c.shirt), r(0.40, 0.10, 0.07, { chest: 1 }, c.shirt), r(0.452, 0.058, 0.056, { chest: 0.7, neck: 0.3 }, c.trim2)], { seg: 20, cap0: true });
  // jacket / coat body
  const jc = (a, h) => (cfg.panel && Math.abs(Math.sin(a)) < 0.55 && h < 0.9 ? c.panel : c.coat);
  const gp = cfg.gap;
  g.loft([
    ...(coat ? [r(-0.52, 0.232, 0.232, { hips: 0.22, thL: 0.39, thR: 0.39 }, c.trim, { flex: 1, gap: 0.55 }), r(-0.49, 0.228, 0.228, { hips: 0.22, thL: 0.39, thR: 0.39 }, jc, { flex: 0.95, gap: 0.52 }), r(-0.28, 0.190, 0.182, { hips: 0.16, thL: 0.42, thR: 0.42 }, jc, { flex: 0.55, gap: 0.36 }), r(-0.12, 0.170, 0.150, { hips: 0.3, thL: 0.35, thR: 0.35 }, jc, { flex: 0.3, gap: 0.27 })] :
      [r(-0.115, 0.170, 0.130, { hips: 1 }, c.trim, { flex: 0.5, gap: gp[0] }), r(-0.095, 0.167, 0.127, { hips: 1 }, c.coat, { flex: 0.45, gap: gp[0] })]),
    r(0.0, coat ? 0.146 : 0.148, 0.112, { hips: 0.8, spine: 0.2 }, jc, { flex: 0.12, gap: gp[1] }), r(0.12, 0.130, 0.097, { spine: 1 }, jc, { gap: gp[1] }), r(0.27, 0.156, 0.108, { chest: 1 }, jc, { gap: gp[2] }),
    r(0.375, 0.156, 0.092, { chest: 1 }, c.coat, { gap: gp[2] }), r(0.43, 0.108, 0.078, { chest: 1 }, c.coat, { gap: gp[3] }), r(0.462, 0.072, 0.064, { chest: 0.7, neck: 0.3 }, c.coat, { gap: gp[3] }),
  ], { seg: 34, edge: c.trim, split: coat ? ['thL', 'thR'] : null, breaks: cfg.panel ? [0.5824, Math.PI - 0.5824, Math.PI + 0.5824, 2 * Math.PI - 0.5824] : null });
  // collar (tall) or hood
  if (cfg.collar) g.loft([r(0.448, 0.074, 0.068, { chest: 0.8, neck: 0.2 }, c.coat, { gap: 0.42 }), r(0.50, 0.080, 0.074, { neck: 1 }, c.coat, { gap: 0.52 }), r(0.545, 0.090, 0.082, { neck: 1 }, c.trim, { gap: 0.72, z: -0.006 })], { seg: 22, edge: c.trim });
  if (cfg.hood) {
    g.loft([r(0.435, 0.076, 0.070, { chest: 1 }, c.hood, { gap: 0.5 }), r(0.472, 0.092, 0.084, { chest: 0.6, neck: 0.4 }, c.hood, { gap: 0.62 }), r(0.492, 0.080, 0.074, { chest: 0.5, neck: 0.5 }, c.hood, { gap: 0.72 })], { seg: 20, edge: c.trim });
    g.loft([r(0.485, 0.05, 0.03, { chest: 1 }, c.hood, { z: -0.082 }), r(0.45, 0.092, 0.050, { chest: 1 }, c.hood, { z: -0.094 }), r(0.38, 0.086, 0.044, { chest: 1 }, c.hood, { z: -0.104 }), r(0.30, 0.02, 0.012, { chest: 1 }, c.hood, { z: -0.104 })], { seg: 16, cap0: true, cap1: true });
  }
  // hips + belt
  g.loft([r(-0.12, 0.105, 0.09, { hips: 1 }, c.pants), r(-0.06, 0.124, 0.098, { hips: 1 }, c.pants), r(0.035, 0.116, 0.088, { hips: 1 }, c.belt), r(0.065, 0.112, 0.084, { hips: 0.7, spine: 0.3 }, c.belt)], { seg: 20, cap0: true });
  for (const [s, m] of [['L', 1], ['R', -1]]) arm(g, cfg, c, P, s, m), leg(g, cfg, c, P, s, m);
  return g.build();
}
function arm(g, cfg, c, P, s, m) {
  const dA = V(m * S2, -S2, 0), n = V(-m * S2, -S2, 0), k = cfg.bulk, sh = P['ua' + s], el = P['fa' + s], hd = P['hd' + s];
  const at = (o, d, rx, rz, w, col, e = {}) => ({ c: o.clone().addScaledVector(dA, d).add(e.off || V()), u: Z, v: n, rx: rx * k, rz: rz * k, w, col, ...e });
  const ua = 'ua' + s, fa = 'fa' + s, h = 'hd' + s, fo = el.distanceTo(hd);
  g.loft([at(sh, -0.045, 0.054, 0.045, { chest: 0.9, [ua]: 0.1 }, c.coat, { off: V(0, -0.034, 0) }), at(sh, 0.0, 0.062, 0.056, { chest: 0.5, [ua]: 0.5 }, c.coat, { off: V(0, -0.010, 0) }), at(sh, 0.07, 0.058, 0.056, { [ua]: 1 }, c.coat), at(el, -0.055, 0.049, 0.047, { [ua]: 1 }, c.coat),
    at(el, 0, 0.049, 0.047, { [ua]: 0.5, [fa]: 0.5 }, c.coat), at(el, 0.055, 0.049, 0.047, { [fa]: 1 }, c.coat), at(el, fo - 0.055, 0.047, 0.044, { [fa]: 1 }, c.cuff), at(el, fo - 0.018, 0.047, 0.043, { [fa]: 1 }, c.cuff), at(el, fo - 0.012, 0.033, 0.029, { [fa]: 1 }, c.trim2)], { seg: 16, cap1: true });
  // palm
  const sk = c.glove || c.skin, q = (d, rx, rz, w, o = {}) => ({ c: hd.clone().addScaledVector(dA, d).addScaledVector(Z, o.z || 0), u: Z, v: n, rx, rz, w, col: sk, sq: o.sq || 0.8 });
  g.loft([q(-0.03, 0.022, 0.018, { [fa]: 1 }), q(0.004, 0.023, 0.018, { [fa]: 0.4, [h]: 0.6 }), q(0.032, 0.034, 0.018, { [h]: 1 }), q(0.066, 0.038, 0.016, { [h]: 1 }), q(0.084, 0.036, 0.012, { [h]: 1 })], { seg: 16, cap1: true });
  const fin = (a, b, rad, tipL) => {
    const A = P[a + s], B = P[b + s], d = B.clone().sub(A).normalize(), u = V().crossVectors(d, n).normalize(), v = V().crossVectors(d, u).normalize(), an = a + s, bn = b + s;
    const f = (o, l, rr, w) => ({ c: o.clone().addScaledVector(d, l), u, v, rx: rr, rz: rr, w, col: sk });
    g.loft([f(A, -0.014, rad * 0.95, { [h]: 1 }), f(A, 0.004, rad, { [h]: 0.4, [an]: 0.6 }), f(B, -0.010, rad * 0.95, { [an]: 1 }), f(B, 0.0, rad * 0.98, { [an]: 0.5, [bn]: 0.5 }), f(B, 0.012, rad * 0.93, { [bn]: 1 }), f(B, tipL, rad * 0.78, { [bn]: 1 }), f(B, tipL + rad * 0.5, rad * 0.35, { [bn]: 1 })], { seg: 8, sub: 2, cap1: true });
  };
  fin('f1a', 'f1b', 0.0094, 0.030); fin('f2a', 'f2b', 0.0098, 0.033); fin('f3a', 'f3b', 0.0094, 0.031); fin('f4a', 'f4b', 0.0084, 0.025); fin('tha', 'thb', 0.0112, 0.026);
}
function leg(g, cfg, c, P, s, m) {
  const th = 'th' + s, kn = 'kn' + s, ft = 'ft' + s, k = cfg.bulk, T = P[th], N = P[kn], F = P[ft];
  const at = (o, y, rx, rz, w, col = c.pants, z = 0) => ({ c: V(o.x, o.y + y, o.z + z), u: X, v: Z, rx: rx * k, rz: rz * k, w, col });
  g.loft([at(T, 0.05, 0.056, 0.078, { hips: 1 }), at(T, -0.03, 0.068, 0.080, { hips: 0.4, [th]: 0.6 }), at(T, -0.16, 0.068, 0.074, { [th]: 1 }), at(N, 0.06, 0.055, 0.058, { [th]: 1 }), at(N, 0, 0.053, 0.056, { [th]: 0.5, [kn]: 0.5 }), at(N, -0.06, 0.051, 0.054, { [kn]: 1 }, c.pants, -0.006), at(N, -0.17, 0.051, 0.055, { [kn]: 1 }, c.pants, -0.012),
    at(F, 0.045, 0.05, 0.054, { [kn]: 1 }), at(F, 0.02, 0.052, 0.058, { [kn]: 1 }), at(F, 0.015, 0.03, 0.03, { [kn]: 1 })], { seg: 16, cap0: true });
  const z = (d, y, rx, ry, col, w = { [ft]: 1 }) => ({ c: V(F.x, y, F.z + d), u: X, v: Y, rx: rx * k, rz: ry, w, col, sq: 0.75 });
  const shoe = (a) => (Math.sin(a) < -0.45 ? c.sole : c.shoe);
  g.loft([z(-0.068, 0.04, 0.022, 0.028, shoe), z(-0.055, 0.052, 0.038, 0.046, shoe), z(0.0, 0.055, 0.043, 0.053, shoe), z(0.05, 0.043, 0.045, 0.042, shoe), z(0.11, 0.034, 0.047, 0.033, shoe), z(0.155, 0.028, 0.038, 0.027, shoe), z(0.172, 0.026, 0.018, 0.016, shoe)], { seg: 18, cap0: true, cap1: true, breaks: [Math.PI + 0.4668, 2 * Math.PI - 0.4668] });
  g.loft([at(F, -0.02, 0.040, 0.046, { [ft]: 1 }, c.shoe), at(F, 0.05, 0.040, 0.044, { [ft]: 0.5, [kn]: 0.5 }, c.shoe)], { seg: 12 });
}
