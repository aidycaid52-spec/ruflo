// Cartoon face painted on a transparent canvas every frame and wrapped around the front of the ball.
import * as THREE from 'three';
import { clamp } from '../core/util.js';
const INK = '#0d0b16';
export class Face {
  constructor(cfg, res = 640) { this.cfg = cfg; this.k = res / 1000; const c = this.c = document.createElement('canvas'); c.width = c.height = res; this.x = c.getContext('2d'); this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.premultiplyAlpha = true; this.t.generateMipmaps = true; this.t.minFilter = THREE.LinearMipmapLinearFilter; this.key = ''; }
  draw(f, time) {
    const q = v => typeof v === 'number' ? Math.round(v * 120) : v, moving = f.eyes === 'dizzy' || f.tear || f.eyes === 'star' || f.chew; const key = [f.open, f.lx, f.ly, f.pup, f.brow, f.browY, f.mouth, f.curve, f.mw, f.eyes, f.blush, f.sweat, f.tear, f.shade, f.chew, moving ? time : 0].map(q).join(); if (key === this.key) return; this.key = key;
    const x = this.x; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, this.c.width, this.c.height); x.setTransform(this.k, 0, 0, this.k, 0, 0); x.lineCap = x.lineJoin = 'round';
    if (f.shade) { const g = x.createLinearGradient(0, 60, 0, 520); g.addColorStop(0, `rgba(24,18,60,${0.85 * f.shade})`); g.addColorStop(1, 'rgba(24,18,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 1000, 620); }
    if (f.blush) { x.globalAlpha = clamp(f.blush) * 0.75; x.fillStyle = '#ff6f7d'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(500 + s * 300, 610, 70, 38, 0, 0, 7); x.fill(); } x.globalAlpha = 1; }
    for (const s of [-1, 1]) { this.eye(s, f, time); this.brow(s, f); }
    this.mouth(f, time); this.hair();
    if (f.sweat) { const y = 330 + 110 * (f.sweat % 1); x.globalAlpha = clamp(f.sweat * 3); x.fillStyle = '#bfe8ff'; x.strokeStyle = INK; x.lineWidth = 9; x.beginPath(); x.moveTo(790, y - 70); x.quadraticCurveTo(848, y + 26, 790, y + 34); x.quadraticCurveTo(734, y + 26, 790, y - 70); x.fill(); x.stroke(); x.globalAlpha = 1; }
    if (f.tear) for (const s of [-1, 1]) { x.fillStyle = 'rgba(150,215,255,.92)'; x.strokeStyle = '#3d6fa8'; x.lineWidth = 7; const w = 30 + 8 * Math.sin(time * 18 + s); x.beginPath(); x.moveTo(500 + s * 165 - w, 540); x.lineTo(500 + s * 190 - w, 540 + 430 * f.tear); x.lineTo(500 + s * 190 + w, 540 + 430 * f.tear); x.lineTo(500 + s * 165 + w, 540); x.closePath(); x.fill(); x.stroke(); }
    this.t.needsUpdate = true;
  }
  eye(s, f, time) {
    const x = this.x, cx = 500 + s * 142, cy = 440, rx = 112, ry = 146; x.strokeStyle = INK; x.lineWidth = 24;
    if (f.eyes === 'happy') { x.beginPath(); x.arc(cx, cy + 50, 88, Math.PI * 1.12, Math.PI * 1.88); x.stroke(); return; }
    if (f.eyes === 'closed') { x.beginPath(); x.arc(cx, cy - 20, 92, Math.PI * 0.14, Math.PI * 0.86); x.stroke(); return; }
    if (f.eyes === 'squeeze') { x.beginPath(); x.moveTo(cx + s * 80, cy - 60); x.lineTo(cx - s * 70, cy); x.lineTo(cx + s * 80, cy + 60); x.stroke(); return; }
    const o = clamp(f.open, 0, 1.25), k = o > 1 ? o : 1, top = cy - ry + 2 * ry * (1 - Math.min(1, o)) * 0.92;
    if (o < 0.07) { x.beginPath(); x.arc(cx, cy - 20, 92, Math.PI * 0.16, Math.PI * 0.84); x.stroke(); return; }
    x.save(); x.beginPath(); x.rect(cx - 220, top - (o >= 0.99 ? 60 : 0), 440, 460); x.clip(); x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(cx, cy, rx * k, ry * k, 0, 0, 7); x.fill(); x.save(); x.clip();
    const px = cx - s * 16 + f.lx * 58, py = cy + 8 + f.ly * 72, p = 58 * f.pup;
    if (f.eyes === 'dizzy') { x.lineWidth = 13; x.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.32 * s + time * 9, r = i * 1.75; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.2); } x.stroke(); }
    else if (f.eyes === 'star') { x.fillStyle = '#ffb91f'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2 + 0.15 * Math.sin(time * 8), r = i % 2 ? 36 : 86; x.lineTo(cx + Math.cos(a) * r, cy + 6 + Math.sin(a) * r); } x.closePath(); x.fill(); x.lineWidth = 11; x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + 14, cy - 18, 15, 0, 7); x.fill(); }
    else { x.fillStyle = INK; x.beginPath(); x.ellipse(px, py, p, p * 1.28, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(px + p * 0.32, py - p * 0.5, p * 0.34, p * 0.42, 0, 0, 7); x.fill(); x.globalAlpha = 0.75; x.beginPath(); x.arc(px - p * 0.32, py + p * 0.55, p * 0.17, 0, 7); x.fill(); x.globalAlpha = 1; x.fillStyle = 'rgba(40,40,90,.16)'; x.beginPath(); x.rect(cx - 160, top - 40, 320, 74); x.fill(); }
    x.restore(); x.lineWidth = 22; x.beginPath(); x.ellipse(cx, cy, rx * k, ry * k, 0, 0, 7); x.stroke(); x.restore();
    if (o < 0.99) { const h = clamp((top - (cy - ry)) / (2 * ry)), w = rx * Math.sqrt(Math.max(0.05, 1 - (2 * h - 1) ** 2)); x.lineWidth = 28; x.beginPath(); x.moveTo(cx - w - 8, top); x.lineTo(cx + w + 8, top); x.stroke(); }
  }
  brow(s, f) { const x = this.x, cx = 500 + s * 150, y = 248 - f.browY * 74, b = f.brow * 64; x.strokeStyle = this.cfg.brow || INK; x.lineWidth = this.cfg.browW || 36; x.beginPath(); x.moveTo(cx - s * 96, y + b); x.quadraticCurveTo(cx, y - 22 + b * 0.1, cx + s * 100, y - b * 0.75 + 14); x.stroke(); }
  mouth(f, time) {
    const x = this.x, cx = 500, cy = 706, m = clamp(f.mouth, 0, 1.3), w = 104 * f.mw; x.strokeStyle = INK; x.lineWidth = 20;
    if (f.chew) { const a = Math.sin(time * 16) * f.chew; x.beginPath(); x.moveTo(cx - 62, cy + 8 + a * 12); x.quadraticCurveTo(cx - 22, cy - 26 * a, cx, cy + 5); x.quadraticCurveTo(cx + 22, cy + 34 * a, cx + 62, cy + 5 - a * 14); x.stroke(); return; }
    if (m < 0.07) { x.beginPath(); x.moveTo(cx - w, cy - f.curve * 26); x.quadraticCurveTo(cx, cy + f.curve * 62, cx + w, cy - f.curve * 26); x.stroke(); return; }
    const h = 36 + 150 * m, W = w * (1.02 - 0.2 * m), c = f.curve; const path = () => { x.beginPath(); x.moveTo(cx - W, cy - 14 - c * 22); x.quadraticCurveTo(cx, cy - 22 + c * 20, cx + W, cy - 14 - c * 22); x.bezierCurveTo(cx + W * 1.05, cy + h * 0.75, cx + W * 0.5, cy + h, cx, cy + h); x.bezierCurveTo(cx - W * 0.5, cy + h, cx - W * 1.05, cy + h * 0.75, cx - W, cy - 14 - c * 22); x.closePath(); };
    path(); x.fillStyle = '#5a0f1e'; x.fill(); x.save(); path(); x.clip(); x.fillStyle = '#ff7383'; x.beginPath(); x.ellipse(cx, cy + h * 1.02, W * 0.72, h * 0.48, 0, 0, 7); x.fill(); if (m > 0.2) { x.fillStyle = '#fff'; x.fillRect(cx - W, cy - 60, W * 2, 58 + 14 * m); } x.restore(); path(); x.stroke();
  }
  hair() {
    const x = this.x, m = this.cfg.stache; if (!m) return; x.fillStyle = this.cfg.stacheCol || '#1c1412'; x.strokeStyle = INK; x.lineWidth = 9; const y = 628;
    if (m === 'thin') { x.lineWidth = 19; x.strokeStyle = x.fillStyle; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(500 + s * 12, y + 4); x.bezierCurveTo(500 + s * 70, y - 26, 500 + s * 120, y + 36, 500 + s * 172, y - 22); x.quadraticCurveTo(500 + s * 188, y - 52, 500 + s * 158, y - 56); x.stroke(); } return; }
    const L = m === 'big' ? 214 : 172, d = m === 'big' ? 58 : 40; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(500, y - 30); x.bezierCurveTo(500 + s * 80, y - 62, 500 + s * L * 0.8, y - 8, 500 + s * L, y - 34 + (m === 'droop' ? 76 : 0)); x.bezierCurveTo(500 + s * L * 0.86, y + d * 1.1, 500 + s * 60, y + d, 500, y + 16); x.closePath(); x.fill(); x.stroke(); }
    if (m === 'beard') { x.beginPath(); x.moveTo(300, 790); x.quadraticCurveTo(500, 1100, 700, 790); x.quadraticCurveTo(500, 900, 300, 790); x.fill(); }
  }
}
