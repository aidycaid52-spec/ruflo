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
/** Dial texture for the power meter: number / symbol, rank ring and overload cracks. */
export class Dial {
  constructor() { this.c = canvas(1024, 1024, () => { }); this.x = this.c.getContext('2d'); this.t = tex(this.c); this.key = ''; }
  draw(text, sub, col, crackAmt = 0, level = 1, t = 0) {
    const jag = Math.floor(t * 15), key = [text, sub, col, Math.round(crackAmt * 40), Math.round(level * 60), jag].join(); if (key === this.key) return; this.key = key; const x = this.x, c = 512;
    x.clearRect(0, 0, 1024, 1024); x.save(); x.beginPath(); x.arc(c, c, 508, 0, 7); x.clip(); const g = x.createRadialGradient(c, c, 60, c, c, 508); g.addColorStop(0, '#1d2247'); g.addColorStop(1, '#090a1c'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    x.strokeStyle = col; x.fillStyle = col; x.shadowColor = col; x.shadowBlur = 24;
    for (let i = 0; i < 60; i++) { const a = i / 60 * 6.2832 - Math.PI / 2, on = i / 60 < level; x.globalAlpha = on ? 1 : 0.22; x.lineWidth = i % 5 ? 8 : 15; x.beginPath(); x.moveTo(c + Math.cos(a) * 440, c + Math.sin(a) * 440); x.lineTo(c + Math.cos(a) * (i % 5 ? 474 : 486), c + Math.sin(a) * (i % 5 ? 474 : 486)); x.stroke(); }
    x.globalAlpha = 1; x.lineWidth = 8; x.beginPath(); x.arc(c, c, 408, 0, 7); x.stroke(); x.textAlign = 'center'; x.textBaseline = 'middle';
    if (text === '∞') { x.lineWidth = 58; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 6.2832, d = 1 + Math.sin(a) ** 2, px = c + 330 * Math.cos(a) / d, py = c - 20 + 400 * Math.sin(a) * Math.cos(a) / d; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.lineWidth = 18; x.strokeStyle = '#fffbe6'; x.shadowBlur = 0; x.stroke(); x.strokeStyle = col; }
    else { let s = text.length > 3 ? 280 : text.length > 2 ? 340 : 440; x.font = `900 ${s}px Orbitron`; x.fillText(text, c, c - 10); }
    x.font = '800 86px Orbitron'; x.shadowBlur = 12; x.fillText(sub, c, c + 268);
    if (crackAmt > 0) { x.shadowBlur = 0; const r = rng(9); x.strokeStyle = 'rgba(255,236,190,.85)'; const ox = 590, oy = 430; for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + r(); crack(x, r, ox, oy, a, 560 * crackAmt, 4.5 * crackAmt + 1.5); } }
    x.restore(); this.t.needsUpdate = true;
  }
}
