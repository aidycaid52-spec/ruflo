// Channel art for "Only One Made It Out": 1024 avatar and 2560x1440 banner (safe area 1546x423, centred).
function size(w,hh){cv.width=w;cv.height=hh;c=mainCtx;c.setTransform(1,0,0,1,0,0)}
function glow(x,y,r,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(255,217,122,${a})`);g.addColorStop(.5,`rgba(255,190,90,${a*.38})`);g.addColorStop(1,'rgba(255,190,90,0)');el(x,y,r,r,g)}
function hero(col){line([[-34,-20],[-86,-78],[-74,-150]],col,34);line([[34,-20],[86,-78],[74,-150]],col,34);el(0,-100,37,40,col);c.beginPath();c.roundRect(-52,-48,104,170,[46,46,16,16]);fill(col)}
function avatar(){size(1024,1024);c.fillStyle=grad(0,1024,'#17808f','#0a4152','#041820');c.fillRect(0,0,1024,1024);
 for(const [x,w,x2,w2]of[[400,224,170,684]]){c.globalAlpha=.3;poly([[x,-20],[x+w,-20],[x2+w2,1050],[x2,1050]],'#ffd97a');c.globalAlpha=1}
 for(const[x,y,s]of[[190,600,1.75],[834,600,1.75],[330,560,1.6],[694,560,1.6]]){at(x,y,()=>man('#0a3644'),s);c.fillStyle='#0a3644';c.fillRect(x-52*s,y+60*s,104*s,400)}
 for(const[x,y,s]of[[110,820,2.3],[914,820,2.3],[300,850,2.3],[724,850,2.3]])at(x,y,()=>man('#06222d'),s);
 glow(512,470,520,.75);at(512,590,()=>{c.save();c.shadowColor='rgba(255,170,60,.8)';c.shadowBlur=60;hero(P.lamp);c.restore();hero(P.lamp)},2.45);
 c.beginPath();c.moveTo(-10,1034);for(let x=-10;x<=1034;x+=12)c.lineTo(x,836+sin(x*.0125+.6)*22+sin(x*.03)*7);c.lineTo(1034,1034);c.closePath();fill(grad(800,1024,'#1fa0ab','#0d5a6b'));c.beginPath();for(let x=-10;x<=1034;x+=12){const y=836+sin(x*.0125+.6)*22+sin(x*.03)*7;x<0?c.moveTo(x,y):c.lineTo(x,y)}stroke('#fff1d2',20)}
function banner(){const BW=2560,BH=1440;size(BW,BH);c.fillStyle=grad(0,BH,'#1c8a98','#0b5265','#052531');c.fillRect(0,0,BW,BH);
 for(let i=0;i<9;i++){c.globalAlpha=.08;poly([[180+i*270,-20],[330+i*270,-20],[260+i*300-180,1500],[-40+i*300-180,1500]],P.foam)}c.globalAlpha=1;
 const bed=(y,col)=>{c.beginPath();c.moveTo(0,BH);for(let x=0;x<=BW;x+=20)c.lineTo(x,y+sin(x*.005)*26+sin(x*.017)*9);c.lineTo(BW,BH);c.closePath();fill(col)};
 bed(1010,'#0c3f4d');at(255,690,()=>wreck(1),.72);
 c.globalAlpha=.22;poly([[2180,742],[2300,742],[1500,1500],[700,1500]],P.lamp);c.globalAlpha=1;
 at(2320,700,()=>{c.scale(-1,1);diver(1,{aim:.45,arm:.3})},.72,-.12);bubbles(2260,620,2,12,140,420,1.3);bubbles(250,560,3,14,420,460,1.5);
 for(let i=0;i<14;i++){const x=h(i+60)*BW,y=i%2?170+h(i)*250:1000+h(i)*90;at(x,y,()=>{el(0,0,36,16,'#ffd97a');poly([[-28,0],[-62,-20],[-62,20]],'#ffd97a');el(20,-3,4,4,P.ink)},.9,0,1)}
 for(let i=0;i<120;i++){c.globalAlpha=.15+h(i)*.3;const r=1.5+h(i+4)*3;el(h(i+1)*BW,h(i+2)*BH,r,r,P.foam)}c.globalAlpha=1;bed(1120,'#08303c');
 for(let i=0;i<12;i++){const x=1280+(i-5.5)*112;if(i==7)continue;at(x,806,()=>man('#083542'),.82)}
 glow(1280+1.5*112,790,210,.85);at(1280+1.5*112,816,()=>hero(P.lamp),.74);
 const a='ONLY ONE ',b='MADE IT OUT';c.font='900 100px Rubik';const wa=c.measureText(a).width,wb=c.measureText(b).width,z=100*1440/(wa+wb),x0=1280-720;txt(a,x0,596,z,P.lamp,'left',P.ink);txt(b,x0+wa*z/100,596,z,'#fffdf4','left',P.ink)}
