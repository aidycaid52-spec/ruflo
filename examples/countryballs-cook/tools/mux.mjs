// Encodes out/frames + assets/audio/final_mix.wav into out/8_Countries_Cook_master.mp4 (H.264 High, 1080p60, AAC).
import { spawnSync } from 'node:child_process'; import { existsSync, readdirSync } from 'node:fs'; import { join } from 'node:path'; import { ROOT } from './server.mjs';
const FPS = +(process.env.FPS || 60), frames = join(ROOT, 'out/frames'), wav = join(ROOT, 'assets/audio/final_mix.wav'), out = join(ROOT, 'out/8_Countries_Cook_master.mp4');
const n = existsSync(frames) ? readdirSync(frames).filter(f => /^f\d{5}\.jpg$/.test(f)).length : 0;
if (n !== 240 * FPS) { console.error(`expected ${240 * FPS} frames in out/frames, found ${n}: run "npm run render" first`); process.exit(1); }
if (!existsSync(wav)) { console.error('assets/audio/final_mix.wav is missing: run "npm run audio" first'); process.exit(1); }
const enc = ['-c:v', 'libx264', '-preset', process.env.PRESET || 'fast', '-crf', process.env.CRF || '21', '-maxrate', '6M', '-bufsize', '12M', '-profile:v', 'high', '-g', String(FPS * 2), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, 'f%05d.jpg'), '-i', wav, '-vf', 'scale=1920:1080:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', ...enc, '-c:a', 'aac', '-b:a', '256k', '-t', '240', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status === 0) console.log('wrote ' + out); process.exit(r.status ?? 1);
