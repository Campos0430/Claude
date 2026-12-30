# «Disfraz» — sneaking tune in E minor, 104 bpm: pizzicato, kalimba, bass clarinet, brushed shaker, over a night of crickets and frogs. Effects off the picture's clock.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run,PIPE
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=56.4; N=int(SR*DUR); rng=np.random.default_rng(89)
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
T=dict(pasar=w(5),cad=w(10),un=w(11),hongo=w(16),enc=w(17),ecu=w(25),deb=w(26),pens=w(30),seta=w(35),gir=w(36),ni=w(40),solo=w(43),toc=w(46),mira=w(47),inf=w(51),infecta=w(54),mata=w(56),brota=w(59),ella=w(63),pelos=w(68),dos=w(74),casi=w(77),abd=w(82),mide=28.05,nueve=w(85),para=w(87),creen=w(92),paj=w(96),paz=w(98),presas=w(102),ent=w(109),agarra=w(111),falta=w(112),raro=w(114),otra=w(119),guard=w(126),siglo=w(132),nadie=w(133),nueva=w(139),que=w(141),qa=w(146),qs=w(148),qf=w(151),cada=w(152),sig=w(162))
def pizz(m,d=.55,b=1.):
    f=hz(m); n=int(SR/f); x=np.zeros(int(d*SR)); x[:n]=flt(rng.standard_normal(n+0),min(5200*b,20000))[:n]; a=np.zeros(n+2); a[0]=1; a[n]=-.496; a[n+1]=-.496
    y=signal.lfilter([1],a,x); t=tt(d); return (y/np.abs(y).max()+.35*np.sin(2*np.pi*f*t)*np.exp(-t*9))*np.exp(-t*3.2)*env(t,d,.001,.05)
def kal(m,d=1.1): t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*4.5)+.30*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*9)+.12*np.sin(2*np.pi*f*5.43*t)*np.exp(-t*30)+.10*flt(ns(d),[1500,6000],'band')*np.exp(-t*200))*env(t,d,.0008,.08)
def clar(m,d): t=tt(d); f=hz(m)*(1+.003*np.sin(2*np.pi*4.8*t)*np.clip(t-.25,0,1)); p=2*np.pi*np.cumsum(f)/SR; return flt(np.sin(p)+.45*np.sin(3*p)+.22*np.sin(5*p)+.1*np.sin(7*p)+.04*ns(d),1400)*env(t,d,.03,.09)
def brush(d=.12,f=4800): t=tt(d); return flt(ns(d),[f*.6,min(f*1.8,20000)],'band')*np.sin(np.pi*np.clip(t/d,0,1))**.7*np.exp(-t*14)
B=60/104*4; Q=B/4; S=Q/2; nb=int(np.ceil(DUR/B)); off=DUR-nb*B
CH=[(40,[64,67,71,76,79]),(40,[64,67,71,74,79]),(36,[60,64,67,72,76]),(35,[59,63,66,71,75])]
MEL=[[0,None,2,None,3,2,None,1],[None,2,None,4,3,None,2,None],[0,None,1,2,None,3,None,2],[3,None,2,None,1,None,0,None]]
hush=lambda t:T['ni']-.1<=t<T['toc']-.05 or T['ent']-.1<=t<T['agarra']-.05 or T['raro']-.05<=t<T['otra']-.05
for b in range(nb):
    t0=off+b*B; r,ch=CH[b%4]
    for k in range(8):
        t=t0+k*S+(.028 if k%2 else 0)
        if t<0 or hush(t): continue
        full=T['ella']-.2<=t<T['para'] or t>=T['que']-.2 or t<T['un']; mus=T['otra']<=t<T['que']
        if k in(0,3,4,6): put('mus',clar(r+(0 if k!=6 else 7),S*(1.5 if k==0 else .8)),t,.30 if not mus else .18,-.15,rv=.15)
        if k in(2,5,7) or full and k==4: put('mus',pizz(ch[(k+b)%3]),t,.26,.35,rv=.25); put('mus',pizz(ch[(k+b)%3+1]),t+.006,.18,.45,rv=.25)
        n=MEL[b%4][k]
        if n is not None and (full or mus or b%2==0): put('mus',kal(ch[n]+(12 if full or mus else 0)),t,.24,-.4,rv=.5)
        if not mus: put('mus',brush(.10,5200 if k%2 else 3600),t,.10 if k%2 else .15,.3)
        if full and k in(2,6): put('mus',brush(.2,2100),t,.22,-.1,rv=.2)
# night bed
def cricket(f,rate): t=tt(DUR); g=(np.sin(2*np.pi*rate*t)>.2)*(np.sin(2*np.pi*1.05*t+f)>-.3); return np.sin(2*np.pi*f*t+.4*np.sin(2*np.pi*31*t))*flt(g.astype(float),60)
nt=tt(DUR); lv=np.ones(N); 
for a,b,v in[(T['raro']-.1,T['cada']-.1,0.)]: lv[int(a*SR):int(b*SR)]=v
lv=np.clip(flt(lv,4),0,1); lv*=np.interp(nt,[0,T['enc']-.2,T['enc'],T['deb'],T['deb']+.4,DUR],[.5,.5,1.5,1.5,.6,.6])
put('fx',(cricket(4350,17)+.6*cricket(5100,23))*lv,0,.035,-.6,.2); put('fx',cricket(3900,13)*lv,0,.022,.7); put('fx',flt(ns(DUR),[300,1800],'band')*lv,0,.035)
def frog(f=620,d=.16): t=tt(d); return np.sin(2*np.pi*f*t*(1+.5*t/d))*(.5+.5*np.sin(2*np.pi*70*t))*np.sin(np.pi*t/d)**.8
for u in [6.4,6.62,7.3,7.95,8.17,1.6,12.9,13.1,16.2,52.2,52.42,54.2]: put('fx',frog(rng.uniform(520,760)),u,.20,rng.uniform(-.9,.9),rv=.7)
def sw(d,a,b,sh=1.0):
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    return y/np.abs(y).max()*np.sin(np.pi*tt(d)[:n]/d)**sh
def tick(f,d=.05): t=tt(d); return (np.sin(2*np.pi*f*t)*np.exp(-t*160)+.6*flt(ns(d),[f*.7,min(f*2.2,20000)],'band')*np.exp(-t*210))*env(t,d,.0004,.01)
thump=lambda f=46,d=1.2:(lambda t:np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*4.5)+.5*flt(ns(d),420)*np.exp(-t*15))(tt(d))
def leafy(d,f=2600): t=tt(d); am=np.clip(flt(np.abs(ns(d)),45)*2.4,0,3); return flt(ns(d),[f*.35,f*2.2],'band')*am*np.sin(np.pi*t/d)**.6
def fuzz(d): return flt(ns(d),[2500,9000],'band')*np.sin(np.pi*tt(d)/d)**1.2
def crunch(d=.5,n=26): 
    y=np.zeros(int(d*SR))
    for _ in range(n): x=tick(rng.uniform(700,2600),.03); i=int(rng.random()**1.3*(d-.04)*SR); y[i:i+len(x)]+=x*rng.uniform(.3,1)
    return y
def skit(a,b,n,g,lo=1500,hi=3600):
    for i in range(n): put('fx',tick(rng.uniform(lo,hi),.035),a+(b-a)*(i+.4*rng.random())/n,g*rng.uniform(.5,1),rng.uniform(-.6,.6),rv=.1)
def ting(f,d=1.0): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,5),(2.76,.4,10),(5.4,.2,20)])*env(t,d,.0008,.05)
def glass(f=1900,d=.7): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*k) for r,a,k in[(1,1,14),(1.52,.7,18),(2.31,.5,25),(3.47,.3,34)])*env(t,d,.0005,.04)
def goo(d=.35,f=240): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.6*(t/d)**2+.25*np.sin(2*np.pi*19*t)))/SR)*np.sin(np.pi*t/d)*.7+.4*flt(ns(d),[300,1500],'band')*np.sin(np.pi*t/d)**2
def flut(d,r=19): t=tt(d); return flt(ns(d),[250,1900],'band')*np.clip(np.sin(2*np.pi*r*t),0,1)**1.5*env(t,d,.12,.15)
def chirp(f0,f1,d=.09): t=tt(d); return np.sin(2*np.pi*np.cumsum(np.linspace(f0,f1,len(t)))/SR)*np.sin(np.pi*t/d)
# hook: hit + leg twitches
put('fx',thump(44,1.3),0,1.1,rv=.3); put('fx',crunch(.35,18),0,.7); put('fx',leafy(.5),0,.5); skit(.50,.76,5,.6); skit(1.04,1.28,5,.6); put('fx',sw(.4,400,1800),T['pasar']-.2,.2); put('fx',thump(39,1.6),T['cad']-.05,.8,rv=.6)
put('fx',sw(.35,1800,500),T['un']-.25,.25); put('fx',fuzz(1.6),T['un'],.10,-.5,.5); put('fx',goo(.4,170),T['hongo']-.02,.35,rv=.4)
# night: footsteps on litter, torch click
put('fx',tick(1900,.05),T['enc']-.02,.9); put('fx',tick(1200,.05),T['enc']+.05,.6)
for i,u in enumerate(np.arange(T['enc']+.15,T['deb']-.2,.46)): put('fx',crunch(.22,16),u,.65,[-.3,.3][i%2]); put('fx',thump(70,.2),u,.35)
put('fx',ting(1320,1.4),T['ecu']+.1,.12,rv=1)
put('fx',sw(1.2,300,1500),T['deb']+.05,.26,-.7,.6); put('fx',leafy(.8,1800),T['deb']+.1,.3); put('fx',pizz(52,.8),T['seta'],.6,rv=.5); put('fx',pizz(58,.8),T['seta']+.10,.5,rv=.5)
# leaf turned
put('fx',leafy(T['ni']-T['gir']+.1,2200),T['gir']-.1,.42,.6,-.6); put('fx',sw(.9,350,2200),T['gir']-.05,.26,-.6,.6); 
for i in range(4): put('fx',leafy(.13,1500),T['ni']+i*.185,.5*.6**i)
# twig, touch, scramble
put('fx',leafy(.8,3400),T['solo']+.15,.18,.7,.2); put('fx',tick(620,.09),T['toc'],1.2,.2); put('fx',thump(60,.5),T['toc'],.9); put('fx',sw(.25,500,3500),T['toc'],.45); skit(T['toc']+.03,T['mira']-.1,24,.75)
# fungus
put('fx',sw(.4,900,250),T['mira']-.2,.25); put('fx',goo(.5,130),T['mira']+.1,.4,rv=.5); skit(T['inf']-.05,T['infecta']+.9,16,.45)
for i in range(46): put('fx',ting(rng.uniform(2400,5200),.25),T['inf']+.6+1.2*rng.random(),.045*rng.uniform(.4,1),rng.uniform(-.9,.9),rv=.5)
put('fx',crunch(.6,34),T['mata']-.03,1.0,rv=.15); put('fx',thump(41,1.4),T['mata']+.12,.9,rv=.4)
put('fx',fuzz(T['ella']-T['mata']-.4),T['mata']+.35,.20,-.4,.4)
for i in range(17): put('fx',goo(rng.uniform(.18,.34),rng.uniform(170,420)),T['brota']-.15+i*.072,.26*rng.uniform(.6,1),rng.uniform(-.8,.8),rv=.3)
# side by side, close-ups
put('fx',sw(.55,2200,500),T['ella']-.2,.3,.8,0); put('fx',thump(52,.5),T['ella']+.42,.6); put('fx',kal(83),T['ella']+.42,.3,rv=.6)
put('fx',fuzz(1.4),T['pelos']-.1,.26,-.6,.6); put('fx',crunch(1.0,30),T['pelos']+.1,.16)
for i,u in enumerate([w(75)-.02,w(75)+.14]): put('fx',pizz([64,71][i],.7),u,.6,[-.5,.5][i],rv=.4)
put('fx',sw(.6,400,1700),T['casi']-.2,.25); 
for i in range(9): put('fx',tick(1500+130*i,.03),T['casi']+.45+i*.045,.35,-.3+.05*i)
for i in range(8): put('fx',tick(2100+130*i,.03),T['abd']-.30+i*.05,.35,.4)
put('fx',sw(.4,700,3000),T['mide']-.05,.32,.9,.4); put('fx',tick(950,.08),T['mide']+.36,.9,.4)
for i in range(9): put('fx',tick(1700+110*i,.03),T['nueve']-.25+i*.045,.4,.45)
put('fx',ting(1568,1.1),T['nueve']+.18,.18,rv=.7); put('fx',sw(.35,600,1800),T['para']-.2,.2)
# bird
put('fx',flut(.55,17),T['creen']-.05,.9,.9,.4); put('fx',thump(90,.25),T['paj']+.12,.4,.4)
for u,a,b in[(.18,3400,4600),(.30,4600,3600),(.62,3000,4300)]: put('fx',chirp(a,b),T['paj']+u,.22,.4,rv=.6)
put('fx',flut(.75,21),T['paz']-.02,1.1,.4,1.); put('fx',sw(.6,500,2600),T['paz'],.3,.4,1.)
# moth, held breath, snatch
put('fx',flut(T['ent']-T['presas'],34),T['presas']-.1,.60,-.9,0); put('fx',tick(1300,.05),T['ent']-.05,.4)
for i in range(3): put('fx',thump(58,.3),T['ent']+.2+i*.27,.5)
put('fx',sw(.18,900,6000),T['agarra']-.17,.6); put('fx',thump(48,1.2),T['agarra'],1.2,rv=.3); put('fx',crunch(.3,24),T['agarra'],1.0); put('fx',flut(1.1,46)*np.exp(-tt(1.1)*2.2),T['agarra']+.02,1.0)
put('fx',pizz(47,.8),T['falta'],.5,rv=.5)
# museum: wood, glass, liquid
put('fx',sw(.4,1500,300),T['raro']-.2,.25); put('fx',leafy(1.5,500),T['raro']-.1,.25,-.5,.4)
for i,u in enumerate([.35,.72,1.12,1.62]): put('fx',glass([2050,1880,2210,1720][i]),T['raro']+u,.20,[-.6,.5,-.3,.0][i],rv=.6)
put('fx',thump(66,.5),T['otra']+.5,.5); put('fx',goo(.5,210),T['otra']+.55,.15,rv=.5); put('fx',sw(.8,400,1400),T['guard']-.1,.2); put('fx',ting(784,1.6),w(129)-.1,.22,rv=1); put('fx',thump(43,1.4),w(129)-.1,.6)
put('fx',sw(.7,500,2400),T['nadie']-.05,.25)
for i,m in enumerate([76,79,83,88]): put('fx',kal(m,1.4),T['nueva']-.12+i*.07,.30,-.4+.27*i,rv=.9)
# question
put('fx',sw(.45,400,2000),T['que']-.2,.25)
for i,k in enumerate(['qa','qs','qf']): put('fx',goo(.16,[300,380,470][i]),T[k]-.06,.5,[-.4,.4,-.4][i]); put('fx',kal([76,79,83][i]),T[k],.5,[-.4,.4,-.4][i],rv=.5)
skit(T['qa'],T['qa']+.25,6,.5)
put('fx',sw(.5,2000,400),T['cada']-.25,.25); put('fx',leafy(.7),T['cada']-.1,.25); put('fx',sw(1.2,300,1500),T['sig']-.2,.22,.6,-.4); d=.8; put('fx',sw(d,250,3600,.45)*(tt(d)/d)**2.2,DUR-d,.32)
n=int(1.6*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*4.2),4200) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.32*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); fx=np.tanh(fx/5)*5; M=mus*.36*duck[:,None]; F=fx*.27*(.45+.55*duck)[:,None]; V_=v*.70
on=e>.5; print('voz-mus dB',20*np.log10(rms(V_[on])/rms(M[on].mean(1))),'voz-fx dB',20*np.log10(rms(V_[on])/rms(F[on].mean(1))))
mix=V_[:,None]+M+F; wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32))
