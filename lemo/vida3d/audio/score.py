# «Bajo la sal»: slow dusty pulse for Mars. Glass harmonica, bowed salt, felt piano, sub heartbeat; D dorian; wakes up into a 6/8 lilt. New for this Short.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run,PIPE
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=60.6; N=int(SR*DUR); rng=np.random.default_rng(92)
tt=lambda d:np.arange(int(d*SR))/SR
def flt(x,f,k='low',o=2): return signal.sosfilt(signal.butter(o,np.array(f)/(SR/2),k,output='sos'),x,axis=0)
ns=lambda d:rng.standard_normal(int(d*SR)); hz=lambda m:440*2**((m-69)/12); env=lambda t,d,a,r:np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
bus={k:np.zeros((N,2)) for k in('mus','fx','rev')}
def put(b,x,t,g=1,p=0,p1=None,rv=0):
    i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n<=0: return
    q=(np.linspace(p,p if p1 is None else p1,n)+1)*np.pi/4; y=np.stack([x[:n]*np.cos(q),x[:n]*np.sin(q)],1)*g; bus[b][i:i+n]+=y
    if rv: bus['rev'][i:i+n]+=y*rv
T=dict(pod=w(3),dos=w(8),bota=w(12),tu=w(13),dorm=w(18),ojo=w(21),nadie=w(22),cient=w(28),micro=w(37),aguan=w(40),fuera=w(43),frio=w(49),rad=w(55),agua=w(57),esc=w(62),costra=w(64),prof=w(68),rayos=w(73),no=w(78),mejor=w(81),bebe=w(90),noche=w(93),atrapa=w(97),hum=w(101),ent=w(104),desp=w(106),cuanto=w(109),cien=w(111),cuatro=w(120),seis=w(124),ata=w(133),ya=w(138),sacan=w(147),si=w(153),tierra=w(156),dejar=w(161),cada=w(165),sig=w(175))
B=DUR/24; E=B/6
def glass(m,d=2.2): t=tt(d); f=hz(m); v=1+.003*np.sin(2*np.pi*4.6*t); return (np.sin(2*np.pi*f*t*v)+.22*np.sin(2*np.pi*f*2.01*t)+.06*np.sin(2*np.pi*f*3.02*t))*env(t,d,min(.35,d*.3),min(1.,d*.5))
def piano(m,d=1.8): t=tt(d); f=hz(m); return sum(a*np.sin(2*np.pi*f*k*(1+.0004*k*k)*t)*np.exp(-t*(2.2+1.5*k)) for k,a in((1,1),(2,.42),(3,.18),(4,.09)))*env(t,d,.006,.2)+.12*flt(ns(d),[200,1400],'band')*np.exp(-t*60)
def bow(ms,d):
    t=tt(d); y=0
    for m in ms:
        for k in(-.06,.05): y=y+signal.sawtooth(2*np.pi*hz(m+k)*t+m)*.5
    return flt(y,620)/len(ms)*env(t,d,min(.9,d*.35),min(.9,d*.35))
def sub(m,d): t=tt(d); f=hz(m); return np.tanh(1.5*np.sin(2*np.pi*f*t))*env(t,d,.01,.12)*np.exp(-t*2.2)
shk=lambda d=.07:flt(ns(d),[5200,9500],'band')*np.sin(np.pi*tt(d)/d)**2
CH=[(26,[62,65,69,72]),(29,[60,65,69,76]),(31,[59,62,67,74]),(24,[60,64,67,74])]; PAT=[0,1,2,3,2,1]
def sec(t):
    if t<T['ojo']-.1: return 'hook'
    if t<T['fuera']-.1: return 'lab'
    if t<T['esc']-.1: return 'harsh'
    if t<T['noche']-.1: return 'deep'
    if t<T['desp']-.1: return 'night'
    if t<T['ata']-.1: return 'awake'
    if t<T['si']-.1: return 'earth'
    if t<T['cada']-.1: return 'ask'
    return 'out'
for b in range(24):
    t0=b*B; root,ch=CH[b%4]; s=sec(t0+.3); put('mus',bow([root+12,root+24,ch[1]-12],B+.8),t0-.2,dict(harsh=.34,night=.12).get(s,.20),-.2,.2,rv=.4)
    for k in range(6):
        for h in(0,1):
            u=t0+(k+h*.5)*E*1.0; s=sec(u)
            if h==0:
                if s in('hook','deep','awake','earth','out'): put('mus',piano(ch[PAT[k]]+(12 if s in('awake','earth') else 0)),u,.26 if k%3==0 else .18,[-.3,.1,.4,-.1,.3,-.4][k],rv=.5)
                if s=='lab' and k%2==0: put('mus',piano(ch[k//2]+12,1.0),u,.15,.3,rv=.7)
                if s=='night' and k in(0,3): put('mus',glass(ch[(k//3*2+b)%4]+12,2.6),u,.16,[-.5,.5][k//3],rv=1)
                if s=='ask' and k%3==0: put('mus',piano(ch[k//3*2],2.2),u,.24,0,rv=.8)
                if k in(0,3) and s not in('night','ask'): put('mus',sub(root+12,E*1.6),u,.50 if k==0 else .34)
                if k==1 and s in('hook','harsh'): put('mus',sub(root+12,E),u-.05,.26)
            if s in('awake','earth','out','hook') : put('mus',shk(),u,.10 if h else .05,.5 if h else -.4)
    if sec(t0+.3) in('awake','earth','out','lab'): put('mus',glass(ch[3]+12,B),t0,.08,-.4,.4,rv=.8)
# ---- effects: salt, grit, dust, brine
def sw(d,a,b,sh=1.0):
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    return y/np.abs(y).max()*np.sin(np.pi*tt(d)[:n]/d)**sh
thump=lambda f=42,d=1.2:(lambda t:np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*4)+.5*flt(ns(d),420)*np.exp(-t*13))(tt(d))
def grain(f=3000,d=.05): t=tt(d); return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.71*t))*np.exp(-t*190)+.7*flt(ns(d),[f*.6,min(f*2.4,20000)],'band')*np.exp(-t*160)
def crunch(d=.5,n=38,lo=900,hi=5200):
    y=np.zeros(int((d+.1)*SR))
    for i in range(n): u=(rng.random()**1.7)*d; k=int(u*SR); c=grain(rng.uniform(lo,hi),.045)*rng.uniform(.3,1)*(1-.7*u/d); y[k:k+len(c)]+=c[:len(y)-k]
    t=tt(d+.1)[:len(y)]; return y+1.1*flt(rng.standard_normal(len(y)),[160,1500],'band')*np.exp(-t*15)
def ping(f,d=1.3): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,4),(2.32,.4,8),(4.25,.2,15),(6.63,.1,24)))*env(t,d,.001,.05)
def drip(f=900,d=.22): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.3*(t/d)**2))/SR)*np.exp(-t*20)*env(t,d,.002,.03)
def wind(d,a=250,b=1100): t=tt(d); return flt(ns(d),[a,b],'band')*(.6+.4*np.sin(2*np.pi*.7*t+1)*np.sin(2*np.pi*.23*t))*env(t,d,.25,.35)
def rain(a,b,n,g,lo=2500,hi=8000):
    for i in range(n): put('fx',grain(rng.uniform(lo,hi),.03),a+(b-a)*rng.random(),g*rng.uniform(.3,1),rng.uniform(-.8,.8),rv=.15)
# hook: the boot lands on frame 0, then we sink
put('fx',thump(40,1.5),0,1.5); put('fx',crunch(.55),0,1.25,rv=.25); put('fx',crunch(.35,24),.06,.7,.4); rain(.25,1.2,26,.28); put('fx',wind(3.2),0,.20,-.4,.3)
put('fx',sw(2.2,2600,190,.7),1.15,.55,.3,-.2,rv=.2); put('fx',thump(52,.8),T['dos']+.35,.8); [put('fx',ping(1500+180*i,.5),T['dos']+.25+.05*i,.10,-.5,rv=.4) for i in range(11)]
[put('fx',drip(rng.uniform(500,900)),T['tu']+.1+.16*i,.26,rng.uniform(-.5,.5),rv=.5) for i in range(7)]
# asleep: slow breath inside the crystal
put('fx',sw(.5,1600,300),T['dorm']-.2,.3); [put('fx',flt(ns(.9),[180,520],'band')*np.sin(np.pi*tt(.9)/.9)**2,T['dorm']+.1+.62*i,.5*(1-.2*i),rv=.5) for i in(0,1)]
put('fx',sw(.5,300,2200),T['ojo']-.25,.3); put('fx',thump(46,1.1),T['nadie']-.02,1.0); put('fx',ping(330,2),T['nadie'],.20,rv=1)
# hologram drawn: relay ticks + rising tone
d=2.2; t=tt(d); put('fx',np.sin(2*np.pi*np.cumsum(300*(3.2)**(t/d))/SR)*env(t,d,.1,.3)*(.6+.4*signal.square(2*np.pi*17*t)),T['cient']-.1,.09,-.6,.6,rv=.5)
[put('fx',grain(4200+90*i,.03),T['cient']+d*(1-(1-i/16)**.5),.35,-.6+1.2*i/16) for i in range(16)]
[put('fx',ping(f,.9),u,.17,p,rv=.5) for f,u,p in((880,T['micro']-.05,-.5),(1175,T['micro']+.55,.5),(1319,T['aguan']+.1,-.2))]
# outside: storm, frost, rays, the last drop
put('fx',wind(T['rad']-T['fuera']+.4,220,1300),T['fuera']-.25,.62,-.5,.5); put('fx',thump(38,1.3),T['fuera']-.05,.7)
d=1.5; n=60
for i in range(n): u=T['frio']+d*(i/n)**.8; put('fx',grain(rng.uniform(5000,11000),.03),u,.34*(.4+.6*i/n),rng.uniform(-.8,.8),rv=.3)
put('fx',sw(1.4,900,5200,.6),T['frio']+.02,.22); put('fx',ping(2093,1.8),T['frio']+1.36,.20,rv=.9); put('fx',thump(44,.9),T['frio']+1.35,.8)
for i in range(9): dd=.28; q=tt(dd); put('fx',np.sin(2*np.pi*np.cumsum(3800*(.18)**(q/dd))/SR)*env(q,dd,.004,.08),T['rad']-.05+i*.115,.22,rng.uniform(-.8,.8),rv=.35)
d=1.4; q=tt(d); put('fx',flt(ns(d),[2500,9500],'band')*(.5+.5*rng.random(len(q)))*env(q,d,.1,.5),T['agua']+.15,.30); [put('fx',drip(500+90*i,.14),T['agua']+.15+i*.13,.32*(1-i/12),rng.uniform(-.3,.3)) for i in range(10)]
# into the crust
put('fx',sw(1.3,2400,220,.7),T['esc']-.1,.45); put('fx',crunch(.7,46),T['costra']-.1,.75,rv=.25); put('fx',crunch(.5,30,600,3000),T['prof']-.25,.5); put('fx',thump(48,.9),T['prof']+.5,.7)
[put('fx',ping(1500+180*i,.45),T['prof']+.35+.045*i,.09,-.6,rv=.4) for i in range(11)]
d=T['mejor']-T['rayos']+.1; q=tt(d); put('fx',(np.sin(2*np.pi*96*q)+.6*np.sin(2*np.pi*1210*q+2*np.sin(2*np.pi*37*q))*.3)*env(q,d,.15,.5)*(.7+.3*np.sin(2*np.pi*11*q)),T['rayos']-.12,.22); [put('fx',grain(rng.uniform(2500,6000),.05),T['rayos']+.11*i,.42,rng.uniform(-.7,.7),rv=.25) for i in range(int(d/.11)-2)]; put('fx',thump(60,.5),T['no'],.6)
# the salt drinks
[put('fx',ping(f,1.6),T['mejor']+.1+.09*i,.12,-.4+.25*i,rv=.9) for i,f in enumerate((1175,1397,1760,2093))]
put('fx',sw(1.0,500,3200),T['bebe']-.35,.28); [put('fx',drip(rng.uniform(700,1700),.16),T['bebe']+.07*i,.28,rng.uniform(-.7,.7),rv=.4) for i in range(13)]
put('fx',wind(T['ent']-T['noche']+.3,180,700),T['noche']-.15,.30,.4,-.4)
for i in range(36): f=i/36; put('fx',drip(rng.uniform(600,2100),.16),T['atrapa']-.2+2.3*f,.10+.24*f,rng.uniform(-.8,.8),rv=.5)
for i in range(13): put('fx',grain(2600,.025),T['noche']+.3+i*.258,.42,.5)
# waking
put('fx',flt(ns(.9),[180,520],'band')*np.sin(np.pi*tt(.9)/.9)**2,T['ent']+.05,.5,rv=.5); put('fx',thump(58,.3),T['desp']-.38,.7); put('fx',thump(54,.3),T['desp']-.22,.6)
d=1.1; q=tt(d); put('fx',np.sin(2*np.pi*np.cumsum(180*(4.5)**(q/d)*(1+.05*np.sin(2*np.pi*13*q)))/SR)*env(q,d,.1,.35),T['desp']-.35,.26,-.3,.3,rv=.5); [put('fx',ping(hz(m+12),1.8),T['desp']+.12+.07*i,.14,-.4+.2*i,rv=.9) for i,m in enumerate((62,65,69,72,77))]
[put('fx',drip(rng.uniform(900,1700),.1),T['desp']+.5+.085*i,.2,rng.uniform(-.6,.6),rv=.3) for i in range(6)]
# a year goes round, then 687 capsules
d=2.75; q=tt(d); put('fx',flt(ns(d),[300,1500],'band')*np.sin(np.pi*q/d)**.8,T['cuanto'],.30,-.8,.8); [put('fx',grain(2400,.03),T['cuanto']+d*i/24,.38,-.8+1.6*i/24) for i in range(25)]; put('fx',ping(1760,1.6),w(113)-.05,.22,rv=.8); put('fx',thump(46,1),w(113)-.05,.8)
[put('fx',drip(700+170*i,.16),T['cuatro']+.1*i,.6,-.3+.2*i,rv=.4) for i in range(4)]; put('fx',sw(1.7,500,2600,.6),T['cuatro']+.6,.24)
for i in range(70): u=T['cuatro']+.6+1.9*(i/70)**.75; put('fx',grain(rng.uniform(1500,3200),.025),u,.26*(1-.4*i/70),rng.uniform(-.9,.9))
put('fx',thump(40,1.2),T['seis']+.25,.9)
# Atacama: dry breeze, drips into the rock
put('fx',sw(.6,400,2400),T['ata']-.3,.3); put('fx',wind(T['si']-T['ata']+.2,350,1500),T['ata']-.1,.34,-.5,.5); put('fx',crunch(.5,30,700,3500),T['ya']+.1,.5,rv=.2); put('fx',sw(1.1,300,1700),T['ya']-.05,.22); [put('fx',drip(rng.uniform(800,1900),.15),T['sacan']-.1+.058*i,.26,rng.uniform(-.8,.8),rv=.4) for i in range(16)]
# the tube: metal and glass, two choices
put('fx',sw(.5,500,2600),T['si']-.25,.26); put('fx',ping(1046,2.2),T['si'],.24,rv=.9); put('fx',ping(523,1.8),T['si'],.16,rv=.8); put('fx',ping(880,1.2),T['tierra']-.03,.24,.5,rv=.5); put('fx',sw(.5,500,1700),T['tierra']-.15,.22,-.2,.6); put('fx',ping(659,1.2),T['dejar']-.08,.24,-.5,rv=.5); put('fx',sw(.5,1700,500),T['dejar']-.2,.22,.4,-.6)
# home
put('fx',wind(DUR-T['cada']+.2,220,1100),T['cada']-.2,.34,.4,-.4); put('fx',grain(2000,.05),T['sig']-.1,.6); d=1.1; put('fx',sw(d,1800,160,.5)*(tt(d)/d)**1.6,DUR-d,.55)
n=int(1.9*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.4),5200) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); fx=np.tanh(fx/5)*5; M=mus*.34*duck[:,None]; F=fx*.25*(.45+.55*duck)[:,None]; V_=v*.70
on=e>.5; print('voz-mus dB',20*np.log10(rms(V_[on])/rms(M[on].mean(1))),'voz-fx dB',20*np.log10(rms(V_[on])/rms(F[on].mean(1))))
for i in range(0,60,4): s=slice(i*SR,(i+4)*SR); print(i,'mus %.2f fx %.2f'%(rms(M[s]),rms(F[s])),end=' | ')
mix=V_[:,None]+M+F; wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32))
