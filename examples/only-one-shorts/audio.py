"""Synthesised score, effects and voiceover mix: audio.py <story.snd.json> <voice.mp3> <out.wav>
Events are [time, name, gain, ...args]; "beds" are [t0, t1, kind, gain]; "chords" are [t0, t1, mood, gain]."""
import json,subprocess,sys,numpy as np
S=json.load(open(sys.argv[1]));R=44100;N=int(S['end']*R);rng=np.random.default_rng(4);PI2=2*np.pi
bed=np.zeros((N,2));fx=np.zeros((N,2))
T=lambda d:np.arange(int(d*R))/R
def band(d,lo,hi):
    n=int(d*R);f=np.fft.rfftfreq(n,1/R);X=np.fft.rfft(rng.standard_normal(n))
    X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);x=np.fft.irfft(X,n);return x/np.abs(x).max()
def add(buf,t,x,g=1,pan=0):
    i=int(t*R)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];buf[i:i+len(x),0]+=x*g*(1-max(0,pan));buf[i:i+len(x),1]+=x*g*(1+min(0,pan))
def env(d,a,r):
    t=T(d);return np.clip(t/a,0,1)*np.clip((d-t)/r,0,1)
def tone(f,d,dec):t=T(d);return np.sin(PI2*f*t)*np.exp(-t*dec)
def boom(d=1.6,f0=95,f1=34):t=T(d);f=f1+(f0-f1)*np.exp(-t*9);return np.sin(PI2*np.cumsum(f)/R)*np.exp(-t*3.2)
def whoosh(d=1.,lo=120,hi=2400):return band(d,lo,hi)*np.sin(np.pi*T(d)/d)**2
def thunder(d=2.6):
    t=T(d);x=band(d,40,420)*np.exp(-t*1.7)*(.7+.3*np.sin(PI2*5*t));c=band(.25,900,7000)*np.exp(-T(.25)*16)*.7;x[:len(c)]+=c;return x
def crack(d=.9):
    x=np.zeros(int(d*R))
    for i in range(9):
        p=int(rng.random()**1.6*d*.6*R);k=band(.09,250,4200)*np.exp(-T(.09)*45);x[p:p+len(k)]+=k[:len(x)-p]*(1-i*.07)
    return x+np.pad(boom(.6,150,50)*.8,(0,int(d*R)-int(.6*R)))
def splash(d=1.3):t=T(d);return band(d,350,7000)*np.exp(-t*3.4)*np.clip(t/.02,0,1)+band(d,90,500)*np.exp(-t*5)*.6
def fall(d=1.,a=900,b=240):t=T(d);return np.sin(PI2*(a*t+(b-a)*t*t/(2*d)))*np.sin(np.pi*t/d)**.6
def rise(d=1.,a=70,b=320):t=T(d);return (np.sin(PI2*(a*t+(b-a)*t*t/(2*d)))*.5+band(d,300,3500)*.5)*(t/d)**2
def thud(d=.5):return boom(d,170,48)+np.pad(band(.07,200,3000)*np.exp(-T(.07)*50)*.6,(0,int(d*R)-int(.07*R)))
def chime(d=1.8):return sum(np.pad(tone(f,1.3,3.2),(int(i*.05*R),int(d*R)))[:int(d*R)] for i,f in enumerate((587,740,880,1175)))*.4
def ping(f=880,d=.9):return tone(f,d,6)+.6*tone(f*1.5,d,7)
def tick():return tone(1900,.06,90)+tone(900,.06,70)
def pop(f=520):t=T(.09);return np.sin(PI2*(f*t+f*2*t*t))*np.exp(-t*38)
def explode(d=3.4):t=T(d);return boom(d,120,26)*1.1+band(d,40,900)*np.exp(-t*1.5)+band(d,600,6000)*np.exp(-t*5)*.6
def spring():t=T(.7);return np.sin(PI2*(180*t+26*np.sin(PI2*11*t)/11))*np.exp(-t*5)
def clang(d=.9):return sum(tone(f,d,k)*g for f,k,g in[(523,7,1),(1310,10,.6),(2117,14,.4),(3390,20,.25)])*.6
def creak(d=1.2):t=T(d);return np.sin(PI2*(95*t-14*t*t)+4*np.sin(PI2*6.3*t))*env(d,.3,.5)
def bell(d=3.):return sum(tone(f,d,k)*g for f,k,g in[(294,1.3,1),(588,1.8,.6),(700,2.2,.4),(882,3,.3),(1180,4,.2)])*.5
def rip(d=.5):t=T(d);return band(d,500,6000)*(.5+.5*np.sign(np.sin(PI2*38*t)))*env(d,.02,.3)
def ice(d=.8):
    x=np.zeros(int(d*R))
    for i in range(14):
        p=int(rng.random()**2*d*.7*R);k=band(.05,1800,9000)*np.exp(-T(.05)*70)+tone(2200+rng.random()*3200,.05,60)*.35;x[p:p+len(k)]+=k[:len(x)-p]*(1-i*.05)
    return x+np.pad(boom(.3,190,70)*.5,(0,int(d*R)-int(.3*R)))
FX=dict(ice=ice,boom=boom,whoosh=whoosh,thunder=thunder,crack=crack,splash=splash,fall=fall,rise=rise,thud=thud,chime=chime,ping=ping,tick=tick,pop=pop,explode=explode,spring=spring,clang=clang,creak=creak,bell=bell,rip=rip)
def b_storm(d):t=T(d);return (band(d,90,900)*(.7+.3*np.sin(PI2*.31*t+1))+band(d,1500,6500)*.35)*env(d,.08,.25)
def b_sea(d):t=T(d);return band(d,120,1300)*(.55+.45*np.sin(PI2*.24*t))*env(d,.2,.3)
def b_fire(d):
    x=band(d,60,500)*.6
    for _ in range(int(d*16)):
        p=int(rng.random()*(d-.05)*R);k=band(.02,1200,8000)*rng.random();x[p:p+len(k)]+=k
    return x*env(d,.05,.15)
def b_engine(d):t=T(d);p=PI2*(58*t+.35*np.sin(PI2*.7*t));return (np.tanh(2.4*np.sin(p)+1.3*np.sin(2*p+.4)+.6*np.sin(5*p)))*(.8+.2*np.sin(PI2*14*t))*env(d,.12,.2)
def b_plane(d):t=T(d);p=PI2*(96*t+.5*np.sin(PI2*.9*t));return np.tanh(2*np.sin(p)+np.sin(3*p))*(.75+.25*np.sin(PI2*21*t))*env(d,.12,.2)
def b_night(d):t=T(d);return (np.sin(PI2*4100*t)*(np.sin(PI2*17*t)>.2)*(np.sin(PI2*1.3*t)>0)*.35+band(d,100,500)*.5)*env(d,.2,.3)
def b_wind(d):
    t=T(d);x=band(d,60,420)*.55  # howl: two noise bands whose loudness swells out of step
    for lo,hi,w,ph in((330,470,.23,0),(560,760,.37,2.1)):x=x+band(d,lo,hi)*(.5+.5*np.sin(PI2*w*t+ph))**2*.8
    return x*env(d,.03,.25)
def b_hum(d):t=T(d);return (np.sin(PI2*49*t)+.7*np.sin(PI2*49.6*t)+.45*np.sin(PI2*98*t)+.2*np.sin(PI2*147*t))*.5*env(d,.05,.3)
def b_breath(d):
    x=np.zeros(int(d*R));p=0.
    while p+1.5<d:
        for o,l,lo,hi,g in((0,.5,900,3600,.55),(.62,.8,350,2200,1)):
            k=band(l,lo,hi)*np.sin(np.pi*T(l)/l)**1.5*g;i=int((p+o)*R);x[i:i+len(k)]+=k
        p+=1.55
    return x
BED=dict(wind=b_wind,hum=b_hum,breath=b_breath,storm=b_storm,sea=b_sea,fire=b_fire,engine=b_engine,plane=b_plane,night=b_night)
CH=dict(dread=[73.4,110,146.8],dark=[65.4,98,155.6],low=[55,82.4,130.8],tense=[58.3,87.3,138.6],hope=[146.8,185,220,293.7],win=[146.8,220,293.7,370],sad=[110,164.8,261.6])
for a,b,k,g in S['beds']:add(bed,a,BED[k](b-a),g)
for a,b,m,g in S['chords']:
    fs=CH[m];d=b-a+.25;t=T(d);x=sum(np.sin(PI2*f*t+i)+.6*np.sin(PI2*f*1.004*t)+.22*np.sin(PI2*2*f*t) for i,f in enumerate(fs));add(bed,a,x/len(fs)*env(d,.12,.35),g)
# pulse: low heartbeat drum on a steady tempo, builds momentum under the tense parts
for a,b,dt,g in S['pulse']:
    t=a
    while t<b-.1:add(fx,t,boom(.34,74,42),g);add(fx,t+dt*.5,pop(210),g*.22,.3);t+=dt
for t,k,g,*r in S['fx']:add(fx,t,FX[k](*r),g)
# pluck: short string notes running through the chord, optional
for a,b,m,dt,g in S.get('pluck',[]):
    fs=CH[m];n=0;t=a
    while t<b-.05:
        f=fs[[0,2,1,2][n%4]%len(fs)]*(2 if fs[0]<120 else 1);q=T(.5);x=sum(np.sin(PI2*f*k*q)*np.exp(-q*(7+4*k))/k for k in(1,2,3,4,5));add(fx,t,x*np.clip(q/.004,0,1),g*(1.25 if n%4==0 else .8),.35 if n%2 else -.35);t+=dt;n+=1
v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[2],'-af','loudnorm=I=-15:TP=-2','-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32)[:N]
v=np.pad(v,(0,N-len(v)));w=int(.12*R);e=np.sqrt(np.convolve(v*v,np.ones(w)/w,'same'));duck=1-.5*np.clip(e/.08,0,1)
m=v[:,None]*.95+(bed*.6+fx*.5)*duck[:,None];m=np.tanh(m*1.05)*.93;f=int(.12*R);m[-f:]*=np.linspace(1,0,f)[:,None]
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(R),'-ac','2','-i','-','-af','loudnorm=I=-14:TP=-1.5','-ar','48000',sys.argv[3]],input=m.astype(np.float32).tobytes(),check=True)
