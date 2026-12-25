"""Synthesised sound bed + voiceover mix: audio.py <beats.json> <voice.mp3> <out.wav>"""
import json,subprocess,sys,numpy as np
B=json.load(open(sys.argv[1]));R=44100;N=int(B['end']*R);rng=np.random.default_rng(4);PI2=2*np.pi
bed=np.zeros((N,2));fx=np.zeros((N,2))
T=lambda d:np.arange(int(d*R))/R
def band(d,lo,hi):
    n=int(d*R);f=np.fft.rfftfreq(n,1/R);X=np.fft.rfft(rng.standard_normal(n))
    X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);x=np.fft.irfft(X,n);return x/np.abs(x).max()
def add(buf,t,x,g=1,pan=0):
    i=int(t*R);x=x[:max(0,N-i)];buf[i:i+len(x),0]+=x*g*(1-max(0,pan));buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
def env(d,a,r):
    t=T(d);return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def tone(f,d,dec):t=T(d);return np.sin(PI2*f*t)*np.exp(-t*dec)
def boom(d=1.6,f0=95,f1=34):t=T(d);f=f1+(f0-f1)*np.exp(-t*9);return np.sin(PI2*np.cumsum(f)/R)*np.exp(-t*3.2)
def knock():return sum(tone(f,1.1,k)*g for f,k,g in[(143,9,1),(388,11,.6),(811,15,.4),(1370,24,.25)])+np.pad(band(.03,300,5000)*.7,(0,int(1.1*R)-int(.03*R)))
def whoosh(d,lo,hi):return band(d,lo,hi)*np.sin(np.pi*T(d)/d)**2
def bubs(t0,t1,g):
    t=t0
    while t<t1-.1:
        d=.05+rng.random()*.08;tt=T(d);f=350+rng.random()*750
        add(fx,t,np.sin(PI2*(f*tt+f*3*tt*tt))*np.sin(np.pi*tt/d)**2,g*(.4+rng.random()*.6),rng.random()*1.2-.6);t+=.04+rng.random()*.17
def pad(t0,t1,fs,g,a=.6,r=.8):
    d=t1-t0;t=T(d);x=sum(np.sin(PI2*f*t+i)+.6*np.sin(PI2*f*1.004*t)+.22*np.sin(PI2*2*f*t) for i,f in enumerate(fs));add(bed,t0,x/len(fs)*env(d,a,r),g)
# ambience
add(bed,0,band(B['out'],80,500)*env(B['out'],.05,.05),.12)
d=B['sink']+.5-B['storm'];add(bed,B['storm'],band(d,150,3500)*env(d,.12,.5),.34)
d=B['alive']-B['sink'];add(bed,B['sink'],band(d,30,170)*env(d,.4,.2),.3)
# music
pad(0,B['storm'],[73.4,110,146.8],.10,.1);pad(B['storm'],B['dark'],[65.4,98,155.6],.12)
pad(B['dark'],B['knock'],[55,82.4,130.8],.14);pad(B['knock'],B['alive'],[58.3,87.3,138.6],.13,.2,.05)
pad(B['alive'],B['crew']+.2,[146.8,220,293.7,370],.17,.02,.5);pad(B['crew'],B['later'],[110,164.8,261.6],.12,.3,.6);pad(B['later'],B['end'],[146.8,185,220,293.7],.16,.3,.5)
t=B['clock']
while t<B['clockEnd']:add(fx,t,tone(1900,.06,90)+tone(900,.06,70),.12);t+=.16
for a,b,i in((B['dark'],B['clock'],.82),(B['first'],B['grab'],.62)):
    t=a+.1
    while t<b-.2:add(fx,t,boom(.35,70,42),.42);add(fx,t+.17,boom(.3,62,40),.28);t+=i
# hits
o=B['out'];t=T(o*.95);sir=np.sign(np.sin(PI2*(620*t+0*t)+7*np.sin(PI2*2.4*t)))*.35+np.sin(PI2*620*t+7*np.sin(PI2*2.4*t));add(fx,0,sir*env(o*.95,.01,.1),.09)
add(fx,0,boom(.7,120,45),.75);add(fx,0,whoosh(o*.52,100,2200),.4);add(fx,.36*o,boom(.4,190,70),.75);add(fx,.36*o,band(.08,300,4000)*np.exp(-T(.08)*50),.4)
add(fx,.5*o,boom(1,90,30),1);add(fx,.5*o,band(1.1,200,6000)*env(1.1,.01,.9),.5);t=T(.4*o);add(fx,.6*o,np.sin(PI2*(260*t-120*t*t))*np.sin(np.pi*t/t[-1]),.16)
add(fx,B['out']-.02,boom(1.4),.7);add(fx,B['out'],whoosh(.9,200,2500),.45);bubs(B['out']+.1,B['storm'],.12)
add(fx,B['storm']+.1,whoosh(1.5,60,900),.75);add(fx,B['flip']+.35,boom(1.6,80,28),.7);add(fx,B['flip'],whoosh(1.1,100,3000),.5)
bubs(B['sink'],B['bed'],.12);t=T(1.3);add(fx,B['sink']+.2,np.sin(PI2*(95*t-14*t*t)+4*np.sin(PI2*6.3*t))*env(1.3,.3,.5),.14)
add(fx,B['bed'],boom(2),.9);add(fx,B['cut']+.1,whoosh(1,150,1200),.25);add(fx,B['dim'],tone(880,.5,9)+tone(1320,.5,9),.13)
for x in(0,.14,.31):add(fx,B['dark']+x,band(.05,900,7000),.16)
add(fx,B['cold'],boom(.8,75,36),.55);add(fx,B['help'],boom(1,75,30),.65);add(fx,B['dark']+.45,boom(1.2,60,32),.6);add(fx,B['clockEnd'],tone(660,.9,5)+tone(990,.9,6),.16)
for x in B['k']:add(fx,x,knock(),.42)
add(fx,B['divers'],whoosh(.9,200,1600),.3);bubs(B['divers'],B['hand'],.09);add(fx,B['pass']-.4,whoosh(1.5,150,900),.3)
t=T(B['grab']-B['reach']);add(fx,B['reach'],np.sin(PI2*(110*t+55*t*t))*(t/t[-1])**2*.5+band(len(t)/R+1e-6,400,3000)[:len(t)]*(t/t[-1])**2*.5,.26)
add(fx,B['grab'],boom(1.3,130,38),1);add(fx,B['grab'],band(.16,300,5000)*np.exp(-T(.16)*28),.5)
add(fx,B['alive'],boom(.9,150,50),.6)
for i,f in enumerate((587,740,880,1175)):add(fx,B['alive']+.05*i,tone(f,1.4,3.2),.11,(-.3,.3)[i%2])
for i in range(12):add(fx,B['crew']+i*.045,tone(420+i*18,.08,40),.09)
add(fx,B['one'],tone(587,1.2,4)+tone(880,1.2,4),.13);add(fx,B['later'],whoosh(1.2,200,1800),.28);bubs(B['later'],B['end']-.6,.09)
for i,f in enumerate((587,880,1175)):add(fx,B['diver']+.08*i,tone(f,1.3,3.4),.11)
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-af','loudnorm=I=-15:TP=-2','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32)[:N]
v=np.pad(v,(0,N-len(v)));w=int(.12*R);e=np.sqrt(np.convolve(v*v,np.ones(w)/w,'same'));duck=1-.5*np.clip(e/.08,0,1)
m=v[:,None]*.95+(bed*.6+fx*.5)*duck[:,None];m=np.tanh(m*1.05)*.93;f=int(.12*R);m[-f:]*=np.linspace(1,0,f)[:,None]
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.5','-ar','48000',sys.argv[3]],input=m.astype(np.float32).tobytes(),check=True)
