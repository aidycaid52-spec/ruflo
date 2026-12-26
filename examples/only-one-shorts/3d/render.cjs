// node render.cjs <story> <out.mp4> <audio.wav> | <story> sheet <out.jpg> t1 t2 ... | <story> cover <out.png> | <story> frames <dir> first last
// THREE_DIR: folder whose node_modules holds three and @fontsource/anton
const {chromium}=require('playwright'),fs=require('fs'),{spawn}=require('child_process'),path=require('path'),http=require('http');
const TD=process.env.THREE_DIR;
(async()=>{const [st,o,a,...ts]=process.argv.slice(2);
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/'){r.setHeader('content-type','text/html');return r.end(`<style>@font-face{font-family:Anton;src:url(/nm/@fontsource/anton/files/anton-latin-400-normal.woff2)}</style><script type="importmap">{"imports":{"three":"/nm/three/build/three.module.js"}}</script><canvas id=c width=1080 height=1920></canvas><script type="module">await document.fonts.load('40px Anton');await import('/${st}.js')</script>`)}
 const f=u.startsWith('/nm/')?path.join(TD,'node_modules',u.slice(4)):path.join(__dirname,u.slice(1));fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',f.endsWith('.js')?'text/javascript':'font/woff2');r.end(d)})});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/`;
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(String(e.stack||e));process.exit(1)});p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text())){if(!global.E){global.E=1;console.error((m.text().match(/ERROR[^]*?>.*/)||[m.text()])[0].slice(0,900))}}});await p.goto(url);await p.waitForFunction('window.ready',null,{timeout:60000});return p};
const done=async()=>{await b.close();srv.close()};
if(o==='cover'){const p=await mk();const d=await p.evaluate(()=>{cover();return cv.toDataURL('image/png').slice(22)});fs.writeFileSync(a,Buffer.from(d,'base64'));return done()}
if(o==='sheet'){const p=await mk();const d=await p.evaluate(ts=>{const n=Math.min(6,ts.length),s=document.createElement('canvas');s.width=n*330;s.height=Math.ceil(ts.length/n)*587;const x=s.getContext('2d');ts.forEach((t,i)=>{frame(t);x.drawImage(cv,(i%n)*330,Math.floor(i/n)*587,326,580);x.fillStyle='#f0f';x.font='20px sans-serif';x.fillText(t,(i%n)*330+6,Math.floor(i/n)*587+574)});return s.toDataURL('image/jpeg',.9).slice(23)},ts.map(Number));fs.writeFileSync(a,Buffer.from(d,'base64'));return done()}
if(o==='frames'){const p=await mk();for(let i=+ts[0];i<=+ts[1];i++){const d=await p.evaluate(t=>{frame(t);return cv.toDataURL('image/jpeg',.97).slice(23)},i/30);fs.writeFileSync(path.join(a,`${i}.jpg`),Buffer.from(d,'base64'))}return done()}
const FPS=+process.env.FPS||60,K=4,ps=await Promise.all(Array.from({length:K},mk)),N=Math.round(await ps[0].evaluate(()=>END)*FPS);
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-i',a,'-c:v','libx264','-preset','medium','-crf','18','-maxrate','8500k','-bufsize','14M','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',o],{stdio:['pipe','inherit','inherit']});
const shot=(p,i)=>p.evaluate(t=>{frame(t);return cv.toDataURL('image/jpeg',.95).slice(23)},i/FPS).then(s=>Buffer.from(s,'base64'));
const t0=Date.now();for(let i=+process.env.FROM||0;i<N;i+=K){const r=await Promise.all(ps.map((p,j)=>i+j<N?shot(p,i+j):null));for(const x of r)if(x&&!ff.stdin.write(x))await new Promise(r=>ff.stdin.once('drain',r));if(i%120===0)console.log(i,N,((Date.now()-t0)/1000|0)+'s')}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await done();console.log(o,N,'frames')})();
