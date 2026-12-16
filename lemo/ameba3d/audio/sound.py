# «La ameba de fuego» — score: hard-mallet vibraphone 16ths + bowed glass pad + pulse bass, D lydian, 96 bpm.
# Foley synced to the picture: boiling-water bed, microscope turret clicks + focus servo on scale changes, steam hiss on the stream,
# division stretch + pop, thermometer fill and ticks, pen line, glass crack + stamp, counters, cyst crackle, clock ticks,
# cooling hiss + ice shimmer, shell crack, charge zaps, DNA zip + sparkle, card pops, button pop.
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR = 48000; DUR = 60.5; N = int(SR * DUR); rng = np.random.default_rng(76)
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
# ---------------- instruments
def vib(f, d=1.2):  # hard-mallet vibraphone with motor tremolo
    t = T(d); x = (np.sin(2*np.pi*f*t) + 0.25*np.sin(2*np.pi*f*4*t)*np.exp(-t*12) + 0.08*np.sin(2*np.pi*f*10*t)*np.exp(-t*40)) * np.exp(-t*2.2)
    return x * (1 + 0.25*np.sin(2*np.pi*5.5*t)) * np.minimum(1, t/0.002)
def glass(fs, d):
    t = T(d); x = np.zeros(len(t))
    for f in fs:
        for dt in (-0.003, 0.003): x += np.sin(2*np.pi*f*(1+dt)*t) + 0.2*np.sin(2*np.pi*2.0*f*t)
    return x / (len(fs)*2) * env(t, d, 0.8, 1.0)
def bass(f, d): t = T(d); x = np.sin(2*np.pi*f*t) + 0.4*np.sin(4*np.pi*f*t) + 0.15*np.sin(6*np.pi*f*t); return x*np.exp(-t*2.8)*np.minimum(1, t/0.006)
def glock(f, d=1.4): t = T(d); return (np.sin(2*np.pi*f*t) + 0.35*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*4))*np.exp(-t*2.6)*np.minimum(1, t/0.001)
def boom(g=1.0): t = T(1.8); f = 46*(1 + 1.0*np.exp(-t*14)); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*2.6) + 0.35*lp(rng.standard_normal(len(t)), 300)*np.exp(-t*10))*g
BEAT = 60/96; BAR = BEAT*4
CH = [[38, 57, 61, 64, 66, 68], [35, 54, 57, 61, 64, 66], [43, 54, 59, 62, 66, 68], [45, 57, 59, 64, 66, 69]]  # Dmaj9#11 · Bm9 · Gmaj7#11 · A6/9
# sections: (a, b, vib density 0..2, bass, pad gain, tint) tint: 0 = cool (fewer notes, higher pad)
SECT = [(0, 4.25, 2, 1, 1), (4.25, 9.3, 2, 1, 1), (9.3, 14.1, 1, 1, .9), (14.1, 18.0, 0, 0, 1.2), (18.0, 27.3, 1, 1, .9), (27.3, 28.05, 0, 0, 0),
        (28.05, 30.7, 2, 1, 1), (30.7, 36.1, 2, 1, 1), (36.1, 37.95, 1, 0, .7), (37.95, 40.45, 0, 0, 1.3), (40.45, 48.0, 2, 1, 1), (48.0, 51.4, 0, 1, 1.2),
        (51.4, 55.15, 1, 0, .9), (55.15, DUR + 1, 2, 1, 1)]
mus = mk()
for (a, b, ma, ba, pg) in SECT:
    t0 = a
    while t0 < b - 1e-6:
        bi = int(t0/BAR + 1e-6); c = CH[bi % 4]; end = min((bi+1)*BAR, b); d = end - t0
        if pg > 0: add(mus, glass([note(m) for m in c[1:4]], d + 1.0), t0, .09*pg)
        step = BEAT/4; j = int(np.ceil((t0 - bi*BAR)/step - 1e-6)); tt = bi*BAR + j*step
        while tt < end - 1e-6:
            if ma == 2 or (ma == 1 and j % 2 == 0):
                m = c[[1, 3, 5, 4, 2, 4, 3, 5][j % 8]] + (12 if j % 16 >= 12 else 0)
                add(mus, vib(note(m), 0.7), tt, .07 if j % 4 else .1, -.5 + ((j*3) % 5)/4)
            if ba and j % 8 == 0: add(mus, bass(note(c[0]), BEAT*1.8), tt, .32)
            tt += step; j += 1
        t0 = (bi+1)*BAR
for k, m in enumerate([74, 78, 81, 85, 86]): add(mus, glock(note(m)), 46.6 + k*0.13, .09, (-1)**k*.3)  # repair sparkle motif
for k, m in enumerate([81, 78, 76, 74]): add(mus, glock(note(m)), 52.6 + k*0.3, .07)                  # question
# ---------------- stings
st = mk()
for tt, g in [(0.0, 1.0), (3.05, .45), (9.3, .3), (14.1, .35), (18.0, .3), (28.05, 1.0), (31.5, .7), (39.45, .5), (40.45, .3), (48.0, .3), (55.15, .3), (60.3, .6)]: add(st, boom(g), tt)
# ---------------- foley
fo = mk()
def boil(d, rate):   # bubbling hot water: random bubble pops over a low rumble
    out = lp(noise(d), 250)*0.6
    for k in range(int(d*rate)):
        f = rng.uniform(300, 1300); dd = rng.uniform(0.04, 0.1); t = T(dd); fr = f*(1 + 1.2*t/dd)
        b = np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*45)*np.minimum(1, t/0.002)*rng.uniform(.2, 1); i = int(rng.uniform(0, d - .12)*SR); out[i:i+len(b)] += b
    return out
def click():  # objective turret detent: metal click + small ring
    t = T(0.25); return (bp(noise(0.25), 2500, 7000)*np.exp(-t*90)*0.8 + np.sin(2*np.pi*3150*t)*np.exp(-t*25)*0.3 + np.sin(2*np.pi*1870*t)*np.exp(-t*30)*0.2)
def servo(d=0.45): t = T(d); f = 180 + 120*t/d; return (np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.15 + bp(noise(d), 300, 1200)*0.5)*np.sin(np.pi*t/d)*0.5
def whoosh(d=0.7, up=True): t = T(d); x = bp(noise(d), 250, 2600); e = (t/d)**2 if up else np.exp(-t*5); return x*e*np.minimum(1, (d - t)/0.05)
def hiss(d): t = T(d); return hp(noise(d), 2500)*0.35*env(t, d, 0.4, 0.6)*(0.8 + 0.2*np.sin(2*np.pi*0.7*t))
def tick(f=3000): t = T(0.04); return (bp(noise(0.04), f*.7, f*1.4)*0.8 + np.sin(2*np.pi*f*0.6*t))*np.exp(-t*140)
def squelch(d): t = T(d); f = 140 + 90*np.sin(2*np.pi*1.3*t); return (np.sin(2*np.pi*np.cumsum(f)/SR)*0.5 + lp(noise(d), 600)*0.6)*env(t, d, 0.15, 0.3)
def pop(f=700): t = T(0.12); fr = f*(1 + 2.5*np.exp(-t*60)); return np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*35)
def pen(d): t = T(d); return bp(noise(d), 2000, 6000)*0.3*(0.6 + 0.4*np.sin(2*np.pi*23*t))*env(t, d, 0.03, 0.05)
def crack():
    t = T(0.6); x = np.zeros(len(t))
    for k in range(14):
        i = int(rng.uniform(0, 0.25)*SR); d = int(0.03*SR); x[i:i+d] += bp(noise(0.03), 1500, 9000)*np.exp(-np.arange(d)/SR*120)*rng.uniform(.4, 1)
    return x + np.sin(2*np.pi*2400*t)*np.exp(-t*12)*0.15
def crackle(d):
    out = np.zeros(int(d*SR))
    for k in range(int(d*40)):
        i = int(rng.uniform(0, d - .03)*SR); n = int(0.008*SR); out[i:i+n] += bp(noise(0.008), 1200, 5000)*rng.uniform(.1, .6)
    return out
def shimmer(d): t = T(d); return glass([1760, 2349, 2637], d)*0.6 + hp(noise(d), 6000)*0.08*env(t, d, 0.3, 0.5)
def zap(): t = T(0.18); f = 1800*np.exp(-t*8) + 400; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*25)*0.5 + bp(noise(0.18), 3000, 8000)*np.exp(-t*40)*0.3
def zip_(d=0.7): t = T(d); f = 300 + 1500*t/d; return (np.sign(np.sin(2*np.pi*np.cumsum(f*0.15)/SR))*0.1 + bp(noise(d), 1500, 5000)*0.4)*env(t, d, 0.05, 0.1)
# beds: boiling water under the microscope (stronger at 70 °C, quiet after cooling), steam hiss on the stream
for (a, b, rate, g) in [(0, 14.1, 18, .5), (18.0, 28.6, 16, .45), (28.6, 30.7, 30, .6), (30.7, 37.95, 38, .65), (37.95, 38.9, 12, .4), (51.4, 60.5, 18, .5)]: add(fo, boil(b - a + .2, rate), a, g)
add(fo, boil(1.6, 6), 38.9, .25)
for (a, b) in [(14.1, 18.0), (48.0, 51.4)]: add(fo, hiss(b - a), a, .5); add(fo, lp(noise(b - a), 400)*0.5*env(T(b - a), b - a, .3, .4), a, .5)
# scale changes: turret click + servo; climbs get a whoosh
for tt in [9.3, 18.0, 28.6, 40.45, 45.35, 51.4, 55.15]: add(fo, click(), tt, .8, .3); add(fo, servo(), tt + 0.02, .5)
for tt in [14.1, 48.0]: add(fo, whoosh(0.6), tt - 0.6, .8); add(fo, click(), tt, .6)
add(fo, whoosh(0.5), 59.8, .5)
# division
add(fo, squelch(1.9), 7.0, .7); add(fo, pop(420), 8.85, .9)
# thermometer
add(fo, lp(noise(1.1), 900)*np.linspace(0, 1, int(1.1*SR))*0.5, 18.3, .6)
for k in range(12): add(fo, tick(2600 + k*120), 18.3 + k*0.09, .35)
add(fo, pen(0.7), 24.9, .8)
for k in range(8): add(fo, tick(3200), 27.4 + k*0.09, .45)
add(fo, crack(), 27.75, 1.0); add(fo, pop(160), 28.05, .6)
for k in range(8): add(fo, tick(2800), 30.75 + k*0.1, .5)
add(fo, squelch(1.0), 32.7, .5); add(fo, crackle(1.5), 33.8, .9)
for k in range(14): add(fo, tick(4200 if k % 2 else 3400), 36.3 + k*0.093, .45)
add(fo, hiss(1.0)[::-1]*0 + hiss(1.0), 37.95, .6); add(fo, shimmer(1.4), 38.0, .5)
add(fo, crack(), 38.8, .8); add(fo, squelch(0.9), 39.2, .4)
for k in range(12): add(fo, zap(), 41.5 + k*0.08, .3, -.6 + k*0.1)
add(fo, zip_(0.7), 46.6, .6)
for tt in [48.1, 49.4, 50.25]: add(fo, pop(900), tt, .6)
add(fo, pop(600), 53.2, .5); add(fo, pop(800), 58.4, .7)
for nm, b in [('music', mus), ('stings', st), ('foley', fo)]:
    b = b/ max(1e-9, np.abs(b).max())*0.8; wavfile.write(f'{nm}.wav', SR, b.astype(np.float32))
print('ok')
