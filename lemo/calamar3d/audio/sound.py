# «Fuentes neurales» — score: soft-mallet marimba pulses + water-glass pad + pulse bass + glockenspiel for readings, A minor (add9), 88 bpm.
# Foley synced to the picture: night-sea bed and bubbles, liquid neuron streams, x-ray glass swells, counter ticks, sonar scan pings,
# cell "plips", day clicks, organ glow, pen ticks for markers, the scissor snip and the stream stopping, tree line draws, buttons.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 63.0; N = int(SR * DUR); rng = np.random.default_rng(71)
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
def marimba(f, d=0.9): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.18 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 30)) * np.minimum(1, t / 0.004)
def glass(fs, d):   # water-glass pad: pure partials with slow beating
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for dt in (-0.0025, 0.0025): x += np.sin(2 * np.pi * f * (1 + dt) * t) + 0.25 * np.sin(2 * np.pi * 2.01 * f * t)
    return x / (len(fs) * 2) * env(t, d, 0.9, 1.0)
def bass(f, d): t = T(d); x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t); return x * np.exp(-t * 3.2) * np.minimum(1, t / 0.006)
def glock(f, d=1.4): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 9)) * np.exp(-t * 2.6) * np.minimum(1, t / 0.001)
def boom(g=1.0): t = T(1.6); f = 48 * (1 + 0.9 * np.exp(-t * 14)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3) + 0.35 * lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 10)) * g
BEAT = 60 / 88; BAR = BEAT * 4
CH = [[45, 52, 59, 64, 71], [41, 48, 55, 64, 69], [43, 50, 57, 62, 71], [40, 47, 55, 62, 67]]   # Am9 · Fmaj7 · G6/9 · Em7
# sections: (a, b, marimba density 0..2, bass, pad gain)
SECT = [(0, 3.3, 2, 1, 1), (3.3, 6.46, 2, 1, 1), (6.46, 9.3, 1, 1, .8), (9.3, 13.5, 2, 1, 1), (13.5, 19.9, 0, 0, .7), (19.9, 21.9, 0, 1, .5), (21.9, 25.6, 1, 1, .9),
        (25.6, 33.3, 1, 0, 1), (33.3, 41.8, 2, 1, 1), (41.8, 45.6, 0, 0, .5), (45.6, 53.6, 1, 1, 1), (53.6, 57.0, 1, 0, .8), (57.0, DUR + 1, 2, 1, 1)]
mus = mk()
for (a, b, ma, ba, pg) in SECT:
    t0 = a
    while t0 < b - 1e-6:
        bi = int(t0 / BAR + 1e-6); c = CH[bi % 4]; end = min((bi + 1) * BAR, b); d = end - t0
        add(mus, glass([note(m + 12) for m in c[1:4]], d + 1.0), t0, .10 * pg)
        step = BEAT / 2; j = int(np.ceil((t0 - bi * BAR) / step - 1e-6)); tt = bi * BAR + j * step
        while tt < end - 1e-6:
            if ma == 2 or (ma == 1 and j % 2 == 0):
                m = c[[1, 3, 2, 4, 3, 2, 4, 1][j % 8]] + 12
                add(mus, marimba(note(m)), tt, .13, -.5 + ((j * 3) % 5) / 4)
            if ba and j % 4 == 0: add(mus, bass(note(c[0]), BEAT * 1.6), tt, .3)
            tt += step; j += 1
        t0 = (bi + 1) * BAR
# rising arpeggio under the ×200 counter
for k in range(16): add(mus, marimba(note(57 + [0, 3, 7, 10, 12, 15, 19, 22][k % 8] + 12 * (k // 8))), 10.7 + k * 0.12, .12, -.6 + k * .08)
for k, m in enumerate([76, 79, 83, 81]): add(mus, glock(note(m)), 33.45 + k * 0.26, .08, (-1) ** k * .3)   # «fuentes neurales» motif
add(mus, glock(note(88)), 12.6, .1)
# ---------------- stings
st = mk()
for tt, g in [(0.0, 1.0), (6.46, .35), (12.6, .5), (19.95, .7), (25.6, .45), (33.3, .5), (42.3, .55), (45.6, .35), (57.0, .3)]: add(st, boom(g), tt)
# ---------------- foley
fo = mk()
def sea(d): t = T(d); x = lp(rng.standard_normal(len(t)), 180) * 3 + 0.3 * bp(rng.standard_normal(len(t)), 300, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t)); return x
def bubble(f=None):
    f = f or rng.uniform(500, 1400); d = rng.uniform(0.05, 0.12); t = T(d); fr = f * (1 + 0.8 * t / d); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40) * np.minimum(1, t / 0.002)
def bubbles(d, n, g=1.0):
    out = np.zeros(int(d * SR) + SR)
    for k in range(n):
        i = int(rng.uniform(0, d) * SR); b = bubble() * rng.uniform(.3, 1); out[i:i + len(b)] += b
    return out * g
def stream(d): t = T(d); x = bp(rng.standard_normal(len(t)), 900, 2600) * (0.55 + 0.45 * np.sin(2 * np.pi * 7 * t + np.sin(2 * np.pi * 0.7 * t) * 3)); return x * env(t, d, 0.4, 0.5)
def whoosh(d=0.7, up=True): t = T(d); x = bp(rng.standard_normal(len(t)), 250, 2200); e = (t / d) ** 2 if up else np.exp(-t * 5); return x * e * np.minimum(1, (d - t) / 0.05)
def swell(d=0.8): t = T(d); f = 900 * (1 + 1.5 * t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + 0.3 * glass([1318, 1760], d)) * np.sin(np.pi * t / d)
def tick(f=3200): t = T(0.04); return (bp(rng.standard_normal(len(t)), f * .7, f * 1.4) * 0.8 + np.sin(2 * np.pi * f * 0.6 * t)) * np.exp(-t * 140)
def ping(f=1500): t = T(1.2); return echo(np.sin(2 * np.pi * f * t[:int(0.4 * SR)]) * np.exp(-T(0.4) * 9), 0.21, 0.35, 4, 2400)
def plip(): f = rng.uniform(1800, 3200); t = T(0.07); fr = f * (1 - 0.4 * t / 0.07); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 60)
def plips(d, n, g=1.0, accel=True):
    out = np.zeros(int(d * SR) + SR)
    for k in range(n):
        u = rng.uniform(0, 1); u = u ** 0.6 if accel else u; i = int(u * d * SR); b = plip() * rng.uniform(.3, 1); out[i:i + len(b)] += b
    return out * g
def stampsnd(): t = T(0.4); return lp(rng.standard_normal(len(t)), 600) * np.exp(-t * 25) * 1.5 + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18)
def snip(): t = T(0.18); x = hp(rng.standard_normal(len(t)), 3000) * (np.exp(-t * 60) + 0.8 * np.exp(-((t - 0.09) / 0.012) ** 2)); return x
def down(d=1.2): t = T(d); f = 1400 * (0.25 / 1) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2) * 0.6
def pen(d=0.5): t = T(d); return bp(rng.standard_normal(len(t)), 2500, 7000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 9 * t))) * env(t, d, 0.03, 0.08)
def pop(f=700): t = T(0.12); fr = f * (1 + 2 * np.exp(-t * 50)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 30)
add(fo, sea(DUR), 0, .35)
add(fo, bubbles(DUR, 70), 0, .12)
add(fo, bubbles(0.8, 14), 0.0, .45, .2); add(fo, whoosh(0.5, False), 0.0, .5)            # frame 0: burst
add(fo, stream(6.6), 0, .16, -.2); add(fo, whoosh(0.8), 2.6, .35, .3)                      # the streams, following one at 3.3
add(fo, swell(0.7)[::-1].copy(), 6.46, .35); add(fo, swell(0.7), 9.3, .35)                # x-ray off / on
for k in range(24): add(fo, tick(2600 + 40 * k), 10.7 + 1.9 * (k / 24) ** 1.4, .22)        # counter
for k in range(3): add(fo, ping(1400), 15.0 + k * 1.96, .16, (-1) ** k * .5)                 # scan
for tt in [13.6, 14.2, 15.3, 17.05, 17.3, 17.6]: add(fo, plip(), tt, .25, rng.uniform(-.5, .5))
add(fo, stampsnd(), 18.9, .6)
for k in range(6): add(fo, tick(3400), 22.2 + (k + 1) * 2.8 / 6, .35)                        # DÍA 2 … DÍA 7
add(fo, plips(3.2, 120, 1.0), 22.2, .22)                                                        # the brain fills with marked cells
add(fo, swell(1.0), 26.3, .4); add(fo, glock(note(88)), 27.2, .07)                               # organs light up
add(fo, pen(0.3), 26.5, .2, -.5); add(fo, pen(0.3), 26.7, .2, .5)
add(fo, whoosh(1.4), 35.6, .3); add(fo, stream(9.8), 35.8, .2, .2)                             # streams start
add(fo, pen(0.35), 38.4, .2, -.3); add(fo, pen(0.35), 39.9, .2, .3)
add(fo, snip(), 42.3, .6, .3); add(fo, down(1.4), 42.9, .25, .3)                                 # cut and the stream stopping
add(fo, whoosh(0.9), 44.9, .3)
add(fo, pen(1.4), 46.2, .18); for_k = [add(fo, pop(900), tt, .3) for tt in (47.6, 47.9, 50.0)]
add(fo, pop(800), 53.65, .3); add(fo, tick(2200), 55.15, .5, -.4); add(fo, tick(2600), 55.95, .5, .4)
add(fo, whoosh(1.6), 57.0, .3); add(fo, pop(700), 60.25, .35)
add(fo, swell(1.2), 59.8, .3); add(fo, stream(3.6), 59.4, .16, -.2)
for name, b in [('music', mus), ('stings', st), ('foley', fo)]:
    b = b / (np.abs(b).max() + 1e-9) * 0.9
    fade = np.ones(N); fade[-int(0.25 * SR):] = np.linspace(1, 0.6, int(0.25 * SR)); b *= fade[:, None]
    wavfile.write(f'{name}.wav', SR, b.astype(np.float32))
print('ok')
