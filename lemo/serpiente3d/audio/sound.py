# «La serpiente del frasco» — score: glass harmonica / celesta + plucked double bass + frame drum + low clarinet, A phrygian-ish, 84 bpm.
# Foley synced to the picture: glass jars (clinks, rubbed-rim hum), liquid sloshes and bubbles, wooden shelf scrapes, lamp switch,
# rubber stamps, clock ticks for the 50 years, glass shimmer on the dorsal stripe, cloud-forest ambience (birds, insects, drips),
# snake slither + tongue flicks, wooden pings for the six snakes, pencil clicks for 50 measurements, DNA hum + chimes, mountain wind.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 59.3; N = int(SR * DUR); rng = np.random.default_rng(73)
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
def noise(d): return rng.standard_normal(int(d * SR))
def verb(x, n=7, d0=0.037, fb=0.5, lpf=3500):
    out = np.concatenate([x, np.zeros(int(SR * 1.6))]); y = x.copy()
    for k in range(1, n + 1):
        y = lp(y, lpf) * fb; i = int(d0 * SR * k * (1 + 0.31 * (k % 3))); out[i:i + len(y)] += y * (0.7 if k % 2 else -0.7)
    return out
# ---------------- instruments
def glassharm(f, d): t = T(d); x = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t) + 0.06 * np.sin(2 * np.pi * 3.01 * f * t); return x * (1 + 0.15 * np.sin(2 * np.pi * 4.3 * t)) * env(t, d, 0.35, 0.6)
def celesta(f, d=1.4): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 9)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.002)
def pizz(f, d=0.9): t = T(d); x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) * np.exp(-t * 8) + 0.2 * np.sin(6 * np.pi * f * t) * np.exp(-t * 14); return lp(x * np.exp(-t * 4.5) * np.minimum(1, t / 0.004), 1600)
def framedrum(g=1.0, f0=70): t = T(0.7); f = f0 * (1 + 0.5 * np.exp(-t * 25)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + 0.25 * lp(noise(0.7), 1200) * np.exp(-t * 30); return x * g
def clarinet(f, d): t = T(d); ph = np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.5))) / SR; x = np.sin(2 * np.pi * ph) + 0.33 * np.sin(6 * np.pi * ph) + 0.12 * np.sin(10 * np.pi * ph); return lp(x, 2200) * env(t, d, 0.15, 0.35)
BEAT = 60 / 84; BAR = BEAT * 4
CH = [[45, 52, 57, 60], [46, 53, 58, 62], [43, 50, 55, 59], [45, 52, 57, 64]]   # Am, Bb, G, Am(add9)
# sections: (a, b, drum, pizz, celesta, pad)
SECT = [(0, 3.3, 2, 1, 1, 1), (3.3, 16.3, 0, 1, 1, 1), (16.3, 18.4, 1, 1, 0, 1), (18.4, 26.2, 0, 1, 1, 1), (26.2, 26.62, 0, 0, 0, 0), (26.62, 28.36, 0, 0, 0, 1),
        (28.36, 34.0, 1, 1, 1, 1), (34.0, 41.84, 0, 1, 1, .8), (41.84, 46.4, 0, 0, 1, 1), (46.4, 47.6, 0, 0, 0, .3), (47.6, 51.84, 2, 1, 0, 1), (51.84, 53.62, 0, 0, 1, .6), (53.62, DUR + 1, 1, 1, 1, 1)]
mus = mk()
for (a, b, dr, pz, ce, pg) in SECT:
    t0 = a
    while t0 < b - 1e-6:
        bi = int(t0 / BAR + 1e-6); c = CH[bi % 4]; end = min((bi + 1) * BAR, b); d = end - t0
        if pg: add(mus, glassharm(note(c[2]), d + 0.6), t0, .05 * pg, -.3); add(mus, glassharm(note(c[3]), d + 0.6), t0, .04 * pg, .3)
        step = BEAT / 2; j = int(np.ceil((t0 - bi * BAR) / step - 1e-6)); tt = bi * BAR + j * step
        while tt < end - 1e-6:
            if pz and j % 4 in (0, 3): add(mus, pizz(note(c[0] - 12 + (7 if j % 8 == 3 else 0))), tt, .3)
            if ce and j % 2 == 0: m = c[[1, 2, 3, 2, 3, 1, 2, 3][(j // 2) % 8]] + 24; add(mus, celesta(note(m)), tt, .07, -.4 + ((j * 3) % 5) / 5)
            if dr and j % 8 in (0, 5): add(mus, framedrum(), tt, .28 if dr == 2 else .17)
            if dr == 2 and j % 2 == 1: add(mus, hp(noise(0.05), 6000) * np.exp(-T(0.05) * 80), tt, .03, .4)
            tt += step; j += 1
        t0 = (bi + 1) * BAR
# clarinet melody in the forest and over the mountain
for (t, m, d) in [(28.6, 64, 1.4), (30.0, 62, 0.7), (30.7, 60, 1.4), (32.2, 59, 1.6), (42.0, 69, 1.8), (43.9, 67, 0.9), (44.8, 64, 1.6), (54.0, 64, 1.4), (55.5, 62, 0.8), (56.3, 60, 2.2)]:
    add(mus, clarinet(note(m - 12), d), t, .1, .1)
# end fade into the loop
fo = np.ones(N); i0 = int((DUR - 0.8) * SR); fo[i0:] = np.linspace(1, 0.35, N - i0); mus *= fo[:, None]
mus = np.stack([verb(mus[:, 0])[:N], verb(mus[:, 1])[:N]], 1) * 0.6

# ---------------- stings (hits on cuts / reveals)
st = mk()
def boom(d=1.6): t = T(d); f = 48 * (1 + 0.7 * np.exp(-t * 10)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.5) + 0.4 * lp(noise(d), 300) * np.exp(-t * 6))
def stamp(): t = T(0.4); return (lp(noise(0.4), 900) * np.exp(-t * 28) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18)) * 1.2
def riser(d): t = T(d); f = 200 * np.exp(np.log(12) * t / d); x = bp(noise(d), 300, 5000) * (t / d) ** 2 + 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 3; return x
add(st, boom(), 0, 1.0); add(st, boom(1.2), 58.35, 0.45)
for t in [5.12, 13.64, 47.66]: add(st, stamp(), t, 0.9)
add(st, boom(1.0), 7.75, 0.5); add(st, boom(1.0), 49.7, 0.5); add(st, boom(1.0), 30.76, 0.35)
add(st, riser(1.7), 26.65, 0.55); add(st, boom(2.0), 28.36, 0.6)

# ---------------- foley
fo_ = mk()
def clink(f=2400, d=1.2): t = T(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (4 + 3 * k)) / k for k in (1, 2.71, 5.1)); return x * np.minimum(1, t / 0.0005)
def rimhum(f, d): t = T(d); return np.sin(2 * np.pi * f * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t)) * env(t, d, 0.4, 0.5)
def slosh(d=0.8): t = T(d); return bp(noise(d), 200, 1400) * np.abs(np.sin(np.pi * t / d)) ** 1.5 * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))
def bubbles(d, rate=14):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * rate)):
        t0 = rng.uniform(0, d - 0.06); f = rng.uniform(500, 1600); tt = T(0.05); b = np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * tt / 0.05)) / SR) * np.exp(-tt * 70); i = int(t0 * SR); x[i:i + len(b)] += b
    return x
def whoosh(d, lo=300, hi=3000):
    n = 8; L = int(d * SR) // n; x = rng.standard_normal(L * n)
    y = np.concatenate([bp(x[k * L:(k + 1) * L], lo + (hi - lo) * k / n, lo + (hi - lo) * k / n + 600) for k in range(n)])
    return y * np.sin(np.pi * np.arange(L * n) / (L * n))
def scrape(d): t = T(d); return bp(noise(d), 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * t) ** 2) * env(t, d, 0.05, 0.15)
def click(f=3000): t = T(0.03); return bp(noise(0.03), f * 0.7, f * 1.3) * np.exp(-t * 200)
def tick(): t = T(0.04); return (np.sin(2 * np.pi * 2600 * t) + 0.5 * bp(noise(0.04), 2000, 6000)) * np.exp(-t * 160)
def woodping(f): t = T(0.5); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.9 * t) * np.exp(-t * 20)) * np.exp(-t * 9)
def hiss(d): t = T(d); return bp(noise(d), 1500, 6000) * env(t, d, 0.2, 0.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.6 * t))
def flick(): t = T(0.25); return bp(noise(0.25), 3000, 8000) * (np.sin(2 * np.pi * 28 * t) > 0) * np.exp(-t * 10)
def wind(d, lo=150, hi=900): t = T(d); return bp(noise(d), lo, hi) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t + 1)) * env(t, d, 0.4, 0.4)
def bird(f=3200): t = T(0.35); fm = f * (1 + 0.25 * np.sin(2 * np.pi * 14 * t)); return np.sin(2 * np.pi * np.cumsum(fm) / SR) * np.sin(np.pi * t / 0.35) ** 2
def insects(d): t = T(d); return bp(noise(d), 4500, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t) ** 8)
def drip(): t = T(0.3); f = 900 * (1 + 1.4 * t / 0.3); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25)
def hum(d, f=110): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3.02 * f * t)) * env(t, d, 0.3, 0.4)
# museum: glass + liquid at the start
add(fo_, clink(2600), 0.0, 0.5, .2); add(fo_, rimhum(880, 3.3), 0.0, 0.05); add(fo_, slosh(1.2), 0.4, 0.25); add(fo_, bubbles(3.0, 8), 0.2, 0.05)
add(fo_, whoosh(1.4), 3.3, 0.35, -.3); add(fo_, clink(3100, 0.8), 6.12, 0.3, .3); add(fo_, click(1800), 9.8, 0.6)
add(fo_, scrape(1.2), 10.2, 0.07, -.2); add(fo_, clink(1900, 0.9), 12.3, 0.18)
add(fo_, scrape(1.3), 14.9, 0.18, .2); add(fo_, clink(2200, 1.0), 16.15, 0.3, .2)
# fifty years: clock ticks speeding up with the counter
tt = 16.4; k = 0
while tt < 18.0: add(fo_, tick(), tt, 0.3, (-1) ** k * 0.3); tt += max(0.045, 0.24 * (1 - (tt - 16.4) / 1.6) ** 1.5); k += 1
add(fo_, clink(3500, 1.4), 18.0, 0.25)
add(fo_, rimhum(1320, 2.0), 21.2, 0.06); add(fo_, rimhum(1760, 1.6), 21.8, 0.04)
for i, t in enumerate([24.6, 24.9, 25.2]): add(fo_, woodping(180 + 20 * i), t, 0.35, -.4 + .3 * i)
add(fo_, clink(2900, 1.2), 25.45, 0.3, .3)
add(fo_, bubbles(1.7, 40), 26.65, 0.12); add(fo_, slosh(1.4), 26.9, 0.3); add(fo_, whoosh(0.9, 800, 5000), 27.85, 0.35)
# cloud forest ambience (and again for the question)
for (a, b) in [(28.2, 34.1), (51.7, 53.75)]:
    d = b - a; add(fo_, insects(d) * env(T(d), d, 0.3, 0.3), a, 0.03); add(fo_, wind(d, 200, 700), a, 0.05)
    for _ in range(int(d * 1.2)): add(fo_, bird(rng.uniform(2500, 4200)), rng.uniform(a, b - 0.4), 0.05, rng.uniform(-.8, .8))
    for _ in range(int(d * 0.8)): add(fo_, drip(), rng.uniform(a, b - 0.3), 0.1, rng.uniform(-.6, .6))
add(fo_, hiss(3.0), 28.6, 0.05); add(fo_, hiss(2.0), 51.9, 0.06)
for t in [29.6, 32.4, 52.0, 52.9]: add(fo_, flick(), t, 0.12, .2)
for i, t in enumerate([30.8, 31.26, 31.62, 31.98, 32.34, 32.7]): add(fo_, woodping(260 * 2 ** (i / 12 * 2)), t, 0.4, -.5 + i * .2)
# measurements: 50 pencil clicks following the counter (eo 34.4 → 36.2)
prev = 0
for i in range(1, 51):
    u = 1 - (1 - i / 50) ** (1 / 3); t = 34.4 + 1.8 * u; add(fo_, click(2500 + 300 * (i % 3)), t, 0.18, rng.uniform(-.4, .4))
add(fo_, scrape(0.5), 34.05, 0.1)
add(fo_, hum(5.0, 98), 36.75, 0.12); add(fo_, hum(5.0, 147), 36.75, 0.05)
for i in range(4): add(fo_, celesta(note(81 + [0, 3, 7, 12][i]), 1.2), 38.5 + i * 0.18, 0.22, -.3 + i * .2)
add(fo_, wind(4.7, 300, 1600), 41.84, 0.12); add(fo_, rimhum(660, 2.4), 43.1, 0.05)
add(fo_, wind(5.4, 120, 600), 46.5, 0.12); add(fo_, hum(3.2, 55), 48.4, 0.1)
add(fo_, clink(2600), 53.62, 0.4, -.2); add(fo_, rimhum(880, 5.5), 53.8, 0.035); add(fo_, slosh(1.0), 57.6, 0.15)
def norm(x, pk=0.9): return x * pk / (np.abs(x).max() + 1e-9)
for name, b in [('music', mus), ('stings', st), ('foley', fo_)]: wavfile.write(f'{name}.wav', SR, (norm(b) * 32767).astype(np.int16))
print('ok')
