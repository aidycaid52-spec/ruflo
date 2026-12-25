// Static 1080x1920 covers; text stays inside the central 4:5 area.
const CT={ru:{a1:'≈60 ЧАСОВ',a2:'НА ДНЕ ОКЕАНА',b1:'ЗАШЁЛ',b2:'В ТУАЛЕТ',b3:'ВЫШЕЛ НА ДНЕ'},en:{a1:'≈60 HOURS',a2:'UNDER THE OCEAN',b1:'WENT TO',b2:'THE TOILET',b3:'CAME OUT HERE'}};
function fit(s,x,y,w,max,col,rot=0){c.font='900 100px Rubik';const z=Math.min(max,100*w/c.measureText(s).width);at(x,y,()=>txt(s,0,0,z,col,'center',P.ink),1,rot)}
function plate(s,y,rot){at(540,y,()=>{c.font='900 100px Rubik';const z=Math.min(112,100*860/c.measureText(s).width),w=c.measureText(s).width*z/100+110;rr(-w/2,-78,w,172,30,P.ink);rr(-w/2,-90,w,170,30,P.hull);txt(s,0,0,z,'#fffdf4')},1,rot)}
function cover(kind,l){const T=CT[l],t=2.35;TX=TXT[l];c=mainCtx;c.setTransform(1,0,0,1,0,0);
 if(kind=='a'){bg('#23909e','#14687a','#0a3543');for(let i=0;i<5;i++){c.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.10)';c.fillRect(i*216,0,216,H)}
  c.fillStyle='#143c48';c.fillRect(0,0,W,150);for(let i=0;i<10;i++)rr(i*112+10,60,92,70,4,i%2?'#dcebe4':'#8fb7b4');
  const g=c.createRadialGradient(540,1010,120,540,1010,760);g.addColorStop(0,'rgba(255,205,105,.8)');g.addColorStop(1,'rgba(255,217,122,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  at(540,1035,()=>bust({mood:'shock',ly:.5,lx:-.35}),2.35);
  water(1385,t,.8);
  at(905,650,()=>{},1);
  at(300,1690,()=>diver(t,{aim:-.35,arm:-.35,hose:false}),.95,-.32);
  dark(.5,[{x:540,y:900,r:1150},{x:470,y:1585,a:-.75,spread:.3,len:900},{x:330,y:1670,r:420}],.03);
  bubbles(860,1700,t,12,240,360,1.6);
  fit(T.a1,540,345,930,220,P.lamp,-.035);plate(T.a2,540,-.035);
 }else{bg('#1591a0','#0b5265','#052531');for(let i=0;i<4;i++){c.globalAlpha=.13;poly([[250+i*170,-20],[400+i*170,-20],[620+i*260-300,1600],[310+i*260-300,1600]],P.foam)}c.globalAlpha=1;
  c.globalAlpha=.55;at(830,1130,()=>wreck(t),.95);c.globalAlpha=1;seabed(1500,'#0c3a47');
  const g=c.createRadialGradient(560,1060,100,560,1060,700);g.addColorStop(0,'rgba(255,217,122,.55)');g.addColorStop(1,'rgba(255,217,122,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<5;i++)at([90,985,150,960,60][i],[820,760,1190,1330,1010][i],()=>{el(0,0,50,24,'#ffd97a');poly([[-38,0],[-84,-28],[-84,28]],'#ffd97a');el(28,-5,6,6,P.ink)},i%2?-1:1,0,1);
  at(600,1085,()=>{rr(-235,-430,470,900,20,'#2d565c');rr(-200,-394,400,864,10,'#02141c');c.save();rr(-200,-394,400,864,10);c.clip();at(0,30,()=>{line([[-100,150],[-160,20],[-150,-130]],P.cream,54);line([[100,150],[160,20],[150,-130]],P.cream,54);el(-150,-150,34,34,P.skin);el(150,-150,34,34,P.skin);bust({mood:'shock',ly:.2})},1.18);c.restore();
   c.save();c.translate(-200,0);c.scale(-.62,1);rr(0,-394,400,864,10,P.hull);rr(40,-344,320,330,8,P.hullD);rr(40,50,320,370,8,P.hullD);el(350,14,20,20,P.lamp);c.restore();at(0,-478,()=>{rr(-135,-50,270,100,14,P.cream);txt('WC',0,3,70,P.hullD)},1,.05)},1.0);
  at(925,640,()=>{c.translate(0,190);chefHat()},.95,.4);bubbles(600,800,t,14,360,420,1.7);
  fit(T.b1,540,270,820,170,'#fffdf4',-.03);fit(T.b2,540,430,900,170,P.lamp,-.03);plate(T.b3,1575,-.03)}
 const v=c.createRadialGradient(540,960,700,540,960,1250);v.addColorStop(0,'rgba(0,10,16,0)');v.addColorStop(1,'rgba(0,10,16,.45)');c.fillStyle=v;c.fillRect(0,0,W,H)}
