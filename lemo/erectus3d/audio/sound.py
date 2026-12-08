# «Homo erectus en la selva» — score: log drums + bamboo marimba + bowed string pad + bamboo flute, D dorian, 96 bpm.
# Foley synced to the picture: karst flight wind + birds/insects, cave rumble and echoing drips, stone/bone clicks for each tooth,
# counters, rubber stamps, five scanner sweeps, X-ray hum + isotope sparkles, Sr shimmer, globe arcs, night forest (crickets, frogs).
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 58.5; N = int(SR * DUR); rng = np.random.default_rng(69)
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
def echo(x, d=0.23, fb=0.42, n=5, lpf=2500):
    out = np.concatenate([x, np.zeros(int(d * SR * n))]); y = x.copy()
    for k in range(1, n + 1):
        y = lp(y, lpf) * fb; i = int(d * SR * k); out[i:i + len(y)] += y
    return out
# ---------------- instruments
def marimba(f, d=1.0): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.3 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 20) + 0.15 * bp(rng.standard_normal(len(t)), f, f * 2) * np.exp(-t * 60)) * np.minimum(1, t / 0.002)
def logdrum(f0=110, d=0.6): t = T(d); f = f0 * (1 + 0.6 * np.exp(-t * 30)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.3 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 40); return x * np.minimum(1, t / 0.001)
def taiko(g=1.0): t = T(1.2); f = 55 * (1 + 0.8 * np.exp(-t * 18)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) + 0.4 * lp(rng.standard_normal(len(t)), 400) * np.exp(-t * 12); return x * g
def shaker(): t = T(0.07); return hp(rng.standard_normal(len(t)), 5000) * np.exp(-t * 70)
def strings(fs, d):
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for dt in (-0.003, 0.0, 0.004):
            ph = np.cumsum(f * (1 + dt + 0.003 * np.sin(2 * np.pi * 5.2 * t + f))) / SR; x += 2 * (ph % 1) - 1
    return lp(x / (len(fs) * 3), 1400) * env(t, d, 0.7, 0.8)
def flute(f, d): t = T(d); v = 1 + 0.006 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.4); ph = np.cumsum(f * v) / SR; x = np.sin(2 * np.pi * ph) + 0.25 * np.sin(4 * np.pi * ph); x += bp(rng.standard_normal(len(t)), f, f * 3) * 0.25; return x * env(t, d, 0.06, 0.3)
def chime(f, d=1.6): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3)) * np.exp(-t * 2.5) * np.minimum(1, t / 0.002)
BEAT = 60 / 96; BAR = BEAT * 4
CH = [[50, 57, 62, 65], [48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60]]
# sections: (a, b, drums, marimba, pad gain)
SECT = [(0, 4.75, 2, 1, .8), (4.75, 18.42, 0, 1, 1), (18.42, 20.95, 0, 0.5, 1), (20.95, 26.35, 1, 1, 1), (26.35, 34.28, 1, 1, 1), (34.28, 40.15, 0, 1, 1), (40.15, 41.7, 0, 0, 0.25), (41.7, 48.35, 0, 1, 1), (48.35, 52.5, 0, 0.5, .8), (52.5, DUR + 1, 2, 1, .8)]
mus = mk()
for (a, b, dr, ma, pg) in SECT:
    t0 = a
    while t0 < b - 1e-6:
        bi = int(t0 / BAR + 1e-6); c = CH[bi % 4]; end = min((bi + 1) * BAR, b); d = end - t0
        add(mus, strings([note(m) for m in c[:3]], d + 0.8), t0, .14 * pg)
        step = BEAT / 2; j = int(np.ceil((t0 - bi * BAR) / step - 1e-6)); tt = bi * BAR + j * step
        while tt < end - 1e-6:
            if ma and (ma >= 1 or j % 2 == 0):
                m = c[[1, 2, 3, 2, 1, 3, 2, 0][j % 8]] + 12
                add(mus, marimba(note(m)), tt, .15, -.5 + ((j * 3) % 5) / 4)
            if dr:
                if j % 8 in (0, 3, 6): add(mus, logdrum(98 if j % 8 == 0 else 147), tt, .32 if dr == 2 else .22, -.2)
                if j % 2 == 1: add(mus, shaker(), tt, .05, .4)
                if dr == 2 and j % 8 == 4: add(mus, logdrum(73), tt, .3, .2)
            tt += step; j += 1
        t0 = (bi + 1) * BAR
for k, m in enumerate([74, 77, 79, 81, 79, 77]): add(mus, flute(note(m), BEAT * 0.9), 18.5 + k * BEAT * 0.75, .05, .2)
for k, m in enumerate([69, 72, 74, 77]): add(mus, flute(note(m), BEAT * 1.2), 38.66 + k * BEAT * 0.5, .06, -.2)
add(mus, strings([note(62), note(66), note(69), note(74)], 2.2), 38.66, .22)       # the bright chord at the turn
for k, m in enumerate([81, 77, 74, 72, 69]): add(mus, chime(note(m)), 48.6 + k * 0.7, .04, (-1) ** k * .4)
fade = np.ones(N); fade[:int(0.02 * SR)] = 1; mus *= fade[:, None]
# ---------------- stings
st = mk()
for tt, g in [(0.0, 1.0), (3.66, .7), (8.68, .4), (12.32, .5), (21.0, .45), (26.4, .4), (34.3, .45), (38.66, .7), (43.05, .5), (52.5, .5)]: add(st, taiko(g), tt, 1.0)
t = T(1.6); sub = np.sin(2 * np.pi * 42 * t * (1 - .3 * t / 1.6)) * np.exp(-t * 2); add(st, sub, 40.15, .9)
# ---------------- foley
fo = mk()
def wind(d, lo=200, hi=1600, g=1.0): t = T(d); x = bp(rng.standard_normal(len(t)), lo, hi); m = 0.6 + 0.4 * np.sin(2 * np.pi * 0.35 * t + rng.uniform(0, 6)); return x * m * env(t, d, 0.3, 0.4) * g
def rush(d, rise=True): t = T(d); x = bp(rng.standard_normal(len(t)), 300, 3000); e = (t / d) ** 2 if rise else np.exp(-t * 4); return x * e
def bird(t0, f=2600):
    t = T(0.18); ch = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.35 * np.sin(2 * np.pi * 18 * t))) / SR) * np.exp(-((t - .08) / .05) ** 2); return ch
def insects(d, f=4200, g=1.0): t = T(d); car = bp(rng.standard_normal(len(t)), f, f * 1.25); am = (0.5 + 0.5 * np.sin(2 * np.pi * 34 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t)); return car * am * env(t, d, 0.5, 0.5) * g
def drip(): t = T(0.12); f = 1400 * (1 + 1.2 * np.exp(-t * 60)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40); return echo(x, 0.19, 0.45, 6, 3000)
def click(f=3000): t = T(0.06); x = bp(rng.standard_normal(len(t)), f * .7, f * 1.4) * np.exp(-t * 120) + 0.6 * np.sin(2 * np.pi * f * 0.8 * t) * np.exp(-t * 80); return x
def stamp(): t = T(0.4); return lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 25) * 1.5 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18)
def sweep(d=0.5, f0=400, f1=2400): t = T(d); f = f0 * (f1 / f0) ** (t / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + 0.3 * bp(rng.standard_normal(len(t)), 1500, 6000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * t))); return x * np.sin(np.pi * t / d)
def blip(f=1200): t = T(0.09); return np.sin(2 * np.pi * f * t) * np.exp(-t * 35)
def sparkle(d, f0=3000, n=40, g=1.0):
    out = np.zeros(int(d * SR) + SR)
    for k in range(n):
        i = int(rng.uniform(0, d) * SR); c = chime(f0 * rng.uniform(0.8, 1.8), 0.5) * rng.uniform(.2, 1); out[i:i + len(c)] += c
    return out * g
def hum(d): t = T(d); x = np.sin(2 * np.pi * 100 * t) * 0.5 + 0.3 * np.sin(2 * np.pi * 200 * t) + 0.1 * bp(rng.standard_normal(len(t)), 2000, 5000); return x * env(t, d, 0.2, 0.3)
def cricket(d): t = T(d); car = np.sin(2 * np.pi * 4700 * t); am = (np.sin(2 * np.pi * 30 * t) > 0.3) * (np.sin(2 * np.pi * 1.6 * t) > 0); return car * am * env(t, d, 0.3, 0.3)
def frog(): t = T(0.25); f = 320 * (1 + 0.3 * np.sin(2 * np.pi * 22 * t)); return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 * np.exp(-t * 12) * np.minimum(1, t / .01)
def pop(): t = T(0.12); f = 600 * (1 + 2 * np.exp(-t * 50)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)
# A / K: karst flight
for a, b in [(0, 4.75), (52.5, DUR)]:
    add(fo, wind(b - a, 250, 1800), a, .5, -.2); add(fo, insects(b - a, 4300), a, .12, .5)
    for k in range(int((b - a) * 1.6)): add(fo, bird(0, rng.uniform(2200, 3600)), a + rng.uniform(0, b - a - .2), .1, rng.uniform(-.8, .8))
add(fo, rush(1.2), 3.55, .6); add(fo, stamp(), 3.66, .55)
add(fo, rush(1.6), DUR - 1.6, .35)
# cave
for a, b in [(4.75, 18.42), (26.35, 34.28)]:
    add(fo, lp(rng.standard_normal(int((b - a) * SR)), 120) * 2.5, a, .25)
    tt = a + .3
    while tt < b - .3: add(fo, drip(), tt, .18, rng.uniform(-.7, .7)); tt += rng.uniform(0.6, 1.5)
for k in range(14): add(fo, click(2600), 4.85 + k * 0.1, .3, .2)
for i, tt in enumerate([8.9, 9.12, 9.34, 9.56, 9.78, 10.0, 10.22, 10.44]): add(fo, echo(click(2200 + 160 * i), .17, .3, 3), tt, .55, -.5 + i / 7)
add(fo, sweep(1.1, 200, 900), 16.1, .25)
# savanna
add(fo, wind(2.6, 150, 900, 1.0), 18.42, .5); add(fo, bird(0, 1800), 19.3, .12, .6); add(fo, bird(0, 2000), 19.6, .1, .6)
# forest (day)
for a, b in [(20.95, 26.35), (38.66, 40.15)]:
    add(fo, insects(b - a, 4100), a, .22, -.3); add(fo, insects(b - a, 5600), a, .1, .4)
    for k in range(int((b - a) * 2)): add(fo, bird(0, rng.uniform(1600, 3800)), a + rng.uniform(0, b - a - .2), .13, rng.uniform(-.9, .9))
add(fo, stamp(), 24.25, .65)
for i, tt in enumerate([26.75, 27.25, 27.75, 28.25, 28.75]): add(fo, sweep(0.5, 300 + 120 * i, 2000 + 300 * i), tt, .35, -.6 + .3 * i); add(fo, blip(900 + 150 * i), tt, .3)
for k in range(10): add(fo, click(3200), 30.7 + k * 0.09, .25, -.2)
for k in range(10): add(fo, click(3600), 32.4 + k * 0.09, .25, .2)
# lab / x-ray
add(fo, hum(5.9), 34.28, .08); add(fo, rush(0.6, False), 34.28, .4)
add(fo, sparkle(0.9, 2600, 30), 35.0, .12, -.4); add(fo, sparkle(0.8, 2600, 30), 36.9, .12, .4); add(fo, chime(note(86)), 37.75, .12)
add(fo, hum(2.9), 40.15, .05); add(fo, sparkle(1.0, 1500, 40), 41.75, .14)
# globe
add(fo, rush(1.0), 42.1, .35); add(fo, wind(5.3, 120, 700, .8), 43.05, .3)
for i in range(5): add(fo, sweep(1.4, 500 + 80 * i, 1400 + 80 * i) * 0.6, 44.3 + i * .12, .12, -.4 + .2 * i)
add(fo, pop(), 43.95, .35); add(fo, pop(), 46.6, .45)
# night forest
add(fo, cricket(4.2), 48.35, .07, -.5); add(fo, cricket(4.2) * 0.8, 48.5, .06, .5)
for k in range(6): add(fo, frog(), 48.6 + k * 0.62 + rng.uniform(0, .2), .25, rng.uniform(-.6, .6))
add(fo, pop(), 51.75, .4); add(fo, pop(), 51.85, .35)
for name, b in [('music', mus), ('stings', st), ('foley', fo)]:
    b = b / (np.abs(b).max() + 1e-9) * 0.9; wavfile.write(f'{name}.wav', SR, b.astype(np.float32))
print('ok')
