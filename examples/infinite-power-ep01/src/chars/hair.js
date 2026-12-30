// Hair: a scalp cap plus many tapered, curved clumps. Tips carry flex weights for secondary motion.
import * as THREE from 'three';
import { V, rng, lerp } from '../core/util.js';
import { Loft } from './loft.js';
const skull = (az, el, k = 1) => V(Math.sin(az) * Math.cos(el) * 0.098 * k, 0.142 + Math.sin(el) * 0.108 * k, Math.cos(az) * Math.cos(el) * (Math.cos(az) > 0 ? 0.098 : 0.112) * k);
const D = Math.PI / 180;
export function hairGeometry(style, hex, seed = 3) {
  const g = new Loft({ h: 0 }), r = rng(seed), base = new THREE.Color(hex);
  const clump = (az, el, out, down, len, w, o = {}) => {
    const root = skull(az * D, el * D, o.k || 0.98), n = root.clone().sub(V(0, 0.142, 0)).normalize();
    const lay = o.lay ?? 0.55, td = V(n.x * n.y, n.y * n.y - 1, n.z * n.y); if (td.lengthSq() > 1e-6) td.normalize();
    const d0 = n.clone().multiplyScalar(out).addScaledVector(td, lay).add(V(o.sx || 0, o.up || 0, o.sz || 0)).normalize(), d1 = V(n.x * 0.10 + (o.tx || 0), -down, n.z * 0.10 + (o.tz || 0));
    const at = s => root.clone().addScaledVector(d0, len * s * (1 - 0.45 * s)).addScaledVector(d1, len * s * s * 0.75), rings = [], M = 6, ph = r(), U = V().crossVectors(d0, d1); if (U.lengthSq() < 1e-4) U.set(1, 0, 0); U.normalize();
    const shade = lerp(0.82, 1.18, r()), col = base.clone().multiplyScalar(shade);
    for (let i = 0; i <= M; i++) {
      const s = i / M, c = at(s), t = at(Math.min(1, s + 0.02)).sub(at(Math.max(0, s - 0.02))).normalize();
      const u = U.clone(), v = V().crossVectors(t, u).normalize();
      const p = (1 - Math.pow(s, 1.7)) * ((o.p0 ?? 0.75) + (1.3 - (o.p0 ?? 0.75)) * Math.sin(Math.min(1, s * 1.6) * Math.PI * 0.75));
      rings.push({ c, u, v, rx: w * p + 0.0004, rz: w * (o.fl ?? 0.42) * p + 0.0003, w: { h: 1 }, col, flex: s * (o.flex ?? 1), sq: 1.15 });
    }
    g.loft(rings, { seg: 8, sub: 2, cap0: true, cap1: true, phase: ph });
  };
  const j = a => (r() - 0.5) * 2 * a;
  const crown = (step, lo, front, fn) => { let k = 0; for (let e = 86; e > lo; e -= step, k++) { const n = Math.round(3 + 11 * Math.cos(e * D)); for (let i = 0; i < n; i++) { const az = -180 + (i + (k % 2) * 0.5) * 360 / n + j(7), a = ((az + 540) % 360) - 180; if (Math.abs(a) < front && e < 70) continue; fn(a, e + j(4), e); } } };
  if (style === 'messy') {
    for (const [az, len, w, tx, el] of [[-62, .175, .034, .02, 44], [-42, .165, .035, .16, 50], [-22, .165, .037, -.06, 54], [-3, .165, .034, .26, 56], [17, .155, .036, -.14, 54], [38, .165, .035, .06, 50], [60, .175, .034, .04, 44], [-32, .135, .022, .40, 60], [28, .13, .022, -.46, 60], [6, .14, .02, .1, 64]])
      clump(az, el, 0.66, 1.0, len * 1.04, w, { tx, tz: -0.16 * Math.cos(az * D), up: 0.03, lay: 0.8, flex: 0.7, k: 1.03 });
    for (const s of [-1, 1]) for (const [az, el, len, f] of [[74, 34, .185, .1], [90, 30, .17, .25], [106, 22, .155, .4]]) clump(s * az, el, 0.42, 1.0, len, 0.034, { tx: s * f * 0.7, tz: 0.05, flex: 0.7, k: 1.03 });
    crown(15, 22, 38, (a, e, e0) => clump(a, e, 0.42, 0.42 + 0.35 * r(), 0.135 + 0.055 * r(), 0.031 + 0.007 * r(), { p0: 0.18, fl: 0.36, lay: 0.8, up: 0.10 * r() + (e0 > 60 ? 0.16 : 0), sx: j(0.45), sz: j(0.35), tx: Math.sin(a * D) * 0.06, tz: Math.cos(a * D) * 0.10, k: 1.0 }));
    for (let i = 0; i < 9; i++) clump(116 + i * 16 + j(4), -4, 0.30, 0.8, 0.10 + 0.03 * r(), 0.034, { tx: j(0.25), tz: -0.10 });
  } else if (style === 'sleek') {
    for (const [az, len, w, tx, el, up] of [[-64, .20, .034, -.05, 46, .05], [-46, .195, .036, -.10, 54, .15], [-26, .19, .036, -.16, 60, .3], [-9, .185, .032, -.10, 64, .4], [12, .19, .036, .34, 64, .4], [32, .19, .036, .26, 58, .25], [54, .20, .034, .10, 48, .1], [2, .15, .018, .02, 66, .3]])
      clump(az, el, 0.80, 0.95, len * 0.98, w, { tx, tz: -0.12 * Math.cos(az * D), up: up * 0.35, lay: 0.7, flex: 0.6, k: 1.03 });
    for (const s of [-1, 1]) for (const [az, el, len] of [[76, 34, .165], [93, 27, .15], [110, 18, .14]]) clump(s * az, el, 0.32, 1.1, len, 0.034, { tz: -0.10, tx: s * 0.04, flex: 0.7, k: 1.03 });
    crown(15, 18, 44, (a, e) => clump(a, e, 0.34, 0.62, 0.150 + 0.05 * r(), 0.032, { p0: 0.2, fl: 0.36, lay: 0.7, up: 0.06, sz: -0.38, tz: -0.30, k: 1.04 }));
    for (let i = 0; i < 9; i++) clump(116 + i * 16, -4, 0.22, 1.0, 0.13 + 0.03 * r(), 0.034, { tz: -0.16 });
  } else { // 'bob' | 'short' | 'long' for students
    const L = style === 'long' ? 0.30 : style === 'bob' ? 0.17 : 0.09;
    for (let i = 0; i < 7; i++) clump(-60 + i * 20, 46 + 9 * Math.cos((i - 3) * 0.4), 0.62, 1.0, 0.160 + j(0.012), 0.038, { tx: j(0.16), tz: -0.14, lay: 0.8, flex: 0.6, k: 1.03 });
    crown(17, 16, 46, (a, e) => clump(a, e, 0.36, style === 'short' ? 0.5 : 1.0, L * (0.8 + 0.2 * r()) + 0.06, 0.036, { p0: 0.25, fl: 0.38, lay: 0.8, k: 1.03 }));
    for (let i = 0; i < 13; i++) clump(74 + i * 17.6, 6, 0.2, 1.1, L * (0.85 + 0.2 * r()) + 0.03, 0.036, { lay: 0.6, k: 1.02 });
  }
  const geo = g.build();
  // scalp cap
  const s = new THREE.SphereGeometry(1, 40, 30), p = s.attributes.position, ix = s.index.array, keep = [];
  const ok = i => { const y = p.getY(i), z = p.getZ(i); return y > -0.42 + 0.0 && !(z > 0.18 && y < 0.50) && !(z > -0.12 && y < -0.1); };
  for (let i = 0; i < ix.length; i += 3) if (ok(ix[i]) && ok(ix[i + 1]) && ok(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2]);
  const P = [], c = []; for (let i = 0; i < p.count; i++) { P.push(p.getX(i) * 0.104, 0.142 + p.getY(i) * (p.getY(i) > 0 ? 0.114 : 0.138), p.getZ(i) * (p.getZ(i) > 0 ? 0.103 : 0.118)); c.push(base.r * 0.8, base.g * 0.8, base.b * 0.8); }
  return mergeInto(geo, P, c, keep);
}
function mergeInto(g, P, c, idx) {
  const n = g.attributes.position.count, m = P.length / 3, o = new THREE.BufferGeometry(), cat = (k, arr, s) => { const a = new Float32Array(n * s + arr.length); a.set(g.attributes[k].array.subarray ? g.attributes[k].array : new Float32Array(g.attributes[k].array)); a.set(arr, n * s); o.setAttribute(k, new THREE.BufferAttribute(a, s)); };
  cat('position', P, 3); cat('color', c, 3); cat('aFlex', new Float32Array(m), 1); cat('aPhase', new Float32Array(m), 1);
  o.setIndex([...g.index.array, ...idx.map(i => i + n)]); o.computeVertexNormals(); return o;
}
