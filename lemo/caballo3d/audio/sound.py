# «Caballos de azufre» — score: galloping 6/8 ostinato (filtered-saw low strings), timpani, shaker, brass-like pad, D minor, 112 bpm (dotted-quarter pulse);
# cell scenes switch to glassy FM bells over a sub drone. Foley synced to the picture: hoof strikes computed from the gait code (each leg's stance start),
# breath/snorts, sulfur fizz, flash whoosh + ignition, cell ambience and molecule bubbles, mitochondria power-down, DNA hum + chimes,
# duplicate "zip", stamps, switch-off, enzyme pops/gulps, check blips / buzz, lab room tone, plain wind.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 58.6; N = int(SR * DUR); rng = np.random.default_rng(74)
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
def verb(x, n=7, d0=0.031, fb=0.5, lpf=4000):
    out = np.concatenate([x, np.zeros(int(SR * 1.6))]); y = x.copy()
    for k in range(1, n + 1):
        y = lp(y, lpf) * fb; i = int(d0 * SR * k * (1 + 0.29 * (k % 3))); out[i:i + len(y)] += y * (0.7 if k % 2 else -0.7)
    return out
def saw(f, t): ph = (f * t) % 1.0; return 2 * ph - 1
# ---------------- instruments
def lowstr(f, d=0.22): t = T(d); x = saw(f, t) + 0.6 * saw(f * 1.004, t); return (lp(x, 800) + 0.7 * lp(x, 2600) * np.exp(-t * 18)) * env(t, d, 0.006, 0.06)
def pad(f, d): t = T(d); x = sum(saw(f * k, t) for k in (1, 1.003, 0.997)) / 3; return lp(x, 1300) * env(t, d, 0.25, 0.5)
def timp(f=65, g=1.0): t = T(1.2); fr = f * (1 + 0.25 * np.exp(-t * 20)); x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 3.5) + 0.3 * lp(noise(1.2), 500) * np.exp(-t * 18); return x * g
def shaker(): t = T(0.07); return hp(noise(0.07), 5000) * np.exp(-t * 60)
def fmbell(f, d=2.0): t = T(d); m = np.sin(2 * np.pi * f * 3.5 * t) * 2.2 * np.exp(-t * 3); return np.sin(2 * np.pi * f * t + m) * np.exp(-t * 2.2) * np.minimum(1, t / 0.003)
def sub(f, d): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(t, d, 0.6, 0.6)
BPM = 112; Q = 60 / BPM; E8 = Q / 2                 # eighth; 6/8 bar = 6 eighths
BAR = 6 * E8
CH = [[38, 50, 53, 57], [34, 46, 50, 53], [36, 48, 52, 55], [33, 45, 49, 52]]   # Dm, Bb, C, A
GALLOP = [(0, 4.35), (27.68, 30.72), (41.42, 45.5), (49.7, DUR + 1)]          # arena: full band
CELLS = [(4.35, 12.82), (12.82, 27.68), (30.72, 41.42), (45.5, 49.7)]          # micro / lab: bells + drone
mus = mk()
def inside(t, L): return any(a <= t < b for a, b in L)
t = 0.0; j = 0
while t < DUR:
    bi = int(t / BAR); c = CH[bi % 4]; pos = j % 6
    if inside(t, GALLOP):
        if pos in (0, 2, 3, 5): add(mus, lowstr(note(c[0] + (12 if pos in (2, 5) else 0))), t, .22 if pos in (0, 3) else .14)
        if pos == 0: add(mus, timp(note(c[0])), t, .35)
        if pos == 3 and bi % 2: add(mus, timp(note(c[0] + 7) / 2, 0.6), t, .25)
        add(mus, shaker(), t, .05 if pos % 3 == 0 else .025, .3)
        if pos == 0: add(mus, pad(note(c[1]), BAR + 0.3), t, .05, -.3); add(mus, pad(note(c[2]), BAR + 0.3), t, .04, .3); add(mus, pad(note(c[3]), BAR + 0.3), t, .03, 0)
    elif inside(t, CELLS):
        if pos == 0: add(mus, sub(note(c[0] - 12 + 24) / 2, BAR + 0.4), t, .18)
        if pos in (0, 2, 4): m = c[[1, 2, 3, 2, 3, 1][(j // 2) % 6]] + 24; add(mus, fmbell(note(m)), t, .05, -.4 + ((j * 3) % 5) / 5)
        if pos == 0: add(mus, pad(note(c[2]), BAR + 0.3), t, .03)
    t += E8; j += 1
# breaths in the music before big reveals
for (a, b) in [(9.3, 9.48), (32.8, 33.0), (49.55, 49.7)]:
    i0, i1 = int(a * SR), int(b * SR); mus[i0:i1] *= np.linspace(1, 0.2, i1 - i0)[:, None]
fo = np.ones(N); i0 = int((DUR - 0.8) * SR); fo[i0:] = np.linspace(1, 0.45, N - i0); mus *= fo[:, None]
mus = np.stack([verb(mus[:, 0])[:N], verb(mus[:, 1])[:N]], 1) * 0.6

# ---------------- stings
st = mk()
def boom(d=1.6): t = T(d); f = 46 * (1 + 0.8 * np.exp(-t * 10)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.5) + 0.4 * lp(noise(d), 300) * np.exp(-t * 6)
def stamp(): t = T(0.4); return (lp(noise(0.4), 900) * np.exp(-t * 28) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 18)) * 1.2
def riser(d): t = T(d); f = 200 * np.exp(np.log(12) * t / d); return bp(noise(d), 300, 5000) * (t / d) ** 2 + 0.3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 3
add(st, boom(), 0, 1.0); add(st, boom(1.2), 58.3, 0.45); add(st, boom(1.4), 4.35, 0.6); add(st, boom(1.0), 12.82, 0.35)
add(st, boom(1.2), 26.18, 0.5); add(st, boom(1.4), 33.62, 0.6); add(st, boom(1.0), 49.7, 0.45); add(st, boom(0.9), 27.68, 0.35)
for t in [11.2, 21.62, 45.5]: add(st, stamp(), t, 0.9)
add(st, riser(0.6), 3.75, 0.5)

# ---------------- foley
fl = mk()
def hoof(g=1.0): t = T(0.18); x = lp(noise(0.18), 700) * np.exp(-t * 45) + 0.8 * np.sin(2 * np.pi * (70 + 40 * np.exp(-t * 40)) * t) * np.exp(-t * 30) + 0.25 * bp(noise(0.18), 1500, 5000) * np.exp(-t * 25); return x * g
def snort(d=0.45): t = T(d); x = bp(noise(d), 300, 1800) * env(t, d, 0.02, 0.2) * (0.7 + 0.3 * np.sin(2 * np.pi * 38 * t)); return x
def breath(d=0.35): t = T(d); return bp(noise(d), 400, 2500) * np.sin(np.pi * t / d) ** 2
def fizz(d): t = T(d); x = hp(noise(d), 4000) * (rng.random(int(d * SR)) < 0.05); return lp(x, 12000) * env(t, d, 0.3, 0.4)
def whoosh(d, lo=300, hi=3000):
    n = 8; L = int(d * SR) // n; x = rng.standard_normal(L * n)
    y = np.concatenate([bp(x[k * L:(k + 1) * L], lo + (hi - lo) * k / n, lo + (hi - lo) * k / n + 600) for k in range(n)])
    return y * np.sin(np.pi * np.arange(L * n) / (L * n))
def ignite(d=1.0): t = T(d); return lp(noise(d), 900) * np.minimum(1, t / 0.03) * np.exp(-t * 3) * (1 + 0.5 * np.sin(2 * np.pi * 9 * t))
def bubbles(d, rate=12, lo=400, hi=1400):
    x = np.zeros(int(d * SR))
    for _ in range(int(d * rate)):
        t0 = rng.uniform(0, max(0.01, d - 0.06)); f = rng.uniform(lo, hi); tt = T(0.05); b = np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * tt / 0.05)) / SR) * np.exp(-tt * 70); i = int(t0 * SR); x[i:i + len(b)] += b
    return x
def rumble(d): t = T(d); return lp(noise(d), 160) * env(t, d, 0.3, 0.3) * 3
def powerdown(d, f0=420, f1=60): t = T(d); f = f0 * (f1 / f0) ** (t / d); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * saw(1, t) * 0) * env(t, d, 0.05, 0.2)
def powerup(d, f0=80, f1=500): return powerdown(d, f0, f1)
def hum(d, f=110): t = T(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) + 0.1 * np.sin(2 * np.pi * 3.02 * f * t)) * env(t, d, 0.3, 0.4)
def chime(f, d=1.4): return fmbell(f, d)
def ping(f=1800): t = T(0.5); return np.sin(2 * np.pi * f * t) * np.exp(-t * 9)
def zipdup(d=0.6): t = T(d); f = 300 + 2500 * (t / d); return bp(noise(d), 800, 6000) * (np.sin(2 * np.pi * np.cumsum(f / 20) / SR) > 0) * env(t, d, 0.02, 0.1) * 0.6 + 0.4 * np.sin(2 * np.pi * np.cumsum(f) / SR) * env(t, d, 0.02, 0.1)
def click(f=3000): t = T(0.03); return bp(noise(0.03), f * 0.7, f * 1.3) * np.exp(-t * 200)
def tick(): t = T(0.04); return (np.sin(2 * np.pi * 2600 * t) + 0.5 * bp(noise(0.04), 2000, 6000)) * np.exp(-t * 160)
def pop(f=300): t = T(0.12); return np.sin(2 * np.pi * np.cumsum(f * (1 + 3 * np.exp(-t * 40))) / SR) * np.exp(-t * 30)
def gulp(): t = T(0.18); f = 260 * (1 - 0.5 * t / 0.18); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.18) ** 2
def sparkle(d=0.4): x = np.zeros(int(d * SR));
def blip_ok(): return ping(1320) * 0.6 + np.concatenate([np.zeros(int(0.08 * SR)), ping(1980)])[:int(0.5 * SR)] * 0.5
def buzz(): t = T(0.35); return lp(np.sign(np.sin(2 * np.pi * 110 * t)), 1200) * env(t, 0.35, 0.01, 0.08)
def wind(d, lo=150, hi=900): t = T(d); return bp(noise(d), lo, hi) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.25 * t + 1)) * env(t, d, 0.4, 0.4)
# hoof strikes from the gait code: leg offsets (0.62, 0.52, 0.10, 0.00); a leg lands when (phase + off) % 1 == 0
def strikes(a, b, per, ph0=0.0, g=1.0, pan=0.0):
    for off, gg, pp in [(0.62, 1.0, -.15), (0.52, 0.9, .15), (0.10, 1.0, -.1), (0.0, 0.85, .1)]:
        n = np.ceil((a / per + ph0 + off)); 
        while True:
            t = (n - off - ph0) * per
            if t >= b: break
            if t >= a: add(fl, hoof(rng.uniform(0.8, 1.1)), t, 0.5 * g * gg, pan + pp)
            n += 1
PER = 0.42
strikes(0, 4.3, PER, 0, 1.0); strikes(27.68, 30.72, PER * 0.92, 0, 1.0)
strikes(49.7, 53.38, PER, 0, 0.85, .2); strikes(49.7, 53.38, PER * 0.9, 0.37, 0.7, -.2)
phK = round(DUR / PER) - DUR / PER; strikes(53.38, DUR, PER, phK, 0.8)
for (a, b) in [(0, 4.35), (27.68, 30.72), (41.42, 45.5), (49.7, DUR)]: add(fl, wind(b - a, 200, 900), a, 0.06)
add(fl, snort(), 1.2, 0.25, .2); add(fl, snort(), 28.1, 0.3); add(fl, breath(), 29.0, 0.25); add(fl, breath(), 29.6, 0.3); add(fl, snort(0.5), 51.0, 0.2, .3); add(fl, snort(), 56.0, 0.2)
add(fl, fizz(3.4), 0.1, 0.15); add(fl, fizz(2.5), 27.9, 0.12); add(fl, fizz(2.5), 56.0, 0.1)
add(fl, whoosh(0.8, 400, 4500), 3.6, 0.45); add(fl, ignite(1.1), 4.35, 0.5)
# cell ambience + molecules
for (a, b) in [(4.35, 12.82), (23.02, 27.68), (32.9, 41.42)]:
    d = b - a; add(fl, rumble(d), a, 0.12); add(fl, bubbles(d, 9), a, 0.06, -.3); add(fl, bubbles(d, 7, 600, 1800), a, 0.05, .3)
add(fl, pop(520), 5.35, 0.3); add(fl, bubbles(0.8, 25, 300, 700), 7.05, 0.15)   # the molecule appears; "rotten egg" glug
add(fl, bubbles(2.0, 40), 9.5, 0.12); add(fl, powerdown(1.8, 360, 50), 9.9, 0.18); add(fl, rumble(1.5), 10.6, 0.15)
# DNA
add(fl, hum(10.2, 98), 12.82, 0.1); add(fl, hum(10.2, 147), 12.82, 0.04)
for i in range(4): add(fl, chime(note(74 + [0, 3, 7, 12][i]), 1.2), 15.75 + i * 0.16, 0.18, -.3 + i * .2)
add(fl, ping(2200), 17.95, 0.25, -.3); add(fl, zipdup(0.9), 19.0, 0.35, .3); add(fl, ping(2600), 19.7, 0.2, .3)
add(fl, bubbles(2.3, 30, 700, 2200), 20.6, 0.12, .3)
add(fl, ignite(1.4), 26.18, 0.45); add(fl, powerup(0.6, 120, 400), 25.6, 0.1)
# oxygen meter ticks down
for i in range(10): add(fl, tick(), 28.5 + i * 0.11, 0.12)
# copy switched off; respiration falls
add(fl, hum(2.2, 98), 30.72, 0.08); add(fl, click(1500), 31.05, 0.6); add(fl, powerdown(0.7, 500, 120), 31.08, 0.2)
add(fl, powerdown(1.7, 300, 70), 33.0, 0.2); 
for i in range(12): add(fl, tick(), 33.0 + i * 0.13, 0.1)
# enzymes appear and eat the gas
for i, t in enumerate([36.95, 37.12, 37.3]): add(fl, pop(240 + 60 * i), t, 0.4, -.3 + .3 * i)
for k in range(14): t = 37.6 + k * 0.27 + rng.uniform(-.05, .05); add(fl, gulp(), t, 0.22, rng.uniform(-.4, .4)); add(fl, fizz(0.25), t + 0.08, 0.15)
# lineup checks
add(fl, blip_ok(), 41.5, 0.35, -.3); add(fl, blip_ok(), 42.4, 0.35, .1); add(fl, buzz(), 43.8, 0.22, .3)
# lab
add(fl, hum(4.2, 60), 45.5, 0.06); add(fl, hum(4.2, 120), 45.5, 0.03); add(fl, click(2200), 46.2, 0.4); add(fl, blip_ok(), 46.2, 0.3); add(fl, buzz(), 48.05, 0.2)
add(fl, whoosh(0.6, 300, 3000), 53.38, 0.25)
def norm(x, pk=0.9): return x * pk / (np.abs(x).max() + 1e-9)
for name, b in [('music', mus), ('stings', st), ('foley', fl)]: wavfile.write(f'{name}.wav', SR, (norm(b) * 32767).astype(np.int16))
print('ok')
