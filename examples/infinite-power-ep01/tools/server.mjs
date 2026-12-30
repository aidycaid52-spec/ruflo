// Minimal static server (no dependencies) used by preview and renderer.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4' };
export function serve(port = 0, onPost) {
  return new Promise(ok => { const s = http.createServer((q, r) => {
    if (q.method === 'POST' && onPost) { const b = []; q.on('data', d => b.push(d)); q.on('end', async () => { await onPost(q.url, Buffer.concat(b)); r.end('ok'); }); return; }
    const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); const p = f.endsWith('/') ? f + 'index.html' : f;
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.statusCode = 404; return r.end(); }
    r.setHeader('content-type', T[path.extname(p)] || 'application/octet-stream'); fs.createReadStream(p).pipe(r); }).listen(port, '127.0.0.1', () => ok(s)); });
}
