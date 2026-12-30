// Post: bloom, grading, radial blur, anime speed lines, impact inversion, vignette, UI composite.
import * as THREE from 'three';
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
export class Post {
  constructor(r, w, h, ui, samples) {
    this.r = r; this.w = w; this.h = h; const o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.rt = new THREE.WebGLRenderTarget(w, h, { ...o, depthBuffer: true, samples }); this.dn = []; for (let i = 0; i < 5; i++) { const q = 2 ** (i + 2); const a = () => new THREE.WebGLRenderTarget(Math.ceil(w / q), Math.ceil(h / q), o); this.dn.push([a(), a()]); }
    this.cam = new THREE.Camera(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.s = new THREE.Scene(); this.s.add(this.q); const M = (u, f) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false });
    this.bright = M({ t: { value: null }, px: { value: new THREE.Vector2() }, th: { value: 1.05 } }, 'uniform sampler2D t; uniform vec2 px; uniform float th; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=min(texture2D(t,v+o*px).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(th,th+.5,l),1.); }');
    this.blur = M({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }');
    const u = this.u = { t: { value: this.rt.texture }, ui: { value: ui }, uTime: { value: 0 }, uAsp: { value: w / h }, uBloom: { value: 0 }, uExp: { value: 1 }, uSat: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uVig: { value: 0.3 }, uRad: { value: 0 }, uRC: { value: new THREE.Vector2(0.5, 0.5) }, uLines: { value: 0 }, uLC: { value: new THREE.Color(1, 1, 1) }, uLR: { value: 0.35 }, uFlash: { value: 0 }, uFC: { value: new THREE.Color(1, 1, 1) }, uInv: { value: 0 }, uCA: { value: 0 }, uFade: { value: 0 }, uShad: { value: new THREE.Color(0.02, 0.0, 0.05) } }; for (let i = 0; i < 5; i++) u['b' + i] = { value: this.dn[i][0].texture };
    this.comp = M(u, `uniform sampler2D t,ui,b0,b1,b2,b3,b4; uniform float uTime,uAsp,uBloom,uExp,uSat,uVig,uRad,uLines,uLR,uFlash,uInv,uCA,uFade; uniform vec3 uTint,uLC,uFC,uShad; uniform vec2 uRC;
      float h1(float n){return fract(sin(n*91.7)*43758.5);} vec3 S(vec2 p){ return texture2D(t,p).rgb; }
      vec3 aces(vec3 x){ x=max(x,0.); vec3 y=mix(x,.6+.4*(1.-exp(-(x-.6)/.4)),step(.6,x)); return pow(clamp(y,0.,1.),vec3(1./2.2)); }
      void main(){ vec2 d=v-uRC; vec3 c;
        if(uRad>0.001){ c=vec3(0.); for(int i=0;i<10;i++){ c+=S(v-d*uRad*float(i)/10.);} c/=10.; } else c=S(v);
        if(uCA>0.001){ c.r=S(v+d*uCA).r; c.b=S(v-d*uCA).b; }
        c+=(texture2D(b0,v).rgb*.5+texture2D(b1,v).rgb*.6+texture2D(b2,v).rgb*.7+texture2D(b3,v).rgb*.7+texture2D(b4,v).rgb*.7)*uBloom;
        c*=uExp*uTint; c=aces(c); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,uSat); c+=uShad*(1.-l);
        if(uLines>0.001){ vec2 p=vec2(d.x*uAsp,d.y); float r=length(p),a=atan(p.y,p.x); float fr=floor(uTime*15.); float s=0.; for(int k=0;k<2;k++){ float N=k==0?90.:170.; float id=floor((a/6.2832+.5)*N); float q=h1(id+fr*13.+float(k)*50.); float w=abs(fract((a/6.2832+.5)*N)-.5); float st=uLR+.30*h1(id*3.1+fr); s+=step(.62,q)*smoothstep(.5,.1,w*(1.6-smoothstep(st,st+.5,r)))*smoothstep(st,st+.12,r); } c=mix(c,uLC,clamp(s,0.,1.)*uLines); }
        c*=1.-uVig*smoothstep(.35,1.05,length((v-.5)*vec2(1.,1.1))*1.35);
        if(uInv>.001){ float g=smoothstep(.36,.42,dot(c,vec3(.33))); c=mix(c,vec3(1.-g)*vec3(1.,.96,.9),uInv); }
        c=mix(c,uFC,uFlash); c*=1.-uFade; vec4 o=texture2D(ui,v); c=c*(1.-o.a)+o.rgb; c+=(h1(dot(gl_FragCoord.xy,vec2(.129,.782))+uTime)-.5)*.014; gl_FragColor=vec4(c,1.); }`);
  }
  reset() { const u = this.u; u.uBloom.value = 0.36; u.uExp.value = 1; u.uSat.value = 1.08; u.uTint.value.setRGB(1, 1, 1); u.uVig.value = 0.32; u.uRad.value = 0; u.uRC.value.set(0.5, 0.5); u.uLines.value = 0; u.uLC.value.setRGB(1, 1, 1); u.uLR.value = 0.35; u.uFlash.value = 0; u.uFC.value.setRGB(1, 1, 1); u.uInv.value = 0; u.uCA.value = 0; u.uFade.value = 0; }
  pass(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.s, this.cam); }
  render(scene, cam, t) {
    const r = this.r; r.setRenderTarget(this.rt); r.render(scene, cam); this.u.uTime.value = t; let src = this.rt.texture, sw = this.w, sh = this.h;
    this.dn.forEach(([a, b], i) => { this.bright.uniforms.t.value = src; this.bright.uniforms.th.value = i ? -1 : 1.0; this.bright.uniforms.px.value.set(1 / sw, 1 / sh); this.pass(this.bright, a); this.blur.uniforms.t.value = a.texture; this.blur.uniforms.d.value.set(1 / a.width, 0); this.pass(this.blur, b); this.blur.uniforms.t.value = b.texture; this.blur.uniforms.d.value.set(0, 1 / a.height); this.pass(this.blur, a); src = a.texture; sw = a.width; sh = a.height; });
    this.pass(this.comp, null);
  }
}
