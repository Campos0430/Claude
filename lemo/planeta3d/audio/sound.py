# «El planeta que dejó de verse» — new score: analog-style synth (16th-note saw arpeggio through a resonant low-pass
# that opens and closes with the story, a cold detuned pad, a round sub bass) in D minor at 96 bpm,
# plus foley synced to the picture: impact on frame 0, the day counter, TESS reaction wheels and data chirps,
# the light curve sonified transit by transit (pitch follows the starlight), clock ticks for ±6 h, the 2026 stamp,
# a spinning-top hum for the precession, the unseen neighbour's pull, the 30–50 years hit and the loop.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 59.0; N = int(SR * DUR); rng = np.random.default_rng(72)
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
def svf_lp(x, fc, q=0.7):   # time-varying state-variable low-pass (resonant), fc array
    y = np.zeros_like(x); lo = bd = 0.0; fc = np.broadcast_to(fc, x.shape)
    for i in range(len(x)):
        f = 2 * np.sin(np.pi * min(fc[i], SR / 6) / SR); hi = x[i] - lo - q * bd; bd += f * hi; lo += f * bd; y[i] = lo
    return y
# ---------------- instruments
def pluck_syn(f, d=0.22, cut=1800):   # short analog saw blip with its own filter envelope
    t = T(d); x = saw(f, t) * 0.6 + saw(f, t, 0.007) * 0.4
    fe = cut * (0.35 + 0.65 * np.exp(-t * 18)); y = lp(x, float(np.mean(fe))) * 0.6 + lp(x, cut * 0.25) * 0.4
    return y * env(t, d, 0.003, 0.08)
def pad(fs, d, bright=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for k in range(3): x += saw(f, t, (k - 1) * 0.006)
    x /= len(fs) * 3
    y = lp(x, 900 * bright) + 0.25 * bp(x, 1500, 3000) * bright
    return y * (1 + 0.08 * np.sin(2 * np.pi * 0.3 * t)) * env(t, d, 1.2, 1.2)
def bass(f, d): t = T(d); x = np.sin(2 * np.pi * f * t) + 0.35 * np.tanh(3 * np.sin(2 * np.pi * f * t)); return x * env(t, d, 0.01, 0.12)
def boom(g=1.0, f0=55):
    t = T(2.2); ph = 2 * np.pi * f0 * t * (1 - 0.3 * t / 2.2); x = np.sin(ph) * np.exp(-t * 2.6) + lp(rng.standard_normal(len(t)), 280) * np.exp(-t * 7) * 0.6
    return x * g / np.abs(x).max()
BPM = 96; S16 = 60 / BPM / 4; BAR = S16 * 16
CH = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]]     # Dm – Bb – Gm – A
mus = mk()
# sections: (start, end, arp level, pad level, bass, filter cutoff)
SECT = [(0, 3.9, .9, .8, 1, 2600), (3.9, 11.9, .55, .7, 1, 1500), (11.9, 19.0, .8, .6, 1, 2200), (19.0, 30.4, .7, .5, 1, 1100),
        (30.9, 43.5, .6, .8, 1, 1900), (43.5, 49.7, .9, .9, 1, 2800), (49.7, 52.4, .0, .7, 0, 1200), (52.4, DUR + 1, .7, .7, 1, 2400)]
for (a, b, arp, pl, bs, cut) in SECT:
    t0 = a
    while t0 < b - 0.05:
        k = int(t0 / BAR + 1e-6); c = CH[k % 4]; t1 = min((k + 1) * BAR, b); d = t1 - t0
        if pl > 0: add(mus, pad([note(m) for m in c[1:]], d + 1.0, cut / 1500), t0, .45 * pl, 0)
        if bs:
            tt = t0
            while tt < t1 - 1e-6:
                add(mus, bass(note(c[0] - 12), S16 * 1.6), tt, .35, 0); tt += S16 * 4 if (round((tt - k * BAR) / S16) % 8) else S16 * 3
        if arp > 0:
            j = int(round((t0 - k * BAR) / S16)); tt = t0
            while tt < t1 - 1e-6:
                m = c[[1, 2, 3, 2, 1, 3, 2, 3][j % 8]] + 12 + (12 if (j // 8) % 2 else 0)
                add(mus, pluck_syn(note(m), 0.2, cut), tt, .16 * arp, -.5 + ((j * 5) % 8) / 7); tt += S16; j += 1
        t0 = t1
mus[int(30.2 * SR):int(30.9 * SR)] *= np.linspace(1, 0.05, int(30.9 * SR) - int(30.2 * SR))[:, None] ** 2     # hush before «lo raro»
fade = np.ones(N); fade[int((DUR - 1.0) * SR):] = np.linspace(1, 0.55, N - int((DUR - 1.0) * SR)); mus *= fade[:, None]
# ---------------- stings
st = mk()
add(st, boom(1.0, 52), 0.0, 1.0)              # frame-0 impact
add(st, boom(.6, 70), 11.0, .45)              # «8 DÍAS»
add(st, boom(.9, 48), 28.8, .9)               # 2026 stamp
add(st, boom(.8, 58), 47.6, .8)               # 30–50
add(st, boom(.55, 52), 57.75, .5)             # back into the loop
# ---------------- foley
fo = mk()
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 20
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return y * np.sin(np.pi * t / d) ** 1.2 / (np.abs(y).max() + 1e-9)
def beep(f, d=0.07): t = T(d); return np.sin(2 * np.pi * f * t) * env(t, d, .003, .02)
def chirp(f0, f1, d): t = T(d); return np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR) * env(t, d, .005, .03)
def shimmer(d=1.5): t = T(d); x = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f in rng.uniform(2500, 8000, 14)) * np.exp(-t * 2.2) * np.minimum(1, t / .02); return x / 14
def tick(): t = T(.05); x = bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 160) + np.sin(2 * np.pi * 1900 * t) * np.exp(-t * 90) * .5; return x / np.abs(x).max()
def thud(): t = T(.6); x = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 9) + bp(rng.standard_normal(len(t)), 200, 1200) * np.exp(-t * 30) * .5; return x / np.abs(x).max()
def pop(): t = T(.12); return np.sin(2 * np.pi * np.cumsum(500 + 900 * t / .12) / SR) * np.exp(-t * 30)
# cuts
for c in [3.9, 5.9, 11.9, 19.0, 30.9, 43.5, 49.7]: add(fo, whoosh(0.9, 400, 3500), c - .45, .35, -.2)
# A: shimmer on the impact; the planet slipping off the star's edge into the dark (falling filtered tone)
add(fo, shimmer(2.0), 0.0, .3); add(fo, chirp(900, 300, 0.9) * .5, 2.9, .3, .3)
# B: the swing round the planet
add(fo, whoosh(1.9, 150, 1800), 3.95, .45)
# C: one tick per day as the planet laps, then the hit
for i in range(8): add(fo, beep(1180 + 60 * i, .06), 8.95 + i * (2.1 / 8), .22, -.4 + .1 * i)
# D: TESS — reaction-wheel hum, data chirps, the highlighted dip
t = T(7.1); hum = (np.sin(2 * np.pi * 118 * t) + .4 * np.sin(2 * np.pi * 236.5 * t) + .2 * bp(rng.standard_normal(len(t)), 400, 900)) * env(t, 7.1, .5, .5); add(fo, hum, 11.9, .12)
for tt in [12.4, 13.1, 13.25, 14.2, 15.0, 15.15, 16.3]: add(fo, chirp(2400, 3200, .05), tt, .1, .3)
add(fo, beep(1660, .09), 17.45, .25); add(fo, beep(1240, .12), 17.56, .2)
# E: the light curve sonified — a soft sine whose pitch dips with the starlight (same geometry as the picture)
KR = 0.1
def limb(d): d = min(d, 1); return (1 - .75 * (1 - np.sqrt(1 - d * d))) / .75
def dipf(px, pb):
    d = np.hypot(px, pb)
    if d >= 1 + KR: return 0.0
    f = 1.0 if d <= 1 - KR else (lambda x: x * x * (3 - 2 * x))((1 + KR - d) / (2 * KR))
    return KR * KR * limb(d) * f
TR = [(19.0, 20.9, .2, 0), (20.96, 23.3, .3, .13), (23.4, 25.35, .42, -.13), (25.4, 27.5, .87, 0), (27.55, 30.9, 1.28, 0)]
for (a, b, imp, off) in TR:
    t = T(b - a); u = t / (b - a); x = (u - .5 - off) * 3.6; dd = np.array([dipf(v, imp) for v in x])
    f = 660 * (1 - dd * 28); tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, b - a, .15, .25) * (.35 + 3.5 * dd)
    add(fo, tone, a, .22, 0)
for i in range(6): add(fo, tick(), 21.95 + i * .11, .35, .25)        # +6 h: clock ticking forward
for i in range(6): add(fo, tick(), 23.75 + i * .11, .35, -.25)       # −6 h
for i, tt in enumerate([25.5, 25.75, 26.0, 26.3]): add(fo, beep(880 + 110 * i, .1), tt, .16, -.3 + .2 * i)
add(fo, thud(), 28.8, .6)
# F: «sigue ahí» marker, the axis, the spinning-top hum with a slow wobble
add(fo, beep(1320, .08), 32.55, .2); add(fo, chirp(400, 1400, .5) * .6, 34.3, .25); add(fo, shimmer(1.2), 35.0, .2)
t = T(9.2); wob = 1 + .3 * np.sin(2 * np.pi * (1.05 / (2 * np.pi)) * t * 2); ftop = 210 * wob
top = (np.sin(2 * np.pi * np.cumsum(ftop) / SR) + .5 * np.sin(2 * np.pi * np.cumsum(ftop * 2.003) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * env(t, 9.2, .8, .6)
add(fo, lp(top, 1500), 34.3, .14)
# G: the unseen neighbour fades in (reversed shimmer), the pull
add(fo, shimmer(1.4)[::-1].copy(), 37.0, .3); add(fo, beep(990, .1), 39.4, .14)
t = T(1.1); add(fo, np.sin(2 * np.pi * np.cumsum(90 - 40 * t / 1.1) / SR) * (1 + .5 * np.sin(2 * np.pi * 9 * t)) * env(t, 1.1, .05, .3), 42.35, .45)
# H: the long wait
add(fo, whoosh(2.4, 120, 900), 45.3, .35); add(fo, pop(), 48.05, .25)
# I: the question
add(fo, beep(1760, .1), 49.8, .15); add(fo, pop(), 51.3, .22)
# J: the slow return to the opening frame
add(fo, whoosh(5.0, 150, 1400), 52.6, .35)
fo += (lp(rng.standard_normal(N), 260) * .008)[:, None]
def norm(x, p=.89): return x / np.abs(x).max() * p
wavfile.write('music.wav', SR, (norm(lp(mus, 11000)) * 32767).astype(np.int16))
wavfile.write('foley.wav', SR, (norm(fo) * 32767).astype(np.int16))
wavfile.write('stings.wav', SR, (norm(st) * 32767).astype(np.int16)); print('ok')
