# «Sesenta y cuatro latidos» — new score: plucked strings, bowed cello pad and glass over a real lub-dub, E minor -> G.
# Tempo = the picture's heart: P = DUR/64 (69.6 bpm). When the cells stop, the pulse of the band stops; the mint "repair" notes only
# play while nothing beats, and die as soon as the beat returns.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run,PIPE
from subprocess import run,PIPE
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=55.2; N=int(SR*DUR); rng=np.random.default_rng(87)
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
def glass(ms,d): t=tt(d); return sum((np.sin(2*np.pi*hz(m)*(1+.0006*np.sin(2*np.pi*3.1*t+m))*t)+.25*np.sin(4*np.pi*hz(m)*t+m)) for m in ms)/len(ms)*env(t,d,min(.8,d*.35),min(.9,d*.35))
def bass(m,d): t=tt(d); f=hz(m); return np.tanh(1.6*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t)))*env(t,d,.008,.07)*np.exp(-t*1.4)
P=DUR/64; S=P/4
T=dict(eso=w(8),inf=w(14),scar=w(25),pez=w(28),vein=w(35),meses=w(41),tu=w(47),lab=w(51),para=w(56),mira=w(64),mot=w(69),desm=w(74),tri=w(76),adn=w(84),raro=w(93),volv=w(98),mont=w(102),dej=w(108),olat=w(114),orep=w(116),rat=w(119),notr=w(128),idea=w(134),pulso=w(147),cua=w(151),s=w(157),sig=w(167))
def pluck(m,d=1.1,br=.5):
    f=hz(m); n=int(SR/f); L=int(d*SR); b=rng.uniform(-1,1,n); b=np.convolve(np.r_[b,b],np.ones(3)/3,'same')[:n]; y=np.zeros(L); k=.996
    for i in range(0,L,n):
        c=min(n,L-i); y[i:i+c]=b[:c]; b=k*(br*b+(1-br)*np.roll(b,1))
    return flt(y,4200)*env(tt(d),d,.002,.15)
def cello(ms,d):
    t=tt(d); y=0
    for m in ms:
        f=hz(m)*(1+.0035*np.sin(2*np.pi*5.1*t+m)*np.clip(t-.3,0,1)); p=np.cumsum(f)/SR; y=y+sum(signal.sawtooth(2*np.pi*p*(1+e)+m) for e in(-.0015,.0017))
    return flt(flt(y/len(ms),[70,1500],'band'),1700)*env(t,d,min(.35,d*.3),min(.5,d*.35))
def lub(): t=tt(.30); return np.sin(2*np.pi*(46*t+3.2*(1-np.exp(-t*30))))*np.exp(-t*13)+.25*flt(ns(.30),170)*np.exp(-t*22)*4
def dub(): t=tt(.22); return np.sin(2*np.pi*(62*t+2.4*(1-np.exp(-t*36))))*np.exp(-t*19)+.2*flt(ns(.22),240)*np.exp(-t*30)*4
CH=[(40,[64,67,71,74,78]),(36,[64,67,71,74,76]),(43,[62,67,71,74,79]),(38,[62,66,69,74,78])]
FIG=[0,2,3,1,4,2,3,1]
quiet=lambda t:T['para']+.12<=t<T['volv']
lvl=lambda t:0 if quiet(t) else .45 if w(137)<=t<T['pulso']-.2 else 1
for k in range(64):
    b=.04+k*P; g=lvl(b)
    if g: put('mus',lub(),b-.01,1.05*g); put('mus',dub(),b+.30,.62*g)
# strings: eighth-note figure where hearts beat
SEC=[(0,T['inf'],1.),(T['pez'],T['tu'],1.),(T['lab'],T['para'],.8),(T['volv'],T['rat'],.9),(T['rat'],T['idea'],.55),(T['pulso'],DUR,1.)]
for a,b,g in SEC:
    for s in range(int(a/(P/2)),int(b/(P/2))+1):
        t=.03+s*P/2
        if t<a-.05 or t>=b-.05: continue
        root,ch=CH[(s//8)%4]; k=s%8
        put('mus',pluck(ch[FIG[k]]+(12 if T['pez']<=t<T['tu'] else 0),1.2),t,.34*g*(1.25 if k==0 else 1),.5*np.sin(k*2.1),rv=.3)
        if k in(0,3,6): put('mus',bass(root,P*.7),t,.20*g)
for i in range(16):
    a=i*4*P; root,ch=CH[i%4]
    g=.5 if quiet(a+P) else 1
    put('mus',cello([root+12,ch[1],ch[2]],4*P+.5),a,.105*g,-.25,rv=.4)
put('mus',cello([39,46,51],T['pez']-T['inf']),T['inf'],.16,rv=.4)          # the infarct: the harmony sinks a semitone
# repair: glass and small bells, only while nothing beats
put('mus',glass([79,83,86],T['tri']-T['para']-.3),T['para']+.3,.07,rv=1)
u=T['tri']; i=0
while u<T['raro']-.1: put('mus',glass([[83,86,90,91,95,98][i%6]],.9),u,.10*(min(1,.4+.08*i)),.6*np.sin(i*1.7),rv=.9); u+=P/4 if u>T['adn'] else P/2; i+=1
u=w(141)
i=0
while u<T['pulso']-.3: put('mus',glass([[79,83,86,91,95,98][i%6]],.9),u,.11,.6*np.sin(i*1.7),rv=.9); u+=P/4; i+=1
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
beats=lambda a,b:[.04+k*P for k in range(64) if a<=.04+k*P<b]
def squish(f=150,d=.34): t=tt(d); return flt(ns(d),[f,f*4],'band')*np.sin(np.pi*np.clip(t/d,0,1))**.8*(1+.6*np.sin(2*np.pi*23*t))+.5*np.sin(2*np.pi*np.cumsum(f*.5*(1-.35*t/d))/SR)*np.sin(np.pi*t/d)
def beep(f=980,d=.10): t=tt(d); return np.sin(2*np.pi*f*t)*env(t,d,.004,.03)
def creak(d,f0,f1): t=tt(d); r=np.cumsum(f0+(f1-f0)*t/d)/SR; return flt(signal.square(2*np.pi*r,.08),[500,3200],'band')*np.sin(np.pi*t/d)
def clack(f=900): t=tt(.10); return np.sin(2*np.pi*f*t)*np.exp(-t*60)+.7*flt(ns(.10),[1500,6000],'band')*np.exp(-t*90)
# close hearts: wet muscle on each beat
put('fx',thump(44,1.4),0,.95); put('fx',sw(.7,900,3000),0,.18,-.5,.5); put('fx',ting(988,1.4),.02,.12,rv=.8)
for a,b,g in[(0,T['pez'],.30),(T['vein'],T['lab'],.30),(T['notr'],T['idea'],.22),(T['idea'],T['pulso'],.16),(T['pulso'],DUR-.2,.24)]:
    for u in beats(a,b): put('fx',squish(150 if a!=T['vein'] else 240),u,g,rng.uniform(-.2,.2),rv=.2)
put('fx',sw(.5,2600,500),T['eso']-.28,.35); put('fx',thump(52,.9),T['eso']-.08,.5)
# infarct: a vessel shuts, muscle goes dull; then scar tissue tightens
put('fx',thump(33,2.4),w(17)-.05,1.0,rv=.4); put('fx',sw(1.3,1500,160),w(17)-.05,.38,.3,.3); put('fx',ting(466,1.6),w(17),.12,rv=1)
put('fx',creak(1.0,38,12),T['scar'],.10,.2,rv=.3); put('fx',sw(.6,400,1500),T['scar']-.25,.28)
# zebrafish
liquid(T['pez']-.05,T['tu'],.42); put('fx',sw(.8,300,1600),T['pez']-.12,.36,-.8,.3)
for i in range(4): put('fx',bub(260+70*i,.12),T['pez']+.25+.17*i,.30,(-1)**i*.6,rv=.4)
put('fx',flt(ns(.22),[2500,9000],'band')*np.exp(-tt(.22)*26),w(35)+.30,.30,rv=.2); put('fx',bub(140,.3),w(35)+.36,.5,rv=.3)
a,b=T['meses'],w(45)+.35
for i in range(34): x=(i/34)**.8; put('fx',bead(700+1700*x+rng.uniform(-80,80)),a+(b-a)*x,.13+.06*x,rng.uniform(-.7,.7),rv=.3)
for i,m in enumerate([79,83,86]): put('fx',ting(hz(m)*2,1.3),w(45)+.42+.07*i,.13,-.4+.4*i,rv=.8)
put('fx',thump(46,1.1),T['tu'],.5); put('fx',ting(587,1.2),w(49),.12,rv=.8)
# lab: dish glass, monitor beeps, then the line goes flat
put('fx',ting(2093,.8),T['lab']-.05,.13,.4,rv=.6); put('fx',sw(1.2,250,1400),T['lab'],.24)
for u in beats(T['lab']+.4,T['para']+.12): put('fx',beep(),u,.16,.3,rv=.25)
d=T['mira']-T['para']-.1; put('fx',np.sin(2*np.pi*980*tt(d))*env(tt(d),d,.02,1.6)*np.exp(-tt(d)*.7),T['para']+.18,.12,.3,rv=.25); put('fx',thump(30,2.0),T['para']+.12,.8,rv=.4)
put('fx',sw(1.2,160,700),T['mira'],.22)
# sarcomeres ratchet, then come apart
for u in np.arange(T['mot']+.02,T['desm']-.25,P/8): put('fx',clack(rng.uniform(700,1000)),u,.12,rng.uniform(-.6,.6),rv=.15)
for i in range(60): x=rng.beta(1.2,2.0); put('fx',clack(rng.uniform(500,1700)),T['desm']-.2+x*1.35,.17*(1-.6*x),rng.uniform(-.9,.9),rv=.35)
put('fx',thump(40,1.4),T['desm']-.2,.6); put('fx',sw(1.1,1900,300),T['desm']-.2,.24)
# a hundred cells: land; nine more light up
for i in range(100): put('fx',bead(900+7*i,.07),T['tri']-.09+((i%10)+(i//10))*.012+rng.random()*.02,.045,-.7+.14*(i%10))
a,b=w(78)-.1,w(81)+.25
for i in range(9): put('fx',ting(hz([79,81,83,86,88,91,93,95,98][i]),.7),a+(b-a)*(1-(1-(i+.7)/9)**(1/3)),.17,-.6+.15*i,rv=.6)
# DNA fork: a zip, and small beads as the new strand is laid
put('fx',sw(.5,500,2200),T['adn']-.15,.26)
for i in range(46): put('fx',bead(1000+22*i,.09),T['adn']+.05+i*(T['raro']-T['adn']-.3)/46,.12,.6*(-1)**i,rv=.2)
put('fx',thump(48,1.0),w(92),.45); put('fx',ting(1175,1.2),w(92)+.02,.14,rv=.8)
# hush, then the monitor comes back
put('fx',sw(1.3,150,600),T['raro'],.24)
for u in beats(T['volv'],T['mont']): put('fx',beep(),u,.18,.3,rv=.25)
put('fx',thump(44,1.4),T['volv']+.02,.8)
for i in range(60): x=1-rng.beta(1.2,2.0); put('fx',clack(rng.uniform(500,1500)),T['mont']-.1+x*1.1,.16*(.35+.65*x),rng.uniform(-.8,.8),rv=.2)
put('fx',clack(420),w(106)+.1,.5,rv=.3); put('fx',thump(50,.8),w(106)+.1,.6)
a,b=w(111)-.1,w(113)+.2
for i in range(11): put('fx',bub(520-26*i,.12)[::-1],a+(b-a)*(1-(1-(i+.5)/11)**(1/3)),.24,.6-.12*i,rv=.4)
# either / or
put('fx',clack(520),T['olat'],.5,-.6,rv=.3); put('fx',thump(50,.7),T['olat'],.5); put('fx',clack(780),T['orep'],.4,.6,rv=.3); put('fx',ting(1568,1.2),w(118),.15,.6,rv=.8)
# mouse: sniffing, quick tiny heart
for u in np.arange(T['rat']+.05,T['notr']-.2,.185): put('fx',flt(ns(.07),[2600,7000],'band')*np.sin(np.pi*tt(.07)/.07),u,.10*rng.uniform(.5,1),.4)
put('fx',sw(.6,400,1500),T['rat']-.2,.22); put('fx',thump(42,1.3),T['notr'],.55); put('fx',ting(494,1.2),w(133),.12,rv=.8)
# rest: cells return over the scar
put('fx',sw(1.6,200,900),T['idea'],.20); a,b=w(141)-.1,T['pulso']-.25
for i in range(40): x=i/40; put('fx',bead(800+1500*x+rng.uniform(-90,90)),a+(b-a)*x,.11,rng.uniform(-.7,.7),rv=.35)
# take your pulse
put('fx',thump(48,1.0),T['pulso'],.6)
for u in beats(T['pulso'],T['sig']-.2): put('fx',beep(),u,.12,.3,rv=.25)
put('fx',bub(330,.18),T['cua']+.02,.35,rv=.5); put('fx',ting(1319,.8),w(154),.12,rv=.6); put('fx',ting(1175,.9),T['sig']+.35,.12,rv=.6)
d=1.0; put('fx',sw(d,250,4200,.45)*(tt(d)/d)**2.2,DUR-d,.36)
g=np.ones(N)
for a,b in[(T['volv']-.28,T['volv']-.02)]: g[int(a*SR):int(b*SR)]=.1
for k in('mus','fx'): bus[k]*=np.convolve(g,np.ones(960)/960,'same')[:,None]
n=int(1.7*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.8),5600) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); fx=np.tanh(fx/5)*5; M=mus*.36*duck[:,None]; F=fx*.27*(.45+.55*duck)[:,None]; V=v*.70
on=e>.5; print('voz-mus dB',20*np.log10(rms(V[on])/rms(M[on].mean(1))),'voz-fx dB',20*np.log10(rms(V[on])/rms(F[on].mean(1))))
mix=V[:,None]+M+F; wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32))
