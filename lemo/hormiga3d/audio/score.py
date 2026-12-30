# «Mandíbula»: jungle macro-thriller. Low log marimba, detuned thumb piano, reedy drone that breathes, insect shakers, sub. E phrygian. New for this Short.
import json, numpy as np
from scipy import signal
from scipy.io import wavfile
from subprocess import run,PIPE
W=json.load(open('../words.json')); w=lambda i:W[i]['s']; SR=48000; DUR=56.8; N=int(SR*DUR); rng=np.random.default_rng(89)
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
T=dict(sigue=w(6),hongo=w(9),last=w(14),esp=w(22),pega=w(26),atr=w(29),crece=w(32),dias=w(35),aban=w(39),trepa=w(42),muerde=w(46),snap=w(47)+.05,raro=w(50),cer=w(55),no=w(57),inv=w(62),mand=w(65),contr=w(71),romp=w(76),muere=w(79),mord=w(82),nuca=w(86)-.45,brota=w(90),suelta=w(94),born=w(96),vig=w(103),diez=w(106),fin=w(108),seis=w(110)+.2,calc=w(117),mitad=w(121),ano=w(123),lejos=w(127),hoja=w(132),mords=w(137),cuar=w(141),preg=w(147),serie=w(152),verdad=w(157),cada=w(161),sig=w(171))
B=DUR/24; Q=B/4; E=Q/2
def log(m,d=.9): # hollow log marimba
    t=tt(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*7)+.45*np.sin(2*np.pi*f*3.93*t)*np.exp(-t*22)+.35*flt(ns(d),[f*2,f*7],'band')*np.exp(-t*70))*env(t,d,.001,.1)
def thumb(m,d=1.5): # detuned thumb piano with a buzz
    t=tt(d); f=hz(m); x=sum(a*np.sin(2*np.pi*f*r*t) for r,a in((1,1),(1.006,.6),(2.01,.18),(5.42,.12*np.exp(-t*18)))); return (x+.10*np.tanh(6*x)*np.exp(-t*9))*np.exp(-t*4)*env(t,d,.0015,.1)
def drone(ms,d): # breathing reeds
    t=tt(d); y=0
    for m in ms:
        for k in(-.05,.06): f=hz(m+k); y=y+signal.sawtooth(2*np.pi*f*t+m)*.5
    lfo=.5+.5*np.sin(2*np.pi*t/ (B)-np.pi/2); a,b=flt(y,260),flt(y,900); return (a*(1-lfo*.6)+b*lfo*.45)/len(ms)*env(t,d,min(.7,d*.3),min(.7,d*.3))
def sub(m,d): t=tt(d); f=hz(m); return np.tanh(1.7*np.sin(2*np.pi*f*t)+.3*np.sin(4*np.pi*f*t))*env(t,d,.008,.12)*np.exp(-t*1.5)
def insect(d=.09,f=6800): t=tt(d); return flt(ns(d),[f*.8,f*1.25],'band')*(.5+.5*np.sign(np.sin(2*np.pi*62*t)))*np.sin(np.pi*t/d)
CH=[(28,[64,67,71,74]),(29,[65,69,72,76]),(26,[62,65,69,74]),(28,[64,68,71,74])]
PT=[0,3,6,8,11,14]; MEL=[0,2,1,3,2,1]
def sec(t):
    if t<T['hongo']-.1: return 'hook'
    if T['raro']-.1<=t<T['romp']+.5: return 'xray'
    if T['romp']+.5<=t<T['nuca']: return 'dead'
    if T['lejos']-.1<=t<T['preg']-.1: return 'old'
    if T['preg']-.1<=t<T['cada']-.1: return 'ask'
    return 'full'
for b in range(24):
    t0=b*B; root,ch=CH[b%4]; s=sec(t0+.3); g=dict(hook=.8,xray=.8,dead=.55,old=.65,ask=.7,full=1)[s]
    put('mus',drone([root+12,ch[0]-12,ch[2]-12],B+.6),t0-.1,.17*g,-.15,.15,rv=.35)
    for k in range(16):
        u=t0+k*E/2; s=sec(u)
        if s=='dead': 
            if k in(0,8): put('mus',sub(root+12,.7),u,.30); 
            continue
        if k in PT and s in('full','hook'): put('mus',log(ch[MEL[PT.index(k)]]-12),u,.34*(1.15 if k==0 else .85),[-.4,.35,-.15,.4,-.3,.2][PT.index(k)],rv=.25)
        if s=='xray' and k%2==0: put('mus',log(ch[(k//2)%4]-24+(12 if k%8==6 else 0),.5),u,.30,[-.3,.3][k//2%2],rv=.15); 
        if s in('full','xray') and k%4==2: put('mus',insect(),u,.16,.5); 
        if s in('full','hook') and k%2==1: put('mus',insect(.05,8200),u,.07,-.5)
        if k in(0,6,10) and s!='old': put('mus',sub(root+12,Q*1.3),u,.42 if k==0 else .28)
        if s in('old','ask','full') and k in(2,7,12) and b%2: put('mus',thumb(ch[(k+b)%4]+12),u,.13,[-.5,.5,.1][k%3],rv=.7)
        if s=='old' and k in(0,8): put('mus',thumb(ch[k//8]),u,.20,rv=.8)
# ---------------- effects: chitin, sap, mould
def sw(d,a,b,sh=1.0):
    n=int(d*SR); y=np.zeros(n); M=32; z=ns(d+.05)
    for i in range(M): p,q=i*n//M,(i+1)*n//M; f=a*(b/a)**((i+.5)/M); y[p:q]=flt(z[max(0,p-1200):q],[f*.65,min(f*1.5,20000)],'band')[-(q-p):]
    return y/np.abs(y).max()*np.sin(np.pi*tt(d)[:n]/d)**sh
thump=lambda f=42,d=1.2:(lambda t:np.sin(2*np.pi*f*t*(1-.2*t/d))*np.exp(-t*4)+.5*flt(ns(d),420)*np.exp(-t*13))(tt(d))
def chit(f=2300,d=.06): t=tt(d); return (np.sin(2*np.pi*f*t)*np.exp(-t*170)+.7*np.sin(2*np.pi*f*1.73*t)*np.exp(-t*240)+.6*flt(ns(d),[f*.7,min(f*2.6,20000)],'band')*np.exp(-t*200))*env(t,d,.0003,.01)
def crunch(d=.32): # a bite
    y=np.zeros(int(d*SR)); 
    for i in range(16): u=(i/16)**1.4*d*.8; k=int(u*SR); c=chit(rng.uniform(700,3200),.05)*rng.uniform(.4,1); m=min(len(c),len(y)-k); y[k:k+m]+=c[:m]
    t=tt(d); return y+.9*flt(ns(d),[180,1300],'band')*np.exp(-t*26)
def squelch(d=.35,f0=260,f1=900): t=tt(d); f=f0*(f1/f0)**(t/d); am=(.5+.5*np.sin(2*np.pi*(18+30*t/d)*t))**2; return (np.sin(2*np.pi*np.cumsum(f)/SR)*.7+flt(ns(d),[300,2200],'band')*.6)*am*np.sin(np.pi*t/d)**.6
def creak(d,f=170): t=tt(d); p=np.cumsum(f*(1+.5*t/d+.10*np.sin(2*np.pi*3*t)))/SR; g=(np.mod(p,1)<.08).astype(float); return flt(flt(g-g.mean(),[500,3800],'band'),4200)*2.4*np.sin(np.pi*t/d)**.5
def snapf(): d=.16; t=tt(d); return flt(ns(d),[900,7000],'band')*np.exp(-t*90)+np.sin(2*np.pi*rng.uniform(300,700)*(1-t)*t)*np.exp(-t*50)
def bell(f,d=1.4): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,3.5),(2.76,.35,8),(5.4,.15,16)))*env(t,d,.001,.05)
puff=lambda d=.9:(lambda t:flt(ns(d),[500,5200],'band')*np.exp(-t*4.5)*np.clip(t/.03,0,1))(tt(d))
def rain(a,b,n,g,lo=1800,hi=6000,shape=lambda x:x):
    for i in range(n): put('fx',chit(rng.uniform(lo,hi),.03),a+(b-a)*shape(rng.random()),g*rng.uniform(.3,1),rng.uniform(-.8,.8),rv=.1)
def steps(a,b,g): 
    u=a
    while u<b: put('fx',chit(rng.uniform(2600,5200),.025),u,g*rng.uniform(.5,1),rng.uniform(-.35,.35)); u+=rng.uniform(.035,.075)
# hook
put('fx',crunch(.45),0,1.1,rv=.35); put('fx',thump(44,1.4),0,1.0); put('fx',creak(1.6,95),.35,.30,-.3,.2,rv=.4)
put('fx',sw(.6,400,2600),T['sigue']+.05,.30,.5,-.2); put('fx',crunch(.4),T['sigue']+.62,.95,-.1,rv=.3); put('fx',thump(50,.8),T['sigue']+.62,.7)
put('fx',sw(.5,300,1500),T['hongo']-.25,.26); put('fx',creak(1.3,150),T['hongo']+.05,.26,.3,-.1); put('fx',bell(330,2.0),w(12),.14,rv=1.1); put('fx',bell(349,2.0),w(12)+.02,.12,rv=1.1); put('fx',sw(.7,1500,350),T['last']-.2,.26,-.5,.4)
# spore: falls, sticks, drills, branches
d=T['pega']-T['esp']+.1; t=tt(d); put('fx',np.sin(2*np.pi*np.cumsum(1500*(420/1500)**(t/d))/SR)*env(t,d,.05,.03),T['esp']-.1,.10,.4,0,rv=.3)
put('fx',squelch(.45,200,620),T['pega']-.02,1.0,rv=.2); put('fx',thump(58,.5),T['pega'],.6)
put('fx',creak(T['crece']-T['atr']+.15,120),T['atr']-.15,.55); put('fx',sw(.9,2200,260),T['atr']-.1,.26)
for i in range(16): u=T['crece']+(T['dias']-T['crece'])*(i/16)**.85; put('fx',squelch(.16,240+30*i,700+50*i),u,.34,rng.uniform(-.7,.7),rv=.15)
# walking out, climbing, biting
put('fx',sw(.4,500,1800),T['dias']-.2,.24); steps(T['dias']+.05,T['trepa']-.05,.30); put('fx',sw(.4,700,2600),T['trepa']-.18,.24); steps(T['trepa'],T['muerde']-.05,.42)
put('fx',sw(.35,900,2400),T['muerde']-.15,.2); put('fx',creak(T['snap']-T['muerde'],210),T['muerde']-.05,.30); put('fx',crunch(.42),T['snap']-.02,1.35,rv=.4); put('fx',thump(46,1.1),T['snap']-.01,1.1)
# x-ray
put('fx',sw(.9,250,2400),T['raro']+.2,.28,-.5,.5); d=T['muere']-T['raro']-.4; t=tt(d); put('fx',(np.sin(2*np.pi*82*t)+.5*np.sin(2*np.pi*123.5*t+np.sin(2*np.pi*.7*t)))*env(t,d,.6,.3),T['raro']+.4,.13)
for i in range(12): put('fx',squelch(.12,300,900),T['cer']-.3+i*.12,.17,rng.uniform(-.6,.6))
for i,f in enumerate((1047,1319,1568)): put('fx',bell(f,1.6),T['no']+.05+.05*i,.12,-.4+.4*i,rv=.8)
for i in range(9): put('fx',squelch(.18,180,520),T['inv']+i*.13,.32,rng.uniform(-.7,.7),rv=.1)
put('fx',creak(T['romp']-T['contr']+.1,75),T['contr']-.1,.80,rv=.15); put('fx',sw(T['romp']-T['contr'],180,900,.5)*np.linspace(.2,1,int((T['romp']-T['contr'])*SR)),T['contr'],.30)
put('fx',thump(40,1.2),T['romp']-.03,1.1)
for i in range(26): put('fx',snapf(),T['romp']-.04+.8*(i/26)**1.3,.62*(1-.5*i/26),rng.uniform(-.7,.7),rv=.2)
# death, and the bite that stays
for i,u in enumerate((0,.42,.98)): put('fx',thump(48-3*i,.35),T['muere']+u,.75*(1-.25*i)); put('fx',thump(44-3*i,.3),T['muere']+u+.13,.45*(1-.25*i))
rain(T['muere'],T['muere']+.7,16,.22); put('fx',sw(.4,900,300),T['mord']-.15,.2); put('fx',crunch(.4),w(84)-.02,1.1,rv=.5); put('fx',thump(42,1.2),w(84)-.02,.9)
# the stalk
d=T['suelta']-T['nuca']; put('fx',creak(d,130)*np.linspace(.4,1,int(d*SR)),T['nuca']+.05,.55,-.2,.4,rv=.2)
for i in range(int(d/.483)): put('fx',chit(900,.05),T['nuca']+.24+i*.483,.35,.2,rv=.3)
put('fx',puff(1.3),T['suelta']-.05,.65,.2,.6,rv=.4); rain(T['suelta'],T['born'],40,.13,4500,9000)
# Borneo: ten months, ten clicks, crickets at night
put('fx',sw(.6,300,1400),T['born']-.25,.26); d=T['fin']-T['born']; t=tt(d); put('fx',flt(ns(d),[4300,5600],'band')*(np.sin(2*np.pi*23*t)>.2)*(.45+.55*np.sin(2*np.pi*.9*t))*env(t,d,.3,.3),T['born'],.13,-.5,.5)
a,b=T['vig']-.1,T['diez']+.75
for i in range(10): u=a+(b-a)*i/9.999; put('fx',chit(1250+70*i,.06),u,.62,-.4+.09*i,rv=.25); put('fx',thump(72,.18),u,.32)
# four fall; then one more
for k,f in enumerate((0,.14,.28,.42)): put('fx',chit(1700,.05),T['fin']+.35+f,.7,[-.1,.5,-.5,.3][k]); put('fx',sw(.38,1700,420),T['fin']+.36+f,.17); put('fx',thump(80,.2),T['fin']+.90+f,.35)
for i,m in enumerate((64,68,71,76)): put('fx',bell(hz(m+12),1.4),T['seis']+.12+.06*i,.10,-.4+.25*i,rv=.8)
d=T['ano']+.2-T['calc']-.1
for i in range(26): u=T['calc']+.1+d*(.5+.5*np.sin(np.pi*((i/25)-.5))); put('fx',chit(2100+20*i,.03),u,.22,.3)
put('fx',chit(1700,.05),T['mitad']+.05,.8); put('fx',sw(.4,1700,420),T['mitad']+.06,.2); put('fx',thump(80,.2),T['mitad']+.6,.4)
# stone leaf
def stone(d=.7,f=190): t=tt(d); return sum(a*np.sin(2*np.pi*f*r*t+r)*np.exp(-t*k) for r,a,k in((1,1,16),(1.63,.7,22),(2.41,.5,30)))+flt(ns(d),[300,4000],'band')*np.exp(-t*46)
put('fx',stone(.9,120),T['lejos']-.06,.9,rv=.5); put('fx',thump(38,1.5),T['lejos']-.06,.8); d=1.3; t=tt(d); put('fx',flt(ns(d),[400,2300],'band')*flt(np.abs(ns(d)),30)*2*np.sin(np.pi*t/d),T['hoja']-.1,.45,-.4,.4)
for i in range(6): put('fx',stone(.25,320+40*i),T['mords']-.05+.09*i,.36,rng.uniform(-.6,.6),rv=.3)
put('fx',bell(440,2.2),T['mords']+.3,.13,rv=1.1); put('fx',sw(1.4,300,1600),T['cuar']-.1,.20,-.4,.4); put('fx',thump(40,1.5),T['cuar'],.7,rv=.4)
# telly: switch, hum, static
put('fx',chit(1100,.05),T['preg']-.08,.9); d=T['verdad']-T['preg']; t=tt(d); put('fx',(.35*signal.square(2*np.pi*50*t)*.4+.7*flt(ns(d),[2200,7000],'band')*(.6+.4*np.sin(2*np.pi*3.1*t))+.05*np.sin(2*np.pi*11000*t))*env(t,d,.02,.02),T['preg']-.06,.12,-.2)
put('fx',chit(900,.05),T['verdad']-.09,.9); put('fx',crunch(.42),T['verdad']+.0,1.15,rv=.4); put('fx',thump(44,1.1),T['verdad'],.9)
# home: back to frame 0
put('fx',sw(.7,500,1700),T['cada']-.25,.24,-.4,.4); put('fx',creak(1.4,140),T['cada']+.5,.16); put('fx',sw(.8,400,2000),T['sig']-.3,.22,.4,-.4); d=1.0; put('fx',sw(d,220,3600,.45)*(tt(d)/d)**2.2,DUR-d,.38)
n=int(1.7*SR); ir=np.stack([flt(rng.standard_normal(n)*np.exp(-np.arange(n)/SR*3.8),4500) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0)); rev=np.stack([signal.fftconvolve(bus['rev'][:,c],ir[:,c])[:N] for c in(0,1)],1)
v=np.frombuffer(run('ffmpeg -v error -i ../voz.mp3 -af highpass=f=75,acompressor=threshold=-19dB:ratio=3:attack=5:release=110 -ar 48000 -ac 1 -f f32le -'.split(),stdout=PIPE).stdout,np.float32).astype(float); v=np.pad(v,(0,max(0,N-len(v))))[:N]
rms=lambda x:np.sqrt((x**2).mean()); v/=rms(v[np.abs(v)>.01]); e=np.sqrt(np.maximum(flt(v**2,6),0)); duck=1/(1+1.5*np.clip(e,0,1.4))
mus=bus['mus']+.35*rev; mus/=rms(mus); fx=bus['fx']/rms(bus['fx']); fx=np.tanh(fx/5)*5; M=mus*.36*duck[:,None]; F=fx*.25*(.45+.55*duck)[:,None]; V_=v*.70
on=e>.5; print('voz-mus dB',20*np.log10(rms(V_[on])/rms(M[on].mean(1))),'voz-fx dB',20*np.log10(rms(V_[on])/rms(F[on].mean(1)))); 
for i in range(0,57,4): s=slice(i*SR,(i+4)*SR); print(i,'mus %.2f fx %.2f'%(rms(M[s]),rms(F[s])),end=' | ')
mix=V_[:,None]+M+F; wavfile.write('pre.wav',SR,(mix/np.abs(mix).max()*.9).astype(np.float32))
