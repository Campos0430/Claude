# «Peces del siglo XIX»: new Americana-flavoured score (Karplus-Strong fingerpicked guitar, reed-organ pad, bowed low bass)
# in E minor / G, plus foley synced to the picture: muffled river bed + bubbles, x-ray scan, lab room tone, diamond saw,
# microscope focus and ring counter, timeline pops, the bomb-pulse curve and a Geiger crackle, stamps, the dam.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 61.7; N = int(SR * DUR); rng = np.random.default_rng(65)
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
def guitar(f, d=2.2, bright=0.5):          # Karplus–Strong plucked string
    n = int(d * SR); p = max(2, int(SR / f)); buf = lp(rng.uniform(-1, 1, p), 2000 + 5000 * bright); out = np.zeros(n); k = 0
    y = np.concatenate([buf, np.zeros(n)])
    for i in range(p, n + p): y[i] = 0.996 * 0.5 * (y[i - p] + y[i - p + 1]) if i - p + 1 < len(y) else 0
    out = y[p:p + n]; return out * np.minimum(1, T(d)[:len(out)] / 0.002)
GCACHE = {}
def gpl(m, d=2.2):
    k = (m, d)
    if k not in GCACHE: GCACHE[k] = guitar(note(m), d)
    return GCACHE[k]
def reed(fs, d):                            # reed organ: square-ish with soft attack, low-passed
    t = T(d); x = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * 2 * f * t) * 0.3 for f in fs) / len(fs)
    return lp(x, 1400) * env(t, d, 0.5, 0.8) * (1 + 0.03 * np.sin(2 * np.pi * 5.5 * t))
def bowbass(f, d):
    t = T(d); x = sum(((f * k * t) % 1 * 2 - 1) / k for k in [1]) ; x = lp(x, 500) * env(t, d, 0.4, 0.6) * (1 + 0.05 * np.sin(2 * np.pi * 4.8 * t)); return x
def thump(f0=55, g=1.0, d=1.6):
    t = T(d); ph = 2 * np.pi * f0 * t * (1 - 0.35 * t / d); x = np.sin(ph) * np.exp(-t * 3.2) + lp(rng.standard_normal(len(t)), 250) * np.exp(-t * 9) * 0.5
    return x * g / np.abs(x).max()
# harmony Em – C – G – D, 2 bars of 3.2 s
BAR = 3.2
CH = [[40, 52, 55, 59, 64], [36, 52, 55, 60, 64], [43, 50, 55, 59, 62], [38, 50, 54, 57, 62]]
PAT = [0, 3, 2, 4, 1, 3, 2, 4]               # fingerpicking pattern over chord tones (index into CH)
mus = mk()
SECT = [(0, 17.5, 1.0, .5), (17.5, 32.5, 0.6, .7), (34.44, 43.12, 0.0, .9), (43.12, 53.04, 1.0, .6), (53.04, DUR + 1, 1.0, .5)]
for (a, b, gtr, pad) in SECT:
    t0 = a
    while t0 < b - 0.05:
        bi = int(t0 / BAR + 1e-6); c = CH[bi % 4]; tb = min((bi + 1) * BAR, b); d = tb - t0
        add(mus, reed([note(m) for m in c[1:4]], d + 0.8), t0, .22 * pad); add(mus, bowbass(note(c[0]), d + 0.6), t0, .35 * pad)
        if gtr > 0:
            step = BAR / 8; j = int(round((t0 - bi * BAR) / step)); tt = bi * BAR + j * step
            while tt < tb - 0.01:
                m = c[PAT[j % 8]] + (12 if PAT[j % 8] >= 3 and j % 16 >= 8 else 0)
                add(mus, gpl(m), tt + rng.uniform(0, 0.012), .30 * gtr * (1.15 if j % 4 == 0 else 1), -.25 + .5 * ((j * 5) % 8) / 7); tt += step; j += 1
        t0 = tb
# J (bomb pulse): darker — a low drone and a slow rising reed cluster
t = T(8.7); add(mus, lp(sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in [note(28), note(35), note(40.3)]), 400) * env(t, 8.7, 1.0, 0.6), 34.44, .3)
add(mus, reed([note(m) for m in [52, 55, 59, 66]], 3.2), 40.0, .25)
# the strum on the stamps
for t0, ch in [(0.0, CH[0]), (3.06, CH[2]), (43.0, CH[2]), (53.05, CH[0])]:
    for j, m in enumerate(ch): add(mus, gpl(m + 12 if j else m, 3.0), t0 + j * 0.018, .32, -.3 + .15 * j)
mus[int(32.0 * SR):int(34.44 * SR)] *= np.concatenate([np.linspace(1, 0.04, int(0.5 * SR)), np.full(int(34.44 * SR) - int(32.0 * SR) - int(0.5 * SR), 0.04)])[:, None]
fade = np.ones(N); fade[int((DUR - 1.0) * SR):] = np.linspace(1, 0.4, N - int((DUR - 1.0) * SR)); mus *= fade[:, None]
# ---------------- stings
st = mk()
add(st, thump(48, 1.0), 0.0, 1.0); add(st, thump(62, 1.0), 3.06, 1.1); add(st, thump(40, 1.0, 2.6), 34.44, 0.9); add(st, thump(70, .8), 43.0, .8); add(st, thump(36, 1.0, 2.4), 50.18, .9); add(st, thump(55, .6), 60.65, .45)
# ---------------- foley
fo = mk()
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 20
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return y * np.sin(np.pi * t / d) ** 1.2 / (np.abs(y).max() + 1e-9)
def bubble(f=None):
    f = f or rng.uniform(300, 1100); d = 0.08 + rng.uniform(0, 0.06); t = T(d); fr = f * (1 + 2.5 * t / d); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40) * np.minimum(1, t / 0.002)
def click(f=3000, d=0.02): t = T(d); return bp(rng.standard_normal(len(t)), f * .6, min(20000, f * 1.6)) * np.exp(-t * 300)
def tick(f=2200): t = T(0.05); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 90) + click(5000, 0.01)[:len(t)].sum() * 0) * 0.8
def pop(f=900): t = T(0.12); return np.sin(2 * np.pi * f * t * (1 - 0.4 * t / 0.12)) * np.exp(-t * 35)
def knock(f=220): t = T(0.25); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 30) + bp(rng.standard_normal(len(t)), 600, 2500) * np.exp(-t * 80) * .5)
# underwater bed (river shots) and lab room tone
RIVER = [(0, 17.6), (43.0, DUR)]; LABS = [(17.4, 43.2)]
bed = lp(rng.standard_normal(N), 280) * 0.08 + lp(bp(rng.standard_normal(N), 200, 900), 900) * 0.02
gate = np.zeros(N)
for a, b in RIVER: i, j = int(a * SR), int(b * SR); gate[i:j] = 1
gate = np.convolve(gate, np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same'); fo += (bed * gate)[:, None]
room = lp(rng.standard_normal(N), 180) * 0.02 + np.sin(2 * np.pi * 60 * np.arange(N) / SR) * 0.004
g2 = np.zeros(N)
for a, b in LABS: g2[int(a * SR):int(b * SR)] = 1
g2 = np.convolve(g2, np.ones(int(0.3 * SR)) / int(0.3 * SR), 'same'); fo += (room * g2)[:, None]
R = rng
for a, b in RIVER:
    tt = a
    while tt < b: add(fo, bubble(), tt, .12, R.uniform(-.6, .6)); tt += R.exponential(0.45)
for tt in np.linspace(0.02, 0.4, 7): add(fo, bubble(R.uniform(500, 1400)), tt, .25, R.uniform(-.4, .4))        # frame-0 bubble burst
t = T(0.25); add(fo, bp(rng.standard_normal(len(t)), 1500, 6000) * env(t, .25, .01, .1), 3.06, .25)                 # strike-through scratch
for c in [5.04, 9.68, 14.24, 43.12, 50.18, 53.04]: add(fo, lp(whoosh(1.0, 200, 1400), 1800), c - .45, .45)
add(fo, lp(whoosh(2.5, 150, 900), 1200), 6.0, .3)                                                                    # school passes
t = T(0.9); add(fo, np.sin(2 * np.pi * np.cumsum(400 + 1800 * t / 0.9) / SR) * env(t, .9, .05, .2) * .4, 15.55, .3)   # x-ray scan
add(fo, pop(1400), 16.3, .25)
add(fo, whoosh(0.8, 2000, 300), 17.1, .35)                                                                           # out of the water
for tt in [17.6, 20.5]: add(fo, tick(1800), tt, .25)
t = T(1.3); add(fo, bp(rng.standard_normal(len(t)), 2000, 7000) * (0.6 + 0.4 * np.sin(2 * np.pi * 37 * t)) * env(t, 1.3, .08, .2) + np.sin(2 * np.pi * 180 * t) * 0.15 * env(t, 1.3, .08, .2), 20.45, .3)   # diamond saw
add(fo, knock(200), 22.25, .4); add(fo, knock(240), 22.5, .3)                                                        # wood, tree rings
add(fo, click(2500, .03), 23.8, .5); add(fo, click(1800, .03), 23.95, .4)                                            # microscope focus
t = T(0.6); add(fo, np.sin(2 * np.pi * np.cumsum(120 + 40 * np.sin(np.pi * t / 0.6)) / SR) * env(t, .6, .05, .1) * .3, 24.0, .35)
for i in range(1, 27):                                                                                                # counter ticks, every five rings
    u = (i / 26); # invert the eio used in the picture: n = 130*eio(seg(t, 24.6, 28.2))
    lo, hi = 0.0, 1.0
    for _ in range(30):
        mid = (lo + hi) / 2; e = 4 * mid ** 3 if mid < .5 else 1 - (-2 * mid + 2) ** 3 / 2
        lo, hi = (mid, hi) if e < u else (lo, mid)
    add(fo, tick(2400 + 600 * (i % 2)), 24.6 + lo * 3.6, .22)
add(fo, knock(330), 28.0, .4); add(fo, pop(700), 28.02, .3)
add(fo, whoosh(1.0, 800, 3000), 29.1, .2)
for tt in [29.4, 30.3, 31.0]: add(fo, pop(800 + 200 * (tt > 30)), tt, .3)
t = T(2.6); y = np.where(t < 1.8, 0, 1); f = 300 + 900 * np.clip((t - 1.4) / 0.5, 0, 1) * np.exp(-np.clip(t - 1.9, 0, 9) * 1.5); add(fo, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 2.6, .05, .3) * .3, 35.0, .3)   # the curve draws
add(fo, tick(2000), 36.9, .2)
tt = 40.0
while tt < 41.6: add(fo, click(4000, .006), tt, .5 * (1 - (tt - 40) / 2), R.uniform(-.5, .5)); tt += R.exponential(0.035)   # Geiger crackle on the carbon-14 band
for i in range(10): add(fo, pop(600 + 40 * i), 45.3 + i * 0.12, .2, -.6 + .13 * i)
add(fo, tick(1500), 48.5, .2)
t = T(2.9); add(fo, lp(rng.standard_normal(len(t)), 400) * env(t, 2.9, .4, .6) * 0.7, 50.18, .5)                     # water against the dam
add(fo, lp(whoosh(1.2, 300, 1200), 1500), 51.6, .35)
for tt in [54.1, 54.2]: add(fo, pop(900), tt, .25)
for tt in [54.6, 54.9]: add(fo, tick(1700), tt, .25)
add(fo, lp(whoosh(5.0, 150, 900), 1200), 55.6, .3)
def norm(x, p=.89): return x / np.abs(x).max() * p
wavfile.write('music.wav', SR, (norm(lp(mus, 11000)) * 32767).astype(np.int16))
wavfile.write('foley.wav', SR, (norm(fo) * 32767).astype(np.int16))
wavfile.write('stings.wav', SR, (norm(st) * 32767).astype(np.int16)); print('ok')
