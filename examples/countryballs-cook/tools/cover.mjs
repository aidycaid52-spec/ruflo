// Renders the thumbnail: node tools/cover.mjs [out.jpg]
import { createRequire } from 'node:module'; import { execSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { serve, ROOT } from './server.mjs';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const out = path.resolve(ROOT, process.argv[2] || 'cover.jpg'), srv = await serve(0, async (u, b) => fs.writeFileSync(out, b)), b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage();
let bad = 0; p.on('pageerror', e => { bad = 1; console.log(e.message); }); await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?render=1&scale=1`); await p.waitForFunction('window.ready', null, { timeout: 90000 });
await p.evaluate(async () => { const { cover } = await import('./src/cover.js'); window.stage.play = () => cover(window.stage); await window.frame(3.1, '/frames/cover.jpg'); }); await b.close(); srv.close(); console.log(out); process.exit(bad);
