# «Perihelio» — bowed cello ostinato, toms and Doppler passes, 126 bpm, E minor. Signature sound: a string whose pitch is the star's real speed.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; we=lambda i:W[i]['e']; SR=48000; DUR=round(W[172]['e']+.9,2); N=int(SR*DUR); rng=np.random.default_rng(91)
tt=lambda d:np.arange(int(d*SR))/SR; hz=lambda m:440*2**((m-69)/12)
def flt(x,f,k='low',o=2): return signal.sosfilt(signal.butter(o,np.array(f)/(SR/2),k,output='sos'),x,axis=0)
ns=lambda d:rng.standard_normal(int(d*SR)); env=lambda t,d,a,r:np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
bus={k:np.zeros((N,2)) for k in('mus','fx','rev')}
def put(b,x,t,g=1,p=0,p1=None,rv=0):
    i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n<=0: return
    q=(np.linspace(p,p if p1 is None else p1,n)+1)*np.pi/4; y=np.stack([x[:n]*np.cos(q),x[:n]*np.sin(q)],1)*g; bus[b][i:i+n]+=y
    if rv: bus['rev'][i:i+n]+=y*rv
def glass(m,d): t=tt(d); f=hz(m); v=1+.003*np.sin(2*np.pi*5*t); return sum(a*np.sin(2*np.pi*f*r*t*1+i+.9*np.sin(2*np.pi*(.3+.1*i)*t)) for i,(r,a) in enumerate([(1,1),(2.003,.35),(3.01,.14),(5.02,.05)]))*env(t,d,.7,.9)
def sub(m,d): t=tt(d); return np.tanh(1.6*np.sin(2*np.pi*hz(m)*t))*env(t,d,.01,.08)*np.exp(-t*1.2)
def kick(): t=tt(.32); return np.sin(2*np.pi*(46*t+5*(1-np.exp(-t*34))))*np.exp(-t*12)
def tick(): t=tt(.05); return flt(ns(.05),6500,'high')*np.exp(-t*110)
def shep(d,up=1,rate=.55,c=520): 
    t=tt(d); y=np.zeros(len(t))
    for o in range(8): u=(o+up*rate*t)%8; f=55*2**u*.75; y+=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-.5*((np.log2(f/c))/1.15)**2)
    return y/2.5
def sw(d,a,b,sh=1.0):
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    t=tt(d)[:n]; return y/np.abs(y).max()*np.sin(np.pi*t/d)**sh
def ting(f,d=.9): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,6),(2.76,.45,11),(5.4,.2,20),(8.9,.08,30)])*env(t,d,.0008,.05)
def thump(f=42,d=1.8): t=tt(d); return np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*3)+.5*flt(ns(d),500)*np.exp(-t*12)
def bendtone(f0,f1,d): t=tt(d); k=(t/d)**2; return np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**k)/SR)*env(t,d,.02,.25)
def bow(m,d,br=1.,a=.012):   # short bowed cello stroke: detuned saws through an opening filter
    t=tt(d); f=hz(m); y=sum(signal.sawtooth(2*np.pi*f*q*t+i) for i,q in enumerate((.996,1.0,1.005,2.002)))/4; return (flt(y,500+1500*br)+.05*flt(ns(d),[1800,5000],'band')[:len(t)])*env(t,d,a,.07)*np.exp(-t*(2.2/d)*.5)
def pad(m,d): t=tt(d); f=hz(m); y=sum(signal.sawtooth(2*np.pi*f*q*t+i*2) for i,q in enumerate((.994,1.,1.006))); return flt(y,780)*env(t,d,1.0,1.1)/3
def tom(f=70,d=.55): t=tt(d); return np.sin(2*np.pi*(f*t+f*.09*(1-np.exp(-t*22))))*np.exp(-t*7)+.25*flt(ns(d),900)*np.exp(-t*40)
def shaker(): t=tt(.07); return flt(ns(.07),[5000,11000],'band')*np.sin(np.pi*t/.07)**2
def passby(d,f0,f1,at=.5,sh=16.):   # a mass rushing past: Doppler drop + swell
    t=tt(d); u=(t/d-at)*sh; f=f1+(f0-f1)*(.5-.5*np.tanh(u*.55)); a=1/(1+(u*.42)**2); y=sum(np.sin(2*np.pi*np.cumsum(f*r)/SR)/r**.8 for r in(1,1.5,2.01,3.02))+1.4*flt(ns(d),[240,2600],'band')[:len(t)]; return y*a*env(t,d,.02,.1)/3
T=dict(b=1.75,cada=w(8),ti=w(10),gal=w(20),vlt=w(30),qui=w(36),bh=w(40),cua=w(44),orb=w(54),cae=w(60),pasa=w(63),sale=w(71)+.30,raro=w(74),nun=w(77),cur=w(82),orbi=w(89),sola=w(98),cre=w(104),sep=w(109),sp=w(112),que=w(114),lan=w(118)+.15,vol=w(123),an=w(127),rev=w(133),algo=w(135),vel=w(141),q=w(147),dime=w(152),dia=w(158),sig=w(168))
B=60/126; CH=[(40,[52,59,64,67]),(36,[52,55,60,64]),(45,[52,57,60,64]),(35,[51,54,59,66])]
# (from, to, ostinato, bass, drums)
SEC=[(0,T['ti']-.12,1,1,1),(T['ti'],T['gal'],.8,.6,.5),(T['gal'],T['vlt'],.7,.8,.3),(T['vlt'],T['qui']-.2,.8,.6,.5),(T['bh'],T['orb'],.45,1,.4),(T['orb'],T['cae'],.35,.4,0),(T['cae'],T['pasa'],.9,.8,.8),(T['pasa'],T['sale'],.3,.5,0),(T['sale'],T['raro']-.05,1,1,1),(T['nun'],T['cur'],.8,.6,.6),(T['cur'],T['orbi'],.45,1,.3),(T['orbi'],T['sola']-.2,1.1,1,1.1),(T['sola'],T['cre'],0,.2,0),(T['cre'],T['sep'],.4,.4,.2),(T['sep'],T['sp'],.8,.8,.7),(T['que'],T['vol'],.9,.9,.8),(T['vol'],T['rev'],.7,.6,.5),(T['rev'],T['vel']-.3,.4,.8,.2),(T['vel'],T['q'],.7,1,.5),(T['q'],T['dia'],.7,.7,.5),(T['dia'],DUR,1.05,1,1)]
for a,b,og,bg,dg in SEC:
    for s in range(int(a/(B/4)),int(b/(B/4))+1):
        t=s*B/4
        if t<a-.02 or t>=b: continue
        root,ch=CH[(s//32)%4]; k=s%16; j=max(0,t+rng.normal(0,.003))
        if og and k%4!=3: put('mus',bow(ch[[0,2,1,3,2,1,0,2,3,1,2,0,1,2,3,1][k]],.17,.5+.5*(k%8==0)),j,.40*og*(1.25 if k%8==0 else .8),.45*np.sin(s*.6),rv=.18)
        if k in(0,6,12): put('mus',sub(root-0,B*.9),t,.34*bg)
        if dg:
            if k in(0,3,6,10): put('mus',tom({0:62,3:92,6:78,10:105}[k]),t,.50*dg,{0:0,3:-.5,6:.5,10:.2}[k],rv=.2)
            if s%2==0: put('mus',shaker(),t,.10*dg*(1.4 if k%8==4 else .7),.4)
for i in range(int(DUR/(8*B))+1):
    root,ch=CH[i%4]
    for q,m in enumerate(ch): put('mus',pad(m+(12 if q==3 else 0),8*B+1.2),i*8*B-.3,.10,-.6+.4*q,rv=.5)
# --- picture sounds
put('fx',thump(38),0,1.0,rv=.3); put('fx',passby(1.7,330,150,.10),0,.75,-.8,.8,rv=.3); t=tt(1.75); put('fx',flt(ns(1.75),[300,3800],'band')[:len(t)]*env(t,1.75,.005,.2),0,.20)
put('fx',passby(2.2,190,520,.45),T['b']-.1,.55,-.6,-.2,rv=.3); put('fx',passby(1.5,560,170,.42),T['cada']-.35,.8,-.4,.9,rv=.3); put('fx',thump(44,1.2),T['cada'],.6)
d=1.6; t=tt(d); u=t/d; put('fx',(np.sin(2*np.pi*np.cumsum(260+240*np.sin(np.pi*u))/SR)*.5+flt(ns(d),[700,4200],'band')[:len(t)]*.7)*(.35+.65*np.cos(np.pi*u)**2)*env(t,d,.02,.05),T['ti']+.16,.38,-.5,.5,rv=.3)
for i in range(16): put('fx',tick(),T['ti']+.16+i*.1,.30,.1)
put('fx',ting(1318,1.4),T['ti']+1.76,.34,rv=.8); put('fx',thump(60,.7),T['ti']+1.76,.55)
put('fx',sw(2.2,260,2400,.7),T['gal']+.4,.32,-.3,.3,rv=.3); put('fx',ting(988,1.1),w(25)+.05,.16,.2,rv=1)
for i in range(4): put('fx',bendtone(160+45*i,330+60*i,.55),T['vlt']+.10+i*.09,.13,-.7+.45*i,rv=.4); put('fx',flt(ns(.09),[1200,5200],'band')*np.exp(-tt(.09)*55),T['vlt']+.10+i*.09,.35,-.7+.45*i)
put('fx',ting(784,1.5),T['vlt']+.72,.18,rv=.9)
put('fx',sw(1.7,140,900,.6),T['qui']-.1,.45,rv=.3); put('fx',thump(27,3.2),T['bh'],1.25,rv=.5); d=T['orb']-T['bh']; t=tt(d); put('fx',flt(ns(d),[38,170],'band')[:len(t)]*(1+.4*np.sin(2*np.pi*.6*t))*env(t,d,.05,.4),T['bh'],.75)
for i in range(70): x=T['cua']-.3+2.9*rng.random()**.9; put('fx',bendtone(900+900*rng.random(),260,.3),x,.030,rng.uniform(-.9,.9),0,rv=.5)
a,b=T['cua'],T['cua']+.75
for i in range(14): put('fx',tick(),a+(b-a)*(i/14)**.6,.28)
put('fx',thump(40,1.4),b,.6)
# the fall: pitch = the star's real speed (Kepler), read from the same curve as the picture
import math
def kk(t):
    a1=T['pasa']+.05; a2=T['sale']; r=T['raro']
    if t<a1: return -.475+(.445)*np.clip((t-(T['orb']-.1))/(a1-T['orb']+.1),0,1)**1.35
    if t<a2: return -.030+.056*(t-a1)/(a2-a1)
    return .026+.36*np.clip((t-a2)/(r-a2),0,1)**1.5
ts=np.arange(T['orb'],T['raro'],1/200); K=np.array([kk(x) for x in ts]); r=686.99*(1-.9825*np.cos(K*2*np.pi)); v=np.sqrt(4*np.pi**2*4.2935e6*(2/r-1/686.99))*4.74047/25000
t=tt(T['raro']-T['orb']); vv=np.interp(t+T['orb'],ts,v); f=70+330*vv; n=flt(ns(len(t)/SR+.01),[300,3000],'band')[:len(t)]; y=sum(np.sin(2*np.pi*np.cumsum(f*q)/SR)/q for q in(1,1.498,2.005,3.01))*.35+n*.6; put('fx',y*(.08+.9*vv**1.3)*env(t,len(t)/SR,.3,.15),T['orb'],.42,-.3,.4,rv=.3)
put('fx',ting(660,1.3),T['pasa']+.75,.20,-.3,rv=.9); put('fx',thump(34,1.8),T['pasa']+.9,.6,rv=.3); put('fx',passby(1.1,420,140,.25),T['sale']-.2,.8,0,.9,rv=.3)
put('fx',thump(48,.9),T['raro'],.6,rv=.4)
for i in range(4):   # one stroke per lap, each a hair sharper: it never comes back to the same note
    put('fx',bow(64+i*.75,.55,1.2,.05),T['nun']-.1+i*.42,.55,-.5+.33*i,rv=.6)
put('fx',bendtone(170,48,1.1),w(85)-.1,.50,rv=.4); put('fx',flt(ns(1.1),[60,300],'band')*env(tt(1.1),1.1,.1,.6),w(85)-.1,.5)
for i in range(9): put('fx',bow(76-2*i,.35,.6),w(85)-.05+.06*i,.12,-.8+.2*i,rv=.6)
a,b=T['orbi'],we(97)-.1; x=a; n=0
while x<b: u=(x-a)/(b-a); put('fx',bow(52+24*u,.09,1.3,.004),x,.30+.1*u,.8*math.sin(n*.9),rv=.3); n+=1; x+=.17*(1-u)**1.2+.026
put('fx',thump(44,1.6),b,.85,rv=.4); put('fx',ting(1318,1.6),b,.22,rv=.9)
t=tt(2.0); put('fx',np.sin(2*np.pi*330*t)*(1+.3*np.sin(2*np.pi*3*t))*env(t,2.0,.5,.7),T['sola'],.09,-.2,rv=1); t=tt(1.5); put('fx',np.sin(2*np.pi*247*t)*(1+.3*np.sin(2*np.pi*3.4*t))*env(t,1.5,.25,.5),T['cre']+.1,.13,.4,rv=1); put('fx',sw(.8,300,1500),T['cre']-.1,.28)
put('fx',passby(.95,260,480,.9),T['sep']-.25,.6,-.7,-.1,rv=.3); put('fx',thump(30,2.2),T['sp']+.1,1.15,rv=.5); put('fx',flt(ns(.35),[900,6000],'band')*np.exp(-tt(.35)*14),T['sp']+.1,.7,rv=.5)
put('fx',passby(1.3,420,180,.3),T['sp']+.15,.55,.2,.9,rv=.3); put('fx',passby(1.2,500,200,.6),T['que']-.2,.6,-.2,.6,rv=.3)
put('fx',passby(1.2,700,220,.12),T['lan'],.75,-.2,.8,rv=.6); put('fx',thump(52,.9),T['lan'],.6)
for i in range(5): x=T['vol']+.1+[.22,.38,.50,.62,.78][i]; put('fx',flt(ns(.05),[900,4000],'band')*np.exp(-tt(.05)*90),x,.55); put('fx',ting(660*2**(i/12*2),.35),x,.16)
put('fx',thump(40,1.5),T['an']-.02,.8,rv=.3)
d=T['q']-T['rev']; t=tt(d); f=52+26*(t/d)**2; wob=.5+.5*np.sin(2*np.pi*np.cumsum(.9+5*(t/d)**2)/SR); put('fx',(np.sin(2*np.pi*np.cumsum(f)/SR)*1.1+flt(ns(d),[120,900],'band')[:len(t)]*.8)*(.3+.7*wob)*env(t,d,.3,.12),T['rev'],.42,-.5,.5,rv=.25); put('fx',thump(30,1.6),T['vel'],.7,rv=.3)
d=T['dia']-T['q']; t=tt(d); put('fx',flt(ns(d),[70,520],'band')[:len(t)]*(1+.3*np.sin(2*np.pi*13*t))*env(t,d,.15,.25),T['q'],.40,-.2,.1)
for i,m in((153,76),(155,71)): put('fx',ting(hz(m),.9),w(i)-.1,.34,-.5 if i==153 else .5,rv=.5)
d=DUR-T['dia']; t=tt(d); u=t/d; put('fx',(flt(ns(d),[260,3200],'band')[:len(t)]*.8+np.sin(2*np.pi*np.cumsum(120+210*u**2)/SR)*.6)*(.12+.88*u**2)*env(t,d,.2,.01),T['dia'],.42,-.5,-.3,rv=.2); put('fx',ting(1175,.8),T['sig'],.16,rv=.6)
g=np.ones(N)
for a,b in[(T['qui']-.18,T['qui']-.03),(T['bh']-.20,T['bh']-.03),(T['sola']-.22,T['sola']-.04),(T['sp']+.0,T['sp']+.09)]: g[int(a*SR):int(b*SR)]=.04
for k in('mus','fx'): bus[k]*=np.convolve(g,np.ones(480)/480,'same')[:,None]
n=int(2.4*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*2.7),5600) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
from subprocess import run,PIPE
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); mix=v[:,None]*.70+mus*.19*duck[:,None]+fx*.19*(.45+.55*duck)[:,None]
for nm,x in(('voz',v*.7),('mus',mus.mean(1)*.19*duck),('fx',fx.mean(1)*.19*(.45+.55*duck))): print(nm,round(20*np.log10(rms(x)),1))
wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32)); print(DUR,np.isnan(mix).any())
fxm=fx.mean(1)*.19*(.45+.55*duck); mm=mus.mean(1)*.19*duck; vm=v*.7
for s in range(0,int(DUR),2): a,b=s*SR,min(N,(s+2)*SR); print(s,*(round(20*np.log10(rms(x[a:b])+1e-6),1) for x in(vm,mm,fxm)))
