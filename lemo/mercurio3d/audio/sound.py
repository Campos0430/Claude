# «Mercurio: 430 °C… y hielo» — new score «fuego y hielo»: a warm low drone of detuned saws (the heat) against
# FM glass bells in slow arpeggios (the ice), with soft timpani pulses, E minor at 84 bpm.
# Foley synced to the picture: heat crackle on frame 0, an ice crack on «Y HIELO», neutron-counter clicks when the
# ice is revealed, the slab of ice grinding up over the city, the probe's whine rising as it falls toward the Sun,
# Doppler passes for each fly-by, pyro clamps + spring for the separation, a magnetic hum for the field lines.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 57.0; N = int(SR * DUR); rng = np.random.default_rng(74)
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
def saw(f, t, det=0.0): return 2 * ((f * (1 + det) * t + rng.uniform()) % 1) - 1
# ---------------- instruments
def drone(fs, d, warm=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for k in range(4): x += saw(f, t, (k - 1.5) * 0.004)
    x /= len(fs) * 4; y = lp(x, 380 + 500 * warm) + 0.15 * bp(x, 700, 1600) * warm
    return y * (1 + 0.1 * np.sin(2 * np.pi * 0.17 * t)) * env(t, d, 1.5, 1.5)
def bell(f, d=2.2, b=1.0):        # FM glass bell, inharmonic 3.5 ratio
    t = T(d); I = 2.2 * b * np.exp(-t * 3)
    x = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t * 2.2) + 0.3 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t * 4)
    return x * np.minimum(1, t / 0.002)
def timp(f=55, d=1.4): t = T(d); x = np.sin(2 * np.pi * f * t * (1 + 0.04 * np.exp(-t * 8))) * np.exp(-t * 3.2) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 25) * .4; return x / np.abs(x).max()
def boom(g=1.0, f0=50):
    t = T(2.4); ph = 2 * np.pi * f0 * t * (1 - 0.3 * t / 2.4); x = np.sin(ph) * np.exp(-t * 2.4) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 7) * 0.6
    return x * g / np.abs(x).max()
BPM = 84; BEAT = 60 / BPM; BAR = BEAT * 4
CH = [[40, 52, 55, 59, 64], [36, 52, 55, 60, 64], [43, 50, 55, 59, 62], [38, 50, 54, 57, 62]]     # Em – C – G – D
mus = mk()
# (start, end, bells, drone, timpani, warmth)
SECT = [(0, 3.9, .9, .9, 1, 1.4), (3.9, 6.1, .6, .8, 1, 1.0), (6.1, 14.2, .5, .6, 0, .4), (14.2, 19.3, .7, .7, 1, .8),
        (19.3, 25.8, .8, .8, 1, 1.3), (25.8, 34.9, .9, .8, 1, 1.0), (35.1, 40.3, .7, .9, 1, .9), (40.3, 47.6, .9, .8, 1, 1.1),
        (47.6, 49.6, .6, .6, 0, .6), (49.6, DUR + 1, .8, .8, 1, 1.0)]
for (a, b, bl, dr, tp, warm) in SECT:
    t0 = a
    while t0 < b - 0.05:
        k = int(t0 / BAR + 1e-6); c = CH[k % 4]; t1 = min((k + 1) * BAR, b); d = t1 - t0
        add(mus, drone([note(c[0]), note(c[0] + 7)], d + 1.2, warm), t0, .55 * dr, 0)
        if tp:
            tt = k * BAR
            while tt < t1 - 1e-6:
                if tt >= t0 - 1e-6: add(mus, timp(note(c[0] - 12) * 2, 1.2), tt, .22, 0)
                tt += BEAT * 2
        if bl > 0:
            j = int(round((t0 - k * BAR) / (BEAT / 2))); tt = k * BAR + j * BEAT / 2
            while tt < t1 - 1e-6:
                if tt >= t0 - 1e-6 and j % 8 in (0, 2, 3, 5, 6):
                    m = c[[2, 3, 4, 3, 2, 4, 3, 1][j % 8]] + 12
                    add(mus, bell(note(m), 1.8, .8), tt, .1 * bl, -.6 + ((j * 3) % 8) / 6)
                tt += BEAT / 2; j += 1
        t0 = t1
mus[int(34.6 * SR):int(35.1 * SR)] *= np.linspace(1, 0.05, int(35.1 * SR) - int(34.6 * SR))[:, None] ** 2   # hush before «9 DIC»
fade = np.ones(N); fade[int((DUR - 1.0) * SR):] = np.linspace(1, 0.6, N - int((DUR - 1.0) * SR)); mus *= fade[:, None]
# ---------------- stings
st = mk()
add(st, boom(1.0, 48), 0.0, 1.0); add(st, boom(.8, 56), 18.55, .7); add(st, boom(.8, 44), 33.9, .8); add(st, boom(.9, 52), 39.04, .9); add(st, boom(.55, 50), 54.3, .5)
# ---------------- foley
fo = mk()
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 20
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return y * np.sin(np.pi * t / d) ** 1.2 / (np.abs(y).max() + 1e-9)
def beep(f, d=0.07): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, d, .003, .02)
def chirp(f0, f1, d): t = T(d); return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR) * env(t, d, .005, .03)
def shimmer(d=1.5, lo=2500, hi=8000): t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in rng.uniform(lo, hi, 14)) * np.exp(-t * 2.2) * np.minimum(1, t / .02); return x / 14
def crackle(d, dens=60):          # heat: sparse sharp pops over a hiss
    t = T(d); x = hp(rng.standard_normal(len(t)), 3000) * 0.05
    for tt in np.sort(rng.uniform(0, d, int(d * dens))): i = int(tt * SR); L = min(400, len(t) - i); x[i:i + L] += rng.uniform(.3, 1) * np.exp(-np.arange(L) / 40) * rng.standard_normal(L)
    return x * env(t, d, .02, .6) / (np.abs(x).max() + 1e-9)
def icecrack():
    t = T(.5); x = np.zeros(len(t))
    for k in range(5): i = int((0.0 + k * 0.03 + rng.uniform(0, .02)) * SR); L = len(t) - i; x[i:] += bp(rng.standard_normal(L), 1500, 9000) * np.exp(-np.arange(L) / (300 + 200 * k)) * (1 - k * .15)
    x += sum(np.sin(2 * np.pi * f * t) for f in [3150, 4720, 6230]) * np.exp(-t * 9) * .15
    return x / np.abs(x).max()
def click(): t = T(.012); return bp(rng.standard_normal(len(t)), 2000, 9000) * np.exp(-t * 600)
def thud(): t = T(.6); x = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9) + bp(rng.standard_normal(len(t)), 200, 1200) * np.exp(-t * 30) * .5; return x / np.abs(x).max()
def pop(): t = T(.12); return np.sin(2 * np.pi * np.cumsum(500 + 900 * t / .12) / SR) * np.exp(-t * 30)
def doppler(d=0.5, f0=1400, f1=500): t = T(d); f = f1 + (f0 - f1) / (1 + np.exp((t - d / 2) * 18)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
# cuts
for c in [3.9, 6.1, 14.2, 19.3, 25.8, 28.9, 34.9, 40.3, 47.6]: add(fo, whoosh(0.9, 350, 3200), c - .45, .3, -.2)
# A: heat crackle under the 430 °C, ice crack + glass shimmer on «…Y HIELO»
add(fo, crackle(2.6, 70), 0.0, .45, -.2); add(fo, icecrack(), 2.56, .6, .2); add(fo, shimmer(1.8, 3000, 9000), 2.6, .35, .1)
# B: the line Sun–Mercury drawing in
add(fo, chirp(300, 900, 1.1) * .6, 4.5, .2, .3)
# C: the crater — a cold low tone in the shadow, marker blip
t = T(4.2); add(fo, (np.sin(2 * np.pi * 62 * t) + .3 * np.sin(2 * np.pi * 93.3 * t)) * env(t, 4.2, .8, .8), 6.1, .12)
add(fo, beep(880, .08), 8.8, .2); add(fo, chirp(1200, 700, .3), 7.1, .12, -.4)   # light arrow
# C2: neutron-counter clicks speeding up, then the ice glows
times = np.cumsum(np.clip(0.25 * np.exp(-np.linspace(0, 3.2, 60)) + rng.uniform(0, .02, 60), .018, 1)) + 10.6
for tt in times[times < 13.4]: add(fo, click(), tt, .35, rng.uniform(-.5, .5))
add(fo, shimmer(2.2, 2000, 7000), 12.6, .4); add(fo, beep(1320, .1), 12.75, .15)
# D: obelisk marker, the slab grinding up, its landing
add(fo, beep(990, .08), 15.1, .18)
t = T(2.2); grind = lp(rng.standard_normal(len(t)), 500) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * env(t, 2.2, .3, .2); add(fo, grind / np.abs(grind).max(), 16.4, .4)
for tt in [16.7, 17.2, 17.6, 18.1]: add(fo, icecrack(), tt, .22, rng.uniform(-.5, .5))
add(fo, thud(), 18.55, .55)
# E: the fall — a whine rising with the speed, Doppler pass at Mercury
t = T(3.9); sp = np.clip((t / 3.9) ** 2.2, 0, 1); f = 180 + 900 * sp
add(fo, np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.2 + 0.8 * sp) * env(t, 3.9, .3, .4), 21.45, .16)
add(fo, doppler(.7, 1600, 420), 23.75, .35); add(fo, beep(700, .1), 24.15, .15)
# F1: the spacecraft — reaction-wheel hum
t = T(3.1); add(fo, (np.sin(2 * np.pi * 120 * t) + .4 * np.sin(2 * np.pi * 241 * t)) * env(t, 3.1, .4, .5), 25.8, .1)
# F2: the year counter, a Doppler pass + ping for each fly-by, the brake
for i in range(8): add(fo, click() * 2, 29.2 + i * .125, .3)
for i, ft in enumerate([31.98, 32.62, 32.84, 33.12, 33.24, 33.36, 33.48, 33.6, 33.72]): add(fo, doppler(.3, 1500 + 80 * i, 600), ft - .12, .18, -.5 + i / 8); add(fo, bell(note(83 + (i % 3) * 2), .6, .4), ft, .12)
add(fo, chirp(900, 120, .7) * .8, 33.9, .3)
# G: the stamp, telemetry from 200 million km, the separation (pyro clamps, spring, gas)
add(fo, thud(), 35.36, .5)
for tt in [36.6, 36.75, 37.6, 37.75]: add(fo, beep(1500, .07), tt, .15, .4)
for k in range(3): add(fo, click() * 3, 39.04 + k * .045, .55)
t = T(.8); add(fo, np.sin(2 * np.pi * np.cumsum(260 - 120 * t / .8) / SR) * np.exp(-t * 5) * (1 + .4 * np.sin(2 * np.pi * 30 * t)), 39.07, .3)
add(fo, hp(rng.standard_normal(int(.9 * SR)), 2500) * np.exp(-T(.9) * 4) * .5, 39.05, .3)
# H: two orbits appear, markers, magnetic hum under the field lines
add(fo, bell(note(88), 1.2, .5), 40.5, .15); add(fo, bell(note(91), 1.2, .5), 41.5, .15)
add(fo, beep(1180, .08), 43.65, .15); add(fo, beep(1050, .08), 45.2, .15)
t = T(2.3); mag = (np.sin(2 * np.pi * 50 * t) + .5 * np.sin(2 * np.pi * 100 * t) + .2 * np.sin(2 * np.pi * 150 * t)) * (0.7 + 0.3 * np.sin(2 * np.pi * 4 * t)) * env(t, 2.3, .5, .4); add(fo, lp(mag, 600), 45.2, .14)
# I: the question
add(fo, pop(), 47.7, .2); add(fo, pop(), 48.8, .2)
# J: the long return to the opening frame, pill pop, loop shimmer
add(fo, pop(), 50.5, .18); add(fo, whoosh(4.6, 150, 1300), 49.6, .3); add(fo, crackle(1.8, 40), 54.3, .25); add(fo, shimmer(1.6, 3000, 9000), 54.3, .25)
fo += (lp(rng.standard_normal(N), 260) * .006)[:, None]
def norm(x, p=.89): return x / np.abs(x).max() * p
wavfile.write('music.wav', SR, (norm(lp(mus, 12000)) * 32767).astype(np.int16))
wavfile.write('foley.wav', SR, (norm(fo) * 32767).astype(np.int16))
wavfile.write('stings.wav', SR, (norm(st) * 32767).astype(np.int16)); print('ok')
