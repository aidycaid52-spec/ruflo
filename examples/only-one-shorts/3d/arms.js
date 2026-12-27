// Keeps arms out of the head, chest and each other: authored angles are nudged to the nearest clean pose
import {T,max,min} from './engine.js';
const X=T.Vector3,v3=(x,y,z)=>new X(x,y,z),SH=[v3(-.6,1.38,0),v3(.6,1.38,0)],E=new T.Euler(),M=new T.Matrix4(),N=new T.Matrix4();
const PTS=[[0,.5,.25],[0,.75,.25],[0,1,.25],[1,.25,.24],[1,.5,.24],[1,.74,.25],[1,.9,.24],[1,1.05,.2],[1,1.22,.12]];
const prof=[[-.35,.62],[-.1,.74],[.5,.72],[1.05,.66],[1.5,.5],[1.72,.26]];
const rad=y=>{if(y<-.35||y>1.72)return 0;for(let i=1;i<prof.length;i++)if(y<=prof[i][0]){const [a,b]=prof[i-1],[c,d]=prof[i];return b+(d-b)*(y-a)/(c-a)}return 0};
const pts=(i,v,o)=>{const s=i?1:-1;M.makeRotationFromEuler(E.set(-v[0],0,s*v[1],'ZXY'));N.makeRotationFromEuler(E.set(-(v[2]||0),0,s*(v[3]||0),'ZXY')).premultiply(M);const el=v3(0,-.82,0).applyMatrix4(M).add(SH[i]);return PTS.map(([k,q])=>k?v3(0,-q,0).applyMatrix4(N).add(el):SH[i].clone().lerp(el,q))};
const heads=q=>{E.set(q.hx||0,q.hy||0,q.hz||0,'XYZ');return[[v3(0,.86,0).applyEuler(E).add(v3(0,2.02,0)),1.05],[v3(0,1.3,-.05).applyEuler(E).add(v3(0,2.02,0)),1.16]]};
const depth=(A,B,H,f)=>{const each=P=>P.forEach((p,i)=>{const r=PTS[i][2];if(i)for(const [h,R]of H)f(R+r-p.distanceTo(h));if(i>2){const R=rad(p.y);if(R)f((R-Math.hypot(p.x,p.z/.8))*.85+r)}});each(A);each(B);for(let i=2;i<9;i++)for(let j=2;j<9;j++)f(PTS[i][2]+PTS[j][2]-A[i].distanceTo(B[j]))};
export const clip=q=>{let m=0;depth(pts(0,q.la),pts(1,q.ra),heads(q),d=>m=max(m,d));return m};
export function tidy(q){const la=q.la||[.1,.18,.25],ra=q.ra||[.1,.18,.25],a0=[0,1,2,3].map(i=>la[i]||0).concat([0,1,2,3].map(i=>ra[i]||0)),v=[...a0],H=heads(q);
 const cost=w=>{let s=0;depth(pts(0,w.slice(0,4)),pts(1,w.slice(4)),H,d=>{const e=d+.02;if(e>0)s+=e*e*30});for(let i=0;i<8;i++)s+=.012*(w[i]-a0[i])**2;return s};
 let c=cost(v),st=.25;if(c>.0005)for(let n=0;n<70&&st>.004;n++){const g=v.map((_,i)=>{const w=[...v];w[i]+=.01;const a=cost(w);w[i]-=.02;return a-cost(w)}),L=Math.hypot(...g);if(L<1e-7)break;const w=v.map((q,i)=>q-g[i]/L*st),d=cost(w);if(d<c){c=d;w.forEach((q,i)=>v[i]=q);st*=1.15}else st*=.55}
 return{...q,la:v.slice(0,4),ra:v.slice(4)}}
