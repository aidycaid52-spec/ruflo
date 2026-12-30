#!/usr/bin/env python3
"""Builds the whole soundtrack: narration placement, synthesised score and SFX, ducking, loudness.
Everything except the two voice files is generated here from oscillators and noise.
Usage: python3 audio/mix.py   ->  assets/audio/final_mix.wav (48 kHz stereo, 58 s)"""
import json, subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly

ROOT = Path(__file__).resolve().parent.parent
SR, DUR = 48000, 58.0
N = int(SR * DUR)
TL = json.loads((ROOT / 'timeline.json').read_text())
rng = np.random.default_rng(7)
BLACK = 56.40

# ---------- helpers ----------
def T(d): return np.arange(int(SR * d)) / SR
def filt(x, lo=None, hi=None, order=2):
    if lo and hi: s = butter(order, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(order, lo, 'high', fs=SR, output='sos')
    else: s = butter(order, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x)
def noise(d): return rng.standard_normal(int(SR * d))
def env(d, a=0.005, curve=4.0):
    t = T(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-curve * t / d)
def fade(x, a=0.01, r=0.05):
    x = x.copy(); na, nr = min(len(x), int(a * SR)), min(len(x), int(r * SR))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x
def sweep(f0, f1, d, k=1.0):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-k * 5 * t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def saw(f, d, det=0.0): # band-limited enough after the low-pass that follows
    t = T(d); p = (t * f * (1 + det) + rng.random()) % 1; return 2 * p - 1
class Bus:
    def __init__(s): s.b = np.zeros((N + SR * 6, 2))
    def add(s, x, at, g=1.0, pan=0.0):
        i = int(round(at * SR)); o = 0
        if i < 0: o, i = -i, 0
        x = x[o:]; e = min(len(x), len(s.b) - i)
        if e <= 0: return
        if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
        s.b[i:i + e] += x[:e] * g
def ir(d, dark, seed):
    r = np.random.default_rng(seed); t = T(d); x = r.standard_normal((len(t), 2)) * np.exp(-6.2 * t / d)[:, None]
    x = np.stack([filt(x[:, c], 120, dark) for c in (0, 1)], 1); return x / np.sqrt((x ** 2).sum(0))
def reverb(x, d=2.2, dark=5000, seed=1):
    h = ir(d, dark, seed); return np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1)
def curve(pts):
    t = np.arange(N + SR * 6) / SR; return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])[:, None]

# ---------- sound effects ----------
def boom(d=1.4, f0=130, f1=34, dirt=0.35):
    x = sweep(f0, f1, d, 2.4) * env(d, 0.002, 5); n = filt(noise(d), hi=420) * env(d, 0.001, 9)
    return np.tanh(1.7 * (x + dirt * n)) * 0.9
def punch(heavy=1.0):
    d = 0.5; b = sweep(190, 46, d, 3.2) * env(d, 0.001, 9); s = filt(noise(d), 700, 3800) * env(d, 0.0008, 26); c = filt(noise(d), 180, 900) * env(d, 0.001, 16)
    return np.tanh(1.8 * (b * heavy + 0.55 * s + 0.7 * c)) * 0.85
def whoosh(d=0.45, lo=300, hi=3200, peak=0.6):
    t = T(d) / d; x = noise(d); a, b = filt(x, lo, lo * 3), filt(x, hi / 3, hi); m = np.exp(-((t - peak) / 0.2) ** 2); return (a * (1 - t) + b * t) * m * 0.9
def step(heavy=1.0):
    d = 0.16; return (filt(noise(d), 160, 900) * env(d, 0.002, 12) * 0.7 + sweep(130, 70, d) * env(d, 0.002, 12) * 0.7 * heavy + filt(noise(d), 2500, 6000) * env(d, 0.004, 24) * 0.12)
def debris(d=1.0, n=26, seed=0):
    r = np.random.default_rng(seed); o = np.zeros(int(SR * (d + 0.2)))
    for _ in range(n):
        at = d * r.random() ** 1.6; l = 0.03 + 0.05 * r.random(); f = 500 + 2600 * r.random(); k = np.sin(2 * np.pi * f * T(l)) * env(l, 0.0005, 9) + 0.6 * filt(noise(l), 900, 5000) * env(l, 0.0005, 12); i = int(at * SR); o[i:i + len(k)] += k * (0.25 + 0.75 * r.random()) * (1 - 0.6 * at / d)
    return o * 0.5
def crackle(d, dens=60, seed=0):
    r = np.random.default_rng(seed); x = np.zeros(int(SR * d)); idx = r.integers(0, len(x), int(dens * d)); x[idx] = r.uniform(-1, 1, len(idx)) ** 3 * 9
    hum = np.sign(np.sin(2 * np.pi * 100 * T(d))) * filt(noise(d), 1500, 7000) * (0.5 + 0.5 * np.sign(filt(noise(d), hi=18)))
    return fade(filt(x, 1200, 9000) * 1.6 + 0.16 * hum, 0.01, 0.08)
def power_up(d, f0, f1, col=1.0):
    t = T(d); f = f0 * (f1 / f0) ** (t / d) ; p = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(p) + 0.5 * np.sin(2.005 * p) + 0.3 * np.sin(3.01 * p); return fade(x * (t / d) ** 1.5 * (1 + 0.3 * np.sin(2 * np.pi * (8 + 16 * t / d) * t)) * 0.4 * col + 0.25 * filt(noise(d), 1000, 7000) * (t / d) ** 2.5, 0.02, 0.03)
def bell(m, d=1.6, bright=1.0):
    f = midi(m); t = T(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-k * t) for r, a, k in [(1, 1, 2.6), (2.0, .5 * bright, 3.6), (2.76, .35 * bright, 5), (5.4, .16 * bright, 8)]) * np.minimum(1, t / 0.002) * 0.4
def roar(d, lo=60, hi=900, wob=9):
    t = T(d); x = filt(noise(d), lo, hi); s = np.tanh(2.2 * (saw(48, d) + saw(48.7, d) + saw(72, d)) * 0.4); return fade((x * 0.9 + filt(s, hi=700) * 0.5) * (0.75 + 0.25 * np.sin(2 * np.pi * wob * t + 2 * np.sin(5 * t))), 0.05, 0.15)
def glass(d=1.0, seed=2):
    r = np.random.default_rng(seed); o = filt(noise(d), 3000, 12000) * env(d, 0.0005, 16) * 0.6
    for _ in range(22): l = 0.12 + 0.35 * r.random(); k = np.sin(2 * np.pi * r.uniform(1800, 7200) * T(l)) * env(l, 0.0005, 7); i = int(0.35 * r.random() ** 2 * SR); o[i:i + len(k)] += k[:len(o) - i] * 0.16
    return o
def laugh(f0, d=0.75, seed=0):  # synthetic vowel "ha" pulses through formants
    r = np.random.default_rng(seed); o = np.zeros(int(SR * d)); at = 0.0
    while at < d - 0.13:
        l = 0.12; t = T(l); f = f0 * (1.12 - 0.35 * at / d) * (1 + 0.10 * np.exp(-t * 25)); p = np.cumsum(f) / SR; s = 2 * (p % 1) - 1 + 0.35 * noise(l)
        v = sum(g * filt(s, c * 0.86, c * 1.16) for c, g in [(760, 1), (1250, .7), (2650, .28)]) * np.sin(np.pi * np.minimum(1, t / l)) ** 0.7; i = int(at * SR); o[i:i + len(v)] += v; at += 0.135 + 0.02 * r.random()
    return o * 0.8

fx, fxw = Bus(), Bus()   # dry and reverberant sends
def play(x, at, g=1.0, pan=0.0, wet=0.35): fx.add(x, at, g, pan); fxw.add(x, at, g * wet, pan)

# hook
play(roar(1.8, 40, 300, 3), 0.0, 0.35); play(crackle(1.0, 40, 1), 0.1, 0.25); play(boom(1.6), 1.12, 0.9); play(glass(1.0), 1.12, 0.55); play(crackle(0.45, 220, 2), 1.12, 0.5)
play(whoosh(1.25, 250, 5200, 0.93), 1.78, 0.8); play(power_up(1.18, 90, 980), 1.80, 0.32); play(boom(1.0, 100, 40), 2.98, 0.55)
# academy
for i, s in enumerate([3.18, 3.58, 3.97, 4.36, 4.75]): play(step(), s, 0.42, -0.15 + 0.08 * i)
play(bell(81, 1.8), 5.45, 0.30); play(bell(88, 1.6), 5.52, 0.18, 0.3); play(power_up(0.95, 220, 660), 5.52, 0.14)
play(fade(sweep(420, 105, 0.6, 1.0) * 0.6, 0.005, 0.2), 6.50, 0.40); play(punch(0.5), 6.50, 0.25)
for i, (f, p) in enumerate([(215, -0.5), (330, 0.5), (180, -0.2), (290, 0.2)]): play(laugh(f, 0.95, i), 7.56 + 0.06 * i, 0.20, p, 0.5)
play(boom(0.9, 110, 48), 8.33, 0.45); play(crackle(0.65, 70, 5), 8.34, 0.16); play(roar(0.65, 80, 700, 14), 8.34, 0.20)
# first defeat
for i, s in enumerate([10.10, 10.52, 10.94, 11.36, 11.70]): play(step(1.6), s, 0.42, 0.1)
play(power_up(0.95, 70, 420, 1.2), 12.08, 0.42); play(crackle(0.9, 120, 6), 12.15, 0.26); play(whoosh(0.45, 200, 2600, 0.7), 13.02, 1.0); play(roar(0.45, 60, 1200, 20), 13.02, 0.5)
play(punch(1.2), 13.45, 1.0); play(boom(1.8, 120, 30), 13.45, 0.95); play(whoosh(1.25, 90, 700, 0.5), 13.50, 0.75)
play(boom(1.6, 150, 32, 0.6), 14.70, 1.0); play(punch(1.0), 14.70, 0.6); play(debris(1.6, 46, 3), 14.75, 0.55)
for i, s in enumerate([15.5, 16.1, 16.75, 17.4]): play(step(1.2), s, 0.24 - 0.05 * i, 0.5)
# near silence, only a slow heart, then the ability
def heart(): return np.concatenate([sweep(75, 42, 0.16) * env(0.16, 0.01, 5), np.zeros(int(0.10 * SR)), sweep(66, 38, 0.2) * env(0.2, 0.01, 5) * 0.7])
for s, g in [(17.95, 0.5), (18.75, 0.6), (20.1, 0.3), (21.0, 0.4), (21.8, 0.5), (22.45, 0.6)]: play(heart(), s, g, 0, 0.1)
for i, m in enumerate([76, 83, 88]): play(bell(m, 2.4), 19.10 + 0.07 * i, 0.30, [-0.4, 0.4, 0][i], 0.8)
for at in np.concatenate([np.arange(19.95, 20.4, 0.055), np.arange(20.15, 20.75, 0.055), np.arange(20.9, 21.5, 0.06)]): play(fade(np.sin(2 * np.pi * 2300 * T(0.012)), 0.001, 0.008), at, 0.045, 0, 0.2)
play(crackle(1.1, 90, 8), 22.75, 0.06); play(punch(0.7), 22.92, 0.30); play(boom(0.8, 90, 40), 22.92, 0.5)
play(power_up(1.0, 80, 240), 23.38, 0.10); play(boom(1.4, 110, 36), 24.35, 0.62); play(debris(0.9, 18, 5), 24.38, 0.10)
play(whoosh(0.5, 400, 6000, 0.95), 25.0, 0.22); play(bell(88, 1.4, 1.6), 25.50, 0.28); play(boom(0.9, 140, 45), 25.50, 0.6)
# montage
for at, h, p in [(26.62, 1.0, -.1), (29.00, .9, 0), (29.90, .6, 0), (30.30, 1.0, 0), (30.74, .9, .1), (33.00, 1.0, 0), (34.90, 1.3, 0), (37.20, 1.4, .1)]:
    play(whoosh(0.30, 400, 3600, 0.75), at - 0.24, 0.6, p); play(punch(h), at, 0.85 * min(1.1, h), p); play(filt(noise(0.05), 2000, 9000) * env(0.05, 0.0005, 6), at, 0.35, p)
play(punch(0.7), 27.02, 0.5); play(debris(0.6, 14, 6), 27.05, 0.3); play(step(2), 28.0, 0.8); play(whoosh(0.42, 700, 6000, 0.5), 31.44, 0.9)
play(sweep(900, 320, 0.7, 0.6) * env(0.7, 0.1, 3) * 0.3, 31.5, 0.35)
for i, s in enumerate(np.arange(36.03, 36.95, 0.152)): play(step(1.7), s, 0.45, -0.4 + 0.1 * i)
for i, (b, _) in enumerate([[27.40, 2], [28.00, 4], [29.00, 8], [30.30, 16], [31.70, 32], [33.00, 64], [34.90, 128], [37.20, 256]]): play(bell(69 + [0, 3, 5, 7, 10, 12, 15, 19][i], 1.0, 1.4), b, 0.24 + 0.015 * i, 0, 0.5); play(boom(0.7 + 0.12 * i, 120, 44), b, 0.26 + 0.05 * i)
play(crackle(1.0, 160, 9), 34.92, 0.42); play(debris(1.4, 40, 10), 35.0, 0.5); play(boom(2.0, 140, 30, 0.6), 37.20, 0.75); play(debris(1.3, 40, 11), 37.35, 0.5); play(whoosh(0.8, 120, 1600, 0.3), 37.24, 0.6)
# turning point
play(power_up(2.35, 45, 330, 1.3), 39.15, 0.55); play(crackle(2.2, 130, 12), 39.3, 0.28); play(roar(1.9, 45, 800, 11), 39.65, 0.5)
play(whoosh(0.6, 200, 3000, 0.4), 41.42, 0.9); play(boom(1.0, 120, 38), 41.5, 0.7); play(roar(1.45, 40, 1500, 17) * np.linspace(0.3, 1, int(1.45 * SR)), 41.52, 0.9)
play(boom(2.2, 160, 28, 0.6), 43.00, 1.0); play(punch(1.0), 43.0, 0.6); play(bell(64, 2.6, 0.6), 43.0, 0.4); play(roar(2.95, 50, 750, 13), 43.0, 0.30); play(crackle(2.9, 60, 13), 43.0, 0.14); play(debris(1.6, 34, 14), 43.1, 0.35)
play(glass(1.1, 6), 45.92, 0.5); play(boom(1.4, 140, 34), 45.92, 0.8); play(whoosh(0.9, 200, 2400, 0.25), 45.92, 0.6)
play(crackle(1.0, 260, 15), 47.0, 0.42); play(power_up(1.0, 160, 1900, 1.2), 47.0, 0.42)
# portal
play(boom(1.6, 140, 36), 48.02, 0.75); play(bell(69, 2.4, 1.2), 48.02, 0.32); play(crackle(0.95, 220, 16), 48.05, 0.3); play(boom(2.6, 170, 26, 0.8), 48.98, 1.1); play(glass(1.3, 9), 48.98, 0.65); play(debris(1.8, 60, 17), 49.0, 0.5)
for i, at in enumerate([49.42, 49.75, 50.05, 50.3]): play(crackle(0.4, 260, 20 + i), at, 0.42, [-.6, .5, -.2, .2][i]); play(filt(boom(0.8, 200, 40, 1.0), 60), at, 0.42, [-.6, .5, -.2, .2][i], 0.7)
play(whoosh(1.5, 60, 900, 0.55), 49.95, 1.0); play(boom(3.0, 90, 24, 0.5), 50.55, 1.0); play(roar(5.85, 35, 420, 4), 50.55, 0.42)
for i, m in enumerate([76, 81, 88]): play(bell(m, 2.2), 51.85 + 0.06 * i, 0.26, 0, 0.7)
play(boom(2.4, 80, 25, 0.5), 53.60, 0.8); play(power_up(1.35, 60, 180), 55.02, 0.35); play(whoosh(0.9, 100, 2600, 0.97), 55.5, 0.7)

# ---------- score (A minor, original) ----------
mu, muw = Bus(), Bus()
def mus(x, at, g=1.0, pan=0.0, wet=0.4): mu.add(x, at, g, pan); muw.add(x, at, g * wet, pan)
def pad(notes, d, cut=900, a=0.5, r=0.6, vib=0.0):
    L = np.zeros((int(SR * d), 2))
    for n in notes:
        for k, det in enumerate((-0.004, -0.0015, 0.0018, 0.0045)): L[:, k % 2] += saw(midi(n), d, det)
    L = np.stack([filt(L[:, c], hi=cut, order=3) for c in (0, 1)], 1) / (len(notes) * 1.6); e = fade(np.ones(len(L)), a, r); return L * e[:, None]
def choir(notes, d, a=0.35, r=0.7):
    L = np.zeros((int(SR * d), 2)); t = T(d)
    for n in notes:
        for k in range(4):
            f = midi(n) * (1 + (k - 1.5) * 0.0028) * (1 + 0.004 * np.sin(2 * np.pi * (4.6 + 0.3 * k) * t + k)); p = np.cumsum(f) / SR + rng.random(); L[:, k % 2] += 2 * (p % 1) - 1
    v = np.stack([sum(g * filt(L[:, c], lo, hi) for lo, hi, g in [(520, 760, 1.0), (950, 1250, 0.7), (2400, 2900, 0.22)]) + 0.25 * filt(L[:, c], hi=420) for c in (0, 1)], 1) / len(notes); return v * fade(np.ones(len(L)), a, r)[:, None]
def piano(m, d=2.2, v=1.0):
    f = midi(m); t = T(d); return sum((1 / h ** 1.35) * np.sin(2 * np.pi * f * h * np.sqrt(1 + 0.0004 * h * h) * t) * np.exp(-(1.3 + 0.55 * h) * t) for h in range(1, 9)) * np.minimum(1, t / 0.004) * 0.42 * v
def stab(notes, d=0.16, cut=1500): return pad(notes, d, cut, 0.006, 0.07) * np.exp(-T(d) * 9)[:, None] * 1.6
def kick(): return np.tanh(2 * sweep(160, 48, 0.32, 3.5) * env(0.32, 0.001, 6))
def snare(): return np.pad(sweep(240, 170, 0.12) * env(0.12, 0.001, 6) * 0.5, (0, int(SR * 0.24) - int(SR * 0.12))) + filt(noise(0.24), 900, 7000) * env(0.24, 0.001, 8) * 0.6
def hat(): return filt(noise(0.06), 7000, 14000) * env(0.06, 0.0005, 7) * 0.4
def taiko(v=1.0): return np.tanh(1.8 * (sweep(120, 55, 0.7, 2.6) * env(0.7, 0.002, 6) + 0.35 * filt(noise(0.7), 120, 700) * env(0.7, 0.001, 18))) * v
# 0-3 hook
mus(pad([33, 45, 52], 3.0, 420, 0.02, 0.3), 0, 0.9)
for i in range(8): mus(stab([45, 57, 60 if i < 4 else 63]), i * 0.36, 0.45 + 0.05 * i)
for s in (0.0, 0.72, 1.12, 1.80, 2.52): mus(taiko(), s, 0.55)
# 3-10 lonely piano
for at, n in [(3.05, [45, 64]), (3.75, [60]), (4.45, [59]), (5.15, [41, 60]), (5.85, [57]), (6.50, [40, 56, 59]), (7.55, [45, 60]), (8.95, [38, 53]), (9.45, [57])]:
    for m in n: mus(piano(m, 2.4), at, 0.40, (m - 55) / 40, 0.7)
mus(pad([45, 52, 60], 3.6, 520, 0.8, 0.8), 3.0, 0.32); mus(pad([41, 48, 57], 2.2, 520, 0.4, 0.5), 6.4, 0.32); mus(pad([38, 50, 53], 1.6, 480, 0.3, 0.4), 8.9, 0.36)
# 10-14.7 threat
for i in range(23):
    at = 10.0 + i * 0.15
    if at < 13.4: mus(stab([[33, 45], [33, 46], [33, 45], [33, 44]][(i // 4) % 4] , 0.13, 700 + 45 * i), at, 0.34 + 0.012 * i)
for s in (10.0, 10.9, 11.8, 12.4, 12.7, 13.0): mus(taiko(), s, 0.6)
mus(pad([33, 34, 45], 1.4, 700, 1.1, 0.02), 12.05, 0.55); mus(pad([28, 40], 3.6, 260, 0.05, 2.6), 14.7, 0.6)
# 19-26 awakening
mus(pad([57, 64, 71], 3.4, 1200, 1.2, 0.8), 19.1, 0.24); mus(choir([57, 64], 3.0, 1.2, 0.8), 19.6, 0.22)
for at, m in [(21.95, 45), (22.45, 52), (22.95, 57), (23.45, 60), (23.95, 64), (24.35, 69), (24.70, 71), (25.05, 72), (25.30, 76)]: mus(piano(m, 2.0), at, 0.34, 0, 0.7)
mus(pad([41, 48, 57, 60], 2.45, 900, 0.8, 0.3), 21.95, 0.40); mus(pad([43, 50, 59, 62], 1.7, 1700, 0.3, 0.12), 24.35, 0.50); mus(choir([55, 62, 67], 1.65, 0.5, 0.12), 24.4, 0.42)
# 26-39 montage: 150 BPM, 0.4 s per beat, chords Am F C G
B = 0.4; CH = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]; t0 = 26.2
for b in range(32):
    at = t0 + b * B; c = CH[(b // 4) % 4]; lv = b / 31
    if at >= 38.9: break
    if b % 4 == 0: mus(pad(c, 4 * B + 0.1, 900 + 1500 * lv, 0.03, 0.12), at, 0.34 + 0.16 * lv); (b >= 16) and mus(choir([n + 12 for n in c[1:]], 4 * B + 0.15, 0.08, 0.2), at, 0.30 + 0.18 * lv)
    mus(kick(), at, 0.60 if b % 2 == 0 or b > 15 else 0.0, 0, 0.05); (b % 2 == 1) and mus(snare(), at, 0.42 + 0.12 * lv, 0, 0.25)
    for h in range(2 if b < 12 else 4): mus(hat(), at + h * B / (2 if b < 12 else 4), 0.22, 0.3, 0.1)
    for h in range(4): mus(stab([c[0] - (12 if c[0] > 44 else 0), c[1 + h % 3] + 12], 0.10, 1100 + 1800 * lv), at + h * B / 4, 0.24 + 0.10 * lv, -0.3 + 0.2 * h)
mel = [(29.4, 76, .8), (30.2, 72, .4), (30.6, 74, .8), (31.4, 71, .4), (31.8, 72, .8), (32.6, 69, .8), (33.4, 76, .8), (34.2, 77, .4), (34.6, 79, .8), (35.4, 76, .4), (35.8, 81, .8), (36.6, 79, .4), (37.2, 84, 1.4)]
for at, m, d in mel: x = pad([m, m - 12], d + 0.25, 2600, 0.03, 0.2); mus(x, at, 0.30, 0, 0.7)
# 39-48 tension, impact, stand-off
mus(pad([33, 40, 45, 46], 2.4, 800, 1.6, 0.05), 39.05, 0.70); mus(choir([57, 58, 64], 2.4, 1.6, 0.05), 39.1, 0.45)
for i in range(10): mus(taiko(), 39.4 + sum(0.34 * 0.9 ** k for k in range(i)), 0.35 + 0.04 * i)
mus(pad([33, 45, 52, 57], 3.0, 700, 0.05, 1.0), 43.0, 0.55); mus(choir([57, 64, 69], 3.0, 0.9, 0.6), 43.1, 0.36)
mus(pad([38, 50, 57], 2.1, 600, 0.3, 0.1), 45.9, 0.45)
for i in range(8): mus(stab([45, 57, 58], 0.1, 1200 + 200 * i), 47.0 + i * 0.125, 0.25 + 0.05 * i)
# 48-56.4 the sky opens
for at, d, c in [(48.02, 1.0, [45, 57, 64, 69]), (48.98, 1.6, [41, 53, 60, 69]), (50.55, 1.45, [38, 50, 57, 65]), (51.95, 1.5, [40, 52, 56, 64, 71])]:
    mus(pad(c, d + 0.2, 1900, 0.03, 0.25), at, 0.60); mus(choir([n + 12 for n in c[1:]], d + 0.25, 0.08, 0.3), at, 0.75); mus(taiko(), at, 0.9); mus(taiko(), at + d * 0.75, 0.5)
mus(pad([33, 34, 45], 3.0, 380, 0.3, 0.02), 53.4, 0.70); mus(choir([45, 46, 52], 3.0, 1.2, 0.02), 53.4, 0.42)
for s in (54.95, 55.35, 55.70, 55.98, 56.20): mus(taiko(), s, 0.6)

# ---------- voices ----------
def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def comp(x, thr=0.16, ratio=3.0):
    e = np.sqrt(np.maximum(filt(x ** 2, hi=12, order=1), 1e-10)); return x * np.where(e > thr, (e / thr) ** (1 / ratio - 1), 1)
nar = decode(ROOT / 'assets/audio/narration_raw.mp3'); nar = filt(nar, lo=75); nar = nar + 0.22 * filt(nar, 2800, 6500); nar = comp(nar / np.abs(nar).max()); nar /= np.sqrt(np.mean(nar[np.abs(nar) > 0.02] ** 2)) / 0.17
def level(x, target=0.17):  # the takes differ by up to 15 dB: ride the gain slowly, then match every line to the same level
    e = np.sqrt(np.maximum(sosfiltfilt(butter(1, 1.6, fs=SR, output='sos'), x ** 2), 1e-9)); p = np.percentile(e, 80); x = comp(x * np.clip(p / np.maximum(e, p * 0.12), 0.5, 4) ** 0.7 / p * 0.17)
    return x * target / np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
vo = Bus()
for s in TL['narration']:
    a, b = s['src']; vo.add(fade(level(nar[int(a * SR):int(b * SR)]), 0.012, 0.04), s['at'], 1.0)
god = decode(ROOT / 'assets/audio/god_raw.mp3'); god /= np.abs(god).max(); g0 = comp(god)
def lower(x, semis):  # pitch shift without changing the timing
    r = 2 ** (semis / 12); return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR * r)},aresample={SR},atempo={1 / r:.6f}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=x.astype(np.float32).tobytes(), check=True, capture_output=True).stdout, np.float32).astype(float)
gl, gs = lower(g0, -3), filt(lower(g0, -12), hi=900); n = min(len(gl), len(gs)); gv = gl[:n] + 0.55 * gs[:n]; gv *= 0.17 / np.sqrt(np.mean(gv[np.abs(gv) > 0.02] ** 2)); gb = Bus(); gb.add(fade(gv, 0.02, 0.05), TL['god']['at'], 1.05)
voice = vo.b + 0.05 * reverb(vo.b, 0.7, 6000, 4) + gb.b + 0.42 * reverb(gb.b, 3.0, 3200, 5)

# ---------- mix ----------
fxb = fx.b + 0.55 * reverb(fxw.b, 2.0, 5200, 2); mub = mu.b + 0.60 * reverb(muw.b, 2.8, 4200, 3)
e = np.abs(vo.b + gb.b).max(1); k = np.exp(-np.arange(int(0.35 * SR)) / (0.09 * SR)); e = np.minimum(1, fftconvolve(e, k / k.sum())[:len(e)] / 0.05); e = sosfiltfilt(butter(1, 6, fs=SR, output='sos'), e)[:, None]; e = np.clip(e, 0, 1)
mub *= (1 - 0.66 * e) * 0.40; fxb *= (1 - 0.52 * e) * 0.52
# the world goes quiet after the first defeat: everything is muffled, then almost silent
mute = curve([(0, 1), (16.6, 1), (18.0, 0.25), (18.3, 0.0), (19.05, 0.0), (19.1, 1), (60, 1)]); mub *= mute; fxb *= curve([(0, 1), (17.2, 1), (18.0, 0.8), (60, 1)])
bed = mub + fxb; i0, i1 = int(16.0 * SR), int(19.0 * SR); low = np.stack([filt(bed[:, c], hi=300) for c in (0, 1)], 1); w = curve([(0, 0), (16.0, 0), (17.8, 1), (19.0, 1), (19.08, 0), (60, 0)]); bed = bed * (1 - w) + low * w * 1.3
cut = curve([(0, 1), (BLACK - 0.004, 1), (BLACK + 0.012, 0), (60, 0)]); mix = (bed + voice * 1.12) * cut
end = Bus(); end.add(boom(1.55, 90, 26, 0.3), 56.52, 0.42); mix += end.b + 0.35 * reverb(end.b, 1.6, 900, 8) # one low hit under the final question
mix = mix[:N]; mix[-int(0.12 * SR):] *= np.linspace(1, 0, int(0.12 * SR))[:, None]
mix = np.stack([filt(mix[:, c], lo=28) for c in (0, 1)], 1)

def write(x, p): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', str(p)], input=x.astype(np.float32).tobytes(), check=True)
def lufs(x):  # integrated loudness, ITU-R BS.1770 gating via ffmpeg
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float(r.rsplit('I:', 1)[1].split('LUFS')[0])
def limit(x, c=0.84):  # look-ahead peak limiter
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    p = maximum_filter1d(np.abs(x).max(1), int(0.012 * SR)); g = np.minimum(1, c / np.maximum(p, 1e-9)); g = uniform_filter1d(-maximum_filter1d(-g, int(0.012 * SR)), int(0.010 * SR)); return np.clip(x * g[:, None], -c, c)
for _ in range(3): mix = limit(mix * 10 ** ((-14.0 - lufs(mix)) / 20))
out = ROOT / 'assets/audio/final_mix.wav'; write(mix, out)
vr = np.sqrt(np.mean((voice[:N][e[:N, 0] > 0.6]) ** 2)); br = np.sqrt(np.mean((bed[:N][e[:N, 0] > 0.6]) ** 2))
print(f'{out.name}: {len(mix) / SR:.2f} s, {lufs(mix):.1f} LUFS, peak {20 * np.log10(np.abs(mix).max()):.1f} dBFS, voice over bed {20 * np.log10(vr / br):.1f} dB')
