// Mesh shorthand: toon material (cached per look) + ink outline + shadows.
import * as THREE from 'three';
import { toon, ink } from './toon.js';
const cache = {};
export const mat = (color, o = {}) => cache[color + JSON.stringify(o)] ||= toon({ color, rim: 0.45, ...o });
export function mk(geo, color, { w = 0.0022, pos, rot, scl, parent, noInk, ...o } = {}) {
  const m = new THREE.Mesh(geo, color.isMaterial ? color : mat(color, o)); m.castShadow = m.receiveShadow = true; if (pos) m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scl) Array.isArray(scl) ? m.scale.set(...scl) : m.scale.setScalar(scl);
  if (!noInk) ink(m, { width: w }); if (parent) parent.add(m); return m;
}
export const G = {
  box: (x, y, z) => new THREE.BoxGeometry(x, y, z), sph: (r = 1, a = 28, b = 18) => new THREE.SphereGeometry(r, a, b), cyl: (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n), cone: (r, h, n = 20) => new THREE.ConeGeometry(r, h, n),
  tor: (r, t, a = 10, b = 40, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, a, b, arc), lathe: (p, n = 32) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n), dome: (r, th = Math.PI / 2, n = 28) => new THREE.SphereGeometry(r, n, 14, 0, Math.PI * 2, 0, th),
  rbox: (x, y, z, r = 0.08) => { const s = new THREE.Shape(), a = x / 2 - r, b = y / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, { depth: z - r * 1.2, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r * 0.6, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, -(z - r * 1.2) / 2); return g; },
  cap: (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14), tube: (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 8),
};
export { THREE };
