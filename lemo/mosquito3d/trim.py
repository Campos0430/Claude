import json,numpy as np,subprocess as sp
from scipy.io import wavfile
SR=48000
x=np.frombuffer(sp.run('ffmpeg -v error -i voz_orig.mp3 -ar 48000 -ac 1 -f f32le -'.split(),stdout=sp.PIPE).stdout,np.float32).copy()
W=json.load(open('words.json')); h=480
e=np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)]); thr=np.percentile(e[e>0],95)*.03
q=e<thr; cuts=[]; i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]: j+=1
        d=(j-i)*.01
        keep=.27
        if d>keep+.05 and j<len(q) and i>0: cuts.append((i*.01+keep*.45,j*.01-keep*.55))
        i=j
    else: i+=1
print(len(cuts),sum(b-a for a,b in cuts)); print([(round(a,2),round(b,2)) for a,b in cuts])
out=[];p=0;F=int(.006*SR)
for a,b in cuts:
    s=x[int(p*SR):int(a*SR)].copy(); s[-F:]*=np.linspace(1,0,F); 
    if p: s[:F]*=np.linspace(0,1,F)
    out.append(s);p=b
s=x[int(p*SR):].copy(); s[:F]*=np.linspace(0,1,F); out.append(s)
y=np.concatenate(out); 
m=lambda t:t-sum(max(0,min(t,b)-a) for a,b in cuts)
for w in W: w['s']=round(m(w['s']),3); w['e']=round(max(m(w['e']),w['s']+.05),3)
end=np.nonzero(np.abs(y)>.01)[0][-1]/SR; print('end',end,W[-1]); y=y[:int((end+.15)*SR)]
wavfile.write('voz.wav',SR,y); sp.run('ffmpeg -v error -y -i voz.wav -b:a 256k voz.mp3'.split()); json.dump(W,open('words.json','w'),ensure_ascii=False)
