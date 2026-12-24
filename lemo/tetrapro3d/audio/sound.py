# «Láser de pez» — new score «guanina»: glass kalimba arpeggios + a round sub bass + soft shaker in E major pentatonic at 96 bpm,
# airy pad. Foley from the word clock (words.json): water, bubbles, glass plates clicking into place, light pings, dye drops,
# blue pulses at the picture's own 5 Hz, threshold riser and the laser burst, falling lights, heartbeat for the implant.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
Wd = json.load(open('../words.json')); WS = lambda i: Wd[min(i, len(Wd) - 1)]['s']
DUR = round(Wd[-1]['e'] + 1.0, 2); SR = 48000; N = int(SR * DUR); rng = np.random.default_rng(84)
T_ = dict(b=WS(9), b2=WS(16), cm=WS(24), c=WS(27), c0=WS(32), d=WS(37), dPila=WS(42), hair=WS(49), e=WS(57), eBack=WS(63), f=WS(68), f2=WS(73), g=WS(78), gDye=WS(89), h=WS(95), i=WS(102), up=WS(107), beam=WS(110), j=WS(115), k=WS(126), k3=WS(130), l=WS(142), l2=WS(149), q=WS(157), s=WS(164), end=DUR)
def T(d): return np.arange(int(d * SR)) / SR
def lp(x, fc): b, a = signal.butter(2, min(fc, 20000) / (SR / 2)); return signal.lfilter(b, a, x, axis=0)
def hp(x, fc): b, a = signal.butter(2, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x, axis=0)
def bp(x, lo, hi): b, a = signal.butter(2, [lo / (SR / 2), min(hi, 20000) / (SR / 2)], 'band'); return signal.lfilter(b, a, x)
def mk(): return np.zeros((N, 2))
def add(buf, x, t0, g=1.0, pan=0.0, pan1=None):
    i = int(round(t0 * SR))
    if i < 0: x = x[-i:]; i = 0
    n = min(len(x), N - i)
    if n <= 0: return
    p = np.linspace(pan, pan if pan1 is None else pan1, n)
    buf[i:i + n, 0] += x[:n] * g * np.cos((p + 1) * np.pi / 4); buf[i:i + n, 1] += x[:n] * g * np.sin((p + 1) * np.pi / 4)
def note(m): return 440 * 2 ** ((m - 69) / 12)
def env(t, d, a=0.01, r=0.3): return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
# ---------------- instruments
def kal(m, d=1.7):      # glass kalimba: tine + glassy partials
    t = T(d); f = note(m); return (np.sin(2*np.pi*f*t) * np.exp(-t*3.2) + .35*np.sin(2*np.pi*f*2.0*t) * np.exp(-t*5) + .16*np.sin(2*np.pi*f*5.42*t) * np.exp(-t*16) + .06*rng.standard_normal(len(t)) * np.exp(-t*160)) * env(t, d, .002, .2)
def bass(m, d): t = T(d); f = note(m); return np.tanh(1.5*(np.sin(2*np.pi*f*t) + .25*np.sin(4*np.pi*f*t))) * env(t, d, .012, .12) * np.exp(-t*1.1)
def pad(ms, d):
    t = T(d); x = np.zeros(len(t))
    for m in ms:
        for det in (-.06, .05): f = note(m + det); x += np.sin(2*np.pi*f*t + m) + .3*np.sin(4*np.pi*f*t)
    return x / len(ms) * (1 + .15*np.sin(2*np.pi*.4*t)) * env(t, d, min(.9, d/3), min(1.1, d/3))
def shk(g=1): t = T(.09); return hp(rng.standard_normal(len(t)), 6000) * np.exp(-t*60) * g
BPM = 96; BEAT = 60 / BPM; S8 = BEAT / 2; BAR = BEAT * 4
CH = [(40, [64, 68, 71, 75, 76, 80]), (37, [61, 64, 68, 71, 73, 76]), (33, [61, 64, 69, 71, 73, 76]), (35, [59, 63, 66, 71, 73, 78])]
PAT = [0, 3, 1, 4, 2, 5, 3, 1]
mus = mk()
SECT = [(0, T_['b'], .9, .8, .5), (T_['b'], T_['c'], .8, .6, .5), (T_['c'], T_['d'], .5, .4, .7), (T_['d'], T_['f'] - .35, .7, .6, .6), (T_['f'] + .3, T_['f2'], .25, .3, .8), (T_['f2'], T_['h'], .7, .7, .5),
        (T_['h'], T_['up'], .6, .8, .4), (T_['beam'], T_['j'], 1.0, 1.0, .8), (T_['j'], T_['k'], .8, .8, .7), (T_['k'], T_['l'], .45, .5, .6), (T_['l'], T_['q'], .55, .6, .9), (T_['q'], DUR, .85, .8, .7)]
for a, b, kg, bg, pg in SECT:
    for k in range(int(a / BAR), int(b / BAR) + 1):
        root, ns = CH[k % 4]; b0 = k * BAR
        for s in range(8):
            tt = b0 + s * S8
            if tt < a - .01 or tt >= b: continue
            add(mus, kal(ns[PAT[s]] + 12), tt, .26 * kg * (1 if s % 2 == 0 else .7), .5 * np.sin(s * 2.1 + k))
            add(mus, shk(), tt, .05 * kg * (1.4 if s % 4 == 2 else .7), .3)
            if s in (0, 3, 6): add(mus, bass(root, S8 * (2.6 if s == 0 else 1.6)), tt, .42 * bg)
        g0, g1 = max(a, b0), min(b, b0 + BAR)
        if g1 - g0 > .3: add(mus, pad(ns[:3], g1 - g0 + .8), g0, .085 * pg)
# ---------------- stings
st = mk()
def boom(f0=48, d=2.4): t = T(d); x = np.sin(2*np.pi*f0*t*(1-.35*t/d)) * np.exp(-t*2.2) + lp(rng.standard_normal(len(t)), 300) * np.exp(-t*8) * .7; return x / np.abs(x).max()
add(st, boom(46), 0, 1); add(st, boom(40, 3), T_['beam'] + .05, 1); add(st, boom(56), T_['f'], .5); add(st, boom(52), T_['c0'] + .05, .4); add(st, boom(50), WS(131), .35); add(st, boom(48), T_['q'], .3)
# ---------------- foley
fo = mk()
def sweep(d, f0, f1, sh=1.2):
    t = T(d); n = rng.standard_normal(len(t)); y = np.zeros(len(t)); S = 28
    for s in range(S):
        a, z = s*len(t)//S, (s+1)*len(t)//S; fc = f0*(f1/f0)**((a+z)/2/len(t)); y[a:z] = bp(n[max(0, a-1500):z], fc*.6, fc*1.5)[-(z-a):]
    return y * np.sin(np.pi*t/d)**sh / (np.abs(y).max() + 1e-9)
def blub(f=500, d=.12): t = T(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.6*(t/d)**1.5))/SR) * np.sin(np.pi*t/d)**1.2
def glassc(f, d=.5): t = T(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r, a, k in [(1, 1, 14), (2.32, .5, 22), (4.25, .3, 35)]) * env(t, d, .001, .05)
def laser(d, f=196, g=1):   # a warm coherent hum: beating fifths plus fizz
    t = T(d); return g*(.5*np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*1.5*t) + .35*np.sin(2*np.pi*f*2.01*t) + .15*np.sin(2*np.pi*f*4*t)*(1+np.sin(2*np.pi*11*t)) + .12*hp(rng.standard_normal(len(t)), 5000))
def zap(): t = T(.5); return np.sin(2*np.pi*np.cumsum(300 + 2600*np.exp(-t*12))/SR)*np.exp(-t*7) + .5*hp(rng.standard_normal(len(t)), 2500)*np.exp(-t*18)
def water(a, b, g):
    d = b - a; t = T(d); n = lp(rng.standard_normal(len(t)), 420) * (1 + .5*np.sin(2*np.pi*.6*t)) * env(t, d, .15, .3); add(fo, n, a, g)
    tt = a + .1
    while tt < b - .15: add(fo, blub(300 + 700*rng.random(), .06 + .1*rng.random()), tt, .10 + .08*rng.random(), rng.uniform(-.7, .7)); tt += rng.exponential(.22)
# hook: burst, then the beam hum through the shot
add(fo, zap(), 0, .7); add(fo, laser(T_['b'] - .1) * env(T(T_['b'] - .1), T_['b'] - .1, .02, .25), 0, .16, -.3, .4)
water(0, T_['d'] - .1, .5)
add(fo, sweep(.9, 300, 1500), T_['b'] - .4, .4, -.8, .6)                          # shoal rushes in
add(fo, sweep(.9, 250, 1100), T_['b2'] - .35, .3, -.4, .2)                         # the hero turns
for k in range(9): add(fo, glassc(2200 + 40*k, .06), T_['cm'] - .1 + k*.045, .10, -.6 + .15*k)  # ruler marks
t = T(.75); add(fo, np.sin(2*np.pi*np.cumsum(900*np.exp(-t*2.6))/SR) * env(t, .75, .02, .3), T_['c0'] + .15, .28)   # the colour drains
add(fo, sweep(1.3, 2400, 200), T_['d'] - .45, .55, 0, 0)                           # dive into the skin
c0, c1 = T_['dPila'] - .1, WS(46) + .3                                             # 20 platelets click in
for k in range(20): add(fo, glassc(1300 * 2**(k/24), .35), c0 + (k + .5)/20*(c1 - c0), .16, .7*(-1)**k)
add(fo, sweep(.7, 500, 3000), T_['hair'] - .3, .3, -.5, .5); add(fo, glassc(3900, .9), T_['hair'] + .15, .16, -.5)
t = T(.8); rub = bp(rng.standard_normal(len(t)), 200, 900) * (np.sin(2*np.pi*13*t) > 0) ; add(fo, lp(rub, 900) * env(t, .8, .1, .3), WS(55), .22, .5)   # hair cuticle scrape
add(fo, sweep(.75, 900, 5000, .8), T_['e'] + .1, .3, -.9, 0); add(fo, glassc(1760, 1.2), T_['e'] + .8, .3); add(fo, glassc(2637, 1.4), T_['eBack'] - .3, .3, .4); add(fo, sweep(.6, 5000, 1200, .8), T_['eBack'] - .3, .22, 0, .9)
# classic laser: photons ticking between the mirrors, then the beam
tt = T_['f'] + .1; k = 0
while tt < T_['g'] - .2: add(fo, glassc(1500 if k % 2 else 1900, .12), tt, .09, -.7 if k % 2 else .7); k += 1; tt += .2 if tt < T_['f2'] else .1
d = T_['g'] - T_['f2'] - .1; t = T(d); add(fo, laser(d, 147) * np.minimum(1, (t/1.1)**2) * env(t, d, .02, .25), T_['f2'] + .1, .13)
# the dish and the dye (over a quiet lab air hum)
d = T_['j'] - T_['g']; t = T(d); add(fo, (lp(rng.standard_normal(len(t)), 260) + .12*np.sin(2*np.pi*100*t)) * env(t, d, .3, .3), T_['g'], .16)
for k in range(4): add(fo, blub(260 + 40*k, .07), WS(83) + .16*k, .22, -.4 + .25*k)
add(fo, glassc(900, .6), T_['g'] - .05, .28); add(fo, sweep(.8, 400, 1200), T_['gDye'] - .75, .2, .8, .1)
for k in range(4):
    tt = T_['gDye'] + k*.42 + .33; add(fo, blub(700 + 90*k, .11), tt, .4, .05); t = T(.25); add(fo, bp(rng.standard_normal(len(t)), 900, 3500)*np.exp(-t*28), tt, .14)
# blue pulses: the picture fires them at 5 Hz, louder with energy; the glow is a soft shimmer
add(fo, sweep(.7, 600, 2000), T_['h'] - .4, .25, -.6, .3)
for k in range(int(np.ceil((T_['h'] - .1) * 5)), int((T_['j'] - .1) * 5)):
    tt = k / 5; E = .35 if tt < T_['up'] else .35 + .65*min(1, (tt - T_['up'])/(T_['beam'] - T_['up'])); t = T(.12); add(fo, (np.sin(2*np.pi*(700 + 900*E)*t)*np.exp(-t*45) + .4*hp(rng.standard_normal(len(t)), 3000)*np.exp(-t*70)), tt, .30*E, -.35)
d = T_['up'] - T_['i']; t = T(d); add(fo, bp(rng.standard_normal(len(t)), 2500, 6000) * (1 + np.sin(2*np.pi*5*t)) * env(t, d, .3, .3), T_['i'], .05)
d = T_['beam'] - T_['up'] + .05; t = T(d); add(fo, (sweep(d, 250, 5000, .4) + .5*np.sin(2*np.pi*np.cumsum(180*2**(3*t/d))/SR)) * (t/d)**2, T_['up'], .6)
add(fo, zap(), T_['beam'] + .05, 1.0); d = T_['j'] - T_['beam'] - .1; t = T(d); add(fo, laser(d) * env(t, d, .02, .3), T_['beam'] + .05, .26, -.2, .6)
# light rattling between the fish's own platelets
tt = T_['j']; k = 0
while tt < T_['k'] - .2: add(fo, glassc(1300 * 2**([0, 4, 7, 11, 14][k % 5]/12), .3), tt, .10, .6*(-1)**k); k += 1; tt += .125
d = T_['k'] - T_['j']; t = T(d); add(fo, laser(d) * env(t, d, .1, .3), T_['j'], .09)
# 100 lights on; 97 go out; 3 fall and ring
for k in range(19): add(fo, glassc(1000 + 60*k, .1), T_['k'] - .1 + k*.025, .10, -.6 + k/15)
t = T(.7); add(fo, np.sin(2*np.pi*np.cumsum(500*np.exp(-t*3))/SR) * env(t, .7, .02, .3), T_['k3'] + .1, .25)
add(fo, sweep(1.1, 2600, 700), T_['k3'] + .3, .18)
for k, m in enumerate([76, 80, 83]): add(fo, kal(m + 12, 1.4), T_['k3'] + 1.38 + k*.09, .30, -.4 + .4*k)
# implant: heartbeat and a soft capsule hum
tt = T_['l'] + .05
while tt < T_['q'] - .4:
    for o, g in ((0, 1), (.22, .7)): t = T(.22); add(fo, np.sin(2*np.pi*58*t*(1 - .4*t))*np.exp(-t*18), tt + o, .6*g)
    tt += .85
d = T_['q'] - T_['l2']; t = T(d); add(fo, laser(d) * env(t, d, .5, .4), T_['l2'] - .1, .10); add(fo, glassc(1318, 1.2), T_['l2'] - .1, .2)
# question, subscribe, loop
water(T_['q'] - .1, DUR, .5); add(fo, sweep(.8, 300, 1300), T_['q'] - .35, .35, -.5, .3); add(fo, blub(420, .16), T_['q'] + .45, .4); add(fo, blub(620, .14), T_['s'] + .95, .35)
d = DUR - T_['s'] - 1.7; t = T(d); add(fo, laser(d) * (t/d), T_['s'] + 1.7, .14); add(fo, sweep(1.4, 200, 4200, .5) * (T(1.4)/1.4)**2, DUR - 1.4, .5)
# near-silences before «lo raro» and before the beam
for h0, h1 in [(T_['f'] - .35, T_['f'] - .02), (T_['beam'] - .10, T_['beam'] + .03)]:
    i0, i1 = int(h0*SR), int(h1*SR); mus[i0:i1] *= .04; fo[i0:i1] *= .15
for name, buf in [('music', mus), ('stings', st), ('foley', fo)]: buf = buf / (np.abs(buf).max() + 1e-9) * .9; wavfile.write(f'{name}.wav', SR, buf.astype(np.float32)); print(name, round(float(np.sqrt((buf**2).mean())), 4))
