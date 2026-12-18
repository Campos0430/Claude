# «Sed» — score: kalimba arpeggios over a soft pad and sub in D dorian, 96 bpm (Dm9–Cmaj7–F–G), kick and brushes; data scenes
# (brain, PIEZO2) switch to FM bells. Foley synced to the picture: drop plop + splash, swallow gulp at the pharynx, nerve zap,
# heartbeat and blood flow, seeping bubbles, stopwatch click + ticks, mouse licking the spout, neuron spikes that stop when it
# swallows, salt grains, drain gurgle, PIEZO2 pressure thud + ion fizz, four sips, sodium dilution, plops on the question.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 53.4; N = int(SR * DUR); rng = np.random.default_rng(78)
def T(d): return np.arange(int(d * SR)) / SR
def lp(x, fc): b, a = signal.butter(2, fc / (SR / 2)); return signal.lfilter(b, a, x, axis=0)
def hp(x, fc): b, a = signal.butter(2, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x, axis=0)
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), min(hi, SR / 2 - 100) / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def mk(): return np.zeros((N, 2))
def add(buf, x, t0, g=1.0, pan=0.0):
    i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + n, 0] += x[:n] * g * l; buf[i:i + n, 1] += x[:n] * g * r
def note(m): return 440 * 2 ** ((m - 69) / 12)
def env(t, d, a=0.01, r=0.3): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
def noise(d): return rng.standard_normal(int(d * SR))
def verb(x, n=7, d0=0.029, fb=0.5, lpf=5000):
    out = np.concatenate([x, np.zeros(int(SR * 1.6))]); y = x.copy()
    for k in range(1, n + 1):
        y = lp(y, lpf) * fb; i = int(d0 * SR * k * (1 + 0.29 * (k % 3))); out[i:i + len(y)] += y * (0.7 if k % 2 else -0.7)
    return out
# ---------------- instruments: kalimba, soft pad, sub, brushes (D dorian, 96 bpm)
def kalimba(f, d=1.2): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 25) + 0.1 * np.sin(2 * np.pi * f * 8.9 * t) * np.exp(-t * 45)) * np.minimum(1, t / 0.002)
def pad(f, d): t = T(d); x = sum(np.sin(2 * np.pi * f * k * t + k) / k for k in (1, 2, 3)) * (1 + 0.15 * np.sin(2 * np.pi * 0.3 * t)); return lp(x, 2000) * env(t, d, 0.6, 0.7)
def sub(f, d): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, d, 0.05, 0.3)
def brush(d=0.1): t = T(d); return bp(noise(d), 3000, 10000) * np.exp(-t * 35)
def kick(): t = T(0.35); return np.sin(2 * np.pi * np.cumsum(50 + 80 * np.exp(-t * 28)) / SR) * np.exp(-t * 10)
def fmbell(f, d=2.0): t = T(d); m = np.sin(2 * np.pi * f * 3.5 * t) * 1.6 * np.exp(-t * 3); return np.sin(2 * np.pi * f * t + m) * np.exp(-t * 2.2) * np.minimum(1, t / 0.003)
BPM = 96; Q = 60 / BPM; E8 = Q / 2; BAR = 4 * Q
CH = [[38, 50, 53, 57, 60], [36, 48, 52, 55, 59], [41, 53, 57, 60, 64], [43, 55, 59, 62, 65]]   # Dm9, Cmaj7, F, G
ARP = [1, 3, 2, 4, 3, 1, 4, 2]
mus = mk(); t = 0.0; j = 0
DATA = [(18.72, 24.7), (30.0, 35.48)]
while t < DUR:
    bi = int(t / BAR); c = CH[bi % 4]; pos = j % 8; data = any(a <= t < b for a, b in DATA)
    if pos == 0: add(mus, pad(note(c[1]), BAR + 0.6), t, 0.05, -0.3); add(mus, pad(note(c[2]), BAR + 0.6), t, 0.04, 0.3); add(mus, sub(note(c[0] - 12) * 2, BAR), t, 0.12)
    if not data:
        add(mus, kalimba(note(c[ARP[pos]] + 12)), t, 0.16 if pos % 2 == 0 else 0.10, -0.4 + 0.8 * (pos % 3) / 2)
        if pos in (0, 4): add(mus, kick(), t, 0.2)
        if pos in (2, 6): add(mus, brush(0.14), t, 0.09, 0.2)
        add(mus, brush(0.04), t, 0.025, -0.2)
    else:
        if pos in (0, 3, 6): add(mus, fmbell(note(c[ARP[pos]] + 24)), t, 0.05, -0.4 + 0.2 * pos / 3)
    t += E8; j += 1
for (a, b) in [(3.3, 3.46), (12.66, 12.82), (23.7, 23.9)]:
    i0, i1 = int(a * SR), int(b * SR); mus[i0:i1] *= np.linspace(1, 0.25, i1 - i0)[:, None]
mus = np.stack([verb(mus[:, 0])[:N], verb(mus[:, 1])[:N]], 1) * 0.6

# ---------------- stings
st = mk()
def boom(d=1.4): t = T(d); f = 48 * (1 + 0.8 * np.exp(-t * 10)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.8) + 0.35 * lp(noise(d), 280) * np.exp(-t * 7)
def whoosh(d, lo=300, hi=3500):
    n = 8; L = int(d * SR) // n; x = rng.standard_normal(L * n)
    y = np.concatenate([bp(x[k * L:(k + 1) * L], lo + (hi - lo) * k / n, lo + (hi - lo) * k / n + 700) for k in range(n)])
    return y * np.sin(np.pi * np.arange(L * n) / (L * n))
add(st, boom(), 0, 0.8); add(st, boom(1.0), 12.82, 0.35); add(st, boom(1.0), 24.7, 0.3); add(st, boom(1.2), 40.54, 0.45); add(st, boom(1.0), 47.28, 0.3)
for tc in [3.46, 6.92, 12.82, 15.44, 18.72, 24.7, 30.0, 35.48, 40.54, 44.54, 47.28]: add(st, whoosh(0.35, 500, 4000), tc - 0.2, 0.2, rng.uniform(-.3, .3))

# ---------------- foley
fl = mk()
def plop(f0=500, g=1.0): t = T(0.35); f = f0 * (1 + 2.2 * (1 - np.exp(-t * 30))); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) + 0.3 * bp(noise(0.35), 1500, 7000) * np.exp(-t * 25)) * g
def splash(d=0.7): t = T(d); return bp(noise(d), 1200, 9000) * np.exp(-t * 7) * (1 + 0.5 * (rng.random(len(t)) < 0.02))
def gulp(): t = T(0.32); f = 180 + 120 * np.sin(np.pi * t / 0.32); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.32) ** 2 + 0.25 * lp(noise(0.32), 600) * np.sin(np.pi * t / 0.32)) 
def zap(d=1.0, f0=300, f1=2400): t = T(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
def heart(): t = T(0.5); return lp(np.sin(2 * np.pi * 48 * t) * np.exp(-t * 12) + 0.6 * np.concatenate([np.zeros(int(0.18 * SR)), np.sin(2 * np.pi * 42 * T(0.32)) * np.exp(-T(0.32) * 14)]), 200)
def flow(d): t = T(d); return lp(noise(d), 500) * env(t, d, 0.3, 0.3) * (0.7 + 0.3 * np.sin(2 * np.pi * 1.2 * t))
def bubbles(d, rate=10, lo=500, hi=1800):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * rate)):
        t0 = rng.uniform(0, max(0.01, d - 0.06)); f = rng.uniform(lo, hi); tt = T(0.05); b = np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * tt / 0.05)) / SR) * np.exp(-tt * 70); i = int(t0 * SR); x[i:i + len(b)] += b
    return x
def tick(): t = T(0.03); return (np.sin(2 * np.pi * 3200 * t) + 0.4 * bp(noise(0.03), 2000, 7000)) * np.exp(-t * 200)
def click(f=2500): t = T(0.03); return bp(noise(0.03), f * 0.7, f * 1.3) * np.exp(-t * 200)
def lick(): t = T(0.04); return bp(noise(0.04), 1800, 6000) * np.exp(-t * 120)
def spike(): t = T(0.008); return bp(noise(0.008), 800, 6000) * np.exp(-t * 600)
def ping(f=1800, d=0.6): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 8)
def blip_ok(): return ping(1320, 0.5) * 0.6 + np.concatenate([np.zeros(int(0.08 * SR)), ping(1980, 0.42)]) * 0.5
def sprinkle(d): x = np.zeros(int(d * SR))
def grains(d, rate=120):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * rate)): i = int(rng.uniform(0, d - 0.01) * SR); g = bp(noise(0.006), 3000, 11000) * np.exp(-T(0.006) * 500); x[i:i + len(g)] += g * rng.uniform(0.3, 1)
    return x
def gurgle(d=0.6): t = T(d); return bubbles(d, 40, 200, 700) + 0.5 * lp(noise(d), 400) * np.sin(np.pi * t / d)
def thud(): t = T(0.4); return np.sin(2 * np.pi * np.cumsum(90 * (1 + np.exp(-t * 20))) / SR) * np.exp(-t * 10) + 0.4 * lp(noise(0.4), 300) * np.exp(-t * 14)
def rise(d, f0=400, f1=900): t = T(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, d, 0.05, 0.15) * 0.5
def room(d): t = T(d); return lp(noise(d), 300) * env(t, d, 0.05, 0.2)
# glass scenes: kitchen room tone
for a, b in [(0, 3.46), (24.7, 30.0), (35.48, 40.54), (44.54, DUR)]: add(fl, room(b - a), a, 0.04)
add(fl, plop(520), 0.25, 0.5); add(fl, splash(), 0.27, 0.15)
# throat
add(fl, flow(3.4), 3.46, 0.06); add(fl, gulp(), 4.7, 0.55); add(fl, lp(noise(0.5), 250) * np.sin(np.pi * T(0.5) / 0.5), 4.7, 0.3); add(fl, zap(1.0), 5.7, 0.12); add(fl, fmbell(note(81), 1.4), 6.6, 0.12)
# vessel: heartbeat + flow + seeping bubbles + bar tones
for k in range(int((12.82 - 6.92) / 0.85) + 1): add(fl, heart(), 6.92 + k * 0.85, 0.35)
add(fl, flow(5.9), 6.92, 0.12); add(fl, bubbles(5, 6, 900, 2400), 7.6, 0.05, 0.3); add(fl, rise(1.8, 500, 800), 7.6, 0.08); add(fl, rise(2.0, 300, 900), 10.2, 0.08)
# stopwatch
add(fl, click(1800), 13.0, 0.5); add(fl, thud() * 0.3, 13.0, 0.3)
for k in range(9): add(fl, tick(), 13.0 + (k + 1) * 0.25, 0.25)
# cage: licking at the spout
add(fl, room(3.3), 15.44, 0.05)
for k in range(int((18.6 - 15.6) * 7)): add(fl, lick(), 15.6 + k / 7 + rng.uniform(-.01, .01), 0.25, 0.2)
add(fl, plop(900, 0.4), 16.8, 0.2, 0.3)
# brain: spikes (thirst neurons firing), then silence and a soft chord
tt = 18.8
while tt < 23.9: add(fl, spike(), tt, rng.uniform(0.08, 0.2), rng.uniform(-.4, .4)); tt += rng.exponential(1 / 28)
for m in [74, 78, 81]: add(fl, fmbell(note(m), 2.0), 24.0, 0.07)
# salt + dry swallow
add(fl, grains(1.1), 26.6, 0.35); add(fl, bubbles(1.0, 30, 1500, 4000), 27.0, 0.06); add(fl, blip_ok(), 27.8, 0.3, -0.3); add(fl, gurgle(0.5), 28.4, 0.25); add(fl, gulp() * 0.6, 28.75, 0.3); add(fl, blip_ok(), 28.72, 0.3, -0.3)
# PIEZO2
add(fl, room(5.5), 30.0, 0.03); add(fl, thud(), 33.2, 0.45); add(fl, grains(1.4, 60), 33.4, 0.2); add(fl, zap(0.6, 600, 3000), 34.2, 0.12)
# four sips
for s in [36.42, 36.9, 37.4, 37.9]: add(fl, gulp() * 0.7, s, 0.45); add(fl, plop(700, 0.3), s + 0.05, 0.15)
add(fl, rise(1.0, 500, 900), 37.6, 0.07); add(fl, rise(0.9, 400, 600), 38.9, 0.05)
# brake / sodium dilution
for k in range(5): add(fl, heart(), 40.6 + k * 0.85, 0.3)
add(fl, thud(), 40.96, 0.35); add(fl, flow(4), 40.54, 0.1); add(fl, bubbles(1.9, 20, 300, 900), 41.7, 0.08)
# question + ending
add(fl, plop(600, 0.5), 44.6, 0.25); add(fl, plop(800, 0.4), 45.7, 0.2); add(fl, plop(650, 0.4), 46.6, 0.15)
def norm(x, pk=0.9): return x * pk / (np.abs(x).max() + 1e-9)
for name, b in [('music', mus), ('stings', st), ('foley', fl)]: wavfile.write(f'{name}.wav', SR, (norm(b) * 32767).astype(np.int16))
print('ok')
