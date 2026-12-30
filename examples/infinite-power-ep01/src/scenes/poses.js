// Reusable key poses (character space: +z forward, +x = character's left).
import { gait, lerp } from '../core/util.js';
export const P = {
  idle: {},
  fists: { lc: 0.95, rc: 0.95, lh: [0.27, 0.82, 0.03], rh: [-0.27, 0.82, 0.03] },
  guard: { hs: 0.6, lh: [0.13, 1.23, 0.36], rh: [-0.12, 1.18, 0.24], lc: 1, rc: 1, le: [0.6, -1, -0.1], re: [-0.6, -1, -0.1], lf: [0.11, 0, 0.20], rf: [-0.12, 0, -0.20], hy: -0.075, sw: -0.35, hw: -0.2, nw: 0.5, sp: 0.14, np: 0.02, rfw: -0.7, lfw: 0.1 },
  wind: { hs: 0, rh: [-0.34, 1.16, -0.22], lh: [0.17, 1.20, 0.34], lc: 1, rc: 1, re: [-0.8, -0.2, -0.8], le: [0.6, -1, -0.1], lf: [0.12, 0, 0.26], rf: [-0.14, 0, -0.26], hy: -0.10, hz: -0.06, sw: -0.75, hw: -0.35, nw: 1.0, sp: 0.05, rfw: -0.9 },
  punch: { hs: 0, rh: [0.0, 1.30, 0.86], lh: [0.24, 1.14, 0.06], lc: 1, rc: 1, re: [-0.7, -0.7, 0], le: [0.7, -0.8, -0.7], lf: [0.12, 0, 0.36], rf: [-0.14, 0.0, -0.26], rfp: 0.6, hy: -0.10, hz: 0.14, sw: 0.65, hw: 0.35, nw: -0.75, sp: 0.22 },
  hit: { hs: 0, lh: [0.42, 1.12, 0.20], rh: [-0.44, 1.18, 0.24], lc: 0.3, rc: 0.3, sp: -0.35, np: -0.45, nw: 0.5, hp: -0.15, hz: -0.12, hy: -0.05, lf: [0.12, 0, 0.18], rf: [-0.13, 0, -0.18], lfp: -0.3 },
  fall: { fs: 1, hs: 1, hp: -1.42, hy: -0.70, sp: 0.1, np: 0.35, nw: 0.35, lh: [0.52, 1.18, 0.02], rh: [-0.50, 1.02, 0.05], lc: 0.25, rc: 0.25, lf: [0.16, 0.02, 0.10], rf: [-0.12, 0.10, 0.18] },
  prone: { fs: 1, hs: 1, hp: 1.47, hy: -0.735, sp: 0.02, np: -0.30, nw: 0.55, nr: 0.35, lh: [0.30, 1.42, 0.06], rh: [-0.24, 1.58, 0.07], le: [1, 0, -0.1], re: [-1, 0, -0.1], lc: 0.35, rc: 0.35, lt: [1.4, 0.1, 0], rt: [1.4, 0.1, 0], lf: [0.14, 0, -0.05], rf: [-0.12, 0, -0.05] },
  crawl: { fs: 0, hs: 0, hp: 1.0, hy: -0.44, hz: -0.05, sp: 0.25, np: -0.55, nw: 0, nr: 0, lh: [0.22, 0.05, 0.55], rh: [-0.22, 0.05, 0.52], le: [0.6, 0.3, -1], re: [-0.6, 0.3, -1], lt: [1.5, 1.2, 0], rt: [1.5, 1.2, 0], lc: 0.1, rc: 0.1, lf: [0.12, 0.02, -0.42], rf: [-0.12, 0.02, -0.50], lfp: 1.1, rfp: 1.2, lk: [0.1, -0.6, 1], rk: [-0.1, -0.6, 1] },
  kneel: { fs: 0, hs: 0, hp: 0.35, hy: -0.40, hz: 0, sp: 0.55, np: -0.45, nw: 0, nr: 0, lh: [0.16, 0.56, 0.36], rh: [-0.28, 0.05, 0.34], le: [1, 0, -0.5], re: [-1, 0.2, -0.6], lt: [1.4, 0.1, 0], rt: [1.4, 1.1, 0], lc: 0.5, rc: 0.15, lf: [0.13, 0, 0.30], rf: [-0.12, 0, -0.36], lfp: 0, rfp: 1.15, lk: [0.15, 0, 1], rk: [-0.12, -0.3, 1] },
  rise: { fs: 0, hs: 0.5, hp: 0.25, hy: -0.13, sp: 0.35, np: -0.30, nw: 0, nr: 0, lh: [0.27, 0.80, 0.10], rh: [-0.27, 0.80, 0.10], le: [0.5, -0.35, -0.9], re: [-0.5, -0.35, -0.9], lt: [0, 0.05, 0], rt: [0, 0.05, 0], lc: 0.95, rc: 0.95, lf: [0.13, 0, 0.14], rf: [-0.13, 0, -0.14], rfp: 0.3, lk: [0.12, 0, 1], rk: [-0.12, 0, 1] },
  stand: { fs: 0, hs: 1, hp: 0, hy: -0.012, sp: 0.02, np: 0, nw: 0, nr: 0, hz: 0, sw: 0, hw: 0, lh: [0.27, 0.82, 0.05], rh: [-0.27, 0.82, 0.05], le: [0.6, -0.3, -0.8], re: [-0.6, -0.3, -0.8], lt: [0, 0.05, 0], rt: [0, 0.05, 0], lc: 0.95, rc: 0.95, lf: [0.13, 0, 0.05], rf: [-0.13, 0, -0.05], lfp: 0, rfp: 0, lfw: 0.25, rfw: -0.25, lk: [0.12, 0, 1], rk: [-0.12, 0, 1] },
  block: { hs: 0.4, lh: [-0.03, 1.33, 0.30], rh: [0.03, 1.24, 0.36], le: [0.9, -0.7, 0.2], re: [-0.9, -0.7, 0.2], lc: 1, rc: 1, lf: [0.14, 0, 0.20], rf: [-0.15, 0, -0.30], hy: -0.13, sp: 0.22, np: 0.05, rfw: -0.7, sw: 0, hw: 0, nw: 0, hp: 0.05, hz: 0 },
  dodge: { hs: 0, hp: -0.55, hr: 0.35, sp: -0.45, sw: 0.3, np: 0.45, nw: 0.1, hy: -0.20, hz: 0.05, lh: [0.50, 0.95, -0.18], rh: [-0.42, 0.86, -0.32], lc: 0.15, rc: 0.15, le: [0.3, 0.2, -1], re: [-0.3, 0.2, -1], lf: [0.17, 0, 0.30], rf: [-0.17, 0, -0.18], lk: [0.4, 0, 1], rk: [-0.4, 0, 1] },
  stop: { hs: 0, rh: [-0.05, 1.33, 0.60], rt: [1.57, 1.25, 0], rc: 0.02, re: [-0.7, -0.8, 0], lh: [0.27, 0.82, 0.03], lc: 0.7, le: [0.6, -0.3, -0.8], sw: 0.32, hw: 0.10, nw: -0.35, sp: 0, np: 0, hy: -0.02, lf: [0.13, 0, 0.08], rf: [-0.13, 0, -0.12] },
};
/** Walking pose at a travelled distance (metres). `cocky` = shoulders back, big arm swing. */
export function walk(dist, { stride = 0.28, amp = 0.17, curl = 0.35, lift = 0.08, lean = 0.03, scale = 1 } = {}) {
  const g = gait(dist / scale / (stride * 2 / 0.6), stride, lift), s = g.swing;
  return { lf: g.lf, rf: g.rf, lfp: g.lfp, rfp: g.rfp, hy: g.hy, hw: g.hw, sw: g.sw, nw: -(g.sw + g.hw) * 0.8, sp: lean, hs: 1, lh: [0.24, 0.80 + 0.03 * Math.abs(s), lerp(0.05, -amp, (s + 1) / 2) + amp * 0.4], rh: [-0.24, 0.80 + 0.03 * Math.abs(s), lerp(-amp, 0.05, (s + 1) / 2) + amp * 0.4], lc: curl, rc: curl, fs: 0 };
}
export const F = {
  calm: { open: 0.92, brow: 0.05, curve: -0.05, mw: 0.35 }, sad: { open: 0.55, brow: -0.7, browY: -0.1, ly: 0.7, curve: -0.35, mw: 0.35, shade: 0.75 }, nervous: { open: 1.12, brow: -0.8, browY: 0.3, pupil: 0.55, mouth: 0.25, mw: 0.25, curve: -0.3, sweat: 1 },
  pain: { open: 0.0, brow: 0.5, mouth: 0.6, mw: 0.5, teeth: 1, curve: -0.2, dirt: 1 }, shock: { open: 1.32, brow: -0.6, browY: 0.8, pupil: 0.25, mouth: 0.75, mw: 0.25, curve: -0.2 }, determined: { open: 0.88, brow: 0.85, browY: -0.45, curve: -0.15, mw: 0.4 }, grit: { open: 0.85, brow: 1, browY: -0.4, mouth: 0.42, mw: 0.5, teeth: 1, curve: -0.1 },
  smirk: { open: 0.72, brow: 0.45, browY: 0, curve: 0.35, mw: 0.42, smirk: 1 }, laugh: { open: 0.05, brow: -0.1, browY: 0.4, mouth: 0.9, mw: 0.62, curve: 0.75 }, rage: { open: 1.15, brow: 1.2, browY: -0.5, pupil: 0.5, mouth: 0.95, mw: 0.62, teeth: 1, curve: -0.2 }, yell: { open: 0.95, brow: 1.1, browY: -0.4, mouth: 1, mw: 0.5, curve: 0 },
};
export const blend = (a, b, k) => { const o = { ...a }; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) o[n] = lerp(a[n] ?? (n === 'open' || n === 'pupil' ? 1 : 0), b[n] ?? (n === 'open' || n === 'pupil' ? 1 : 0), k); return o; };
