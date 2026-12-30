// Multi-prop set pieces shared between scenes.
import { clamp, sin, PI, V, hash, rng, EASE, steam, TOP } from './lib.js';
const LAY = [['lettuce', 0.13], ['patty', 0.28], ['cheese', 0.09], ['tomato', 0.14], ['patty', 0.28], ['cheese', 0.09]];
/** Stack a burger of n layers; returns the position of its top. */
export const burger = (S, k, x, y, z, n, { s = 1, sway = 0, lean = 0, top = true } = {}) => {
  let h = 0; const at = q => { const a = lean + sway * sin(S.t * 2.2) * 0.3, f = q / 6; return [x + Math.sin(a * f * 1.5) * q + sway * sin(S.t * 2.2 + q * 0.5) * q * 0.5, y + q * Math.cos(a * f), z]; };
  const put = (name, i, d) => { const q = at(h * s), g = S.p(`${name}:${k}${i}`, q[0], q[1] + d * s, q[2], { s, ry: i * 0.7, rz: -lean * h * s / 5 }); return g; };
  put('heel', 0, 0.15); h += 0.3; for (let i = 0; i < n; i++) { const [m, d] = LAY[i % 6]; put(m, i + 1, d / 2); h += d; } if (top) { put('bun', 99, 0); h += 0.8; } return at(h * s);
};
