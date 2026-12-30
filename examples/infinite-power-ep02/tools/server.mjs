// Static server. EP02 ships only what is new: any file it does not have is served from the EP01 project,
// so both episodes use literally the same characters, arena and effects.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), BASE = path.resolve(ROOT, '../infinite-power-ep01');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
export function serve(port = 0, onPost) {
  return new Promise(ok => { const s = http.createServer((q, r) => {
    if (q.method === 'POST' && onPost) { const b = []; q.on('data', d => b.push(d)); q.on('end', async () => { await onPost(q.url, Buffer.concat(b)); r.end('ok'); }); return; }
    let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u.endsWith('/')) u += 'index.html';
    const p = [ROOT, BASE].map(d => [d, path.join(d, u)]).filter(([d, f]) => f.startsWith(d + path.sep) && fs.existsSync(f) && fs.statSync(f).isFile()).map(x => x[1])[0];
    if (!p) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(r); }).listen(port, '127.0.0.1', () => ok(s)); });
}
