// Procedural canvas textures (stone paving, marble, banners, meter dial).
import * as THREE from 'three';
import { rng } from '../core/util.js';
export function canvas(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }
const crack = (x, r, px, py, a, len, w) => { x.beginPath(); x.moveTo(px, py); let l = 0; while (l < len) { const s = 14 + 26 * r(); a += (r() - 0.5) * 1.1; px += Math.cos(a) * s; py += Math.sin(a) * s; x.lineTo(px, py); l += s; if (r() < 0.16 && len > 90) { x.lineWidth = w; x.stroke(); crack(x, r, px, py, a + (r() < 0.5 ? 0.8 : -0.8), len * 0.4, w * 0.7); x.beginPath(); x.moveTo(px, py); } } x.lineWidth = w; x.stroke(); };
/** Circular arena floor: concentric paving stones with emblem; `ruin` adds scorch marks and craters. */
export function arenaFloor(ruin) {
  return canvas(2048, 2048, (x, W) => {
    const r = rng(ruin ? 77 : 5), c = W / 2; x.fillStyle = ruin ? '#76717f' : '#a39c9c'; x.fillRect(0, 0, W, W); const N = 15, dr = c / N;
    for (let i = 0; i < N; i++) { const n = Math.max(6, Math.round((i + 0.5) * 6.283 / 1.7)), r0 = i * dr, r1 = r0 + dr, o = r();
      for (let k = 0; k < n; k++) { const a0 = (k + o) / n * 6.2832, a1 = (k + 1 + o) / n * 6.2832, b = (r() - 0.5) * 24; const base = i === 9 || i === 4 ? [122, 98, 92] : [166, 158, 158], q = ruin ? 0.76 : 1;
        x.fillStyle = `rgb(${base.map(v => Math.round((v + b) * q))})`; x.beginPath(); x.arc(c, c, r1 - 3, a0 + 3 / r1, a1 - 3 / r1); x.arc(c, c, r0 + 3, a1 - 3 / (r0 + 8), a0 + 3 / (r0 + 8), true); x.closePath(); x.fill(); x.strokeStyle = '#4c4550'; x.lineWidth = 6; x.stroke();
        if (r() < 0.45) { x.strokeStyle = 'rgba(255,250,240,.22)'; x.lineWidth = 4; x.beginPath(); x.arc(c, c, r1 - 10, a0 + 0.02, a0 + (a1 - a0) * 0.6); x.stroke(); } } }
    x.strokeStyle = ruin ? '#8c7340' : '#c9a24a'; x.lineWidth = 14; for (const q of [4, 9.0]) { x.beginPath(); x.arc(c, c, q * dr, 0, 7); x.stroke(); }
    x.lineWidth = 10; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(c + Math.cos(a) * dr * 1.1, c + Math.sin(a) * dr * 1.1); x.lineTo(c + Math.cos(a) * dr * 3.8, c + Math.sin(a) * dr * 3.8); x.stroke(); }
    x.strokeStyle = '#3a3440'; for (let i = 0; i < (ruin ? 90 : 26); i++) crack(x, r, r() * W, r() * W, r() * 7, ruin ? 160 + 300 * r() : 70 + 90 * r(), ruin ? 6 : 3.5);
    if (ruin) for (let i = 0; i < 7; i++) { const px = c + (r() - 0.5) * 900, py = c + (r() - 0.5) * 900, R = 70 + 120 * r(), g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, 'rgba(24,18,30,.85)'); g.addColorStop(0.6, 'rgba(34,26,38,.5)'); g.addColorStop(1, 'rgba(34,26,38,0)'); x.fillStyle = g; x.fillRect(px - R, py - R, 2 * R, 2 * R); for (let k = 0; k < 9; k++) crack(x, r, px, py, k * 0.7, R * 1.8, 7); }
  });
}
export const blocks = (w, h, nx, ny, base, seed = 1, line = '#544c5a') => canvas(w, h, x => { const r = rng(seed); x.fillStyle = line; x.fillRect(0, 0, w, h); const bh = h / ny; for (let j = 0; j < ny; j++) for (let i = -1; i <= nx; i++) { const bw = w / nx, o = (j % 2) * bw / 2, b = (r() - 0.5) * 22; x.fillStyle = `rgb(${base.map(v => v + b | 0)})`; x.fillRect(i * bw + o + 3, j * bh + 3, bw - 6, bh - 6); x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(i * bw + o + 3, j * bh + 3, bw - 6, 5); x.fillStyle = 'rgba(30,20,50,.16)'; x.fillRect(i * bw + o + 3, (j + 1) * bh - 12, bw - 6, 9); } });
export const banner = (bg, fg) => canvas(256, 640, x => { x.fillStyle = bg; x.fillRect(0, 0, 256, 640); x.strokeStyle = fg; x.lineWidth = 12; x.strokeRect(16, 16, 224, 608); x.lineWidth = 14; x.beginPath(); x.arc(128, 250, 72, 0, 7); x.stroke(); x.fillStyle = fg; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? 26 : 62; x.lineTo(128 + Math.sin(a) * q, 250 - Math.cos(a) * q); } x.fill(); x.fillRect(60, 430, 136, 14); x.fillRect(86, 464, 84, 14); });
