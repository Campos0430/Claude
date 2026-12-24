# «Poda» — new score: marimba + vibraphone + water glasses, pulse bass, 104 bpm, D dorian. The idea is the film's: a 16-note
# figure plays whole; from the deletion on only 6 of 16 notes survive (39 %); when the two keeper cells appear, it is whole again.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run,PIPE
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=58.5; N=int(SR*DUR); rng=np.random.default_rng(85)
T=dict(birth=w(12),mm=w(18),cell=w(27),div=w(34),four=w(39),eight=w(41),twelve=w(44),dele=w(47),cut=w(50),frag=w(59),out=w(63),seven=w(70),f14=w(73),dis=w(78),rep=w(82),gen=w(90),tres=w(94),raro=w(100),dos=w(105),copia=w(110),ellas=w(115),ovu=w(120),esp=w(124),crias=w(126),borr=w(134),why=w(137),ni=w(139),q=w(144),s=w(154))
tt=lambda d:np.arange(int(d*SR))/SR
def flt(x,f,k='low',o=2): return signal.sosfilt(signal.butter(o,np.array(f)/(SR/2),k,output='sos'),x,axis=0)
ns=lambda d:rng.standard_normal(int(d*SR)); hz=lambda m:440*2**((m-69)/12)
env=lambda t,d,a,r:np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
bus={k:np.zeros((N,2)) for k in('mus','fx','rev')}
def put(b,x,t,g=1,p=0,p1=None,rv=0):
    i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n<=0: return
    q=(np.linspace(p,p if p1 is None else p1,n)+1)*np.pi/4; y=np.stack([x[:n]*np.cos(q),x[:n]*np.sin(q)],1)*g; bus[b][i:i+n]+=y
    if rv: bus['rev'][i:i+n]+=y*rv
def mar(m,d=.7,v=1): t=tt(d); f=hz(m); return v*(np.sin(2*np.pi*f*t)*np.exp(-t*6)+.35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*19)+.12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t*45)+.08*ns(d)*np.exp(-t*220))*env(t,d,.0015,.08)
def vib(m,d=2.2): t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)+.28*np.exp(-t*4)*np.sin(2*np.pi*f*4*t))*np.exp(-t*1.5)*(1+.22*np.sin(2*np.pi*5.2*t))*env(t,d,.003,.3)
def glass(ms,d): t=tt(d); return sum((np.sin(2*np.pi*hz(m)*(1+.0006*np.sin(2*np.pi*3.1*t+m))*t)+.25*np.sin(4*np.pi*hz(m)*t+m)) for m in ms)/len(ms)*env(t,d,min(.8,d*.35),min(.9,d*.35))
def bass(m,d): t=tt(d); f=hz(m); return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t)))*env(t,d,.008,.07)*np.exp(-t*1.4)
def kick(): t=tt(.32); return np.sin(2*np.pi*(50*t+5*(1-np.exp(-t*34))))*np.exp(-t*12)
def brush(): t=tt(.13); return flt(ns(.13),[2200,9000],'band')*np.exp(-t*30)
B=60/104; S=B/4; BAR=4*B
CH=[(38,[62,65,69,72,76]),(43,[62,67,71,74,76]),(36,[60,64,67,71,76]),(41,[60,65,69,72,76])]
FIG=[0,2,4,1,3,2,4,3,0,3,1,4,2,3,4,1]; KEPT={0,3,6,10,11,14}
SEC=[(0,T['birth'],1,1,1),(T['birth'],T['cell'],1,.8,.6),(T['cell'],T['dele'],.9,.7,.6),(T['dele'],T['out'],.9,1,.9),(T['out'],T['dis'],.9,.9,.8),(T['rep'],T['gen'],.8,.9,.8),(T['gen'],T['raro']-.3,.7,.7,.4),(T['raro']+.1,T['dos'],.35,0,0),(T['dos'],T['crias'],1,.9,.6),(T['crias'],T['why'],1,1,.9),(T['ni'],T['q'],.4,.4,0),(T['q'],DUR,1,1,1)]
for a,b,mg,bg,dg in SEC:
    for s in range(int(a/S),int(b/S)+1):
        t=s*S
        if t<a-.02 or t>=b: continue
        root,ch=CH[(s//32)%4]; k=s%16; whole=t<T['dele'] or (T['dos']<=t<T['borr']) or t>T['s']+.6
        if whole or k in KEPT: put('mus',mar(ch[FIG[k]]+12,.7,.75+.25*(k%4==0)),t+rng.normal(0,.003),.15*mg*(1 if whole else 1.25),.55*np.sin(k*1.9),rv=.22)
        if k in(0,3,6,10,14): put('mus',bass(root,S*(3 if k in(0,6) else 2)),t,.30*bg)
        if k==0 and mg>.3: put('mus',vib(ch[2+(s//16)%3]+12),t,.085*mg,-.3,rv=.6)
        if dg:
            if k in(0,10): put('mus',kick(),t,.62*dg)
            if k in(4,12): put('mus',brush(),t,.26*dg,.1,rv=.2)
            elif k%2==0: put('mus',brush()*.4,t,.12*dg,.4)
for i in range(int(DUR/(2*BAR))+1): put('mus',glass([m+12 for m in CH[i%4][1][:4]],2*BAR+.9),i*2*BAR,.075,rv=.7)
# ---- sound, off the picture's own clock
def sw(d,a,b,sh=1.0):
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    return y/np.abs(y).max()*np.sin(np.pi*tt(d)[:n]/d)**sh
def bead(f,d=.16): t=tt(d); return (np.sin(2*np.pi*f*t)*np.exp(-t*38)+.4*np.sin(2*np.pi*f*2.62*t)*np.exp(-t*70))*env(t,d,.0006,.03)
def ting(f,d=.9): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,6),(2.76,.45,11),(5.4,.2,20)])*env(t,d,.0008,.05)
def bub(f,d=.1): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.4*(t/d)**2))/SR)*np.sin(np.pi*t/d)
def wet(d=.35,f=300): t=tt(d); return flt(ns(d),[f,f*5],'band')*np.sin(np.pi*t/d)**.7*(1+.8*np.sin(2*np.pi*34*t*(1+t)))+.8*np.sin(2*np.pi*np.cumsum(f*.6*(1+.9*t/d))/SR)*np.sin(np.pi*t/d)
def snip(): t=tt(.14); a=flt(ns(.14),[2600,11000],'band'); return a*np.exp(-t*85)+.9*np.roll(a*np.exp(-t*60),int(.034*SR))*(t>.034)+.35*np.sin(2*np.pi*3400*t)*np.exp(-t*55)
thump=lambda f=42,d=1.6:(lambda t:np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*3.2)+.5*flt(ns(d),500)*np.exp(-t*12))(tt(d))
def liquid(a,b,g):
    d=b-a; t=tt(d); put('fx',flt(ns(d),280)*(1+.5*np.sin(2*np.pi*.5*t))*env(t,d,.2,.3),a,g); u=a+.15
    while u<b-.2: put('fx',bub(rng.uniform(280,950),rng.uniform(.05,.12)),u,.05,rng.uniform(-.8,.8),rv=.4); u+=rng.exponential(.35)
def scatter(a,d,n,lo,hi,g):
    for i in range(n): x=rng.beta(1.3,2.4); put('fx',bead(rng.uniform(lo,hi)),a+x*d,g*(1-.6*x)*rng.uniform(.5,1),rng.uniform(-.9,.9),rv=.25)
# hook: a hit, the helix bursts bead by bead
put('fx',thump(),0,.9); put('fx',ting(1175,1.5),0,.18,rv=.8); scatter(.05,2.9,95,1100,3800,.22); put('fx',sw(1.4,600,3800),.15,.22,-.6,.6); liquid(0,T['cell'],.32)
# hatchling squirming in the egg
put('fx',sw(.5,1800,500),T['birth']-.3,.35)
for u in np.arange(T['birth']+.1,T['mm']-.3,.36): put('fx',wet(.30,rng.uniform(240,380)),u,.16,rng.uniform(-.4,.4),rv=.2)
# the ruler: steel ticks, then the mark
put('fx',sw(.9,300,1500),T['mm']-.25,.3,.6,-.4)
for i in range(11): put('fx',ting(2300+(700 if i%10==0 else 0),.09),w(20)-.05+.5*(1-(1-i/10)**(1/3)),.10*(2 if i%10==0 else 1),-.6+.12*i)
put('fx',ting(1568,1.0),w(21)+.1,.12,.5,rv=.7)
# cells: each cleavage a wet pop, pitch climbing
liquid(T['cell']-.1,T['cut'],.34); put('fx',bub(170,.35),T['cell'],.5,rv=.4); put('fx',ting(880,1.2),w(33),.10,rv=.8)
for i,u in enumerate([T['div']-.05,T['four']-.42,T['eight']-.38,T['twelve']-.2]): put('fx',wet(.45,260+90*i),u,.45,rv=.3); [put('fx',bub(260*1.25**i*(1+.12*j),.11),u+.12+.05*j,.26,(-1)**j*.5,rv=.4) for j in range(min(6,2**i))]
put('fx',thump(52,1.1),T['dele']+.02,.55); scatter(T['dele']+.1,1.4,46,1500,4200,.13); put('fx',sw(1.0,2600,300),T['dele'],.24)
# twenty-eight cuts, one snip each, on the frames where they flash
put('fx',sw(.7,250,1600),T['cut']-.2,.35)
a,b=T['cut']+.75,w(58)+.25
for i in range(28): put('fx',snip(),a+(b-a)*(i+.5)/28,.13,-.75+1.5*(i%7)/6,rv=.18)
put('fx',sw(.7,300,900),T['frag'],.22); put('fx',ting(784,1.0),T['frag']+.15,.12,rv=.7)
# out of the nucleus: bubbles close around the packages
liquid(T['out']-.05,T['seven'],.40)
for i in range(4): put('fx',bub(150+30*i,.32),T['out']+.35+.22*i,.55,[-.6,.6][i%2],rv=.5); put('fx',wet(.4,420),T['out']+.8+.12*i,.16,[-.6,.6][i%2])
# 7 -> 14
for i in range(7): put('fx',mar(74,.4),T['seven']+.02+.045*i,.20,-.7+.23*i)
for i in range(14): put('fx',mar(86,.3),T['f14']+.05+.03*i,.17,-.8+.12*i,rv=.3)
put('fx',sw(.6,900,3200),T['f14'],.25)
# disaster
put('fx',thump(34,2.2),T['dis'],1.0,rv=.4); t=tt(1.5); put('fx',flt(np.sign(np.sin(2*np.pi*58*t))+np.sign(np.sin(2*np.pi*61.5*t)),420)*env(t,1.5,.01,1.0),T['dis'],.22); scatter(T['dis']+.1,1.2,40,700,2400,.20)
# the same six-note phrase, over and over
u=T['rep']; i=0
while u<T['gen']-.12: put('fx',bead(hz([86,81,84,89,81,86][i%6]),.14),u,.17+.12*(u>w(88)),[-.5,.5][(i//6)%2],rv=.15); i+=1; u+=S*.75
put('fx',sw(.6,2400,400),T['gen']-.3,.3)
# 100 genes land; three fall out
for i in range(100): put('fx',bead(1500+9*i,.08),T['gen']-.09+((i%10)+(i//10))*.018+rng.random()*.02,.045,-.7+.14*(i%10))
for i,m in enumerate([74,77,81]): put('fx',ting(hz(m)*2,1.3),T['tres']+.02+.10*i,.17,-.5+.5*i,rv=.8)
# hush, then the two keepers
put('fx',sw(1.1,180,800),T['raro'],.26); d=T['dos']-T['raro']; put('fx',glass([50,57],d),T['raro'],.12,rv=.5)
put('fx',thump(46,1.6),T['dos'],.6,rv=.4)
for i,m in enumerate([86,93]): put('fx',ting(hz(m),2.4),T['dos']+.03+.16*i,.24,[-.4,.4][i],rv=1)
liquid(T['dos'],T['crias'],.32); put('fx',sw(1.3,250,1300),T['copia']-.5,.28); put('fx',glass([74,81,86],2.0),T['copia'],.10,rv=.8)
# egg cell; sperm that crawl
put('fx',bub(120,.5),T['ellas'],.6,rv=.4)
for i in range(9): put('fx',wet(.26,rng.uniform(420,760)),T['esp']-.55+i*.17,.17,rng.uniform(-.8,.2),rv=.2)
# three eggs drop in, then delete again
for i in range(3): put('fx',bub(190+45*i,.24),T['crias']+.12+.16*i,.55,[-.5,.5,-.4][i],rv=.4)
liquid(T['crias'],T['q'],.32)
for i in range(3): scatter(T['borr']+.02+.12*i,1.2,24,1500,4200,.14)
put('fx',sw(.9,2600,300),T['borr'],.26)
# nobody knows; the question; the helix knits itself back
put('fx',thump(40,1.8),T['why'],.55,rv=.5); put('fx',ting(622,1.6),T['why']+.02,.14,rv=1); put('fx',ting(587,1.8),T['ni'],.14,rv=1)
put('fx',bub(330,.18),T['q']+.02,.4,rv=.5); put('fx',ting(1047,.8),w(148),.13,-.5,rv=.6); put('fx',ting(1319,.8),w(151),.13,.5,rv=.6); put('fx',ting(1175,.9),T['s']+.8,.13,rv=.6)
for i in range(90): x=1-rng.beta(1.3,2.4); put('fx',bead(rng.uniform(1100,3800))[::-1],T['s']+.5+x*(DUR-T['s']-.75),.17*(.3+.7*x),rng.uniform(-.8,.8))
d=1.5; put('fx',sw(d,250,4800,.45)*(tt(d)/d)**2.2,DUR-d,.42)
g=np.ones(N)
for a,b in[(T['raro']-.30,T['raro']-.02),(T['ni']-.30,T['ni']-.03)]: g[int(a*SR):int(b*SR)]=.08
for k in('mus','fx'): bus[k]*=np.convolve(g,np.ones(960)/960,'same')[:,None]
n=int(1.7*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.8),5600) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); fx=np.tanh(fx/5)*5; M=mus*.36*duck[:,None]; F=fx*.27*(.45+.55*duck)[:,None]; V=v*.70
on=e>.5; print('voz-mus dB',20*np.log10(rms(V[on])/rms(M[on].mean(1))),'voz-fx dB',20*np.log10(rms(V[on])/rms(F[on].mean(1))))
mix=V[:,None]+M+F; wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32))
