// 3D toon engine: painted cel shading, ink outlines, sea, sky, particles, captions. Every frame is a pure function of time.
import * as T from 'three';
export {T};
export const W=1080,H=1920,PI=Math.PI,{sin,cos,abs,max,min,floor,pow}=Math;
export const cl=(x,a=0,b=1)=>max(a,min(b,x)),seg=(t,a,b)=>cl((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k;
export const io=x=>x*x*(3-2*x),out=x=>1-pow(1-x,3),inn=x=>x*x*x,back=x=>1+2.7*pow(x-1,3)+1.7*pow(x-1,2);
export const rnd=n=>{const s=sin(n*127.1+3.7)*43758.5453;return s-floor(s)};
export const mix3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const glc=document.createElement('canvas');glc.width=W;glc.height=H;
export const R=new T.WebGLRenderer({canvas:glc,antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
export const cv=document.getElementById('c'),c=cv.getContext('2d');
const V=(...a)=>new T.Vector3(...a);
const NOISE=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n3(p)*.55+n3(p*2.1+3.)*.3+n3(p*4.3+7.)*.15;}`;
const ramp=new T.DataTexture(new Uint8Array([120,125,150,225,255,255].flatMap(v=>[v,v,v,255])),6,1);ramp.magFilter=ramp.minFilter=T.LinearFilter;ramp.needsUpdate=true;
const U={rim:{value:new T.Color('#8fc4ff')},rimK:{value:.35},t:{value:0},ink:{value:new T.Color('#140d1c')}};
const cache=new Map();
// Painted toon material. o: k=brush scale, v=brush strength, map, glow (unlit), rim, op, side
export function mat(col,o={}){const key=o.map?null:col+JSON.stringify(o);if(key&&cache.has(key))return cache.get(key);
 const m=o.glow?new T.MeshBasicMaterial({color:col,map:o.map||null,side:o.side??T.FrontSide,fog:o.fog??true}):new T.MeshToonMaterial({color:col,map:o.map||null,gradientMap:ramp,side:o.side??T.FrontSide});
 if(o.op!=null){m.transparent=true;m.opacity=o.op;m.depthWrite=false}
 if(!o.glow){const k=(o.k??1.3).toFixed(3),v=(o.v??.3).toFixed(3),s=o.st||[1,1,1];m.onBeforeCompile=q=>{q.uniforms.uRim=U.rim;q.uniforms.uRk=U.rimK;
  q.vertexShader='varying vec3 vO;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;');
  q.fragmentShader='varying vec3 vO;uniform vec3 uRim;uniform float uRk;\n'+NOISE+'\n'+q.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>\nfloat nz=fb(vO*${k}*vec3(${s.map(x=>x.toFixed(2)).join(',')}));float bn=smoothstep(.42,.5,nz)*.5+smoothstep(.56,.62,nz)*.5;diffuseColor.rgb*=mix(1.-${v},1.+${v}*.35,bn*.6+nz*.4);`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(nz-.5)*.5);')
  .replace('#include <opaque_fragment>',`#include <opaque_fragment>\nfloat rm=1.-abs(dot(normal,normalize(vViewPosition)));gl_FragColor.rgb+=uRim*uRk*${(o.rim??1).toFixed(2)}*smoothstep(.66,.74,rm)*smoothstep(-.1,.5,normal.y+normal.x*.5);`)};m.customProgramCacheKey=()=>k+v+s+(o.rim??1)}
 if(key)cache.set(key,m);return m}
const inkM=new Map();
function ink(w){if(!inkM.has(w))inkM.set(w,new T.ShaderMaterial({side:T.BackSide,fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),ink:U.ink,w:{value:w}},
 vertexShader:`attribute vec3 sn;uniform float w;varying float vFogDepth;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*sn);vec4 p=projectionMatrix*mv;vec4 q=projectionMatrix*vec4(n,0.);float s=clamp(14./p.w,.3,1.15);vec2 d=q.xy*vec2(.5625,1.);d=d/max(length(d),.001);p.xy+=d*vec2(1.7778,1.)*w*s/960.*p.w;p.z+=.0006*p.w;vFogDepth=-mv.z;gl_Position=p;}`,
 fragmentShader:`uniform vec3 ink;uniform vec3 fogColor;uniform float fogNear;uniform float fogFar;varying float vFogDepth;void main(){gl_FragColor=vec4(mix(ink,fogColor,smoothstep(fogNear,fogFar,vFogDepth)*.92),1.);\n#include <colorspace_fragment>\n}`}));return inkM.get(w)}
function smooth(g){if(g.attributes.sn)return;const p=g.attributes.position,n=g.attributes.normal,m=new Map(),K=i=>`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;for(let i=0;i<p.count;i++){const k=K(i),a=m.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);m.set(k,a)}const o=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const a=m.get(K(i)),l=Math.hypot(...a)||1;o[i*3]=a[0]/l;o[i*3+1]=a[1]/l;o[i*3+2]=a[2]/l}g.setAttribute('sn',new T.BufferAttribute(o,3))}
// Mesh with ink outline. line=0 disables it
export function mesh(g,m,line=3.4,shadow=true){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=shadow;if(line){smooth(g);const l=new T.Mesh(g,ink(line));l.raycast=()=>{};o.add(l)}return o}
export const grp=(...a)=>{const g=new T.Group();a.forEach(x=>x&&g.add(x));return g};
export const put=(o,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);return o};
const gc=new Map(),G=(k,f)=>{if(!gc.has(k))gc.set(k,f());return gc.get(k)};
export const ball=(r,m,l,sg=28)=>mesh(G('b'+r+sg,()=>new T.SphereGeometry(r,sg,floor(sg*.75))),m,l);
export const cyl=(a,b,hh,m,l,sg=20)=>mesh(G(`c${a},${b},${hh},${sg}`,()=>new T.CylinderGeometry(a,b,hh,sg)),m,l);
export const box=(x,y,z,m,l,r=.08)=>mesh(G(`x${x},${y},${z},${r}`,()=>rbox(x,y,z,min(r,x*.45,y*.45,z*.45))),m,l);
function rbox(x,y,z,r){const s=new T.Shape(),a=x/2-r,b=y/2-r;s.moveTo(-a,-b-r);s.lineTo(a,-b-r);s.quadraticCurveTo(a+r,-b-r,a+r,-b);s.lineTo(a+r,b);s.quadraticCurveTo(a+r,b+r,a,b+r);s.lineTo(-a,b+r);s.quadraticCurveTo(-a-r,b+r,-a-r,b);s.lineTo(-a-r,-b);s.quadraticCurveTo(-a-r,-b-r,-a,-b-r);const g=new T.ExtrudeGeometry(s,{depth:max(.001,z-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:.0001,bevelSegments:1,curveSegments:3});g.translate(0,0,-(z-2*r)/2);return g}
export const lathe=(pts,m,l,sg=28)=>mesh(G('l'+pts+sg,()=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),sg)),m,l);
export const cap=(r,len,m,l)=>mesh(G(`p${r},${len}`,()=>new T.CapsuleGeometry(r,len,6,16)),m,l);
export const torus=(r,q,m,l,arc=PI*2)=>mesh(G(`t${r},${q},${arc}`,()=>new T.TorusGeometry(r,q,10,32,arc)),m,l);
export const tube=(pts,r,m,l=2,n=30)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,8),m,l);
export function rod(a,b,r,m,l=2){const d=V(...b).sub(V(...a)),o=cyl(r,r,1,m,l,10);o.scale.y=d.length();o.position.copy(V(...a).add(V(...b)).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
// Loft: rows of [x,y,z] points → closed-looking surface with uv
export function loft(rows,m,l=3.4){const a=rows.length,b=rows[0].length,p=[],u=[],ix=[];rows.forEach((r,i)=>r.forEach((q,j)=>{p.push(...q);u.push(i/(a-1),j/(b-1))}));for(let i=0;i<a-1;i++)for(let j=0;j<b-1;j++){const k=i*b+j;ix.push(k,k+b,k+1,k+1,k+b,k+b+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return mesh(g,m,l)}
export function tex(w,hh,f){const q=document.createElement('canvas');q.width=w;q.height=hh;f(q.getContext('2d'),w,hh);const t=new T.CanvasTexture(q);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
/* ---------- sky ---------- */
export function sky(o){const u={a:{value:new T.Color(o.top)},b:{value:new T.Color(o.mid)},d:{value:new T.Color(o.low)},cc:{value:new T.Color(o.cloud||'#24365e')},cd:{value:new T.Color(o.cloudD||o.cloud||'#16244a')},ck:{value:o.cover??.5},fl:{value:0},t:{value:0},st:{value:o.stars??0}};
 const m=new T.Mesh(new T.SphereGeometry(400,40,30),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,d_,cc,cd;uniform vec3 lowc;uniform float ck,fl,t,st;${NOISE}void main(){vec3 n=normalize(d);float y=n.y;vec3 c=y>.0?mix(lowc,b,smoothstep(0.,.28,y)):lowc;c=mix(c,a,smoothstep(.22,.85,y));vec3 q=n/(abs(y)+.28);float f=fb(vec3(q.x*2.1+t*.03,y*4.,q.z*2.1));float k=smoothstep(1.-ck,1.-ck+.05,f)*smoothstep(-.02,.12,y);float k2=smoothstep(1.-ck+.1,1.-ck+.15,f);vec3 cl=mix(cc,cd,k2);c=mix(c,cl,k*.85);c*=.93+.14*n3(vec3(q.x*6.,y*30.,q.z*6.));vec3 s=floor(n*130.);float h=h3(s);float r=length(fract(n*130.)-.5);c+=st*(1.-k)*step(.993,h)*smoothstep(.4,.1,r)*step(.05,y);c=mix(c,vec3(.78,.86,1.),fl*(.35+.5*k));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`.replace('a,b,d_,cc,cd','a,b,cc,cd')}));u.lowc=u.d;m.userData.u=u;m.renderOrder=-10;return m}
/* ---------- sea: same height function on GPU and CPU ---------- */
export const seaH=(x,z,t,A=1)=>A*(sin(x*.23+t*1.25+z*.07)*.75+sin(z*.31-t*1.05+x*.12)*.6+sin((x+z)*.62+t*1.9)*.22+sin((x-z)*1.05-t*2.3)*.1);
export function sea(o={}){const u={...T.UniformsUtils.clone(T.UniformsLib.fog),t:{value:0},A:{value:o.A??1},c0:{value:new T.Color(o.deep||'#0b2a5a')},c1:{value:new T.Color(o.mid||'#17559b')},c2:{value:new T.Color(o.hi||'#2f86c8')},cf:{value:new T.Color(o.foam||'#d9f2ff')},fl:{value:0},fo:{value:o.lines??1},sun:{value:new T.Vector3(...(o.sun||[0,.4,-1])).normalize()},sk:{value:o.glint??0},sc:{value:new T.Color(o.sunC||'#ffe7a8')}};
 const g=new T.PlaneGeometry(o.size||220,o.size||220,240,240);g.rotateX(-PI/2);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const f=v=>{const k=v/110;return 110*Math.sign(k)*pow(abs(k),1.7)};p.setX(i,f(p.getX(i)));p.setZ(i,f(p.getZ(i)))}}
 const m=new T.Mesh(g,new T.ShaderMaterial({fog:true,uniforms:u,vertexShader:`uniform float t,A;varying vec3 w;varying float hh;varying float vFogDepth;varying vec3 nn;
 float H(vec2 p){return A*(sin(p.x*.23+t*1.25+p.y*.07)*.75+sin(p.y*.31-t*1.05+p.x*.12)*.6+sin((p.x+p.y)*.62+t*1.9)*.22+sin((p.x-p.y)*1.05-t*2.3)*.1);}
 void main(){vec4 q=modelMatrix*vec4(position,1.);hh=H(q.xz);float e=.25;nn=normalize(vec3(hh-H(q.xz+vec2(e,0.)),e,hh-H(q.xz+vec2(0.,e))));q.y+=hh;w=q.xyz;vec4 mv=viewMatrix*q;vFogDepth=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform vec3 c0,c1,c2,cf,fogColor,sun,sc;uniform float fogNear,fogFar,t,A,fl,fo,sk;varying vec3 w,nn;varying float hh,vFogDepth;${NOISE}
 void main(){vec2 p=w.xz;float n=fb(vec3(p*.42+nn.xz*2.,t*.22));float s=nn.x*.9-nn.z*.7+(n-.5)*.9+hh/(A*3.+.6)*.5;vec3 c=mix(c0,c1,smoothstep(-.32,-.24,s));c=mix(c,c2,smoothstep(.2,.27,s)*.85);
 vec3 v=normalize(cameraPosition-w);float fr=pow(1.-max(dot(v,nn),0.),3.);c=mix(c,fogColor*1.1,fr*.35);
 float d=length(cameraPosition-w);vec2 q=p*.5+vec2(n3(vec3(p*.35,t*.25)),n3(vec3(p.yx*.35+9.,t*.25)))*2.6;float L=abs(n3(vec3(q*.62,t*.12))-.5);float wd=.012+.0007*d;float ln=(1.-smoothstep(wd,wd+.012,L))*step(.42,n3(vec3(p*.22+4.,t*.1)));c=mix(c,cf,ln*fo*.7*(1.-smoothstep(30.,75.,d)));
 float cr=smoothstep(.62,.68,hh/(A*1.6+.01)+(n-.5)*.9);c=mix(c,cf,cr*.8*step(.5,A)*smoothstep(.40,.46,fb(vec3(p*1.7,t*.5)))*smoothstep(2.,9.,d));
 vec3 r=reflect(-v,normalize(nn+vec3((n-.5)*.4,0.,(n-.5)*.4)));c=mix(c,sc,sk*smoothstep(.93,.95,dot(r,sun)));
 c=mix(c,vec3(.75,.87,1.),fl*.35);c=mix(c,fogColor,smoothstep(fogNear,fogFar,vFogDepth));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));m.userData.u=u;m.frustumCulled=false;return m}
/* ---------- particles ---------- */
const PM=new T.Matrix4(),PQ=new T.Quaternion();
// f(i)->[x,y,z,s] or null. Rebuilt every frame so time can jump freely
export function dots(n,m,r=1,line=0,g){g=g||new T.SphereGeometry(r,10,8);const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;o.set=f=>{for(let i=0;i<n;i++){const q=f(i);if(q){PM.compose(V(q[0],q[1],q[2]),q[4]?PQ.setFromEuler(new T.Euler(...q[4])):PQ.identity(),V(q[3],q[3],q[3]))}else PM.makeScale(0,0,0);o.setMatrixAt(i,PM)}o.instanceMatrix.needsUpdate=true};return o}
// Spray shrinks away near the lens so it never hides a face
export const foam=(n=70,col='#eefaff')=>{const m=new T.MeshToonMaterial({color:col,gradientMap:ramp});m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 cc=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);mvPosition=vec4(cc.xyz+(mvPosition.xyz-cc.xyz)*smoothstep(6.5,12.,length(cc.xyz)),1.);gl_Position=projectionMatrix*mvPosition;')};m.customProgramCacheKey=()=>'foam';const N=n*3,d=dots(N,m,1,0,new T.IcosahedronGeometry(1,1));d.N=N;return d};
// Splash burst at (x,y,z), age s seconds
export const burst=(d,x,y,z,s,R=5,v=9,n0=0)=>d.set(i=>{if(s<0||s>2.2)return null;const a=rnd(i+n0)*PI*2,k=.35+rnd(i+31+n0)*.9,vy=v*(.45+rnd(i+77+n0)*.8),q=R*k*(1-pow(1-cl(s*1.1),2));return [x+cos(a)*q,y+vy*s-9*s*s,z+sin(a)*q,(.05+pow(rnd(i+13),2.2)*.36)*(1-cl((s-.55)/1.3)),[i,i*2,0]]});
export const smoke=(d,x,y,z,t,o={})=>d.set(i=>{const k=(t*(o.v||.35)+rnd(i))%1,a=rnd(i+9)*6.28;return [x+(o.dx||0)*k+cos(a)*k*(o.sp||2),y+k*(o.up||8),z+(o.dz||0)*k+sin(a)*k*(o.sp||2),(.35+k*(o.gr||1.6))*(1-pow(k,4))*(o.s||1)]});
export function bolt(x,z,y0=60,y1=0,s=1){const p=[];for(let i=0;i<=9;i++)p.push([x+(rnd(i*3.1+s)-.5)*11*(i%9?1:.2),mix(y0,y1,i/9),z]);const m=mat('#fff8d8',{glow:1,fog:false}),g=grp();for(let i=0;i<9;i++)g.add(rod(p[i],p[i+1],.42-.025*i,m,0));for(const q of[3,5]){let a=p[q];for(let i=0;i<3;i++){const b=[a[0]+(rnd(s+i+q)-.25)*8*(q==3?1:-1),a[1]-6,z];g.add(rod(a,b,.18,m,0));a=b}}return g}
export const zap=(t,a)=>t<a?0:max(0,1-(t-a)*3.2)*(sin((t-a)*52)>-.4?1:.25);
/* ---------- stage ---------- */
// o: sky, sea, fog[color,near,far], key[color,int,x,y,z], amb[sky,ground,int], rim[color,k]
export function stage(o){const s=new T.Scene();s.o=o;if(o.sky)s.add(s.sky=sky(o.sky));if(o.sea)s.add(s.sea=sea(o.sea));if(o.bg)s.background=new T.Color(o.bg);
 const f=o.fog||['#33567a',30,120];s.fog=new T.Fog(f[0],f[1],f[2]);const k=o.key||['#dbe6ff',3.1,-5,9,10];const l=s.key=new T.DirectionalLight(k[0],k[1]);l.userData.d=[k[2],k[3],k[4]];l.userData.i=k[1];l.castShadow=true;l.shadow.mapSize.set(2048,2048);const e=o.sh||14;Object.assign(l.shadow.camera,{left:-e,right:e,top:e,bottom:-e,near:.5,far:120});l.shadow.bias=-.0008;l.shadow.normalBias=.04;s.add(l,l.target);
 const a=o.amb||['#a9bff0','#3a4270',2.3];s.add(s.amb=new T.HemisphereLight(a[0],a[1],a[2]));s.amb.userData.i=a[2];s.cam=new T.PerspectiveCamera(50,W/H,.1,900);s.fl=0;s.light=(x,y,z)=>{const d=l.userData.d;l.target.position.set(x,y,z);l.position.set(x+d[0]*3,y+d[1]*3,z+d[2]*3)};s.light(0,0,0);return s}
// Camera with constant hand-held drift. sk = shake strength
export function look(s,t,p,q,fov=50,o={}){const k=(o.dr??1)*.007,d=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])*k,S=(o.sk||0)*.42,c=s.cam,w=(a,b)=>(sin(t*a+b)+.6*sin(t*a*1.7+b*2))*S*.4;c.fov=fov;c.near=o.near||.1;const x=sin(t*1.1)*d+w(41,1),y=sin(t*.9+2)*d+w(47,3);c.position.set(p[0]+x,p[1]+y,p[2]);c.up.set(0,1,0);c.lookAt(q[0]+x*.8,q[1]+y*.8,q[2]);c.rotateZ(o.roll||0);c.updateProjectionMatrix()}
// Steady glide: gentle start and stop, never a dead halt before the cut
export const gl=(u,a,b)=>mix(a,b,mix(u,io(cl(u)),.5));
// Camera locked on a subject: azimuth from +z, elevation, distance
export const orb=(s,t,q,az,el,d,fov,o)=>look(s,t,[q[0]+sin(az)*cos(el)*d,q[1]+sin(el)*d,q[2]+cos(az)*cos(el)*d],q,fov,o);
export const quake=(t,a,k=1,d=5)=>t<a?0:k*Math.exp(-(t-a)*d);
/* ---------- 2D layer ---------- */
export const INK='#17131f';
export function txt(s,x,y,sz,col='#fff',o={}){c.save();c.translate(x,y);c.rotate(o.r||0);c.scale(o.s??1,o.s??1);c.font=`400 ${sz}px Anton`;c.textAlign=o.al||'center';c.textBaseline='middle';c.lineJoin='round';if(o.d){c.fillStyle=c.strokeStyle=o.dc||INK;c.lineWidth=sz*.2;c.strokeText(s,0,o.d);c.fillText(s,0,o.d)}c.strokeStyle=INK;c.lineWidth=sz*(o.w??.2);c.strokeText(s,0,0);c.fillStyle=col;c.fillText(s,0,0);c.restore()}
export function badge(s,y,k,col='#8fdcff',sz=104){if(k<=0)return;c.save();c.globalAlpha=cl(k*2.5);c.translate(540,y);const q=back(cl(k));c.scale(q,q);c.font=`400 ${sz}px Anton`;const w=c.measureText(s).width+sz*.95,h=sz*1.55;c.fillStyle=INK;c.beginPath();c.roundRect(-w/2,-h/2+12,w,h,24);c.fill();c.beginPath();c.roundRect(-w/2,-h/2,w,h,24);c.fill();c.strokeStyle='#fff6e2';c.lineWidth=8;c.beginPath();c.roundRect(-w/2+4,-h/2+4,w-8,h-8,20);c.stroke();c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,0,sz*.05);c.restore()}
export function big(s,y,sz,k,col='#ffd21f'){if(k<=0)return;txt(s,540,y,sz,col,{s:mix(1.7,1,out(cl(k))),d:sz*.075,dc:'#7a2b12',w:.16})}
export function bar(s,y,k,t){if(k<=0)return;c.save();c.translate(540,y+(1-back(k))*260);c.fillStyle=INK;c.beginPath();c.roundRect(-390,-58,780,132,60);c.fill();c.fillStyle='#fff';c.beginPath();c.roundRect(-380,-54,760,106,53);c.fill();c.fillStyle='#84ee6a';c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.arc(-322,-1,34,0,7);c.fill();c.stroke();c.fillStyle='#1b1826';c.font='700 50px Arial, Liberation Sans, sans-serif';c.textAlign='left';c.textBaseline='middle';c.fillText(s+(t%.7<.4?' |':''),-262,2);c.restore()}
export function rain(t,n=120,a=.35,ang=.22,len=70,v=2600){c.save();c.strokeStyle='#cfe6ff';c.lineCap='round';for(let i=0;i<n;i++){const k=.4+rnd(i)*.9,x=(rnd(i+7)*1700-300+t*v*k*-ang)%1500,y=(rnd(i+3)*2300+t*v*k)%2200-150;c.globalAlpha=a*k*.8;c.lineWidth=2.6*k;c.beginPath();c.moveTo((x+1500)%1500-200,y);c.lineTo((x+1500)%1500-200+ang*len*k,y-len*k);c.stroke()}c.restore()}
export function wash(col,a){if(a<=0)return;c.globalAlpha=cl(a);c.fillStyle=col;c.fillRect(0,0,W,H);c.globalAlpha=1}
let CAPS=null;
export function captions(raw){CAPS=[];let id=0;for(const tk of raw.trim().split(/\s+/)){const [w,a]=tk.replace('|','').split('@');CAPS.push({w:w.replace('_',' '),t:+a,id});if(/[.,!?]$/.test(w)||CAPS.filter(q=>q.id==id).map(q=>q.w).join(' ').length>9||tk.endsWith('|'))id++}}
function drawCap(t,mute){if(mute.some(m=>t>=m[0]&&t<m[1]))return;let i=-1;CAPS.forEach((q,j)=>{if(q.t<=t+.04)i=j});if(i<0)return;const L=CAPS.filter(q=>q.id==CAPS[i].id),nx=CAPS.find(q=>q.id>CAPS[i].id);if(t>L[L.length-1].t+1.1&&(!nx||nx.t-t>.05))return;let sz=112;c.font=`400 ${sz}px Anton`;const sp=26,ws=L.map(q=>c.measureText(q.w.toUpperCase()).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(L.length-1),k=min(1,900/tot)*mix(.82,1,out(seg(t,L[0].t-.04,L[0].t+.08)));c.save();c.translate(540,1372);c.scale(k,k);let x=-tot/2;L.forEach((q,j)=>{const on=q.t<=t+.04;c.globalAlpha=on?1:0;txt(q.w.toUpperCase(),x+ws[j]/2,0,sz,q===CAPS[i]&&L.length>1?'#ffdf3d':'#fff',{w:.22});x+=ws[j]+sp});c.restore()}
let vig=null;
export function run({END,SHOTS,MUTE=[],over,cover}){const st=new Map();
 window.END=END;window.cv=cv;
 window.frame=t=>{let i=0;SHOTS.forEach((s,j)=>{if(t>=s[0]-1e-6)i=j});const [a,mk]=SHOTS[i],b=SHOTS[i+1]?.[0]??END;if(!st.has(mk)){st.set(mk,mk())}const s=st.get(mk);draw(s,t,(t-a)/(b-a),t-a);if(over)over(t);drawCap(t,MUTE)};
 const draw=(s,t,u,e)=>{const S=s.s;S.fl=0;s.f(t,u,e);if(S.sky){S.sky.position.copy(S.cam.position);S.sky.userData.u.fl.value=S.fl;S.sky.userData.u.t.value=t}if(S.sea){S.sea.userData.u.t.value=t;S.sea.userData.u.fl.value=S.fl}S.key.intensity=S.key.userData.i*(1+S.fl*.8);S.amb.intensity=S.amb.userData.i*(1+S.fl*1.2);const r=S.o.rim||['#8fc4ff',.35];U.rim.value.set(r[0]);U.rimK.value=r[1];R.render(S,S.cam);c.globalAlpha=1;c.drawImage(glc,0,0);
  if(!vig){vig=c.createRadialGradient(540,900,620,540,960,1330);vig.addColorStop(0,'rgba(10,4,24,0)');vig.addColorStop(1,'rgba(10,4,24,.5)')}c.fillStyle=vig;c.fillRect(0,0,W,H);if(s.o)s.o(t,u,e)};
 window.cover=()=>{const s=cover();draw(s,s.t||1,0,0)};window.ready=1}
