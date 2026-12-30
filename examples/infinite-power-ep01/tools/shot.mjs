// Dev helper: node tools/shot.mjs <url-path> <out.png> [w h]
import { createRequire } from 'node:module'; import { serve } from './server.mjs'; import { execSync } from 'node:child_process';
const req = createRequire(import.meta.url); let pw; try { pw = req('playwright'); } catch { pw = req(execSync('npm root -g').toString().trim() + '/playwright'); }
const [, , u, out, w = 1500, h = 900] = process.argv; const s = await serve(); const b = await pw.chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://127.0.0.1:${s.address().port}/${u}`); await p.waitForFunction('window.done', null, { timeout: 60000 }).catch(e => console.log(e.message)); await p.screenshot({ path: out }); await b.close(); s.close();
