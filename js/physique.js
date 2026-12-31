'use strict';
/* ===== Physique : corps qui tombent (pantins articulés), objets renversés, suspension, traces, fumée, éclats ===== */
/* ---- Pantin : 14 points reliés, chaque os suit les points ---- */
const RAGS = new Set(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qc = new THREE.Quaternion(), _ma = new THREE.Matrix4(), _r1 = new V3(), _r2 = new V3(), _r3 = new V3(), _r4 = new V3();
const ROS = { pel: 'Pelvis', tor: 'Spine2', cou: 'Neck', tet: 'Head', eg: 'L_UpperArm', cg: 'L_Forearm', mg: 'L_Hand', ed: 'R_UpperArm', cd: 'R_Forearm', md: 'R_Hand', hg: 'L_Thigh', gg: 'L_Calf', pg: 'L_Foot', hd: 'R_Thigh', gd: 'R_Calf', pd: 'R_Foot' }, ROK = Object.keys(ROS), RAYON = { pel: .17, tor: .185, cou: .13, tet: .15, eg: .115, ed: .115, cg: .07, cd: .07, mg: .05, md: .05, hg: .135, hd: .135, gg: .085, gd: .085, pg: .07, pd: .07 };
const LIENS = [['pel', 'tor'], ['tor', 'cou'], ['cou', 'tet'], ['eg', 'cg'], ['cg', 'mg'], ['ed', 'cd'], ['cd', 'md'], ['hg', 'gg'], ['gg', 'pg'], ['hd', 'gd'], ['gd', 'pd'], ['hg', 'hd'], ['pel', 'hg'], ['pel', 'hd'], ['eg', 'ed'], ['cou', 'eg'], ['cou', 'ed'], ['tor', 'eg'], ['tor', 'ed'], ['hg', 'eg'], ['hd', 'ed'], ['hg', 'ed'], ['hd', 'eg'], ['pel', 'cou']];
/* écarts autorisés : [a, b, mini, maxi] en part de la longueur debout */
const BORNES = [['hg', 'pg', .5, 1], ['hd', 'pd', .5, 1], ['eg', 'mg', .35, 1], ['ed', 'md', .35, 1], ['tor', 'tet', .8, 1.05], ['pel', 'gg', .55, 9], ['pel', 'gd', .55, 9], ['gg', 'gd', .6, 4.5], ['pg', 'pd', .5, 6], ['cg', 'tor', .75, 9], ['cd', 'tor', .75, 9], ['mg', 'pel', .5, 9], ['md', 'pel', .5, 9]];
/* vitesse de départ de chaque partie du corps : c'est elle qui décide de la façon de tomber */
function elanChute(type, k, h, vx, vy, vz, w, o) {
  const v = Math.hypot(vx, vz) || .01, fx = vx / v, fz = vz / v, F = (a, y, s = 0) => new V3(fx * a + fz * s, y, fz * a - fx * s), R = (a, c) => { const x = w.x - o.x, z = w.z - o.z; return a.add(new V3(z * c, 0, -x * c)); }, tete = k === 'tet' || k === 'cou', jb = /^[gp][gd]$/.test(k);
  switch (type) {
    case 'gauche': return R(F(.5 + 1.2 * h, .1, -(-.7 + 2.9 * h)), 5.5); /* tourne sur lui-même et part de côté */
    case 'droite': return R(F(.5 + 1.2 * h, .1, -.7 + 2.9 * h), -5.5);
    case 'menton': return F(.5 + 2.3 * h, 1.2 + 1.7 * h); /* décollé du sol, à plat dos */
    case 'ventre': return jb ? F(-.2, 0) : tete ? F(-1.9, -1.2) : k === 'pel' || k[0] === 'h' ? F(1.4, .1) : F(-.6, -.7); /* plié en deux, tombe en avant */
    case 'recul': return jb ? F(3.2, .9) : k === 'pel' || k[0] === 'h' ? F(4.3, 1.1) : F(3.1 + .3 * h, .8); /* projeté en arrière, tombe assis puis roule */
    case 'jambe': case 'fauche': return jb ? F(.6, 1.2, 4.2) : k === 'pel' || k[0] === 'h' ? F(.1, .5, 1.6) : F(.2, .1, -1.3); /* jambes fauchées, tombe sur le flanc */
    case 'mou': return jb ? F(-.6, 0) : k === 'pel' || k[0] === 'h' ? F(.3, -1.2) : F(-.35 - .3 * h, -.8, .5); /* les genoux lâchent */
    case 'projete': return R(F(-1.8 - h * .6, 1.9 + (jb ? 1.6 : -.3), 1.6), 4); /* passe par-dessus la hanche */
    case 'bas': return F(v * (1.25 - h * .75), vy);
    default: return Math.abs(k.charCodeAt(0)) && F(v * (.15 + h * 1.0), vy * (.6 + h * .5), (h - .5) * .7);
  }
}
class Pantin {
  constructor(G, y, vx, vy, vz, coup, f = 1) {
    this.G = G; this.t = 0; this.cal = 0; this.y = y; const os = G.userData.os; G.updateMatrixWorld(true); this.p = {}; this.o = {}; this.B = {};
    for (const k of ROK) { const b = os['Bip01_' + ROS[k]]; const w = b.getWorldPosition(new V3()); if (k === 'tet') w.y += .09; this.B[k] = b; this.p[k] = w; const h = clamp((w.y - y) / 1.6, 0, 1.1), e = elanChute(coup, k, h, vx, vy, vz, w, G.position); this.o[k] = w.clone().sub(e.add(new V3((Math.random() - .5) * .5, 0, (Math.random() - .5) * .5)).multiplyScalar(1 / 120)); }
    this.sp = os.Bip01_Spine; this.s1 = os.Bip01_Spine1; const d = (a, b) => this.p[a].distanceTo(this.p[b]); this.L = LIENS.map(([a, b]) => [a, b, d(a, b)]); const lj = d('hg', 'gg') + d('gg', 'pg'), lb = d('eg', 'cg') + d('cg', 'mg'), sp = d('gg', 'gd');
    this.N = BORNES.map(([a, b, m, M]) => { const r = a === 'gg' || a === 'pg' ? Math.max(sp, .16) : /^h/.test(a) ? lj : /^e/.test(a) ? lb : d(a, b); const mol = /^[he]/.test(a) ? .8 + Math.random() * .17 : 1; return [a, b, r * m, r * M * .995, mol]; }); /* le corps se relâche : genoux et coudes plient un peu, chacun à sa façon */
    /* orientation de départ de chaque os, relative à son repère */
    const q = b => b.getWorldQuaternion(new THREE.Quaternion()); this.q0 = { bas: this.repBas(new THREE.Quaternion()).invert().multiply(q(this.B.pel)), haut: this.repHaut(new THREE.Quaternion()).invert().multiply(q(this.B.tor)) };
    this.q1 = [this.sp, this.s1].map((b, i) => this.mi(new THREE.Quaternion(), (i + 1) / 3).invert().multiply(q(b))); this.qn = this.repHaut(new THREE.Quaternion()).invert().multiply(q(this.B.cou)); this.qt = this.repHaut(new THREE.Quaternion()).invert().multiply(q(this.B.tet));
    this.m = [['eg', 'cg'], ['cg', 'mg'], ['ed', 'cd'], ['cd', 'md'], ['hg', 'gg'], ['gg', 'pg'], ['hd', 'gd'], ['gd', 'pd']].map(([a, b]) => ({ a, b, q: q(this.B[a]), d: this.p[b].clone().sub(this.p[a]).normalize() }));
    this.d0 = this.B.pel.getWorldPosition(new V3()).sub(this.milieu(new V3())); const Q = this.repBas(new THREE.Quaternion()).invert(); this.d0.applyQuaternion(Q); RAGS.add(this);
  }
  milieu(v) { return v.copy(this.p.hg).add(this.p.hd).multiplyScalar(.5); }
  base(q, X, Y) { X.normalize(); const Z = _r3.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); _ma.makeBasis(X, Y, Z); return q.setFromRotationMatrix(_ma); }
  repBas(q) { return this.base(q, _r1.subVectors(this.p.hg, this.p.hd), _r2.copy(this.p.tor).sub(this.milieu(_r4))); }
  repHaut(q) { return this.base(q, _r1.subVectors(this.p.eg, this.p.ed), _r2.subVectors(this.p.cou, this.p.pel)); }
  mi(q, k) { this.repBas(q); this.repHaut(_qc); return q.slerp(_qc, k); }
  pas(dt) {
    this.t += dt; if (this.cal > .6) return; const n = clamp(Math.round(dt * 120), 1, 6), h = 1 / 120; let mv = 0;
    for (let s = 0; s < n; s++) {
      for (const k of ROK) { const p = this.p[k], o = this.o[k], vx = (p.x - o.x) * .996, vy = (p.y - o.y) * .998, vz = (p.z - o.z) * .996; o.copy(p); p.x += vx; p.y += vy - 11 * h * h; p.z += vz; mv = Math.max(mv, Math.abs(vx) + Math.abs(vy) + Math.abs(vz)); }
      for (let i = 0; i < 5; i++) {
        for (const [a, b, l] of this.L) this.lien(a, b, l, l); const rl = clamp((this.t - .1) / .5, 0, 1); for (const [a, b, m, M, q] of this.N) this.lien(a, b, m, M * (1 + (q - 1) * rl));
        for (const k of ROK) { const p = this.p[k], o = this.o[k], r = RAYON[k]; let g = sol(p.x, p.z, p.y + 1.2); if (g < -20) g = this.y - 3; if (p.y < g + r) { p.y = g + r; const f = .32; o.x += (p.x - o.x) * f; o.z += (p.z - o.z) * f; if (p.y - o.y < 0) o.y = p.y + (p.y - o.y) * .22; } }
      }
      if (!(s % 2)) for (const k of ['pel', 'tor', 'tet', 'gg', 'gd']) { const p = this.p[k], x = p.x, z = p.z; if (push(p, RAYON[k] + .03, p.y)) { const o = this.o[k]; o.x += (p.x - x) * .6; o.z += (p.z - z) * .6; } }
    }
    this.cal = mv < .0011 && this.t > .8 ? this.cal + dt : 0;
  }
  lien(a, b, m, M) { const A = this.p[a], B = this.p[b], x = B.x - A.x, y = B.y - A.y, z = B.z - A.z, d = Math.sqrt(x * x + y * y + z * z) || .001; if (d >= m && d <= M) return; const k = (d - (d < m ? m : M)) / d * .5; A.x += x * k; A.y += y * k; A.z += z * k; B.x -= x * k; B.y -= y * k; B.z -= z * k; }
  met(b, q) { b.parent.updateWorldMatrix(false, false); b.parent.getWorldQuaternion(_qb).invert(); b.quaternion.copy(_qb.multiply(q)); b.updateMatrix(); b.matrixWorld.multiplyMatrices(b.parent.matrixWorld, b.matrix); }
  pose() {
    const G = this.G, B = this.B; G.updateMatrixWorld(true); const q = this.repBas(new THREE.Quaternion()), c = this.milieu(new V3()).add(_r1.copy(this.d0).applyQuaternion(q)); B.pel.parent.worldToLocal(c); B.pel.position.copy(c); this.met(B.pel, _qa.copy(q).multiply(this.q0.bas));
    [this.sp, this.s1].forEach((b, i) => { this.mi(_qa, (i + 1) / 3); this.met(b, _qa.multiply(this.q1[i])); }); this.repHaut(_qa); this.met(B.tor, _qa.multiply(this.q0.haut)); this.repHaut(_qa); this.met(B.cou, _qa.multiply(this.qn)); this.repHaut(_qa);
    const cible = _r1.subVectors(this.p.tet, this.p.cou).normalize(), act = _r2.subVectors(this.p.cou, this.p.tor).normalize(); _qc.setFromUnitVectors(act, cible).slerp(new THREE.Quaternion(), .5); this.met(B.tet, _qc.multiply(_qa.multiply(this.qt)));
    for (const m of this.m) { const b = B[m.a]; for (let o = b.parent; o && o !== B.tor && o !== B.pel; o = o.parent) if (/Clavicle/.test(o.name)) { o.updateMatrix(); o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); } _qc.setFromUnitVectors(m.d, _r1.subVectors(this.p[m.b], this.p[m.a]).normalize()); this.met(b, _qc.multiply(m.q)); }
  }
  /* se relever : le corps glisse de sa pose à terre vers l'animation */
  photo() { const l = []; this.G.traverse(o => { if (o.isBone) l.push([o, o.quaternion.clone()]); }); return { l, y: this.B.pel.position.clone(), t: 0 }; }
}
function fondPantin(G, R, dt) { if (!R) return false; R.t += dt; const k = clamp(R.t / .7, 0, 1), e = k * k * (3 - 2 * k); for (const [o, q] of R.l) o.quaternion.copy(_qa.copy(q).slerp(o.quaternion, e)); const p = G.userData.P; p.position.lerpVectors(R.y, _r1.copy(p.position), e); return k < 1; }
/* remplace la chute animée par une vraie chute */
function chute(b, h, f, coup) { b.relv = null; const G = b.mesh; if (G.leger || !G.visible || RAGS.size > (mobile ? 3 : 8) || Math.hypot(b.x - cam.position.x, b.z - cam.position.z) > 38) return false; const v = coup === 'bas' ? 2.7 * f : 2.1 + f * .8; b.rag = new Pantin(G, b.y, Math.sin(h) * v, coup === 'bas' ? 1.4 + f * .75 : .5, Math.cos(h) * v, coup, f); return true; }
function majPantin(p, dt) { const R = p.rag; if (!R) return false; if (p.mesh.leger || p.mesh !== R.G) { finPantin(p); return false; } R.pas(dt); p.x = R.p.pel.x; p.z = R.p.pel.z; const g = sol(p.x, p.z, R.p.pel.y + 1); p.y = g < -20 ? R.y : g; p.mesh.position.set(p.x, p.y, p.z); R.pose(); return true; }
function finPantin(p, releve) { const R = p.rag; if (!R) return; RAGS.delete(R); p.rag = null; if (!releve || p.mesh.leger) return; p.relv = R.photo(); const h = Math.atan2(R.p.pel.x - R.p.tet.x, R.p.pel.z - R.p.tet.z), c = Math.cos(h - p.mesh.rotation.y), s = Math.sin(h - p.mesh.rotation.y); /* le corps garde sa place quand on tourne le repère */
  const av = R.B.pel.getWorldQuaternion(new THREE.Quaternion()); p.mesh.rotation.y = h; p.mesh.updateMatrixWorld(true); p.relv.l.forEach(q => { if (q[0] === R.B.pel) { q[0].parent.getWorldQuaternion(_qb).invert(); q[1].copy(_qb.multiply(av)); } }); const w = p.relv.y; w.set(w.x * c - w.z * s, w.y, w.z * c + w.x * s); }

/* ---- Particules : fumée de pneus, poussière, étincelles, éclats de verre ---- */
const FUM = { n: 90, i: 0, l: [], g: null }, ECL = { n: 130, i: 0, l: [], o: null }, TRC = { n: 700, i: 0, g: null };
function creePhysique() {
  { const n = FUM.n, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('d', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); for (let i = 0; i < n; i++) FUM.l.push({ t: 1, d: 1, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, s: 1, c: 1 });
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { lum: { value: 1 }, col: SKY.hor, H: { value: 600 } }, vertexShader: 'attribute vec4 d;varying vec4 v;uniform float H;void main(){v=d;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(320.,d.x*H/max(.4,-p.z));}', fragmentShader: 'varying vec4 v;uniform vec3 col;uniform float lum;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;float a=smoothstep(1.,.1,r+n(q*5.+v.w*20.)*.55-.2)*v.y;if(a<.004)discard;gl_FragColor=vec4((col*.75+.12*lum)*v.z,a);}' });
    const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; scene.add(o); FUM.g = g; FUM.m = m; }
  { const o = ECL.o = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(.035), new THREE.MeshStandardMaterial({ roughness: .2, metalness: .5, color: 0xffffff }), ECL.n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); _ma.makeScale(0, 0, 0); for (let i = 0; i < ECL.n; i++) { o.setMatrixAt(i, _ma); o.setColorAt(i, _c.set('#fff')); ECL.l.push({ t: 0 }); } scene.add(o); }
  { const n = TRC.n, g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n * 4), 1)); for (let i = 0; i < n; i++) I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); g.setIndex(I);
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;void main(){gl_FragColor=vec4(.012,.012,.014,v);}' })); o.frustumCulled = false; o.renderOrder = 1; scene.add(o); TRC.g = g; }
}
function fumee(x, y, z, s = .5, c = 1, d = 1.1, vx = 0, vz = 0) { const f = FUM.l[FUM.i = (FUM.i + 1) % FUM.n]; if (!f) return; Object.assign(f, { t: 0, d, x, y, z, vx: vx + (Math.random() - .5) * .8, vy: .5 + Math.random() * .7, vz: vz + (Math.random() - .5) * .8, s, c }); }
function eclats(x, y, z, n, f, c = ['#dfeef2', '#b9cdd4', '#8a8f92']) { if (!ECL.o) return; for (let k = 0; k < n; k++) { const i = ECL.i = (ECL.i + 1) % ECL.n, e = ECL.l[i], a = Math.random() * 6.28, v = Math.random() * f; Object.assign(e, { t: 5 + Math.random() * 3, x, y, z, vx: Math.cos(a) * v, vy: 1 + Math.random() * f * .7, vz: Math.sin(a) * v, r: Math.random() * 6, w: (Math.random() - .5) * 20, s: .4 + Math.random() }); ECL.o.setColorAt(i, _c.set(pick(c))); } ECL.o.instanceColor.needsUpdate = true; }
function trace(c, k, x, z, on) { const T = c.tr ||= {}; if (!on) { T[k] = null; return; } const y = sol(x, z, c.y + 1); if (y < -20) return; const p = T[k], dx = -Math.cos(c.h) * .1, dz = Math.sin(c.h) * .1; if (p && Math.hypot(x - p[0], z - p[2]) < .28) return; if (p) { const i = TRC.i = (TRC.i + 1) % TRC.n, A = TRC.g.attributes.position.array, o = i * 12; A.set([p[0] + dx, p[1], p[2] + dz, p[0] - dx, p[1], p[2] - dz, x + dx, y + .02, z + dz, x - dx, y + .02, z - dz], o); const a = TRC.g.attributes.a.array; a[i * 4] = a[i * 4 + 1] = p[3]; a[i * 4 + 2] = a[i * 4 + 3] = on; TRC.g.attributes.position.needsUpdate = TRC.g.attributes.a.needsUpdate = true; } T[k] = [x, y + .02, z, on]; }

/* ---- Voiture : suspension à ressort, pneus qui glissent ---- */
function suspend(c, dt) {
  const s = Math.sin(c.h), k = Math.cos(c.h), vf = c.vx * s + c.vz * k, vl = c.vx * k - c.vz * s, a = clamp((vf - (c.vf0 ?? vf)) / Math.max(dt, .004), -22, 22), w = angle(c.h, c.h0 ?? c.h) / Math.max(dt, .004); c.vf0 = vf; c.h0 = c.h; c.af = lerp(c.af || 0, a, clamp(dt * 9, 0, 1)); const lat = clamp(-w * vf, -14, 14), n = Math.max(1, Math.ceil(dt / .012)), h = dt / n;
  c.sp ||= { p: 0, vp: 0, r: 0, vr: 0, y: 0, vy: 0 }; const S = c.sp; for (let i = 0; i < n; i++) { S.vp += ((-c.af * .0062 - S.p) * 95 - S.vp * 9) * h; S.p += S.vp * h; S.vr += ((lat * .0078 - S.r) * 80 - S.vr * 7.5) * h; S.r += S.vr * h; S.vy += (-S.y * 130 - S.vy * 8) * h; S.y += S.vy * h; }
  const g = sol(c.x, c.z, c.y + 1.2); if (g > -20) { const dg = clamp((g - (c.g0 ?? g)) / Math.max(dt, .004), -4, 4); S.vy += clamp(((c.dg0 ?? dg) - dg) * -.35, -1.4, 1.4) * .6; c.dg0 = dg; c.g0 = g; } S.y = clamp(S.y, -.1, .1); S.p = clamp(S.p, -.12, .12); S.r = clamp(S.r, -.14, .14);
  if (c === P.car || c.role === 'police') { const glis = Math.abs(vl) > 2.3 || (c.hb && Math.abs(vf) > 3) || (c.thr < 0 && vf > 9) || (c.thr > 0 && vf > .3 && vf < 4 && c === P.car && c.thr > .9), f = clamp(Math.abs(vl) * .16 + (c.hb ? .45 : .2), 0, .75), L = c.t.len * .31, W = c.t.w * .4; if (c.type !== 'scooter') for (const [i, l, b] of [[0, -L, W], [1, -L, -W], [2, L, W], [3, L, -W]]) { const x = c.x + s * l + k * b, z = c.z + k * l - s * b, on = glis && !(i > 1 && c.thr > 0 && Math.abs(vl) < 2.3); trace(c, i, x, z, on ? f : 0); if (on && i < 2 && Math.random() < dt * 26) fumee(x, c.y + .15, z, .35 + f * .5, 1.05, 1.2, c.vx * .15, c.vz * .15); } c.crisse = glis ? f : 0; if (c === P.car && glis && Math.abs(vf) + Math.abs(vl) > 5) crisse(f); }
  if (c.dega > 26 && Math.random() < dt * 9) fumee(c.x + s * c.t.len * .38, c.y + 1, c.z + k * c.t.len * .38, .4, c.dega > 60 ? .25 : .8, 2, 0, 0);
}
let crT = 0; function crisse(f) { const t = performance.now(); if (t < crT || !AC) return; crT = t + 170; bruit(.2, 1900 + Math.random() * 500, .05 + f * .1); }
function chocAuto(c, v, x, z) { c.dega = (c.dega || 0) + v; c.sp && (c.sp.vp += clamp(v * .05, 0, .9) * (Math.random() < .5 ? -1 : 1), c.sp.vr += (Math.random() - .5) * v * .1); if (v < 5) return; x ??= c.x + Math.sin(c.h) * c.t.len * .48; z ??= c.z + Math.cos(c.h) * c.t.len * .48; eclats(x, c.y + .7, z, Math.min(26, v * 1.8 | 0), 1.5 + v * .28, ['#dfeef2', '#b9cdd4', '#c23b2e', '#ffb545', '#33393c']); for (let i = 0; i < 3; i++) fumee(x, c.y + .4, z, .5, .85, 1); }

/* ---- Mobilier que l'on renverse ---- */
const RENV = [], VOLE = []; let renvT = 0, RPRES = [];
function renversable(k, geos, mats, liste, h, m) { RENV.push({ k, geos, mats, liste, h, m }); }
function majRenverse(dt) {
  if ((renvT -= dt) < 0) { renvT = .4; RPRES = []; for (const R of RENV) for (const o of R.liste) { const d = Math.abs(o.x - P.x) + Math.abs(o.z - P.z); if (o.off && d > 260) o.off = false; else if (!o.off && d < 46) RPRES.push([R, o]); } }
  for (const c of [P.car, ...polices]) { if (!c) continue; const v = Math.hypot(c.vx, c.vz); if (v < 2) continue; const s = Math.sin(c.h), k = Math.cos(c.h); for (const [R, o] of RPRES) { if (o.off || Math.abs(o.y - c.y) > 1.5) continue; const f = (o.x - c.x) * s + (o.z - c.z) * k, l = (o.x - c.x) * k - (o.z - c.z) * s; if (Math.abs(f) > c.t.len / 2 + .25 || Math.abs(l) > c.t.w / 2 + .22) continue; o.off = true; renverse(R, o, c.vx, c.vz, v); const p = 1 - R.m * .1; c.vx *= p; c.vz *= p; sfx.choc(Math.min(9, 2 + v * .4)); if (c === P.car) secousse = calm ? 0 : Math.min(.2, v * .012); c.sp && (c.sp.vy += .3); chocAuto(c, v * .25 * R.m); eclats(o.x, o.y + .5, o.z, 4, 3, ['#6d7a74', '#30383c']); } }
  for (let i = VOLE.length - 1; i >= 0; i--) { const q = VOLE[i]; q.t += dt; if (q.t > 40 || Math.hypot(q.g.position.x - P.x, q.g.position.z - P.z) > 160) { scene.remove(q.g); VOLE.splice(i, 1); continue; } if (q.dort) continue; const n = Math.max(1, Math.ceil(dt / .016)), h = dt / n; for (let j = 0; j < n; j++) { const p = q.g.position; q.v.y -= 11 * h; p.addScaledVector(q.v, h); const w = q.w.length(); if (w > .01) q.g.quaternion.premultiply(_qa.setFromAxisAngle(_r1.copy(q.w).divideScalar(w), w * h)); const g = sol(p.x, p.z, p.y + 1), up = _r2.set(0, 1, 0).applyQuaternion(q.g.quaternion), bas = Math.abs(up.y) * q.h / 2 + Math.sqrt(Math.max(0, 1 - up.y * up.y)) * q.r; if (g > -20 && p.y < g + bas) { p.y = g + bas; if (q.v.y < -1) { bruit(.06, 420 + Math.random() * 300, .12); q.v.y *= -.32; } else q.v.y = 0; q.v.x *= .82; q.v.z *= .82; /* couple qui couche l'objet */ const T = _r3.set(up.z, 0, -up.x).multiplyScalar(up.y > 0 ? 9 : -9); q.w.multiplyScalar(.9).addScaledVector(T, h); if (Math.abs(up.y) < .14 && q.v.lengthSq() < .05) { q.w.multiplyScalar(.7); if (q.w.lengthSq() < .02) q.dort = true; } } const o = { x: p.x, z: p.z }; if (push(o, q.r, p.y)) { p.x = o.x; p.z = o.z; q.v.x *= -.3; q.v.z *= -.3; } } }
}
function renverse(R, o, vx, vz, v) { const g = new THREE.Group(); R.geos.forEach((G, i) => { const m = new THREE.Mesh(G, R.mats[i]); m.position.y = -R.h / 2; m.castShadow = true; g.add(m); }); g.position.set(o.x, o.y + R.h / 2 + .05, o.z); g.rotation.y = o.r || 0; scene.add(g); instX = 1e9; const f = 1.15 / Math.sqrt(R.m); VOLE.push({ g, h: R.h, r: Math.min(.32, .12 + R.m * .1), t: 0, v: new V3(vx * f, 1.2 + v * .16, vz * f), w: new V3(vz * .5, (Math.random() - .5) * 5, -vx * .5) }); if (VOLE.length > 24) { scene.remove(VOLE[0].g); VOLE.shift(); } }

function majPhysique(dt) {
  if (!FUM.g) return; majRenverse(dt); const p = FUM.g.attributes.position.array, d = FUM.g.attributes.d.array; let vif = 0;
  FUM.l.forEach((f, i) => { if (f.t < f.d) { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.vx *= 1 - dt; f.vz *= 1 - dt; vif = 1; } const k = Math.min(1, f.t / f.d); p[i * 3] = f.x; p[i * 3 + 1] = k < 1 ? f.y + f.s * (1 + k * 3.2) * .42 : -99; p[i * 3 + 2] = f.z; d[i * 4] = f.s * (1 + k * 3.2); d[i * 4 + 1] = (1 - k) * (1 - k) * .42 * Math.min(1, k * 12); d[i * 4 + 2] = f.c; d[i * 4 + 3] = i * .37; }); if (vif || FUM.v) FUM.g.attributes.position.needsUpdate = FUM.g.attributes.d.needsUpdate = true; FUM.v = vif; FUM.m.uniforms.lum.value = 1 - st.nuit * .9; FUM.m.uniforms.H.value = innerHeight * ratio * 1.1;
  let e1 = 0; ECL.l.forEach((e, i) => { if (e.t <= 0) return; e.t -= dt; e1 = 1; if (e.s) { e.vy -= 11 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.r += e.w * dt; const g = sol(e.x, e.z, e.y + 1) + .02; if (e.y < g) { e.y = g; e.vy *= -.3; e.vx *= .5; e.vz *= .5; e.w *= .4; } } _ma.makeRotationFromEuler(_e.set(e.r, e.r * 1.3, 0)); const s = e.t < .5 ? e.t * 2 * e.s : e.s; _ma.scale(_r1.set(s, s, s)).setPosition(e.x, e.y, e.z); ECL.o.setMatrixAt(i, _ma); }); if (e1) ECL.o.instanceMatrix.needsUpdate = true;
}
