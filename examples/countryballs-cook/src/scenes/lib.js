// Shared staging helpers for all scenes.
import { clamp, lerp, EASE, K, V, hash, noise1, smooth, inv, rng } from '../core/util.js';
import { seat } from '../world/kitchen.js';
export { clamp, lerp, EASE, K, V, hash, noise1, smooth, inv, rng, seat };
export const sin = Math.sin, PI = Math.PI;
/** Springy squash after a landing at t0. */
export const land = (t, t0, a = 0.28) => t < t0 ? 0 : -a * Math.exp(-(t - t0) * 6.5) * Math.cos((t - t0) * 21);
/** Repeating hop: returns {y, sq}. */
export const hop = (t, f = 2, h = 0.3) => { const p = ((t * f) % 1 + 1) % 1; return { y: h * 4 * p * (1 - p), sq: 0.10 * Math.cos(p * 2 * PI) * -1 + 0.03 }; };
/** Ease a value from a to b between t0 and t1. */
export const go = (t, t0, t1, a, b, e = 'io') => { const k = EASE[e](clamp((t - t0) / (t1 - t0))); return Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : lerp(a, b, k); };
/** Ballistic fall onto height y1 at time tl. */
export const drop = (t, tl, y1, h = 9) => t >= tl ? y1 : y1 + h * Math.min(1.6, ((tl - t) / 0.55) ** 2);
/** Cook behind station s (-1 left, 1 right). */
export const cook = (S, id, s, p = {}) => S.b(id, { x: s * 4.7, y: 0.7 + (p.dy || 0), z: -3.35, ry: -s * 0.12, ...p });
export const TOP = 1.15;
export const judge = (S, p = {}, chair = true) => { if (chair) S.p('chair', p.x || 0, 0, -2.5); return S.b('ch', { x: 0, y: 0.78 + (p.dy || 0), z: -2.45, ...p }); };
const OUT = [['us', 50], ['in', 75], ['jp', 100], ['fr', 125], ['it', 155], ['kr', 185]];
/** Eliminated cooks cheering on the stand. */
export const stand = (S, t, over = {}, skip = []) => OUT.forEach(([k, t1], i) => { if (t < t1 || skip.includes(k)) return; const h = hop(t + i * 0.37, 1.6, 0.16), q = seat(i); S.b(k, { ...q, y: q.y + h.y, sq: h.sq, mute: 1, ...(over[k] || {}) }); });
export const push = (S, t, t0, t1, a, b, l0, l1, f0 = 32, f1 = f0, e = 'io', o = {}) => S.cam(go(t, t0, t1, a, b, e), go(t, t0, t1, l0, l1, e), go(t, t0, t1, f0, f1, e), o);
export const vs = (t0, t1, a, b, title) => [t0, t1, (S, t, u) => {
  S.env('void', V(0, 1, 0), 6); const i = EASE.back(clamp(u / 0.3)), z = 1 + u * 0.03, an = { brow: 0.75, open: 0.72, curve: -0.5, pup: 0.85, fist: 1, mute: 1 }; const j = land(u, 0.26, 0.16);
  S.b(a, { x: -2.75 - 7 * (1 - i), ry: 0.5, s: 1.3, sq: j, ...an, lx: 0.55, hl: [-1.2, -0.3, 0.5], hr: [1.0, -0.35, 0.95] }); S.b(b, { x: 2.75 + 7 * (1 - i), ry: -0.5, s: 1.3, sq: j, ...an, lx: -0.55, hl: [-1.0, -0.35, 0.95], hr: [1.2, -0.3, 0.5] });
  S.cam([0, 1.7, 10.6 / z], [0, 1.25, 0], 32, { roll: 0.03 }); S.shake(t0 + 0.26, 0.14); S.pu.uLines.value = 0.28; S.pu.uLR.value = 0.62; S.fx.embers(t, V(0, 0, 0), { n: 70, box: 9, size: 0.09 }); S.ui.vs(t, t0, a, b, title);
}];
export const score = (t0, t1, a, b, sa, sb, win, env = 'day') => [t0, t1, (S, t, u) => { S.env(env); S.A.cheer.value = 1; const ka = clamp((u - 0.1) / 0.45), kb = clamp((u - 0.5) / 0.45); S.board({ mode: 'score', a, b, sa, sb, ka, kb, win: u > 0.95 ? win : '' }); stand(S, t); push(S, t, t0, t1, [0, 4.6, 0.5], [0, 5.2, -3], [0, 6.6, -15.6], [0, 6.9, -15.6], 34, 34, 'out'); if (u > 0.95) confetti(S, t, t0 + 0.95, V(0, 11, -13), 60, 5); }];
const CF = [[1, .25, .3], [1, .8, .2], [.25, .75, .4], [.25, .6, 1], [1, .5, .8]];
export const confetti = (S, t, t0, p, n = 120, w = 6) => { const a = t - t0; if (a < 0) return; const r = rng(77); for (let i = 0; i < n; i++) { const c = CF[i % 5], x = (r() - 0.5) * 2 * w, z = (r() - 0.5) * w, v = 1.1 + r() * 1.3, d = r() * 2.4, q = a - d * 0.5; if (q < 0) { r(); continue; } S.fx.leaf(p.x + x + 0.35 * sin(t * 2 + i), p.y - v * q - 0.4, p.z + z, 0.12 + 0.07 * r(), t * 5 + i * 3, i, c); } };
export const steam = (S, t, p, n = 12, o = {}) => { const { h = 1.6, size = 0.42, a = 0.55, w = 0.25, col = [1, 1, 1], sp = 0.7 } = o, r = rng(5 + Math.round(p.x * 3)); for (let i = 0; i < n; i++) { const k = (t * sp + r()) % 1; S.fx.puff.put(p.x + (r() - 0.5) * w * 2 + 0.12 * sin(t * 2 + i), p.y + k * h, p.z + (r() - 0.5) * w * 2, size * (0.35 + 0.9 * k), a * sin(k * PI), r() * 6 + t * 0.4, i * 1.7, 0, ...col); } };
export const flame = (S, t, p, n = 26, s = 0.6, dir = V(0, -1, 0), len = 2) => { const r = rng(9); for (let i = 0; i < n; i++) { const k = (t * 3.2 + r()) % 1, q = s * (1 - k * 0.75); S.fx.spark.put(p.x + dir.x * k * len + (r() - 0.5) * s * 0.5, p.y + dir.y * k * len, p.z + dir.z * k * len + (r() - 0.5) * s * 0.5, q * 1.6, 0.9 * (1 - k * k), 0, 0, 0, 1, 0.55 - 0.3 * k, 0.12); } };
export const glint = (S, t, t0, p, s = 0.9) => { const a = (t - t0) / 0.45; if (a < 0 || a > 1) return; const k = sin(a * PI); for (let i = 0; i < 4; i++) { const an = i * PI / 2 + a; for (let j = 0; j < 6; j++) S.fx.spark.put(p.x + Math.cos(an) * j * 0.09 * s * k, p.y + sin(an) * j * 0.09 * s * k, p.z, s * k * (0.55 - j * 0.07), 0.8, 0, 0, 0, 1, 0.92, 0.65); } };
export const SHOCK = { open: 1.22, pup: 0.45, browY: 1, mouth: 0.75, mw: 0.8, curve: -0.6, hl: [-0.92, 0.42, 0.72], hr: [0.92, 0.42, 0.72] };
/** Set for the final scene (used in the cold open and again at 3:30). */
export const finalSet = (S, t, { ch = {}, uz = {}, mx = {} } = {}) => { S.env('dusk'); S.A.jt.visible = false; S.A.st.forEach(s => s.visible = false); S.A.lt.visible = true; stand(S, Math.max(t, 200)); for (const x of [-1, 1]) { S.p('plate:' + x, x * 2.35, 1.12, 0.75, { s: 1.35 }); S.p('crumbs:' + x, x * 2.35, 1.12, 0.75, { s: 1.3 }); }
  S.b('uz', { x: -3.1, y: 0.75, z: -2.5, ry: 0.15, ...uz }); S.b('mx', { x: 3.1, y: 0.75, z: -2.5, ry: -0.15, ...mx }); S.b('ch', { x: 0, y: 0.62, z: -1.15, s: 1.12, cheek: 1, curve: 0, mw: 0.45, ...ch }); };
