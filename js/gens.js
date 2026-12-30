'use strict';
/* ===== Personnages réalistes : avatars Microsoft Rocketbox (MIT), mouvements Rocketbox et Quaternius (CC0) ===== */
const MODELES = {}, CLIPS = {}; let FOULE = [], ANIMS;
const chargeurG = new THREE.GLTFLoader(); chargeurG.setMeshoptDecoder(THREE.MeshoptDecoder); chargeurG.register(IMG_GLTF);
const osN = n => n.replace(/ /g, '_');
async function chargerAnims() {
  const [j, b, f] = await Promise.all([fetch('modeles/anims.json').then(r => r.json()), fetch('modeles/mouvements.json').then(r => r.json()), fetch('modeles/foule.json').then(r => r.json())]); ANIMS = j; FOULE = f; const B = j.os.length;
  for (const k in j.clips) { const c = j.clips[k], I = b[k], t = new Float32Array(c.n); for (let i = 0; i < c.n; i++) t[i] = i / c.fps; for (let i = B * 4; i < I.length; i++) I[i] += I[i - B * 4]; const tr = []; for (let o = 0; o < B; o++) { const q = new Float32Array(c.n * 4); for (let i = 0; i < c.n; i++) for (let e = 0; e < 4; e++) q[i * 4 + e] = I[(i * B + o) * 4 + e] / 32767; tr.push(new THREE.QuaternionKeyframeTrack(osN(j.os[o]) + '.quaternion', t, q)); } tr.push(new THREE.VectorKeyframeTrack('hanche.position', t, new Float32Array(c.p))); const C = new THREE.AnimationClip(k, (c.n - 1) / c.fps, tr); C.vit = c.v; CLIPS[k] = C; }
  for (const k in CLIPS) if (/^[fm]_(idle|talk|listen|phone|drink|gestic|cheer|danc|sit_chair|sit_table)/.test(k)) CLIPS[k].loopBlend = true;
}
/* peau qui laisse passer un peu de lumière, tissus avec un grain et des plis en relief, cheveux brillants */
function matierePeau(m) {
  const tete = /head/i.test(m.name), poil = /opacity/i.test(m.name), k = tete ? 1 : poil ? 2 : 0; m.customProgramCacheKey = () => 'gens' + k + (m.alphaTest ? 'a' : ''); m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nfloat pea,lgt;')
      .replace('#include <map_fragment>', `#include <map_fragment>\n{vec3 c=diffuseColor.rgb;lgt=dot(c,vec3(.3,.59,.11));float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.001);pea=${k === 2 ? '0.' : `step(c.g,c.r)*step(c.b*.98,c.g)*${k === 1 ? 'smoothstep(.16,.3,sa)' : 'smoothstep(.33,.44,sa)'}*(1.-smoothstep(.68,.82,sa))*smoothstep(.03,.1,lgt)*(1.-smoothstep(.8,1.,abs((c.g-c.b)/max(c.r-c.g,.01)-.55)))`};${k === 0 ? 'pea*=.4;' : ''}diffuseColor.rgb=mix(c,pow(c,vec3(1.08))*1.03,.6);}`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(${k === 2 ? '.42' : k === 1 ? '.58' : '.86'},.47,pea);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n#ifdef USE_MAP\n{vec2 tx=1./vec2(textureSize(map,0));float d0=length(vViewPosition),fo=1.-smoothstep(5.,14.,d0);if(fo>0.){vec3 W=vec3(.3,.59,.11);float a=dot(texture2D(map,vMapUv+vec2(tx.x,0.)).rgb-texture2D(map,vMapUv-vec2(tx.x,0.)).rgb,W),b=dot(texture2D(map,vMapUv+vec2(0.,tx.y)).rgb-texture2D(map,vMapUv-vec2(0.,tx.y)).rgb,W);vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 ux=dFdx(vMapUv),uy=dFdy(vMapUv);float de=ux.x*uy.y-ux.y*uy.x;vec3 T=normalize((px*uy.y-py*ux.y)*sign(de)),B=normalize((py*ux.x-px*uy.x)*sign(de));vec2 g=clamp(vec2(a,b)/(lgt+.12),-.6,.6)*${k === 1 ? '.55' : k === 2 ? '1.2' : '1.05'}*fo;${k === 0 ? 'vec2 f=vMapUv*vec2(textureSize(map,0))*.9;g+=vec2(sin(f.x*3.14+floor(f.y)*3.14),sin(f.y*3.14))*.045*(1.-pea)*(1.-smoothstep(1.5,3.5,d0));' : ''}normal=normalize(normal-T*g.x-B*g.y);}}\n#endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n{vec3 V=normalize(vViewPosition);float ri=pow(1.-clamp(dot(normal,V),0.,1.),3.);
#if NUM_DIR_LIGHTS > 0
      float nl=dot(normal,directionalLights[0].direction);vec3 sl=directionalLights[0].color;float om=clamp(dot(reflectedLight.directDiffuse,vec3(.33))/max(.001,dot(sl*diffuseColor.rgb*.318,vec3(.33)))*3.,0.,1.);reflectedLight.directDiffuse+=sl*diffuseColor.rgb*vec3(.32,.09,.045)*pea*smoothstep(-.35,.1,nl)*(1.-smoothstep(.1,.5,nl))*(.35+.65*om);
#endif
      reflectedLight.indirectDiffuse*=1.+vec3(.16,.05,.0)*pea;reflectedLight.indirectSpecular+=ri*reflectedLight.indirectDiffuse*${k === 0 ? '.55*(1.-pea)' : '.15'};}`); };
}
const pret = {}; function charge(nom) { return pret[nom] ||= chargeModele(chargeurG, `modeles/p/${nom}.json`).then(g => { const s = g.scene; s.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const m = o.material; m.envMapIntensity = .8; m.metalness = 0; m.roughness = Math.max(m.roughness ?? .8, .62); if (m.map) m.map.anisotropy = 4; matierePeau(m); if (m.transparent || /opacity/.test(m.name)) { m.transparent = false; m.alphaTest = .42; m.depthWrite = true; m.side = THREE.DoubleSide; } }); if (nom === 'celeste_tete') gonfle(s); MODELES[nom] = s; return s; }); }
/* les cheveux passent par-dessus le col et le dos : on écarte leurs pointes de 2 à 3 cm */
function gonfle(s) { s.updateMatrixWorld(true); s.traverse(o => { if (!o.isSkinnedMesh) return; o.skeleton.update(); const A = o.geometry.attributes.position, N = o.geometry.attributes.normal, F = new Float32Array(A.count * 3), v = new THREE.Vector3(), w = new THREE.Vector3(), n = new THREE.Vector3(), M = new THREE.Matrix4(), J = o.geometry.attributes.skinIndex; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i); w.copy(v); o.applyBoneTransform(i, w); w.applyMatrix4(o.matrixWorld); const b = J.getX(i); M.copy(o.skeleton.bones[b].matrixWorld).multiply(o.skeleton.boneInverses[b]).multiply(o.bindMatrix); const e = M.elements, k = Math.hypot(e[0], e[1], e[2]), visage = !/Head$|Spine/.test(o.skeleton.bones[b].name), f = visage ? 0 : clamp((1.6 - w.y) / .1, 0, 1) * (w.z > (/Spine/.test(o.skeleton.bones[b].name) ? -.055 : -.01) ? clamp((Math.abs(w.x) - (/Spine/.test(o.skeleton.bones[b].name) ? .098 : .07)) / .02, 0, 1) : 1); if (f > 0) { n.fromBufferAttribute(N, i); v.addScaledVector(n, .02 * f / k); /* recul vers le dos */ const L = new THREE.Vector3(0, 0, w.z < .03 ? -.014 * f : .008 * f).transformDirection(M.clone().invert()).multiplyScalar((w.z < .03 ? .014 : .008) * f / k); v.add(L); } F.set([v.x, v.y, v.z], i * 3); } o.geometry.setAttribute('position', new THREE.BufferAttribute(F, 3)); }); }
const TENUES = [['Ciré jaune', 'celeste_cire'], ['Marinière', 'celeste_mariniere'], ['Chemise et jupe', 'celeste_jupe'], ['Sweat à capuche', 'celeste_sweat'], ['Gilet en laine', 'celeste_gilet'], ['Veste rose', 'celeste_veste'], ['Blouson en cuir', 'celeste_cuir']];
function monte3D(nom, tete) {
  const G = new THREE.Group(), s = THREE.SkeletonUtils.clone(MODELES[nom]); G.add(s); const os = {}; s.traverse(o => { if (!o.isMesh) os[o.name] ||= o; });
  if (tete) { const t = THREE.SkeletonUtils.clone(MODELES[tete]), ot = {}; t.traverse(o => { if (!o.isMesh) ot[o.name] ||= o; }); ot.Bip01_Head.traverse(d => { if (d !== ot.Bip01_Head && os[d.name]) { os[d.name].position.copy(d.position); os[d.name].quaternion.copy(d.quaternion); os[d.name].scale.copy(d.scale); } }); const L = []; t.traverse(o => { if (o.isSkinnedMesh) L.push(o); }); for (const m of L) { m.bind(new THREE.Skeleton(m.skeleton.bones.map(b => os[b.name]), m.skeleton.boneInverses), m.bindMatrix); s.add(m); } }
  const h = new THREE.Object3D(); h.name = 'hanche'; G.add(h); const P = os.Bip01_Pelvis, fem = /Female|celeste/.test(nom); G.updateMatrixWorld(true);
  const u = G.userData = { nom, os, s, h, P, p0: P.position.clone(), ech: P.position.y / ANIMS.hanche[fem ? 'f' : 'm'], sx: fem ? 'f' : 'm', mix: new THREE.AnimationMixer(G), act: {}, cur: null, un: null, phase: Math.random() };
  u.bin = new THREE.Vector3(); return G;
}
const clipDe = (u, n) => CLIPS[n] || CLIPS[u.sx + '_' + n] || CLIPS['f_' + n];
function joue(G, n, fondu = .22, o = {}) { // boucle ou geste unique
  const u = G.userData; if (!u.mix) return; const c = clipDe(u, n); if (!c) return; let a = u.act[c.name]; if (!a) a = u.act[c.name] = u.mix.clipAction(c); if (u.cur === a && !o.relance) { a.timeScale = o.v ?? a.timeScale; return a; }
  a.reset(); a.enabled = true; a.timeScale = o.v ?? 1; a.setLoop(o.un ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = !!o.un; if (!o.un && !u.cur) a.time = Math.random() * c.duration; if (o.t) a.time = o.t; a.setEffectiveWeight(1); if (u.cur && u.cur !== a) { a.play(); a.crossFadeFrom(u.cur, fondu, false); } else a.play(); u.cur = a; return a;
}
/* geste : joue une fois puis rend la main */
function geste(G, n, o = {}) { const u = G.userData, a = joue(G, n, o.fondu ?? .1, { un: true, relance: true, v: o.v, t: o.t }); if (a) u.un = { t: (a.getClip().duration - (o.t || 0)) / (o.v || 1) - (o.coupe ?? .12), fin: o.fin }; return a; }
/* rotation ajoutée à un os, exprimée dans le repère du personnage (x : pencher en avant, y : tourner, z : pencher de côté) */
const _tq = new THREE.Quaternion(), _tp = new THREE.Quaternion(), _te = new THREE.Euler(); function tourneOs(G, b, x, y, z) { if (!b) return; _tp.identity(); for (let o = b.parent; o && o !== G; o = o.parent) _tp.premultiply(o.quaternion); _tq.setFromEuler(_te.set(x, y, z, 'YXZ')); b.quaternion.premultiply(_tp).premultiply(_tq).premultiply(_tp.invert()); }
const occupe = G => !!G.userData.un;
function animPerson(G, v, dt, o = {}) {
  const u = G.userData; if (!u.mix) return; if (u.un && (u.un.t -= dt) <= 0) { const f = u.un.fin; u.un = null; if (f) f(); }
  if (!u.un) {
    if (o.pose) joue(G, o.pose, o.fondu ?? .3);
    else if (o.air) joue(G, 'u_Jump_Loop', .15);
    else if (v > 4.6) joue(G, 'run_fast_01', .2, { v: v / 5.4 }); else if (v > 2.1) joue(G, 'run_neutral_01', .22, { v: v / 2.75 });
    else if (v > .12) { const n = o.marche || u.marche || 'walk'; joue(G, n, .25, { v: clamp(v / (clipDe(u, n)?.vit || 1.2), .5, 1.9) }); }
    else joue(G, o.garde ? 'u_Punch_Enter' : o.repos || u.repos || 'idle', o.garde ? .15 : .3);
    if (o.garde && u.cur && u.cur.getClip().name === 'u_Punch_Enter' && v <= .12) { u.cur.time = Math.min(u.cur.time, .55); u.cur.timeScale = u.cur.time > .5 ? 0 : 1; }
  }
  u.mix.update(dt); u.P.position.set(u.p0.x + u.h.position.x * u.ech, u.p0.y + u.h.position.y * u.ech, u.p0.z + u.h.position.z * u.ech);
  /* petits mouvements ajoutés : le buste penche dans les virages et à l'accélération, on respire, la tête suit ce qui se passe */
  if (dt > 0 && u.os.Bip01_Spine1 && !o.pose) { const h = G.rotation.y, w = clamp(angle(h, u.h0 ?? h) / Math.max(dt, .008), -5, 5), ac = clamp((v - (u.v0 ?? v)) / Math.max(dt, .008), -9, 9); u.h0 = h; u.v0 = v; const e = clamp(dt * 6, 0, 1); u.pe = lerp(u.pe || 0, w * Math.min(v, 6) * .011, e); u.av = lerp(u.av || 0, ac * .016 + (v > 4 ? .06 : 0), e); u.resp = (u.resp || Math.random() * 6) + dt * (v > 3 ? 4.5 : 1.7);
    let ty = 0, tx = 0; const R = u.regard; if (R) { const p = G.position; ty = clamp(angle(Math.atan2(R.x - p.x, R.z - p.z), h), -1.15, 1.15); tx = clamp(Math.atan2((R.y ?? p.y + 1.6) - p.y - 1.6, Math.max(.5, Math.hypot(R.x - p.x, R.z - p.z))), -.5, .5); if (R.max && Math.abs(angle(Math.atan2(R.x - p.x, R.z - p.z), h)) > R.max) ty = tx = 0; } u.ty = lerp(u.ty || 0, ty, clamp(dt * 5, 0, 1)); u.tx = lerp(u.tx || 0, tx, clamp(dt * 5, 0, 1));
    tourneOs(G, u.os.Bip01_Spine1, u.av + Math.sin(u.resp) * .008, 0, -u.pe); if (Math.abs(u.ty) + Math.abs(u.tx) > .01) { tourneOs(G, u.os.Bip01_Neck, -u.tx * .4, u.ty * .4, 0); tourneOs(G, u.os.Bip01_Head, -u.tx * .5, u.ty * .5, 0); } }
}
const celeste = i => { const G = monte3D(TENUES[i][1], 'celeste_tete'); G.userData.marche = 'walk_neutral_02'; return G; };
const person = nom => { const G = monte3D(nom); G.userData.marche = pick(['walk', 'walk_neutral_02', 'walk']); G.userData.repos = pick(['idle', 'idle_look_around', 'idle_breathe']); return G; };
