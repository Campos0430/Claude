# «Zumbido» — new score: muted plucked string, round festival bass, finger snaps and a mosquito that sings in tune. E dorian, 112 bpm. Sounds come from the picture's clock.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run,PIPE
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=1610/30; N=int(SR*DUR); rng=np.random.default_rng(89)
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
B=DUR/100; BAR=4*B; C=.08
T=dict(mos=w(4),raro=w(10),para=w(20),lab=w(24),fest=w(27),n465=w(32),acer=w(37),jaula=w(42),pod=w(46),pero=w(48),con=w(51),pos=w(56),pct=w(58),alc=w(65),camb=w(71),que=w(74),aun=w(77),iman=w(81),dorm=w(85),pct2=w(88),sang=w(95),ras=w(99),cre=w(101),sol=w(108),bra=w(110),mit=w(114),ojo=w(118),nos=w(119),rep=w(122),fes2=w(123),esp=w(127),pis=w(133),sen=w(136),preg=w(139),siem=w(143),nun=w(144),cada=w(146),sig=w(156))
def pluck(m,d=.5,br=.5,mute=9):
    n=int(d*SR); P=int(round(SR/hz(m))); x=flt(rng.standard_normal(P),900+5200*br); a=np.zeros(P+1); a[0]=1; a[P-1]=-.5*.995; a[P]=-.5*.995
    y=signal.lfilter([1],a,np.concatenate([x,np.zeros(max(0,n-P))])[:n]); t=tt(d)[:n]; return y/np.abs(y).max()*np.exp(-t*mute)*env(t,d,.001,.04)
def bass(m,d): t=tt(d); f=hz(m); return np.tanh(1.8*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t)))*env(t,d,.006,.06)*np.exp(-t*1.6)
def kick(d=.32): t=tt(d); return np.sin(2*np.pi*(48*t+22*(1-np.exp(-t*34))/8))*np.exp(-t*12)
def snap(d=.12): t=tt(d); return flt(ns(d),[1500,3600],'band')*np.exp(-t*52)+.5*np.sin(2*np.pi*2150*t)*np.exp(-t*90)
def shk(d=.06): t=tt(d); return flt(ns(d),[5000,11000],'band')*np.sin(np.pi*t/d)*np.exp(-t*30)
def buzz(ms,d,vib=.012,br=2600,gl=.05): # wing tone, tuned
    t=tt(d); f=np.interp(t,np.linspace(0,d,len(ms)),[hz(m) for m in ms]) if len(ms)>1 else np.full(len(t),hz(ms[0])); f=f*(1+vib*np.sin(2*np.pi*6.1*t+rng.random()*6)+.004*flt(ns(d),12)*6); p=np.cumsum(f)/SR; y=sum(np.sin(2*np.pi*k*p)*a for k,a in[(1,.6),(2,1),(3,.55),(4,.5),(5,.25),(6,.2),(7,.1)]); y*=1+.25*np.sin(2*np.pi*31*t); return flt(flt(y,br),350,'high')*env(t,d,min(.06,d/4),min(.10,d/3))
CH=[(40,[64,67,71,74]),(45,[64,69,73,76]),(38,[62,66,69,74]),(43,[62,67,71,74])]
PAT=[0,2,1,3,2,1,3,2]; MEL=[(76,79),(76,73),(78,74),(74,71)]
gap=lambda t:T['aun']-.15<=t<T['iman']-.1 or T['ojo']-.1<=t<T['nos']
for b in range(200):
    t=b*B/2; bar=int(t/BAR+1e-6); root,ch=CH[bar%4]; e=b%8; full=t<T['raro'] or T['para']<=t<T['n465'] or T['con']<=t<T['alc'] or T['mit']<=t<T['ojo'] or T['fes2']<=t<T['esp'] or t>=T['preg']; night=T['iman']-.1<=t<T['sang']-.1; ghost=T['que']-.1<=t<T['aun']-.1
    if gap(t): continue
    if not ghost: put('mus',pluck(ch[PAT[e]]+(0 if bar%2 else 0),.55,.75 if full else .4,7 if night else 11),t,.42*(1.15 if e in(0,3,6) else .8),[-.4,.35][b%2],rv=.18)
    if e in(0,3,6) and not(night and e==3): put('mus',bass(root-12 if root>42 else root,B*(1.2 if e!=6 else .8)),t,.52 if not night else .36)
    if full and e%2==0: put('mus',kick(),t,.75)
    if e in(2,6) and not night: put('mus',snap(),t,.40 if full else .25,.12,rv=.35)
    if full: put('mus',shk(),t,.10 if e%2 else .06,.4)
for bar in range(25): # the tuned buzz answers every other bar
    t=bar*BAR
    if bar%2==1 and not gap(t+B) and not gap(t+2*B) and not(T['que']-.3<t<T['iman']): a,b=MEL[(bar//2)%4]; put('mus',buzz([a,a,b],B*1.6),t+B,.055,-.5,.5,rv=.6)
def pad(ms,d): t=tt(d); return flt(sum(np.sin(2*np.pi*hz(m)*t*(1+q))+.3*np.sin(4*np.pi*hz(m)*t) for m in ms for q in(-.0015,.0015)),1300)*env(t,d,.4,.5)/len(ms)
for a,b,ms in[(T['iman']-.3,T['sang'],[52,59,64,67]),(T['que']-.1,T['iman'],[51,57,63]),(T['cada']-.2,DUR,[52,59,64,71])]: put('mus',pad(ms,b-a),a,.16,rv=.5)
# ---------------- sounds
def sw(d,a,b,sh=1.0):
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    return y/np.abs(y).max()*np.sin(np.pi*tt(d)[:n]/d)**sh
def ting(f,d=1.0): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in[(1,1,6),(2.32,.5,10),(4.25,.3,16),(6.6,.15,26)])*env(t,d,.0006,.05)
def tap(f=1700): t=tt(.035); return (np.sin(2*np.pi*f*t)*np.exp(-t*190)+.6*flt(ns(.035),[f*.8,f*3],'band')*np.exp(-t*230))
def bub(f,d=.07): t=tt(d); return np.sin(2*np.pi*(f*t+f*4*t*t))*np.exp(-t*55)*env(t,d,.002,.01)
def beep(f=1250,d=.07): t=tt(d); return (np.sin(2*np.pi*f*t)+.2*np.sin(4*np.pi*f*t))*env(t,d,.003,.03)
thump=lambda f=46,d=.9:(lambda t:np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*5)+.4*flt(ns(d),420)*np.exp(-t*16))(tt(d))
def fizz(d): x=np.zeros(int(d*SR)); k=rng.random(len(x))<.0032; x[k]=rng.random(k.sum())*rng.choice([-1,1],k.sum()); return flt(flt(x,[2500,12000],'band')*6+.10*flt(ns(d),[5000,14000],'band'),14000)*env(tt(d),d,.03,.2)
mz=lambda ms,d,t,g,p=0,p1=None,**k: put('fx',buzz(ms,d,.03,4200),t,g,p,p1,rv=.12)
# hook: glass struck + buzz by the ear + fizz
put('fx',ting(1180,1.4),0,.55,rv=.5); put('fx',thump(52,.8),0,.8); put('fx',fizz(T['mos']+.1),0,.5); mz([71,74,71,73],T['mos']-.02,0,.17,.6,-.2)
for i in range(22): put('fx',bub(rng.uniform(420,1100)),rng.uniform(0,T['para']-.2),.16,rng.uniform(-.7,.7))
put('fx',sw(.3,600,3200),T['mos']-.25,.22); mz([73,66],.38,T['mos']-.08,.15,.3,.1); put('fx',flt(tap(700),2500),T['mos']+.33,.7); put('fx',fizz(T['raro']-T['mos']),T['mos'],.7)
for u in np.arange(T['mos']+.5,T['raro']-.1,.30): put('fx',tap(1300),u,.14,.2)
put('fx',sw(.35,2600,500),T['raro']-.25,.22); put('fx',fizz(T['para']-T['raro']),T['raro'],.45)
for i in range(3): mz([72,73,71],1.0,T['raro']+.1+i*.82,.10,[-.8,.8,-.8][i],[.8,-.8,.8][i])
# festival: roar, far kick, then the lab swallows it
def crowd(d): t=tt(d); return flt(ns(d),[350,1500],'band')*(1+.35*np.sin(2*np.pi*.7*t))+.5*flt(ns(d),[1800,3400],'band')*(.6+.4*np.sin(2*np.pi*1.1*t+1))
d=T['n465']-T['para']+.1; x=crowd(d)*env(tt(d),d,.12,.25); k=np.interp(tt(d),[0,T['lab']-T['para'],d],[1,.55,.28]); put('fx',x*k,T['para']-C,.42,rv=.2)
for u in np.arange(T['para'],T['n465'],B): put('fx',flt(kick(.3),160),u,.55*(1 if u<T['lab'] else .5),rv=.3)
put('fx',sw(1.6,2400,350),T['para']+.25,.26,-.4,.3); put('fx',thump(70,.5),T['lab']+.32,.7,rv=.3); put('fx',ting(310,.6),T['lab']+.32,.22,rv=.5)
# 465: counter
for i in range(46): u=1-(1-i/46)**(1/3); put('fx',tap(1500+14*i),T['n465']+(w(36)-T['n465'])*u,.16,-.5+i/46)
put('fx',ting(1320,.8),w(36),.18,rv=.6); put('fx',sw(1.2,350,1300),T['n465']-.2,.24,-.8,.2); put('fx',thump(95,.35),T['n465']+1.25,.55)
d=T['pod']-T['n465']; mz([70,72,71,73,70],d,T['n465'],.045,-.7,.6); mz([75,73,76,74],d,T['n465'],.035,.7,-.5)
for i in range(14): put('fx',tap(rng.uniform(1500,2300)),T['acer']-.4+i*.20,.24,rng.uniform(-.6,.6))
# macro: landing on acrylic, scent, stylets that hit the wall
put('fx',tap(900),T['pod']+.30,.6); put('fx',sw(1.2,300,900,.8),T['pod'],.20)
for i in range(6): u=T['pero']+(np.pi/2+2*np.pi*i)/15
for i in range(5):
    u=T['pero']+(np.pi/2+2*np.pi*i)/15; put('fx',tap(2300),u,.42,.15,rv=.15); put('fx',ting(2700,.15),u,.05,.15)
put('fx',thump(80,.4),w(50),.6)
# two cages: one tick per landing, low = without, high = with
def cages(na,nb,t0,t1):
    m=max(na,nb)
    for n,f,p in((na,1050,-.35),(nb,1750,.35)):
        for j in range(n): put('fx',tap(f*(1+.012*j)),t0+(t1-t0)*j/(m-1),.27,p,rv=.06)
put('fx',sw(.35,500,2600),T['con']-.25,.2); cages(20,27,T['pos']-.55,w(64)-.05); mz([71,73,72,74],T['alc']-T['con'],T['con'],.05,-.4,.4); put('fx',ting(988,.9),T['pct']+.1,.26,rv=.6); put('fx',thump(56,.7),T['pct']+.1,.8)
# breath tester
d=1.0; put('fx',flt(ns(d),[500,2600],'band')*env(tt(d),d,.18,.35),T['alc']+.05,.26,rv=.05)
for i in range(16): u=i/16; put('fx',beep(700+60*i,.045),T['alc']+.3+(T['camb']-T['alc']-.2)*u,.10,.1)
put('fx',beep(1760,.28),T['camb']+.12,.13,rv=.2); put('fx',thump(60,.6),w(73),.7); mz([72,72,72],T['que']-T['alc'],T['alc'],.05,.8,-.8)
# the face: everything stops, only wings
mz([59,59.5,59],T['iman']-T['que'],T['que']-.05,.09,-.2,.2); put('fx',thump(38,1.6),T['que'],.9,rv=.4); put('fx',thump(38,1.4),T['aun'],.6,rv=.4)
for u in(T['aun']+.35,): put('fx',ting(1568,1.2),u,.08,rv=1.2)
# tent: crickets, cloth, breath
d=T['sang']-T['iman']; t=tt(d); put('fx',np.sin(2*np.pi*4300*t)*np.clip(np.sin(2*np.pi*22*t),0,1)*(np.sin(2*np.pi*1.4*t)>.1)*env(t,d,.2,.2),T['iman'],.035,.6,rv=.4); put('fx',flt(ns(d),[250,900],'band')*(.5+.5*np.sin(1.7*(t+T['iman'])))**2*env(t,d,.3,.2),T['iman'],.22)
mz([70,74,72,66],T['dorm']+.7-T['iman'],T['iman']-.05,.17,.2,-.6); put('fx',flt(ns(.5),[700,4000],'band')*np.abs(flt(ns(.5),25))*9*env(tt(.5),.5,.05,.3),T['dorm']-.1,.35)
for i in range(5): mz([73+i%3,71,70],.55,T['dorm']+.35+i*.3,.05,[-.7,.7][i%2],0)
put('fx',ting(1175,1.0),T['pct2'],.26,rv=.7); put('fx',thump(56,.7),T['pct2'],.8)
# tubes, one by one
for i in range(4): put('fx',ting([1568,1760,1976,2349][i],.8),T['sang']+.05+i*.16,.28,-.5+.33*i,rv=.3)
mz([74,73,72,74],T['cre']-T['sang'],T['sang'],.07,-.9,.9); put('fx',thump(64,.4),T['ras'],.7); put('fx',beep(196,.22),T['ras'],.18)
# cream: squeeze, spread, wings leave
d=1.25; t=tt(d); put('fx',flt(ns(d),[300,2200],'band')*(.5+.5*np.sin(2*np.pi*(7*t+6*t*t)))*env(t,d,.05,.35),T['sol']-.75,.42,-.3,.3)
for i in range(16): mz([70+i%5,77+i%4],.4,T['sol']-.75+.09*i,.045,rng.uniform(-.3,.3),[-1,1][i%2])
d=1.1; t=tt(d); put('fx',flt(ns(d),[2200,9000],'band')*env(t,d,.12,.4),T['bra'],.13); 
for i in range(9): put('fx',bub(rng.uniform(700,1500)),T['bra']+.1+i*.11,.16,rng.uniform(-.7,.7))
put('fx',sw(.35,500,2600),T['mit']-.25,.18); cages(20,10,T['mit']-.75,w(117)+.05); put('fx',ting(784,.9),w(115),.26,rv=.6); put('fx',thump(56,.7),w(115),.7)
# warning, bottles
put('fx',thump(44,1.2),T['ojo'],1.1,rv=.4); put('fx',beep(880,.10),T['ojo'],.16); put('fx',beep(880,.10),T['ojo']+.16,.16)
put('fx',flt(ns(.42),[3000,12000],'band')*env(tt(.42),.42,.015,.12),T['rep']-.12,.34,.4); mz([72,78],.5,T['rep']+.1,.09,.2,-.9)
# festival again, then the specimen
d=T['esp']-T['fes2']+.05; put('fx',crowd(d)*env(tt(d),d,.05,.12),T['fes2']-C,.45,rv=.2); put('fx',sw(.4,2400,300),T['esp']-.25,.24)
mz([66,67,66],T['pis']-T['esp'],T['esp'],.045); put('fx',ting(1318,.9),T['pis'],.18,rv=.6); put('fx',thump(70,.5),T['sen'],.75); put('fx',thump(58,.5),w(138),.75)
# always / never
for i in range(26): put('fx',tap(rng.uniform(1200,2300)),max(T['preg']-C,T['preg']-.6+i*.055),.20,rng.uniform(-.7,.7))
put('fx',flt(ns(.18),[700,5200],'band')*np.exp(-tt(.18)*42)+.7*np.sin(2*np.pi*190*tt(.18))*np.exp(-tt(.18)*36),T['siem'],.9,-.2,rv=.35); put('fx',ting(1760,.8),T['nun'],.16,.3,rv=.6)
# back to the glass
put('fx',fizz(DUR-T['cada']),T['cada']-C,.45); mz([72,74,71,73,71],DUR-T['cada']-.02,T['cada'],.11,-.5,.6); put('fx',ting(1180,1.0),T['sig']+.62,.22,rv=.5)
for i in range(14): put('fx',bub(rng.uniform(420,1100)),rng.uniform(T['cada'],DUR-.2),.14,rng.uniform(-.7,.7))
d=.7; put('fx',sw(d,250,3400,.45)*(tt(d)/d)**2.2,DUR-d,.28)
n=int(1.6*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*4),5500) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); fx=np.tanh(fx/4)*4; M=mus*.36*duck[:,None]; F=fx*.27*(.45+.55*duck)[:,None]; V_=v*.70
on=e>.5; print('voz-mus dB',20*np.log10(rms(V_[on])/rms(M[on].mean(1))),'voz-fx dB',20*np.log10(rms(V_[on])/rms(F[on].mean(1))))
mix=V_[:,None]+M+F; wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32))
