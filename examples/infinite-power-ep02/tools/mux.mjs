// Encodes out/frames + assets/audio/final_mix.wav into Infinite_Power_EP02.mp4 (H.264 High, yuv420p, 60 fps, AAC).
import { spawnSync } from 'node:child_process'; import { existsSync, readdirSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), frames = join(root, 'out/frames'), wav = join(root, 'assets/audio/final_mix.wav'), out = join(root, 'Infinite_Power_EP02.mp4');
const n = existsSync(frames) ? readdirSync(frames).filter(f => /^f\d{5}\.jpg$/.test(f)).length : 0;
if (n !== 3540) { console.error(`expected 3540 frames in out/frames, found ${n}: run "npm run render" first`); process.exit(1); }
if (!existsSync(wav)) { console.error('assets/audio/final_mix.wav is missing: run "npm run audio" first'); process.exit(1); }
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-stats', '-framerate', '60', '-i', join(frames, 'f%05d.jpg'), '-i', wav, '-vf', 'scale=1080:1920:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', process.env.CRF || '19', '-maxrate', '10M', '-bufsize', '20M', '-profile:v', 'high', '-g', '120', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-t', '59', '-movflags', '+faststart', out], { stdio: 'inherit' });
if (r.status === 0) console.log('wrote ' + out); process.exit(r.status ?? 1);
