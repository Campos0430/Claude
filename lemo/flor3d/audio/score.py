# «Molde» — new score in 3/4: stone chimes (lithophone), hollow reed pad, soft bass, sand shaker. D dorian. Everything comes in threes, like the flower.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run,PIPE
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=59.0; N=int(SR*DUR); rng=np.random.default_rng(88)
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
B=DUR/37; Q=B/3
T=dict(hue=w(10),mide=w(11),cabe=w(16),siglo=w(22),dentro=w(28),museo=w(32),nadie=w(35),cient=w(40),esc=w(46),otro=w(50),fuera=w(54),tres=w(57),esto=w(62),como=w(64),flor=w(69),mar=w(75),epoca=w(79),roca=w(83),pudre=w(88),queda=w(92),orden=w(97),vuelta=w(102),volvio=w(105),cuenta=w(109),sep=w(110),pet=w(112),sta=w(114),car=w(116),tresen=w(118),tulip=w(122),es=w(125),palma=w(135),falta=w(140),que=w(142),qf=w(148),qi=w(150),qd=w(152),cada=w(157),sig=w(167))
def stone(m,d=1.3,h=1.): # struck slab
    t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*4.2)+.38*h*np.sin(2*np.pi*f*2.756*t+.4)*np.exp(-t*11)+.16*h*np.sin(2*np.pi*f*5.404*t)*np.exp(-t*24)+.22*flt(ns(d),[900,5000],'band')*np.exp(-t*140))*env(t,d,.0008,.1)
def reed(ms,d): # hollow: odd partials, breath
    t=tt(d); y=0
    for m in ms:
        v=1+.0028*np.sin(2*np.pi*4.6*t+m)*np.clip(t-.4,0,1); p=2*np.pi*np.cumsum(hz(m)*v)/SR; y=y+np.sin(p)+.30*np.sin(3*p)+.10*np.sin(5*p)
    return flt(y/len(ms)+.05*flt(ns(d),[500,1800],'band'),1500)*env(t,d,min(.5,d*.35),min(.6,d*.35))
def bass(m,d): t=tt(d); f=hz(m); return np.tanh(1.5*(np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t)))*env(t,d,.01,.1)*np.exp(-t*1.3)
def shk(d=.10,f=5200): t=tt(d); return flt(ns(d),[f*.6,f*1.7],'band')*np.sin(np.pi*np.clip(t/d,0,1))**.6*np.exp(-t*20)
CH=[(38,[62,65,69,72,76]),(43,[62,67,71,74,77]),(41,[60,65,69,72,76]),(36,[60,64,67,71,74])]
FIG=[[0,2,4],[1,3,2],[0,2,3],[4,3,1]]
quiet=lambda t:T['pudre']-.05<=t<T['orden']-.1 or T['nadie']+.1<=t<T['cient']-.1
for b in range(37):
    t0=b*B; root,ch=CH[(b//2)%4]; qt=quiet(t0+.2); full=t0<T['nadie'] or T['volvio']-.3<=t0; lift=12 if T['cuenta']-.2<=t0<T['es'] or t0>=T['cada']-.4 else 0
    put('mus',reed([root+24,ch[1],ch[3]],B+.5),t0,.10 if not qt else .06,-.2,rv=.5)
    if qt: continue
    put('mus',bass(root+(12 if root<38 else 0),Q*1.6),t0,.34); 
    if full: put('mus',bass(root+19,Q*.9),t0+2*Q,.16)
    for k in range(3):
        put('mus',stone(ch[FIG[b%4][k]]+12*0+lift,1.4),t0+k*Q,.30*(1.2 if k==0 else .85),[-.45,.1,.5][k],rv=.35)
        if full or T['cient']<=t0<T['tres']: put('mus',stone(ch[(FIG[b%4][k]+2)%5]+12,.8,.7),t0+(k+.5)*Q,.12,[.5,-.3,.0][k],rv=.4)
        if full: put('mus',shk(),t0+k*Q,.10*(1 if k else .6),.35); put('mus',shk(.06,7000),t0+(k+.5)*Q,.05,-.35)
# ---- sound, made of stone, sand and paper dust, off the picture's clock
def sw(d,a,b,sh=1.0):
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    return y/np.abs(y).max()*np.sin(np.pi*tt(d)[:n]/d)**sh
def grain(f,d=.05): t=tt(d); return (np.sin(2*np.pi*f*t)*np.exp(-t*150)+.5*flt(ns(d),[f*.7,min(f*2,20000)],'band')*np.exp(-t*190))*env(t,d,.0004,.01)
thump=lambda f=42,d=1.4:(lambda t:np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*3.6)+.5*flt(ns(d),420)*np.exp(-t*13))(tt(d))
def rockhit(d=.7,f=210): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*k) for r,a,k in[(1,1,16),(1.63,.7,22),(2.41,.5,30),(3.9,.35,44)])+1.1*flt(ns(d),[300,4500],'band')*np.exp(-t*46)
def scrape(d,f=900): t=tt(d); am=flt(np.abs(ns(d)),38)*2.2; return flt(ns(d),[f*.5,f*2.4],'band')*am*np.sin(np.pi*t/d)**.7
def ting(f,d=1.0): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,5),(2.76,.4,10),(5.4,.2,20)])*env(t,d,.0008,.05)
def rain(a,b,n,g,lo=1800,hi=6500,shape=None):
    for i in range(n): x=rng.random() if shape is None else shape(rng.random()); put('fx',grain(rng.uniform(lo,hi)),a+(b-a)*x,g*rng.uniform(.35,1),rng.uniform(-.9,.9),rv=.12)
def beep(f=1250,d=.07): t=tt(d); return (np.sin(2*np.pi*f*t)+.2*np.sin(4*np.pi*f*t))*env(t,d,.003,.03)
def hum(d,f=100): t=tt(d); return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*2*t)+.3*np.sin(2*np.pi*f*3.01*t)+.15*flt(ns(d),[1500,4000],'band'))*env(t,d,.25,.3)
def hollow(f=120,d=1.2): t=tt(d); return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.02*t))*np.exp(-t*5)+.8*flt(ns(d),[f*1.6,f*5],'band')*np.exp(-t*9)
# hook: a chisel blow, letters cut, sand running
put('fx',rockhit(.9,150),0,1.0,rv=.4); put('fx',thump(46,1.3),0,.9); rain(.05,3.4,150,.22,shape=lambda x:x**.8)
put('fx',sw(.45,2400,400),T['hue']-.42,.4,.5,-.3); put('fx',hollow(98,1.7),T['hue']-.20,1.1,rv=1.1); rain(T['hue']-.2,T['mide'],70,.24)
# rice
put('fx',sw(.4,600,2600),T['mide']-.2,.26); put('fx',ting(1568,1.2),T['mide']+.18,.18,rv=.7); put('fx',sw(.55,500,2600),T['cabe']-.1,.22,-.5,.3); put('fx',grain(900,.09),T['cabe']+.72,.8); put('fx',ting(1175,.9),T['cabe']+.72,.16,rv=.6)
# drawer: wood runner slides, stones knock, dark
put('fx',scrape(1.3,420),T['siglo']-.1,.55,-.3,.3); put('fx',rockhit(.35,260),T['siglo']+.05,.35)
put('fx',ting(784,1.6),T['dentro'],.12,rv=1); put('fx',scrape(1.0,300),T['museo']-.3,.42,.2,-.2); put('fx',thump(60,.6),T['nadie']+.45,.9,rv=.3); put('fx',rockhit(.3,330),T['nadie']+.47,.35,.3)
for u in np.arange(T['nadie']+.6,T['cient']-.1,.42): put('fx',ting(1319,.8),u,.06,rv=1)
# scanner
put('fx',hum(T['tres']-T['cient'],92),T['cient']-.05,.20); put('fx',sw(.5,300,1800),T['cient']-.2,.25); put('fx',rockhit(.3,300),T['cient']+.02,.3); put('fx',sw(.35,1200,7000),T['esc']-.25,.30)
for u in np.arange(T['esc'],T['otro']+.3,.19): put('fx',beep(),u,.09,.4,rv=.2)
put('fx',sw(.7,400,1700),T['otro']+.1,.25); put('fx',rockhit(.4,240),T['fuera'],.45,rv=.3)
# down 3,2 mm: one tick per tenth
for i in range(32): put('fx',beep(1700-22*i,.035),T['tres']+.35+(T['esto']-T['tres']-.45)*(i/32),.10,-.4+.025*i,rv=.15)
put('fx',sw(T['esto']-T['tres'],2600,260,.7),T['tres'],.30); put('fx',thump(44,1.8),T['esto']-.02,.8); 
for i,m in enumerate([74,81,86]): put('fx',ting(hz(m),1.8),T['esto']+.02+.09*i,.20,-.4+.4*i,rv=1)
put('fx',hollow(110,1.4),T['como']-.05,.7,rv=.8)
# burial: grains, more and more
put('fx',sw(.4,900,300),T['flor']-.2,.25); rain(T['flor']+.05,T['mar'],420,.34,900,3800,lambda x:x**.75); put('fx',flt(ns(1.8),[400,2600],'band')*env(tt(1.8),1.8,.9,.35),T['flor']-.05,.16)
# shore: waves, then the footfalls
d=T['roca']-T['mar']+.3; t=tt(d); put('fx',flt(ns(d),[250,3200],'band')*(.45+.55*np.sin(2*np.pi*.32*t-.6)**2)*env(t,d,.25,.3),T['mar']-.12,.34,-.3,.3)
for i,u in enumerate([T['epoca']-.75,T['epoca']-.32,T['epoca']+.12,T['epoca']+.50,T['epoca']+.85,T['epoca']+1.15]): g=[1,.95,.85,.7,.55,.42][i]; put('fx',thump(34+i,1.1),u,1.15*g,[.3,-.3][i%2],rv=.25); put('fx',flt(ns(.3),[200,1800],'band')*np.exp(-tt(.3)*16),u,.55*g,[.3,-.3][i%2]); rain(u+.05,u+.6,14,.18*g)
# sand turns to rock
put('fx',scrape(T['pudre']-T['roca']-.2,240),T['roca'],.55); 
for u in np.arange(T['roca']+.1,w(87)+.1,.13): put('fx',rockhit(.18,rng.uniform(260,520)),u,.20,rng.uniform(-.7,.7))
put('fx',rockhit(.9,120),w(87)+.12,.95,rv=.5); put('fx',thump(40,1.3),w(87)+.12,.8)
# rot and nothing left
d=T['queda']-T['pudre']+.3; put('fx',flt(ns(d),[150,700],'band')*(1+.8*np.sin(2*np.pi*11*tt(d)*(1+tt(d))))*env(tt(d),d,.3,.3),T['pudre'],.28); rain(w(91),T['queda']+.6,60,.22)
put('fx',hollow(87,2.0),T['queda']+.55,1.2,rv=1.2)
# scan, turn inside out, bloom
put('fx',sw(1.1,300,3800),T['orden'],.30,-.5,.5)
for i in range(12): put('fx',beep(900+60*i,.04),T['orden']+.05+i*.085,.10,-.5+.09*i,rv=.2)
put('fx',sw(.8,180,2400)[::-1],T['vuelta']-.2,.34); put('fx',thump(52,1.0),w(104)+.02,.9); put('fx',rockhit(.5,180),w(104)+.02,.45,rv=.4)
for i,m in enumerate([74,77,81,86,89,93]): put('fx',ting(hz(m),1.6),T['volvio']+.05+.09*i,.15,-.5+.2*i,rv=.9)
# count: one chime per organ
put('fx',rockhit(.3,300),T['cuenta'],.35)
for k,n,ms in[('sep',3,[74,77,81]),('pet',3,[77,81,86]),('sta',6,[79,81,83,86,88,91]),('car',3,[86,89,93])]:
    for i in range(n): put('fx',stone(ms[i]+12,.9),T[k]+i*(.085 if n==3 else .065),.42,-.5+i/(n-1),rv=.5); 
    put('fx',thump(58,.4),T[k],.35)
put('fx',sw(.6,500,2600),T['tresen']-.15,.26)
for i in range(5): put('fx',ting(hz([74,77,81,84,88][i]),1.2),T['tresen']+.08+.10*i,.13,-.4+.2*i,rv=.7)
put('fx',sw(.7,700,1900),T['tulip']-.2,.25); put('fx',ting(1397,1.0),w(124),.14,rv=.7)
# down through a hundred million years: one stratum, one knock
a,b=T['es']-.05,w(131)+.05
for i in range(10):
    x=(i+.6)/10; u=(x/4)**(1/3) if x<.5 else 1-((1-x)*2)**(1/3)/2; put('fx',rockhit(.3,420-26*i),a+(b-a)*u,.42,(-1)**i*.35,rv=.25)
put('fx',sw(b-a,1900,220),a,.30); put('fx',thump(42,1.6),b-.05,.8)
for i,m in enumerate([74,81,86]): put('fx',ting(hz(m),1.6),b+.02+.08*i,.15,-.4+.4*i,rv=1)
# palm: breeze and leaves
d=T['que']-T['palma']+.2; t=tt(d); put('fx',flt(ns(d),[1400,6500],'band')*(.4+.6*np.sin(2*np.pi*.45*t)**2)*(1+.5*np.sin(2*np.pi*13*t))*env(t,d,.3,.35),T['palma']-.1,.17,-.5,.5); put('fx',stone(62,1.2),T['falta'],.5,rv=.6)
# three stones split
put('fx',sw(.5,400,1500),T['que']-.2,.24)
for i,k in enumerate(['qf','qi','qd']): put('fx',rockhit(.5,230-35*i),T[k]-.10,.8,[-.4,.4,-.4][i],rv=.35); put('fx',scrape(.45,700-120*i),T[k]-.08,.4); put('fx',ting(hz([86,81,74][i]),1.1),T[k]+.12,.16,rv=.8)
# back into the hole
put('fx',scrape(.6,350),T['cada']-.12,.3); put('fx',sw(1.0,2200,200),T['sig']-.5,.30); put('fx',hollow(98,1.5),T['sig']+.05,.8,rv=.9); rain(T['sig'],DUR-.2,40,.16)
d=.9; put('fx',sw(d,250,3800,.45)*(tt(d)/d)**2.2,DUR-d,.32)
n=int(1.9*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.4),5000) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); fx=np.tanh(fx/5)*5; M=mus*.36*duck[:,None]; F=fx*.27*(.45+.55*duck)[:,None]; V_=v*.70
on=e>.5; print('voz-mus dB',20*np.log10(rms(V_[on])/rms(M[on].mean(1))),'voz-fx dB',20*np.log10(rms(V_[on])/rms(F[on].mean(1))))
mix=V_[:,None]+M+F; wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32))
