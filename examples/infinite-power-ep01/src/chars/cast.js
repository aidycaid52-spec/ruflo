// Character sheets. One config per character keeps their look identical in every scene.
const line = '#2a1420';
export const HERO = { name: 'hero', scale: 1.0, shoulder: 0.142, arm: 1.0, leg: 1.0, bulk: 0.94, seed: 3, hair: 'messy', outfit: 'jacket', hood: true, gap: [0.62, 0.40, 0.36, 0.55], wear: 0.55, faceRes: 2048, hairSpec: 0.05, hairRim: 0.75,
  col: { skin: '#f3cdb0', coat: '#343b57', cuff: '#2a3048', hood: '#4a526f', trim: '#1c2033', trim2: '#a9aebb', shirt: '#c6cad4', pants: '#4b4a55', belt: '#5b3a28', shoe: '#7a2f2c', sole: '#d9d5cc', hair: '#1b1c2b' },
  eye: ['#0d2a6e', '#2f7df0', '#9fe0ff'], lash: '#15121f', brow: '#17141f', line, skinShade: '#d99a80', eyeTilt: 10 };
export const RIVAL = { name: 'rival', scale: 1.13, shoulder: 0.165, arm: 1.03, leg: 1.04, bulk: 1.02, seed: 8, hair: 'sleek', outfit: 'coat', collar: true, panel: true, gap: [0.30, 0.16, 0.10, 0.34], faceRes: 2048, hairSpec: 0.22, hairRim: 0.9, jaw: 1.06,
  col: { skin: '#f6d8c4', coat: '#eceef6', panel: '#1d1c2b', cuff: '#1d1c2b', trim: '#b3162c', trim2: '#b3162c', shirt: '#1d1c2b', pants: '#1b1a28', belt: '#b3162c', shoe: '#efeff6', sole: '#1b1a28', hair: '#c3c9dc' },
  eye: ['#4c0712', '#d3203a', '#ff9d8a'], lash: '#23202e', brow: '#5d6178', line, skinShade: '#d9a596', eyeTilt: 22, eyeH: 0.80, iris: 0.88 };
const uni = { coat: '#4d5577', panel: '#4d5577', cuff: '#373d5a', trim: '#c9a24a', trim2: '#e8e8f0', shirt: '#e8e8f0', pants: '#2b2f45', belt: '#22253a', shoe: '#33303a', sole: '#1b1a20' };
const st = (name, seed, scale, hair, hairCol, skin, eye, o = {}) => ({ name, seed, scale, hair, shoulder: 0.145, arm: 1, leg: 1, bulk: 0.96, outfit: 'jacket', collar: false, gap: [0.22, 0.12, 0.22, 0.42], col: { ...uni, skin, hair: hairCol }, eye, lash: '#1c1622', brow: hairCol, line, skinShade: '#c98f78', ...o });
export const STUDENTS = [
  st('studentA', 11, 1.04, 'short', '#7a3b1e', '#f2c8a6', ['#3a2208', '#9a6224', '#e6b870']),
  st('studentB', 14, 0.97, 'long', '#b8475f', '#f7d6c4', ['#24491f', '#4fae52', '#c4f0a8'], { shoulder: 0.132 }),
  st('studentC', 17, 1.07, 'messy', '#c79a3a', '#b97f57', ['#23344a', '#4f86b0', '#bfe4f4'], { skinShade: '#8d5538' }),
  st('studentD', 21, 0.99, 'bob', '#3f5fa8', '#f4d0b8', ['#3b1d58', '#8a4fd0', '#dcb8ff'], { shoulder: 0.132 }),
];
