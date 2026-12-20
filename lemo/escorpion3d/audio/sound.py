import numpy as np
from scipy import signal
from scipy.io import wavfile

# «Praearcturus» — score: "Devonian riverbank" in D minor (Dorian), 84 bpm: bowed low strings (detuned saws, slow bow), frame-drum/taiko pulse,
# a bone-flute-like sine lead with breath; museum section: plucked harpsichord-ish arpeggios over a dark pad. Foley synced to the picture:
# chitin leg clicks from the gait code, pincer snaps, guitar landing + open strum, river and wind, stone slabs, paper, counters, ghost shimmer.
SR = 48000; DUR = 58.6; N = int(SR * DUR); rng = np.random.default_rng(80)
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
def verb(x, n=8, d0=0.033, fb=0.55, lpf=4500):
    out = np.concatenate([x, np.zeros(int(SR * 2.0))]); y = x.copy()
    for k in range(1, n + 1):
        y = lp(y, lpf) * fb; i = int(d0 * SR * k * (1 + 0.29 * (k % 3))); out[i:i + len(y)] += y * (0.7 if k % 2 else -0.7)
    return out
# ---------------- instruments
def saw(f, t, det=0.0): ph = (f * (1 + det)) * t; return 2 * (ph - np.floor(ph + 0.5))
def cello(f, d, a=0.35):
    t = T(d); v = 1 + 0.004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.6)
    x = saw(f, t * v) + saw(f, t * v, 0.003) * 0.7 + saw(f / 2, t, -0.002) * 0.4
    x = lp(x, 900 + 500 * np.minimum(1, t / 0.5).mean()); x = lp(x, 1400)
    return x * env(t, d, a, 0.5) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.7 * t))
def drum(f=70, d=0.7): t = T(d); fr = f * (1 + 1.2 * np.exp(-t * 25)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 6) + 0.25 * lp(noise(d), 600) * np.exp(-t * 30)
def rim(): t = T(0.08); return bp(noise(0.08), 800, 3000) * np.exp(-t * 60)
def flute(f, d):
    t = T(d); vib = 1 + 0.006 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.4)
    x = np.sin(2 * np.pi * np.cumsum(f * vib) / SR) + 0.15 * np.sin(2 * np.pi * np.cumsum(2 * f * vib) / SR) + 0.12 * bp(noise(d), f * 0.8, f * 2.5)
    return x * env(t, d, 0.12, 0.35)
def harp(f, d=0.9):  # bright Karplus pluck (harpsichord-ish)
    n = int(d * SR); L = max(2, int(SR / f)); buf = rng.uniform(-1, 1, L); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % L]; buf[i % L] = 0.5 * (buf[i % L] + buf[(i + 1) % L]) * 0.997
    t = T(d); return hp(out, 200) * np.exp(-t * 3)
_H = {}
def hn(m, d=0.9):
    if (m, d) not in _H: _H[(m, d)] = harp(note(m), d)
    return _H[(m, d)]
def pad(f, d): t = T(d); return lp(saw(f, t) + saw(f, t, 0.006) + saw(f * 1.5, t, -0.004) * 0.5, 600) * env(t, d, 1.2, 1.2)
BPM = 84; B = 60 / BPM; BAR = 4 * B
CH = [[38, 50, 53, 57], [36, 48, 52, 55], [34, 46, 50, 53], [36, 48, 52, 57]]   # Dm  C  Bb  C(add6)
MEL = [62, 65, 67, 69, 67, 65, 64, 62, 60, 62, 65, 64]
MUSEUM = (23.98, 44.68); WHIP = (22.24, 23.98)
mus = mk(); bi = 0; t = 0.0
while t < DUR:
    c = CH[bi % 4]; mus_sec = MUSEUM[0] <= t < MUSEUM[1]
    if WHIP[0] - BAR < t < WHIP[1]: pass
    if not mus_sec and not (WHIP[0] <= t < WHIP[1]):
        add(mus, cello(note(c[0]), BAR + 0.6), t, .22, -.2); add(mus, cello(note(c[2] - 12), BAR + 0.6, 0.6), t, .12, .25)
        for q in range(4):
            tq = t + q * B; add(mus, drum(62 if q % 2 == 0 else 78, 0.7), tq, .55 if q == 0 else .3)
            add(mus, rim(), tq + B * 0.5, .12, rng.uniform(-.4, .4))
            if q == 3: add(mus, drum(90, 0.4), tq + B * 0.75, .18)
        if bi % 2 == 1 and t > 6: m = MEL[(bi * 3) % 12]; add(mus, flute(note(m), B * 1.5), t, .07, .3); add(mus, flute(note(MEL[(bi * 3 + 1) % 12]), B * 2.2), t + B * 1.5, .07, .3)
    elif mus_sec:
        add(mus, pad(note(c[0]), BAR + 1.0), t, .16)
        for q in range(8):
            tq = t + q * B / 2; m = [c[1], c[2], c[3], c[2] + 12][q % 4] + (12 if q >= 4 else 0)
            add(mus, hn(m), tq, .1, -.35 + .1 * q)
        add(mus, drum(55, 1.0), t, .25)
    t += BAR; bi += 1
# hard stop for the whip, a riser into the drawer
i0, i1 = int(22.1 * SR), int(23.98 * SR); mus[i0:i1] *= np.linspace(1, 0.0, i1 - i0)[:, None] ** 0.5
mus = np.stack([verb(mus[:, 0])[:N], verb(mus[:, 1])[:N]], 1) * 0.75
# ---------------- stings
st = mk()
def boom(d=1.6): t = T(d); f = 45 * (1 + 0.9 * np.exp(-t * 9)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6) + 0.45 * lp(noise(d), 280) * np.exp(-t * 6)
def whoosh(d, lo=300, hi=3000):
    n = 8; L = int(d * SR) // n; x = rng.standard_normal(L * n)
    y = np.concatenate([bp(x[k * L:(k + 1) * L], lo + (hi - lo) * k / n, lo + (hi - lo) * k / n + 600) for k in range(n)])
    return y * np.sin(np.pi * np.arange(L * n) / (L * n))
def riser(d): t = T(d); f = 120 * (10 ** (t / d)); return (0.4 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * bp(noise(d), 1500, 7000) * (t / d)) * (t / d) ** 1.5
def stampS(): t = T(0.4); return (lp(noise(0.4), 900) * np.exp(-t * 28) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18)) * 1.2
add(st, boom(), 0, 1.0)
for c in [3.06, 6.6, 14.1, 18.8, 44.68, 49.28, 52.44]: add(st, whoosh(0.45, 400, 4000), c - 0.22, 0.35, rng.uniform(-.3, .3))
add(st, riser(1.7), 22.28, 0.35); add(st, whoosh(1.2, 300, 5000), 22.6, 0.3); add(st, boom(1.8), 23.98, 0.8)
add(st, stampS(), 5.5, 0.85); add(st, stampS(), 41.8, 0.9); add(st, boom(1.2), 41.8, 0.45); add(st, boom(1.0), 26.7, 0.35); add(st, boom(1.0), 14.1, 0.3)
# ---------------- foley
fl = mk()
def click(g=1.0, f0=2500): t = T(0.04); return (bp(noise(0.04), f0, min(f0 * 3.2, 20000)) * np.exp(-t * 160) + 0.5 * bp(noise(0.04), 300, 900) * np.exp(-t * 80)) * g
def thud(f=140, d=0.25): t = T(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + np.exp(-t * 40))) / SR) * np.exp(-t * 22) + 0.3 * lp(noise(d), 800) * np.exp(-t * 40)
def clack(f=1700): t = T(0.07); return bp(noise(0.07), 1000, 5000) * np.exp(-t * 80) + 0.5 * np.sin(2 * np.pi * f * t) * np.exp(-t * 60)
def stone(): t = T(0.18); return (bp(noise(0.18), 400, 3500) * np.exp(-t * 35) + 0.6 * np.sin(2 * np.pi * 620 * t) * np.exp(-t * 40) + 0.4 * np.sin(2 * np.pi * 1530 * t) * np.exp(-t * 55))
def paper(d=0.25): t = T(d); return bp(noise(d), 1500, 9000) * (rng.random(int(d * SR)) < 0.3) * env(t, d, 0.02, 0.08)
def scratch(d): t = T(d); return bp(noise(d), 2500, 7000) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * env(t, d, 0.03, 0.08)
def wind(d, lo=150, hi=900): t = T(d); return bp(noise(d), lo, hi) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.21 * t + 1)) * env(t, d, 0.3, 0.3)
def river(d): t = T(d); x = lp(noise(d), 700) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.37 * t)) + 0.35 * bp(noise(d), 1500, 5000) * (rng.random(int(d * SR)) < 0.02); return x * env(t, d, 0.2, 0.2)
def tick(): t = T(0.03); return (np.sin(2 * np.pi * 3000 * t) + 0.5 * bp(noise(0.03), 2000, 6000)) * np.exp(-t * 180)
def pop(f=600): t = T(0.1); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * np.exp(-t * 50))) / SR) * np.exp(-t * 35)
def shimmer(d, base=88):
    x = np.zeros(int(d * SR) + SR)
    for k in range(int(d * 14)):
        tt = k / 14; m = base + [0, 3, 7, 10, 12, 15][k % 6]; s = T(0.9); y = np.sin(2 * np.pi * note(m) * s) * np.exp(-s * 5); i = int(tt * SR); x[i:i + len(y)] += y * 0.5
    return x
def strum(t0, g=0.5):
    for k, m in enumerate([40, 45, 50, 55, 59, 64]): add(fl, hn(m + 4, 2.5), t0 + k * 0.022, g * 0.6, -.3 + .12 * k)
def creak(d): t = T(d); f = 180 + 60 * np.sin(2 * np.pi * 1.5 * t); return bp(saw(1, np.cumsum(f) / SR) , 300, 2500) * env(t, d, 0.05, 0.1) * 0.5
# leg clicks from the gait code: touchdown when ((τ/period + ph) mod 1) wraps to 0 (stance start)
PERIOD = 0.62
LEGPH = [(((i % 2) == 0) == (s > 0) and 0 or 0.5) + i * 0.06 for i in range(4) for s in (-1, 1)]
def legs(a, b, toff, g=0.3, sc=1.0, f0=2500):
    for ph in LEGPH:
        k = np.ceil(((a * sc) + toff) / PERIOD + ph)
        while True:
            tau = (k - ph) * PERIOD - toff; t = tau / sc
            if t >= b: break
            if t >= a: add(fl, click(rng.uniform(0.6, 1.0), f0 * rng.uniform(0.8, 1.2)), t, g, rng.uniform(-.3, .3))
            k += 1
legs(0.0, 3.06, 50); legs(3.06, 5.45, 50, 0.2); legs(44.68, 49.28, 0, 0.2); legs(56.0, DUR, 50 - DUR)
legs(15.9, 17.3, 0, 0.08, 1.6, 5000)
# river + wind beds on the riverbank shots
for a, b, g in [(0, 23.98, 0.16), (44.68, DUR, 0.16)]: add(fl, river(b - a), a, g); add(fl, wind(b - a, 120, 700), a, g * 0.8)
add(fl, wind(7.5, 100, 1200), 6.6, 0.35)   # aerial
# guitar lands at ~1.75 and rings an open strum
add(fl, whoosh(0.5, 600, 3000), 1.25, 0.15); add(fl, thud(110, 0.3), 1.74, 0.35); strum(1.76, 0.55)
# woodlouse pops in
add(fl, pop(300), 5.45, 0.4); add(fl, click(1.0, 900), 5.46, 0.3)
# counters
for i in range(20): add(fl, tick(), 6.7 + 1.5 * (i / 20) ** 0.8, 0.12)
for i in range(20): add(fl, tick(), 32.8 + 1.8 * (i / 20) ** 0.8, 0.12)
# measuring brackets
add(fl, scratch(0.6), 15.2, 0.18); add(fl, clack(), 15.85, 0.25); add(fl, scratch(0.5), 20.4, 0.18); add(fl, clack(), 20.95, 0.25)
add(fl, pop(700), 16.08, 0.18)
# pincer snaps in the close-up: movable finger closes when sin(2.1 t + s) = −1
for s in (-1, 1):
    k = 0
    while True:
        t = (-np.pi / 2 - s + 2 * np.pi * k) / 2.1; k += 1
        if t > 22.24: break
        if t > 18.8: add(fl, clack(rng.uniform(1500, 2100)), t, 0.4, 0.3 * s); add(fl, click(1.0, 1800), t, 0.3)
# museum: room tone, stones, paper, pen, ghosts, drawer
add(fl, lp(noise(20.7), 300) * 0.3, 23.98, 0.25)
add(fl, creak(0.8), 24.0, 0.2); add(fl, stone(), 24.4, 0.35); add(fl, stone(), 25.9, 0.35, .2); add(fl, stone(), 26.12, 0.25, -.2)
add(fl, paper(0.3), 26.7, 0.35); add(fl, scratch(1.0), 29.5, 0.2)
add(fl, shimmer(1.4, 81), 30.9, 0.12)
add(fl, creak(1.0), 32.75, 0.2)
add(fl, shimmer(2.4, 88), 37.0, 0.12)
add(fl, paper(0.2), 41.85, 0.3); add(fl, thud(200, 0.2), 42.08, 0.3)
# cards / pops
for t0, f in [(9.6, 640), (11.56, 560), (14.12, 600), (18.82, 620), (26.7, 700), (36.5, 560), (42.8, 760), (46.02, 600), (47.3, 720), (49.3, 640), (51.15, 820), (51.45, 520), (52.46, 600), (55.6, 700)]: add(fl, pop(f), t0, 0.2)
# palps raise in the question shot: chitin rattle
for k in range(6): add(fl, click(0.8, 1500), 49.3 + k * 0.05, 0.15)
def norm(x, pk=0.9): return x * pk / (np.abs(x).max() + 1e-9)
for name, b in [('music', mus), ('stings', st), ('foley', fl)]: wavfile.write(f'{name}.wav', SR, (norm(b) * 32767).astype(np.int16))
print('ok')
