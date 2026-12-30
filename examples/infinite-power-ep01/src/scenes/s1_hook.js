// 0-3 s: ruined arena, floating debris, infinity meter cracking, dive into the glowing eye.
import { V, K, smooth, lerp } from '../core/util.js'; import { P, F, blend } from './poses.js';
export default { t0: 0, t1: 3, run(S, t) {
  const { hero, fx, arena: A, pu } = S; S.env('storm', V(0, 1, 0), 3.2); A.floorMat.map = A.floorTex[1]; A.rubble.visible = true; A.cheer.value = 0.1; S.sky.userData.u.uAmt.value = 1.3;
  const open = K([[0, 0.72], [1.62, 0.0], [1.78, 0.0], [2.0, 1.12, 'out'], [3, 1.05]], t), gl = K([[0, 0.55], [1.5, 0.8], [1.8, 1], [3, 1]], t);
  hero.wind.set(0.004, 0.030, -0.012); hero.gust = 0.016;
  S.use(hero, tt => ({ ...P.stand, hy: -0.02, np: K([[0, 0.16], [1.6, 0.20], [1.95, -0.05, 'out']], tt), nw: t < 1.5 ? -0.16 : 0, noBlink: true, face: { ...F.determined, open, glow: gl, browY: -0.5 } })); S.act();
  const crackA = K([[0, 0.12], [0.95, 0.2], [1.12, 0.75, 'out'], [1.5, 1]], t); A.dial.draw('∞', 'OVERLOAD', '#ffb020', crackA, 1, t); A.dialMat.color.setScalar(1.0 + 0.3 * Math.sin(t * 34) * smooth(0.6, 1.1, t));
  const c = V(0, 0, 0); fx.floaters(t, c, { n: 60, r0: 0.75, r1: 5, h: 3.8, k: 1 }); fx.embers(t, c, { n: 110, amt: 0.9, rise: 0.5 });
  if (t < 0.98) { const k = t / 0.98; S.shot([lerp(-0.30, -0.25, k), lerp(1.30, 1.34, k), lerp(1.62, 1.12, k * k)], [0.02, lerp(1.56, 1.50, k), 0], 38, lerp(-0.05, -0.02, k)); pu.uVig.value = 0.45; }
  else if (t < 1.55) { const k = (t - 0.98) / 0.57; S.shot([lerp(0.9, 0.3, k), lerp(4.6, 5.0, k), lerp(-8.6, -10.0, k)], [0, 5.15, -14.2], 40, 0.03); S.shake(1.12, 0.10, 0.18); const m = V(0.2, 5.4, -13.9); fx.burst(t, 1.12, m, { n: 80, speed: 9, size: 0.2, life: 0.6 }); fx.ring(t, 1.12, m, { r: 5, face: S.cam.position, life: 0.45 }); for (let i = 0; i < 6; i++) fx.bolt(m, V(Math.cos(i * 1.05 + 0.4) * 3.2, 5.2 + Math.sin(i * 1.05 + 0.4) * 3.2, -13.8), S.cam, { seed: i + 2, t, w: 0.06, jag: 0.35, amt: t > 1.1 ? 1.3 : 0.5 }); S.hitFlash(1.12, { inv: 1, col: [1, 0.8, 0.4] }); pu.uCA.value = 0.012 * smooth(1.05, 1.15, t); }
  else { const e = hero.at('head', 0.0435, 0.128, 0.100), k = smooth(1.9, 2.98, t) ** 1.6, a = V(0.0, 1.505, 1.02), b = e.clone().add(V(0.0, 0.0, 0.085)); const p = a.lerp(b, k); S.shot(p.toArray(), V(0, 1.51, 0).lerp(e, smooth(1.85, 2.5, t)).toArray(), lerp(28, 34, k), lerp(0.0, 0.10, k), 0.002 * (1 - k));
    pu.uRad.value = 0.22 * k; pu.uLines.value = 0.55 * smooth(1.8, 2.2, t); pu.uLC.value.setRGB(1, 0.85, 0.45); pu.uLR.value = 0.42; pu.uFlash.value = smooth(2.72, 2.99, t); pu.uFC.value.set(1, 0.86, 0.42); pu.uBloom.value = 0.55 + 0.7 * k; fx.motes(t, V(0, 0.8, 0.0), { n: 40, rad: 0.6, h: 1.4 }); }
  if (t < 1.0) fx.motes(t, V(0, 0, 0), { n: 60, rad: 0.8, h: 2.2 }); fx.light(0, V(0.2, 1.2, 0.7), '#ffb63c', 1.0, 4); S.ui.hook(t);
} };
