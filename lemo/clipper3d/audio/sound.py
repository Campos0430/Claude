# «Europa Clipper» — score: Karplus-Strong plucked synth arpeggio + warm detuned-saw string pad + soft kick pulse (100 bpm, D minor → F major at Europa),
# plus spacecraft foley synced to the picture (pass-by, trajectory draw, ruler ticks, slingshot pitch rise, elastic snap,
# ice crack + water, water-drop spheres, km counter ticks, flyby petals, the low hum over the ice, question buttons).
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 59.0; N = int(SR * DUR); rng = np.random.default_rng(67)
def T(d): return np.arange(int(d * SR)) / SR
def lp(x, fc): b, a = signal.butter(2, fc / (SR / 2)); return signal.lfilter(b, a, x, axis=0)
def hp(x, fc): b, a = signal.butter(2, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x, axis=0)
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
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
# ---------------- instruments
def pluck(f, d=1.2, damp=0.996):
    n = int(d * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % p]; buf[i % p] = damp * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return lp(out, 5000) * np.minimum(1, T(d) / 0.002)
PL = {}
def pl(m, d=1.0):
    if m not in PL: PL[m] = pluck(note(m), d)
    return PL[m]
def pad(fs, d, bright=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for k in range(5): x += 2 * ((f * (1 + (k - 2) * 0.003) * t + rng.uniform()) % 1) - 1
    x /= len(fs) * 5
    return lp(x, 900 + 900 * bright) * env(t, d, 0.6, 0.8)
def kick(g=1.0): t = T(0.35); return np.sin(2 * np.pi * (45 + 80 * np.exp(-t * 30)) * t) * np.exp(-t * 9) * g
def boom(g=1.0, f0=50):
    t = T(2.4); x = np.sin(2 * np.pi * f0 * t * (1 - 0.25 * t / 2.4)) * np.exp(-t * 2.2) + lp(rng.standard_normal(len(t)), 260) * np.exp(-t * 5) * 0.6
    return x * g / np.abs(x).max()
BEAT = 0.6; BAR = BEAT * 4
CH_A = [[50, 57, 62, 65], [46, 53, 58, 62], [53, 57, 60, 65], [48, 55, 60, 64]]          # Dm Bb F C
CH_B = [[53, 57, 60, 65], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62]]          # F C Dm Bb (Europa)
SECT = [(0, 3.95, 'A', 1, 1), (3.95, 15.85, 'A', 0.5, 1), (15.85, 25.35, 'A', 1, 1), (25.35, 35.95, 'B', 1, 0.6), (35.95, 47.95, 'A', 1, 1), (47.95, 53.25, 'B', 0.5, 0), (53.25, DUR + 1, 'A', 1, 1)]
mus = mk()
for (a, b, kind, dens, kk) in SECT:
    t0 = a
    while t0 < b:
        bi = int(t0 / BAR + 1e-6); c = (CH_A if kind == 'A' else CH_B)[bi % 4]; d = min((bi + 1) * BAR, b) - t0
        add(mus, pad([note(m) for m in c], d + 0.8, 1.2 if kind == 'B' else 0.8), t0, .55)
        add(mus, pad([note(c[0] - 12)], d + 0.8, 0.3), t0, .5)
        step = BEAT / (2 * dens); tt = t0; j = int(round((t0 - bi * BAR) / step))
        while tt < min((bi + 1) * BAR, b) - 1e-6:
            m = c[[0, 1, 2, 3, 2, 1][j % 6]] + 12 + (12 if (j // 6) % 2 else 0)
            add(mus, pl(m), tt, .16, -.5 + ((j * 5) % 7) / 6); tt += step; j += 1
        if kk:
            for q in range(4):
                tk = bi * BAR + q * BEAT
                if a <= tk < b: add(mus, kick(1.0 if q % 2 == 0 else 0.6), tk, .35)
        t0 = (bi + 1) * BAR
# swell into Europa, hush before the reveal of the ocean, warm lift on "más del doble"
t = T(3.0); add(mus, pad([note(m) for m in [65, 69, 72, 77]], 3.0, 1.6) * (t / 3) ** 1.5, 25.35, .5)
mus[int(29.3 * SR):int(29.65 * SR)] *= np.linspace(1, 0.15, int(29.65 * SR) - int(29.3 * SR))[:, None]
mus[int(29.65 * SR):int(30.3 * SR)] *= np.linspace(0.15, 1, int(30.3 * SR) - int(29.65 * SR))[:, None]
fade = np.ones(N); fade[int((DUR - 1.0) * SR):] = np.linspace(1, 0.5, N - int((DUR - 1.0) * SR)); mus *= fade[:, None]
# ---------------- stings
st = mk()
add(st, boom(1.0, 48), 0.0, 1.0); add(st, boom(.7, 62), 13.0, .55); add(st, boom(.7, 58), 22.0, .55); add(st, boom(.9, 44), 29.65, .8); add(st, boom(.6, 66), 36.1, .5); add(st, boom(.5, 55), 58.1, .45)
# ---------------- foley
fo = mk()
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 24
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return y * np.sin(np.pi * t / d) ** 1.2 / (np.abs(y).max() + 1e-9)
def beep(f, d=0.07): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, d, .003, .02)
def tick(): t = T(0.03); return bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 200)
def shutter(): t = T(0.18); x = bp(rng.standard_normal(len(t)), 1500, 8000) * (np.exp(-t * 60) + 0.7 * np.exp(-np.maximum(0, t - 0.08) * 70) * (t > 0.08)); return x / np.abs(x).max()
def paper(): t = T(0.25); x = bp(rng.standard_normal(len(t)), 600, 5000) * np.exp(-t * 18) * (1 + 0.5 * np.sin(2 * np.pi * 37 * t)); return x / np.abs(x).max()
def hiss(d): t = T(d); return bp(rng.standard_normal(len(t)), 2000, 9000) * env(t, d, .1, .3)
def hum(d, f=55): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.01 * f * t) + 0.15 * np.sin(2 * np.pi * 3.03 * f * t)) * env(t, d, .4, .6) * (1 + 0.1 * np.sin(2 * np.pi * 0.7 * t))
def crack(): t = T(0.9); x = np.zeros(len(t))
for_ = None
def icecrack():
    t = T(1.0); x = np.zeros(len(t))
    for k in range(18): i = int(rng.uniform(0, 0.5) * SR); L = int(0.02 * SR); x[i:i + L] += bp(rng.standard_normal(L), 1500, 9000) * np.exp(-np.arange(L) / SR * 150) * rng.uniform(.3, 1)
    x += lp(rng.standard_normal(len(t)), 200) * np.exp(-t * 4) * .8
    return x / np.abs(x).max()
def bloop(f0=500): t = T(0.35); f = f0 * (1 + 1.5 * t / 0.35); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12) * np.minimum(1, t / .005)
def water(d): t = T(d); x = lp(rng.standard_normal(len(t)), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * t)); return x / np.abs(x).max() * env(t, d, .3, .5)
def snap(): t = T(0.5); f = 180 * np.exp(-t * 4) + 60; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) + bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 60); return x / np.abs(x).max()
# A: frame-0 pass-by (the craft streaks over the limb) + thruster hiss
add(fo, whoosh(3.6, 120, 1600), 0.0, .6, -.3); add(fo, hiss(3.0), 0.2, .06, .2)
for c in [3.95, 7.9, 15.85, 18.4, 25.35, 35.95, 40.25, 42.65, 47.95, 53.25]: add(fo, whoosh(0.8, 500, 3800), c - .38, .32, .2)
# B: title ticks, the photo lands (paper + shutter)
add(fo, tick(), 4.05, .4); add(fo, paper(), 5.6, .45, .3); add(fo, shutter(), 5.75, .35, .3)
# C: trajectory drawing (rising tone), ruler ends, ×8 stamp + ISS ring shimmer
t = T(3.0); add(fo, np.sin(2 * np.pi * np.cumsum(400 + 500 * t / 3) / SR) * env(t, 3, .05, .3) * .4, 8.1, .25, -.2)
add(fo, tick(), 9.4, .5); add(fo, tick(), 9.55, .5); add(fo, beep(1480, .08), 9.45, .15)
t = T(1.2); add(fo, sum(np.sin(2 * np.pi * f * t) for f in [2637, 3136, 3951]) * np.exp(-t * 3) / 3, 12.95, .25)
# D1: question hit
add(fo, kick(1.0), 16.0, .7); add(fo, beep(990, .1), 16.85, .15)
# D2: the slingshot — pitch rises as it falls toward the Earth, peaks at closest approach (~21.4 s), then release + elastic snap
t = T(5.6); u = np.clip(t / 5.6, 0, 1); s = u * u * (3 - 2 * u); f = 180 + 900 * np.exp(-((s - 0.5) / 0.18) ** 2) + 300 * s
add(fo, (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + bp(rng.standard_normal(len(t)), 400, 3000) * 0.3) * env(t, 5.6, .3, .5) * (0.4 + 0.6 * np.exp(-((s - 0.5) / 0.25) ** 2)), 18.6, .4)
add(fo, kick(.8), 22.0, .4); add(fo, snap(), 23.55, .55)
# E: arrival swell, photo, ice crack + ocean water, water-drop spheres
add(fo, whoosh(3.2, 80, 900), 25.4, .5); add(fo, paper(), 26.9, .45, .3); add(fo, shutter(), 27.05, .35, .3)
add(fo, icecrack(), 29.62, .7); add(fo, water(5.5), 30.0, .25)
add(fo, bloop(420), 31.9, .5, -.4); add(fo, bloop(330), 32.7, .55, .4)
# F1: cruise — km counter ticks, the year stamp
for k in range(22): add(fo, tick(), 37.55 + k * 0.1, .25, .1)
# F2: petals — 50 soft ticks, accelerating
for k in range(50): tt = 40.3 + 2.1 * (k / 50) ** 0.85; add(fo, beep(1200 + 14 * k, .03), tt, .07, -.6 + 1.2 * (k % 7) / 6)
# F3: low hum of the craft over the ice, ruler, title
add(fo, hum(5.3, 52), 42.65, .35); add(fo, hiss(5.0), 42.8, .03); add(fo, tick(), 43.45, .5); add(fo, tick(), 43.6, .5); add(fo, beep(1760, .09), 45.95, .12)
# G: question + buttons
add(fo, beep(880, .12), 48.05, .15)
for tt in [51.75, 51.9]: add(fo, tick(), tt, .45)
add(fo, beep(1320, .07), 51.86, .25, -.3); add(fo, beep(1320, .07), 52.55, .25, .3)
# H: return pass-by into the loop
add(fo, whoosh(4.5, 120, 1500), 54.3, .45, .3)
fo += (lp(rng.standard_normal(N), 240) * .008)[:, None]
def norm(x, p=.89): return x / np.abs(x).max() * p
wavfile.write('music.wav', SR, (norm(lp(mus, 11000)) * 32767).astype(np.int16))
wavfile.write('foley.wav', SR, (norm(fo) * 32767).astype(np.int16))
wavfile.write('stings.wav', SR, (norm(st) * 32767).astype(np.int16)); print('ok')
