# «300 millones de estrellas» — new score «cosmos»: slow detuned organ-pad (saws through a low-pass) in A lydian/minor,
# FM bells in a slow arpeggio, a soft 72 bpm sub pulse; plus foley synced to the picture (see TREATMENT.md):
# frame-0 impact + star-passing rumble, tiles clicking into the mosaic, TVs switching on, counter ticks, the timer and its stop,
# Roman's reaction wheels, the blinding star, piezo actuator chatter, the starlight sweeping down, the planet's ping, a rain of pings.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 62.5; N = int(SR * DUR); rng = np.random.default_rng(79)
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
def pad(fs, d, bright=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for k in range(3): x += saw(f, t, (k - 1) * 0.005)
    x /= len(fs) * 3
    y = lp(x, 700 * bright) + 0.18 * bp(x, 1200, 2600) * bright
    return y * (1 + 0.1 * np.sin(2 * np.pi * 0.21 * t)) * env(t, d, 1.5, 1.5)
def bell(f, d=2.6):
    t = T(d); mod = np.sin(2 * np.pi * f * 3.5 * t) * 2.2 * np.exp(-t * 3)
    return np.sin(2 * np.pi * f * t + mod) * np.exp(-t * 1.6) * env(t, d, .004, .3)
def sub(f, d): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 3) * env(t, d, .02, .2)
def boom(g=1.0, f0=48):
    t = T(2.6); ph = 2 * np.pi * f0 * t * (1 - 0.3 * t / 2.6); x = np.sin(ph) * np.exp(-t * 2.2) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 6) * 0.7
    return x * g / np.abs(x).max()
BPM = 72; BEAT = 60 / BPM; BAR = BEAT * 4
CH = [[45, 57, 64, 71, 76], [41, 57, 60, 64, 71], [43, 59, 62, 66, 71], [40, 56, 59, 64, 71]]   # Am(add9) – F(maj7) – G(6) – E(sus)
mus = mk()
SECT = [(0, 4.6, 1.0, .9, 1, 1.4), (4.6, 17.5, .7, .8, 1, 1.0), (17.5, 23.0, .8, .7, 1, 1.2), (23.45, 31.5, .5, 1.0, 1, .8),
        (31.5, 39.4, .9, .8, 1, 1.3), (39.4, 46.2, .6, .9, 1, 1.0), (46.2, 56.2, 1.0, .9, 1, 1.4), (56.2, DUR + 2, 1.0, 1.0, 1, 1.5)]
for (a, b, arp, pl, bs, br) in SECT:
    t0 = a
    while t0 < b - 0.05:
        k = int(t0 / BAR + 1e-6); c = CH[k % 4]; t1 = min((k + 1) * BAR, b); d = t1 - t0
        add(mus, pad([note(m) for m in c[1:4]], d + 1.4, br), t0, .5 * pl, 0)
        if bs:
            tt = k * BAR
            while tt < t1 - 1e-6:
                if tt >= t0 - 1e-6: add(mus, sub(note(c[0] - 12), BEAT * .9), tt, .55, 0)
                tt += BEAT
        if arp > 0:
            j = 0; tt = k * BAR
            while tt < t1 - 1e-6:
                if tt >= t0 - 1e-6: m = c[[1, 2, 3, 4, 3, 2][j % 6]] + 12; add(mus, bell(note(m)), tt, .07 * arp, -.6 + (j % 6) * .24)
                tt += BEAT / 2 * (1 if j % 3 else 1.0); j += 1
        t0 = t1
i0, i1 = int(22.7 * SR), int(23.45 * SR); mus[i0:i1] *= np.linspace(1, 0.04, i1 - i0)[:, None] ** 2      # hush before «lo raro»
mus[i1:N] *= 1.0
# ---------------- stings
st = mk()
add(st, boom(1.0, 46), 0.0, 1.0)
add(st, boom(.6, 64), 14.85, .5)            # 45 manzanas
add(st, boom(.7, 58), 18.98, .6)            # < 1 día
add(st, boom(.8, 50), 27.88, .7)            # Beta Carinae
add(st, boom(.5, 40), 38.6, .45)            # dark
add(st, boom(.55, 46), 60.7, .45)           # back into the loop
# ---------------- foley
fo = mk()
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 24
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return y * np.sin(np.pi * t / d) ** 1.2 / (np.abs(y).max() + 1e-9)
def sweep_down(d, f0=3000, f1=150):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 30
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 * (f1 / f0) ** ((a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .7, min(20000, fc * 1.4))[-(z - a):]
    return y * env(t, d, .1, .4) / (np.abs(y).max() + 1e-9)
def ping(f, d=1.2): t = T(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.exp(-t * 4) * env(t, d, .002, .1)
def beep(f, d=0.07): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, d, .003, .02)
def shimmer(d=1.5): t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in rng.uniform(2500, 8000, 14)) * np.exp(-t * 2.2) * np.minimum(1, t / .02); return x / 14
def tick(): t = T(.05); x = bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 160) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) * .5; return x / np.abs(x).max()
def clack(): t = T(.09); x = bp(rng.standard_normal(len(t)), 1200, 5000) * np.exp(-t * 90) + np.sin(2 * np.pi * rng.uniform(600, 900) * t) * np.exp(-t * 60) * .6; return x / np.abs(x).max()
def tv_on(): t = T(.35); x = np.sin(2 * np.pi * 15734 / 4 * t) * .15 * np.exp(-t * 4) + bp(rng.standard_normal(len(t)), 300, 2500) * np.exp(-t * 40) + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 8) * .4; return x / np.abs(x).max()
def pop(): t = T(.12); return np.sin(2 * np.pi * np.cumsum(500 + 900 * t / .12) / SR) * np.exp(-t * 30)
def rumble(d): t = T(d); x = lp(rng.standard_normal(len(t)), 120) * 6 + bp(rng.standard_normal(len(t)), 300, 900) * .3; return x * env(t, d, .05, .5) / (np.abs(x).max() + 1e-9)
# A: impact, rumble of flying through the core, stars whizzing past, the pill hit
add(fo, shimmer(2.2), 0.0, .35); add(fo, rumble(4.8), 0.0, .5)
for tt in [0.35, 1.2, 1.9, 2.6, 3.4, 4.1]: add(fo, whoosh(0.5, 800, 5000), tt, .22, rng.uniform(-.7, .7))
add(fo, pop(), 2.82, .3)
# cuts
for c in [4.62, 9.45, 17.5, 23.3, 27.88, 31.5, 35.0, 46.2]: add(fo, whoosh(0.8, 300, 3000), c - .4, .3, -.15)
# B: 28 tiles click into the mosaic; marker
for tt in np.sort(rng.uniform(5.7, 6.55, 28)): add(fo, clack(), tt, .16, rng.uniform(-.6, .6))
add(fo, beep(1500, .08), 7.45, .14)
# C: TVs switch on in a cascade; the counter ticks faster; the block grid draws
for i, tt in enumerate(np.sort(rng.uniform(11.0, 11.9, 14))): add(fo, tv_on(), tt, .12, -.6 + i * .09)
t = T(3.3); add(fo, (np.sin(2 * np.pi * 15734 / 4 * t) * .3 + np.sin(2 * np.pi * 60 * t)) * env(t, 3.3, .3, .6), 11.6, .03)
tt = 12.3
while tt < 14.6: add(fo, tick(), tt, .18, .3); tt += max(0.045, 0.18 * (1 - (tt - 12.3) / 2.3))
t = T(.8); add(fo, np.sin(2 * np.pi * np.cumsum(np.linspace(400, 1300, len(t))) / SR) * env(t, .8, .05, .3), 15.0, .12)
# D: timer runs and stops; frames
tt = 18.0
while tt < 18.95: add(fo, tick(), tt, .22, -.2); tt += 0.06
add(fo, clack(), 18.98, .5); add(fo, beep(1320, .09), 20.25, .18); add(fo, beep(1760, .07), 21.32, .15)
# E1: Roman slewing — reaction-wheel hum with a servo glide
t = T(4.5); fw = 140 + 60 * np.sin(np.pi * t / 4.5); wheel = (np.sin(2 * np.pi * np.cumsum(fw) / SR) + .3 * np.sin(2 * np.pi * np.cumsum(fw * 3.01) / SR)) * env(t, 4.5, .6, .8); add(fo, lp(wheel, 1500), 23.4, .14)
add(fo, beep(990, .1), 25.1, .12)
# E2: the blinding star swells in
add(fo, shimmer(2.6)[::-1].copy(), 25.3, .3); add(fo, shimmer(3.0), 27.88, .35)
# F1: piezo actuators chattering, calming as the mirror flattens
t0 = 31.5
while t0 < 35.0:
    dens = 1 - 0.85 * min(1, max(0, (t0 - 33.0) / 1.9));
    if rng.uniform() < dens: add(fo, tick() * .6, t0, .12 * dens + .02, rng.uniform(-.8, .8))
    t0 += 0.018
# F2 / G: starlight sweeps down to dark; back; down again; the planet pings
add(fo, sweep_down(3.4), 35.3, .45); add(fo, shimmer(1.6)[::-1].copy(), 38.0, .12)
add(fo, shimmer(2.0), 39.4, .25); add(fo, sweep_down(1.3, 2500, 200), 44.2, .45); add(fo, ping(note(88)), 45.48, .35, .3)
# H: a rain of pings, one per new planet marker
for tt in np.sort(rng.uniform(46.6, 50.4, 46)): add(fo, ping(note(rng.choice([81, 84, 86, 88, 91, 93])), .6), tt, .07, rng.uniform(-.8, .8))
# I: question and its three options
add(fo, pop(), 51.05, .25)
for tt in [53.2, 54.15, 55.0]: add(fo, ping(note(79 + int((tt - 53) * 3)), .5), tt, .2)
# J: flying back into the core (same rumble as the opening, so the loop is seamless)
add(fo, rumble(6.4), 56.2, .5)
for tt in [57.0, 58.2, 59.3, 60.1, 60.9, 61.6]: add(fo, whoosh(0.5, 800, 5000), tt, .2, rng.uniform(-.7, .7))
add(fo, pop(), 61.0, .25)
fo += (lp(rng.standard_normal(N), 260) * .006)[:, None]
def norm(x, p=.89): return x / np.abs(x).max() * p
wavfile.write('music.wav', SR, (norm(lp(mus, 11000)) * 32767).astype(np.int16))
wavfile.write('foley.wav', SR, (norm(fo) * 32767).astype(np.int16))
wavfile.write('stings.wav', SR, (norm(st) * 32767).astype(np.int16)); print('ok')
