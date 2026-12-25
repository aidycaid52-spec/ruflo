// Thomas Atkins, HMS Mary, Great Storm of November 1703.
const END=43.1;
const RAW=`This@.27 sailor@.36|was@.8 shipwrecked@1 twice...@1.44|in@2.24 one@2.48 night!@2.72|November,@3.76 1703.@4.48|One@5.96 of@6.08 the@6.24|worst@6.4 storms@6.84|in@7.12 British@7.36 history@7.72|slams@8.08 his@8.56 warship,@8.72|the@9.36 Mary,@9.64|onto@10 a@10.32 sandbank.@10.56|She's@11.4 breaking@11.76 apart.@12|His@12.88 admiral@13.04 climbs@13.48|onto@13.84 a@14.08 floating@14.36|piece@14.64 of@14.8 the@14.88 deck...@15.08|and@15.56 a@15.68 wave@16|takes@16.32 him.@16.56|Then@17.32 a@17.56 wave@17.68|grabs@17.92 Thomas@18.24 Atkins.@18.64|It@19.52 throws@19.76 him@20.04|through@20.28 the@20.48 dark...@20.68|and@21.2 drops@21.44 him@21.64|on@21.76 the@21.84 deck@22.04|of@22.2 another@22.32 ship!@22.88|Saved?@23.68|No.@24.56|Minutes@25.36 later...@25.6|that@26.36 ship@26.56 is@26.72|breaking@27 up@27.2 too!@27.52|One@28.24 more@28.4 wave.@28.64|It@29.32 rips@29.52 him@29.8|off@30.04 the@30.2 deck...@30.32|and@30.88 drops@31.12 him@31.36|into@31.52 a@31.68|small@32 boat.@32.32|He's@32.94 alive!@33.36|Almost@34.36 two@34.68 hundred@34.84|and@35.16 seventy@35.36 men@35.76|went@36.12 down@36.36|with@36.52 the@36.64 Mary.@36.88|Only@37.64 one@37.92|made@38.16 it@38.32 out.@38.48|So...@39.2|was@39.95 the@40.08 sea@40.28|trying@40.52 to@40.72|kill@40.88 him?@41.16|Or@41.76 save@41.92 him?@42.28`;
const MUTE=[[23.6,25.3],[32.88,34.3]];
const TOM={hair:'#7a3f1c',shirt:'#f6eedb',shirtD:'#d8c9a6',stripe:'#3d7fa0',pants:'#8a6a45',pantsD:'#6d5233',hat:'knit'};
const NIGHT=['#081a28','#123a4c','#1f5a69'];
const MARY={},CASTLE={hull:'#3e4c58',band:'#d9d2bd',flag:'#2f6fb0',sail:'#d9dfdc'};
function storm(t,z=0){sky(t,z,NIGHT)}

function hookScene(t){const z=Math.max(zap(t,.02),zap(t,1.44));storm(t,z);bolt(250,-40,760,zap(t,.02),3);bolt(860,-40,700,zap(t,1.44),8);
 const [sx,sy]=shake(t,.05,24),[ex,ey]=shake(t,1.46,34);c.save();c.translate(sx+ex,sy+ey);
 at(250,900+sin(t*2)*16,()=>ship(t,{...MARY,torn:1,crack:.25+.75*out(seg(t,0,.9))}),.62,-.2);
 at(900,960+cos(t*2)*16,()=>ship(t,{...CASTLE,torn:t>1.44,crack:.9*out(seg(t,1.44,2.3))}),.62,.12);
 crest(1130,t,40,'#0f6474',1,1.4,10);
 const k=seg(t,-.35,3.7),x=mix(330,700,k),y=1075-sin(k*PI)*130+sin(t*6)*8;
 glow(x,y-60,520,'255,240,190',.35);
 at(x,y,()=>person({...TOM,...flail(t),mood:t>1.44?'shock':'fear',lx:sin(t*2),tilt:sin(t*7)*.08}),1.4,sin(t*2.6)*.35);
 at(300+k*200,1440,()=>waveHand(t,.25+.12*sin(t*3)),1.02,.18);
 crest(1330,t+3,46,'#0b4c5e',1.2,1.5,11);crest(1530,t+5,50,'#073546',1,1.3,10);c.restore();rain(t);flash(z*.25)}

function mapScene(t,u){paper();const z=1+.06*u;at(540,960,()=>{c.scale(z,z);c.translate(-540,-960);
 c.fillStyle='#8fc3bd';c.beginPath();c.moveTo(610,-100);c.bezierCurveTo(560,240,700,420,640,560);c.bezierCurveTo(700,640,860,640,850,760);c.bezierCurveTo(830,900,850,960,740,1040);c.bezierCurveTo(560,1130,300,1160,-100,1210);c.lineTo(-100,2100);c.lineTo(1300,2100);c.lineTo(1300,-100);c.closePath();c.fill();stroke('#7a5426',9);
 txt('ENGLAND',300,690,92,'#7a5426');for(let i=0;i<14;i++){const x=h(i)*1000+60,y=1180+h(i+4)*560;curve([x,y],[x+24,y-20],[x+48,y],'rgba(60,110,110,.5)',6)}
 for(let i=0;i<3;i++)el(935+i*22,760+i*66,38,52-i*6,'#e9cf8e',.4);line([[905,725],[975,795]],'#c8311d',20);line([[975,725],[905,795]],'#c8311d',20);
 // the storm sweeps in from the west
 const q=io(seg(u,.05,1.9)),X=mix(-260,690,q),Y=mix(1240,800,q);at(X,Y,()=>{for(let a=0;a<3;a++){c.beginPath();for(let i=0;i<46;i++){const r=20+i*7.4,g=i*.17+a*2.09;i?c.lineTo(cos(g)*r,sin(g)*r):c.moveTo(cos(g)*r,sin(g)*r)}stroke('rgba(28,42,58,.82)',46)}el(0,0,30,30,'#ecd9ad')},1.05+.12*sin(t*5),-t*3.4)});
 stamp('NOV 1703',540,360,210,seg(t,4.4,4.62));rain(t,40,.25)}

function fleetScene(t){const z=Math.max(zap(t,6.02),zap(t,6.9),zap(t,7.5));storm(t,z);bolt(220,-40,760,zap(t,6.02),61);bolt(860,-40,820,zap(t,6.9),66);bolt(480,-40,700,zap(t,7.5),73);const [sx,sy]=shake(t,6.9,20);c.save();c.translate(sx,sy);
 const F=[[190,900,.3,0],[560,850,.26,2],[900,920,.32,4]],G=[[330,1130,.46,1],[830,1170,.5,3]];
 F.forEach(([x,y,s,p])=>at(x+sin(t*1.4+p)*30,y+sin(t*2.4+p)*46,()=>ship(t+p,p==2?CASTLE:MARY),s,sin(t*2.1+p)*.34));crest(940,t,58,'#17707e',1.2,1.6,10);
 G.forEach(([x,y,s,p])=>at(x+(t-6)*30,y+sin(t*2.6+p)*62,()=>ship(t+p,p==3?{...CASTLE,torn:1}:{...MARY,torn:1}),s,sin(t*2.3+p)*.36));crest(1230,t+2,66,'#0f5668',1,1.7,12);crest(1470,t+4,56,'#083a4b',1.1,1.5,10);c.restore();rain(t,170,.5,.6,2900);flash(z*.35);stamp('THE GREAT STORM',540,330,126,seg(t,6.38,6.55),P.lamp)}

function wreckScene(t,u){const hit=10.6,z=Math.max(zap(t,8.1),zap(t,hit),zap(t,12));storm(t,z);bolt(860,-40,650,zap(t,hit),5);bolt(180,-40,620,zap(t,12),12);const [sx,sy]=shake(t,hit,46,4.5),[a,b]=shake(t,12,22);
 cam(540,960,1.02+.05*seg(t,8,12.8),()=>{c.translate(sx+a,sy+b);const q=inn(seg(t,8,hit)),x=mix(180,520,q),up=t<hit?-sin(q*PI)*240:0,rot=t<hit?mix(-.3,.16,q)+sin(t*4)*.05:.13+sin(t*3)*.015;
 crest(1010,t,70,'#17707e',.8,1.3,12);at(x,975+up,()=>ship(t,{...MARY,torn:1,crack:out(seg(t,11.85,12.75))*.95}),1.02,rot);
 c.beginPath();c.moveTo(200,1290);c.quadraticCurveTo(640,960,1240,1190);c.lineTo(1240,1500);c.lineTo(200,1500);c.closePath();fill('#c9a45f');c.beginPath();c.moveTo(280,1240);c.quadraticCurveTo(640,985,1200,1180);stroke('#ecd08c',16);
 spray(600,1080,seg(t,hit,hit+1.1),40,1.35);crest(1230,t+2,54,'#0f5668',1,1.6,12);crest(1460,t+4,50,'#083a4b',1.1,1.4,10)});
 tag('H.M.S. MARY',540,215,seg(t,9.5,9.7)*(1-seg(t,12.7,12.8)),76);rain(t);flash(z*.3)}

function admiralScene(t){const wv=inn(seg(t,15,16.5)),gone=t>16.42,z=zap(t,13);storm(t,z);
 crest(880,t,50,'#17707e',.8,1.2,11);
 at(560+sin(t)*20,1080+sin(t*2.4)*24+(gone?60:0),()=>{for(let i=0;i<5;i++)rr(-290+i*8,-20+i*22,570-i*20,26,6,i%2?'#8a4a26':'#a55c31');rr(-270,-120,24,110,5,'#5a3820');rr(230,-130,24,120,5,'#5a3820');line([[-260,-110],[-90,-100]],'#5a3820',16);
  if(!gone){const cl2=out(seg(t,12.9,13.9));at(0,mix(60,-172,cl2),()=>person({hat:'tricorn',hair:'#ece7da',coat:'#26365c',shirt:'#f6eedb',pants:'#efe6cf',pantsD:'#cdbf9d',mood:t>15.3?'shock':'fear',lx:t>15.2?1:sin(t*3),la:[-1.2+sin(t*5)*.3,-1.8],ra:[1.2-sin(t*5)*.3,1.9],front:true}),1.05,sin(t*3)*.07)}},1.25,sin(t*2)*.07);
 if(wv>0){const X=mix(1650,180,wv);c.beginPath();c.moveTo(X+1800,1600);c.lineTo(X+1800,430);c.lineTo(X+260,430);c.bezierCurveTo(X-60,360,X-210,520,X-230,690);c.bezierCurveTo(X-150,600,X-60,640,X-90,820);c.bezierCurveTo(X-130,1050,X-200,1240,X-420,1330);c.lineTo(X-420,1600);c.closePath();fill(grad(400,1500,'#4fc0c0','#0f5a6c'));c.beginPath();c.moveTo(X+1800,430);c.lineTo(X+260,430);c.bezierCurveTo(X-60,360,X-210,520,X-230,690);stroke(P.foam,34);for(let i=0;i<14;i++)el(X-230+h(i)*300,470+h(i+4)*260+sin(t*9+i)*12,14+h(i)*26,14+h(i)*26,P.foam)}
 if(gone){spray(500,980,seg(t,16.42,17.6),40,1.2);at(430+sin(t*2)*20,1190+sin(t*4)*12,()=>{c.beginPath();c.moveTo(-150,0);c.quadraticCurveTo(0,40,150,0);c.quadraticCurveTo(90,-110,0,-112);c.quadraticCurveTo(-90,-110,-150,0);fill('#1b2438');c.beginPath();c.moveTo(-150,0);c.quadraticCurveTo(0,40,150,0);stroke('#f2c14a',12)},1,.2)}
 crest(1210,t+2,48,'#0f5668',1,1.6,12);crest(1440,t+4,50,'#083a4b',1.1,1.4,10);tag('THE ADMIRAL',540,215,seg(t,13.05,13.25)*(t<16.3),72);rain(t);flash(z*.3)}

function grabScene(t){const g=out(seg(t,17.85,18.1)),th=seg(t,19.45,19.85),z=zap(t,17.9);storm(t,z);bolt(850,-40,700,z,21);const [sx,sy]=shake(t,17.92,30);c.save();c.translate(sx,sy);crest(1060,t,60,'#17707e',.8,1.3,12);
 const rise=out(seg(t,17.1,17.8)),x=540+(th>0?-190*sin(th*PI*.5):sin(t*2.2)*26),y=mix(1600,1130,rise)-(t>18.1?70*io(seg(t,18.1,19.2)):0);
 at(x,y,()=>waveHand(t,mix(.02,1,g)*(1-.9*seg(t,19.72,19.85)),['#46b8bb','#0f5a6c'],()=>at(0,-130,()=>person({...TOM,...flail(t,.8),ll:[-.3,.2],rl:[.3,-.1],mood:t<17.85?'fear':'shock',lx:sin(t*4)}),.98,sin(t*5)*.06)),1.28,th?-.4*sin(th*PI*.5):sin(t*2.2)*.05);
 spray(x,y+260,seg(t,17.2,18.3),30,1.1);crest(1290,t+2,54,'#0f5668',1,1.6,12);crest(1500,t+4,50,'#083a4b',1.1,1.4,10);c.restore();tag('THOMAS ATKINS',540,200,seg(t,18.24,18.44),80);rain(t);flash(z*.3)}

function flyScene(t){const land=22.04,z=Math.max(zap(t,20.65),0);
 if(t<21.25){const k=seg(t,19.8,21.25);bg('#050f1a','#0b2434','#14394a');clouds(t*9,220,['#0b2434','#0e2b3c'],1.2);flash(z*.6,'190,225,235');bolt(230,-40,900,z,31);for(let i=0;i<34;i++){const y=(h(i+3)*2200-t*900*(1+h(i))%2200+4400)%2200-100,x=((h(i)*1500-t*1900)%1500+1500)%1500-200;line([[x,y],[x+170,y-40]],'rgba(191,230,222,.4)',5)}
  at(mix(260,800,k),mix(1050,760,sin(k*PI*.62)),()=>person({...TOM,...flail(t),mood:'shock'}),1.35,-.6+k*7.4);
  for(let i=0;i<9;i++)el(mix(260,800,k)-90-i*38,mix(1050,760,sin(k*PI*.62))+60+i*22+sin(t*20+i)*14,18-i*1.6,18-i*1.6,P.foam);rain(t);return}
 // on deck of the Stirling Castle
 const [sx,sy]=shake(t,land,40,5);storm(t,zap(t,land));c.save();c.translate(sx,sy);crest(900,t,46,'#17707e',.8,1.2,10);
 line([[830,1300],[830,-60]],'#4a3222',62);sail(790,240,640,430,t,'#d9dfdc',1);
 for(let i=0;i<7;i++)rr(20+i*170,960,26,170,6,'#6b7884');rr(-60,930,1300,40,8,'#8a97a1');c.fillStyle='#7d5a3a';c.fillRect(-90,1120,1300,900);for(let i=0;i<9;i++)line([[540+(i-4)*150,1120],[540+(i-4)*330,1960]],'rgba(40,20,8,.45)',8);c.fillStyle='#5c6a75';c.fillRect(-90,1100,1300,30);
 const f=seg(t,21.25,land),s=t-land;if(f<1)at(mix(200,470,f),mix(-260,1230,inn(f)),()=>person({...TOM,...flail(t),mood:'shock'}),1.15,mix(-3.6,0,f));
 else{const sq=1-.32*Math.exp(-s*9)*cos(s*22);at(470,1262,()=>person({...TOM,mood:s<.75?'dead':'shock',lx:cl(s*2-1.2,-1,1),la:[-.9,-.25],ra:[.9,.25],ll:[-1.35,-1.5],rl:[1.35,1.5],front:true}),1.3,0,1.3*sq);spray(470,1270,seg(t,land,land+.8),22,.8);if(s<.9)for(let i=0;i<5;i++){const a=t*6+i*1.256;at(470+cos(a)*150,860+sin(a)*34,()=>poly([...Array(10)].map((_,j)=>{const r=j%2?11:26;return[sin(j*PI/5)*r,-cos(j*PI/5)*r]}),P.lamp))}}
 c.restore();tag('H.M.S. STIRLING CASTLE',540,215,seg(t,22.3,22.5),66,'#d9dfdc');rain(t,70,.35)}

function savedScene(t){const no=t>24.5,q=no?Math.sin(Math.min(1,(t-24.5)*4)*PI/2):0,z=zap(t,24.5);bg('#1c4c5c','#133643','#0a1f2a');flash(z*.5,'190,225,235');clouds(t,160,['#123645','#164152'],1.1);c.save();c.translate(540,960);c.rotate(q*.19+(no?sin(t*30)*.012:0));c.translate(-540,-960);
 for(let i=0;i<9;i++)rr(-120+i*170,900,26,170,6,'#6b7884');rr(-300,868,1700,42,8,'#8a97a1');c.fillStyle='#7d5a3a';c.fillRect(-500,1060,2100,1400);
 if(!no)glow(540,900,640,'255,217,122',.45);at(540,1010,()=>{poly([[-350,960],[-250,250],[-90,170],[90,170],[250,250],[350,960]],'#f6eedb');c.save();c.beginPath();c.moveTo(-350,960);c.lineTo(-250,250);c.lineTo(-90,170);c.lineTo(90,170);c.lineTo(250,250);c.lineTo(350,960);c.closePath();c.clip();c.fillStyle='#3d7fa0';for(let i=0;i<12;i++)c.fillRect(-380,210+i*62,760,28);c.restore();rr(-46,110,92,90,26,SK.d);face({hair:TOM.hair,hat:'knit',mood:no?'flat':'joy',lx:no?1:0,ly:no?.3:0})},1.5,no?-.1:sin(t*5)*.04);c.restore();
 stamp(no?'NO.':'SAVED?',540,380,no?330:230,seg(t,no?24.5:23.64,no?24.66:23.8),no?'#ff6a4d':'#fffdf4');rain(t,60,.35);flash(z*.2)}

function castleScene(t){const hit=27,z=Math.max(zap(t,25.4),zap(t,hit));storm(t,z);bolt(200,-40,700,zap(t,hit),44);bolt(880,-40,600,zap(t,25.4),51);const[sx,sy]=shake(t,hit,48,4.5);cam(540,960,1.02+.03*seg(t,25,28),()=>{c.translate(sx,sy);crest(1010,t,66,'#17707e',.8,1.3,12);
 at(530,1000,()=>{const k=out(seg(t,hit,28.1));ship(t,{...CASTLE,torn:1,crack:k});if(k<.2)at(120,-200,()=>person({...TOM,...flail(t,.5),mood:'fear'}),.42)},1.06,-.1+sin(t*2.4)*.05);
 c.beginPath();c.moveTo(-160,1190);c.quadraticCurveTo(460,1000,900,1290);c.lineTo(900,1500);c.lineTo(-160,1500);c.closePath();fill('#c9a45f');spray(480,1080,seg(t,hit,hit+1),40,1.35);crest(1240,t+2,54,'#0f5668',1,1.6,12);crest(1460,t+4,50,'#083a4b',1.1,1.4,10)});stamp('SHIPWRECK #2',540,340,140,seg(t,27.1,27.3),P.lamp);rain(t);flash(z*.3)}

function ripScene(t){const z=zap(t,29.45);
 if(t<30.85){storm(t,z);const w=io(seg(t,28.2,29.4)),[sx,sy]=shake(t,29.5,34);c.save();c.translate(sx,sy);
  c.beginPath();const T=mix(980,330,w);c.moveTo(-60,1500);for(let x=-60;x<=1140;x+=20)c.lineTo(x,T+sin(x*.007+t*2)*46+Math.pow((x-540)/540,2)*120);c.lineTo(1140,1500);c.closePath();fill(grad(T,1400,'#4fc0c0','#0f5a6c','#083a4b'));c.beginPath();for(let x=-60;x<=1140;x+=20){const y=T+sin(x*.007+t*2)*46+Math.pow((x-540)/540,2)*120;x<-50?c.moveTo(x,y):c.lineTo(x,y)}stroke(P.foam,30);for(let i=0;i<22;i++)el(h(i)*W,T+40+h(i+7)*90+sin(t*8+i)*14,12+h(i)*22,12+h(i)*22,P.foam);
  const r=seg(t,29.5,30.75),x=540-r*120,y=1120-sin(r*PI*.55)*560;at(540,1290,()=>{for(let i=0;i<6;i++)rr(-420+i*12,-60+i*26,840-i*24,30,6,i%2?'#4d5b67':'#5f6f7c')},1,-.12-r*.3);
  if(r>0)at(x+10,y+170,()=>waveHand(t,.85),.95,-.12);at(x,y,()=>person({...TOM,...flail(t,r?1:.4),mood:'shock',ly:r?1:-1}),1.05,-r*1.1);crest(1330,t+2,54,'#0b4c5e',1,1.6,12);crest(1520,t+4,50,'#083a4b',1.1,1.4,10);c.restore();rain(t);flash(z*.3);return}
 // the drop into the boat
 const land=32.28,f=inn(seg(t,30.95,land)),s=t-land,[sx,sy]=shake(t,land,24);storm(t,0);c.save();c.translate(sx,sy);crest(1010,t,48,'#17707e',.8,1.2,11);const by=1190+sin(t*2.6)*18+(s>0?70*Math.exp(-s*4)*sin(s*16):0);
 glow(540,by-60,480,'255,217,122',.32);const px=mix(330,540,f),py=mix(-420,by-60,f);
 at(540,by,()=>rowboat(t,{back:()=>{if(s>0)at(0,-60,()=>person({...TOM,...flail(t,.4),sit:1,mood:'shock'}),.95)}}),1.35,sin(t*2)*.05);
 if(s<=0){at(px,py,()=>person({...TOM,...flail(t),mood:'shock',ly:1}),1.2,mix(-4.2,0,f));for(let i=1;i<6;i++)line([[px-120+i*44,py-430-h(i)*90],[px-120+i*44,py-640-h(i)*160]],'rgba(230,250,248,.5)',8);el(540,by+20,mix(20,170,f),mix(4,26,f),'rgba(2,20,28,.35)')}
 spray(540,by-10,seg(t,land,land+.9),36,1.15);crest(1330,t+2,46,'#0f5668',1,1.6,12);crest(1520,t+4,50,'#083a4b',1.1,1.4,10);c.restore();rain(t,90,.4)}

function aliveScene(t){burst(t);const p=back(seg(t,32.9,33.2));at(540,mix(1700,1240,p)-Math.abs(sin(t*8))*22,()=>rowboat(t,{back:()=>at(0,-60,()=>person({...TOM,la:[-2.7+sin(t*14)*.2,-2.9],ra:[2.7-sin(t*14)*.2,2.9],front:true,sit:1,mood:'joy'}),1.12)}),1.45,sin(t*4)*.04);crest(1300,t,30,'#1c8d99',1,1.4,12);crest(1500,t+2,30,'#0f5a6c',1,1.4,10);stamp("HE'S ALIVE!",540,330,190,seg(t,33.2,33.4),P.cream)}

function countScene(t){bg('#0a3b4a','#062833','#041820');snow(t,50,.25);const one=37.7;for(let i=0;i<270;i++){const x=108+(i%15)*61.7,y=430+Math.floor(i/15)*48,me=i==142,d=34.6+h(i)*2.9,on=back(seg(t,34.35+i*.0012,34.55+i*.0012)),o=seg(t,d,d+.3);if(on<=0)continue;const g=me?io(seg(t,one,one+.35)):0;if(me)continue;at(x,y+o*26,()=>{c.globalAlpha=1-o*.9;silhouette(P.cream);c.globalAlpha=1},on*.165)}
 const g=io(seg(t,one,one+.4)),q=142,x=108+(q%15)*61.7,y=430+Math.floor(q/15)*48;at(mix(x,540,g),mix(y,900,g),()=>{if(g>0)glow(0,0,330,'255,217,122',.6*g);silhouette(g>.4?P.lamp:P.cream)},back(seg(t,34.5,34.7))*mix(.165,1.5,g));
 stamp(t<one?'≈ 270 MEN':'ONLY 1',540,290,t<one?150:210,t<one?seg(t,34.7,34.9):seg(t,one,one+.18),t<one?'#fffdf4':P.lamp)}

function endScene(t,u){const s=seg(t,41.7,42.1),bad=1-s;bg(...(s>.5?['#f7b267','#f08a5d','#7ec4bf']:NIGHT));if(s<=.5)clouds(t,150,['#0f2f3f','#133b4c'],1.1);else{glow(540,620,620,'255,245,200',.9);el(540,620,120,120,'#fff3c4')}
 const w=s>.5?['#5fd0c8','#1f8c9b']:['#36a3ac','#0f5a6c'];crest(1120,t,34,s>.5?'#46b3b3':'#17707e',.8,1,10);
 const g=mix(.35+.2*sin(t*6),.08,s);at(540,1290+sin(t*2)*14,()=>waveHand(t,g,w,()=>at(0,-330,()=>rowboat(t,{back:()=>at(0,-50,()=>person({...TOM,la:[-.5,-.2],ra:s>.5?[2.5+sin(t*9)*.25,2.8]:[.5,.2],front:true,sit:1,mood:s>.5?'joy':'fear',ly:s>.5?0:1}),.72)}),.95,sin(t*2)*.04)),1.32);
 crest(1390,t+2,38,s>.5?'#2c9aa3':'#0f5668',1,1.2,11);crest(1520,t+4,40,s>.5?'#1b7a88':'#083a4b',1.1,1.1,10);if(s<=.5)rain(t,90,.4);flash(s>0&&s<1?sin(s*PI)*.8:0);
 stamp(s>.5?'SAVE HIM?':'KILL HIM?',540,270,170,s>.5?seg(t,41.9,42.1):seg(t,40.85,41.03),s>.5?P.lamp:'#ff6a4d')}

const SCENES=[[0,hookScene],[3.66,mapScene],[5.93,fleetScene],[7.98,wreckScene],[12.84,admiralScene],[17.2,grabScene],[19.85,flyScene],[23.58,savedScene],[25.28,castleScene],[28.18,ripScene],[32.9,aliveScene],[34.3,countScene],[39.15,endScene]];
function overlay(t){plate('2 SHIPWRECKS','1 NIGHT',1-seg(t,3.4,3.6))}
function cover(){frame(1.62);c.setTransform(1,0,0,1,0,0);hookCover()}
function hookCover(){storm(1.6,1);bolt(540,-40,560,1,8);at(230,1010,()=>ship(1.6,{...MARY,torn:1,crack:.9}),.72,-.22);at(900,1040,()=>ship(1.6,{...CASTLE,torn:1,crack:.7}),.68,.14);crest(1180,1,40,'#0f6474',1,1,12);at(540,1600,()=>waveHand(1,.3,['#46b8bb','#0f5a6c'],()=>{}),1.4);glow(540,900,560,'255,240,190',.45);at(540,1240,()=>person({...TOM,...flail(.4),mood:'shock'}),1.75,.12);crest(1560,3,46,'#0b4c5e',1.2,1,12);rain(1.6,90,.4);txt('SHIPWRECKED',540,230,124,'#fffdf4','center',P.ink);txt('TWICE',540,410,250,P.lamp,'center',P.ink);tag('IN ONE NIGHT',540,1680,1,104,P.hull)}
