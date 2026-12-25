const W=1080,H=1920,cv=document.getElementById('c'),mainCtx=cv.getContext('2d');let c=mainCtx;
const lc=document.createElement('canvas');lc.width=W;lc.height=H;const L=lc.getContext('2d');
const P={ink:'#041820',deep:'#06303f',mid:'#0d5468',sea:'#1c7f8c',foam:'#bfe6de',cream:'#f6ead0',lamp:'#ffd97a',hull:'#e8502a',hullD:'#a93317',steel:'#2b5560',steelD:'#1c3f49',skin:'#7a4527',skinD:'#5b301a',suit:'#f2a62b',suitD:'#c47a14'};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),seg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
const io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,3),inn=x=>x*x*x,back=x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const h=n=>{const s=Math.sin(n*127.1+3.7)*43758.5453;return s-Math.floor(s)};
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
function at(x,y,f,s=1,r=0,sy){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy??s);f();c.restore()}
function fill(col){c.fillStyle=col;c.fill()}
function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function rr(x,y,w,hh,r,col){c.beginPath();c.roundRect(x,y,w,hh,r);if(col)fill(col)}
function el(x,y,a,b,col,r=0){c.beginPath();c.ellipse(x,y,Math.max(0,a),Math.max(0,b),r,0,PI*2);if(col)fill(col)}
function poly(p,col){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();if(col)fill(col)}
function line(p,col,w){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));stroke(col,w)}
function curve(a,b,d,col,w){c.beginPath();c.moveTo(...a);c.quadraticCurveTo(...b,...d);stroke(col,w)}
function grad(y0,y1,...st){const g=c.createLinearGradient(0,y0,0,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g}
function bg(...st){c.fillStyle=grad(0,H,...st);c.fillRect(0,0,W,H)}
function txt(s,x,y,sz,col,al='center',ol){c.font=`900 ${sz}px Rubik`;c.textAlign=al;c.textBaseline='middle';if(ol){c.lineJoin='round';c.strokeStyle=ol;c.lineWidth=sz*.2;c.strokeText(s,x,y)}c.fillStyle=col;c.fillText(s,x,y)}
function snow(t,n=70,a=.35,v=18){for(let i=0;i<n;i++){const d=.4+h(i)*1.1;c.globalAlpha=a*(.3+h(i+9)*.7);el((h(i+1)*W+sin(t*.6+i)*22*d+W)%W,((h(i+2)*H+t*v*d)%H+H)%H,2.6*d,2.6*d,P.foam)}c.globalAlpha=1}
function bubbles(x,y,t,n=9,sp=60,rise=420,s=1){for(let i=0;i<n;i++){const k=(t*.55*(.7+h(i)*.6)+h(i+5))%1;const r=(5+h(i+3)*13)*s*(.6+k*.6);c.globalAlpha=(1-k)*.75;c.beginPath();c.arc(x+(h(i+2)-.5)*sp+sin(t*4+i)*10,y-k*rise,r,0,7);stroke(P.foam,3.5*s)}c.globalAlpha=1}
// Darkness with holes for lights: {x,y,r} or cone {x,y,a,spread,len}
function dark(al,lights,warm=.25){L.globalCompositeOperation='source-over';L.clearRect(0,0,W,H);L.fillStyle=`rgba(1,9,14,${al})`;L.fillRect(0,0,W,H);L.globalCompositeOperation='destination-out';
 const shape=(X,l,col)=>{const k=l.k??1;const g=X.createRadialGradient(l.x,l.y,0,l.x,l.y,l.len||l.r);g.addColorStop(0,col(k));g.addColorStop(.55,col(k*.7));g.addColorStop(1,col(0));X.fillStyle=g;X.beginPath();if(l.len){X.filter='blur(14px)';X.moveTo(l.x,l.y);X.arc(l.x,l.y,l.len,l.a-l.spread,l.a+l.spread);X.closePath()}else X.arc(l.x,l.y,l.r,0,7);X.fill();X.filter='none'};
 lights.forEach(l=>shape(L,l,k=>`rgba(0,0,0,${k})`));c.drawImage(lc,0,0);
 c.save();c.globalCompositeOperation='screen';lights.forEach(l=>{if(!l.cool)shape(c,l,k=>`rgba(255,205,105,${k*warm})`)});c.restore()}
function surf(y,t,amp,col,k=1,sp=1){c.beginPath();c.moveTo(-60,H+60);for(let x=-60;x<=W+60;x+=20)c.lineTo(x,y+sin(x*.006*k+t*1.8*sp)*amp+sin(x*.013*k-t*2.3*sp)*amp*.4);c.lineTo(W+60,H+60);c.closePath();fill(col)}

/* ---------- characters ---------- */
function head(o={}){const m=o.mood||'calm',lx=o.lx||0,ly=o.ly||0,bl=o.blink?.08:1;
 el(-118,6,24,36,P.skinD);el(118,6,24,36,P.skinD);
 c.beginPath();c.moveTo(-116,-30);c.bezierCurveTo(-118,-165,118,-165,116,-30);c.bezierCurveTo(116,70,72,142,0,142);c.bezierCurveTo(-72,142,-116,70,-116,-30);fill(P.skin);
 c.save();c.clip();el(96,40,60,150,'rgba(50,20,8,.28)');
 c.beginPath();c.moveTo(-125,-20);c.quadraticCurveTo(-104,-78,-70,-92);c.quadraticCurveTo(0,-112,70,-92);c.quadraticCurveTo(104,-78,125,-20);c.lineTo(130,-190);c.lineTo(-130,-190);fill('#1a0f0b');
 c.beginPath();c.moveTo(-116,30);c.quadraticCurveTo(-78,62,-52,58);c.quadraticCurveTo(0,40,52,58);c.quadraticCurveTo(78,62,116,30);c.lineTo(110,160);c.lineTo(-110,160);fill('rgba(26,15,11,.55)');c.restore();
 const big=m=='shock'||m=='fear'?1.25:m=='joy'?.95:1;
 for(const s of[-1,1]){el(s*47,-14,27*big,25*big*bl,'#fff8ea');if(bl>.5){el(s*47+lx*11,-14+ly*9,m=='shock'?10:13,m=='shock'?10:13,'#160c08');el(s*47+lx*11+4,-19+ly*9,4,4,'#fff')}
  const by=m=='shock'?-72:m=='fear'?-60:m=='joy'?-62:-54,tilt=m=='fear'?-14:m=='joy'?4:0;curve([s*22,by+tilt],[s*48,by-14],[s*78,by+(m=='fear'?10:6)],'#160c08',12)}
 curve([-17,34],[0,47],[17,34],P.skinD,8);
 if(m=='shock')el(0,88,24,32,'#2a0c08');else if(m=='fear'){rr(-34,76,68,24,11,'#2a0c08');rr(-28,79,56,8,3,'#fff8ea')}
 else if(m=='joy'){c.beginPath();c.moveTo(-46,68);c.quadraticCurveTo(0,78,46,68);c.quadraticCurveTo(38,120,0,120);c.quadraticCurveTo(-38,120,-46,68);fill('#2a0c08');c.save();c.clip();c.fillStyle='#fff8ea';c.fillRect(-50,62,100,22);c.restore()}
 else curve([-26,84],[0,94],[28,80],'#2a0c08',9)}
function chefHat(){rr(-98,-176,196,78,14,P.cream);el(-72,-206,62,56,P.cream);el(72,-206,62,56,P.cream);el(0,-236,78,66,P.cream);line([[-40,-150],[-40,-116]],'#d6c7a4',6);line([[0,-150],[0,-116]],'#d6c7a4',6);line([[40,-150],[40,-116]],'#d6c7a4',6)}
function bust(o){c.beginPath();c.moveTo(-250,420);c.quadraticCurveTo(-250,190,-90,160);c.lineTo(90,160);c.quadraticCurveTo(250,190,250,420);c.closePath();fill(o.shirt||P.cream);rr(-52,100,104,92,30,P.skinD);c.beginPath();c.arc(0,168,58,0,PI);fill(P.skin);head(o)}
function cookBody(t,walk,o){const s=sin(t*11)*walk;
 line([[-40,300],[-40-s*50,420],[-40-s*78,540]],'#23404a',62);line([[40,300],[40+s*50,420],[40+s*78,540]],'#1b333c',62);
 rr(-90-s*78,528,96,40,20,'#111');rr(-6+s*78,528,96,40,20,'#111');
 line([[96,140],[140+s*30,230],[126+s*66,320]],'#dccfae',50);el(126+s*66,330,27,27,P.skin);
 rr(-112,96,224,250,58,P.cream);rr(-84,220,168,150,20,'#fffaf0');el(-22,150,7,7,'#c9b88e');el(-22,190,7,7,'#c9b88e');el(26,150,7,7,'#c9b88e');el(26,190,7,7,'#c9b88e');
 line([[-96,140],[-140-s*30,230],[-126-s*66,320]],P.cream,50);el(-126-s*66,330,27,27,P.skin);at(0,-30,()=>{head(o);chefHat()},.95)}
// Side-view swimming diver, facing right. aim = lamp/head angle
function diver(t,o={}){const k=sin(t*6)*.28;
 if(o.hose!==false){c.beginPath();c.moveTo(-90,-60);c.bezierCurveTo(-260,-210,-380,-60+sin(t*2)*40,-900,-420);stroke('#d9e25a',12)}
 at(-150,20,()=>{line([[0,0],[-120,10],[-220,24]],P.suitD,58);poly([[-215,0],[-350,-34],[-350,70],[-215,48]],'#0c222b')},1,-k);
 rr(-170,-104,190,62,30,'#dfe6e2');rr(-20,-90,40,34,8,'#7c8f92');
 line([[-150,0],[60,0]],P.suit,118);line([[-90,-46],[-90,52]],P.suitD,16);line([[-20,-52],[-20,54]],P.suitD,16);
 at(-150,30,()=>{line([[0,0],[-120,10],[-220,24]],P.suit,62);poly([[-215,0],[-350,-34],[-350,70],[-215,48]],'#12303b')},1,k);
 at(60,20,()=>{line([[0,0],[80,64],[190,48]],P.suit,50);el(212,46,32,28,'#2c8a94')},1,o.arm||0);
 at(126,-14,()=>{el(0,0,82,78,'#f4c445');el(-10,-12,66,58,'#ffdb70');rr(14,-42,66,80,26,'#0c2a36');line([[34,-24],[34,4]],'rgba(255,255,255,.55)',9);rr(-26,54,74,26,12,'#7c8f92');rr(-20,-104,74,40,12,'#4a5f66');rr(50,-100,16,32,5,'#fffbe0')},1,(o.aim||0)*.6)}
function diverFront(o={}){c.beginPath();c.moveTo(-270,460);c.quadraticCurveTo(-270,200,-110,164);c.lineTo(110,164);c.quadraticCurveTo(270,200,270,460);c.closePath();fill(P.suit);line([[-150,190],[-120,440]],P.suitD,26);line([[150,190],[120,440]],P.suitD,26);
 rr(-124,118,248,66,30,'#7c8f92');el(0,0,164,160,'#f4c445');el(-20,-24,130,118,'#ffdb70');rr(-112,-74,224,158,66,'#5d7377');rr(-98,-60,196,130,54,'#0c2a36');
 if(o.face){c.save();rr(-98,-60,196,130,54);c.clip();at(0,-6,()=>head(o.face),.72);c.restore()}
 else for(const s of[-1,1]){el(s*36,2,15,17,'#fff8ea');el(s*36+(o.lx||0)*6,3,8,8,'#160c08')}
 c.beginPath();c.moveTo(-72,-34);c.quadraticCurveTo(-60,-50,-30,-50);stroke('rgba(255,255,255,.7)',10);rr(-46,-206,92,56,16,'#4a5f66');rr(-32,-196,64,36,12,'#fffbe0')}
// Hand pointing right (+x), curl 0 open..1 closed
function hand(col,colD,sleeve,curl,sc=1){at(0,0,()=>{line([[-700,60],[-60,0]],sleeve,128);if(sleeve==P.suit)line([[-110,-50],[-104,62]],P.suitD,24);else line([[-330,28],[-50,0]],col,92);
 if(curl>=.6){line([[-20,44],[30,84]],colD,44);rr(-66,-68,150,140,48,col);return}
 const f=[[-46,-.26,118],[-16,-.09,140],[16,.07,134],[44,.22,106]];
 line([[-20,44],[36,104-curl*20],[92-curl*20,112-curl*40]],colD,40);
 rr(-66,-68,150,140,48,col);f.forEach(([y,a,l],i)=>{const a2=a+curl*1.5;const x1=70+cos(a)*l*.5,y1=y+sin(a)*l*.5;line([[62,y],[x1,y1],[x1+cos(a2)*l*.55,y1+sin(a2)*l*.55]],col,36);line([[x1-5,y1-8],[x1-3,y1+8]],colD,5)})},sc)}
/* ---------- boat ---------- */
function boat(t,o={}){ // origin: waterline centre
 line([[-40,-330],[-40,-450]],'#c9d2cc',12);line([[-80,-410],[0,-410]],'#c9d2cc',8);el(-40,-456,10,10,o.lights?'#ff5b45':'#6b2a22');
 rr(60,-250,70,150,8,'#21414b');c.fillStyle=P.hull;c.fillRect(60,-222,70,34);
 rr(-190,-190,300,140,12,P.cream);rr(-130,-318,180,140,14,'#fff6e0');rr(-146,-332,212,24,10,P.hullD);
 const g=o.lights?P.lamp:'#123440';for(let i=0;i<3;i++)rr(-112+i*54,-286,42,56,7,g);for(let i=0;i<4;i++){el(-150+i*66,-124,20,20,'#6c8186');el(-150+i*66,-124,14,14,g)}
 c.beginPath();c.moveTo(-350,-120);c.quadraticCurveTo(-300,-72,-190,-62);c.lineTo(290,-62);c.lineTo(320,-88);c.lineTo(310,40);c.quadraticCurveTo(290,120,200,130);c.lineTo(-190,130);c.quadraticCurveTo(-310,90,-350,-120);c.closePath();fill(P.hull);
 c.save();c.clip();c.fillStyle='#7d2310';c.fillRect(-400,46,800,120);c.fillStyle=P.cream;c.fillRect(-400,36,800,12);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(-400,-80,800,34);c.restore();
 for(let i=0;i<6;i++){c.beginPath();c.arc(-200+i*92,-6,24,0,7);stroke('#10252c',16)}
 rr(196,122,20,50,4,'#5c4a2a');el(222,150,12,38,'#b98b3a')}

/* ---------- shared set: upside-down cabin ---------- */
function cabin(t,wy){bg('#2f626d','#234e59','#143641');
 for(let i=0;i<5;i++){c.fillStyle=i%2?'rgba(255,255,255,.03)':'rgba(0,0,0,.09)';c.fillRect(i*216,0,216,H);for(let j=0;j<9;j++)el(i*216+14,220+j*190,6,6,'rgba(0,0,0,.35)')}
 c.fillStyle='#17363f';c.fillRect(0,0,W,250);c.fillStyle='#3a727c';c.fillRect(0,238,W,18);for(let i=0;i<10;i++)rr(i*112+10,170,92,60,4,i%2?'#dcebe4':'#8fb7b4');
 at(870,250,()=>{rr(-66,0,132,46,10,'#e9efe8');c.beginPath();c.moveTo(-92,46);c.lineTo(92,46);c.quadraticCurveTo(80,170,0,176);c.quadraticCurveTo(-80,170,-92,46);fill('#f8f6ea');rr(-98,150,196,28,14,'#cfd9d2');rr(40,-6,110,150,16,'#dfe7e0')});
 at(190,250,()=>{rr(-96,150,192,330,10,'#1a3d47');rr(-80,166,160,300,8,'#4b8792');el(48,320,11,11,P.lamp);at(0,220,()=>txt('WC',0,0,54,P.cream),1,PI)});
 line([[0,540],[330,540],[330,256]],'#7fa3a3',24);line([[760,256],[760,620],[W,620]],'#c06a3a',20)}
function water(wy,t,al=.72){c.globalAlpha=al;surf(wy,t,13,'#0c5265');c.globalAlpha=.55;surf(wy+90,t+2,16,'#083a4b');c.globalAlpha=.8;c.beginPath();for(let x=-20;x<=W+20;x+=20){const y=wy+sin(x*.006+t*1.8)*13+sin(x*.013-t*2.3)*5.2;x<0?c.moveTo(x,y):c.lineTo(x,y)}stroke(P.foam,7);c.globalAlpha=1}
function wreck(t){at(0,0,()=>{boat(t,{})},1,PI+.09)}
function seabed(y,col='#0a3340'){c.beginPath();c.moveTo(-200,y);for(let x=-200;x<=W+200;x+=40)c.lineTo(x,y+sin(x*.007)*24+sin(x*.021)*9);c.lineTo(W+200,H+3000);c.lineTo(-200,H+3000);c.closePath();fill(col);for(let i=0;i<9;i++)el(h(i+40)*W,y+34+h(i+50)*170,40+h(i)*60,16+h(i+3)*20,'rgba(0,0,0,.2)')}

/* ---------- scenes ---------- */
function s1(t,B){const u=t/B.out,slam=.36,hit=.5,fl=seg(u,.6,1),rot=-.13+sin(t*5)*.035+(u<.6?0:-PI*Math.pow(fl,1.7));
 const sk=(u>slam?Math.exp(-(u-slam)*16)*20:0)+(u>hit?Math.exp(-(u-hit)*5)*30:0);
 const punch=1.16-.1*out(seg(t,0,.25))+(u>hit?.07*Math.exp(-(u-hit)*9):0);
 c.fillStyle='#0b2f3b';c.fillRect(0,0,W,H);
 at(W/2+sin(t*95)*sk,985+cos(t*83)*sk,()=>{c.translate(-600,-900);
 c.fillStyle='#7fa9a2';c.fillRect(-1400,-1200,4000,2460);c.fillStyle='#4d7d80';c.fillRect(-1400,1260,4000,1800);for(let i=-8;i<18;i++)line([[i*140,1260],[i*190-220,2600]],'rgba(0,0,0,.1)',6);c.fillStyle='#2d565c';c.fillRect(-1400,1236,4000,28);
 line([[-1400,330],[2600,330]],'#d6e5da',30);line([[-1400,392],[2600,392]],P.hull,18);
 // window: the wave is already coming
 rr(-60,470,560,520,60,'#2d565c');rr(-28,502,496,456,40,'#5d7b80');c.save();rr(-28,502,496,456,40);c.clip();
 for(let i=0;i<16;i++){const x=h(i)*560-40,y=480+((h(i+3)*500+t*1500)%500);line([[x,y],[x-10,y+44]],'#cfe2e0',4)}
 const g=inn(seg(u,-.95,hit)),wx=mix(520,170,g),wh=mix(300,760,g);c.beginPath();c.moveTo(-60,1000);for(let x=-60;x<=540;x+=12){const d=(x-wx)/190;c.lineTo(x,960-wh*Math.exp(-d*d)*.72-50+sin(x*.03+t*9)*12)}c.lineTo(540,1000);c.closePath();fill('#146070');stroke(P.foam,18);
 if(u>hit){c.fillStyle='rgba(28,127,140,.75)';c.fillRect(-60,480,600,520);for(const a of[[[210,730],[60,560]],[[210,730],[400,590]],[[210,730],[330,930]],[[210,730],[70,890]],[[210,730],[230,520]]])line(a,'#eafaf5',9)}c.restore();
 // WC doorway
 const op=mix(.9,1,out(seg(u,0,.1)))-inn(seg(u,.24,slam));rr(630,500,370,752,14,'#2d565c');rr(660,530,310,712,8,'#123740');
 if(u<slam){const x=mix(440,820,io(seg(u,-.02,.25)));c.save();c.beginPath();if(u>.2)c.rect(660,300,310,960);else c.rect(-900,-900,1870,2160);c.clip();at(x,735,()=>cookBody(t*1.7+.5,1-seg(u,.24,.34),{lx:u<.16?-1:1,ly:-.1,mood:'fear'}),.95,.07);c.restore()}
 c.save();c.translate(660,0);c.scale(1-op*.84,1);rr(0,530,310,712,8,P.hull);rr(30,576,250,250,8,P.hullD);rr(30,870,250,326,8,P.hullD);el(266,848,18,18,P.lamp);c.restore();
 at(815,440,()=>{rr(-125,-46,250,92,12,P.cream);txt('WC',0,3,62,P.hullD)},1,u>slam?sin(t*42)*.09:0);
 // water jets once the wave lands
 if(u>hit)for(let i=0;i<46;i++){const q=((u-hit)*2.6+h(i))%1,L=i%3,a=L?(-2.3+h(i+4)*1.5):(.2-h(i+4)*1.1),x0=L?815:210,y0=L?1200:730,sp=500+h(i+8)*760;el(x0+cos(a)*sp*q,y0+sin(a)*sp*q+640*q*q,12+h(i)*20*(1-q*.5),12+h(i)*20*(1-q*.5),i%4?'#8fd3d0':'#effbf7')}
 for(let i=0;i<4;i++){const k=Math.max(0,u-hit)*2,x=[80,330,560,1080][i]+k*(h(i)*500-250),y=1185-k*(500+h(i+2)*500);at(x,y,()=>{if(i%2){rr(-44,-34,88,68,14,'#c9d2cc');line([[44,0],[104,0]],'#4a5f66',18)}else{rr(-34,-46,68,92,12,P.hull);rr(-20,-60,40,18,5,P.cream)}},1,k*(4+i))}
 },punch*(1+.14*sin(fl*PI)),rot);
 // red alarm
 c.fillStyle=`rgba(226,40,20,${.07+.2*Math.max(0,sin(t*15+1.2))})`;c.fillRect(0,0,W,H);
 if(u>hit&&u<hit+.05){c.fillStyle='rgba(235,252,247,.85)';c.fillRect(0,0,W,H)}
 const f=inn(seg(u,.72,1));if(f>0)surf(mix(H+80,-120,f),t*2,40,'#0b4a5c')}
function s2(t,B){const a=B.out,k=t-a;// door bursts open onto the seabed
 bg('#0b4a5c','#07303f','#041a24');for(let i=0;i<4;i++){c.globalAlpha=.09;poly([[250+i*170,-20],[380+i*170,-20],[560+i*260-300,1500],[330+i*260-300,1500]],P.foam)}c.globalAlpha=1;seabed(1290);snow(t,60,.4);
 for(let i=0;i<6;i++){const x=((h(i)*W+k*190*(i%2?1:-1))%1300+1300)%1300-110,y=360+i*88;at(x,y,()=>{el(0,0,44,20,'#5fb0ad');poly([[-34,0],[-74,-24],[-74,24]],'#5fb0ad');el(24,-4,4,4,P.ink)},i%2?1:-1,0,1)}
 const p=back(seg(k,0,.28));at(540,935,()=>{rr(-205,-400,410,830,18,'#2d565c');rr(-172,-366,344,796,10,'#02141c');c.save();rr(-172,-366,344,796,10);c.clip();at(0,-10+sin(t*5)*12,()=>{line([[-90,150],[-190,40+sin(t*9)*30],[-150,-90]],P.cream,54);line([[90,150],[190,40-sin(t*9)*30],[150,-90]],P.cream,54);el(-150,-104,32,32,P.skin);el(150,-104,32,32,P.skin);bust({mood:'shock',ly:.4})},1.0);c.restore();
  at(-172,0,()=>{c.scale(-.55*p-.02,1);rr(0,-366,344,796,10,P.hull);rr(34,-320,276,300,8,P.hullD);rr(34,30,276,340,8,P.hullD)});at(0,-452,()=>{rr(-120,-42,240,84,12,P.cream);txt('WC',0,2,58,P.hullD)},1,sin(t*3)*.06)},mix(.8,.95,p)+k*.06);
 at(880+sin(t*2)*20,440-k*20,()=>{c.translate(0,190);chefHat()},.9,.35+k*.25);bubbles(540,760,t,16,320,700,1.4)}
function s3(t,B){const D=3000,fl=io(seg(t,B.flip,B.sink+.05)),sk=seg(t,B.sink-.1,B.bed),y=mix(0,D,sk<1?sk*sk*(1.6-.6*sk):1);const bump=seg(t,B.bed,B.bed+.35),cam=y-mix(0,60,sk)+(bump>0&&bump<1?sin(bump*30)*18*(1-bump):0);
 const flash=(t%1.1<.09&&t<B.sink)?1:0;
 bg(flash?'#8fb0b8':'#37545f',flash?'#c1d3d2':'#5d7b80','#6d8c8d');
 c.save();c.translate(0,960-cam);
 if(cam<900){for(let i=0;i<5;i++)el(i*270-20+sin(t+i)*20,-760+h(i)*90,260,110,flash?'#6d8b94':'#29434d');c.globalAlpha=.5;for(let i=0;i<70;i++){const x=h(i)*1300-100,yy=((h(i+7)*1300+t*2300)%1300)-960;line([[x,yy],[x-16,yy+70]],'#cfe2e0',4)}c.globalAlpha=1;if(flash)line([[760,-800],[700,-640],[770,-600],[690,-400]],'#fffbe0',14)}
 // back wave
 const wave=(off,am,col,sp)=>{c.beginPath();c.moveTo(-60,4500);for(let x=-60;x<=W+60;x+=20)c.lineTo(x,off+sin(x*.0065+t*sp)*am+sin(x*.015-t*sp*1.3)*am*.3);c.lineTo(W+60,4500);c.closePath();fill(col)};
 wave(-60,46,'#2f7680',2.6);
 c.fillStyle=(()=>{const g=c.createLinearGradient(0,0,0,D);['#1c6f7e','#0f4f61','#083443','#05222e'].forEach((s,i)=>g.addColorStop(i/3,s));return g})();c.fillRect(-60,40,W+120,4500);
 seabed(D+330,'#0c3a47');
 const bx=540+sin(t*2)*16*(1-sk),by=y+(sk<=0?sin(t*2.6)*26:0);
 at(bx,by,()=>boat(t,{lights:t<B.sink+.5&&!(t>B.sink&&t%.2<.1)}),1.12,(sk<=0?sin(t*2.2)*.09*(1-fl):0)-fl*(PI-.09)+sin(sk*PI)*.22);
 if(sk>0)seabed(D+385,'#0a313d');if(sk>0)bubbles(bx,by-20,t,26,560,800,1.6);
 if(cam<1100){// front water with the monster wave
  const wx=mix(1700,-420,seg(t,B.storm,B.sink+.1)),am=1-sk;c.beginPath();c.moveTo(-60,4500);for(let x=-60;x<=W+60;x+=16){const d=(x-wx)/330;c.lineTo(x,50+sin(x*.007+t*3)*26-am*500*Math.exp(-d*d))}c.lineTo(W+60,4500);c.closePath();c.globalAlpha=.9*(1-seg(sk,.0,.22));fill(grad(-420,900,'#2b8f97','#146070','#146070'));c.globalAlpha=1;c.beginPath();for(let x=-60;x<=W+60;x+=16){const d=(x-wx)/330,yy=50+sin(x*.007+t*3)*26-am*500*Math.exp(-d*d);x<-40?c.moveTo(x,yy):c.lineTo(x,yy)}stroke(P.foam,18);
  for(let i=0;i<34;i++){const q=(t*1.6+h(i))%1;c.globalAlpha=(1-q)*am;el(wx-60+(h(i+2)-.5)*560-q*160,-400+h(i+4)*300+q*q*420-q*160,9+h(i)*15,9+h(i)*15,'#e8f7f1')}c.globalAlpha=1;
  if(cam>200){c.globalAlpha=1;c.fillStyle='rgba(20,96,112,.0)'}}
 if(bump>0){for(let i=0;i<22;i++){const q=out(bump);c.globalAlpha=(1-bump)*.6+.12;el(540+(i-11)*(24+q*36),D+400-h(i)*170*q,40+q*70,30+q*46,'#2a6470')}c.globalAlpha=1}
 c.restore();if(sk>.15)snow(-t*6,60,.4,60);
 if(sk>0){const n=Math.round(+TX.depth*cl(y/D));const gy=560;c.globalAlpha=seg(sk,.02,.15);c.save();c.beginPath();c.rect(0,300,240,640);c.clip();for(let i=-40;i<50;i++){const yy=gy+i*46-((y/D*30*46)%46);line([[60,yy],[i%5?92:118,yy]],'rgba(246,234,208,.55)',6)}c.restore();poly([[138,gy],[166,gy-20],[166,gy+20]],P.lamp);txt(`${n} ${TX.m}`,184,gy+4,104,P.cream,'left',P.ink);c.globalAlpha=1}}
function s4(t,B){// exterior zoom, then the pocket
 const z=seg(t,B.cut,B.air);if(z<1){const s=mix(1,5.5,inn(z));bg('#0c4b5c','#07303f','#041a24');at(540,900,()=>{c.translate(-540,-900);seabed(1270,'#0c3a47');at(540,940,()=>wreck(t),1.12);seabed(1325,'#0a313d');
  const hx=600,hy=905;c.save();el(hx,hy,96,70);c.clip();c.fillStyle='#ffcf6b';c.fillRect(400,800,400,240);c.fillStyle='#0c5265';c.fillRect(400,914,400,200);at(hx,hy+4,()=>head({mood:'fear'}),.2);c.restore();c.setLineDash([16,13]);el(hx,hy,100,74);stroke(P.cream,7);c.setLineDash([])},s,0);
  // keep the pocket centred while zooming
  snow(t,60,.35);if(z>.72){c.globalAlpha=seg(z,.72,1);pocket(t,B);c.globalAlpha=1}}
 else pocket(t,B)}
function pocket(t,B){const d=t-B.air;at(540,800,()=>{c.translate(-540,-800);cabin(t);const y=800+sin(t*2)*10;at(560,y,()=>bust({mood:'fear',ly:-.8,lx:sin(t*2)*.6,blink:t%1.7<.1}),1.0);water(960,t);
  const q=out(seg(t,B.dim,B.dim+.4));if(q>0){const x=350,m=(256+955)/2,l=350*q;line([[x,m-l+8],[x,m+l-8]],P.lamp,12);line([[x-34,m-l+6],[x+34,m-l+6]],P.lamp,12);line([[x-34,m+l-8],[x+34,m+l-8]],P.lamp,12);at(x+4,m-190,()=>{rr(-158,-54,316,108,20,P.ink);txt(TX.air,0,4,72,P.lamp)},cl(back(seg(t,B.dim+.15,B.dim+.45)),0,1.2))}},1+cl(d,0,3)*.025);
 dark(.55,[{x:560,y:680,r:900}],.12)}
function s5(t,B){const fl=t<B.dark+.5?(h(Math.floor(t*22))>.45?1:.1):0,cold=seg(t,B.cold,B.cold+.3),sh=cold*sin(t*70)*5;
 at(540,860,()=>{c.translate(-540,-860);cabin(t);at(540+sh,870+sin(t*2)*8,()=>bust({mood:'fear',lx:sin(t*2.6),ly:-.2,blink:t%1.3<.1}),1.25);water(1090,t);
  if(cold)for(let i=0;i<8;i++){const q=(t*.7+i/8)%1;c.globalAlpha=(1-q)*.42*cold;el(560+q*190+i*4,985-q*130,26+q*70,20+q*48,'#d8f0ee')}c.globalAlpha=1},1+(t-B.dark)*.05+(t>B.cold?.1*back(seg(t,B.cold,B.cold+.2)):0)+(t>B.help?.12*back(seg(t,B.help,B.help+.2)):0));
 dark(.9,[{x:540,y:850,r:620,k:.8+fl*.2,cool:true},{x:540,y:300,r:900,k:fl*.7}],.2)}
function s6(t,B){const k=seg(t,B.clock,B.clockEnd-.25),n=Math.round(60*io(k));
 cabin(t);at(540,1130+sin(t*2)*8,()=>bust({mood:'calm',ly:-.3,blink:t%.9<.35}),.8);water(1260,t);dark(.9,[{x:540,y:1120,r:460,k:.75,cool:true}]);
 at(540,560,()=>{c.beginPath();c.arc(0,0,270,0,7);stroke('rgba(246,234,208,.18)',26);c.beginPath();c.arc(0,0,270,-PI/2,-PI/2+PI*2*k*.992);stroke(P.lamp,26);for(let i=0;i<12;i++)at(0,0,()=>line([[0,-226],[0,-206]],'rgba(246,234,208,.5)',8),1,i*PI/6);at(0,0,()=>line([[0,0],[0,-196]],P.hull,9),1,k*PI*10);el(0,0,152,152,'#04161e');txt((k>=1?'≈':'')+n,0,-14,k>=1?142:160,P.cream);txt(TX.hrs,0,84,50,P.lamp)},1+.06*sin(seg(t,B.clockEnd-.25,B.clockEnd)*PI))}
function s7(t,B){const hit=B.k.reduce((m,x)=>t>=x?Math.max(m,1-(t-x)/.28):m,0);
 if(t<B.divers){at(540+(hit>0?sin(t*160)*16*hit:0),860+(hit>0?cos(t*140)*14*hit:0),()=>{c.translate(-540,-860);cabin(t);at(540,900,()=>bust({mood:'shock',ly:-1,lx:.4}),1.15);water(1130,t,.8)});dark(.84,[{x:540,y:860,r:560,k:.8,cool:true},{x:720,y:240,r:640,k:hit}],.2);
  B.k.forEach(x=>{const q=(t-x)/.6;if(q>0&&q<1)for(let j=0;j<3;j++){c.globalAlpha=(1-q)*.9;c.beginPath();c.arc(720,240,60+q*420-j*56*q,.1,PI-.1);stroke(P.lamp,16*(1-q)+3)}});c.globalAlpha=1;return}
 const k=t-B.divers;bg('#12647a','#08394a','#041a24');for(let i=0;i<4;i++){c.globalAlpha=.08;poly([[200+i*190,-20],[330+i*190,-20],[260+i*260,1600],[20+i*260,1600]],P.foam)}c.globalAlpha=1;seabed(1240,'#0c3a47');at(560,980,()=>wreck(t),1.05);seabed(1340,'#0a313d');
 const d=(x,y,s,o)=>{const yy=y+out(cl(k/1.1))*230;at(x,yy,()=>diver(t+o,{aim:.8,arm:.3}),s,.55)};d(330,240,.62,0);d(690,60,.5,1);snow(t,70,.4);const y1=out(cl(k/1.1))*230;dark(.5,[{x:415,y:300+y1,a:1.15,spread:.24,len:900},{x:760,y:112+y1,a:1.15,spread:.2,len:900},{x:540,y:300,r:900,k:.45,cool:true}],.4);bubbles(330,180+y1,t,8,60,300);bubbles(690,40+y1,t+3,8,60,300)}
function corridor(t){bg('#1d4a56','#163d48','#0b2832');c.fillStyle='#102f39';c.fillRect(0,0,W,300);c.fillRect(0,1300,W,700);line([[0,300],[W,300]],'#3a727c',16);line([[0,1300],[W,1300]],'#3a727c',16);for(let i=0;i<6;i++)line([[i*216,300],[i*216,1300]],'rgba(0,0,0,.2)',8);line([[0,372],[W,372]],'#c06a3a',22);line([[0,424],[W,424]],'#7fa3a3',14)}
function s8(t,B){corridor(t);// opening with Harrison behind
 rr(690,520,300,560,26,'#3a727c');rr(716,546,248,508,16,'#03151d');c.save();rr(716,546,248,508,16);c.clip();at(840,790,()=>bust({mood:t>B.pass+.9?'shock':'fear',lx:cl((t-B.pass-.5)*2,-1,1)}),.66);c.globalAlpha=.5;surf(900,t,8,'#0c5265');c.globalAlpha=1;c.restore();
 at(240,1240,()=>{rr(-90,-40,180,80,10,'#8a6a3a');line([[-90,0],[90,0]],'#5c4522',8)},1,-.2+sin(t)*.04);at(560,560,()=>{el(0,0,34,34,P.cream);rr(26,-9,40,18,9,P.cream);el(0,0,22,22,'#cbbb93')},1,t*.5);
 const q=seg(t,B.first,B.second),x=mix(-260,1500,q<.3?q*.9:.27+(q-.3)*1.043),y=1000+sin(t*2.4)*20,aim=.14+sin(t*1.7)*.1;at(x,y,()=>diver(t,{aim,arm:.15}),1.0);snow(t,60,.35);
 dark(.74,[{x:x+170,y:y-88,a:aim,spread:.27,len:950},{x:x+60,y,r:330,k:.75},{x:840,y:760,r:230,k:.5,cool:true}],.26);bubbles(x+130,y-90,t,9,50,420)}
const GL='#2c8a94',GLD='#175864';
function s9(t,B){const g=t>=B.grab,k=t-B.grab,sh=g?Math.exp(-k*5)*28:0;corridor(t);snow(t,80,.5);
 const ap=io(seg(t,B.second+.1,B.hand+.25)),re=io(seg(t,B.reach,B.grab));
 at(540+sin(t*90)*sh,800+cos(t*77)*sh,()=>{const zz=1+re*.12+(g?.12*out(cl(k*5)):0);c.scale(zz,zz);
  // Harrison's hand from the right, diver's glove from the left
  const dx=mix(-820,g?-150:-275,re),hx=mix(250,232,re)-(g?62*out(cl(k*12)):0);
  if(!g){at(hx,sin(t*2)*12-10,()=>hand(P.skin,P.skinD,P.cream,.08+.06*sin(t*5)),1.12,PI-.06,-1.12);at(dx,30,()=>hand(GL,GLD,P.suit,.05),1.12)}
  else{const pull=-30*out(cl(k*4));at(-70+pull,34,()=>hand(GL,GLD,P.suit,.6),1.12);at(75+pull,-6,()=>hand(P.skin,P.skinD,P.cream,.9),1.16,PI-.05,-1.16);
   for(let i=0;i<4;i++){const x=-215+pull+i*46;line([[x,-64],[x-8,44]],P.skinD,46);line([[x,-66],[x-8,40]],P.skin,38);const z=168+pull+i*46;line([[z,-42],[z+8,64]],GLD,46);line([[z,-44],[z+8,60]],GL,38)}}});
 dark(.9,[{x:mix(-60,120,re),y:760,a:mix(-.75,.03,ap)+sin(ap*PI)*.35,spread:.36,len:mix(700,1250,ap),k:.75+.25*ap},{x:540,y:800,r:g?760:480,k:g?1:(.3+.6*re)*ap}],.12);
 if(g&&k<.5){c.globalAlpha=1-k*2;for(let i=0;i<18;i++){const a=i/18*PI*2+.1,r0=360+k*500;line([[540+cos(a)*r0,800+sin(a)*r0],[540+cos(a)*(r0+190),800+sin(a)*(r0+190)]],P.lamp,16)}c.globalAlpha=1}
 if(g&&k<.1){c.fillStyle='rgba(255,246,214,.75)';c.fillRect(0,0,W,H)}bubbles(300,980,t,10,200,800,1.3)}
function s10(t,B){const k=t-B.alive;bg('#f0a63a','#e2682f','#8c2b1a');at(540,900,()=>{for(let i=0;i<14;i+=2){const a=i/14*PI*2+t*.25,b=a+PI/7;poly([[0,0],[cos(a)*1700,sin(a)*1700],[cos(b)*1700,sin(b)*1700]],'rgba(255,228,150,.24)')}});
 const p=back(cl(k/.3));at(330,mix(1500,960,p),()=>diverFront({lx:1}),.98,-.05);at(740,mix(1600,950,p)+Math.abs(sin(t*8))*-16,()=>bust({mood:'joy',lx:-.5}),1.08,.05);water(1200,t,.9);
 at(540,430,()=>{let z=138;c.font=`900 ${z}px Rubik`;const w=c.measureText(TX.alive).width;if(w>960)z*=960/w;txt(TX.alive,0,0,z,P.cream,'center',P.ink)},Math.max(.01,back(cl((k-.05)/.28)))*(1+.02*sin(t*14)),-.04);if(k<.12){c.fillStyle='rgba(255,250,230,.8)';c.fillRect(0,0,W,H)}}
function man(col){el(0,-92,34,38,col);c.beginPath();c.roundRect(-52,-46,104,140,[48,48,14,14]);fill(col)}
function s11(t,B){bg('#0a3b4a','#062833','#041820');snow(t,60,.3);const k=t-B.crew;for(let i=0;i<12;i++){const x=210+(i%4)*220,y=560+Math.floor(i/4)*270,on=back(cl((k-i*.045)/.25));if(on<=0)continue;const me=i==6,o=seg(t,B.one-.75+h(i)*.5,B.one-.35+h(i)*.5);at(x,y,()=>{if(me){const g=io(seg(t,B.one-.2,B.one+.2));if(g>0){const G=c.createRadialGradient(0,-10,20,0,-10,190);G.addColorStop(0,`rgba(255,217,122,${g*.6})`);G.addColorStop(1,'rgba(255,217,122,0)');el(0,-10,190,190,G)}man(g>.5?P.lamp:P.cream)}else{c.globalAlpha=1-o*.86;man(P.cream);c.globalAlpha=1}},on*(me?1+.22*io(seg(t,B.one-.2,B.one+.2)):1))}
 const q=seg(t,B.one,B.one+.25);if(q>0)at(540,340,()=>txt(`1 ${TX.crew}`,0,0,128,P.lamp,'center',P.ink),back(q))}
function s12(t,B){const k=t-B.later,dv=seg(t,B.diver,B.diver+.35);bg('#4fc0bf','#1f8c9b','#0b4f63');for(let i=0;i<5;i++){c.globalAlpha=.13;poly([[60+i*230+sin(t*.6+i)*30,-20],[180+i*230,-20],[340+i*250-240,1700],[60+i*250-240,1700]],'#fffbe0')}c.globalAlpha=1;
 seabed(1480,'#0f5a6a');c.globalAlpha=.4;at(780,1370,()=>wreck(t),.62);c.globalAlpha=1;for(let i=0;i<7;i++){const x=((h(i+3)*W-k*90)%1300+1300)%1300-110;at(x,1000+i*52+sin(t+i)*12,()=>{el(0,0,34,15,'#ffd97a');poly([[26,0],[58,-19],[58,19]],'#ffd97a');el(-18,-3,3.5,3.5,P.ink)},.9)}
 const y=mix(-300,820,out(cl(k/1.7)))+sin(t*2)*14;c.beginPath();c.moveTo(540,y-190);c.quadraticCurveTo(600+sin(t)*40,y-500,560,-40);stroke('#d9e25a',13);
 at(540,y-40,()=>{for(const s of[-1,1]){const kk=sin(t*3.2+(s>0?PI:0))*26;line([[s*105,420],[s*122+kk*.4,560],[s*128+kk,680]],P.suitD,112);poly([[s*128+kk-46,670],[s*128+kk+46,670],[s*140+kk+84,830],[s*140+kk-84,830]],'#12303b')}rr(-270,380,540,140,60,P.suit);diverFront({face:{mood:'joy',ly:.1}});rr(-270,440,540,36,8,'#12303b');
  if(dv>0){const r=back(dv);at(236,mix(420,150,r),()=>{line([[30,260],[0,40]],P.suit,84);rr(-52,-52,104,100,38,'#1c4450');c.beginPath();c.arc(-34,-74,30,0,7);stroke('#1c4450',24);line([[8,-44],[14,-128]],'#1c4450',26);line([[34,-38],[50,-112]],'#1c4450',26);line([[52,-20],[82,-82]],'#1c4450',24)},1,.08)}},.8);
 bubbles(540,y-170,t,14,240,700,1.4);snow(t,40,.5);const f=cl(k/.3)*(1-seg(t,B.diver-.25,B.diver-.05));if(f>0){c.globalAlpha=f;at(540,370,()=>txt(TX.yrs,0,0,92,P.cream,'center',P.ink));c.globalAlpha=1}}

/* ---------- captions + master ---------- */
let TX,CAP,LANG;function setLang(l){LANG=l;TX=TXT[l];CAP=lines(l)}
function caption(t,B){if(t>=B.alive-.01&&t<B.crew)return;const q=CAP.find(x=>t>=x.s-.03&&t<x.e-.03);if(!q)return;let z=92;c.font=`900 ${z}px Rubik`;const sp=26,full=q.w.map(w=>w.t.toUpperCase());let ws=full.map(w=>c.measureText(w).width),tot=ws.reduce((a,b)=>a+b)+sp*(ws.length-1);if(tot>940){const r=940/tot;z*=r;ws=ws.map(w=>w*r);tot=940}
 at(540,1400,()=>{let x=-tot/2;q.w.forEach((w,i)=>{const on=t>=w.s-.03&&(i==q.w.length-1||t<q.w[i+1].s-.03);txt(full[i],x,0,z,on?P.lamp:'#fffdf4','left','#041820');x+=ws[i]+sp})},.9+.1*back(seg(t,q.s-.03,q.s+.12)))}
function hook(t,B){const a=1-seg(t,B.storm-.15,B.storm+.05);if(a<=0)return;c.globalAlpha=a;at(540,228,()=>{c.font='900 112px Rubik';const w=c.measureText(TX.h2).width,z=Math.min(112,112*900/w);rr(-505,-104,1010,214,30,P.hullD);rr(-505,-112,1010,210,30,P.hull);txt(TX.h1,0,-56,56,P.lamp);txt(TX.h2,0,34,z,'#fffdf4')},1+.05*(1-out(seg(t,0,.22)))+.025*Math.max(0,sin(t*7)),-.025);c.globalAlpha=1}
function frame(t){const B=BEATS[LANG];c=mainCtx;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.save();
 (t<B.out?s1:t<B.storm?s2:t<B.cut?s3:t<B.dark?s4:t<B.clock?s5:t<B.knock?s6:t<B.first?s7:t<B.second?s8:t<B.alive?s9:t<B.crew?s10:t<B.later?s11:s12)(t,B);c.restore();c.globalAlpha=1;
 const g=c.createRadialGradient(540,860,620,540,960,1250);g.addColorStop(0,'rgba(0,10,16,0)');g.addColorStop(1,'rgba(0,10,16,.5)');c.fillStyle=g;c.fillRect(0,0,W,H);hook(t,B);caption(t,B)}
