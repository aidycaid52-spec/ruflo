// 2D overlay: karaoke-timed subtitles, holographic system panels, power counter, title cards.
import * as THREE from 'three';
import { clamp, EASE, hash } from './core/util.js';
const GOLD = '#ffc933';
export function buildCues(T) {
  const cues = []; let wi = 0;
  for (const L of T.narration) for (const [txt, more] of L.chunks) { const words = (more ? txt + ' ' + more : txt).split(' ').map(w => ({ s: w.replace(/^\*/, '').toUpperCase(), g: w[0] === '*', t: 0 })); for (const w of words) { w.t = T.words[wi][1] - L.src[0] + L.at; w.e = T.words[wi][2] - L.src[0] + L.at; wi++; } cues.push({ t0: words[0].t - 0.05, t1: words[words.length - 1].e + 0.22, words, line: L }); }
  T.god.chunks.forEach(([txt], i) => { const [a, b] = T.god.times[i], ws = txt.split(' '); cues.push({ t0: T.god.at + a, t1: T.god.at + b, god: true, words: ws.map((w, k) => ({ s: w.replace(/^\*/, '').toUpperCase(), g: w[0] === '*', t: T.god.at + a + k * 0.35 })) }); });
  if (wi !== T.words.length) throw new Error(`subtitle words mismatch ${wi}/${T.words.length}`);
  for (let i = 0; i < cues.length - 1; i++) cues[i].t1 = Math.min(cues[i].t1, cues[i + 1].t0); return cues;
}
export class UI {
  constructor(w, h, T) { const c = this.c = document.createElement('canvas'); c.width = w; c.height = h; this.k = w / 1080; this.x = c.getContext('2d'); this.t = new THREE.CanvasTexture(c); this.t.colorSpace = THREE.NoColorSpace; this.t.generateMipmaps = false; this.t.minFilter = THREE.LinearFilter; this.t.premultiplyAlpha = true; this.cues = buildCues(T); }
  begin() { this.x.setTransform(1, 0, 0, 1, 0, 0); this.x.clearRect(0, 0, this.c.width, this.c.height); this.x.setTransform(this.k, 0, 0, this.k, 0, 0); this.subY = 1430; }
  end() { this.t.needsUpdate = true; }
  text(s, x, y, size, { fill = '#fff', stroke = '#0b0a14', sw = 0.16, font = 'Anton', align = 'center', weight = 400, glow = 0, gc = GOLD, alpha = 1, rot = 0, scale = 1, ls = 0 } = {}) {
    const c = this.x; c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot); c.scale(scale, scale); c.font = `${weight} ${size}px ${font}`; c.letterSpacing = ls + 'px'; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (sw) { c.strokeStyle = stroke; c.lineWidth = size * sw; c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 14; c.shadowOffsetY = 6; c.strokeText(s, 0, 0); c.shadowOffsetY = 0; }
    c.shadowColor = glow ? gc : 'transparent'; c.shadowBlur = glow; c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
  }
  subtitles(t) {
    const q = this.cues.find(c => t >= c.t0 && t < c.t1); if (!q) return; const c = this.x, size = 104; c.font = `400 ${size}px Anton`; c.letterSpacing = '1px';
    const W = q.words.map(w => c.measureText(w.s).width), sp = 26, lines = [[]]; let acc = 0; q.words.forEach((w, i) => { if (acc + W[i] > 860 && lines[lines.length - 1].length) { lines.push([]); acc = 0; } lines[lines.length - 1].push(i); acc += W[i] + sp; });
    const a = clamp((t - q.t0) / 0.13), pop = 0.82 + 0.18 * EASE.back(a); c.save(); c.translate(540, this.subY); c.scale(pop, pop);
    lines.forEach((L, li) => { const tot = L.reduce((s, i) => s + W[i], 0) + sp * (L.length - 1); let x = -tot / 2; for (const i of L) { const w = q.words[i], on = clamp((t - w.t) / 0.10), hit = on * Math.exp(-(t - w.t) / 0.16); const col = w.g ? GOLD : '#fff'; this.text(w.s, x + W[i] / 2, (li - (lines.length - 1) / 2) * 122, size, { fill: q.god ? (w.g ? GOLD : '#ffe9b0') : col, alpha: 1, scale: 1 + 0.10 * hit * (w.g ? 1.5 : 1), glow: w.g ? 26 * on : 0, sw: 0.20, ls: 1 }); x += W[i] + sp; } }); c.restore();
  }
  hook(t) { const L = [['THE WEAKEST', 0.0, 262, 168, '#fff'], ['BOY?!', 0.0, 482, 232, GOLD]]; for (const [s, d, y, z, f] of L) { const a = clamp((t - d) / 0.16 + 0.55), o = 1 - clamp((t - 2.0) / 0.18); if (o > 0) this.text(s, 540 + (hash(Math.floor(t * 30)) - 0.5) * 10 * Math.exp(-t * 6), y, z, { fill: f, rot: -0.045, scale: 1.25 - 0.25 * EASE.out(a), alpha: o, sw: 0.17, glow: f === GOLD ? 40 : 0 }); } }
  /** Holographic system window */
  panel(t, t0, t1, x, y, w, h, col, rows, { title = 'SYSTEM', tilt = 0 } = {}) {
    if (t < t0 || t > t1) return; const c = this.x, a = EASE.out(clamp((t - t0) / 0.22)), o = 1 - clamp((t - t1 + 0.2) / 0.2), fl = t - t0 < 0.35 ? 0.55 + 0.45 * hash(Math.floor(t * 30)) : 1; c.save(); c.globalAlpha = o * fl; c.translate(x, y); c.transform(1, tilt, 0, 1, 0, 0); c.scale(0.4 + 0.6 * a, a);
    const X = -w / 2, Y = -h / 2, k = 34; const path = () => { c.beginPath(); c.moveTo(X + k, Y); c.lineTo(X + w, Y); c.lineTo(X + w, Y + h - k); c.lineTo(X + w - k, Y + h); c.lineTo(X, Y + h); c.lineTo(X, Y + k); c.closePath(); };
    path(); c.fillStyle = 'rgba(9,8,26,.80)'; c.fill(); c.save(); path(); c.clip(); c.globalAlpha *= 0.16; c.fillStyle = col; for (let i = Y; i < Y + h; i += 10) c.fillRect(X, i, w, 3); c.globalAlpha *= 2.4; const sy = Y + ((t * 0.55) % 1) * h; c.fillRect(X, sy, w, 26); c.restore();
    c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 26; c.lineWidth = 6; path(); c.stroke(); c.lineWidth = 3; c.globalAlpha *= 0.7; c.strokeRect(X + 14, Y + 14 + k * 0.5, w - 28, h - 28 - k); c.globalAlpha = o * fl; c.fillStyle = col; c.fillRect(X + k + 10, Y - 12, 190, 24); c.restore();
    c.save(); c.globalAlpha = o * fl; c.translate(x, y); c.transform(1, tilt, 0, 1, 0, 0); this.text(title, X + k + 105, Y + 1, 21, { font: 'Orbitron', weight: 800, fill: '#0a0818', sw: 0 });
    for (const [s, ry, size, d, f, g] of rows) { const n = Math.floor(clamp((t - t0 - d) / 0.35) * s.length + 0.001); if (n > 0) this.text(s.slice(0, n), 0, ry, size, { font: 'Orbitron', weight: 900, fill: f || '#fff', sw: 0.10, stroke: 'rgba(8,6,20,.9)', glow: g ?? 22, gc: col }); } c.restore();
  }
  counter(t, n, hit, col = GOLD) { const a = t - hit; if (a < 0) return; const p = 1 + 0.55 * Math.exp(-a / 0.07) * (1 - Math.exp(-a / 0.012)), z = 150 + 9 * Math.log2(n); this.text('POWER', 540, 172, 46, { font: 'Orbitron', weight: 900, fill: '#fff', sw: 0.2, glow: 14, ls: 14 }); this.text(String(n), 540, 322, z, { font: 'Orbitron', weight: 900, fill: col, scale: p, sw: 0.12, glow: 40, gc: '#ff9a1f' }); }
  final(t, t0) { const a = t - t0; if (a < 0) return; const s = 'WHO ARE', w = 'THEY?'; const e = clamp(a / 0.12), j = a < 0.3 ? (hash(Math.floor(t * 30)) - 0.5) * 16 : 0; this.text(s, 540 + j, 850, 178, { fill: '#fff', scale: 1.18 - 0.18 * EASE.out(e) + a * 0.02, alpha: e, sw: 0 }); const b = clamp((a - 0.22) / 0.12); this.text(w, 540 - j, 1070, 260, { fill: GOLD, glow: 60, scale: 1.3 - 0.3 * EASE.out(b) + a * 0.02, alpha: b, sw: 0, gc: '#ff9a1f' }); }
}
