// Deterministic maths, easing and keyframe helpers. Everything is a pure function of time,
// so any frame can be rendered on its own (and frames can be rendered in parallel).
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const inv = (a, b, x) => clamp((x - a) / (b - a));
export const smooth = (a, b, x) => { const k = inv(a, b, x); return k * k * (3 - 2 * k); };
export const pulse = (t, t0, up, down) => t < t0 ? 0 : t < t0 + up ? (t - t0) / up : Math.exp(-(t - t0 - up) / down);
export const EASE = {
  lin: k => k,
  io: k => k * k * (3 - 2 * k),
  io5: k => k * k * k * (k * (6 * k - 15) + 10),
  in: k => k * k * k,
  out: k => 1 - (1 - k) ** 3,
  out5: k => 1 - (1 - k) ** 5,
  back: k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,
  hold: () => 0,
};
const mix = (a, b, k) => Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], k)) : typeof a === 'number' ? lerp(a, b, k) : (k < 0.5 ? a : b);
/** keys: [[time, value, easeIntoThisKey]] */
export function K(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i][0]) {
      const [t0, a] = keys[i - 1], [t1, b, e] = keys[i];
      return mix(a, b, EASE[e || 'io']((t - t0) / (t1 - t0)));
    }
  }
  return keys[keys.length - 1][1];
}
/** Cumulative pose track: every key only lists what changes. Returns fn(t) -> full pose. */
export function track(base, keys) {
  let cur = { ...base };
  const full = keys.map(([t, p, e]) => { cur = { ...cur, ...p }; return [t, cur, e]; });
  return t => {
    if (t <= full[0][0]) return { ...full[0][1] };
    for (let i = 1; i < full.length; i++) {
      if (t < full[i][0]) {
        const [t0, a] = full[i - 1], [t1, b, e] = full[i];
        const k = EASE[e || 'io']((t - t0) / (t1 - t0)), o = {};
        for (const n in b) o[n] = mix(a[n], b[n], k);
        return o;
      }
    }
    return { ...full[full.length - 1][1] };
  };
}
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i), hash(i + 1), u) * 2 - 1; };
/** Walk cycle: returns feet, hip bob and arm swing for a phase (1.0 = two steps). */
export function gait(ph, stride = 0.3, lift = 0.09, hipX = 0.085) {
  const foot = p => { p = ((p % 1) + 1) % 1; return p < 0.6 ? [lerp(stride, -stride, p / 0.6), 0, p < 0.12 ? lerp(-0.35, 0, p / 0.12) : p > 0.45 ? lerp(0, 0.7, (p - 0.45) / 0.15) : 0]
    : [lerp(-stride, stride, EASE.io((p - 0.6) / 0.4)), Math.sin((p - 0.6) / 0.4 * Math.PI) * lift, lerp(0.7, -0.35, (p - 0.6) / 0.4)]; };
  const l = foot(ph), r = foot(ph + 0.5), s = Math.cos((ph - 0.05) * 2 * Math.PI);
  return { lf: [hipX, l[1], l[0]], rf: [-hipX, r[1], r[0]], lfp: l[2], rfp: r[2], hy: -0.035 - 0.018 * Math.cos(ph * 4 * Math.PI), hw: -0.1 * s, sw: 0.16 * s, swing: s };
}
