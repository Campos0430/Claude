import numpy as np
from scipy import signal
from scipy.io import wavfile

# «Buitre rey» — score (see below): "Devonian riverbank" in D minor (Dorian), 84 bpm: bowed low strings (detuned saws, slow bow), frame-drum/taiko pulse,
# a bone-flute-like sine lead with breath; museum section: plucked harpsichord-ish arpeggios over a dark pad. Foley synced to the picture:
# chitin leg clicks from the gait code, pincer snaps, guitar landing + open strum, river and wind, stone slabs, paper, counters, ghost shimmer.
SR = 48000; DUR = 58.8; N = int(SR * DUR); rng = np.random.default_rng(81)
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
# «Buitres de la selva con ADN de cachalote» — score: Costa Rican rainforest palette in A minor (Dorian), 96 bpm:
# marimba (wooden bars, modal synthesis), bass marimba, shaker, low log drum; DNA-wall section: muted marimba arpeggios + sequencer blips;
# foley synced to the picture: surf, rainforest bed, wing beats, cotton swab, cage, flies, tile pops, counters, stamp, feather flutter.
def saw(f, t, det=0.0): ph = (f * (1 + det)) * t; return 2 * (ph - np.floor(ph + 0.5))
def marimba(f, d=1.2, bright=1.0):
    t = T(d); x = np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) + 0.35 * bright * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 14) + 0.12 * bright * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 30)
    x += 0.25 * bp(noise(d), 800, 3000) * np.exp(-t * 120); return x * np.minimum(1, t / 0.002)
_M = {}
def mn(m, d=1.2, b=1.0):
    k = (m, d, b)
    if k not in _M: _M[k] = marimba(note(m), d, b)
    return _M[k]
def logdrum(f=80, d=0.6): t = T(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-t * 30))) / SR) * np.exp(-t * 9) + 0.15 * lp(noise(d), 500) * np.exp(-t * 40)
def shaker(d=0.09): t = T(d); return hp(noise(d), 5000) * env(t, d, 0.015, 0.05)
def pad(f, d): t = T(d); return lp(saw(f, t) + saw(f, t, 0.006) + saw(f * 1.5, t, -0.004) * 0.5, 700) * env(t, d, 1.0, 1.0)
def blip(f, d=0.12): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 30) * np.minimum(1, t / 0.002)
BPM = 96; B = 60 / BPM; BAR = 4 * B
CH = [[45, 57, 60, 64], [43, 55, 59, 62], [41, 53, 57, 60], [43, 55, 59, 64]]   # Am  G  F  G
PAT = [0, 2, 1, 3, 2, 1, 3, 2]
TILES = (17.94, 28.56); RISE = (28.56, 30.86)
mus = mk(); bi = 0; t = 0.0
while t < DUR:
    c = CH[bi % 4]; tiles = TILES[0] <= t < TILES[1]; rise = RISE[0] - BAR * 0.5 <= t < RISE[1]
    if not rise:
        add(mus, mn(c[0] - 12 + 12, 1.6, 0.5), t, .45, -.1); add(mus, mn(c[0] + 12 - 12, 1.6, 0.5), t + 2 * B, .3, -.1)
        for q in range(8):
            tq = t + q * B / 2; m = c[1 + PAT[q] % 3] + (12 if PAT[q] == 3 else 0)
            if tiles: add(mus, mn(m + 12, 0.35, 0.6), tq, .16, -.4 + .1 * q); add(mus, blip(note(m + 24), 0.1), tq + B / 4, .05, .4)
            else: add(mus, mn(m, 1.0), tq, .2 if q % 2 == 0 else .14, -.35 + .1 * q)
            add(mus, shaker(), tq + B / 4, .07, .3); add(mus, shaker(0.05), tq, .04, -.3)
        for q in range(4): add(mus, logdrum(70 if q % 2 == 0 else 95), t + q * B, .45 if q == 0 else .25)
        if tiles: add(mus, pad(note(c[0]), BAR + 0.8), t, .12)
        elif bi % 2 == 1 and t > 4.6: add(mus, mn(c[3] + 12, 1.4), t + B * 2.5, .14, .35); add(mus, mn(c[2] + 12, 1.4), t + B * 3, .12, .35)
    t += BAR; bi += 1
i0, i1 = int(28.3 * SR), int(30.86 * SR); mus[i0:i1] *= np.linspace(1, 0.0, i1 - i0)[:, None] ** 0.6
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
for c in [1.9, 4.68, 7.84, 12.08, 14.12, 17.94, 34.3, 45.62, 50.32, 52.74]: add(st, whoosh(0.45, 400, 4000), c - 0.22, 0.35, rng.uniform(-.3, .3))
add(st, riser(2.2), 28.6, 0.35); add(st, boom(1.8), 30.86, 0.8)
add(st, stampS(), 40.22, 0.9); add(st, boom(1.2), 40.22, 0.45)
# ---------------- foley
fl = mk()
def surf(d): t = T(d); w = 0.55 + 0.45 * np.sin(2 * np.pi * t / 6.5 - 1.2) ** 2; return (lp(noise(d), 900) * w + 0.4 * bp(noise(d), 2000, 7000) * w ** 3) * env(t, d, 0.05, 0.3)
def wind(d, lo=150, hi=900): t = T(d); return bp(noise(d), lo, hi) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.21 * t + 1)) * env(t, d, 0.2, 0.3)
def insects(d): t = T(d); return bp(noise(d), 4500, 7500) * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t) ** 8) * 0.6 * env(t, d, 0.2, 0.2)
def birdcall(f=2200, d=0.35): t = T(d); fr = f * (1 + 0.25 * np.sin(2 * np.pi * 9 * t)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(t, d, 0.02, 0.15)
def forest(a, b, g=0.2):
    d = b - a; add(fl, insects(d), a, g * 0.5); add(fl, wind(d, 200, 1200), a, g * 0.6)
    k = a + 0.3
    while k < b - 0.4: add(fl, birdcall(rng.uniform(1600, 3200), rng.uniform(0.2, 0.4)), k, g * 0.25, rng.uniform(-.8, .8)); k += rng.uniform(0.6, 1.6)
def flap(g=0.5): t = T(0.28); return lp(noise(0.28), 700) * np.sin(np.pi * t / 0.28) ** 2 * g + 0.3 * bp(noise(0.28), 1500, 4000) * np.sin(np.pi * t / 0.28) ** 4 * g
def rub(d=0.3): t = T(d); return bp(noise(d), 1500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * env(t, d, 0.03, 0.08)
def clink(f=1900): t = T(0.5); return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.71 * t) + 0.3 * np.sin(2 * np.pi * f * 5.1 * t)) * np.exp(-t * 9)
def buzz(d): t = T(d); f = 220 + 30 * np.sin(2 * np.pi * 3.1 * t) + 20 * np.sin(2 * np.pi * 7.3 * t); return bp(saw(1, np.cumsum(f) / SR), 200, 3000) * (0.6 + 0.4 * np.sin(2 * np.pi * 1.3 * t)) * env(t, d, 0.2, 0.2)
def tick(): t = T(0.03); return (np.sin(2 * np.pi * 3000 * t) + 0.5 * bp(noise(0.03), 2000, 6000)) * np.exp(-t * 180)
def pop(f=600): t = T(0.1); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * np.exp(-t * 50))) / SR) * np.exp(-t * 35)
def shimmer(d, base=88):
    x = np.zeros(int(d * SR) + SR)
    for k in range(int(d * 14)):
        tt = k / 14; m = base + [0, 3, 7, 10, 12, 15][k % 6]; s = T(0.9); y = np.sin(2 * np.pi * note(m) * s) * np.exp(-s * 5); i = int(tt * SR); x[i:i + len(y)] += y * 0.5
    return x
def chime(m): return mn(m, 1.5) * 0.7 + mn(m + 7, 1.5) * 0.4
# beds: surf on beach shots, forest on perch/forest shots, pasture wind
for a, b in [(0, 1.9), (30.86, 45.62), (52.74, DUR)]: add(fl, surf(b - a), a, 0.3); add(fl, wind(b - a, 300, 1500), a, 0.1)
for a, b in [(1.9, 4.68), (14.12, 17.94), (50.32, 52.74), (12.08, 14.12)]: forest(a, b, 0.22)
add(fl, wind(7.4, 100, 1300), 4.68, 0.35); forest(4.68, 12.08, 0.12)
add(fl, wind(4.7, 200, 900), 45.62, 0.25)
# swab: touch at 2.38, helix shimmer; second swab at 15.35
add(fl, rub(0.35), 2.33, 0.35); add(fl, shimmer(1.6, 86), 2.4, 0.13); add(fl, whoosh(0.4, 1500, 5000), 1.95, 0.12)
add(fl, whoosh(0.45, 1500, 5000), 14.9, 0.1); add(fl, rub(0.45), 15.33, 0.35); add(fl, rub(0.3), 16.55, 0.2)
# wing beats in the flight shot (flap while u < 1.2, phase 5.5 t: downstroke peaks)
k = np.ceil(4.68 * 5.5 / (2 * np.pi))
while True:
    tt = (2 * np.pi * k - np.pi / 2) / 5.5; k += 1
    if tt > 5.95: break
    if tt > 4.68: add(fl, flap(0.8), tt - 0.1, 0.55)
add(fl, whoosh(1.2, 300, 1800), 6.0, 0.15)
# 45 counter
for i in range(24): add(fl, tick(), 9.5 + 1.0 * (i / 24) ** 0.8, 0.12)
add(fl, pop(560), 11.1, 0.2)
# trap: cage clink, flies
add(fl, clink(1900), 12.1, 0.12); add(fl, clink(2350), 12.18, 0.07, .3); add(fl, buzz(2.0), 12.1, 0.08, -.2)
# DNA wall: tiles pop in (18.8 + i·0.022), counter, highlights
for i in range(0, 86, 2): add(fl, blip(1200 + 18 * i, 0.06), 18.8 + i * 0.022, 0.08, -.5 + i / 86)
for i in range(24): add(fl, tick(), 20.15 + 1.15 * (i / 24) ** 0.8, 0.1)
for tt, m in [(22.2, 81), (24.04, 79), (25.2, 84)]: add(fl, chime(m), tt, 0.2)
for tt, f in [(26.5, 700), (27.42, 620), (28.28, 760)]: add(fl, pop(f), tt, 0.22)
add(fl, shimmer(1.6, 93), 29.2, 0.1)
# beach markers / pills
for tt, f in [(32.8, 560), (35.1, 680), (36.0, 600), (37.3, 520), (43.3, 600), (46.8, 600), (52.76, 600), (55.9, 700)]: add(fl, pop(f), tt, 0.18)
# hop with half-open wings (41–45.6): flutter at sin(9 t) peaks
tt = 41.0
while tt < 45.5: add(fl, flap(0.4), tt, 0.25, .2); tt += 2 * np.pi / 9 * 2
# 100 % counter, cow DNA
for i in range(24): add(fl, tick(), 46.0 + 1.2 * (i / 24) ** 0.8, 0.1)
add(fl, chime(76), 48.45, 0.2)
# question chips
for i in range(4): add(fl, pop(520 + 90 * i), 50.9 + i * 0.18, 0.18)
def norm(x, pk=0.9): return x * pk / (np.abs(x).max() + 1e-9)
for name, b in [('music', mus), ('stings', st), ('foley', fl)]: wavfile.write(f'{name}.wav', SR, (norm(b) * 32767).astype(np.int16))
print('ok')
