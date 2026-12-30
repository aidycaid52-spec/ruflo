// A rigged character: skeleton, skinned clothes, painted face, dynamic hair, 2-bone IK limbs.
import * as THREE from 'three';
import { V, clamp, lerp, hash } from '../core/util.js';
import { toon, ink, flexUniforms } from '../core/toon.js';
import { buildSkeleton, buildBody } from './body.js';
import { Face, headGeometry, FACE0 } from './face.js';
import { hairGeometry } from './hair.js';

/** Default pose. Hand/foot targets are in character space; hs/fs = 1 makes them follow the torso/pelvis. */
export const POSE0 = {
  x: 0, y: 0, z: 0, yaw: 0, hx: 0, hy: -0.003, hz: 0, hp: 0, hw: 0, hr: 0, sp: 0.03, sw: 0, sr: 0, np: 0.02, nw: 0, nr: 0,
  lh: [0.225, 0.80, 0.05], rh: [-0.225, 0.80, 0.05], hs: 1, le: [0.5, -0.35, -0.9], re: [-0.5, -0.35, -0.9], lt: [0, 0.05, 0], rt: [0, 0.05, 0], lc: 0.32, rc: 0.32,
  lf: [0.095, 0, 0.0], rf: [-0.095, 0, 0.0], fs: 0, lfp: 0, rfp: 0, lfw: 0.18, rfw: -0.18, lk: [0.12, 0, 1], rk: [-0.12, 0, 1], breath: 1,
};
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), m4 = new THREE.Matrix4();
const basis = (d, n) => { const x = d, z = n.clone().addScaledVector(d, -n.dot(d)).normalize(), y = V().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const eul = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const S2 = Math.SQRT1_2;

export class Character {
  constructor(cfg) {
    this.cfg = cfg; const sk = this.sk = buildSkeleton(cfg), B = this.B = sk.bones;
    const root = this.root = new THREE.Group(); root.name = cfg.name; root.add(B.hips); root.updateMatrixWorld(true);
    this.flexBody = flexUniforms(); this.flexHair = flexUniforms();
    const skel = new THREE.Skeleton(sk.list);
    this.body = new THREE.SkinnedMesh(buildBody(cfg, sk), toon({ vertexColors: true, side: THREE.DoubleSide, flex: this.flexBody, wear: cfg.wear || 0, rim: 0.55 }));
    this.body.name = cfg.name + '_body'; root.add(this.body); this.body.bind(skel, new THREE.Matrix4()); this.body.frustumCulled = false;
    ink(this.body, { width: 0.0021, flex: this.flexBody });
    this.face = new Face(cfg, cfg.faceRes || 1024);
    this.headMat = toon({ map: this.face.map, emissiveMap: this.face.emi, emissive: 0xffffff, emissiveIntensity: 1.5, rim: 0.4, lift: 0.06 });
    this.head = new THREE.Mesh(headGeometry(cfg.jaw || 1), this.headMat); this.head.name = cfg.name + '_head'; B.head.add(this.head); this.head.scale.setScalar(cfg.headK || 1.2); ink(this.head, { width: 0.0019 });
    const earG = new THREE.SphereGeometry(1, 12, 10), earM = toon({ color: cfg.col.skin, rim: 0.3 });
    for (const s of [-1, 1]) { const e = new THREE.Mesh(earG, earM); e.scale.set(0.012, 0.030, 0.019); e.position.set(s * 0.096, 0.098, -0.012); e.rotation.set(-0.25, 0, s * 0.18); this.head.add(e); ink(e, { width: 0.0019 }); }
    this.hair = new THREE.Mesh(hairGeometry(cfg.hair, cfg.col.hair, cfg.seed), toon({ vertexColors: true, flex: this.flexHair, rim: cfg.hairRim ?? 0.6, spec: cfg.hairSpec ?? 0.12 }));
    this.hair.name = cfg.name + '_hair'; B.head.add(this.hair); this.hair.scale.setScalar(cfg.headK || 1.2); ink(this.hair, { width: 0.0018, flex: this.flexHair });
    root.traverse(o => { if (o.isMesh && o.material.isMeshToonMaterial) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } });
    root.scale.setScalar(cfg.scale); this.wind = V(0, 0, 0); this.gust = 0.012; this.anim = () => ({});
    const R = sk.rest, d = (a, b) => R[b].clone().sub(R[a]).normalize();
    this.r = {}; for (const [s, m] of [['L', 1], ['R', -1]]) {
      const arm = V(m * S2, -S2, 0), an = V().crossVectors(arm, V(0, 0, -1)), t = d('th' + s, 'kn' + s), k = d('kn' + s, 'ft' + s);
      this.r[s] = { m, arm, armQ: basis(arm, an).invert(), thQ: basis(t, V().crossVectors(t, V(0, 0, 1))).invert(), knQ: basis(k, V().crossVectors(k, V(0, 0, 1))).invert(), nrm: V(-m * S2, -S2, 0) };
    }
  }
  ik(a, b, end, target, pole, qa, qb, la, lb) {
    const s = this.root.scale.x; la *= s; lb *= s; a.parent.updateWorldMatrix(true, false); const Qp = a.parent.getWorldQuaternion(new THREE.Quaternion()), A = a.position.clone().applyMatrix4(a.parent.matrixWorld);
    const D = target.clone().sub(A); let L = D.length(); D.divideScalar(L || 1); L = clamp(L, Math.abs(la - lb) + 0.02, (la + lb) * 0.997);
    const p = pole.clone().addScaledVector(D, -pole.dot(D)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1); p.normalize();
    const ca = clamp((la * la + L * L - lb * lb) / (2 * la * L), -1, 1), sa = Math.sqrt(1 - ca * ca), dA = D.clone().multiplyScalar(ca).addScaledVector(p, sa);
    const dB = D.clone().multiplyScalar(L).addScaledVector(dA, -la).normalize(), n = V().crossVectors(D, p).normalize();
    const QA = basis(dA, n).multiply(qa), QB = basis(dB, n).multiply(qb); a.quaternion.copy(Qp.invert().multiply(QA)); b.quaternion.copy(QA.clone().invert().multiply(QB)); return QB;
  }
  apply(p, t) {
    const { B, sk, root } = this, R = sk.rest; const br = Math.sin(t * 2.1 + (this.cfg.seed || 0)) * p.breath;
    root.position.set(p.x, p.y, p.z); root.rotation.set(0, p.yaw, 0);
    B.hips.position.set(R.hips.x + p.hx, R.hips.y + p.hy + br * 0.0022, R.hips.z + p.hz); B.hips.quaternion.copy(eul(p.hp, p.hw, p.hr));
    B.spine.quaternion.copy(eul(p.sp * 0.5, p.sw * 0.45, p.sr * 0.5)); B.chest.quaternion.copy(eul(p.sp * 0.5 - br * 0.012, p.sw * 0.55, p.sr * 0.5)); B.chest.scale.set(1 + br * 0.006, 1, 1 + br * 0.014);
    B.neck.quaternion.copy(eul(p.np * 0.4, p.nw * 0.4, p.nr * 0.4)); B.head.quaternion.copy(eul(p.np * 0.6 + br * 0.006, p.nw * 0.6, p.nr * 0.6));
    root.updateMatrixWorld(true); const rq = root.getWorldQuaternion(new THREE.Quaternion());
    const tgt = (v, bone, rest, k) => { const a = V(...v), w = a.clone().applyMatrix4(root.matrixWorld); if (k > 0) w.lerp(a.sub(rest).applyMatrix4(bone.matrixWorld), k); return w; };
    const cq = B.chest.getWorldQuaternion(new THREE.Quaternion()), hq = B.hips.getWorldQuaternion(new THREE.Quaternion());
    for (const s of ['L', 'R']) {
      const l = s.toLowerCase(), r = this.r[s], m = r.m, tw = p[l + 't'], c = p[l + 'c'];
      this.ik(B['ua' + s], B['fa' + s], null, tgt(p[l + 'h'], B.chest, R.chest, p.hs), V(...p[l + 'e']).applyQuaternion(cq), r.armQ, r.armQ, sk.len.up, sk.len.fo);
      B['hd' + s].quaternion.setFromAxisAngle(r.arm, m * tw[0]).multiply(q1.setFromAxisAngle(V(0, 0, 1), m * tw[1])).multiply(q2.setFromAxisAngle(r.nrm, m * tw[2]));
      ['f1', 'f2', 'f3', 'f4'].forEach((f, i) => { const k = clamp(c * (1 + 0.08 * i) + 0.02 * Math.sin(t * 1.7 + i)); B[f + 'a' + s].quaternion.setFromAxisAngle(V(0, 0, 1), -m * k * 1.5).multiply(q1.setFromAxisAngle(r.nrm, m * (i - 1.5) * 0.09 * (1 - c))); B[f + 'b' + s].quaternion.setFromAxisAngle(V(0, 0, 1), -m * k * 1.75); });
      // thumb folds over the curled fingers
      const dir = (a, z, n) => r.arm.clone().multiplyScalar(a).add(V(0, 0, z)).addScaledVector(r.nrm, n).normalize(), t0 = dir(0.62, 0.72, 0.25), tk = clamp((c - 0.12) / 0.45), I = new THREE.Quaternion(), qa = new THREE.Quaternion().setFromUnitVectors(t0, dir(0.60, 0.10, 0.80)), qb = new THREE.Quaternion().setFromUnitVectors(t0, dir(0.45, -0.85, 0.30)); qa.copy(I.clone().slerp(qa, tk)); qb.copy(I.clone().slerp(qb, tk)); B['tha' + s].quaternion.copy(qa); B['thb' + s].quaternion.copy(qa.clone().invert().multiply(qb));
      const fp = p[l + 'fp'], fw = p[l + 'fw'], f = p[l + 'f'], up = Math.max(0, fp), an = [f[0] + Math.sin(fw) * Math.sin(up) * 0.05, f[1] + 0.075 + Math.sin(up) * 0.115, f[2] - 0.012 + (1 - Math.cos(up)) * 0.1];
      const Qk = this.ik(B['th' + s], B['kn' + s], null, tgt(an, B.hips, R.hips, p.fs), V(...p[l + 'k']).applyQuaternion(q2.copy(rq).slerp(hq, Math.max(p.fs, 0.35))), r.thQ, r.knQ, sk.len.th, sk.len.sh);
      const Qf = rq.clone().multiply(eul(fp, fw, 0)).slerp(Qk, p.fs); B['ft' + s].quaternion.copy(Qk.clone().invert().multiply(Qf));
    }
    root.updateMatrixWorld(true);
  }
  update(t) {
    const a = this.anim(t), pose = { ...POSE0, ...a }, dt = 0.10; let hp, cp, hq0;
    this.apply({ ...POSE0, ...this.anim(t - dt) }, t - dt); hp = this.B.head.localToWorld(V(0, 0.2, 0)); cp = this.B.hips.getWorldPosition(V()); hq0 = 0;
    this.apply(pose, t); const s = this.root.scale.x;
    const lag = (bone, prev, off, uni, g, lim, wg) => { const q = bone.getWorldQuaternion(new THREE.Quaternion()).invert(), b = prev.sub(bone.localToWorld(off)).multiplyScalar(g / s).addScaledVector(this.wind, wg); if (b.length() > lim) b.setLength(lim); uni.uBend.value.copy(b.applyQuaternion(q)); uni.uWind.value = this.gust * wg; };
    lag(this.B.head, hp, V(0, 0.2, 0), this.flexHair, 0.40, 0.075, 1); lag(this.B.hips, cp, V(), this.flexBody, 0.55, 0.20, 2.0);
    const bk = this.cfg.seed || 1, bt = t / 2.6 + bk * 0.37, bi = Math.floor(bt), bf = (bt - bi - 0.15 - 0.6 * hash(bi + bk * 9)) * 2.6, blink = a.noBlink ? 1 : clamp(Math.abs(bf) / 0.075);
    const f = { ...FACE0, ...(a.face || {}) }; f.open *= blink; this.face.draw(f); this.glow = f.glow;
  }
  /** World position of a bone (optionally offset in bone space). */
  at(bone, x = 0, y = 0, z = 0) { return this.B[bone].localToWorld(V(x, y, z)); }
}
