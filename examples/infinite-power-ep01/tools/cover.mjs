// Renders the Shorts cover candidates without subtitles or counters: node tools/cover.mjs [outDir]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { serve, ROOT } from './server.mjs';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const out = path.resolve(ROOT, process.argv[2] || 'covers'); fs.mkdirSync(out, { recursive: true });
const covers = [ // k: camera distance multiplier, dy: raises the look-at point, rows: [text, y, size, gold]
  { f: 'cover_1.jpg', t: 25.85, k: 1.8, dy: -0.01, exp: 1.3, inf: 1620, rows: [['RANK F?', 250, 250, 0], ['POWER:', 1620, 222, 1, 352]] },
  { f: 'cover_2.jpg', t: 55.6, k: 1.25, dy: -0.02, exp: 1, rows: [['THE WEAKEST', 1430, 200, 0], ['BOY?!', 1660, 260, 1]] },
];
const srv = await serve(0), b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?render=1`); await p.waitForFunction('window.ready');
for (const c of covers) {
  const url = await p.evaluate(async c => {
    const st = window.stage, ui = st.ui; for (const n of ['panel', 'counter', 'hook', 'subtitles', 'final']) ui[n] = () => {};
    ui.subtitles = () => { st.pu.uExp.value *= c.exp; c.rows.forEach(([s, y, z, g, x = 540]) => ui.text(s, x, y, z, { fill: g ? '#ffc933' : '#fff', sw: 0.17, rot: -0.035, glow: g ? 46 : 0 })); if (c.inf) { const X = ui.x; for (const [w, col, bl] of [[74, '#0b0a14', 0], [36, '#ffc933', 46]]) { X.save(); X.translate(850, c.inf - 14); X.rotate(-0.035); X.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * 2 * Math.PI, d = 1 + Math.sin(a) ** 2; X.lineTo(140 * Math.cos(a) / d, 190 * Math.sin(a) * Math.cos(a) / d); } X.closePath(); X.lineWidth = w; X.lineJoin = 'round'; X.strokeStyle = col; X.shadowColor = col; X.shadowBlur = bl; X.stroke(); X.restore(); } } };
    delete st.shot; const shot = st.shot.bind(st); st.shot = (a, l, fov, roll) => { const L = [l[0], l[1] + c.dy, l[2]]; shot(a.map((v, i) => L[i] + (v - l[i]) * c.k), L, fov, roll, 0); };
    st.render(c.t); const bl = await new Promise(o => st.r.domElement.toBlob(o, 'image/jpeg', 0.95)); return await new Promise(o => { const r = new FileReader(); r.onload = () => o(r.result); r.readAsDataURL(bl); });
  }, c); fs.writeFileSync(path.join(out, c.f), Buffer.from(url.split(',')[1], 'base64'));
}
await b.close(); srv.close(); console.log('covers in ' + out);
