# «Agujeros negros a la fuga» — new score «fuga»: a sequenced analog bass (saw + square through a resonant low-pass with a
# filter envelope) in D minor at 100 bpm, a glass-harmonica pad (pure partials, slow swell), a low drone; and foley synced to
# the picture from the word clock (words.json): frame-0 impact + pass-by, speed counter, a real gravitational-wave chirp,
# the merger boom and ring-down, the kick, pendulum pass-bys at every centre crossing, data rain, bars, stamps, glass pings.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
Wd = json.load(open('../words.json')); WS = lambda i: Wd[min(i, len(Wd) - 1)]['s']
DUR = round(Wd[-1]['e'] + 1.1, 2); SR = 48000; N = int(SR * DUR); rng = np.random.default_rng(83)
T_ = dict(b=WS(14), c=WS(22), cWave=WS(27), cMerge=WS(36), cKick=WS(39), d=WS(43), dPend=WS(48), e=WS(64), f=WS(76), fQ=WS(85), fRed=WS(93),
          g=WS(101), gBars=WS(111), gX3=WS(121), h=WS(125), hHalf=WS(131), i=WS(144), j=WS(156), end=DUR)
def T(d): return np.arange(int(d * SR)) / SR
def lp(x, fc): b, a = signal.butter(2, min(fc, 20000) / (SR / 2)); return signal.lfilter(b, a, x, axis=0)
def hp(x, fc): b, a = signal.butter(2, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x, axis=0)
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), min(hi, 20000) / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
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
def svf(x, fc, q):   # resonant state-variable low-pass, fc may vary per sample
    y = np.zeros(len(x)); low = band = 0.0; fc = np.broadcast_to(fc, x.shape)
    for n in range(len(x)):
        f = 2 * np.sin(np.pi * min(fc[n], 8000) / SR); low += f * band; high = x[n] - low - q * band; band += f * high; y[n] = low
    return y
# ---------------- instruments
def bassnote(f, d, cut=900, acc=1.0):
    t = T(d); x = 0.6 * (2 * ((f * t) % 1) - 1) + 0.4 * np.sign(np.sin(2 * np.pi * f * 1.003 * t))
    fc = 120 + cut * acc * np.exp(-t * 18); y = svf(x, fc, 0.35)
    return y * env(t, d, .004, .05)
def glass(f, d):
    t = T(d); x = sum(a * np.sin(2 * np.pi * f * k * t + k) for k, a in [(1, 1), (2.01, .35), (3.0, .12), (4.98, .05)])
    return x * (1 + 0.15 * np.sin(2 * np.pi * 5.2 * t)) * env(t, d, min(0.8, d / 3), min(1.2, d / 3))
def ping(f, d=1.6):
    t = T(d); x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)
    return x * np.exp(-t * 3.2) * env(t, d, .002, .2)
def drone(f, d):
    t = T(d); x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 0.3) + 0.3 * lp(rng.standard_normal(len(t)), 120)
    return x * env(t, d, 1.0, 1.0)
def boom(g=1.0, f0=48, d=2.6):
    t = T(d); ph = 2 * np.pi * f0 * t * (1 - 0.35 * t / d); x = np.sin(ph) * np.exp(-t * 2.0) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t * 7) * 0.7
    return x * g / np.abs(x).max()
BPM = 100; BEAT = 60 / BPM; S16 = BEAT / 4
# D minor: Dm – Bb – C – A(sus)  (roots, bass riff degrees)
PROG = [(38, [0, 0, 12, 0, 7, 0, 10, 12]), (34, [0, 0, 12, 0, 7, 0, 12, 14]), (36, [0, 0, 12, 0, 7, 0, 10, 12]), (33, [0, 0, 12, 0, 5, 7, 12, 7])]
GL = [[62, 65, 69], [62, 65, 70], [64, 67, 72], [61, 64, 69]]
mus = mk()
# intensity per section: (t0, t1, bass gain, filter cut, glass gain)
SECT = [(0, T_['c'], .55, 1500, .5), (T_['c'], T_['cMerge'], .45, 900, .35), (T_['cMerge'], T_['d'] - 0.6, .5, 1700, .5),
        (T_['d'] + 0.35, T_['e'], .3, 700, .6), (T_['e'], T_['g'], .42, 1100, .5), (T_['g'], T_['h'] - 0.4, .5, 1500, .45),
        (T_['h'] + 0.3, T_['i'], .3, 800, .6), (T_['i'], T_['j'], .25, 700, .7), (T_['j'], DUR, .5, 1500, .5)]
for (a, b, bg, cut, gg) in SECT:
    k0 = int(a / (BEAT * 4)); k1 = int(b / (BEAT * 4)) + 1
    for k in range(k0, k1):
        root, riff = PROG[k % 4]; bar0 = k * BEAT * 4
        for s in range(16):
            tt = bar0 + s * S16
            if tt < a or tt >= b: continue
            m = root + riff[s % 8] + (12 if s % 4 == 2 else 0) * 0
            add(mus, bassnote(note(m), S16 * 0.9, cut, 1.4 if s % 4 == 0 else 0.8), tt, bg * (1.0 if s % 4 == 0 else 0.7), 0.15 * np.sin(s))
        g0 = max(a, bar0); g1 = min(b, bar0 + BEAT * 4)
        if g1 - g0 > 0.3:
            for j, m in enumerate(GL[k % 4]): add(mus, glass(note(m + 12), g1 - g0 + 1.0), g0, .09 * gg, -.5 + .5 * j)
add(mus, drone(note(26), DUR), 0, .16)
# hushes before «lo raro viene ahora» and before «es una pista»
for (h0, h1) in [(T_['d'] - 0.6, T_['d'] + 0.35), (T_['h'] - 0.4, T_['h'] + 0.3)]:
    i0, i1 = int(h0 * SR), int(h1 * SR); mus[i0:i1] *= 0.05
# ---------------- stings
st = mk()
add(st, boom(1.0, 44), 0.0, 1.0)
add(st, boom(1.0, 38, 3.5), T_['cMerge'], 1.0)            # merger
add(st, boom(.6, 56), T_['d'] + 0.35, .55)                   # «lo raro»
add(st, boom(.6, 50), T_['h'], .55)                          # PISTA
add(st, boom(.5, 60), T_['gX3'], .45)                        # ×3
add(st, boom(.5, 46), T_['i'], .35)                          # question
# ---------------- foley
fo = mk()
def noise_sweep(d, f0, f1, shape=1.2):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 28
    for s in range(S):
        a, z = s * len(t) // S, (s + 1) * len(t) // S; fc = f0 * (f1 / f0) ** ((a + z) / 2 / len(t)); y[a:z] = bp(n[max(0, a - 1500):z], fc * .6, fc * 1.5)[-(z - a):]
    return y * np.sin(np.pi * t / d) ** shape / (np.abs(y).max() + 1e-9)
def passby(d=1.2, f0=500, f1=2600):    # doppler pass: rises then falls, with a tonal rumble
    t = T(d); x = np.concatenate([noise_sweep(d / 2, f0, f1, 0.6), noise_sweep(d - d / 2, f1, f0 * 0.6, 0.6)])[:len(t)]
    r = np.sin(2 * np.pi * (60 + 40 * np.sin(np.pi * t / d)) * t) * np.sin(np.pi * t / d) ** 2
    return 0.8 * x + 0.5 * r
def pan_add(buf, x, t0, g, p0, p1):
    n = len(x); pan = np.linspace(p0, p1, n); i = int(t0 * SR); n = min(n, N - i)
    if n <= 0: return
    buf[i:i + n, 0] += x[:n] * g * np.cos((pan[:n] + 1) * np.pi / 4); buf[i:i + n, 1] += x[:n] * g * np.sin((pan[:n] + 1) * np.pi / 4)
def tick(f=2600): t = T(0.03); return np.sin(2 * np.pi * f * t) * np.exp(-t * 180)
def thud(): t = T(0.35); return (np.sin(2 * np.pi * 90 * t) * np.exp(-t * 14) + 0.5 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 30))
def riser(d, f0=200, f1=3000): t = T(d); return noise_sweep(d, f0, f1, 0.5) * (t / d) ** 2
# hook: the hole rips across right → left; disc rumble under it
pan_add(fo, passby(1.6, 400, 2800), 0.0, .7, 0.8, -0.8)
t = T(T_['c']); rum = lp(rng.standard_normal(len(t)), 90) * 2.5 * env(t, T_['c'], .05, .6); add(fo, rum, 0, .35)
pan_add(fo, passby(1.2, 500, 2400), T_['b'] - 0.2, .45, 0.6, -0.6)
# speed counter: accelerating ticks
tt = T_['b']; k = 0
while tt < T_['b'] + 1.6: add(fo, tick(2000 + 30 * k), tt, .25, 0.3); k += 1; tt += max(0.03, 0.14 * (1 - (tt - T_['b']) / 1.7))
# gravitational-wave chirp: rising frequency and amplitude up to the merger, then ring-down
d = T_['cMerge'] - T_['c']; t = T(d); u = t / d
f = 28 + 330 * (1 - (1 - u) ** 0.375) ** 1.0; ph = 2 * np.pi * np.cumsum(f) / SR
ch = np.sin(ph) * (0.15 + 0.85 * u ** 2) + 0.25 * np.sin(2 * ph) * u ** 3
add(fo, ch * env(t, d, 0.4, 0.02), T_['c'], .5)
t = T(1.5); add(fo, np.sin(2 * np.pi * 360 * t) * np.exp(-t * 6) + 0.4 * np.sin(2 * np.pi * 720 * t) * np.exp(-t * 9), T_['cMerge'], .35)
add(fo, hp(rng.standard_normal(int(0.4 * SR)), 2000) * np.exp(-T(0.4) * 12), T_['cMerge'], .4)
# the kick: whoosh to the left
pan_add(fo, noise_sweep(1.3, 300, 3200, 0.8), T_['cMerge'] + 0.05, .7, 0.3, -0.9)
pan_add(fo, noise_sweep(1.0, 400, 2600, 0.8), T_['cKick'] - 0.1, .4, 0.2, -0.8)
# pendulum: a pass-by at every centre crossing (D/E), then the close swing (F)
W1 = 1.25; k = 0
while True:
    tc = T_['dPend'] + k * np.pi / W1
    if tc > T_['f'] - 0.3: break
    if k > 0: dirn = 1 if k % 2 else -1; pan_add(fo, passby(1.1, 350, 1800), tc - 0.55, .42, -0.7 * dirn, 0.7 * dirn)
    k += 1
k = 1
while True:
    tc = T_['f'] + k * np.pi / 1.1
    if tc > T_['g'] - 0.3: break
    dirn = 1 if k % 2 else -1; pan_add(fo, passby(1.0, 400, 2200), tc - 0.5, .3, 0.7 * dirn, -0.7 * dirn); k += 1
# title / label ticks
for tt in [T_['c'] + 0.05, T_['cWave'], T_['dPend'] + 0.15, T_['e'] + 0.05, T_['f'] + 0.05, T_['fQ'], T_['fRed'], T_['hHalf']]: add(fo, tick(1500), tt, .3, -0.2); add(fo, tick(2300), tt + 0.06, .2, 0.2)
# data: 100.000 dots raining in (granular crackle), bars rising, stamps
t = T(2.4); cr = (rng.random(len(t)) < 0.004 + 0.02 * np.sin(np.pi * t / 2.4)) * rng.standard_normal(len(t)); add(fo, hp(cr, 3000) * 2.0, T_['g'] + 0.2, .35)
t = T(1.0); add(fo, np.sin(2 * np.pi * np.cumsum(180 + 200 * t / 1.0) / SR) * env(t, 1.0, .05, .2), T_['gBars'] + 0.3, .2, -0.3)
t = T(1.2); add(fo, np.sin(2 * np.pi * np.cumsum(180 + 600 * t / 1.2) / SR) * env(t, 1.2, .05, .2), T_['gX3'] - 1.0, .25, 0.3)
for tt in [T_['gX3'], T_['h'] + 0.05]: add(fo, thud(), tt, .8)
# about half the quasars light up: glass pings
R = np.random.default_rng(5); ds = sorted(R.random(50) * 0.6)
for j, dd in enumerate(ds): add(fo, ping(note([74, 77, 81, 86][j % 4])), T_['hHalf'] + 0.6 + dd * 2.0 / 1.0, .07, -0.8 + 1.6 * (j % 10) / 9)
# question: shimmer + Sgr A* ping
add(fo, riser(1.2, 1500, 6000) * 0.3, T_['i'] - 0.6, .3); add(fo, ping(note(81), 2.5), T_['i'] + 0.8, .2)
add(fo, ping(note(86), 1.5), T_['j'] + 0.15, .15)
# loop: a riser into the frame-0 impact
add(fo, riser(1.6, 150, 3500), DUR - 1.6, .6)
for name, buf in [('music', mus), ('stings', st), ('foley', fo)]:
    buf = buf / (np.abs(buf).max() + 1e-9) * 0.9; wavfile.write(f'{name}.wav', SR, buf.astype(np.float32))
print('ok', DUR, T_)
