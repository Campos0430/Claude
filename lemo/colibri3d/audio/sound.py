# «El colibrí de 3 gramos» — score: marimba + kalimba + soft breathy flute + light shaker, G major, 112 bpm (bright, airy, garden morning).
# Foley synced to the picture: the hummingbird's wing whirr (follows each shot, pans with the pass-by), chip calls, phone pings,
# photo cut-out (paper + shutter), tag click, rice-grain tick, solar glint, Bluetooth BIPs every 3 s, route draw + pin pops,
# day/km counters, slow-motion wingbeats, record bars, question pop.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 57.0; N = int(SR * DUR); rng = np.random.default_rng(68)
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
    if np.ndim(pan) == 0: l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    else: p = pan[:n]; l, r = np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)
    buf[i:i + n, 0] += x[:n] * g * l; buf[i:i + n, 1] += x[:n] * g * r
def note(m): return 440 * 2 ** ((m - 69) / 12)
def env(t, d, a=0.01, r=0.3): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
# ---------------- instruments
def marimba(f, d=0.9): t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 5) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 18) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 40)) * np.minimum(1, t / 0.002)
def kalimba(f, d=1.4): t = T(d); return (np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)) * np.exp(-t * 3.2)) * np.minimum(1, t / 0.002)
def flute(f, d): t = T(d); v = 1 + 0.004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.4); x = np.sin(2 * np.pi * np.cumsum(f * v) / SR) + 0.2 * np.sin(2 * np.pi * 2 * np.cumsum(f * v) / SR); x += bp(rng.standard_normal(len(t)), f, f * 3) * 0.15; return x * env(t, d, 0.08, 0.25)
def shaker(): t = T(0.08); return hp(rng.standard_normal(len(t)), 6000) * np.exp(-t * 60)
def softpad(fs, d): t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + 0.3 * np.sin(2 * np.pi * 2 * f * t) for f in fs) / len(fs); return lp(x, 2500) * env(t, d, 0.5, 0.6)
def boom(g=1.0, f0=60): t = T(1.8); x = np.sin(2 * np.pi * f0 * t * (1 - 0.25 * t / 1.8)) * np.exp(-t * 3) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 7) * 0.5; return x * g / np.abs(x).max()
BEAT = 60 / 112; BAR = BEAT * 4
CH = [[55, 59, 62, 66], [52, 55, 59, 62], [48, 52, 55, 59], [50, 54, 57, 62]]   # Gmaj7 Em7 Cmaj7 D
SECT = [(0, 4.5, 1, 1), (4.5, 26.75, 1, 1), (26.75, 28.2, 0, 0), (28.2, 40.4, 1, 1), (40.4, 44.35, 0.5, 0), (44.35, 51.45, 1, 1), (51.45, DUR + 1, 1, 1)]
MEL = [74, 76, 78, 81, 79, 78, 76, 74]
mus = mk()
for (a, b, dens, sh) in SECT:
    t0 = a
    while t0 < b:
        bi = int(t0 / BAR + 1e-6); c = CH[bi % 4]; end = min((bi + 1) * BAR, b); d = end - t0
        add(mus, softpad([note(m) for m in c], d + 0.6), t0, .22)
        if dens > 0:
            step = BEAT / 2 / dens; j = int(round((t0 - bi * BAR) / step)); tt = bi * BAR + j * step
            while tt < end - 1e-6:
                if tt >= t0 - 1e-6:
                    m = c[[0, 2, 1, 3, 2, 1, 3, 2][j % 8]] + 12
                    add(mus, marimba(note(m)), tt, .2, -.4 + .8 * ((j * 3) % 5) / 4)
                    if j % 4 == 2: add(mus, kalimba(note(c[3] + 24)), tt, .07, .5)
                    if sh: add(mus, shaker(), tt, .05 if j % 2 else .09, .3)
                tt += step; j += 1
        t0 = (bi + 1) * BAR
# flute phrases at the turns (route, record, question)
for k, m in enumerate(MEL): add(mus, flute(note(m), BEAT * 0.95), 28.3 + k * BEAT, .09, .2)
for k, m in enumerate([79, 81, 83, 86]): add(mus, flute(note(m), BEAT * 1.4), 44.45 + k * BEAT * 1.0, .09, -.2)
add(mus, flute(note(83), 2.5), 48.15, .08)
mus[int(26.75 * SR):int(28.2 * SR)] *= 0.25
fade = np.ones(N); fade[int((DUR - 1.0) * SR):] = np.linspace(1, 0.5, N - int((DUR - 1.0) * SR)); mus *= fade[:, None]
# ---------------- stings
st = mk()
add(st, boom(1.0, 62), 0.0, 1.0); add(st, boom(.7, 55), 13.8, .45); add(st, boom(.8, 50), 27.0, .6); add(st, boom(.6, 70), 35.5, .45); add(st, boom(.6, 64), 44.5, .5); add(st, boom(.5, 60), 56.1, .45)
# ---------------- foley
fo = mk()
def whirr(d, f0=46, g_am=0.5):          # hummingbird wing hum: a buzzy ~45 Hz tone with harmonics, airy noise, slight wobble
    t = T(d); f = f0 * (1 + 0.03 * np.sin(2 * np.pi * 0.7 * t) + 0.01 * rng.standard_normal() ); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.6 * np.sin(2 * ph) + 0.35 * np.sin(3 * ph) + 0.2 * np.sin(5 * ph)
    x += bp(rng.standard_normal(len(t)), 150, 900) * (0.6 + 0.4 * np.sin(ph)) * 0.6
    return lp(x, 2200) * env(t, d, .15, .2) / 2.2
def chip(): t = T(0.07); f = 6200 - 2500 * t / 0.07; return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, 0.07, .004, .03)
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 24
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return y * np.sin(np.pi * t / d) ** 1.2 / (np.abs(y).max() + 1e-9)
def beep(f, d=0.07): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, d, .003, .02)
def tick(): t = T(0.03); return bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 200)
def ding(f=1568): t = T(0.9); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)) * np.exp(-t * 4) * np.minimum(1, t / .003)
def ping(f=2400): t = T(0.5); return np.sin(2 * np.pi * f * t) * np.exp(-t * 7) * np.minimum(1, t / .002) * (1 + 0.3 * np.sin(2 * np.pi * 9 * t))
def shutter(): t = T(0.18); x = bp(rng.standard_normal(len(t)), 1500, 8000) * (np.exp(-t * 60) + 0.7 * np.exp(-np.maximum(0, t - 0.08) * 70) * (t > 0.08)); return x / np.abs(x).max()
def paper(): t = T(0.25); x = bp(rng.standard_normal(len(t)), 600, 5000) * np.exp(-t * 18) * (1 + 0.5 * np.sin(2 * np.pi * 37 * t)); return x / np.abs(x).max()
def shimmer(d=1.2): t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in rng.uniform(3000, 9000, 12)) * np.exp(-t * 2.5) * np.minimum(1, t / .02); return x / 12
def pop(f=900): t = T(0.12); return np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * np.exp(-t * 40))) / SR) * np.exp(-t * 30)
def click(): t = T(0.04); return (bp(rng.standard_normal(len(t)), 3000, 9000) * np.exp(-t * 300) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 150) * 0.5)
# wing whirr per shot (level follows how close the bird is)
for (a, b, g) in [(0, 4.5, .55), (7.7, 9.95, .6), (9.95, 17.45, .5), (17.45, 20.8, .45), (20.8, 26.75, .5), (44.35, 51.45, .4), (51.45, DUR, .5)]: add(fo, whirr(b - a + .2), a, g)
t = T(3.4); add(fo, whirr(3.4, 48) * (0.3 + 0.7 * np.sin(np.pi * t / 3.4)), 4.4, .55, np.linspace(-.9, .9, len(t)))      # pass-by, left → right
# slow motion: each wingbeat a deep, slowed whoosh (rate 0.45/s → one stroke ≈ 1.1 s)
for k in range(4): add(fo, whoosh(1.0, 90, 500), 40.45 + k * 1.11, .5, -.3 + .2 * k)
add(fo, whoosh(1.2, 2000, 200), 40.25, .4)          # time slows
for tt in [0.35, 0.5, 8.05, 48.25, 48.38]: add(fo, chip(), tt, .25, .3)
for c in [4.5, 7.7, 9.95, 17.45, 20.8, 26.75, 44.35, 51.45]: add(fo, whoosh(0.7, 500, 3500), c - .33, .28, -.2)
# B: rings + phones light up
for i in range(3): add(fo, ping(2200 + 200 * i), 4.9 + i * .55, .22, -.6 + .6 * i); add(fo, ding(1760 + 220 * i), 5.2 + i * .55, .16, -.6 + .6 * i)
# C: photo cut-out
add(fo, paper(), 8.2, .45, .3); add(fo, shutter(), 8.35, .35, .3)
# D: tag spotted, weight stamp, rice grain lands
add(fo, click(), 12.75, .5); add(fo, tick(), 13.8, .5); add(fo, whoosh(0.5, 800, 3000), 15.95, .25); add(fo, click(), 16.45, .55, .2)
# E: the solar cell catches the sun
add(fo, shimmer(1.4), 18.3, .45)
# F: Bluetooth BIPs every 3 s, phone receives
for p0 in [21.0, 24.0]: add(fo, beep(2400, .06), p0, .3); add(fo, beep(2400, .06), p0 + .09, .3); add(fo, ping(1800), p0 + .05, .18)
add(fo, pop(700), 22.9, .3); add(fo, ding(2093), 24.3, .25, .4)
# G: route — pins and the drawing line
add(fo, pop(800), 27.3, .3, .3); t = T(8.4); add(fo, bp(rng.standard_normal(len(t)), 600, 2500) * (0.3 + 0.7 * t / 8.4) * env(t, 8.4, .3, .4), 28.2, .18, np.linspace(.6, -.6, len(t)))
add(fo, pop(900), 30.6, .3, -.2); add(fo, pop(1000), 32.9, .3, -.5); add(fo, ding(1568), 35.5, .3, -.3)
# H1: counters
for k in range(20): add(fo, tick(), 36.7 + k * 0.055, .3, .4)
for k in range(9): add(fo, tick(), 38.85 + k * 0.1, .3, .4)
# I: record bars
add(fo, whoosh(0.7, 400, 1800), 44.7, .3, -.3); add(fo, whoosh(1.0, 400, 2600), 45.3, .4, .3); add(fo, ding(2349), 46.3, .2)
# J: question pop
add(fo, pop(600), 48.15, .25); add(fo, pop(1200), 50.3, .35)
# K: CTA tick, return to the hook
add(fo, tick(), 51.55, .35)
fo += (bp(rng.standard_normal(N), 300, 3000) * .004)[:, None]       # faint garden air
def norm(x, p=.89): return x / np.abs(x).max() * p
wavfile.write('music.wav', SR, (norm(lp(mus, 12000)) * 32767).astype(np.int16))
wavfile.write('foley.wav', SR, (norm(fo) * 32767).astype(np.int16))
wavfile.write('stings.wav', SR, (norm(st) * 32767).astype(np.int16)); print('ok')
