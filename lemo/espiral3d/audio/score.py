# «Espejismo» — plucked harp in spiral arpeggios + bowed-glass pad, 104 bpm, D minor → B-flat. Signature sound: a Shepard glissando (an audio illusion that climbs for ever) = the false spiral.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; we=lambda i:W[i]['e']; SR=48000; DUR=round(W[178]['e']+.9,2); N=int(SR*DUR); rng=np.random.default_rng(86)
tt=lambda d:np.arange(int(d*SR))/SR; hz=lambda m:440*2**((m-69)/12)
def flt(x,f,k='low',o=2): return signal.sosfilt(signal.butter(o,np.array(f)/(SR/2),k,output='sos'),x,axis=0)
ns=lambda d:rng.standard_normal(int(d*SR)); env=lambda t,d,a,r:np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
bus={k:np.zeros((N,2)) for k in('mus','fx','rev')}
def put(b,x,t,g=1,p=0,p1=None,rv=0):
    i=int(t*SR); x=x[max(0,-i):]; i=max(0,i); n=min(len(x),N-i)
    if n<=0: return
    q=(np.linspace(p,p if p1 is None else p1,n)+1)*np.pi/4; y=np.stack([x[:n]*np.cos(q),x[:n]*np.sin(q)],1)*g; bus[b][i:i+n]+=y
    if rv: bus['rev'][i:i+n]+=y*rv
def harp(m,d=1.6,br=.5):
    n=int(d*SR); P=SR/hz(m); p=int(P); b=flt(rng.uniform(-1,1,p+8),2500+5000*br)[:p]; x=np.zeros(n); x[:p]=b
    a=np.zeros(p+2); a[0]=1; a[p]=-.498; a[p+1]=-.498; return signal.lfilter([1],a,x)*env(tt(d),d,.001,.3)*1.3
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
T=dict(no=w(3),truco=w(5),br=w(11),suy=w(15),otra=w(18),pesa=w(31),dob=w(37),copa=w(40),ani=w(47),esp=w(57),tres=w(61),est=w(69),raro=w(73),uno=w(78),del_=w(87),bh=w(94),nep=w(104),cab=w(108),dorm=w(116),dor2=w(118),luz=w(120),tie=w(129),rev=w(131),cif=w(137),mil=w(142),n=w(149),q=w(154),cada=w(164),sig=w(174))
B=60/104; CH=[(38,[62,65,69,72,77]),(34,[58,62,65,69,74]),(41,[60,65,69,72,77]),(36,[60,64,67,70,76])]
SEC=[(0,T['no'],1,1,1),(T['truco'],T['otra'],1,.9,.8),(T['otra'],T['pesa'],.7,.4,.2),(T['pesa'],T['copa'],1,1,.9),(T['copa'],T['ani'],.6,.2,0),(T['ani'],T['esp'],.6,.3,.2),(T['esp']+.1,T['raro']-.35,1.05,1,1),(T['raro']+.3,T['bh']-.45,.45,0,0),(T['bh'],T['nep'],.35,1,.5),(T['nep'],T['dorm'],1,.9,.9),(T['dorm'],T['luz'],.35,.3,0),(T['luz'],T['rev'],.8,.6,.3),(T['rev'],T['mil'],.6,.6,.5),(T['mil'],T['q'],1.1,1,1),(T['q'],DUR,1,.9,.8)]
for a,b,hg,bg,dg in SEC:
    for s in range(int(a/(B/4)),int(b/(B/4))+1):
        t=s*B/4
        if t<a-.02 or t>=b: continue
        root,ch=CH[(s//32)%4]; k=s%16; j=t+rng.normal(0,.003)
        if s%2==0 or k in(3,11): o=[0,1,2,3,4,3,2,1][(s//2)%8]; put('mus',harp(ch[o]+(12 if k>7 and o>2 else 0),1.5,.35+.4*(k%4==0)),j,.34*hg*(1.2 if k%8==0 else .85),.7*np.sin(s*.39),rv=.35)
        if k in(0,6,10): put('mus',sub(root,B*(1.2 if k==0 else .6)),t,.36*bg)
        if dg:
            if k in(0,8,11): put('mus',kick(),t,.52*dg)
            if s%2==0: put('mus',tick(),t,.05*dg*(1.6 if k%8==4 else .8),.3)
for i in range(int(DUR/(8*B))+1):
    root,ch=CH[i%4]; d=8*B+1.2
    for q,m in enumerate(ch[:4]): put('mus',glass(m,d),i*8*B-.2,.05,-.6+.4*q,rv=.5)
# --- picture sounds
put('fx',thump(),0,.85); put('fx',ting(1175,1.6),0,.2,rv=.8); put('fx',shep(T['no']+.1,1,.8)*env(tt(T['no']+.1),T['no']+.1,.01,.1),0,.22,-.3,.3,rv=.3)
put('fx',shep(.95,-1,2.6)*env(tt(.95),.95,.02,.3),T['no'],.42,.4,-.4,rv=.6); put('fx',sw(.9,3800,180),T['no'],.45); put('fx',thump(36,1.4),T['no']+.72,.6)
put('fx',shep(1.0,1,2.6)*env(tt(1.0),1.0,.05,.25),T['truco']-.1,.40,-.4,.4,rv=.6); put('fx',sw(.8,200,2600),T['truco']-.1,.4)
for i in range(8): put('fx',harp(50+i*5,.7,.9),T['truco']+.05*i,.14,-.7+.2*i,rv=.5)          # grid lines strung like harp strings
put('fx',sw(.7,500,2800),T['br']-.35,.35); put('fx',ting(1568,1.2),T['suy'],.2,rv=.7); put('fx',thump(60,.6),T['suy']+.05,.4)
put('fx',sw(1.9,1400,160),T['otra']-.2,.45,0,.3); put('fx',ting(784,1.5),w(23),.16,.4,rv=1)
put('fx',thump(30,2.6),w(34),.95,rv=.3); put('fx',bendtone(190,62,1.0),w(34),.30,rv=.3); put('fx',flt(ns(1.0),[60,320],'band')*env(tt(1.0),1.0,.1,.6),w(34),.4)
for i in range(10): put('fx',bendtone(hz(74+2*(i%5)),hz(67+2*(i%5)),.75),T['dob']-.3+.04*i,.045,-.8+.17*i,rv=.6)
put('fx',sw(.9,900,3600),T['dob']-.3,.25)
d=T['ani']-T['copa']; t=tt(d*.62); g=flt(ns(d*.62),[900,3400],'band')*(1+.5*np.sin(2*np.pi*31*t))*env(t,d*.62,.1,.12); put('fx',g,T['copa'],.16,-.6,0)       # foot of the glass sliding on paper
put('fx',ting(2093,2.0),T['copa']+d*.60,.24,0,rv=.9); t=tt(1.9); put('fx',np.sin(2*np.pi*1046.5*t)*(1+.25*np.sin(2*np.pi*4.2*t))*env(t,1.9,.35,.8),T['copa']+d*.62,.10,rv=.9)   # wet finger on the rim
put('fx',ting(1046.5,1.6),T['ani'],.20,rv=1); put('fx',shep(1.35,1,1.5)*env(tt(1.35),1.35,.1,.25),T['esp']-.2,.42,-.5,.5,rv=.7); put('fx',thump(44,1.6),T['esp']+.85,.65)
for j,m in enumerate([74,77,81]): put('fx',harp(m,1.4,.95),T['tres']+.13+j*.28,.55,[-.5,.3,0][j],rv=.7); put('fx',ting(hz(m+12),.8),T['tres']+.13+j*.28,.13,[-.5,.3,0][j],rv=.6)
for j,m in enumerate([74,77,81]): put('fx',bendtone(hz(m),hz(m-12),1.05),T['est']-.1+.05*j,.09,[-.5,.3,0][j],0,rv=.5)
put('fx',sw(1.1,400,2400),T['est']-.15,.4)
put('fx',thump(34,2.4),T['raro'],.7,rv=.4); d=T['bh']-T['uno']; t=tt(d); put('fx',np.sin(2*np.pi*(38+6*(t/d))*t)*env(t,d,1.0,.05),T['uno'],.38); put('fx',sw(d,160,5200,.5)*(tt(d)/d)**2.4,T['uno'],.45)
u=T['uno']+.2; 
while u<T['bh']-.35: put('fx',np.sin(2*np.pi*55*tt(.22))*np.exp(-tt(.22)*16),u,.55); u+=max(.24,.62-.09*(u-T['uno']))
put('fx',thump(27,3.4),T['bh']-.02,1.35,rv=.5); d=T['nep']-T['bh']; t=tt(d); put('fx',flt(ns(d),[40,190],'band')*(1+.5*np.sin(2*np.pi*.7*t))*env(t,d,.05,.5),T['bh'],.8,-.4,.4); put('fx',thump(52,.8),w(99),.55)
a,b=w(108)+.05,we(110)
for i in range(15): put('fx',harp(57+[0,3,5,7,10][i%5]+12*(i//5),.6,.9),a+(b-a)*i/14.,.30,-.7+.1*i,rv=.35); put('fx',tick(),a+(b-a)*i/14.,.25)
put('fx',sw(1.5,2200,140),w(107),.4); put('fx',thump(40,1.8),b,.7); put('fx',sw(.4,900,2400),w(112)-.05,.25)
d=T['luz']-T['dorm']; t=tt(d); put('fx',flt(ns(d),[50,420],'band')*np.exp(-np.clip(t-(T['dor2']-T['dorm']),0,9)*2.6)*env(t,d,.05,.2),T['dorm'],.75); put('fx',bendtone(150,40,1.2),T['dor2'],.35,rv=.4)
d=T['tie']-T['luz']; t=tt(d); put('fx',bendtone(440,880,1.4),T['luz'],.07,0,rv=.8); put('fx',sw(d,2400,500,.7),T['luz'],.30,-.3,.3); put('fx',flt(ns(d),[200,900],'band')*env(t,d,.4,.3),T['luz'],.13); put('fx',sw(.5,180,1700,.5)*(tt(.5)/.5)**2,T['tie']-.42,.5); put('fx',thump(48,1.6),T['tie']+.08,.95,rv=.3); put('fx',ting(1318,1.4),T['tie']+.3,.18,rv=.9)
for q in(0,.12): put('fx',flt(ns(.07),[600,3000],'band')*np.exp(-tt(.07)*60),T['rev']+q,.5)
d=T['mil']-T['cif']; t=tt(d); f=150*2**(.45*np.sin(3.6*t)); put('fx',np.sin(2*np.pi*np.cumsum(f)/SR)*env(t,d,.15,.2),T['cif'],.17,rv=.3)
a,b=T['mil']+.9,we(150); r=np.sort(a+(b-a)*rng.random(130)**.55)
for u in r: put('fx',ting(rng.choice([1175,1397,1568,1760,2093,2349,2637]),.16),u,.045,rng.uniform(-.9,.9),rv=.3)
put('fx',shep(b-a,1,1.2)*env(tt(b-a),b-a,.3,.2),a,.26,-.6,.6,rv=.5); put('fx',thump(42,1.6),b-.05,.6)
put('fx',sw(.7,300,1900),T['q']-.35,.35); put('fx',harp(74,1.2,.9),w(159)-.1,.5,-.5,rv=.5); put('fx',harp(69,1.2,.9),w(161)-.1,.5,.5,rv=.5); put('fx',ting(1175,.8),T['sig'],.16,rv=.6)
put('fx',shep(1.5,1,.8)*env(tt(1.5),1.5,.7,.01),DUR-1.5,.24,-.3,-.3,rv=.2)
g=np.ones(N)
for a,b in[(T['raro']-.33,T['raro']-.03),(T['bh']-.20,T['bh']-.03)]: g[int(a*SR):int(b*SR)]=.04
for k in('mus','fx'): bus[k]*=np.convolve(g,np.ones(480)/480,'same')[:,None]
n=int(2.4*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*2.7),5600) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
from subprocess import run,PIPE
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); mix=v[:,None]*.70+mus*.19*duck[:,None]+fx*.19*(.45+.55*duck)[:,None]
for nm,x in(('voz',v*.7),('mus',mus.mean(1)*.19*duck),('fx',fx.mean(1)*.19*(.45+.55*duck))): print(nm,round(20*np.log10(rms(x)),1))
wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32)); print(DUR,np.isnan(mix).any())
