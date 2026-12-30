// Lofted, skinned geometry builder used for bodies, clothing, hands and hair.
import * as THREE from 'three';
import { V } from '../core/util.js';
export class Loft {
  constructor(bones) { this.b = bones; this.p = []; this.c = []; this.si = []; this.sw = []; this.f = []; this.ph = []; this.i = []; }
  vert(pos, col, w, flex, ph) {
    const n = this.p.length / 3; this.p.push(pos.x, pos.y, pos.z); this.c.push(col.r, col.g, col.b); this.f.push(flex); this.ph.push(ph);
    const e = [...w].sort((a, b) => b[1] - a[1]).slice(0, 4); while (e.length < 4) e.push([0, 0]);
    const s = e.reduce((a, x) => a + x[1], 0) || 1; e.forEach(x => { this.si.push(x[0]); this.sw.push(x[1] / s); }); return n;
  }
  /** rings: {c, u, v, rx, rz, w:{bone:weight}, col, flex, gap, sq}. Control rings are Catmull-Rom subdivided. */
  loft(rings, { seg = 16, sub = 3, cap0 = false, cap1 = false, phase = 0, edge = null, center = Math.PI / 2, breaks = null, split = null } = {}) {
    const R = [], n = rings.length, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    const at = i => rings[Math.max(0, Math.min(n - 1, i))];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < sub; k++) {
      if (k === 0 && i > 0 && rings[i].col !== rings[i - 1].col) { const e = rings[i]; R.push({ flex: 0, gap: 0, sq: 1, h: i / (n - 1) - 1e-4, ...e, col: rings[i - 1].col }); } // hard colour edge
      const t = k / sub, [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)], s = f => cr(f(a), f(b), f(c), f(e), t), l = f => f(b) * (1 - t) + f(c) * t;
      const w = {}; for (const q in b.w) w[q] = b.w[q] * (1 - t); for (const q in c.w) w[q] = (w[q] || 0) + c.w[q] * t;
      R.push({ c: V(s(r => r.c.x), s(r => r.c.y), s(r => r.c.z)), u: b.u.clone().lerp(c.u, t).normalize(), v: b.v.clone().lerp(c.v, t).normalize(),
        rx: Math.max(1e-4, s(r => r.rx)), rz: Math.max(1e-4, s(r => r.rz)), w, col: b.col, flex: l(r => r.flex || 0), gap: l(r => r.gap || 0), sq: l(r => r.sq || 1), h: (i + t) / (n - 1) });
    }
    const z = rings[n - 1]; R.push({ flex: 0, gap: 0, sq: 1, h: 1, ...z });
    const open = R.some(r => r.gap > 0), base = [], eF = edge ? 0.022 : 0;
    const fr = []; for (let k = 0; k < (open ? seg + 1 : seg); k++) fr.push(k / seg);
    if (open && edge) fr.splice(1, 0, eF, eF + 1e-3), fr.splice(fr.length - 1, 0, 1 - eF - 1e-3, 1 - eF);
    const gm = Math.max(...R.map(r => r.gap || 0)), ang = (r, f) => open ? center + r.gap + f * (2 * Math.PI - 2 * r.gap) : f * 2 * Math.PI;
    const C2 = fr.map(f => ({ f })); for (const b of breaks || []) { const a0 = b < center + gm ? b + 2 * Math.PI : b; let q = C2.findIndex(o => (o.a ?? ang({ gap: gm * 0.6 }, o.f)) > a0); if (q < 0) q = C2.length; C2.splice(q, 0, { a: a0 - 2e-3 }, { a: a0 + 2e-3 }); }
    const cols = C2.length;
    for (const r of R) {
      const row = [];
      for (let k = 0; k < cols; k++) {
        const a = C2[k].a ?? ang(r, C2[k].f);
        const ca = Math.cos(a), sa = Math.sin(a), q = r.sq || 1;
        const x = Math.sign(ca) * Math.abs(ca) ** q * r.rx, y = Math.sign(sa) * Math.abs(sa) ** q * r.rz;
        const pos = r.c.clone().addScaledVector(r.u, x).addScaledVector(r.v, y);
        let col = typeof r.col === 'function' ? r.col(a, r.h) : r.col; if (edge && open && (k < 2 || k > cols - 3)) col = edge;
        let W = r.w; if (split && (W[split[0]] || W[split[1]])) { const q3 = (W[split[0]] || 0) + (W[split[1]] || 0), z = Math.max(0, Math.min(1, pos.x / 0.10 + 0.5)); W = { ...W, [split[0]]: q3 * z, [split[1]]: q3 * (1 - z) }; } // each side of a coat follows its own leg
        row.push(this.vert(pos, col, Object.entries(W).map(([q2, w]) => [this.b[q2], w]), r.flex || 0, phase));
      }
      base.push(row);
    }
    const dir = rings[1].c.clone().sub(rings[0].c), flip = new THREE.Vector3().crossVectors(rings[0].u, rings[0].v).dot(dir) < 0;
    const tri = (a, b, c) => flip ? this.i.push(a, c, b) : this.i.push(a, b, c);
    for (let j = 0; j < base.length - 1; j++) for (let k = 0; k < (open ? cols - 1 : cols); k++) {
      const k2 = (k + 1) % cols, a = base[j][k], b = base[j][k2], c = base[j + 1][k], e = base[j + 1][k2]; tri(a, b, c); tri(b, e, c);
    }
    const cap = (row, r, s) => { const m = this.vert(r.c, typeof r.col === 'function' ? r.col(0, r.h) : r.col, Object.entries(r.w).map(([q, w]) => [this.b[q], w]), r.flex || 0, phase);
      for (let k = 0; k < cols; k++) s ? tri(m, row[k], row[(k + 1) % cols]) : tri(m, row[(k + 1) % cols], row[k]); };
    if (cap0) cap(base[0], R[0], false); if (cap1) cap(base[base.length - 1], R[R.length - 1], true);
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setAttribute('aFlex', new THREE.Float32BufferAttribute(this.f, 1)); g.setAttribute('aPhase', new THREE.Float32BufferAttribute(this.ph, 1));
    g.setIndex(this.i); g.computeVertexNormals(); return g;
  }
}
