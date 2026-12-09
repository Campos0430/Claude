# «Ojos de gata en caras humanas» — score: low felt piano + uneasy pad (D minor, 72 bpm, a tritone that never resolves),
# projector/lamp foley, purr, brain throb, memory shimmer and bus rumble synced to the picture.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 58.6; N = int(SR * DUR); rng = np.random.default_rng(70)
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
def nrm(x): return x / (np.abs(x).max() + 1e-9)

def piano(f, d=2.5):
    t = T(d); x = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.2 + 1.5 * k)) / k ** 1.3 for k in (1, 2, 3, 4.01, 5.02))
    return lp(x * np.minimum(1, t / 0.004), 2500)
def pad(fs, d, bright=1.0):
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for k in range(5): x += 2 * ((f * (1 + (k - 2) * 0.004) * t + rng.uniform()) % 1) - 1
    x /= len(fs) * 5
    return lp(x, 500 + 600 * bright) * env(t, d, 1.0, 1.2)
def boom(g=1.0, f0=50):
    t = T(2.4); x = np.sin(2 * np.pi * f0 * t * (1 - 0.25 * t / 2.4)) * np.exp(-t * 2.2) + lp(rng.standard_normal(len(t)), 260) * np.exp(-t * 5) * 0.6
    return nrm(x) * g
BEAT = 60 / 100; BAR = BEAT * 4
CH = [[41, 53, 57, 60], [36, 48, 52, 55], [38, 50, 53, 57], [34, 46, 50, 53]]     # F  C  Dm  Bb (playful)
MEL = [72, 69, 72, 74, 77, 74, 72, 69]
mus = mk(); bi = 0; t0 = 0.0
while t0 < DUR:
    c = CH[bi % 4]; quiet = 30.5 < t0 < 35.0 or 49.2 < t0 < 52.8
    add(mus, pad([note(m) for m in c[1:]], BAR + 1.2, 0.9), t0, .32); add(mus, pad([note(c[0])], BAR + 1.2, 0.2), t0, .5)
    for q in range(4):
        tq = t0 + q * BEAT
        if not quiet:
            add(mus, piano(note(MEL[(bi * 4 + q) % 8]), 1.0), tq, .2, -.3 + .2 * q); add(mus, piano(note(MEL[(bi * 4 + q + 3) % 8] - 12), 0.6), tq + BEAT / 2, .1, .3)
        if q == 0: add(mus, piano(note(c[0] + 12), 3.5), tq, .3)
    t0 += BAR; bi += 1
fade = np.ones(N); fade[int((DUR - 0.8) * SR):] = np.linspace(1, 0.6, N - int((DUR - 0.8) * SR)); mus *= fade[:, None]
st = mk()
for tt, g, f in [(0.0, 1.0, 46), (7.0, .5, 52), (11.0, .7, 44), (16.2, .4, 60), (25.2, .6, 50), (41.5, .5, 55), (57.5, .45, 55)]: add(st, boom(g, f), tt, g)
fo = mk()
def whoosh(d, f0=300, f1=2400):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 24
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 + (f1 - f0) * np.sin(np.pi * (a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, min(20000, fc * 1.5))[-(z - a):]
    return nrm(y) * np.sin(np.pi * t / d) ** 1.2
def clunk():  # cartoon boing
    t = T(0.45); f = 220 + 160 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 5); return nrm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6))
def click(): t = T(0.12); return np.sin(2 * np.pi * (900 + 700 * np.exp(-t * 60)) * t) * np.exp(-t * 35) * 0.8
def hum(d, f=100): return np.zeros(int(d * SR))
def purr(d):
    t = T(d); am = 0.5 + 0.5 * np.sin(2 * np.pi * 25 * t) ** 2; br = 0.6 + 0.4 * np.sin(2 * np.pi * t / 1.6) ** 2
    return nrm(lp(rng.standard_normal(len(t)), 300) * am * br + 0.3 * np.sin(2 * np.pi * 25 * t) * br) * env(t, d, .3, .4)
def throb(): t = T(0.5); return np.sin(2 * np.pi * 55 * t) * np.exp(-t * 10) + 0.6 * np.sin(2 * np.pi * 50 * np.maximum(0, t - 0.18)) * np.exp(-np.maximum(0, t - 0.18) * 12) * (t > 0.18)
def shimmer(d, f0=1800):
    t = T(d); x = sum(np.sin(2 * np.pi * f0 * r * t + rng.uniform() * 6) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + k) * t)) for k, r in enumerate((1, 1.26, 1.5, 1.89, 2.52)))
    return x * env(t, d, .2, .5) / 5
def crackle(d): t = T(d); x = rng.standard_normal(len(t)) * (rng.uniform(size=len(t)) < 0.004); return bp(np.convolve(x, np.exp(-np.arange(200) / 30), 'same'), 1000, 6000) * env(t, d, .05, .2)
def pop(): t = T(0.08); return np.sin(2 * np.pi * (500 + 900 * np.exp(-t * 80)) * t) * np.exp(-t * 40)
def brush(d): t = T(d); return bp(rng.standard_normal(len(t)), 1200, 5000) * np.sin(np.pi * t / d) ** 2
def rumble(d): t = T(d); return lp(rng.standard_normal(len(t)), 160) * (0.7 + 0.3 * np.sin(2 * np.pi * 2.3 * t)) * env(t, d, .4, .6) * 0.7
def tick(): t = T(0.03); return bp(rng.standard_normal(len(t)), 2500, 7000) * np.exp(-t * 200)
# hook: projector on, lamp hum, the one flicker back to human
add(fo, nrm(shimmer(0.8, 1600)), 0.0, .3); add(fo, nrm(hum(3.2)), 0.0, .12); add(fo, click(), 1.55, .5); add(fo, click(), 1.7, .5)
for k in range(1, 13): add(fo, click(), 3.2 + k / 6, .25, rng.uniform(-.7, .7))
add(fo, whoosh(1.0, 300, 1500), 5.2, .35)
for k in range(9): add(fo, throb(), 7.1 + k * 0.48, .5)
add(fo, nrm(shimmer(1.0, 900)), 11.0, .25); add(fo, nrm(crackle(1.4)), 11.9, .55)
add(fo, whoosh(1.0, 300, 1800), 16.0, .35); add(fo, pop(), 17.3, .4); add(fo, nrm(hum(7.9)), 17.3, .1)
add(fo, nrm(shimmer(1.2)), 19.3, .25); add(fo, purr(4.4), 20.5, .2); add(fo, nrm(shimmer(0.8, 700)), 22.5, .2)
for k in range(3): add(fo, nrm(brush(0.4)), 23.9 + k * 0.25, .3, -.5 + .5 * k)
add(fo, whoosh(0.9, 1500, 300), 25.1, .4); add(fo, purr(6.2), 25.3, .32); add(fo, nrm(shimmer(1.4, 2400)[::-1]), 28.5, .3)
add(fo, clunk(), 32.0, .5, -.3); add(fo, clunk(), 32.1, .45, .3)
add(fo, nrm(shimmer(6.2, 1200)), 35.1, .14)
add(fo, whoosh(0.7, 600, 3000), 39.6, .35, -.3); add(fo, whoosh(0.7, 600, 3000), 39.65, .35, .3); add(fo, click(), 40.22, .6)
add(fo, nrm(rumble(7.8)), 41.5, .45)
for k in range(10): add(fo, pop(), 44.7 + k * 0.09, .35, rng.uniform(-.7, .7))
for k in range(6): add(fo, tick(), 47.65 + k * 0.25, .4)
for k in range(8): add(fo, click(), 49.3 + k / 2.2, .3)
add(fo, whoosh(1.4, 300, 1800), 52.8, .35); add(fo, pop(), 57.52, .35)
for name, buf in [('music', mus), ('stings', st), ('foley', fo)]:
    wavfile.write(f'audio/{name}.wav', SR, (buf / (np.abs(buf).max() + 1e-9) * 0.9).astype(np.float32))
print('ok')
