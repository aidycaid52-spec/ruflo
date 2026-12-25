// node render.js <ru|en> <out.mp4|-> [audio.wav] | node render.js <lang> sheet <out-prefix> t1 t2 ...
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process'),path=require('path');
const {BEATS}=require('./words.cjs');const FD=process.env.FONT_DIR;
(async()=>{const [lang,o,a,...ts]=process.argv.slice(2);const b64=f=>fs.readFileSync(path.join(FD,f)).toString('base64');
const b=await chromium.launch();
const html=`<style>@font-face{font-family:Rubik;font-weight:900;src:url(data:font/woff2;base64,${b64('rubik-cyrillic-900-normal.woff2')});unicode-range:U+0400-04FF}@font-face{font-family:Rubik;font-weight:900;src:url(data:font/woff2;base64,${b64('rubik-latin-900-normal.woff2')});unicode-range:U+0000-00FF,U+2248}</style><canvas id=c width=1080 height=1920></canvas><script>${fs.readFileSync(__dirname+'/words.cjs')}</script><script>${fs.readFileSync(__dirname+'/scene.js')}</script><script>${fs.readFileSync(__dirname+'/covers.js')}</script><script>${fs.readFileSync(__dirname+'/channel.js')}</script>`;
const mk=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.setContent(html);await p.evaluate(async l=>{await document.fonts.load('900 40px Rubik','Aя');await document.fonts.ready;setLang(l)},lang);return p};
const shot=(p,t)=>p.evaluate(t=>{frame(t);return cv.toDataURL('image/jpeg',.95).slice(23)},t).then(s=>Buffer.from(s,'base64'));
if(o==='sheet'){const p=await mk();for(const t of ts)fs.writeFileSync(`${a}_${String(t).padStart(5,'0')}.jpg`,await shot(p,+t));await b.close();return}
if(o==='channel'){const p=await mk();for(const k of['avatar','banner']){const d=await p.evaluate(k=>{k=='avatar'?avatar():banner();return cv.toDataURL('image/png').slice(22)},k);fs.writeFileSync(`channel-${k}.png`,Buffer.from(d,'base64'))}await b.close();return}
if(o==='cover'){const p=await mk();for(const k of['a','b']){const d=await p.evaluate(([k,l])=>{cover(k,l);return cv.toDataURL('image/png').slice(22)},[k,lang]);fs.writeFileSync(`cover-${k}-${lang}.png`,Buffer.from(d,'base64'))}await b.close();return}
const N=Math.round(BEATS[lang].end*30),ps=await Promise.all([0,1,2,3].map(mk));
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-i',a,'-c:v','libx264','-preset','slow','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',o],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<N;i+=4){const r=await Promise.all(ps.map((p,j)=>i+j<N?shot(p,(i+j)/30):null));for(const x of r)if(x&&!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log(o,N,'frames')})();
