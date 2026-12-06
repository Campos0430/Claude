# «El trío imposible» — score for glass bells (FM celesta), an airy "aah" choir and a sub pulse, in C# minor,
# plus space/instrument foley synced to the picture (reticle beeps, the star's swings, the RV chart sonified,
# Mauna Kea wind and dome motors, the white-dwarf flash, rewind, the giant swelling and swallowing, the release).
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 58.8; N = int(SR * DUR); rng = np.random.default_rng(66)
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
def bell(f, d=2.4, bright=1.0):          # FM celesta / glass
    t = T(d); I = 2.2 * bright * np.exp(-t * 3)
    x = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t * 2.2) + 0.25 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 4)
    return x * np.minimum(1, t / 0.003)
def choir(fs, d, bright=1.0):            # airy "aah": detuned saws through two vowel formants
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for k in range(4):
            x += 2 * ((f * (1 + (k - 1.5) * 0.004) * t + rng.uniform()) % 1) - 1
    x /= len(fs) * 4
    y = bp(x, 600, 1100) * 1.0 + bp(x, 1000, 1500) * 0.6 * bright + lp(x, 400) * 0.5
    return y * (1 + 0.05 * np.sin(2 * np.pi * 4.7 * t)) * env(t, d, 1.0, 1.2)
def sub(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(t, d, 1.5, 1.5)
def boom(g=1.0, f0=58):
    t = T(2.2); ph = 2 * np.pi * f0 * t * (1 - 0.3 * t / 2.2); x = np.sin(ph) * np.exp(-t * 2.4) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 6) * 0.6
    return x * g / np.abs(x).max()
# harmony C#m – A – E – B (one chord per 2.86 s = 2 bars at 84 bpm)
BAR = 60 / 84 * 4 / 2
CH = [[49, 56, 61, 64], [45, 52, 57, 61], [52, 56, 59, 64], [47, 54, 59, 63]]
mus = mk()
def chord_at(k): return CH[k % 4]
# sections: (start, end, arp density, choir level)
SECT = [(0, 4.56, 1, .8), (4.56, 12.86, 0.5, .5), (12.86, 19.96, 1, .55), (19.96, 23.8, 0.25, .35), (23.8, 33.6, 1, .9), (36.0, 43.56, 0, 0), (43.56, 50.0, 1, .9), (50.0, DUR + 1, 0.5, .6)]
for (a, b, dens, cl) in SECT:
    k = int(a / BAR); t0 = a
    while t0 < b:
        c = chord_at(int(t0 / BAR + 1e-6)); d = min(BAR, b - t0) + 0.9
        if cl > 0: add(mus, choir([note(m) for m in c[1:]], d), t0, .5 * cl, 0); add(mus, sub(note(c[0] - 12), d), t0, .4 * cl)
        if dens > 0:
            step = BAR / 8 / dens; j = 0; tt = t0
            while tt < min(t0 + BAR, b):
                m = c[[1, 2, 3, 2][j % 4]] + 12 + (12 if j % 8 >= 4 else 0)
                add(mus, bell(note(m), 1.8, 0.8), tt, .12, -.4 + .8 * ((j * 3) % 7) / 6); tt += step; j += 1
        t0 = (int(t0 / BAR + 1e-6) + 1) * BAR
# H: rewind and the giant — a low dissonant cluster that grows, cut by the swallow
t = T(7.6); cl = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in [note(37), note(38), note(44), note(49.5)])
add(mus, lp(cl, 900) * (t / 7.6) ** 1.8 * env(t, 7.6, .3, .2), 34.2, .22)
add(mus, choir([note(m) for m in [61, 64, 68]], 3.0, 1.4), 43.7, .55)            # "sigue ahí": warm A–E lift
for j, m in enumerate([73, 76, 80, 85]): add(mus, bell(note(m), 3, 1.2), 0.02 + j * 0.18, .22, -.3 + .2 * j)     # hook motif
for j, m in enumerate([73, 76, 80, 85]): add(mus, bell(note(m), 3, 1.2), 23.85 + j * 0.18, .2, .3 - .2 * j)      # the white dwarf appears
for j, m in enumerate([80, 76, 73]): add(mus, bell(note(m), 3.5, 1.0), 47.85 + j * 0.3, .2)                       # "nadie sabe"
mus[int(33.5 * SR):int(34.1 * SR)] *= np.linspace(1, 0.03, int(34.1 * SR) - int(33.5 * SR))[:, None] ** 2          # near-silence before the turn
mus[int(34.1 * SR):int(36.0 * SR)] *= 0.25
fade = np.ones(N); fade[int((DUR - 1.2) * SR):] = np.linspace(1, 0.35, N - int((DUR - 1.2) * SR)); mus *= fade[:, None]
# ---------------- stings (big punctuations)
st = mk()
add(st, boom(1.0, 55), 0.0, 1.0)                                   # frame-0 impact
add(st, boom(0.8, 70), 23.85, .8)                                  # the white dwarf appears
add(st, boom(1.0, 42), 41.7, 1.2)                                  # the giant swallows (what should have happened)
add(st, boom(0.5, 60), 57.7, .45)                                  # hook text returns (into the loop)
# ---------------- foley
fo = mk()
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 20
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return y * np.sin(np.pi * t / d) ** 1.2 / (np.abs(y).max() + 1e-9)
def beep(f, d=0.07): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, d, .003, .02)
def shimmer(d=1.5): t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in rng.uniform(2500, 8000, 14)) * np.exp(-t * 2.2) * np.minimum(1, t / .02); return x / 14
def rumble(d=2.0, fc=120): t = T(d); x = lp(rng.standard_normal(len(t)), fc) * np.minimum(1, t / .05) * np.minimum(1, (d - t) / .3); return x / np.abs(x).max()
def motor(d, f=90): t = T(d); ff = f + 15 * np.sin(np.pi * t / d); return (np.sin(2 * np.pi * np.cumsum(ff) / SR) * .5 + 0.3 * np.sin(2 * np.pi * np.cumsum(ff * 2.01) / SR) + bp(rng.standard_normal(len(t)), 300, 1500) * .2) * env(t, d, .15, .2)
def clunk(): t = T(.5); x = (np.sin(2 * np.pi * 95 * t) * np.exp(-t * 14) + bp(rng.standard_normal(len(t)), 800, 3000) * np.exp(-t * 40) * .6); return x / np.abs(x).max()
# A
add(fo, shimmer(2.0), 0.0, .35)
# B: the reticle hops and locks
for tt in [4.62, 5.15, 5.68]: add(fo, beep(1760), tt, .25, .2)
add(fo, beep(2350, .06), 6.25, .32); add(fo, beep(2350, .06), 6.36, .32)
for c in [4.56, 12.86, 19.96, 31.08, 34.08, 43.56, 53.2]: add(fo, whoosh(0.9, 400, 3500), c - .42, .38, -.2)
# C: push-in and arrival, the planet ring
add(fo, whoosh(1.9, 150, 2500), 7.06, .55); add(fo, rumble(1.4, 90) * np.exp(-T(1.4) * 2.5), 8.8, .5)
add(fo, shimmer(1.2), 8.25, .2); add(fo, beep(1320, .09), 9.05, .15)
# D: each swing past the middle, the RV trace sonified, the planet line, the invisible pull
for tt in [13.80, 16.31, 18.83]: add(fo, whoosh(1.3, 120, 900), tt - .65, .55, 0)
t = T(3.0); ph = 2 * np.pi * np.cumsum(700 + 420 * np.sin(2 * np.pi * 2.2 * t / 3.0)) / SR; add(fo, np.sin(ph) * env(t, 3.0, .05, .2) * .5, 13.4, .22, .3)
t = T(1.0); add(fo, np.sin(2 * np.pi * 700 * t) * env(t, 1.0, .05, .3) * .5, 15.4, .14, -.3)
t = T(2.6); add(fo, lp(rng.standard_normal(len(t)), 220) * (t / 2.6) ** 2 * env(t, 2.6, .1, .2), 16.85, .5)
# E: summit wind, the dome turns, the slit opens and stops
t = T(3.9); add(fo, bp(rng.standard_normal(len(t)), 250, 1600) * (0.6 + 0.4 * np.sin(2 * np.pi * .6 * t)) * env(t, 3.9, .3, .3), 19.96, .5)
add(fo, motor(1.3, 70), 19.96, .45, -.2); add(fo, motor(1.9, 110), 20.5, .4, .2); add(fo, clunk(), 22.4, .5, .1)
# F: the flash, the orbit rings, the pull-back, the far star
add(fo, shimmer(2.2), 23.85, .5); add(fo, beep(990, .12), 26.9, .1); add(fo, whoosh(2.8, 100, 1500), 27.8, .5); add(fo, beep(1760, .1), 29.3, .16, -.4); add(fo, beep(1480, .1), 29.6, .14, .4)
# G: three cards — one warm, two cold
add(fo, boom(.5, 85)[:int(.6 * SR)], 31.2, .35); add(fo, bell(note(88), 1.2, 1.5), 32.15, .2); add(fo, bell(note(88), 1.2, 1.5), 32.6, .2)
# H: rewind chirps, the dead star swells back, the Sun pops in, the giant grows, the swallow
t = T(1.7); f = 3000 - 2200 * (t / 1.7); x = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.3 * np.sign(np.sin(2 * np.pi * 14 * t)))) / SR) * env(t, 1.7, .05, .2); add(fo, bp(x, 300, 6000) * .5, 34.1, .25)
add(fo, whoosh(1.6, 300, 1200)[::-1].copy(), 34.15, .4)
t = T(1.2); add(fo, np.sin(2 * np.pi * np.cumsum(200 + 300 * t / 1.2) / SR) * env(t, 1.2, .1, .2), 36.1, .2)
add(fo, beep(1320, .1), 36.55, .14, -.3)
t = T(2.8); add(fo, rumble(2.8, 160) * (t / 2.8) ** 1.5, 39.3, .9); add(fo, whoosh(2.6, 80, 600), 39.3, .5)
add(fo, shimmer(1.4), 41.72, .3)
# I: the giant lets go
add(fo, whoosh(2.2, 600, 4000), 43.56, .45); add(fo, shimmer(2.5), 43.6, .3)
# J: question and buttons
add(fo, bell(note(85), 1.0, .8), 50.05, .2)
for tt in [51.3, 51.4]: add(fo, beep(880, .05), tt, .2)
add(fo, beep(1320, .06), 51.9, .22, -.3); add(fo, beep(1320, .06), 52.2, .22, .3)
# K: the slow return
add(fo, whoosh(4.5, 150, 1200), 53.4, .35)
fo += (lp(rng.standard_normal(N), 260) * .01)[:, None]           # very low space air
def norm(x, p=.89): return x / np.abs(x).max() * p
wavfile.write('music.wav', SR, (norm(lp(mus, 10000)) * 32767).astype(np.int16))
wavfile.write('foley.wav', SR, (norm(fo) * 32767).astype(np.int16))
wavfile.write('stings.wav', SR, (norm(st) * 32767).astype(np.int16)); print('ok')
