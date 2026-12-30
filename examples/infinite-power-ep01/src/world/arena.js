// The fighters' academy: arena, stands with a living crowd, giant columns, power meter, crystal, sky.
import * as THREE from 'three';
import { V, rng } from '../core/util.js';
import { toon, ink, glsl, G } from '../core/toon.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { arenaFloor, blocks, banner, tex, Dial } from './textures.js';
export const R0 = 11, METER = V(0, 5.2, -14.2);

export function buildArena() {
  const g = new THREE.Group(), A = { group: g }; g.name = 'arena';
  A.floorTex = [tex(arenaFloor(false)), tex(arenaFloor(true))];
  A.floorMat = toon({ map: A.floorTex[0], rim: 0 });
  const fl = new THREE.Mesh(new THREE.CircleGeometry(R0 + 0.2, 96), A.floorMat); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; g.add(fl);
  const wallT = tex(blocks(1024, 256, 8, 3, [176, 158, 150], 2), [10, 1]), stone = tex(blocks(512, 512, 3, 4, [160, 150, 158], 4), [2, 4]);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 1.7, 96, 1, true), toon({ map: wallT, side: THREE.BackSide, rim: 0 })); wall.position.y = 0.85; wall.receiveShadow = true; g.add(wall);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(R0 + 0.05, 0.14, 6, 96), toon({ color: '#c9a24a', rim: 0.3 })); lip.rotation.x = Math.PI / 2; lip.position.y = 1.72; g.add(lip); ink(lip, { width: 0.0016 });
  // stands (stepped lathe)
  const pts = []; let r = R0 + 0.1, y = 1.7; pts.push(new THREE.Vector2(r, y)); const steps = 8; for (let i = 0; i < steps; i++) { r += 1.05; pts.push(new THREE.Vector2(r, y)); y += 0.62; pts.push(new THREE.Vector2(r, y)); } r += 1.4; pts.push(new THREE.Vector2(r, y), new THREE.Vector2(r, y + 3.2));
  const st = new THREE.Mesh(new THREE.LatheGeometry(pts, 80), toon({ color: '#a3949a', side: THREE.DoubleSide, rim: 0 })); st.geometry = st.geometry.toNonIndexed(); st.geometry.computeVertexNormals(); st.receiveShadow = true; g.add(st);
  // columns with capitals; two broken ones for the ruined arena
  const cg = [new THREE.CylinderGeometry(0.62, 0.74, 9, 14), new THREE.BoxGeometry(2.1, 0.5, 2.1).translate(0, 4.75, 0), new THREE.BoxGeometry(1.8, 0.4, 1.8).translate(0, 4.32, 0), new THREE.BoxGeometry(2.1, 0.6, 2.1).translate(0, -4.4, 0)].map(q => q.toNonIndexed()); const col = mergeGeometries(cg);
  const N = 18, ci = new THREE.InstancedMesh(col, toon({ map: stone, rim: 0.35 }), N), M = new THREE.Matrix4(); for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI * 2; M.makeRotationY(a).setPosition(Math.sin(a) * (r - 0.3), y + 4.4, Math.cos(a) * (r - 0.3)); ci.setMatrixAt(i, M); } ci.castShadow = false; g.add(ci); ink(ci, { width: 0.0013 }); A.columns = { mesh: ci, n: N, r: r - 0.3, y };
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r - 0.3, 0.75, 4, 72), toon({ color: '#b5a7b0', rim: 0.2, flatShading: true })); ring.rotation.x = Math.PI / 2; ring.position.y = y + 9.6; g.add(ring); ink(ring, { width: 0.0013 }); A.ring = ring;
  const bt = [tex(banner('#7c1f33', '#e8c36a')), tex(banner('#27346b', '#e8c36a'))]; A.banners = []; for (let i = 0; i < N; i += 1) { const a = i / N * Math.PI * 2; if (Math.abs(a - Math.PI) < 0.3) continue; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 4.2, 1, 8), new THREE.MeshToonMaterial({ map: bt[i % 2], side: THREE.DoubleSide })); m.position.set(Math.sin(a) * (r - 0.4), y + 6.4, Math.cos(a) * (r - 0.4)); m.rotation.y = a + Math.PI; g.add(m); A.banners.push(m); }
  crowd(g, A, steps); meter(g, A); crystal(g, A); rubble(g, A);
  return A;
}
function crowd(g, A, steps) {
  const paint = (q, c) => { const n = q.toNonIndexed(), k = new Float32Array(n.attributes.position.count * 3), C = new THREE.Color(c); for (let i = 0; i < k.length; i += 3) k.set([C.r, C.g, C.b], i); n.setAttribute('color', new THREE.BufferAttribute(k, 3)); n.deleteAttribute('uv'); return n; };
  const person = mergeGeometries([paint(new THREE.CylinderGeometry(0.13, 0.19, 0.6, 7).translate(0, 0.42, 0), '#ffffff'), paint(new THREE.SphereGeometry(0.135, 9, 7).translate(0, 0.86, 0.01), '#f0c8a8'), paint(new THREE.SphereGeometry(0.155, 8, 6).translate(0, 0.91, -0.035), '#3a2a30'),
    paint(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 5).translate(0, -0.18, 0).rotateZ(0.35).translate(0.17, 0.68, 0.03), '#ffffff'), paint(new THREE.CylinderGeometry(0.045, 0.045, 0.42, 5).translate(0, -0.18, 0).rotateZ(-0.35).translate(-0.17, 0.68, 0.03), '#ffffff')]);
  const r = rng(31), P = []; for (let s = 0; s < steps; s++) { const R = R0 + 0.75 + s * 1.05, n = Math.floor(R * 6.283 / 0.62); for (let i = 0; i < n; i++) { if (r() < 0.10) continue; const a = (i + r() * 0.4) / n * 6.2832; if (Math.abs(a - Math.PI) < 0.30 && s < 7) continue; P.push([Math.sin(a) * R, 1.7 + s * 0.62, Math.cos(a) * R, a + Math.PI, r()]); } }
  const mat = toon({ vertexColors: true, rim: 0.3 }), old = mat.onBeforeCompile; A.cheer = { value: 0.2 }; A.sway = { value: 1 }; mat.onBeforeCompile = s => { old(s); s.uniforms.uCheer = A.cheer; s.uniforms.uSway = A.sway; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSeed; uniform float uCheer; uniform float uSway; uniform float uTime;').replace('vRest=position;', 'vRest=position; transformed.y+=uCheer*.16*abs(sin(uTime*(5.+aSeed*3.)+aSeed*40.)); transformed.x+=uSway*.03*sin(uTime*1.4+aSeed*30.)*position.y;'); }; mat.customProgramCacheKey = () => 'crowd';
  const m = new THREE.InstancedMesh(person, mat, P.length), M = new THREE.Matrix4(), C = new THREE.Color(), pal = ['#4d5577', '#5b6690', '#7c3a48', '#3f4a66', '#8b7d58', '#566e74', '#6a4f78']; P.forEach((p, i) => { M.makeRotationY(p[3]).setPosition(p[0], p[1], p[2]); m.setMatrixAt(i, M); m.setColorAt(i, C.set(pal[Math.floor(p[4] * 7)])); });
  person.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(P.map(p => p[4])), 1)); m.frustumCulled = false; g.add(m); A.crowd = m; ink(m, { width: 0.0011 });
}
function meter(g, A) {
  const m = new THREE.Group(); m.position.copy(METER); A.meter = m; g.add(m); A.dial = new Dial();
  A.dialMat = new THREE.MeshBasicMaterial({ map: A.dial.t, transparent: true, toneMapped: false }); const d = new THREE.Mesh(new THREE.CircleGeometry(2.45, 64), A.dialMat); d.position.z = 0.12; m.add(d);
  const st = toon({ color: '#6b6480', rim: 0.6 }), gold = toon({ color: '#d2a441', rim: 0.7 }); const add = (q, mt, w = 0.0016) => { const o = new THREE.Mesh(q, mt); o.castShadow = true; m.add(o); ink(o, { width: w }); return o; };
  add(new THREE.TorusGeometry(2.72, 0.3, 10, 64), st); add(new THREE.TorusGeometry(2.46, 0.09, 8, 64), gold); add(new THREE.CylinderGeometry(2.7, 2.7, 0.18, 64).rotateX(Math.PI / 2).translate(0, 0, -0.1), st);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const o = add(new THREE.ConeGeometry(0.26, 0.85, 4), gold); o.position.set(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 0); o.rotation.z = a - Math.PI / 2; }
  for (const s of [-1, 1]) { const o = add(new THREE.CylinderGeometry(0.42, 0.62, 6.4, 6), st); o.position.set(s * 2.5, -3.6, -0.25); o.rotation.z = s * 0.14; }
  add(new THREE.BoxGeometry(7, 1.6, 1.6).translate(0, -4.6, -0.3), st);
}
function crystal(g, A) {
  const c = new THREE.Group(); A.crystal = c; g.add(c); c.visible = false; const st = toon({ color: '#7a7390', rim: 0.5, flatShading: true }), gold = toon({ color: '#d2a441', rim: 0.6 }); const add = (q, mt, y) => { const o = new THREE.Mesh(q, mt); o.position.y = y; o.castShadow = o.receiveShadow = true; c.add(o); ink(o, { width: 0.0016 }); return o; };
  add(new THREE.CylinderGeometry(0.42, 0.52, 0.16, 8), st, 0.08); add(new THREE.CylinderGeometry(0.2, 0.32, 0.62, 8), st, 0.46); add(new THREE.CylinderGeometry(0.34, 0.22, 0.12, 8), gold, 0.82);
  A.cryMat = toon({ color: '#7fc6ff', emissive: '#2a7fd8', emissiveIntensity: 0.5, flatShading: true, rim: 1.2 }); const k = add(new THREE.OctahedronGeometry(0.205, 0).scale(1, 1.75, 1), A.cryMat, 1.32); A.cry = k;
  A.shards = [0, 1, 2].map(i => { const o = add(new THREE.OctahedronGeometry(0.06, 0).scale(1, 1.8, 1), A.cryMat, 1.3); o.userData.i = i; return o; });
}
function rubble(g, A) { // big broken blocks for the ruined arena
  const r = rng(8), o = new THREE.Group(); A.rubble = o; o.visible = false; g.add(o); const mt = toon({ color: '#857b8c', rim: 0.5, flatShading: true });
  for (let i = 0; i < 26; i++) { const a = r() * 6.283, R = 2.6 + 6.5 * r(), s = 0.18 + 0.55 * r(); if (Math.cos(a) > 0.2 && Math.abs(Math.sin(a) * R) < 2.4) continue; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0).scale(1, 0.7, 1.2), mt); m.position.set(Math.sin(a) * R, s * 0.3, Math.cos(a) * R); m.rotation.set(r() * 3, r() * 3, r() * 3); m.castShadow = m.receiveShadow = true; o.add(m); ink(m, { width: 0.0018 }); }
}
export function buildSky() {
  const u = { uTime: G.uTime, uTop: { value: new THREE.Color('#2f6fd0') }, uMid: { value: new THREE.Color('#9fd0f5') }, uLow: { value: new THREE.Color('#f6e3c8') }, uCloud: { value: new THREE.Color('#ffffff') }, uCloudSh: { value: new THREE.Color('#a9bede') }, uCrack: { value: 0 }, uSpiral: { value: 0 }, uAmt: { value: 1 }, uSun: { value: V(0.3, 0.55, -0.75).normalize() }, uSunA: { value: 1 }, uPD: { value: V(0, 0.8, -0.6).normalize() } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(180, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: u, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 uTop,uMid,uLow,uCloud,uCloudSh,uSun,uPD; uniform float uTime,uSpiral,uCrack,uAmt,uSunA; ${glsl.noise}
    float cracks(vec2 p){ float m=1e3,m2=1e3; vec2 i=floor(p),f=fract(p); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=vec2(hh(i+g),hh(i+g+31.7)); float q=length(g+o-f); if(q<m){m2=m;m=q;}else if(q<m2)m2=q; } return m2-m; }
    void main(){ vec3 n=normalize(d); float h=n.y; vec3 c=mix(uLow,uMid,smoothstep(-.02,.28,h)); c=mix(c,uTop,smoothstep(.22,.85,h));
      vec2 q=n.xz/(max(h,.0)+.22); if(uSpiral>0.){ vec3 st=normalize(cross(uPD,vec3(1,0,0))),sb=cross(uPD,st); vec2 sp=vec2(dot(n,st),dot(n,sb))/(max(dot(n,uPD),-.2)+.35); float sr=length(sp),sa=atan(sp.y,sp.x)+uSpiral*(3.2*log(sr+.06)-uTime*.35); q=mix(q,vec2(cos(sa),sin(sa))*(sr*1.6+.4),uSpiral); } float f=fbm(q*1.5+uTime*.03), f2=fbm(q*1.5+uTime*.03+vec2(.12,.10)); float k=smoothstep(.50,.54,f)*smoothstep(.02,.16,h)*uAmt; c=mix(c,mix(uCloudSh,uCloud,smoothstep(-.02,.03,f-f2)),k*.92);
      float s=dot(n,uSun); c+=uSunA*(vec3(1.,.93,.75)*smoothstep(.9965,.998,s)*2.+vec3(1.,.75,.4)*pow(max(s,0.),24.)*.45);
      if(uCrack>0.){ vec3 t=normalize(cross(uPD,vec3(1,0,0))),b=cross(uPD,t); float z=dot(n,uPD); vec2 p=vec2(dot(n,t),dot(n,b))/max(z,.05); float r=length(p); p+=.10*vec2(ns(p*9.),ns(p*9.+7.)); float e=cracks(p*3.2),e2=cracks(p*7.); float on=smoothstep(uCrack*2.6,uCrack*2.6-.35,r)*step(.05,z); float w=.055*uCrack/(1.+r); float l=smoothstep(w,w*.35,e)+.6*smoothstep(w,w*.3,e2)*smoothstep(1.2,.2,r); c=mix(c,c*vec3(.45,.36,.42),on*.55); c+=on*l*vec3(3.2,2.1,.75); c+=on*smoothstep(.22,.0,e)*vec3(.7,.38,.08)*uCrack; }
      gl_FragColor=vec4(c,1.); }` }));
  m.frustumCulled = false; m.renderOrder = -10; m.userData.u = u; return m;
}
