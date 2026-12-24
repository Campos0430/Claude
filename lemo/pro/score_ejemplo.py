# «Una sola toma» — score and sound, numpy only. Rhodes-like FM keys, sub, brushed kit at 92 bpm in F minor → A-flat; one evolving pad that never stops (one take, one breath).
# The laser is four pure tones locked in phase; before threshold the same tones are detuned and noisy: coherence you can hear.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=round(W[-1]['e']+1,2); N=int(SR*DUR); rng=np.random.default_rng(7)
T=dict(b=w(9),tetra=w(16),cm=w(25),raya=w(27),nopig=w(32),d=w(37),pila=w(42),vei=w(45),hair=w(49),pelo=w(55),e=w(57),azul=w(64),raro=w(68),laser=w(73),esp=w(77),g=w(78),cua=w(85),dye=w(89),pump=w(95),low=w(102),up=w(107),beam=w(110),j=w(115),pone=w(121),k=w(126),tres=w(132),l=w(142),l2=w(149),q=w(157),s=w(164))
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
def keys(m,d,v=1): t=tt(d); f=hz(m); i=1.6*v*np.exp(-t*5)+.25; return (np.sin(2*np.pi*f*t+i*np.sin(2*np.pi*f*t))+.25*np.exp(-t*9)*np.sin(2*np.pi*f*7*t))*np.exp(-t*1.7)*env(t,d,.004,.15)*(1+.12*np.sin(2*np.pi*4.6*t))
def sub(m,d): t=tt(d); f=hz(m); return np.tanh(1.8*np.sin(2*np.pi*f*t))*env(t,d,.012,.08)*np.exp(-t*.8)
def kick(): t=tt(.35); return np.sin(2*np.pi*(48*t+5.5*(1-np.exp(-t*32))))*np.exp(-t*11)
def snap(): t=tt(.2); return flt(ns(.2),[1100,5200],'band')*(np.exp(-t*42)+.5*np.exp(-np.abs(t-.012)*240))
def hat(): t=tt(.06); return flt(ns(.06),7500,'high')*np.exp(-t*85)
B=60/92; BAR=4*B; CH=[(41,[56,60,63,67]),(37,[56,60,65,68]),(44,[55,60,63,67]),(39,[55,58,63,65])]
# sections: keys, bass, drums
SEC=[(0,T['b'],1,1,1),(T['b'],T['raya'],1,.9,.8),(T['raya'],T['d']-.1,.7,.4,0),(T['d'],T['hair'],.8,.7,.5),(T['hair'],T['e'],.35,.2,0),(T['e'],T['raro']-.35,.9,.8,.7),(T['raro']+.35,T['laser'],.3,0,0),(T['laser'],T['g'],.8,.9,.8),(T['g'],T['pump'],.9,.8,.7),(T['pump'],T['up'],.5,.9,.4),(T['beam']+.06,T['j'],1.1,1.1,1.1),(T['j'],T['k'],1,.9,.9),(T['k'],T['l'],.6,.6,.5),(T['l'],T['q'],.8,.5,0),(T['q'],DUR,1,.9,.8)]
for a,b,kg,bg,dg in SEC:
    for s in range(int(a/(B/2)),int(b/(B/2))+1):
        t=s*B/2
        if t<a-.02 or t>=b: continue
        root,ch=CH[(s//8)%4]; k=s%8; j=t+rng.normal(0,.004)
        if k in(0,3,6):
            for n,m in enumerate(ch): put('mus',keys(m,1.5,.8+.3*(k==0)),j+n*.009,.095*kg,-.35+.22*n,rv=.25)
        if k in(2,5,7): put('mus',keys(ch[(s*5)%4]+12,1.1,.5),j,.08*kg,.4*(-1)**s,rv=.5)
        if k in(0,3,5): put('mus',sub(root,B*(.9 if k else 1.3)),t,.34*bg)
        if dg:
            if k in(0,5): put('mus',kick(),t,.62*dg)
            if k in(2,6): put('mus',snap(),t,.30*dg,.05,rv=.2)
            put('mus',hat(),t+(.02 if s%2 else 0),.055*dg*(1.3 if s%2 else .8),.35)
# the breath: one unbroken pad, its brightness follows the picture
for i in range(int(DUR/BAR)+1):
    ch=CH[i%4][1]; d=BAR+1.2; t=tt(d); x=sum(signal.sawtooth(2*np.pi*hz(m)*(1+q)*t+m) for m in ch for q in(-.003,.0035))/8; put('mus',flt(x,900)*env(t,d,1.1,1.2),i*BAR,.075,rv=.6)
# ---- sound, off the word clock
def sw(d,a,b,sh=1.0): 
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    t=tt(d)[:n]; y=y/np.abs(y).max(); return y*np.sin(np.pi*t/d)**sh
def ting(f,d=.9): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,6),(2.76,.45,11),(5.4,.2,20),(8.9,.08,30)])*env(t,d,.0008,.05)
def bub(f,d=.1): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.4*(t/d)**2))/SR)*np.sin(np.pi*t/d)
def under(a,b,g): 
    d=b-a; t=tt(d); put('fx',flt(ns(d),300)*(1+.5*np.sin(2*np.pi*.5*t))*env(t,d,.25,.35),a,g); u=a+.2
    while u<b-.2: put('fx',bub(rng.uniform(260,900),rng.uniform(.05,.13)),u,.06,rng.uniform(-.8,.8),rv=.4); u+=rng.exponential(.3)
def coherent(d,k=1): t=tt(d); de=(1-k)*.02; r=np.cumsum(ns(d))/SR*0; return sum(a*np.sin(2*np.pi*hz(m)*(1+de*(i-1.5))*t) for i,(m,a) in enumerate([(41,.9),(53,.8),(60,.5),(65,.4),(77,.12)]))/2.6+(1-k)*.25*flt(ns(d),[300,2500],'band')
thump=lambda f=42,d=1.8:(lambda t:np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*3)+.5*flt(ns(d),500)*np.exp(-t*12))(tt(d))
put('fx',thump(),0,.75); put('fx',ting(1397,1.6),0,.20,rv=.8); d=T['b']-.2; put('fx',coherent(d)*env(tt(d),d,.01,.5),0,.17)
under(0,T['d']+.1,.5); put('fx',sw(1.5,250,1100),T['b']-.3,.22,.8,-.4)
for i in range(41): put('fx',ting(2600+(500 if i%10==0 else 0),.05),T['cm']-.25+.5*(1-(1-i/40)**(1/3)),.05*(2 if i%10==0 else 1),-.6+1.2*i/40)
t=tt(.7); put('fx',np.sin(2*np.pi*np.cumsum(1300*np.exp(-t*3))/SR)*env(t,.7,.01,.4),T['nopig']+.1,.16,rv=.5); put('fx',sw(1.6,300,4500,1.6),T['d']-.95,.5,rv=.4); put('fx',thump(50,1.2),T['d']+.18,.4)
for i in range(20): put('fx',ting(900*2**(i/12*.9),.5),T['pila']+.05+(T['vei']+.55-T['pila'])*(i+.6)/20.5,.10,.6*(-1)**i,rv=.4)
put('fx',sw(1.25,2600,120,.9),T['hair']-.15,.55,rv=.5); put('fx',thump(33,2.6),T['hair']+.85,.8,rv=.3); d=1.3; t=tt(d); put('fx',flt(ns(d),[70,260],'band')*env(t,d,.3,.5),T['hair']+.8,.5); put('fx',ting(4200,.5),T['pelo'],.09,-.6,rv=.6); put('fx',sw(.9,150,2400,.9),T['pelo']+.4,.4)
for i,(m,p) in enumerate([(65,-.5),(72,0),(80,.4)]): d=1.6; t=tt(d); put('fx',np.sin(2*np.pi*hz(m)*t)*(1+.4*np.sin(2*np.pi*7*t))*env(t,d,.1,.5),T['e']+.15,.055,p,rv=.4)
put('fx',ting(hz(92),1.4),T['azul']-.25,.24,0,.9,rv=.8); put('fx',sw(.6,1500,6000),T['azul']-.25,.16,0,.9)
put('fx',sw(1.2,180,700),T['raro']+.1,.30); put('fx',ting(700,1.2),T['laser']+.12,.16,rv=.7); u=T['raro']+.6; i=0
while u<T['g']-.1: put('fx',ting([1050,1400][i%2],.2),u,.07+.05*(u>T['laser']),[-.5,.5][i%2],rv=.3); i+=1; u+=max(.08,.28-.12*(u-T['raro']))
d=T['g']-T['esp']+.1; put('fx',coherent(d)*env(tt(d),d,.01,.3),T['esp'],.22); put('fx',sw(1.3,1800,250),T['g']-.3,.4)
for i in range(4): put('fx',flt(ns(.09),[250,1600],'band')*np.exp(-tt(.09)*45),T['cua']+i*.09,.35,-.3+.2*i)
put('fx',bub(240,.26),T['dye']+.50,.75,rv=.5); put('fx',thump(70,.5),T['dye']+.52,.35); d=2.2; t=tt(d); put('fx',flt(ns(d),[200,1400],'band')*env(t,d,.05,1.5)*(1+.4*np.sin(2*np.pi*5*t)),T['dye']+.52,.20)
for i in range(9): put('fx',bub(rng.uniform(350,900),.08),T['dye']+.6+rng.random()*1.4,.12,rng.uniform(-.6,.6))
for i in range(int(np.ceil((T['pump']+.2)*5)),int(T['j']*5)):
    u=i/5; E=.34 if u<T['up'] else .34+.66*min(1,(u-T['up'])/(T['beam']-T['up'])); t=tt(.11); put('fx',np.sin(2*np.pi*(520+1100*E)*t)*np.exp(-t*50)+.4*flt(ns(.11),4000,'high')*np.exp(-t*90),u,.32*E,-.45,-.1)
d=T['beam']-T['pump']-.2; t=tt(d); put('fx',coherent(d,0)*env(t,d,.4,.03)*(.35+.65*np.clip((t-(T['up']-T['pump']-.2))/.7,0,1)),T['pump']+.2,.12)
d=.74; put('fx',sw(d,300,7000,.5)*(tt(d)/d)**2,T['beam']-d+.02,.42)
put('fx',thump(38,2.6),T['beam']+.05,1.0,rv=.3); put('fx',ting(hz(89),2),T['beam']+.05,.22,rv=1); d=T['j']-T['beam']+.2; put('fx',coherent(d)*env(tt(d),d,.004,.35),T['beam']+.05,.42)
put('fx',sw(.8,3500,400),T['j']-.35,.4); d=T['pone']-T['j']+.2; put('fx',coherent(d)*env(tt(d),d,.15,.3),T['j'],.18); put('fx',sw(.9,400,2600),T['pone']-.45,.35); under(T['pone']-.1,T['k'],.45)
for i in range(20): put('fx',ting(1500+45*i,.12),T['k']+i*.022,.05,-.7+i/14)
r=np.random.default_rng(5)
for i in range(60): put('fx',ting(rng.uniform(1700,3600),.12),T['tres']-.30+r.random()*.55,.035,rng.uniform(-.8,.8))
for i,m in enumerate([77,80,84]): put('fx',ting(hz(m),1.6),T['tres']-.05+i*.13,.17,-.5+.5*i,rv=.8)
put('fx',sw(.9,1500,220),T['l']-.35,.38); u=T['l']+.1
while u<T['q']-.4:
    for o,g in((0,1),(.24,.65)): t=tt(.25); put('fx',np.sin(2*np.pi*52*t*(1-.5*t))*np.exp(-t*15),u+o,.55*g)
    u+=60/68
d=T['q']-T['l2']+.1; put('fx',coherent(d)*env(tt(d),d,.4,.5),T['l2']-.1,.15); put('fx',sw(.9,250,1400),T['q']-.4,.36); under(T['q']-.1,DUR,.5); put('fx',bub(380,.18),T['q']+.4,.3,rv=.6); put('fx',ting(1047,.8),T['s']+1.02,.15,rv=.6)
d=1.5; put('fx',sw(d,200,5000,.45)*(tt(d)/d)**2.2,DUR-d,.42)
# silences
g=np.ones(N); 
for a,b in[(T['raro']-.38,T['raro']-.02),(T['beam']-.03,T['beam']+.05)]: i,j=int(a*SR),int(b*SR); g[i:j]=.05
for k in('mus','fx'): bus[k]*=np.convolve(g,np.ones(480)/480,'same')[:,None]
# small synthetic room
n=int(1.9*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.4),5200) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
# mix: voice on top, everything else ducks under it
from subprocess import run,PIPE
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); mix=v[:,None]*.70+mus*.20*duck[:,None]+fx*.19*(.45+.55*duck)[:,None]
wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32)); print('voz/mus/fx',DUR)
