// EP02 overlay: subtitles timed per speaker, glitching system panels, end cards. Reuses the EP01 look.
import { UI } from '../ui.js';
import { clamp, EASE, hash } from '../core/util.js';
const GOLD = '#ffc933', RED = '#ff4438';
export function cues(T) {
  const out = []; for (const L of T.lines) {
    const all = L.chunks.map(c => c.split(' ').map(s => ({ s: s.replace(/^[*!]/, '').toUpperCase(), c: s[0] === '*' ? GOLD : s[0] === '!' ? RED : null }))), flat = all.flat();
    if (L.words) { if (L.words.length !== flat.length) throw new Error(`"${L.chunks[0]}": ${L.words.length} timings for ${flat.length} words`); flat.forEach((w, i) => { w.t = L.at + L.words[i][0]; w.e = L.at + L.words[i][1]; }); }
    else { const len = flat.map(w => w.s.length + 2 + (/\.\.\.$/.test(w.s) ? 7 : 0)), sum = len.reduce((a, b) => a + b, 0); let a = 0; flat.forEach((w, i) => { w.t = L.at + a / sum * L.dur; a += len[i]; w.e = L.at + (a - (/\.\.\.$/.test(w.s) ? 7 : 0.6)) / sum * L.dur; }); }
    all.forEach(words => out.push({ t0: words[0].t - 0.04, t1: words[words.length - 1].e + 0.26, words, who: L.who }));
  }
  for (let i = 0; i < out.length - 1; i++) out[i].t1 = Math.min(out[i].t1, out[i + 1].t0); const last = out[out.length - 1]; last.t1 = Math.min(last.t1, 57.31); return out;
}
export class UI2 extends UI {
  constructor(w, h, T) { super(w, h, { narration: [], words: [], god: { chunks: [], times: [], at: 0 } }); this.cues = cues(T); }
  /** 0..1 mouth opening for a speaker, driven by the word timings */
  talk(t, who) { for (const q of this.cues) if (q.who === who) for (const w of q.words) if (t >= w.t && t < w.e) { const k = (t - w.t) / (w.e - w.t), n = Math.max(1, Math.round(w.s.replace(/[^AEIOUY]/g, '').length * 0.8)); return 0.18 + 0.62 * Math.abs(Math.sin(k * n * Math.PI)); } return 0; }
  subtitles(t) {
    const q = this.cues.find(c => t >= c.t0 && t < c.t1); if (!q) return; const c = this.x, size = 104; c.font = `400 ${size}px Anton`; c.letterSpacing = '1px';
    const base = q.who === 'god' || q.who === 'future' ? '#ffe9b0' : q.who === 'hero' ? '#cfe6ff' : '#fff', W = q.words.map(w => c.measureText(w.s).width), sp = 26, lines = [[]]; let acc = 0; q.words.forEach((w, i) => { if (acc + W[i] > 880 && lines[lines.length - 1].length) { lines.push([]); acc = 0; } lines[lines.length - 1].push(i); acc += W[i] + sp; });
    const pop = 0.82 + 0.18 * EASE.back(clamp((t - q.t0) / 0.13)); c.save(); c.translate(540, this.subY); c.scale(pop, pop);
    lines.forEach((L, li) => { const tot = L.reduce((s, i) => s + W[i], 0) + sp * (L.length - 1); let x = -tot / 2; for (const i of L) { const w = q.words[i], on = clamp((t - w.t) / 0.10); this.text(w.s, x + W[i] / 2, (li - (lines.length - 1) / 2) * 122, size, { fill: w.c || base, scale: 1 + 0.10 * on * Math.exp(-(t - w.t) / 0.16) * (w.c ? 1.6 : 1), glow: w.c ? 26 : 0, gc: w.c || GOLD, sw: 0.17 }); x += W[i] + sp; } }); c.restore();
  }
  /** Panel with digital breakup; g = 0..1 */
  glitch(t, g, draw) { if (g <= 0.01) return draw(); const c = this.x, f = Math.floor(t * 24); for (let i = 0; i < 7; i++) { c.save(); const y = 60 + i * 110; c.beginPath(); c.rect(0, y, 1080, 111); c.clip(); c.translate((hash(f * 3 + i) - 0.5) * 150 * g, 0); c.globalAlpha = 1; draw(); c.restore(); } }
  /** warning triangle, drawn (no emoji font needed) */
  warn(x, y, s, col, a = 1) { const c = this.x; c.save(); c.globalAlpha = a; c.translate(x, y); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 24; c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 1.08, s * 0.82); c.lineTo(-s * 1.08, s * 0.82); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#12060a'; c.fillRect(-s * 0.11, -s * 0.42, s * 0.22, s * 0.68); c.fillRect(-s * 0.11, s * 0.40, s * 0.22, s * 0.2); c.restore(); }
  bar(x, y, w, h, k, col) { const c = this.x; c.save(); c.strokeStyle = col; c.lineWidth = 5; c.shadowColor = col; c.shadowBlur = 18; c.strokeRect(x - w / 2, y - h / 2, w, h); c.fillStyle = col; c.fillRect(x - w / 2 + 8, y - h / 2 + 8, (w - 16) * k, h - 16); c.restore(); }
}
