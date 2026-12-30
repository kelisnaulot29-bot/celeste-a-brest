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
const pret = {}; function charge(nom) { return pret[nom] ||= chargeModele(chargeurG, `modeles/p/${nom}.json`).then(g => { const s = g.scene; s.traverse(o => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; const m = o.material; m.envMapIntensity = .8; m.metalness = 0; m.roughness = Math.max(m.roughness ?? .8, .62); if (m.map) m.map.anisotropy = 4; if (m.transparent || /opacity/.test(m.name)) { m.transparent = false; m.alphaTest = .42; m.depthWrite = true; m.side = THREE.DoubleSide; } }); if (nom === 'celeste_tete') gonfle(s); MODELES[nom] = s; return s; }); }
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
}
const celeste = i => { const G = monte3D(TENUES[i][1], 'celeste_tete'); G.userData.marche = 'walk_neutral_02'; return G; };
const person = nom => { const G = monte3D(nom); G.userData.marche = pick(['walk', 'walk_neutral_02', 'walk']); G.userData.repos = pick(['idle', 'idle_look_around', 'idle_breathe']); return G; };
