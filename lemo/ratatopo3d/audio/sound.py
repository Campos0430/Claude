# «Rata topo» — score: soft wooden marimba ostinato over a warm low drone in A minor, 84 bpm (Am–F–C–G), frame drum and shaker
# (earthy, underground); the lab and data scenes swap to glassy sine bells and a pump hum. Foley synced to the picture:
# impact on frame 0, breath puffs when the skin "exhales" CO2, tiny claw patter on soil while walking, soil trickles, acrylic tap
# and pump in the respirometer, analyser blips on BOCA / PIEL, counter pop on 5 %, bar swells, pup chirps, O2 shimmer flowing
# in, ring ticks, growth sweep, air draining + slowing heartbeat for the 18 minutes, clock ticks and a stamp, question pop.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 56.0; N = int(SR * DUR); rng = np.random.default_rng(81)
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
def verb(x, n=7, d0=0.031, fb=0.5, lpf=4500):
    out = np.concatenate([x, np.zeros(int(SR * 1.6))]); y = x.copy()
    for k in range(1, n + 1):
        y = lp(y, lpf) * fb; i = int(d0 * SR * k * (1 + 0.29 * (k % 3))); out[i:i + len(y)] += y * (0.7 if k % 2 else -0.7)
    return out
# ---------------- instruments
def marimba(f, d=0.9): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) + 0.12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 60)) * np.minimum(1, t / 0.002)
def drone(f, d): t = T(d); x = sum(np.sin(2 * np.pi * f * k * t + k * 0.7) / k ** 1.3 for k in (1, 2, 3, 4)) * (1 + 0.2 * np.sin(2 * np.pi * 0.25 * t)); return lp(x, 900) * env(t, d, 0.8, 0.8)
def fdrum(): t = T(0.45); return np.sin(2 * np.pi * np.cumsum(70 + 60 * np.exp(-t * 30)) / SR) * np.exp(-t * 9) + 0.15 * lp(noise(0.45), 900) * np.exp(-t * 20)
def shaker(d=0.08): t = T(d); return bp(noise(d), 4000, 11000) * np.sin(np.pi * t / d) ** 2
def bell(f, d=2.0): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4)) * np.exp(-t * 2.5) * np.minimum(1, t / 0.003)
BPM = 84; Q = 60 / BPM; E8 = Q / 2; BAR = 4 * Q
CH = [[45, 57, 60, 64, 69], [41, 53, 57, 60, 65], [36, 48, 52, 55, 60], [43, 55, 59, 62, 67]]
PAT = [1, 3, 2, 4, 1, 3, 4, 2]
LABS = [(15.34, 30.06)]
mus = mk(); t = 0.0; j = 0
while t < DUR:
    bi = int(t / BAR); c = CH[bi % 4]; pos = j % 8; lab = any(a <= t < b for a, b in LABS)
    if pos == 0: add(mus, drone(note(c[0] - 12) * 2, BAR + 0.8), t, 0.10); add(mus, drone(note(c[2]), BAR + 0.8), t, 0.03, 0.3)
    if not lab:
        add(mus, marimba(note(c[PAT[pos]])), t, 0.15 if pos % 2 == 0 else 0.09, -0.35 + 0.7 * (pos % 4) / 3)
        if pos in (0, 3, 6): add(mus, fdrum(), t, 0.22 if pos == 0 else 0.12)
        add(mus, shaker(), t, 0.03 if pos % 2 else 0.05, 0.3)
    else:
        if pos in (0, 3, 5): add(mus, bell(note(c[PAT[pos]] + 12)), t, 0.06, -0.4 + 0.3 * pos / 2)
    t += E8; j += 1
for (a, b) in [(4.45, 4.70), (43.0, 44.2)]:
    i0, i1 = int(a * SR), int(b * SR); mus[i0:i1] *= np.linspace(1, 0.3, i1 - i0)[:, None]
i0 = int(44.2 * SR); i1 = int(46.8 * SR); mus[i0:i1] *= 0.3
mus = np.stack([verb(mus[:, 0])[:N], verb(mus[:, 1])[:N]], 1) * 0.6
mus[-int(0.4 * SR):] *= np.linspace(1, 0.6, int(0.4 * SR))[:, None]   # loop-friendly tail

# ---------------- stings / transitions
st = mk()
def boom(d=1.4): t = T(d); f = 46 * (1 + 0.8 * np.exp(-t * 10)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.8) + 0.35 * lp(noise(d), 280) * np.exp(-t * 7)
def whoosh(d, lo=300, hi=3500):
    n = 8; L = int(d * SR) // n; x = rng.standard_normal(L * n)
    y = np.concatenate([bp(x[k * L:(k + 1) * L], lo + (hi - lo) * k / n, lo + (hi - lo) * k / n + 700) for k in range(n)])
    return y * np.sin(np.pi * np.arange(L * n) / (L * n))
def soilwhoosh(d): return lp(whoosh(d, 150, 1500), 2500)
add(st, boom(), 0, 0.8); add(st, boom(1.0), 30.06, 0.35); add(st, boom(1.2), 43.0, 0.45)
for tc in [4.70, 7.34, 9.46, 11.52, 15.34, 21.94, 25.86, 30.06, 43.0, 46.8, 50.0]: add(st, soilwhoosh(0.4), tc - 0.22, 0.25, rng.uniform(-.3, .3))

# ---------------- foley
fl = mk()
def puff(d=0.9): t = T(d); return bp(noise(d), 700, 5000) * np.sin(np.pi * t / d) ** 2
def patter(d, rate=7):
    x = np.zeros(int(d * SR))
    for k in range(int(d * rate)):
        i = int((k / rate + rng.uniform(-0.01, 0.01)) * SR); g = bp(noise(0.03), 1500, 7000) * np.exp(-T(0.03) * 160) + 0.5 * lp(noise(0.03), 400) * np.exp(-T(0.03) * 90)
        if i >= 0 and i + len(g) < len(x): x[i:i + len(g)] += g * rng.uniform(0.5, 1)
    return x
def trickle(d, rate=40):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * rate)): i = int(rng.uniform(0, d - 0.01) * SR); g = bp(noise(0.008), 1500, 8000) * np.exp(-T(0.008) * 400); x[i:i + len(g)] += g * rng.uniform(0.2, 1)
    return x
def room(d, fc=250): t = T(d); return lp(noise(d), fc) * env(t, d, 0.05, 0.2)
def tap(): t = T(0.12); return (bp(noise(0.12), 1800, 6000) * np.exp(-t * 60) + 0.4 * np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 40))
def hum(d): t = T(d); return (np.sin(2 * np.pi * 100 * t) + 0.4 * np.sin(2 * np.pi * 200 * t) + 0.2 * lp(noise(d), 600)) * (0.8 + 0.2 * np.sin(2 * np.pi * 1.3 * t)) * env(t, d, 0.2, 0.2)
def ping(f=1800, d=0.6): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 8)
def blip(f): return ping(f, 0.4) * 0.6 + np.concatenate([np.zeros(int(0.07 * SR)), ping(f * 1.5, 0.33)]) * 0.45
def pop(): t = T(0.25); return np.sin(2 * np.pi * np.cumsum(300 * (1 + 2 * np.exp(-t * 30))) / SR) * np.exp(-t * 14) + 0.3 * bp(noise(0.25), 2000, 8000) * np.exp(-t * 40)
def thud(): t = T(0.4); return np.sin(2 * np.pi * np.cumsum(80 * (1 + np.exp(-t * 20))) / SR) * np.exp(-t * 10) + 0.4 * lp(noise(0.4), 300) * np.exp(-t * 14)
def rise(d, f0=400, f1=900): t = T(d); f = f0 * (f1 / f0) ** (t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, d, 0.05, 0.15) * 0.5
def chirp(): d = 0.12; t = T(d); f = 3200 + 1500 * np.sin(np.pi * t / d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
def shimmer(d, rate=30):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * rate)): i = int(rng.uniform(0, d - 0.3) * SR); f = rng.uniform(2500, 6000); g = np.sin(2 * np.pi * f * T(0.25)) * np.exp(-T(0.25) * 18) * np.minimum(1, T(0.25) / 0.02); x[i:i + len(g)] += g * rng.uniform(0.2, 1)
    return x
def tick(): t = T(0.03); return (np.sin(2 * np.pi * 3000 * t) + 0.4 * bp(noise(0.03), 2000, 7000)) * np.exp(-t * 200)
def heart(): t = T(0.5); return lp(np.sin(2 * np.pi * 48 * t) * np.exp(-t * 12) + 0.6 * np.concatenate([np.zeros(int(0.18 * SR)), np.sin(2 * np.pi * 42 * T(0.32)) * np.exp(-T(0.32) * 14)]), 200)
def drain(d): t = T(d); f = 900 * (0.2) ** (t / d); return bp(noise(d), 200, 2500) * np.sin(np.pi * t / d) * 0.6 + 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d)
# burrow tone (all tunnel / chamber scenes)
for a, b in [(0, 4.7), (7.34, 9.46), (11.52, 15.34), (30.06, 46.8), (46.8, DUR)]: add(fl, room(b - a, 220), a, 0.05)
# A: hook — breath puffs (CO2 leaving the skin) + claw patter while walking
for k in range(5): add(fl, puff(0.9), 0.2 + k * 0.95, 0.12, rng.uniform(-.4, .4))
add(fl, patter(4.6, 6), 0.05, 0.25); add(fl, trickle(4.6, 20), 0.0, 0.08, 0.3)
# B: stage — X and ✓
add(fl, blip(500), 5.45, 0.25, -0.3); add(fl, blip(1320), 6.15, 0.3, 0.3); add(fl, puff(1.2), 5.0, 0.06, 0.3)
# C: name — walking in the chamber
add(fl, patter(2.1, 4), 7.34, 0.22); add(fl, pop() * 0.6, 7.4, 0.2)
# D: soil cross-section — earth rumble and trickles
add(fl, lp(noise(2.06), 160) * env(T(2.06), 2.06, 0.3, 0.4), 9.46, 0.25); add(fl, trickle(2.0, 60), 9.5, 0.14)
# E: skin, veins pulse with the heartbeat
for k in range(6): add(fl, heart(), 12.6 + k * 0.42, 0.3)
add(fl, patter(1.0, 3), 11.6, 0.12)
# F: lab — acrylic taps, pump hum, analyser blips
add(fl, tap(), 15.4, 0.45, -0.2); add(fl, tap(), 15.62, 0.3, 0.2); add(fl, hum(10.4), 15.4, 0.05)
add(fl, blip(1046), 19.85, 0.3, 0.3); add(fl, blip(784), 21.15, 0.3, -0.3)
# G: CO2 out — puffs + the 5 % pop
for k in range(4): add(fl, puff(0.8), 21.95 + k * 0.9, 0.12, rng.uniform(-.5, .5))
add(fl, pop(), 23.65, 0.5); add(fl, thud(), 23.65, 0.25)
# H: bars
add(fl, rise(1.0, 400, 600), 26.4, 0.12); add(fl, rise(1.0, 400, 1100), 28.45, 0.16); add(fl, pop() * 0.6, 29.5, 0.25)
# I/J: pups — chirps, O2 shimmer flowing in, ring ticks
for tc in [30.4, 30.9, 31.6, 32.1, 33.4, 35.2]: add(fl, chirp(), tc, 0.1, rng.uniform(-.5, .5))
add(fl, shimmer(7.6, 18), 32.8, 0.05, 0.2)
for k in range(8): add(fl, tick(), 36.1 + k * 0.1, 0.15)
for k in range(14): add(fl, tick(), 38.2 + k * 0.1, 0.15)
add(fl, pop() * 0.7, 39.6, 0.3)
# K: growing up
add(fl, rise(2.1, 300, 700), 40.5, 0.14); add(fl, drain(1.6), 41.3, 0.08)
# L: 18 minutes without oxygen — air drains, heartbeat slows, clock ticks, stamp
add(fl, drain(1.3), 43.0, 0.25)
hb = [43.4, 44.2, 45.1, 46.1]
for h in hb: add(fl, heart(), h, 0.4)
for k in range(26): add(fl, tick(), 44.3 + k * 0.05, 0.12)
add(fl, thud(), 45.6, 0.45); add(fl, ping(660, 1.0), 45.6, 0.12)
# M: question
add(fl, pop(), 46.85, 0.35); add(fl, pop() * 0.7, 47.2, 0.25)
# N: subscribe + back to frame 0 (walking again)
add(fl, patter(5.6, 6), 50.3, 0.18); for_k = [add(fl, puff(0.9), 51.2 + k * 0.95, 0.09, rng.uniform(-.4, .4)) for k in range(5)]
def norm(x, pk=0.9): return x * pk / (np.abs(x).max() + 1e-9)
for name, b in [('music', mus), ('stings', st), ('foley', fl)]: wavfile.write(f'{name}.wav', SR, (norm(b) * 32767).astype(np.int16))
print('ok')
