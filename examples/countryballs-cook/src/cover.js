// Thumbnail: Italy with pizza, Mexico with a taco, the judge with stuffed cheeks between them.
import { V, sin } from './scenes/lib.js';
export function cover(S) {
  S.env('void', V(0, 1, 0), 7); S.ui.subs = false;
  S.b('it', { x: -3.0, y: 0.45, z: 0, ry: 0.42, s: 1.35, brow: 0.9, open: 0.85, curve: -0.5, mouth: 0.45, lx: 0.55, mute: 1, fist: 'l', hl: [-0.95, -0.05, 1.0], hr: [0.9, -1.0, 1.0] });
  S.b('mx', { x: 3.0, y: 0.45, z: 0, ry: -0.42, s: 1.35, brow: 0.9, open: 0.85, curve: -0.5, mouth: 0.45, lx: -0.55, mute: 1, fist: 'r', hl: [-0.9, -1.0, 1.0], hr: [0.95, -0.05, 1.0] });
  S.b('ch', { x: 0, y: -0.95, z: 1.7, s: 1.2, cheek: 1, curve: 0, mw: 0.45, open: 1.25, pup: 0.6, browY: 0.8, sweat: 0.45, mute: 1, hl: [-0.75, -0.75, 0.9], hr: [0.75, -0.75, 0.9] });
  S.p('pizza', -3.05, -0.42, 2.0, { rx: 0.95, rz: 0.1, s: 1.0 }); S.p('taco:c', 3.05, -0.55, 2.0, { ry: -0.25, rz: 0.08, s: 1.9 });
  S.cam([0, 1.7, 11.2], [0, 1.1, 0], 32, { roll: 0, hand: 0 }); S.pu.uLines.value = 0.4; S.pu.uLR.value = 0.6; S.fx.embers(3.1, V(0, 0, 0), { n: 90, box: 10, size: 0.1 });
  S.ui.text('VS', 960, 235, 400, { fill: '#ffc933', glow: 80, gc: '#ff7a1f', rot: -0.06 });
}
