// node render.cjs <story> <out.mp4> <audio.wav> | <story> sheet <out.jpg> t1 t2 ... | <story> cover <out.png>
// FONT_DIR must hold rubik-latin-900-normal.woff2 (npm @fontsource/rubik)
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process'),path=require('path');
const rd=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
(async()=>{const [st,o,a,...ts]=process.argv.slice(2),b=await chromium.launch();
const font=fs.readFileSync(path.join(process.env.FONT_DIR,'rubik-latin-900-normal.woff2')).toString('base64');
const html=`<style>@font-face{font-family:Rubik;font-weight:900;src:url(data:font/woff2;base64,${font})}</style><canvas id=c width=1080 height=1920></canvas><script>${rd('kit.js')}</script><script>${rd(st+'.js')}</script>`;
const mk=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent(html);await p.evaluate(async()=>{await document.fonts.load('900 40px Rubik');await document.fonts.ready});return p};
if(o==='cover'){const p=await mk();const d=await p.evaluate(()=>{cover();return cv.toDataURL('image/png').slice(22)});fs.writeFileSync(a,Buffer.from(d,'base64'));await b.close();return}
if(o==='sheet'){const p=await mk();const d=await p.evaluate(ts=>{const n=Math.min(6,ts.length),s=document.createElement('canvas');s.width=n*330;s.height=Math.ceil(ts.length/n)*587;const x=s.getContext('2d');ts.forEach((t,i)=>{frame(t);x.drawImage(cv,(i%n)*330,Math.floor(i/n)*587,326,580);x.fillStyle='#f0f';x.font='20px sans-serif';x.fillText(t,(i%n)*330+6,Math.floor(i/n)*587+574)});return s.toDataURL('image/jpeg',.88).slice(23)},ts.map(Number));fs.writeFileSync(a,Buffer.from(d,'base64'));await b.close();return}
const shot=(p,t)=>p.evaluate(t=>{frame(t);return cv.toDataURL('image/jpeg',.95).slice(23)},t).then(s=>Buffer.from(s,'base64'));
const ps=await Promise.all([0,1,2,3].map(mk)),N=Math.round(await ps[0].evaluate(()=>END)*30);
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',a,'-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',o],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<N;i+=4){const r=await Promise.all(ps.map((p,j)=>i+j<N?shot(p,(i+j)/30):null));for(const x of r)if(x&&!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log(o,N,'frames')})();
