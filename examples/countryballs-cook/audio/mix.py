#!/usr/bin/env python3
"""Builds the soundtrack: voices, score, effects, ducking, loudness.
Usage: python3 audio/mix.py  ->  assets/audio/final_mix.wav (48 kHz stereo, 240 s)"""
import json
from pathlib import Path
from scipy.signal import resample_poly
from synth import *
import music, sfx

ROOT = Path(__file__).resolve().parent.parent
LINES = json.loads((ROOT / 'timeline.json').read_text())['lines']

def sends():
    dry, wet = Bus(), Bus()
    def add(x, at, g=1.0, pan=0.0, w=0.35): dry.add(x, at, g, pan); wet.add(x, at, g * w, pan)
    return dry, wet, add
fx, fxw, play = sends(); mu, muw, mus = sends()
sfx.build(play); music.build(lambda x, at, g=1.0, pan=0.0, wet=0.4: mus(x, at, g, pan, wet))

# voices: same level for every line; the dark, space and post-chili lines get their own room
dry, room, space = Bus(), Bus(), Bus()
for L in LINES:
    x = decode(ROOT / f"assets/audio/{L['id']}.mp3"); a, b = L['src']; x = filt(x[int(max(0, a - 0.03) * SR):int((b + 0.06) * SR)], lo=80)
    x = level(x / np.abs(x).max()); x = fade(x + 0.2 * filt(x, 2800, 6500), 0.01, 0.05); at = L['at'] - min(a, 0.03)
    if L['id'] == 'f4':   # his voice leaves as a kettle whistle
        t = np.arange(len(x)) / SR; e = np.sqrt(np.maximum(filt(x ** 2, hi=14, order=1), 0)); x = 0.75 * x + 0.8 * e * np.sin(2 * np.pi * np.cumsum(1500 + 700 * t / t[-1]) / SR)
    (space if L['id'] in ('f5', 'b3', 'g4') else room if L['who'] == 'nar' or L['id'] in ('e3', 'e5') else dry).add(x, at, 1.0)
V = dry.b + room.b + space.b; voice = V + 0.05 * reverb(dry.b, 0.7, 6000, 4) + 0.16 * reverb(room.b, 1.4, 5000, 5) + 0.34 * reverb(space.b, 2.4, 4200, 6)

e = np.abs(V).max(1); k = np.exp(-np.arange(int(0.35 * SR)) / (0.09 * SR)); e = np.minimum(1, fftconvolve(e, k / k.sum())[:len(e)] / 0.05); e = np.clip(sosfiltfilt(butter(1, 6, fs=SR, output='sos'), e), 0, 1)[:, None]
fxb = fx.b + 0.5 * reverb(fxw.b, 1.7, 5200, 2); mub = mu.b + 0.5 * reverb(muw.b, 1.9, 4600, 3)
def hole(*g): return curve([(0, 1)] + [p for a, b, r in g for p in ((a, 1), (a + 0.012, 0), (b, 0), (b + r, 1))] + [(250, 1)])
mub *= (1 - 0.62 * e) * 0.46 * hole((8.70, 11.4, .02), (41.75, 42.9, .02), (94.08, 95.1, .05), (134.2, 135.9, .1), (204.0, 204.9, .05), (219.62, 219.85, .02))
fxb *= (1 - 0.45 * e) * 0.50 * hole((9.35, 9.9, .02), (134.62, 134.95, .05))
room_tone = np.stack([filt(noise(DUR), 120, 700), filt(noise(DUR), 120, 700)], 1) * 0.006 * curve([(0, 1), (203.9, 1), (204.1, 0.15), (209.9, .15), (210, 1), (250, 1)])[:N]
bed = (mub + fxb)[:N]; bed += room_tone; bed -= 0.55 * np.stack([sosfiltfilt(butter(1, 2600, 'high', fs=SR, output='sos'), bed[:, c]) for c in (0, 1)], 1); voice = voice[:N]
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for L in LINES:   # every line stays at least 8 dB above what plays under it
    a, b = L['at'], L['at'] + L['words'][-1][1]; s = slice(int(a * SR), int(b * SR)); d = rms(voice[s] * 1.12) - rms(bed[s])
    if d < 8: bed *= curve([(0, 1), (a - 0.12, 1), (a, 10 ** ((d - 8) / 20)), (b, 10 ** ((d - 8) / 20)), (b + 0.2, 1), (250, 1)])[:N]
mix = (bed + voice * 1.12) * curve([(0, 1), (239.70, 1), (239.72, 0), (250, 0)])[:N]
mix = np.stack([filt(mix[:, c], lo=30) for c in (0, 1)], 1)
for _ in range(3): mix = limit(mix * 10 ** ((-14.0 - lufs(mix)) / 20))
write(mix, ROOT / 'assets/audio/final_mix.wav')
low = []
for L in LINES:
    s = slice(int(L['at'] * SR), int((L['at'] + L['words'][-1][1]) * SR)); d = rms(voice[s] * 1.12) - rms(bed[s]); low.append((float(round(d, 1)), L['id']))
print('voice over bed, dB (lowest first):', sorted(low)[:12])
print('level per 10 s:', [round(rms(mix[i * 10 * SR:(i + 1) * 10 * SR])) for i in range(24)])
print('music / fx rms per 10 s:', [(round(rms(mub[i * 10 * SR:(i + 1) * 10 * SR])), round(rms(fxb[i * 10 * SR:(i + 1) * 10 * SR]))) for i in range(24)])
print(f'final_mix.wav: {len(mix) / SR:.2f} s, {lufs(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS')
