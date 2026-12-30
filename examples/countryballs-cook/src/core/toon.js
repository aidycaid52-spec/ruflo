// Cel-shading: 3-tone MeshToonMaterial with rim light, cloth/hair flex and inverted-hull ink outlines.
import * as THREE from 'three';
export const G = { uTime: { value: 0 }, uFov: { value: 1 }, uRimCol: { value: new THREE.Color(0.55, 0.65, 1) }, uRimAmt: { value: 1 } };

const N = 256, d = new Uint8Array(N * 4);
for (let i = 0; i < N; i++) {
  const x = i / N, st = (a, w) => { const k = Math.min(1, Math.max(0, (x - a) / w)); return k * k * (3 - 2 * k); };
  const v = 0.0 + 0.62 * st(0.5, 0.02) + 0.38 * st(0.72, 0.03);
  d.set([v * 255, v * 255, v * 255, 255], i * 4);
}
export const ramp = new THREE.DataTexture(d, N, 1); ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.needsUpdate = true;

export const FLEX_PARS = `attribute float aFlex; attribute float aPhase; uniform vec3 uBend; uniform float uWind; uniform float uTime;`;
export const FLEX = `{ float f2=aFlex*aFlex; transformed += uBend*f2
  + uWind*f2*vec3(sin(uTime*5.1+aPhase*6.283+position.y*9.), .35*sin(uTime*7.3+aPhase*9.), cos(uTime*4.3+aPhase*5.+position.x*8.)); }`;
export const flexUniforms = () => ({ uBend: { value: new THREE.Vector3() }, uWind: { value: 0.01 } });

export function toon(o = {}) {
  const { rim = 0.5, flex = null, wear = 0, spec = 0, lift = 0, ...rest } = o;
  const m = new THREE.MeshToonMaterial({ gradientMap: ramp, ...rest });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRimCol: G.uRimCol, uRimAmt: G.uRimAmt, uTime: G.uTime, uRim: { value: rim }, uWear: { value: wear }, uSpec: { value: spec }, uLift: { value: lift } }, flex || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vRest;\n${flex ? FLEX_PARS : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRest=position;\n${flex ? FLEX : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest; uniform vec3 uRimCol; uniform float uRim,uRimAmt,uWear,uSpec,uLift;
      float h31(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      if(uWear>0.&&dot(diffuseColor.rgb,vec3(.33))<.14){ float w=n3(vRest*vec3(30.,46.,30.))*.6+n3(vRest*95.)*.4; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.03,uWear*smoothstep(.70,.73,w)); diffuseColor.rgb*=1.-uWear*.35*smoothstep(.70,.72,n3(vRest*21.+7.)); }`)
      .replace('#include <opaque_fragment>', `
      { float fr=1.-saturate(dot(normalize(vViewPosition),normal)); float up=saturate(.55+.6*normal.y+.5*abs(normal.x));
        outgoingLight+=uRimCol*uRimAmt*uRim*smoothstep(.62,.72,fr)*up*(diffuseColor.rgb*.7+.3);
        if(uSpec>0.){ float b=dot(normal,normalize(vec3(.15,.75,.6))); outgoingLight+=uSpec*vec3(.55,.65,1.)*smoothstep(.86,.90,b+.05*sin(vRest.x*160.)); }
        outgoingLight+=diffuseColor.rgb*uLift; }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon' + (flex ? 'F' : '');
  return m;
}
export function outlineMat({ width = 0.0016, color = 0x07060d, flex = null } = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uW: { value: width }, uC: { value: new THREE.Color(color) }, uTime: G.uTime, uFov: G.uFov, ...(flex || {}) },
    vertexShader: `#include <common>
      #include <skinning_pars_vertex>
      uniform float uW,uFov; ${flex ? FLEX_PARS : 'uniform float uTime;'}
      void main(){ vec3 objectNormal=normal;
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      vec3 transformed=position; ${flex ? FLEX : ''}
      #include <skinning_vertex>
      #ifdef USE_INSTANCING
        transformed=(instanceMatrix*vec4(transformed,1.)).xyz; objectNormal=mat3(instanceMatrix)*objectNormal;
      #endif
      vec4 mv=modelViewMatrix*vec4(transformed,1.); vec3 n=normalize(normalMatrix*objectNormal);
      mv.xyz+=n*uW*uFov*pow(clamp(-mv.z,.12,40.),.82); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uC; void main(){ gl_FragColor=vec4(uC,1.); }`,
  });
}
/** Adds an ink outline sibling to a mesh (shares geometry, skeleton, instances). */
export function ink(mesh, opt = {}) {
  const mat = outlineMat(opt); let o;
  if (mesh.isSkinnedMesh) { o = new THREE.SkinnedMesh(mesh.geometry, mat); o.bind(mesh.skeleton, mesh.bindMatrix); }
  else if (mesh.isInstancedMesh) { o = new THREE.InstancedMesh(mesh.geometry, mat, mesh.count); o.instanceMatrix = mesh.instanceMatrix; }
  else o = new THREE.Mesh(mesh.geometry, mat);
  o.frustumCulled = false; o.castShadow = o.receiveShadow = false; mesh.userData.ink = o;
  if (mesh.isSkinnedMesh) { mesh.parent.add(o); } else mesh.add(o);
  return o;
}
export const glsl = {
  noise: `float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+17.;a*=.5;}return s;}`,
};
