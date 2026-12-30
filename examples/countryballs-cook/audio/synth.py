"""Synthesis toolkit: buses, sound effects and instruments made from oscillators and noise.
The base set comes from the Infinite Power episodes; the kitchen effects and folk instruments are new."""
import subprocess
from functools import lru_cache
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, lfilter

SR, DUR = 48000, 240.0
N = int(SR * DUR)
rng = np.random.default_rng(21)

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
    def __init__(s): s.b = np.zeros((N + SR * 2, 2))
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
    t = np.arange(N + SR * 2) / SR; return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])[:, None]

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

def decode(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def comp(x, thr=0.16, ratio=3.0):
    e = np.sqrt(np.maximum(filt(x ** 2, hi=12, order=1), 1e-10)); return x * np.where(e > thr, (e / thr) ** (1 / ratio - 1), 1)
def level(x, target=0.17):  # the takes differ by up to 15 dB: ride the gain slowly, then match every line to the same level
    e = np.sqrt(np.maximum(sosfiltfilt(butter(1, 1.6, fs=SR, output='sos'), x ** 2), 1e-9)); p = np.percentile(e, 80); x = comp(x * np.clip(p / np.maximum(e, p * 0.12), 0.5, 4) ** 0.7 / p * 0.17)
    return x * target / np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
def lower(x, semis):  # pitch shift without changing the timing
    r = 2 ** (semis / 12); return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={int(SR * r)},aresample={SR},atempo={1 / r:.6f}', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], input=x.astype(np.float32).tobytes(), check=True, capture_output=True).stdout, np.float32).astype(float)

def write(x, p): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', str(p)], input=x.astype(np.float32).tobytes(), check=True)
def lufs(x):  # integrated loudness, ITU-R BS.1770 gating via ffmpeg
    r = subprocess.run(['ffmpeg', '-hide_banner', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode(); return float(r.rsplit('I:', 1)[1].split('LUFS')[0])
def limit(x, c=0.84):  # look-ahead peak limiter
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    p = maximum_filter1d(np.abs(x).max(1), int(0.012 * SR)); g = np.minimum(1, c / np.maximum(p, 1e-9)); g = uniform_filter1d(-maximum_filter1d(-g, int(0.012 * SR)), int(0.010 * SR)); return np.clip(x * g[:, None], -c, c)

# ---------- kitchen and cartoon effects ----------
def tone(f, d, a=0.003, k=6.0): return np.sin(2 * np.pi * f * T(d)) * env(d, a, k)
def glide(f0, f1, d, wob=0.0, rate=0.0):  # slide whistle
    t = T(d); f = f0 * (f1 / f0) ** (t / d) * (1 + wob * np.sin(2 * np.pi * rate * t)); p = 2 * np.pi * np.cumsum(f) / SR
    return fade((np.sin(p) + 0.18 * np.sin(2 * p)) * 0.5 + 0.03 * filt(noise(d), 1500, 6000), 0.02, 0.05)
def pop(f=520): return sweep(f, f * 2.4, 0.07, 0.6) * env(0.07, 0.002, 4) * 0.8
def boing(f=170, d=0.7): t = T(d); p = 2 * np.pi * np.cumsum(f * (1 + 0.45 * np.exp(-5 * t) * np.sin(2 * np.pi * 13 * t))) / SR; return (np.sin(p) + 0.4 * np.sin(3 * p) + 0.2 * np.sin(5 * p)) * env(d, 0.003, 4.5) * 0.6
def tick(hi=True): return (tone(2300 if hi else 1700, 0.05, 0.0005, 9) + filt(noise(0.05), 2500, 9000) * env(0.05, 0.0003, 14)) * 0.6
def ding(m=88, d=2.2): return bell(m, d, 1.7) + 0.5 * bell(m + 12, d, 0.8)
def block(f=900): return (tone(f, 0.12, 0.0008, 10) + 0.5 * tone(f * 1.51, 0.12, 0.0008, 14)) * 0.8
def sparkle():
    o = np.zeros(int(SR * 1.1))
    for i, m in enumerate([88, 93, 95, 100, 105]): x = bell(m, 0.8, 1.6) * 0.5; a = int(i * 0.045 * SR); o[a:a + len(x)] += x
    return o
def splat(): return np.tanh(2 * (filt(noise(0.55), 200, 1500) * env(0.55, 0.002, 9) + np.pad(filt(noise(0.35), 500, 3500) * env(0.35, 0.01, 7) * 0.6, (int(0.55 * SR) - int(0.35 * SR), 0)) * 0.5 + sweep(170, 60, 0.55) * env(0.55, 0.002, 8)))
def shing(d=0.7, f=2600): t = T(d); return (sum(a * np.sin(2 * np.pi * f * r * t + 3 * t * t) * np.exp(-k * t) for r, a, k in [(1, .5, 5), (1.47, .4, 6), (2.09, .3, 7), (2.9, .2, 9)]) + filt(noise(d), 4000, 12000) * env(d, 0.02, 7)) * np.minimum(1, t / 0.01) * 0.4
def scrape(d=0.42): t = T(d); return filt(noise(d), 3200, 9500) * np.sin(np.pi * t / d) ** 0.7 * 0.55 + np.sin(2 * np.pi * (2500 + 900 * t / d) * t) * np.sin(np.pi * t / d) * 0.10
def crunch(seed=0): r = np.random.default_rng(seed); x = np.zeros(int(SR * 0.2)); idx = r.integers(0, int(SR * 0.13), 60); x[idx] = r.uniform(-1, 1, 60); return fade(filt(x, 700, 6500) * 5 + filt(noise(0.2), 300, 1500) * env(0.2, 0.004, 9) * 0.6, 0.001, 0.05)
def gulp(): return np.concatenate([sweep(210, 420, 0.09, 0.5) * env(0.09, 0.01, 2), np.zeros(int(0.03 * SR)), sweep(430, 150, 0.16, 0.8) * env(0.16, 0.005, 4)]) * 0.8
def scratch():  # needle dragged across a record
    d = 0.62; t = T(d); f = 500 + 1900 * np.abs(np.sin(2 * np.pi * 2.6 * t ** 0.8)); p = np.cumsum(f) / SR
    return fade(np.tanh(2 * (0.5 * np.sign(np.sin(2 * np.pi * p)) * 0.4 + filt(noise(d), 900, 5500) * (0.4 + np.abs(np.sin(2 * np.pi * 2.6 * t ** 0.8))))), 0.004, 0.08) * 0.6
def rewind(d=1.2): t = T(d); f = 900 + 1500 * (t / d) + 500 * np.sign(np.sin(2 * np.pi * 21 * t)); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 34 * t)) * 0.3 + filt(noise(d), 1200, 7000) * 0.16 * (1 + np.sin(2 * np.pi * 21 * t)), 0.02, 0.04)
def steam(d=1.0, lo=2500): return fade(filt(noise(d), lo, 11000), 0.05, 0.3) * 0.5
def kettle(d=2.0): t = T(d); f = 1100 + 1500 * np.minimum(1, t / (d * 0.7)) ** 0.7; f = f * (1 + 0.012 * np.sin(2 * np.pi * 7 * t)); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.32 + filt(noise(d), 2000, 8000) * 0.22, 0.25, 0.04) * np.linspace(0.3, 1, len(t))
def siren(d=2.4): t = T(d); f = 620 + 330 * np.sin(2 * np.pi * 0.85 * t - 1.2); p = 2 * np.pi * np.cumsum(f) / SR; return fade(np.tanh(1.5 * np.sin(p) + 0.5 * np.sin(3 * p)) * 0.35, 0.15, 0.3)
def rocket(d=2.2): t = T(d); return fade(np.tanh(2 * filt(noise(d), 40, 700)) * 0.9 + filt(noise(d), 700, 5000) * 0.35 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)), 0.02, d * 0.7)
def clunk(): return np.tanh(2 * (tone(140, 0.3, 0.001, 9) + 0.5 * tone(420, 0.3, 0.001, 14) + filt(noise(0.3), 800, 5000) * env(0.3, 0.0005, 24))) * 0.7
def achoo(): return np.concatenate([filt(noise(0.5), 700, 3800) * np.linspace(0, 1, int(0.5 * SR)) ** 2 * 0.45, np.zeros(int(0.12 * SR)), np.tanh(3 * (filt(noise(0.6), 900, 7000) * env(0.6, 0.004, 6) + 0.6 * laugh(250, 0.6, 5)[:int(0.6 * SR)] * env(0.6, 0.004, 6))) * 0.8])
def crowd(d, f=(160, 420), n=26, seed=0, rise=0.0):  # many short vowels, each voice its own pitch and rhythm
    r = np.random.default_rng(seed); o = np.zeros((int(SR * d), 2)); vow = [(760, 1200, 2600), (560, 900, 2500), (640, 1050, 2400)]
    for k in range(n):
        f0, t = r.uniform(*f), T(d); g = f0 * (1 + 0.05 * np.sin(2 * np.pi * r.uniform(.4, 1.3) * t + 9 * r.random()) + rise * t / d); s = 2 * ((np.cumsum(g) / SR + r.random()) % 1) - 1
        s = s * (0.55 + 0.45 * np.sin(2 * np.pi * r.uniform(.7, 2.2) * t + 9 * r.random())); v = vow[k % 3]; s = sum(a * filt(s, c * 0.85, c * 1.18) for c, a in zip(v, (1, .6, .2))); q = r.random(); o[:, 0] += s * q; o[:, 1] += s * (1 - q)
    return (o / n ** 0.5 + 0.12 * np.stack([filt(noise(d), 700, 3500) for _ in (0, 1)], 1)) * fade(np.ones(len(o)), min(0.25, d / 4), min(0.9, d / 2))[:, None]
def claps(d, dens=55, seed=0):
    r = np.random.default_rng(seed); x = np.zeros((int(SR * d), 2)); i = r.integers(0, len(x), int(dens * d)); x[i, 0] = r.uniform(.2, 1, len(i)); x[i, 1] = x[i, 0] * r.uniform(.3, 1, len(i)); h = filt(noise(0.03), 900, 4500) * env(0.03, 0.0005, 7)
    return np.stack([fftconvolve(x[:, c], h)[:len(x)] for c in (0, 1)], 1) * fade(np.ones(len(x)), 0.15, min(0.9, d / 2))[:, None] * 0.6

# ---------- instruments: name(midi, seconds) ----------
@lru_cache(None)
def pluck(m, d=0.6, bright=0.5, decay=0.996):  # Karplus-Strong string, tuned with a fractional delay
    f = midi(m); P = SR / f - 0.5; n = int(P); fr = P - n; L = int(SR * d); x = np.zeros(L); b = np.random.default_rng(int(m * 7)).uniform(-1, 1, n); x[:n] = filt(b, hi=2000 + 9000 * bright)[:L] - np.mean(b)
    a = np.zeros(n + 3); a[0] = 1; g = decay; a[n] -= g * 0.5 * (1 - fr); a[n + 1] -= g * 0.5; a[n + 2] -= g * 0.5 * fr
    y = lfilter([1], a, x); return fade(y / (np.abs(y).max() + 1e-9), 0.001, min(0.08, d / 3)) * 0.6
def pizz(m, d=0.3): return pluck(m, min(d, 0.35), 0.15, 0.975)
def mandolin(m, d=0.3):
    r = 0.075; o = np.zeros(int(SR * d) + 10); i = 0.0
    while i < d - 0.05: x = pluck(m, 0.16, 0.9, 0.99) * (0.75 + 0.25 * (int(i / r) % 2)); a = int(i * SR); e = min(len(x), len(o) - a); o[a:a + e] += x[:e]; i += r
    return fade(o, 0.002, 0.04) * 0.8
def sitar(m, d=0.8): x = pluck(m, d, 1.0, 0.998); t = T(d)[:len(x)]; return np.tanh(3 * x * (1 + 0.3 * np.sin(2 * np.pi * 5.5 * t))) * 0.45 + 0.2 * pluck(m + 12, d, 1.0, 0.998)
def dutar(m, d=0.5): return pluck(m, d, 0.45, 0.993) + 0.5 * pluck(m + 7, d, 0.35, 0.99)
def koto(m, d=1.4): return pluck(m, d, 0.8, 0.9965)
def marimba(m, d=0.5): f = midi(m); t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-9 * t) + 0.35 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-24 * t)) * np.minimum(1, t / 0.001) * 0.7
def _harm(m, d, amps, vib=0.004, rate=5.6, delay=0.12, scoop=0.0):
    t = T(d); f = midi(m) * (1 + vib * np.clip((t - delay) / 0.2, 0, 1) * np.sin(2 * np.pi * rate * t)) * (1 - scoop * np.exp(-t * 28)); p = 2 * np.pi * np.cumsum(f) / SR
    return sum(a * np.sin((h + 1) * p) for h, a in enumerate(amps) if a and midi(m) * (h + 1) < 15000)
def trumpet(m, d=0.4): return fade(_harm(m, d, [.6, .8, 1, .8, .6, .42, .3, .2, .13, .08], 0.005, 5.8, 0.14, 0.02), 0.018, 0.06) * 0.17
def tuba(m, d=0.35): return fade(_harm(m, d, [1, .75, .45, .25, .13, .06], 0.0, scoop=0.03) * env(d, 0.012, 1.8), 0.012, 0.05) * 0.42
def accordion(m, d=0.4): return fade(sum(_harm(m + k, d, [1, .55, .7, .35, .4, .22, .25, .12, .1], 0.0) for k in (-0.09, 0.0, 0.1)), 0.03, 0.05) * 0.10
def violin(m, d=1.0): x = _harm(m, d, [1, .75, .6, .5, .36, .3, .22, .16, .12, .1], 0.009, 5.4, 0.15, 0.025); return fade(x + 0.05 * filt(noise(d), 2000, 7000), 0.07, 0.10) * 0.17
def flute(m, d=0.6): return fade(_harm(m, d, [1, .28, .1, .04], 0.008, 5.0, 0.2, 0.03) + 0.10 * filt(noise(d), 1500, 5000), 0.05, 0.08) * 0.35
def whistle(m, d=0.6): return fade(_harm(m, d, [1, .06], 0.012, 6.0, 0.1, 0.05), 0.04, 0.08) * 0.35
def guitar(ch, d=0.35, up=False):
    o = np.zeros(int(SR * (d + 0.08)))
    for i, m in enumerate(ch[::-1] if up else ch): x = pluck(m, d, 0.6, 0.992); a = int(i * 0.011 * SR); o[a:a + len(x)] += x[:len(o) - a]
    return o / len(ch) ** 0.6 * 0.9
def bass(m, d=0.3): return fade(np.tanh(1.6 * _harm(m, d, [1, .5, .25, .12], 0.0)) * env(d, 0.004, 1.6), 0.004, 0.04) * 0.5
def synth(m, d=0.2): return fade(filt(saw(midi(m), d, 0.004) + saw(midi(m), d, -0.004), hi=5200), 0.004, 0.05) * 0.24
def doira(k):  # frame drum: 'd' low dum, 'k' rim, 'j' rim with jingles
    if k == 'd': return np.tanh(1.7 * (sweep(150, 82, 0.4, 2.4) * env(0.4, 0.002, 6) + 0.3 * filt(noise(0.4), 200, 1200) * env(0.4, 0.001, 20)))
    x = filt(noise(0.14), 1200, 6500) * env(0.14, 0.0006, 13) * 0.7 + tone(480, 0.14, 0.001, 14) * 0.4
    return x + (filt(noise(0.14), 6500, 14000) * env(0.14, 0.002, 6) * 0.35 if k == 'j' else 0)
def tabla(k): return (sweep(95, 150, 0.32, 0.8) * env(0.32, 0.003, 4) if k == 'g' else tone(410, 0.2, 0.001, 8) + 0.4 * tone(820, 0.2, 0.001, 11) + 0.3 * filt(noise(0.2), 1500, 6000) * env(0.2, 0.0005, 25)) * 0.8
def clap(): x = np.zeros(int(0.2 * SR)); [x.__setitem__(slice(int(a * SR), int(a * SR) + int(0.1 * SR)), x[int(a * SR):int(a * SR) + int(0.1 * SR)] + filt(noise(0.1), 900, 5000) * env(0.1, 0.0005, 10)) for a in (0, 0.011, 0.024)]; return x * 0.7
