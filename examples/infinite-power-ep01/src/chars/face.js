// Animated hand-drawn anime face, painted to a canvas every frame and front-projected on the 3D head.
import * as THREE from 'three';
import { clamp, lerp } from '../core/util.js';
export const FACE0 = { open: 1, brow: 0, browY: 0, lx: 0, ly: 0, pupil: 1, mouth: 0, mw: 0.5, curve: 0, teeth: 0, glow: 0, sweat: 0, blush: 0, shade: 0, dirt: 0, white: 0 };
const S = 1024; // logical units (canvas is res x res)
export class Face {
  constructor(cfg, res = 1024) {
    this.cfg = cfg; this.k = res / S;
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = res; return c; };
    this.c = mk(); this.e = mk(); this.x = this.c.getContext('2d'); this.g = this.e.getContext('2d');
    const T = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    this.map = T(this.c); this.emi = T(this.e); this.key = '';
  }
  draw(f) {
    const key = JSON.stringify(f, (k, v) => typeof v === 'number' ? Math.round(v * 250) : v); if (key === this.key) return; this.key = key;
    const { x, g, cfg } = this; x.setTransform(this.k, 0, 0, this.k, 0, 0); g.setTransform(this.k, 0, 0, this.k, 0, 0);
    x.fillStyle = cfg.col.skin; x.fillRect(0, 0, S, S); g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
    const dark = cfg.skinShade;
    // soft cheeks / nose / jaw shading
    if (f.blush) { x.globalAlpha = f.blush * 0.5; x.fillStyle = '#e0604a'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(512 + s * 215, 665, 66, 26, 0, 0, 7); x.fill(); } x.globalAlpha = 1; }
    x.fillStyle = dark; x.beginPath(); x.moveTo(508, 640); x.lineTo(536, 700); x.lineTo(498, 706); x.closePath(); x.fill();
    x.strokeStyle = cfg.line; x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 5; x.beginPath(); x.moveTo(497, 707); x.quadraticCurveTo(512, 713, 527, 706); x.stroke();
    if (f.shade) { const q = x.createLinearGradient(0, 330, 0, 620); q.addColorStop(0, `rgba(24,20,56,${0.78 * f.shade})`); q.addColorStop(1, 'rgba(24,20,56,0)'); x.fillStyle = q; x.fillRect(0, 0, S, S); }
    for (const s of [-1, 1]) this.eye(s, f);
    this.mouth(f);
    if (cfg.scar) { x.strokeStyle = '#a8564c'; x.lineWidth = 13; x.beginPath(); x.moveTo(716, 392); x.quadraticCurveTo(672, 540, 648, 742); x.stroke(); x.strokeStyle = '#f0b9a4'; x.lineWidth = 4; x.beginPath(); x.moveTo(720, 400); x.quadraticCurveTo(677, 540, 653, 736); x.stroke(); }
    if (f.dirt) { x.strokeStyle = 'rgba(96,60,48,.75)'; x.lineWidth = 7; x.globalAlpha = f.dirt; for (const [a, b, c, d] of [[262, 700, 322, 676], [276, 726, 330, 706], [700, 560 + 150, 742, 690]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } x.globalAlpha = 1; }
    if (f.sweat) { x.globalAlpha = clamp(f.sweat); x.fillStyle = '#cfeaff'; x.strokeStyle = '#51719b'; x.lineWidth = 4; const y = 560 + f.sweat * 60; x.beginPath(); x.moveTo(768, y - 40); x.quadraticCurveTo(796, y + 12, 768, y + 16); x.quadraticCurveTo(742, y + 12, 768, y - 40); x.fill(); x.stroke(); x.globalAlpha = 1; }
    this.map.needsUpdate = this.emi.needsUpdate = true;
  }
  eye(s, f) {
    const { x, g, cfg } = this, cx = 512 + s * 158, cy = 560, W = 98, o = clamp(f.open, 0, 1.35), H = 66 * o * (cfg.eyeH || 1);
    const X = u => cx + s * u; // u>0 -> outer corner
    const tilt = cfg.eyeTilt || 10, inY = cy + 14, outY = cy - tilt + 6;
    const shape = c => { c.beginPath(); c.moveTo(X(-W + 8), inY); c.bezierCurveTo(X(-W + 26), cy - H * 1.02, X(W * 0.35), cy - H * 1.22, X(W), outY - H * 0.18);
      c.bezierCurveTo(X(W * 0.82), cy + H * 0.72, X(-W * 0.1), cy + H * 1.02, X(-W * 0.62), cy + H * 0.62 + 10 * (1 - o)); c.quadraticCurveTo(X(-W * 0.88), cy + H * 0.3 + 10, X(-W + 8), inY); c.closePath(); };
    if (o > 0.08) {
      x.save(); shape(x); x.clip(); x.fillStyle = '#f4f4fa'; x.fillRect(cx - 130, cy - 120, 260, 240);
      const ix = cx + f.lx * 34 - s * 4, iy = cy - 2 + f.ly * 24, R = 57 * lerp(0.62, 1, clamp(f.pupil)) * (cfg.iris || 1), gl = clamp(f.glow);
      const W = clamp(f.white), tw = (a, b) => W > 0 ? mixc(a, b, W) : a; const pal = gl > 0 ? [mixc(cfg.eye[0], tw('#8a4200', '#a9b8e0'), gl), mixc(cfg.eye[1], tw('#ff9d00', '#e4ecff'), gl), mixc(cfg.eye[2], tw('#ffe27a', '#ffffff'), gl)] : cfg.eye;
      const q = x.createLinearGradient(0, iy - R * 1.15, 0, iy + R * 1.15); q.addColorStop(0, pal[0]); q.addColorStop(0.45, pal[1]); q.addColorStop(1, pal[2]);
      x.fillStyle = q; x.beginPath(); x.ellipse(ix, iy, R * 0.86, R * 1.12, 0, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = mixc(pal[0], '#000000', 0.45); x.stroke();
      x.strokeStyle = pal[2]; x.lineWidth = 3; x.globalAlpha = 0.55; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; x.beginPath(); x.moveTo(ix + Math.cos(a) * R * 0.45, iy + Math.sin(a) * R * 0.58); x.lineTo(ix + Math.cos(a) * R * 0.74, iy + Math.sin(a) * R * 0.95); x.stroke(); } x.globalAlpha = 1;
      x.fillStyle = mixc('#0a0a1c', '#fffbe0', gl * 0.9); x.beginPath(); x.ellipse(ix, iy, R * 0.36, R * 0.5, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(20,16,50,.38)'; x.beginPath(); x.moveTo(cx - 130, cy - 130); x.lineTo(cx + 130, cy - 130); x.lineTo(cx + 130, cy - H * 0.42); x.quadraticCurveTo(cx, cy - H * 0.72, cx - 130, cy - H * 0.36); x.fill();
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ix - 20, iy - R * 0.5, 14, 18, -0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(ix + 20, iy + R * 0.52, 7, 9, 0, 0, 7); x.fill(); x.restore();
      if (gl > 0) { g.save(); shape(g); g.clip(); g.globalAlpha = gl; g.fillStyle = q; g.beginPath(); g.ellipse(ix, iy, R * 0.86, R * 1.12, 0, 0, 7); g.fill(); g.fillStyle = tw('#ffe9a0', '#ffffff'); g.beginPath(); g.ellipse(ix, iy, R * 0.36, R * 0.5, 0, 0, 7); g.fill(); g.restore(); g.globalAlpha = 1; }
    }
    // upper lash: thick tapered stroke with an outer flick
    x.fillStyle = cfg.lash; x.beginPath(); const lid = o < 0.08 ? 16 : 0;
    x.moveTo(X(-W + 2), inY + 6 + lid); x.bezierCurveTo(X(-W + 24), cy - H * 1.12 - 8 + lid * 2.4, X(W * 0.35), cy - H * 1.36 - 14 + lid * 2.6, X(W + 24), outY - H * 0.28 - 16 + lid * 2);
    x.lineTo(X(W + 8), outY - H * 0.1 + 12 + lid * 1.2); x.bezierCurveTo(X(W * 0.4), cy - H * 1.12 + 8 + lid * 2.4, X(-W + 34), cy - H * 0.92 + 6 + lid * 2.2, X(-W + 2), inY + 6 + lid); x.fill();
    x.strokeStyle = cfg.line; if (o > 0.08) { x.lineWidth = 5; x.beginPath(); x.moveTo(X(-W * 0.5), cy + H * 0.68 + 12 * (1 - o)); x.bezierCurveTo(X(0), cy + H * 1.06, X(W * 0.6), cy + H * 0.92, X(W * 0.94), cy + H * 0.12); x.stroke(); }
    x.lineWidth = 4; x.globalAlpha = 0.7; x.beginPath(); x.moveTo(X(-W * 0.55), cy - H * 1.0 - 30); x.quadraticCurveTo(X(W * 0.3), cy - H * 1.36 - 34, X(W * 0.95), outY - H * 0.5 - 34); x.stroke(); x.globalAlpha = 1;
    // brow: brow>0 angry, <0 worried
    const by = cy - 124 - f.browY * 34 - Math.max(0, o - 1) * 30, a = f.brow * 40; x.fillStyle = cfg.brow; x.beginPath();
    x.moveTo(X(-W * 0.92), by + a + 12); x.quadraticCurveTo(X(0), by - 26 + a * 0.1, X(W * 1.12), by + 2 - a * 0.72); x.quadraticCurveTo(X(W * 0.1), by - 4 + a * 0.15, X(-W * 0.86), by + a + 36); x.closePath(); x.fill();
  }
  mouth(f) {
    const { x, cfg } = this, cx = 512 + (f.mx || 0) * 20, y = 790, w = 40 + 78 * f.mw, c = f.curve * 34, m = clamp(f.mouth);
    x.strokeStyle = cfg.line; x.lineWidth = 7;
    if (m < 0.05) { x.beginPath(); x.moveTo(cx - w, y - c); x.quadraticCurveTo(cx, y + c, cx + w, y - c - (f.smirk || 0) * 16); x.stroke(); x.lineWidth = 4; x.globalAlpha = 0.4; x.beginPath(); x.moveTo(cx - 24, y + 36); x.lineTo(cx + 24, y + 36); x.stroke(); x.globalAlpha = 1; return; }
    const h = 92 * m, p = () => { x.beginPath(); x.moveTo(cx - w, y - c); x.quadraticCurveTo(cx, y - h * 0.25 + c * 0.3, cx + w, y - c); x.bezierCurveTo(cx + w * 0.86, y + h * 0.9 + c * 0.3, cx - w * 0.86, y + h * 0.9 + c * 0.3, cx - w, y - c); x.closePath(); };
    x.save(); p(); x.clip(); x.fillStyle = '#5a1420'; x.fillRect(cx - 200, y - 120, 400, 320); x.fillStyle = '#d4606a'; x.beginPath(); x.ellipse(cx, y + h * 0.72, w * 0.6, h * 0.34, 0, 0, 7); x.fill();
    x.fillStyle = '#fbfbff'; if (f.teeth > 0.5) { x.fillRect(cx - 200, y - 120, 400, 320); x.strokeStyle = 'rgba(60,40,60,.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - w, y + h * 0.24); x.lineTo(cx + w, y + h * 0.24); x.stroke(); for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(cx + i * w * 0.27, y - 60); x.lineTo(cx + i * w * 0.27, y + 90); x.stroke(); } } else x.fillRect(cx - 200, y - 120, 400, 120 + h * 0.10 - c * 0.2); x.restore();
    x.strokeStyle = cfg.line; x.lineWidth = 7; p(); x.stroke();
  }
}
function mixc(a, b, k) { return '#' + new THREE.Color(a).convertLinearToSRGB().lerp(new THREE.Color(b).convertLinearToSRGB(), k).convertSRGBToLinear().getHexString(); }

/** Anime head: sculpted from a sphere, planar front UVs. Origin = skull base (head bone). */
export function headGeometry(jaw = 1) {
  const g = new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position, uv = g.attributes.uv, s = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const low = clamp(-y); if (y < 0) { const q = Math.pow(Math.max(1e-4, 1 - y * y), -0.13); x *= q; z *= z > 0 ? q : 1; }
    let X = x * 0.098, Y = 0.142 + y * (y > 0 ? 0.108 : 0.138), Z = z * (z > 0 ? 0.098 : 0.112);
    const j = Math.pow(low, 1.9); X *= 1 - (z > -0.2 ? 0.58 : 0.72) * j * jaw; if (z < 0) Z *= 1 - 0.62 * Math.pow(low, 0.9); else Z = Z * (1 + 0.10 * low) + 0.012 * Math.pow(low, 2);
    if (z > 0) { const flat = s(0.25, 0.9, z) * (1 - s(0.2, 0.8, Math.abs(y - 0.1))); Z -= 0.007 * flat; } // flatten the face plane
    const eye = Math.exp(-((Y - 0.108) ** 2) / 0.0006) * Math.exp(-((Math.abs(X) - 0.038) ** 2) / 0.0008) * (z > 0 ? 1 : 0); Z -= 0.0045 * eye;
    const nose = Math.exp(-((Y - 0.083) ** 2) / 0.00011) * Math.exp(-(X * X) / 0.00007) * (z > 0 ? 1 : 0) + 0.45 * Math.exp(-((Y - 0.098) ** 2) / 0.0002) * Math.exp(-(X * X) / 0.00004) * (z > 0 ? 1 : 0); Z += 0.0135 * nose;
    p.setXYZ(i, X, Y, Z);
    if (z >= -0.05) uv.setXY(i, 0.5 + X / 0.232, (Y + 0.008) / 0.25); else uv.setXY(i, x > 0 ? 0.985 : 0.015, 0.05);
  }
  g.computeVertexNormals(); const nn = g.attributes.normal, tv = new THREE.Vector3(); // smooth, forward-biased face normals = clean anime shading
  for (let i = 0; i < p.count; i++) if (p.getZ(i) > -0.01) { const k = 0.62 * clamp((p.getZ(i) + 0.01) / 0.06); tv.set(nn.getX(i), nn.getY(i), nn.getZ(i)).lerp(new THREE.Vector3(p.getX(i) * 7.5, 0.18, 0.75), k).normalize(); nn.setXYZ(i, tv.x, tv.y, tv.z); }
  const N = p.count; g.setAttribute('aFlex', new THREE.Float32BufferAttribute(new Float32Array(N), 1)); g.setAttribute('aPhase', new THREE.Float32BufferAttribute(new Float32Array(N), 1));
  return g;
}
