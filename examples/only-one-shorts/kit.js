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
/* ---------- people ---------- */
const SK={s:'#f0bd92',d:'#cf8f63',hair:'#6b3a1e'};
function face(o={}){const m=o.mood||'calm',S=o.skin||SK.s,D=o.skinD||SK.d,HR=o.hair||SK.hair,lx=o.lx||0,ly=o.ly||0;
 el(-116,8,22,34,D);el(116,8,22,34,D);
 c.beginPath();c.moveTo(-114,-30);c.bezierCurveTo(-118,-165,118,-165,114,-30);c.bezierCurveTo(114,70,70,140,0,140);c.bezierCurveTo(-70,140,-114,70,-114,-30);fill(S);
 c.save();c.clip();el(100,46,56,150,'rgba(120,50,20,.18)');if(o.beard){c.beginPath();c.moveTo(-120,10);c.quadraticCurveTo(-84,60,-50,50);c.quadraticCurveTo(0,34,50,50);c.quadraticCurveTo(84,60,120,10);c.lineTo(120,170);c.lineTo(-120,170);fill(HR)}
 c.beginPath();c.moveTo(-125,-10);c.quadraticCurveTo(-96,-92,-30,-84);c.quadraticCurveTo(30,-60,72,-90);c.quadraticCurveTo(104,-70,125,-10);c.lineTo(130,-190);c.lineTo(-130,-190);fill(HR);
 if(o.soot){c.globalAlpha=.55;el(-62,40,40,22,'#2a1a14',-.4);el(66,-50,34,20,'#2a1a14',.3);el(30,110,30,14,'#2a1a14');c.globalAlpha=1}c.restore();
 if(!o.hat)poly([[-104,-70],[-118,-128],[-78,-120],[-74,-172],[-34,-142],[-10,-188],[18,-146],[58,-180],[66,-128],[112,-136],[104,-66]],HR);
 const big=m=='shock'||m=='fear'?1.28:1,bl=o.blink||m=='dead';
 for(const s of[-1,1]){if(bl){curve([s*24,-12],[s*48,2],[s*72,-12],'#2a1712',10)}else if(m=='joy'){el(s*48,-14,25,26,'#fff');el(s*48+lx*8,-14+ly*8,15,16,'#1a0f0c');el(s*48+lx*8+5,-21,5,5,'#fff')}
  else if(m=='flat'){el(s*48,-12,25,22,'#fff');el(s*48+lx*10,-10+ly*8,12,12,'#1a0f0c');c.fillStyle=S;c.fillRect(s*48-30,-40,60,20);line([[s*48-27,-20],[s*48+27,-20]],D,7)}
  else{el(s*48,-14,27*big,28*big,'#fff');el(s*48+lx*12,-14+ly*10,m=='shock'?9:12,m=='shock'?9:12,'#1a0f0c');el(s*48+lx*12+4,-19+ly*10,4,4,'#fff')}
  const by=m=='shock'?-76:m=='fear'?-64:m=='joy'?-66:m=='flat'?-46:-58,ti=m=='fear'?-16:0;curve([s*22,by+ti],[s*48,by-12],[s*78,by+(m=='fear'?12:5)],o.beard?'#4a2814':'#4a2814',11)}
 curve([-14,34],[2,48],[16,34],D,8);
 if(m=='shock')el(0,88,25,34,'#4a120e');
 else if(m=='fear'){c.beginPath();c.moveTo(-40,104);c.quadraticCurveTo(-44,66,0,66);c.quadraticCurveTo(44,66,40,104);c.quadraticCurveTo(0,90,-40,104);fill('#4a120e');line([[-26,78],[26,78]],'#fff',9)}
 else if(m=='joy'){c.beginPath();c.moveTo(-48,62);c.quadraticCurveTo(0,74,48,62);c.quadraticCurveTo(42,118,0,118);c.quadraticCurveTo(-42,118,-48,62);c.closePath();fill('#4a120e');c.save();c.clip();c.fillStyle='#fff';c.fillRect(-60,56,120,24);el(0,120,30,18,'#d8564a');c.restore()}
 else if(m=='flat')line([[-24,86],[24,86]],'#4a120e',9);else curve([-26,82],[0,94],[28,80],'#4a120e',9);
 if(o.hat)HATS[o.hat]()}
const HATS={
 knit(){c.beginPath();c.moveTo(-122,-66);c.quadraticCurveTo(-120,-212,0,-214);c.quadraticCurveTo(120,-212,122,-66);c.closePath();fill('#c8372b');rr(-130,-96,260,46,22,'#e8533f');for(let i=-4;i<5;i++)line([[i*27,-90],[i*27,-58]],'rgba(90,10,5,.3)',5)},
 tricorn(){rr(-150,-20,46,150,23,'#ece7da');rr(104,-20,46,150,23,'#ece7da');c.beginPath();c.moveTo(-190,-104);c.quadraticCurveTo(-90,-70,0,-64);c.quadraticCurveTo(90,-70,190,-104);c.quadraticCurveTo(120,-230,0,-236);c.quadraticCurveTo(-120,-230,-190,-104);fill('#1b2438');c.beginPath();c.moveTo(-188,-106);c.quadraticCurveTo(-90,-72,0,-66);c.quadraticCurveTo(90,-72,188,-106);stroke('#f2c14a',13);el(0,-150,20,20,'#f2c14a')},
 officer(){rr(-124,-150,248,74,20,'#2c3a4f');c.beginPath();c.ellipse(0,-152,140,44,0,0,7);fill('#38495f');rr(-122,-104,244,24,8,'#c23a2c');c.beginPath();c.moveTo(-104,-82);c.quadraticCurveTo(0,-44,104,-82);c.lineTo(104,-86);c.lineTo(-104,-86);fill('#11161f');el(0,-116,13,13,'#f2c14a')},
 pilot(){c.beginPath();c.moveTo(-128,40);c.quadraticCurveTo(-150,-196,0,-198);c.quadraticCurveTo(150,-196,128,40);c.lineTo(98,56);c.quadraticCurveTo(110,-84,0,-88);c.quadraticCurveTo(-110,-84,-98,56);c.closePath();fill('#7a4a28');for(const s of[-1,1]){el(s*46,-118,44,34,'#2b1a10');el(s*46,-118,33,24,'#9fd6dd');el(s*46-9,-126,10,6,'#fff')}},
 cap(){c.beginPath();c.moveTo(-120,-84);c.quadraticCurveTo(-130,-190,0,-192);c.quadraticCurveTo(130,-190,120,-84);c.closePath();fill('#23405a');rr(-122,-108,244,32,10,'#182c40');c.beginPath();c.moveTo(-90,-78);c.quadraticCurveTo(0,-34,90,-78);fill('#0f1c29')},
 sou(){c.beginPath();c.moveTo(-176,-54);c.quadraticCurveTo(-110,-90,-104,-120);c.quadraticCurveTo(-90,-214,0,-214);c.quadraticCurveTo(90,-214,104,-120);c.quadraticCurveTo(110,-90,176,-54);c.quadraticCurveTo(0,-104,-176,-54);fill('#f2b32b');c.beginPath();c.moveTo(-172,-55);c.quadraticCurveTo(0,-108,172,-55);stroke('#c98612',12)}};
// Full figure, origin at the hips. Limb = [upper angle, lower angle]; 0 is straight down, positive swings right.
function limb(x,y,a,l1,l2,col,w,end){const x1=x+sin(a[0])*l1,y1=y+cos(a[0])*l1,x2=x1+sin(a[1])*l2,y2=y1+cos(a[1])*l2;line([[x,y],[x1,y1],[x2,y2]],col,w);end(x2,y2,a[1])}
function person(o={}){const S=o.skin||SK.s,sh=o.shirt||'#f4ead2',shD=o.shirtD||'#d5c4a0',pt=o.pants||'#33566b',ptD=o.pantsD||'#26424f';
 const foot=(x,y,a)=>at(x,y,()=>rr(-22,-8,66,34,15,o.boot||'#1c1512'),1,-a),hd=(x,y)=>el(x,y,22,22,S);
 if(!o.sit){limb(-30,0,(o.ll||[-.2,-.05]),82,80,ptD,50,foot);limb(30,0,(o.rl||[.2,.05]),82,80,pt,50,foot)}
 if(!o.front)limb(66,-148,(o.ra||[.5,.2]),76,72,shD,42,hd);
 c.beginPath();c.roundRect(-78,-184,156,204,[56,56,26,26]);fill(sh);if(o.stripe){c.save();c.clip();for(let i=0;i<5;i++){c.fillStyle=o.stripe;c.fillRect(-90,-150+i*38,180,17)}c.restore()}if(o.coat){poly([[-78,-120],[-22,-180],[-30,24],[-88,50]],o.coat);poly([[78,-120],[22,-180],[30,24],[88,50]],o.coat);for(let i=0;i<4;i++){el(-38,-120+i*36,6,6,'#f2c14a');el(38,-120+i*36,6,6,'#f2c14a')}}rr(-78,-8,156,24,8,'#3a2417');
 rr(-24,-204,48,40,14,o.skinD||SK.d);limb(-66,-148,(o.la||[-.5,-.2]),76,72,o.coat||sh,42,hd);if(o.front)limb(66,-148,(o.ra||[.5,.2]),76,72,o.coat||sh,42,hd);
 at(0,-272,()=>face(o),.72,o.tilt||0)}
const flail=(t,k=1)=>({la:[-2.4+sin(t*13)*.5*k,-2.7+sin(t*13+1)*.7*k],ra:[2.4+sin(t*12+2)*.5*k,2.7+sin(t*12+3)*.7*k],ll:[-.7+sin(t*11)*.35*k,.2+sin(t*11+1)*.5*k],rl:[.7+sin(t*10+2)*.35*k,-.1+sin(t*10)*.5*k],front:true});
function silhouette(col){el(0,-92,34,38,col);c.beginPath();c.roundRect(-52,-46,104,140,[48,48,14,14]);fill(col)}
/* ---------- weather ---------- */
function rain(t,n=110,a=.45,ang=.32,sp=2300){c.globalAlpha=a;c.beginPath();for(let i=0;i<n;i++){const d=.6+h(i)*.8,y=((h(i+3)*2300+t*sp*d)%2300)-190,x=((h(i+7)*1700-y*ang)%1700+1700)%1700-300;c.moveTo(x,y);c.lineTo(x-ang*62*d,y+62*d)}stroke('#cfe8ec',3.4);c.globalAlpha=1}
function clouds(t,y,cols,sc=1){cols.forEach((col,j)=>{for(let i=0;i<9;i++){const x=((i*190+h(i+j*9)*80+t*(18+j*16))%1600)-250;el(x,y+j*70+h(i+j*5)*60,(170+h(i+j)*90)*sc,(84+h(i+j+3)*46)*sc,col)}})}
function bolt(x,y,len,k,seed=1){if(k<=0)return;c.globalAlpha=k;const p=[[x,y]];for(let i=1;i<9;i++)p.push([x+(h(seed+i)-.5)*190,y+len*i/8]);line(p,'rgba(255,240,180,.35)',42);line(p,'#fffbe2',13);line([p[4],[p[4][0]+120,p[4][1]+90],[p[4][0]+100,p[4][1]+230]],'#fffbe2',8);c.globalAlpha=1}
const zap=(t,a)=>t<a||t>a+.5?0:(t-a<.09?1:t-a<.14?.25:Math.max(0,1-(t-a-.14)/.36)*.8);
function flash(k,col='255,250,225'){if(k>0){c.fillStyle=`rgba(${col},${k})`;c.fillRect(-900,-900,W+1800,H+1800)}}
function sky(t,z=0,cols=['#0b2230','#16455a','#2b6f7c']){bg(...cols);if(z>0)flash(z*.5,'190,225,235');clouds(t,150,['#0f2f3f','#133b4c','#0c2836'],1.15)}
function crest(y,t,amp,col,k,sp,w=9,fo=P.foam){surf(y,t,amp,col,k,sp);c.beginPath();for(let x=-60;x<=W+60;x+=20){const v=y+sin(x*.006*k+t*1.8*sp)*amp+sin(x*.013*k-t*2.3*sp)*amp*.4;x<-59?c.moveTo(x,v):c.lineTo(x,v)}stroke(fo,w)}
const seaY=(x,y,t,amp,k=1,sp=1)=>y+sin(x*.006*k+t*1.8*sp)*amp+sin(x*.013*k-t*2.3*sp)*amp*.4;
function spray(x,y,k,n=26,s=1,col=P.foam){if(k<=0||k>=1)return;for(let i=0;i<n;i++){const a=-PI/2+(h(i)-.5)*2.5,v=(420+h(i+4)*760)*s,px=x+cos(a)*v*k,py=y+sin(a)*v*k+900*s*k*k;c.globalAlpha=1-k;el(px,py,(9+h(i+8)*20)*s*(1-k*.5),(9+h(i+8)*20)*s*(1-k*.5),col)}c.globalAlpha=1}
// The sea as a hand. Origin = wrist; grows upward. g: 0 open .. 1 closed
function waveHand(t,g,cols=['#36a3ac','#0f5a6c'],after){const G=c.createLinearGradient(0,-420,0,700);G.addColorStop(0,cols[0]);G.addColorStop(1,cols[1]);
 const fin=(x,y,a,l,w)=>{const b=a+g*1.25*(x<0?1:-1)*(Math.abs(x)>20?1:.55),x1=x+sin(a)*l*.52,y1=y-cos(a)*l*.52,x2=x1+sin(b)*l*.5,y2=y1-cos(b)*l*.5;c.beginPath();c.moveTo(x,y+40);c.lineTo(x,y);c.quadraticCurveTo(x1,y1,x2,y2);stroke(P.foam,w+16);c.beginPath();c.moveTo(x,y+60);c.lineTo(x,y);c.quadraticCurveTo(x1,y1,x2,y2);stroke(G,w);for(let i=0;i<4;i++)el(x2+(h(i+x)-.5)*56,y2+(h(i+3+x)-.5)*50+sin(t*9+i)*5,10+h(i)*13,10+h(i)*13,P.foam)};
 fin(-70,-250,-.3,270,64);fin(78,-250,.3,265,64);fin(4,-270,0,300,68);
 const thumb=()=>at(-140,-60,()=>{const a=-1+g*1.5,X=g<.5?60:6;for(const [q,w] of[[P.foam,82],[G,66]]){c.beginPath();c.moveTo(X,70);c.quadraticCurveTo(sin(a)*150-20,-cos(a)*60+20,sin(a+.5)*230,-cos(a+.5)*200);stroke(q,w)}});
 if(after)after();if(g<.5)thumb();
 c.beginPath();c.moveTo(-330,760);c.bezierCurveTo(-150,420,-190,120,-150,-130);c.quadraticCurveTo(-140,-290,0,-292);c.quadraticCurveTo(140,-290,150,-130);c.bezierCurveTo(190,120,150,420,330,760);c.closePath();stroke(P.foam,16);fill(G);
 for(let i=0;i<4;i++){c.beginPath();c.moveTo(-90+i*58,640);c.bezierCurveTo(-60+i*40,300,-100+i*62,120+sin(t*4+i)*30,-74+i*48,-120);stroke('rgba(210,245,240,.3)',11)}
 if(g>=.5)thumb()}
/* ---------- ships ---------- */
function sail(x,y,w,hh,t,col,torn){const b=26+sin(t*3+x)*9;c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x+w/2,y);c.quadraticCurveTo(x+w/2+b,y+hh*.55,x+w/2+8,y+hh);if(torn)for(let i=6;i>=0;i--)c.lineTo(x-w/2+8+i*w/7,y+hh-(i%2?h(i+x)*hh*.55:0)+sin(t*12+i)*6);else c.quadraticCurveTo(x,y+hh-26,x-w/2+8,y+hh);c.quadraticCurveTo(x-w/2+b*1.2,y+hh*.5,x-w/2,y);fill(col);c.save();c.clip();el(x-w/2,y+hh/2,w*.3,hh,'rgba(60,50,30,.16)');c.restore();line([[x-w/2-14,y],[x+w/2+14,y]],'#4a2f1c',11)}
function shipBody(t,o){const H1=o.hull||'#8a4a26',H2=o.band||'#f0b440',S=o.sail||'#f3e8cd';
 for(const [x,top,w] of[[-215,-560,170],[0,-680,220],[205,-590,180]]){line([[x,-80],[x,top]],'#5a3820',20);if(!o.bare){sail(x,top+60,w*.72,140,t,S,o.torn);sail(x,top+225,w,190,t,S,o.torn)}else{line([[x-w/2,top+90],[x+w/2,top+90]],'#5a3820',10);line([[x-w/2-10,top+250],[x+w/2+10,top+250]],'#5a3820',10)}
  c.beginPath();c.moveTo(x,top);const fl=o.flag||'#d8372b';c.lineTo(x+70,top+12+sin(t*9+x)*9);c.lineTo(x+62,top+32+sin(t*9+x+1)*9);c.lineTo(x,top+34);fill(fl);line([[x,top+40],[x-88,-80]],'rgba(30,20,12,.6)',4);line([[x,top+40],[x+88,-80]],'rgba(30,20,12,.6)',4)}
 line([[330,-120],[490,-215]],'#5a3820',17);
 c.beginPath();c.moveTo(-385,-215);c.lineTo(-300,-205);c.lineTo(-250,-128);c.lineTo(250,-112);c.lineTo(372,-148);c.quadraticCurveTo(360,30,240,96);c.lineTo(-270,96);c.quadraticCurveTo(-360,40,-385,-215);c.closePath();fill(H1);
 c.save();c.clip();c.fillStyle='rgba(0,0,0,.22)';c.fillRect(-420,40,840,80);c.fillStyle=H2;c.fillRect(-420,-88,840,40);if(!o.merchant){c.fillRect(-420,-8,840,28);for(let r=0;r<2;r++)for(let i=0;i<9;i++){rr(-272+i*62,-84+r*78,30,32,4,'#1c0f08');el(-256+i*62,-68+r*78,9,9,'#4a4038')}}else for(let i=0;i<8;i++)el(-250+i*70,-68,12,12,'#152430');c.fillStyle='rgba(255,255,255,.1)';c.fillRect(-420,-215,840,34);for(let i=0;i<5;i++)line([[-400,-40+i*32],[400,-34+i*32]],'rgba(40,15,5,.22)',4);c.restore();
 for(let i=0;i<3;i++)rr(-366+i*32,-186,22,34,4,P.lamp);el(-396,-240,17,21,P.lamp);line([[-392,-212],[-396,-224]],'#5a3820',8)}
// crack 0..1 splits her amidships
function ship(t,o={}){const k=o.crack||0;if(!k){shipBody(t,o);return}const J=[[-20,-900],[24,-420],[-34,-200],[30,-110],[-22,-30],[26,50],[-8,200]];
 for(const s of[-1,1]){c.save();c.translate(s*k*105,k*70);c.rotate(s*k*-.36);c.beginPath();J.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.lineTo(s*900,200);c.lineTo(s*900,-900);c.closePath();c.clip();shipBody(t,o);c.restore()}
 for(let i=0;i<12;i++){const a=h(i)*6.28,r=k*(120+h(i+3)*330);at(cos(a)*r,-60+sin(a)*r*.7,()=>rr(-26,-6,52,13,3,i%2?'#8a4a26':'#5a3820'),1,t*3+i)}}
function rowboat(t,o={}){if(o.back)o.back();c.beginPath();c.moveTo(-230,-70);c.quadraticCurveTo(0,-34,230,-78);c.quadraticCurveTo(190,70,96,78);c.lineTo(-100,78);c.quadraticCurveTo(-190,64,-230,-70);c.closePath();fill(o.col||'#b3662f');c.save();c.clip();c.fillStyle='rgba(0,0,0,.2)';c.fillRect(-240,28,480,60);line([[-240,-10],[240,-14]],'rgba(60,24,8,.4)',7);line([[-240,-44],[240,-50]],o.trim||'#f3e0b5',15);c.restore()}
/* ---------- type ---------- */
function plate(a,b,k,o={}){if(k<=0)return;at(540,o.y||236,()=>{c.font='900 112px Rubik';const w=c.measureText(b).width,z=Math.min(116,112*910/w);rr(-505,-104,1010,216,30,o.d||P.hullD);rr(-505,-114,1010,212,30,o.c||P.hull);txt(a,0,-57,56,P.lamp);txt(b,0,33,z,'#fffdf4')},Math.max(.01,k),-.025)}
function tag(s,x,y,k,sz=58,col=P.lamp){if(k<=0)return;at(x,y,()=>{c.font=`900 ${sz}px Rubik`;const w=c.measureText(s).width+64;rr(-w/2,-sz*.8+7,w,sz*1.6,18,'rgba(0,0,0,.35)');rr(-w/2,-sz*.8,w,sz*1.6,18,col);txt(s,0,3,sz,P.ink)},Math.max(.01,back(cl(k))),-.03)}
function stamp(s,x,y,sz,k,col='#fffdf4'){if(k<=0)return;at(x,y,()=>{c.globalAlpha=cl(k*3);let z=sz;c.font=`900 ${z}px Rubik`;const w=c.measureText(s).width;if(w>980)z*=980/w;txt(s,0,0,z,col,'center',P.ink);c.globalAlpha=1},1+1.4*(1-out(cl(k))),-.035)}
function burst(t,a='#f0a63a',b='#e2682f',d='#8c2b1a'){bg(a,b,d);at(540,900,()=>{for(let i=0;i<14;i+=2){const q=i/14*PI*2+t*.25,r=q+PI/7;poly([[0,0],[cos(q)*1700,sin(q)*1700],[cos(r)*1700,sin(r)*1700]],'rgba(255,228,150,.24)')}})}
function glow(x,y,r,col='255,217,122',a=.6){const G=c.createRadialGradient(x,y,0,x,y,r);G.addColorStop(0,`rgba(${col},${a})`);G.addColorStop(1,`rgba(${col},0)`);el(x,y,r,r,G)}
function paper(){bg('#ecd9ad','#e2c88f','#c9a566');for(let i=0;i<60;i++){c.globalAlpha=.07;el(h(i)*W,h(i+60)*H,30+h(i+9)*120,20+h(i+5)*70,'#6b4315')}c.globalAlpha=1;c.strokeStyle='rgba(107,67,21,.22)';c.lineWidth=3;for(let i=1;i<6;i++){line([[i*180,0],[i*180,H]],'rgba(107,67,21,.16)',3);line([[0,i*320],[W,i*320]],'rgba(107,67,21,.16)',3)}}
const shake=(t,a,p,d=6)=>{const k=t<a?0:p*Math.exp(-(t-a)*d);return[sin(t*95)*k,cos(t*83)*k]};
const cam=(x,y,s,f,r=0)=>at(540,960,()=>{c.translate(-x,-y);f()},s,r);
/* ---------- captions + master ---------- */
function caps(){const L=RAW.split('|').map(s=>{const w=s.trim().split(/\s+/).map(x=>{const i=x.lastIndexOf('@');return{t:x.slice(0,i).replace(/_/g,' '),s:+x.slice(i+1)}});return{w,s:w[0].s}});return L.map((q,i)=>({...q,e:Math.min(L[i+1]?L[i+1].s:99,q.w[q.w.length-1].s+1.25)}))}
let CAP;function caption(t){CAP=CAP||caps();if((typeof MUTE!='undefined')&&MUTE.some(([a,b])=>t>=a&&t<b))return;const q=CAP.find(x=>t>=x.s-.04&&t<x.e-.04);if(!q)return;let z=94;c.font=`900 ${z}px Rubik`;const sp=26,full=q.w.map(w=>w.t.toUpperCase());let ws=full.map(w=>c.measureText(w).width),tot=ws.reduce((a,b)=>a+b)+sp*(ws.length-1);if(tot>950){const r=950/tot;z*=r;ws=ws.map(w=>w*r);tot=950}
 at(540,1420,()=>{let x=-tot/2;q.w.forEach((w,i)=>{const on=t>=w.s-.04&&(i==q.w.length-1||t<q.w[i+1].s-.04);at(x+ws[i]/2,0,()=>txt(full[i],0,0,z,on?P.lamp:'#fffdf4','center','#041820'),on?1.06:1);x+=ws[i]+sp})},.88+.12*back(seg(t,q.s-.04,q.s+.12)))}
function frame(t){c=mainCtx;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.clearRect(0,0,W,H);
 let i=SCENES.length-1;while(i&&t<SCENES[i][0])i--;const [a,f,fl]=SCENES[i],b=SCENES[i+1]?SCENES[i+1][0]:END,k=i?Math.exp(-(t-a)*13):0;
 c.save();c.translate(540,960);const z=1+.07*k;c.scale(z,z);c.translate(-540,-960);f(t,t-a,seg(t,a,b));c.restore();c.globalAlpha=1;
 if(i&&fl!==0&&t-a<.1)flash(.45*(1-(t-a)/.1));
 const g=c.createRadialGradient(540,860,620,540,960,1250);g.addColorStop(0,'rgba(0,10,16,0)');g.addColorStop(1,'rgba(0,10,16,.55)');c.fillStyle=g;c.fillRect(0,0,W,H);if(typeof overlay=='function')overlay(t);caption(t)}
