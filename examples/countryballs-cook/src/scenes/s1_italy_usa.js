// 0:25-0:50  Italy vs USA: one leaf against one cow.
import { clamp, go, K, EASE, land, hop, sin, PI, V, vs, score, push, cook, judge, stand, glint, smooth, TOP, steam } from './lib.js';
import { burger } from './gags.js';
const pizza = (S, x = -4.7, z = -1.2, s = 1) => { S.p('board:p', x, TOP + 0.1, z, { s: [1.5, 1, 2.3] }); return S.p('pizza', x, TOP + 0.22, z, { s }); };
const stationL = (S, t, p = {}) => { pizza(S); S.p('pot:bg', -6.2, TOP, -1.9, { s: 0.6 }); return cook(S, 'it', -1, p); };
export default [
  vs(25, 26.75, 'it', 'us', 'ROUND 1'),
  [26.75, 28.6, (S, t, u) => {
    const y = K([[26.75, 1.05], [27.7, 0.42, 'io'], [28.0, 0.02, 'in']], t); stationL(S, t, { ly: -0.9, lx: 0.25, pup: 0.8, open: 0.8, brow: -0.15, curve: 0.2, hr: [0.42, y > 0.02 ? -0.35 + y * 0.8 : go(t, 28, 28.35, -0.3, 0.55), 1.75], hl: [-0.9, -0.3, 1.0], hrr: 0.6 });
    S.p('leaf', -4.62, TOP + 0.32 + y * 0.8, -1.2, { ry: 0.6 + y * 0.6, rx: 0.25 * sin(t * 5) * clamp(y * 3), s: 1.5 }); glint(S, t, 28.02, V(-4.62, 1.75, -1), 1.5); if (t > 28) S.fx.motes(t, V(-4.62, 1.5, -1.2), { n: 26, rad: 0.5, h: 0.9, size: 0.05 });
    push(S, t, 26.75, 28.6, [-4.5, 3.5, 3.4], [-4.6, 3.0, 2.1], [-4.7, 1.75, -2], [-4.68, 1.62, -1.8], 32, 30);
  }],
  [28.6, 29.75, (S, t, u) => { stationL(S, t, { eyes: 'happy', curve: 1, blush: 0.6, rz: 0.08 * sin(t * 5), hr: [0.35, 0.55, 1.15], hrr: -0.4, fist: 'r', hl: [-1.1, 0.1, 0.5], sq: 0.05 * sin(t * 10) }); S.p('leaf', -4.62, TOP + 0.32, -1.2, { ry: 0.6, s: 1.5 }); S.fx.motes(t, V(-4.7, 1.4, -1.2), { n: 30, rad: 0.8, h: 1.6 }); push(S, t, 28.6, 29.75, [-3.6, 2.9, 3.4], [-3.8, 2.8, 2.7], [-4.7, 1.9, -2.6], [-4.7, 1.9, -2.6], 32); }],
  [29.75, 32.3, (S, t, u) => { // crane lowers a patty
    const y = K([[29.75, 6.4], [31.1, 2.35, 'io'], [31.35, 1.8, 'in']], t), sw = 0.18 * sin(t * 3) * clamp((y - 1.8)); S.p('crane', 7.7, 0, -5.4, { ry: 0.12 }); burger(S, 'c', 4.7, TOP + 0.02, -1.3, 2, { s: 0.72, top: false });
    if (t < 31.35) S.p('hook', 4.7 + sw, y + 0.75, -1.3, { rz: sw * 0.4 }); else S.p('hook', 4.7, y + 0.75 + (t - 31.35) * 3, -1.3); S.p('patty:h', 4.7 + sw * 1.2, y + 0.05, -1.3, { s: [1.25, 1.5, 1.25], rz: sw * 0.4 });
    cook(S, 'us', 1, { dy: 0.55, hr: [1.2, 0.75 + 0.2 * sin(t * 8), 0.6], hl: [-1.2, 0.6 + 0.2 * sin(t * 8 + 1), 0.6], ly: clamp((y - 2) / 3), curve: 0.9, brow: 0.3, sq: land(t, 31.35, 0.2) }); S.fx.impact(t, 31.35, V(4.7, 1.9, -1.1), { n: 16, rocks: 0, size: 0.4, speed: 2 }); S.shake(31.35, 0.2); steam(S, t, V(4.7, 2.2, -1.2), 8, { a: 0.35 });
    S.ui.boom(t, 31.35, 'THUD!', 1330, 330, 170, { dur: 0.75 }); push(S, t, 29.75, 32.3, [3.0, 3.3, 7.2], [3.4, 3.0, 6.0], [4.7, 3.2, -2.4], [4.7, 2.5, -2.4], 34);
  }],
  [32.3, 34.55, (S, t, u) => { // burger grows out of frame while the judge looks up
    const n = 2 + Math.floor(clamp((t - 32.3) / 1.0) * 13), top = burger(S, 't', 0, 1.06, -0.4, n, { sway: 0.03, s: 0.8, drop: t }); judge(S, { x: -2.5, z: -0.9, dy: 0.1, ry: 0.55, ly: clamp((t - 32.4) / 0.9), lx: 0.45, open: 1.15, pup: 0.7, browY: 0.6, rx: -0.25 * clamp((t - 32.5) / 0.8), hl: [-1.0, -0.2, 0.6], hr: [0.95, 0.15, 0.75] }, false);
    push(S, t, 32.3, 34.55, [-1.2, 1.4, 6.6], [-1.6, 0.9, 6.3], [-0.7, 2.0, -0.6], [-0.8, 2.6, -0.6], 38, 44, 'out'); for (let i = 0; i < 6; i++) S.shake(32.4 + i * 0.16, 0.05);
  }],
  [34.55, 37.85, (S, t, u) => { // YOU CLIMB IT - rope with the ice axe
    const thr = clamp((t - 36.5) / 0.5); S.cam([3.3, 2.5, 4.4 - u * 0.25], [4.55, 2.0, -3], 32); burger(S, 'c', 6.6, TOP, -1.6, 14, { s: 0.5 }); cook(S, 'us', 1, { x: 4.2, ry: -0.35, curve: 0.9, brow: 0.35, open: 0.8, hr: thr ? go(t, 36.5, 36.8, [1.1, 0.7, 0.6], [0.45, 0.0, 1.6], 'back') : [1.1, 0.3 + 0.3 * sin(t * 7), 0.7], hl: [-1.05, -0.3 + 0.15 * sin(t * 7), 0.8], sq: 0.04 * sin(t * 12) });
    if (t > 35.9) { S.on('us', 'r', 'ice', { d: [0, 0.25, 0.1], rz: 0.35 * sin(t * 6), s: 0.95 * EASE.back(clamp((t - 35.9) / 0.3)) }); }
  }],
  [37.85, 40.4, (S, t, u) => { // heroic climb
    const s = 0.95; burger(S, 't', 0, 0, -0.6, 62, { s, sway: 0.05 }); const st = u * 2.4, step = Math.floor(st), f = EASE.io5(st - step), y = 6.2 + (step + f) * 0.42; S.env('day'); S.sky.position.y = 0;
    const L = step % 2; S.b('ch', { x: -1.75, y, z: 0.35, s: 0.8, ry: PI * 0.36 + 0.12 * sin(t * 2.3), lx: 0.3, ly: 0.5, open: 1.1, mouth: 0.25, curve: -0.4, rz: 0.12 * (L ? 1 : -1) * (1 - f), sweat: 0.7, sq: 0.08 * sin(st * PI * 2), hl: [-0.75, L ? 0.95 : 0.35 + 0.6 * f, 0.85], hr: [0.75, L ? 0.35 + 0.6 * f : 0.95, 0.85], fist: 1 }); S.on('ch', 'l', 'ice:1', { d: [0, 0.35, 0.1], ry: PI / 2, s: 0.8 }); S.on('ch', 'r', 'ice:2', { d: [0, 0.35, 0.1], ry: PI / 2, s: 0.8 }); S.p('rope', -1.32, y - 8, 0.5, { s: [1.4, 9, 1.4] });
    S.board({ mode: 'idle' }); S.cam([3.4 - u * 0.5, y + 1.6 - u * 0.4, 6.4], [-0.9, y + 0.6, 0.2], 38, { roll: 0.05, hand: 0.08 }); S.fx.floaters(t, V(0, y - 1, -4), { n: 26, r0: 3, r1: 9, h: 5 });
  }],
  [40.4, 41.75, (S, t, u) => { // flag planted... then the tower tips
    const f = Math.max(0, t - 40.95), s = 0.8, lean = 0.03 * sin(t * 18) * clamp(u * 2) + 0.42 * f * f * 4.2; const top = burger(S, 't', 0, 1.06, -0.4, 17, { s, lean }); S.b('ch', { x: top[0], y: top[1], z: top[2], s: 0.7, rz: -lean * 0.8, open: 1.25, pup: 0.4, mouth: 0.9, curve: -0.7, hl: [-1.1, 0.9 + 0.3 * sin(t * 30), 0.3], hr: [1.1, 0.9 - 0.3 * sin(t * 30), 0.3], hatY: f * 0.5 }); cook(S, 'us', 1, { ly: 0.9, lx: -0.6, open: 1.2, pup: 0.6, mouth: 0.5 }); cook(S, 'it', -1, { ly: 0.9, lx: 0.6, open: 1.2, pup: 0.6, mouth: 0.5 }); pizza(S);
    S.cam([0, 2.0, 11.2], [0.8, 4.0, -1.5], 42, { roll: 0.02 }); S.shake(40.4, 0.05);
  }],
  [41.75, 45.6, (S, t, u) => { // crash; a hand with a slice sticks out
    const rows = [[-1.6, 0.35, 0.6, 'patty', 0.3], [1.5, 0.5, 0.4, 'patty', -0.5], [0.2, 1.0, -0.2, 'bun', 0.35], [-2.4, 0.3, 1.5, 'tomato', 0.1], [2.5, 0.25, 1.5, 'lettuce', 0.1], [-0.7, 0.75, 0.9, 'lettuce', 0.5], [1.0, 1.1, 0.5, 'cheese', -0.35], [-1.7, 1.0, -0.4, 'cheese', 0.5], [0.7, 0.35, 1.7, 'patty', 0.15], [-3.3, 0.35, -0.2, 'heel', -0.3], [3.2, 0.3, -0.1, 'tomato', 0.6]]; S.A.jt.visible = false;
    rows.forEach(([x, y, z, k, r], i) => S.p(`${k}:w${i}`, x, y + 0.06 * Math.max(0, sin(u * 16 + i)) * Math.exp(-u * 4), z, { rz: r, rx: 0.2 * sin(i * 3), ry: i, s: 0.95 })); S.fx.impact(t, 41.75, V(0, 0.4, 1), { n: 54, size: 1.2, speed: 4.2, rocks: 30, life: 1.4 }); S.shake(41.75, 0.45, 0.25); S.pu.uFlash.value = 0.5 * Math.exp(-u / 0.06);
    const h = EASE.back(clamp((t - 42.6) / 0.35)); if (t > 42.6) { S.b('ch', { x: 0.1, y: -0.75 + 0.62 * h + 0.03 * sin(t * 9), z: 1.05, s: 0.9, eyes: 'dizzy', curve: -0.3, hl: [-0.6, -0.9, 0.6], hr: [0.75, 0.1 + 1.45 * h, 0.75], fist: 'r', hat: 1, rz: 0.1, hatY: -0.02 }); S.on('ch', 'r', 'slice', { d: [0, 0.55, 0.05], rz: 0.16 * sin(t * 6), s: 0.95 }); glint(S, t, 43.0, V(0.9, 2.2, 2), 1); }
    S.ui.boom(t, 41.8, 'SPLAT!', 960, 330, 250, { dur: 0.9 }); push(S, t, 41.75, 45.6, [0, 2.7, 9.8], [0.2, 2.2, 6.9], [0, 1.1, 0], [0.3, 1.15, 0.6], 34);
  }],
  score(45.6, 47.1, 'it', 'us', '8/10', '7/10', 'a'),
  [47.1, 50, (S, t, u) => { S.p('patty:h', 5.7, TOP + 0.12, -1.2, { s: 0.6 }); const h = hop(t, 2.6, 0.25); cook(S, 'us', 1, { x: 4.6, dy: h.y, sq: h.sq, brow: 0.9, open: 0.85, curve: -0.4, red: 0.35, hr: [1.05, 0.6 + 0.35 * sin(t * 16), 0.8], hl: [-1.05, 0.6 - 0.35 * sin(t * 16), 0.8], fist: t < 48.7 ? 1 : 0, hatY: h.y * 0.5 });
    if (t > 48.75) { const k = EASE.back(clamp((t - 48.75) / 0.25)); for (let i = 0; i < 9; i++) S.p('fry:' + i, 4.6 + (i - 4) * 0.36, 3.55 + 0.35 * sin(i * 2.4) + 0.1 * sin(t * 8 + i), -3.9, { s: k, rz: (i - 4) * -0.16 }); } push(S, t, 47.1, 50, [3.7, 2.5, 4.6], [3.9, 2.4, 3.2], [4.6, 2.05, -3], [4.6, 2.15, -3], 34); }],
];
