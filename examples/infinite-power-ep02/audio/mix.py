#!/usr/bin/env python3
"""Builds the EP02 soundtrack: voices, synthesised score and SFX, ducking, loudness.
Instruments and SFX generators are the EP01 ones: their definitions are read from ../infinite-power-ep01/audio/mix.py.
Usage: python3 audio/mix.py   ->  assets/audio/final_mix.wav (48 kHz stereo, 59 s)"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
from scipy.ndimage import maximum_filter1d, uniform_filter1d

ROOT = Path(__file__).resolve().parent.parent
SR, DUR = 48000, 59.0
N = int(SR * DUR)
TL = json.loads((ROOT / 'timeline.json').read_text())
rng = np.random.default_rng(11)
EP1 = (ROOT / '../infinite-power-ep01/audio/mix.py').read_text()
def section(a, b): exec(compile(EP1[EP1.index(a):EP1.index(b)], 'ep01/mix.py', 'exec'), globals())
section('# ---------- helpers', 'fx, fxw = Bus()'); section('def pad(notes', '# 0-3 hook')

fx, fxw, mu, muw = Bus(), Bus(), Bus(), Bus()
def play(x, at, g=1.0, pan=0.0, wet=0.35): fx.add(x, at, g, pan); fxw.add(x, at, g * wet, pan)
def mus(x, at, g=1.0, pan=0.0, wet=0.4): mu.add(x, at, g, pan); muw.add(x, at, g * wet, pan)
def heart(): return np.concatenate([sweep(75, 42, 0.16) * env(0.16, 0.01, 5), np.zeros(int(0.10 * SR)), sweep(66, 38, 0.2) * env(0.2, 0.01, 5) * 0.7])
def snap(): return np.pad(filt(noise(0.035), 1300, 6500) * env(0.035, 0.0004, 9), (0, int(0.12 * SR))) * 1.5 + np.sin(2 * np.pi * 1750 * T(0.155))[:int(0.035 * SR) + int(0.12 * SR)] * env(0.155, 0.0005, 22)[:int(0.035 * SR) + int(0.12 * SR)] * 0.9
def error(d=0.5, f=310): t = T(d); return fade(np.sign(np.sin(2 * np.pi * f * t)) * (np.sin(2 * np.pi * 11 * t) > 0) * 0.35 + crackle(d, 160, 3) * 0.5, 0.003, 0.05)
def metal(d=2.6, f=196): t = T(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-k * t) for r, a, k in [(1, .8, 1.4), (1.51, .7, 1.9), (2.32, .6, 2.4), (3.87, .45, 3.4), (5.13, .35, 4.6), (7.41, .2, 6)]) * np.minimum(1, t / 0.002) * 0.35
def tick(k): return filt(noise(0.03), 1800 + 900 * k, 7000) * env(0.03, 0.0003, 9) * 0.9 + np.pad(np.sin(2 * np.pi * (1250 + 420 * k) * T(0.02)) * env(0.02, 0.0005, 6), (0, int(SR * 0.03) - int(SR * 0.02))) * 0.6
def rev(x): return x[::-1].copy()

# S1 the god appears: ends in sudden silence at 3.45 when time stops
play(roar(3.4, 35, 260, 3), 0.0, 0.35); play(crackle(0.6, 160, 1), 1.15, 0.45); play(error(0.45), 1.15, 0.28); play(boom(1.4, 90, 34), 1.5, 0.7)
play(whoosh(1.0, 120, 3000, 0.85), 1.75, 0.7); play(boom(2.0, 170, 26, 0.9), 2.5, 1.1); play(crackle(0.8, 260, 2), 2.5, 0.5); play(glass(0.8, 4), 2.52, 0.4); play(filt(boom(0.9, 210, 40, 1.0), 60), 2.95, 0.55, -.4); play(rev(boom(0.5, 120, 40)), 2.95, 0.5)
play(boom(1.6, 60, 30, 0.1), 3.5, 0.30)
# S2 the entity
play(whoosh(1.9, 60, 500, 0.6), 5.0, 0.45); play(metal(3.0, 98), 5.05, 0.20, 0, 0.8); play(boom(2.2, 150, 26, 0.8), 6.95, 1.15); play(debris(1.3, 40, 3), 7.0, 0.5); play(metal(2.4, 147), 6.97, 0.28, 0, 0.8); play(step(1.2), 8.03, 0.4)
for i, at in enumerate([7.85, 8.2, 8.46, 8.75]): play(bell(76 + 3 * i, 0.5, 1.2), at, 0.12)
play(error(0.4, 220), 8.8, 0.22); play(roar(4.2, 30, 180, 2), 7.8, 0.34); play(metal(3.0, 110), 10.2, 0.14, 0, 0.9)
# S3 erased
play(whoosh(0.4, 200, 1500, 0.8), 12.0, 0.4); play(boom(1.0, 120, 36), 12.6, 0.8); play(debris(0.8, 24, 5), 12.62, 0.4); play(power_up(1.35, 70, 520, 1.2), 12.0, 0.5); play(crackle(1.3, 140, 6), 12.1, 0.3)
play(whoosh(0.6, 200, 4200, 0.45), 13.25, 1.0); play(debris(0.7, 40, 7), 13.35, 0.5); play(boom(0.8, 140, 40), 13.3, 0.7); play(roar(1.25, 60, 900, 18), 13.35, 0.4)
play(snap(), 14.62, 1.25, 0, 0.9); play(rev(power_up(0.45, 60, 700)), 14.64, 0.5); play(glass(1.2, 8), 14.72, 0.65); play(boom(1.0, 70, 30, 0.1), 15.0, 0.5); play(step(1.6), 14.99, 0.6)
play(error(0.35), 15.15, 0.35); play(error(0.8, 160), 16.25, 0.45); play(glass(0.9, 9), 16.27, 0.4)
for i in range(9): play(fade(np.sin(2 * np.pi * (1500 - 90 * i) * T(0.03)), 0.001, 0.02), 15.4 + i * 0.08, 0.09)
for s in (17.6, 18.35, 19.2): play(heart(), s, 0.45, 0, 0.1)
# S4 defeat
for s in (20.05, 20.5): play(step(2.2), s, 0.7); play(metal(0.8, 220), s, 0.06)
play(whoosh(0.4, 200, 1500, 0.6), 21.1, 0.6); play(punch(0.4), 21.18, 0.35); play(whoosh(0.5, 150, 3500, 0.7), 23.45, 1.0)
play(punch(1.3), 24.02, 0.9); play(boom(2.2, 170, 28, 0.8), 24.02, 1.2); play(debris(1.9, 80, 11), 24.05, 0.75); play(debris(1.4, 30, 12), 24.5, 0.35)
for i, a in enumerate([25.30, 25.72, 26.14, 26.56, 26.98, 27.34]): play(whoosh(0.22, 700, 6000, 0.7), a - 0.14, 0.34, (-1) ** i * 0.4)
play(filt(laugh(300, 0.45, 1), 300, 2600), 25.32, 0.16, -.3, 0.9); play(filt(punch(1.0), hi=1200), 25.79, 0.4, 0, 0.8); play(bell(81, 0.8), 26.6, 0.14)
for s, g in ((24.95, .5), (25.75, .5), (26.65, .45), (27.65, .35)): play(heart(), s, g, 0, 0.1)
# S5 second ability
play(heart(), 28.6, 1.0, 0, 0.3); play(fade(error(0.4, 180), 0.01, 0.1), 29.0, 0.20)
for at, m in ((29.05, 69), (29.5, 66), (30.0, 69), (30.75, 74)): play(bell(m, 0.8, 1.2), at, 0.16)
for a in np.arange(30.05, 30.7, 0.065): play(fade(np.sin(2 * np.pi * 2300 * T(0.012)), 0.001, 0.008), a, 0.05)
for i, m in enumerate([76, 81, 85, 88]): play(bell(m, 2.4), 31.5 + 0.06 * i, 0.30, [-.4, .4, -.2, .2][i], 0.8)
play(boom(1.4, 110, 36), 31.5, 0.6); h = 32.0
while h < 36.7: play(heart(), h, 0.35 + 0.06 * (h - 32), 0, 0.1); h += max(0.42, 0.85 - 0.09 * (h - 32))
play(boom(1.3, 140, 32), 33.72, 0.85); play(bell(88, 1.8, 1.5), 33.72, 0.25); play(power_up(3.2, 60, 420), 33.8, 0.38); play(crackle(2.6, 70, 14), 34.2, 0.18); play(debris(1.6, 26, 15), 34.7, 0.25)
# S6 the first fear
play(whoosh(1.2, 100, 900, 0.3), 37.0, 0.6); d0 = 37.0
for i in range(6): play(step(1.7), 37.25 + 0.5 * i, 0.55); play(metal(0.5, 440), 37.25 + 0.5 * i, 0.03)
for i in range(4): play(whoosh(0.7, 500, 2400, 0.5), 37.2 + 0.9 * i, 0.20, (-1) ** i * 0.6)
play(metal(1.6, 330), 39.12, 0.16); play(snap(), 40.42, 1.2, 0, 0.9); play(boom(0.6, 90, 40, .1), 40.44, 0.35); play(bell(83, 1.2, 1.4), 40.78, 0.25); play(bell(88, 1.4, 1.4), 41.1, 0.28)
play(snap(), 41.95, 1.0, 0, 0.3); play(snap(), 42.35, 1.0, 0, 0.3)
for i, m in enumerate([69, 76, 81]): play(bell(m, 1.6, 1.4), 42.6 + 0.08 * i, 0.30, 0, 0.7)
play(boom(1.4, 130, 34), 42.6, 0.8); play(power_up(0.85, 120, 900), 42.65, 0.3)
# S7 one punch
play(whoosh(0.5, 400, 7000, 0.3), 45.0, 1.1); play(boom(0.9, 150, 40), 45.12, 0.8); play(crackle(0.7, 160, 21), 45.15, 0.25)
play(whoosh(0.35, 300, 3000, 0.9), 45.6, 0.7); play(boom(1.0, 100, 32, 0.2), 45.92, 0.7); play(power_up(1.65, 50, 700, 1.3), 45.95, 0.45); play(rev(boom(1.2, 120, 30)), 46.4, 0.7)
play(boom(2.4, 180, 24, 1.0), 47.62, 1.4); play(punch(1.6), 47.62, 1.1); play(metal(2.6, 174), 47.63, 0.6, 0, 0.7)
for i in range(7): play(fade(glass(0.7, 30 + i), 0.001, 0.4), 47.8 + 0.09 * i, 0.18 + 0.03 * i)
play(glass(1.6, 40), 48.42, 0.9, 0, 0.7); play(metal(2.4, 262), 48.42, 0.5, 0, 0.8); play(boom(2.6, 150, 24, 0.8), 48.75, 1.2); play(debris(1.9, 90, 41), 48.8, 0.6); play(whoosh(1.7, 200, 1800, 0.35), 48.8, 0.9)
play(fade(filt(noise(2.4), 500, 1400), 0.3, 1.2) * 0.12, 49.4, 0.7); [play(bell(88 + (5 * i) % 12, 0.9, 1.6), 49.6 + 0.17 * i, 0.07, (-1) ** i * 0.5, 0.8) for i in range(8)]
# S8 truth: from the reveal on there is no music, only air; then black, warning, a clock
air = filt(noise(6.0), 90, 420); play(fade(air, 0.6, 0.02) * 0.10, 51.3, 1.0); play(fade(filt(noise(0.7), 1500, 5000), 0.2, 0.3) * 0.12, 53.4, 0.6)
play(error(0.32), 57.42, 0.32); play(error(0.3, 200), 57.85, 0.26)
for i in range(5): play(tick(i % 2), 57.36 + 0.35 * i, 0.75, 0, 0.55)

# ---------- score (A minor, original; continues the EP01 material) ----------
mus(pad([33, 45, 52], 2.4, 480, 0.3, 0.05), 0, 0.6); mus(choir([57, 64], 1.7, 0.8, 0.05), 1.7, 0.4); mus(pad([33, 34, 45, 46], 1.75, 1100, 1.2, 0.03), 1.7, 0.7)
for s in (0.0, 0.7, 1.5, 2.0, 2.25, 2.5, 2.8, 3.0, 3.15, 3.3): mus(taiko(), s, 0.55)
mus(pad([33, 40], 1.6, 180, 0.6, 0.3), 3.6, 0.35)
for at, d, c in ((5.0, 2.0, [38, 45, 50]), (6.95, 2.6, [33, 45, 46]), (9.5, 2.5, [32, 44, 47])): mus(pad(c, d, 520, 0.3, 0.3), at, 0.6); mus(choir([n + 12 for n in c], d, 0.4, 0.4), at, 0.42)
for s in (5.0, 5.9, 6.5, 6.95, 8.35, 9.5, 10.4, 11.3): mus(taiko(), s, 0.5)
for i in range(18): mus(stab([[33, 45], [33, 46]][i // 4 % 2], 0.12, 900 + 90 * i), 12.0 + i * 0.145, 0.32 + 0.015 * i)
for s in (12.0, 12.6, 13.0, 13.3, 13.6, 13.9, 14.15, 14.4): mus(taiko(), s, 0.6)
for at, n in ((15.6, [45, 64]), (16.7, [44, 59]), (17.8, [41, 60]), (18.9, [40, 56])): [mus(piano(m, 2.6), at, 0.34, (m - 55) / 40, 0.8) for m in n]
mus(pad([33, 45], 4.6, 260, 1.0, 0.6), 15.3, 0.45)
mus(pad([38, 45, 50], 1.9, 520, 0.4, 0.3), 20.0, 0.5); mus(pad([40, 47, 52, 53], 2.05, 700, 0.6, 0.05), 21.8, 0.55); mus(choir([52, 53, 59], 2.0, 0.9, 0.05), 21.9, 0.4)
for s in (20.05, 20.5, 21.2, 22.2, 23.0, 23.4, 23.7): mus(taiko(), s, 0.5)
for at, n in ((24.9, [45, 60]), (25.7, [64]), (26.3, [41, 57]), (27.0, [60]), (27.5, [59])): [mus(piano(m, 2.4), at, 0.30, 0, 0.8) for m in n]
# second ability: from one note to the full theme at 36
mus(pad([57, 64], 2.4, 900, 1.2, 0.2), 29.2, 0.18); mus(choir([57, 64, 69], 2.2, 0.3, 0.3), 31.5, 0.40); mus(pad([41, 48, 57, 60], 2.1, 1300, 0.2, 0.2), 31.5, 0.42); mus(pad([43, 50, 59, 62], 1.9, 1700, 0.2, 0.15), 33.6, 0.5); mus(choir([55, 62, 67, 71], 1.9, 0.3, 0.2), 33.6, 0.5); mus(pad([40, 52, 56, 59], 1.55, 2200, 0.1, 0.05), 35.45, 0.55); mus(choir([64, 68, 71], 1.55, 0.2, 0.05), 35.45, 0.55)
for i in range(16): mus(snare(), 35.45 + 1.55 * (i / 16) ** 0.85, 0.10 + 0.02 * i)
B = 0.4; CH = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
for b in range(17):   # theme until the music cuts dead before "My turn"
    at = 37.0 + b * B; c = CH[(b // 4) % 4]; hold = 5 <= b <= 8
    if b % 4 == 0: L = min(4 * B + 0.1, 43.72 - at); mus(pad(c, L, 1900, 0.03, 0.03 if b == 16 else 0.12), at, 0.42); mus(choir([n + 12 for n in c[1:]], L, 0.06, 0.03 if b == 16 else 0.2), at, 0.42)
    if not hold: mus(kick(), at, 0.6, 0, 0.05); (b % 2 == 1) and mus(snare(), at, 0.42, 0, 0.2)
    for h in range(4): mus(stab([c[0] - 12, c[1 + h % 3] + 12], 0.10, 1500 if hold else 2400), at + h * B / 4, 0.26, -0.3 + 0.2 * h); (not hold) and mus(hat(), at + h * B / 4, 0.2, 0.3, 0.1)
for at, m, d in ((37.0, 81, 1.2), (38.2, 79, .4), (38.6, 77, .4), (40.8, 76, .8), (41.6, 79, .4), (42.0, 81, .5), (42.6, 84, 1.05)): mus(pad([m, m - 12], d, 2600, 0.03, 0.1), at, 0.30, 0, 0.6)
mus(pad([33, 40, 45, 46], 1.65, 1500, 1.4, 0.01), 45.95, 0.8); mus(choir([57, 58, 64], 1.65, 1.2, 0.01), 45.95, 0.55)
for i in range(9): mus(taiko(), 46.0 + sum(0.30 * 0.86 ** k for k in range(i)), 0.4 + 0.05 * i)
for at, d, c in ((47.62, 1.15, [45, 57, 64, 69]), (48.75, 1.1, [41, 53, 60, 69]), (49.85, 1.4, [40, 52, 59, 64])): mus(pad(c, d + 0.1, 2000, 0.02, 0.25), at, 0.6); mus(choir([n + 12 for n in c[1:]], d + 0.15, 0.05, 0.4), at, 0.7); mus(taiko(), at, 0.9)

# ---------- voices ----------
section('def decode(p)', "nar = decode"); section('def level(x', 'vo = Bus()'); section('def lower(x', 'gl, gs')
dry, sp, inner = Bus(), Bus(), Bus(); rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
for i, L in enumerate(TL['lines']):
    x = decode(ROOT / f'assets/audio/line_{i:02d}.mp3'); a, b = L['src']; x = x[int(a * SR):int(b * SR)]; x = filt(x, lo=70); x = level(x / np.abs(x).max()); pre = L['words'][0][0] + 0.05 if a > 0 else 0.0; at = L['at'] - pre
    if L['who'] == 'god': g, s = lower(x, -3), filt(lower(x, -12), hi=900); n = min(len(g), len(s)); g = g[:n] + 0.5 * s[:n]; sp.add(fade(g * 0.17 / rms(g), 0.01, 0.04), at, 1.05)
    elif i == 5: inner.add(fade(filt(x, 180, 4200), 0.01, 0.04), at, 1.15)       # a thought, not speech
    else: dry.add(fade(x + 0.18 * filt(x, 2800, 6500), 0.01, 0.04), at, 1.0)
V0 = dry.b + sp.b + inner.b; voice = dry.b + 0.06 * reverb(dry.b, 0.8, 6000, 4) + sp.b + 0.42 * reverb(sp.b, 2.8, 3200, 5) + inner.b + 0.5 * reverb(inner.b, 1.8, 3800, 6)

# ---------- mix ----------
punchline = curve([(0, 1), (46.4, 1), (46.6, 0.62), (48.7, 0.62), (48.95, 1), (66, 1)])   # leaves room for the last narration over the hit
fxb = fx.b + 0.55 * reverb(fxw.b, 2.0, 5200, 2); mub = mu.b + 0.60 * reverb(muw.b, 2.6, 4200, 3)
e = np.abs(V0).max(1); k = np.exp(-np.arange(int(0.35 * SR)) / (0.09 * SR)); e = np.minimum(1, fftconvolve(e, k / k.sum())[:len(e)] / 0.05); e = np.clip(sosfiltfilt(butter(1, 6, fs=SR, output='sos'), e), 0, 1)[:, None]
mub *= (1 - 0.64 * e) * 0.40; fxb *= (1 - 0.52 * e) * 0.52
hole = lambda *g: curve([(0, 1)] + [p for a, b, r in g for p in ((a, 1), (a + 0.012, 0), (b, 0), (b + r, 1))] + [(66, 1)])
mub *= hole((3.45, 3.6, 0.02), (14.62, 15.2, 0.1), (24.02, 24.7, 0.1), (28.0, 29.1, 0.1), (43.72, 45.9, 0.02), (51.9, 65, 1)) * curve([(0, 1), (50.9, 1), (51.9, 0), (66, 0)])
fxb *= hole((3.45, 3.49, 0.01), (28.0, 28.55, 0.02), (43.74, 44.95, 0.02)) * curve([(0, 1), (57.30, 1), (57.315, 0), (57.33, 0), (57.34, 1), (66, 1)])
bed = (mub + fxb) * punchline; mix = bed + voice * 1.12; mix = mix[:N]; mix[-int(0.10 * SR):] *= np.linspace(1, 0, int(0.10 * SR))[:, None]; mix = np.stack([filt(mix[:, c], lo=28) for c in (0, 1)], 1)
section('def write(x', 'for _ in range(3)')
for _ in range(3): mix = limit(mix * 10 ** ((-14.0 - lufs(mix)) / 20))
out = ROOT / 'assets/audio/final_mix.wav'; write(mix, out)
for i, L in enumerate(TL['lines']):
    s = slice(int(L['at'] * SR), int((L['at'] + L['words'][-1][1]) * SR)); r = lambda x: np.sqrt(np.mean(x[s] ** 2)) + 1e-9; print(f"  {L['who']:9s}{L['at']:6.2f}  voice over bed {20 * np.log10(r(voice * 1.12) / r(bed)):5.1f} dB, music {20 * np.log10(r(mub) / r(voice)):6.1f} dB")
print(f'{out.name}: {len(mix) / SR:.2f} s, {lufs(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS')
