import sys,json,subprocess as sp
from pathlib import Path
import numpy as np
root=Path(sys.argv[1])
ff=sys.argv[2]
R=48000
T=float(sys.argv[3])
raw=[(s,np.fromfile(root/f'{i}.raw',dtype='<f4')) for i,s in enumerate(json.loads((root/'starts.json').read_text()))]
t=np.arange(round(T*R))/R;voice=np.zeros(len(t));duck=np.ones(len(t))
for a,y in raw:
 y=np.frombuffer(sp.check_output([ff,'-loglevel','error','-ar',str(R),'-ac','1','-f','f32le','-i','-','-af','atempo=1.09289617486,highpass=f=78','-f','f32le','-'],input=y.tobytes()),'<f4')
 if not y.any():continue
 start=round(a*.915*R);stop=start+len(y);v=np.tanh(.117*y/np.mean(y*y)**.5)
 v[:400]*=np.linspace(0,1,400);v[-720:]*=np.linspace(1,0,720)
 voice[start:stop]+=v;duck=np.minimum(duck,.43+.57*np.clip(np.maximum(start/R-t,t-stop/R)/.7,0,1))
M=np.zeros((len(t),2));rng=np.random.default_rng(128)
bars=max(2,round((T-1.6)/2.28))
beat=(T-1.6)/(4*bars)
def event(s,key,vol,kind,beats=1,pan=.5):
 start=int((s*beat+.055)*R);d=beats*beat
 a=M[start:start+int(d*R)];x=np.arange(len(a))/R
 w=2*np.pi*440*2**((key-69)/12)*x
 if kind=='keys':
  y=np.sin(w+.67*np.exp(-6*x)*np.sin(2*w))+.24*np.sin(2*w)+.085*np.sin(4*w)*np.exp(-7*x)
  y*=np.exp(-2.8*x)*(1-np.exp(-150*x))
 elif kind=='bass':
  y=np.tanh(1.14*np.sin(w)+.29*np.sin(w*2)+.18*np.sin(w*3)*np.exp(-12*x))*np.exp(-2*x)*(1-np.exp(-165*x))
 elif kind=='kick':
  y=np.sin(2*np.pi*(56*x+1.16*(1-np.exp(-39*x))))*np.exp(-15*x)
 elif kind=='rim':
  y=(np.sin(2*np.pi*337*x)+.38*np.sin(2*np.pi*646*x))*np.exp(-65*x)+rng.normal(size=len(x))*.24*np.exp(-39*x)
 elif kind=='hat':
  y=np.diff(rng.normal(size=len(x)+1))*np.exp(-66*x)
 elif kind=='bell':
  y=(np.sin(w)+.3*np.sin(2*w)*np.exp(-6*x)+.11*np.sin(3*w))*np.exp(-4.3*x)*(1-np.exp(-230*x))
 y*=np.clip((d-x)/min(.11,d/4),0,1)*np.clip(x/.002,0,1)
 a+=vol*y[:,None]*np.sqrt([1-pan,pan])
# Two related arrangements with different keys and turnarounds
transpose=2
chords=[(41,[57,60,64,67]),(43,[55,59,62,69]),(40,[55,59,62,64]),(45,[55,60,64,67])]

for j in range(bars):
 b=4*j;low,notes=chords[j%4];low+=transpose
 if j==bars-1:break
 for at,d,v in [(0,1.28,.19),(1.54,.48,.115),(2.54,.88,.155)]:
  if j%3==2 and at==1.54:continue
  for i,n in enumerate(notes):event(b+at+.014*i,n+transpose,v,'keys',d,.29+.13*i)
 for at,d,m in [(0,1.25,0),(1.54,.47,7),(2.5,1.15,0)]:
  if j==0 and at>0:continue
  event(b+at,low+m,.37,'bass',d)
 if j>0 and j!=bars-2:
  for at in ([0,1.55,2.52] if j%2 else [0,2.05]):event(b+at,0,.51,'kick',.52)
  for at in [1.03,3.03]:event(b+at,0,.128,'rim',.34)
  for at in [.53,1.53,2.53,3.53]:event(b+at,0,.026,'hat',.25,.62)
 if j in [0,4,8,12] and j<bars-2:
  for at,n in zip([.03,.78,1.55,3.06],([72,76,79,76] if j%8==0 else [79,76,74,72])):
   event(b+at,n+transpose,.105,'bell',1.25,.42)
b=4*(bars-1)
for at,n in [(0,67),(.54,72),(1.52,76)]:event(b+at,n+transpose,.105,'bell',1.6)
for i,n in enumerate([52,55,60,64,74]):event(b+1.52+i*.025,n+transpose,.18,'keys',4,.3+i*.09)
event(b+1.52,36+transpose,.34,'bass',3.3)
for delay,v in [(.043,.08),(.092,.048),(.175,.04)]:
 d=int(delay*R);M[d:]+=M[:-d,::-1]*v
M*=((.049/np.mean(M*M)**.5)*duck*np.clip((T-t)/1.8,0,1)*np.clip(t/.16,0,1))[:,None]
voice=np.repeat(voice[:,None],2,axis=1)
track=voice+M
track*=min(1,.82/np.max(abs(track)))
track.astype('<f4').tofile(root/'mix.raw')
