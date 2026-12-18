# «Miipʉvʉchi» — score: a "miniature" waltz-ish 3/4 in F major (pizzicato strings + celesta + soft marimba, upright bass), 104 bpm;
# night scenes switch to a low drone + glockenspiel pips; the fire gets a low timpani pulse. Foley synced to the picture:
# tiny paw patter from the trot code (PER = 0.2 s, offsets 0/.5/.5/0), sniffs and ultrasonic-ish chirps, leaf litter, coin fall + bounces
# (same formula as the code), ruler clack + measuring scratch, skull on velvet, mountain wind, crickets, a pip per batch of trap lights,
# counter ticks, power-down, 9 amber pings, scanner hum + sweep, DNA chimes, stamps, fire whoomp + crackle, pops for the cards.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 59.4; N = int(SR * DUR); rng = np.random.default_rng(77)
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
def verb(x, n=7, d0=0.029, fb=0.5, lpf=5000):
    out = np.concatenate([x, np.zeros(int(SR * 1.6))]); y = x.copy()
    for k in range(1, n + 1):
        y = lp(y, lpf) * fb; i = int(d0 * SR * k * (1 + 0.29 * (k % 3))); out[i:i + len(y)] += y * (0.7 if k % 2 else -0.7)
    return out
# ---------------- instruments
def pizz(f, d=0.5):  # Karplus-Strong plucked string
    n = int(d * SR); L = max(2, int(SR / f)); buf = rng.uniform(-1, 1, L); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % L]; buf[i % L] = 0.5 * (buf[i % L] + buf[(i + 1) % L]) * 0.994
    t = T(d); return lp(out, 3500) * np.exp(-t * 6)
_PZ = {}
def pz(m, d=0.5):
    k = (m, d)
    if k not in _PZ: _PZ[k] = pizz(note(m), d)
    return _PZ[k]
def celesta(f, d=1.2): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 8)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.002)
def marimba(f, d=0.6): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 3.9 * f * t) * np.exp(-t * 30)) * np.exp(-t * 7) * np.minimum(1, t / 0.002)
def bass(f, d=0.6): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 4) * np.minimum(1, t / 0.01)
def glock(f, d=1.0): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2.76 * f * t)) * np.exp(-t * 4) * np.minimum(1, t / 0.001)
def drone(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 0.3 * np.sin(t)) + 0.25 * np.sin(4 * np.pi * f * t)) * env(t, d, 1.0, 1.0)
def timp(f=55, d=1.0): t = T(d); fr = f * (1 + 0.25 * np.exp(-t * 20)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 4) + 0.3 * lp(noise(d), 400) * np.exp(-t * 20)
BPM = 104; B = 60 / BPM; BAR = 3 * B
CH = [[41, 53, 57, 60], [46, 50, 53, 58], [36, 52, 55, 60], [41, 53, 57, 60], [38, 50, 53, 57], [46, 53, 58, 62], [36, 48, 55, 58], [41, 53, 57, 65]]  # F Bb C F Dm Bb C7 F
MEL = [72, 74, 76, 77, 76, 74, 72, 69, 70, 72, 74, 72, 77, 76, 74, 72]
NIGHT = [(25.2, 34.08)]; FIRE = [(47.3, 49.86)]; LABS = [(12.62, 14.72), (20.66, 25.2), (34.08, 38.82)]
def inside(t, L): return any(a <= t < b for a, b in L)
mus = mk(); t = 0.0; j = 0
while t < DUR:
    bi = int(t / BAR); c = CH[bi % 8]; pos = j % 3
    if inside(t, NIGHT):
        if pos == 0 and bi % 2 == 0: add(mus, drone(note(c[0] - 12) * 2, 2 * BAR + 0.5), t, .10)
        if pos == 0: add(mus, glock(note(c[2] + 24)), t, .04, -.4)
    elif inside(t, FIRE):
        add(mus, timp(note(c[0] - 12) * 2, 0.9), t, .35 if pos == 0 else .15)
        if pos == 0: add(mus, drone(note(c[0]) , BAR + 0.4), t, .06)
    else:
        lab = inside(t, LABS)
        if pos == 0: add(mus, bass(note(c[0] - 12) * 2 / 2 * 2), t, .32)
        else: add(mus, pz(c[1 + pos], 0.45), t, .16, -.25 + .25 * pos)
        if not lab:
            m = MEL[(j // 3 * 2 + pos // 2) % 16] if pos != 1 else None
            if m and bi % 4 != 3: add(mus, celesta(note(m)), t + (0.0 if pos == 0 else B * 0.5), .09, .3)
            if pos == 2: add(mus, marimba(note(c[3] + 12)), t + B * 0.5, .07, -.3)
        else:
            if pos == 0: add(mus, glock(note(c[2] + 24), 1.4), t, .05, .2)
    t += B; j += 1
for (a, b) in [(3.4, 3.58), (25.0, 25.2), (49.6, 49.86)]:
    i0, i1 = int(a * SR), int(b * SR); mus[i0:i1] *= np.linspace(1, 0.15, i1 - i0)[:, None]
mus = np.stack([verb(mus[:, 0])[:N], verb(mus[:, 1])[:N]], 1) * 0.7

# ---------------- stings (impacts, whooshes on cuts, stamps)
st = mk()
def boom(d=1.4): t = T(d); f = 50 * (1 + 0.8 * np.exp(-t * 10)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3) + 0.4 * lp(noise(d), 300) * np.exp(-t * 7)
def whoosh(d, lo=300, hi=3000):
    n = 8; L = int(d * SR) // n; x = rng.standard_normal(L * n)
    y = np.concatenate([bp(x[k * L:(k + 1) * L], lo + (hi - lo) * k / n, lo + (hi - lo) * k / n + 600) for k in range(n)])
    return y * np.sin(np.pi * np.arange(L * n) / (L * n))
def stampS(): t = T(0.4); return (lp(noise(0.4), 900) * np.exp(-t * 28) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18)) * 1.2
add(st, boom(), 0, 1.0)
for c in [3.58, 4.8, 8.92, 12.62, 14.72, 20.66, 25.2, 34.08, 35.64, 38.82, 43.42, 49.86, 53.68]: add(st, whoosh(0.45, 400, 4000), c - 0.22, 0.35, rng.uniform(-.3, .3))
add(st, boom(1.0), 14.72, 0.45); add(st, boom(1.2), 30.45, 0.5); add(st, stampS(), 37.7, 0.9); add(st, stampS(), 47.4, 0.8); add(st, boom(1.2), 47.35, 0.5)
add(st, boom(0.9), 26.92, 0.3)

# ---------------- foley
fl = mk()
def patter(g=1.0): t = T(0.05); return (bp(noise(0.05), 1800, 7000) * np.exp(-t * 120) + 0.4 * bp(noise(0.05), 400, 1500) * np.exp(-t * 90)) * g
def rustle(d): t = T(d); x = bp(noise(d), 1500, 8000) * (rng.random(int(d * SR)) < 0.08); return lp(x, 9000) * env(t, d, 0.05, 0.1)
def sniff(): t = T(0.09); return bp(noise(0.09), 2500, 9000) * np.sin(np.pi * t / 0.09) ** 2
def chirp(f0=6500): d = 0.07; t = T(d); f = f0 * (1 + 0.25 * np.sin(np.pi * t / d)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
def clink(f=4200, d=0.5): t = T(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (6 + 5 * i)) / (i + 1) for i, k in enumerate([1, 1.52, 2.31, 3.1])) * np.minimum(1, t / 0.0005)
def thud(f=140, d=0.25): t = T(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + np.exp(-t * 40))) / SR) * np.exp(-t * 22) + 0.3 * lp(noise(d), 800) * np.exp(-t * 40)
def clack(): t = T(0.06); return bp(noise(0.06), 1200, 5000) * np.exp(-t * 90) + 0.4 * np.sin(2 * np.pi * 1700 * t) * np.exp(-t * 70)
def scratch(d): t = T(d); return bp(noise(d), 2500, 7000) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * env(t, d, 0.03, 0.08)
def wind(d, lo=150, hi=900): t = T(d); return bp(noise(d), lo, hi) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t + 1)) * env(t, d, 0.4, 0.4)
def crickets(d):
    x = np.zeros(int(d * SR)); t = T(d)
    for f0, rate, ph in [(4300, 2.3, 0), (4700, 2.9, .4), (5200, 1.7, .8)]:
        gate = (np.sin(2 * np.pi * rate * t + ph) > 0.4) * (np.sin(2 * np.pi * 30 * t) > 0)
        x += np.sin(2 * np.pi * f0 * t) * gate * 0.3
    return lp(x, 8000) * env(t, d, 0.5, 0.5)
def pip(f=2400): t = T(0.06); return np.sin(2 * np.pi * f * t) * np.exp(-t * 60)
def tick(): t = T(0.03); return (np.sin(2 * np.pi * 3000 * t) + 0.5 * bp(noise(0.03), 2000, 6000)) * np.exp(-t * 180)
def powerdown(d, f0=420, f1=60): t = T(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, d, 0.05, 0.2)
def hum(d, f=110): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3.02 * f * t)) * env(t, d, 0.2, 0.3)
def sweep(d): t = T(d); f = 300 * (8 ** (t / d)); return 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, d, 0.05, 0.1) + 0.3 * bp(noise(d), 2000, 6000) * env(t, d, 0.05, 0.1)
def pop(f=600): t = T(0.1); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * np.exp(-t * 50))) / SR) * np.exp(-t * 35)
def crackle(d):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * 45)):
        i = rng.integers(0, len(x) - 300); x[i:i + 300] += bp(rng.standard_normal(300), 1500, 9000) * np.exp(-np.arange(300) / 40) * rng.uniform(0.3, 1)
    t = T(d); return x * env(t, d, 0.3, 0.3) + 0.6 * lp(noise(d), 200) * env(t, d, 0.4, 0.4)
def whoomp(d=1.2): t = T(d); return lp(noise(d), 700) * np.minimum(1, t / 0.05) * np.exp(-t * 2.5) * 1.5
# paw patter from the trot code: leg contact when (τ/PER + off) % 1 == 0, offsets (0, .5, .5, 0) → one diagonal pair every PER/2
PER = 0.2
def paws(a, b, tau0):
    k = np.ceil((a - tau0) / (PER / 2))
    while True:
        t = tau0 + k * PER / 2
        if t >= b: break
        if t >= a:
            add(fl, patter(rng.uniform(0.7, 1.0)), t, 0.35, rng.uniform(-.2, .2)); add(fl, patter(rng.uniform(0.5, 0.8)), t + 0.012, 0.25, rng.uniform(-.2, .2))
        k += 1
paws(0, 3.58, 0.0); paws(53.68, DUR, DUR)
add(fl, rustle(3.5), 0.0, 0.25); add(fl, rustle(5.6), 53.75, 0.22)
# sniffs and chirps in close shots
for (a, b) in [(3.6, 8.9), (38.9, 43.4), (49.9, 53.6)]:
    t = a + 0.2
    while t < b - 0.3:
        for q in range(rng.integers(3, 6)): add(fl, sniff(), t + q * 0.075, 0.18, .1)
        t += rng.uniform(0.7, 1.2)
for t in [4.05, 6.3, 40.2, 41.9, 50.6, 51.4, 57.5]: add(fl, chirp(rng.uniform(5500, 7500)), t, 0.07, rng.uniform(-.3, .3)); add(fl, chirp(rng.uniform(5500, 7500)), t + 0.09, 0.05)
# coin: falls at 4.95, lands at +0.52; bounce contacts where |sin(u*14)| = 0 → u = kπ/14, amplitude e^(-7u)
add(fl, whoosh(0.5, 2000, 6000), 4.95, 0.12)
for k in range(6):
    u = k * np.pi / 14; g = np.exp(-7 * u); add(fl, clink(rng.uniform(3800, 4600), 0.6), 4.95 + 0.52 + u, 0.32 * g); add(fl, thud(300, 0.1), 4.95 + 0.52 + u, 0.25 * g)
add(fl, clink(4100, 1.2), 5.55, 0.05)
# ruler and measurement
add(fl, clack(), 8.95, 0.5); add(fl, scratch(0.9), 10.7, 0.2); add(fl, tick(), 11.42, 0.3)
# skull on velvet; glow
add(fl, thud(180, 0.3), 12.65, 0.4); add(fl, clack(), 12.68, 0.15); add(fl, thud(160, 0.3), 20.7, 0.3)
add(fl, glock(note(91), 1.5), 22.45, 0.12); add(fl, glock(note(96), 1.5), 22.6, 0.08); add(fl, clack(), 23.65, 0.2)
# mountains
add(fl, wind(5.94, 150, 1000), 14.72, 0.22); add(fl, wind(6.44, 150, 900), 43.42, 0.2)
add(fl, pop(700), 15.4, 0.15); add(fl, pop(520), 18.55, 0.15)
# night: crickets, trap pips + counter, power-down, 9 pings, two rings
add(fl, crickets(8.88), 25.2, 0.1); add(fl, wind(8.88, 100, 500), 25.2, 0.08)
for i in range(70): t = 26.95 + 2.35 * (i / 70) ** 0.6; add(fl, pip(rng.uniform(1800, 3200)), t, 0.06, rng.uniform(-.6, .6))
for i in range(28): add(fl, tick(), 26.95 + 2.35 * (i / 28) ** 0.8, 0.12)
add(fl, powerdown(0.9, 600, 90), 29.5, 0.15)
for i in range(9): add(fl, glock(note([79, 81, 84, 86, 88, 84, 86, 88, 91][i]), 0.9), 30.0 + i * 0.09, 0.12, -.4 + i * .1)
add(fl, glock(note(84), 1.2), 32.12, 0.15, -.3); add(fl, glock(note(88), 1.2), 32.2, 0.15, .3)
# scanner + DNA
add(fl, hum(1.6, 120), 34.08, 0.12); add(fl, hum(1.6, 240), 34.08, 0.04); add(fl, sweep(1.45), 34.12, 0.16)
for i in range(6): add(fl, glock(note(84 + [0, 4, 7, 12, 7, 16][i]), 1.0), 35.7 + i * 0.32, 0.08, -.4 + i * .16)
add(fl, glock(note(89), 1.6), 38.9, 0.1); add(fl, glock(note(93), 1.6), 39.05, 0.07)
add(fl, glock(note(86), 1.4), 43.55, 0.08); add(fl, hum(1.2, 180), 43.5, 0.05)
# fire
add(fl, whoomp(), 47.3, 0.5); add(fl, crackle(2.56), 47.3, 0.3)
# cards
add(fl, pop(620), 49.9, 0.25); add(fl, pop(780), 52.12, 0.18); add(fl, pop(560), 53.72, 0.2); add(fl, pop(700), 56.9, 0.15)
def norm(x, pk=0.9): return x * pk / (np.abs(x).max() + 1e-9)
for name, b in [('music', mus), ('stings', st), ('foley', fl)]: wavfile.write(f'{name}.wav', SR, (norm(b) * 32767).astype(np.int16))
print('ok')
