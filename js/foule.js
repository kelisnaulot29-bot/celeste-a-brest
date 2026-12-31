'use strict';
/* ===== La foule : près de Celeste, de vrais personnages animés ; plus loin, les mêmes, photographiés sous 8 angles ===== */
const TUW = LEGER ? 24 : 40, TUH = LEGER ? 48 : 80, ATW = LEGER ? 2048 : 4096, ATH = LEGER ? 1024 : 2048, TCOL = ATW / TUW | 0, NIMG = 8 * 8, PRES = LEGER ? 26 : 40;
let atlas = null, IMP = null, cuitN = 0; const cuits = {}, aCuire = [], libresM = {};
/* remplaçant léger tant que la personne est loin */
const leger = () => ({ leger: true, visible: false, position: new THREE.Vector3(), rotation: { x: 0, y: 0, z: 0 }, userData: {}, traverse() {} });
let budget = 2;
function incarne(p) {
  if (!p.mesh.leger) return true; if (budget <= 0 || !MODELES[p.nom]) return false; const l = libresM[p.nom], G = l?.pop() || (budget--, person(p.nom)), m = p.mesh; G.position.copy(m.position); G.rotation.set(0, m.rotation.y, 0); G.userData.un = null; p.mesh = G; p.om = null; p.at = .1; scene.add(G); return true;
}
function desincarne(p) { const G = p.mesh; if (G.leger) return; lave(G); rangeClope(G); G.userData.fx = null; const m = leger(); m.position.copy(G.position); m.rotation.y = G.rotation.y; scene.remove(G); G.visible = false; (libresM[p.nom] ||= []).push(G); p.mesh = m; }
/* photographie d'un personnage : 6 images de marche, 1 debout, 1 assis, sous 8 angles */
function creeAtlas() {
  if (atlas) return; atlas = new THREE.WebGLRenderTarget(ATW, ATH, { samples: LEGER ? 0 : 4, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); const s = new THREE.Scene(); s.add(new THREE.HemisphereLight(0xffffff, 0x9a948c, 2.6)); const d = new THREE.DirectionalLight(0xffffff, 1.5); d.position.set(.5, 1.2, 1); s.add(d); atlas.sc = s; atlas.cam = new THREE.OrthographicCamera(-.5, .5, 1.96, -.04, .1, 10); atlas.vide = true;
}
function cuire(nom) {
  if (cuits[nom] != null || !MODELES[nom] || (cuitN + 1) * NIMG > TCOL * (ATH / TUH | 0)) return; creeAtlas(); const G = (libresM[nom] ||= []).pop() || person(nom), n = cuitN++, R = renderer, rt = R.getRenderTarget(), ac = R.autoClear, sh = R.shadowMap.autoUpdate, cc = R.getClearColor(new THREE.Color()).getHex(), ca = R.getClearAlpha(), u = G.userData; R.shadowMap.autoUpdate = false; R.autoClear = false; G.position.set(0, 0, 0); G.rotation.set(0, 0, 0); G.visible = true; atlas.sc.add(G); R.setRenderTarget(atlas); R.setClearColor(0x000000, 0);
  if (atlas.vide) { atlas.vide = false; atlas.viewport.set(0, 0, ATW, ATH); atlas.scissorTest = false; R.setRenderTarget(atlas); R.clear(); } const C = atlas.cam;
  for (let f = 0; f < 8; f++) { const c = clipDe(u, f < 6 ? 'walk' : f === 6 ? 'idle' : 'sit_chair_idle'); u.mix.stopAllAction(); u.act = {}; u.cur = null; const a = u.mix.clipAction(c); a.reset().play(); a.setEffectiveWeight(1); a.time = f < 6 ? c.duration * f / 6 : .1; u.mix.update(0); u.P.position.set(u.p0.x + u.h.position.x * u.ech, u.p0.y + u.h.position.y * u.ech, u.p0.z + u.h.position.z * u.ech); G.updateMatrixWorld(true);
    for (let k = 0; k < 8; k++) { const i = n * NIMG + f * 8 + k, x = i % TCOL * TUW, y = (i / TCOL | 0) * TUH, an = k * Math.PI / 4; C.position.set(Math.sin(an) * 4, 0, Math.cos(an) * 4); C.lookAt(0, 0, 0); atlas.viewport.set(x, y, TUW, TUH); atlas.scissor.set(x, y, TUW, TUH); atlas.scissorTest = true; R.setRenderTarget(atlas); R.render(atlas.sc, C); } }
  atlas.scissorTest = false; atlas.sc.remove(G); u.mix.stopAllAction(); u.act = {}; u.cur = null; G.visible = false; (libresM[nom] ||= []).push(G); R.setRenderTarget(rt); R.setClearColor(cc, ca); R.autoClear = ac; R.shadowMap.autoUpdate = sh; cuits[nom] = n;
}
const lumF = { value: new THREE.Color(1, 1, 1) };
function creeImposteurs(max) {
  creeAtlas(); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.04, 0, .5, -.04, 0, .5, 1.96, 0, -.5, 1.96, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const p = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4), t = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); p.setUsage(THREE.DynamicDrawUsage); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP', p); g.setAttribute('iT', t); g.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ uniforms: { t: { value: atlas.texture }, lum: lumF, fogC: SKY.hor, fogD: waterMat.uniforms.fogD }, side: THREE.DoubleSide, vertexShader: 'attribute vec4 iP;attribute vec3 iT;varying vec2 u;varying float fd,tn;void main(){vec2 d=normalize(cameraPosition.xz-iP.xz);vec3 w=iP.xyz+vec3(d.y,0.,-d.x)*position.x*iP.w+vec3(0.,position.y*iP.w,0.);u=(iT.xy+vec2(position.x+.5,(position.y+.04)/2.)*vec2(.96,.98)+vec2(.02,.01))*vec2(' + (TUW / ATW) + ',' + (TUH / ATH) + ');tn=iT.z;vec4 v=viewMatrix*vec4(w,1.);fd=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: `varying vec2 u;varying float fd,tn;uniform sampler2D t;uniform vec3 lum,fogC;uniform float fogD;void main(){vec4 c=texture2D(t,u);if(c.a<.45)discard;vec3 k=c.rgb/c.a;vec3 te=tn<.5?vec3(1.):tn<1.5?vec3(.8,.88,1.12):tn<2.5?vec3(1.12,.95,.82):vec3(.72,.72,.76);k*=mix(te,vec3(1.),step(1.52,fract(u.y*${(ATH / TUH).toFixed(3)})*2.))*lum;float f=1.-exp(-fogD*fogD*fd*fd);gl_FragColor=vec4(mix(k,fogC,f),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; scene.add(o); IMP = { o, p, t, max };
}
const _lc = new THREE.Color();
function majImposteurs(dt) {
  if (!IMP) return; if (aCuire.length) cuire(aCuire.shift()); const j = 1 - st.nuit; _lc.copy(sun.color).multiplyScalar(.1 * sun.intensity * j); lumF.value.setRGB(.16 + .22 * j, .15 + .23 * j, .16 + .26 * j).add(_lc); let n = 0; const A = IMP.p.array, T = IMP.t.array, cx = cam.position.x, cz = cam.position.z;
  const un = p => { if (n >= IMP.max || p.x > 9e4 || !p.mesh.leger || cuits[p.nom] == null) return; const dx = cx - p.x, dz = cz - p.z, d = Math.hypot(dx, dz); if (d > 170 || (d > 6 && Math.abs(angle(Math.atan2(-dx, -dz), yaw)) > 1.15 && st.mode !== 'titre')) return; const h = p.mesh.rotation.y, v = ((Math.round(angle(Math.atan2(dx, dz), h) / (Math.PI / 4)) % 8) + 8) % 8, bouge = p.vit > .2, f = p.assis ? 7 : bouge ? (p.pas || 0) * 6 % 6 | 0 : 6, i = cuits[p.nom] * NIMG + f * 8 + v; A[n * 4] = p.x; A[n * 4 + 1] = p.y; A[n * 4 + 2] = p.z; A[n * 4 + 3] = 1; T[n * 3] = i % TCOL; T[n * 3 + 1] = i / TCOL | 0; T[n * 3 + 2] = p.tn || 0; n++; };
  for (const p of pietons) if (p.etat !== 1) un(p); for (const p of clients) un(p); IMP.o.geometry.instanceCount = n; IMP.p.needsUpdate = IMP.t.needsUpdate = true;
}
/* ---- Postes : arrêts de tram et de bus, chalets, vitrines, bancs ---- */
const POSTES = []; // { x, z, h, pose, r (rôle) }
const poste = (x, z, h, pose = 'idle', r = '') => { POSTES.push({ x, z, h, pose, r, qui: null }); };
let posL = [], posT = 0, posX = 1e9, posZ = 0;
function postesPres() { if (Math.hypot(P.x - posX, P.z - posZ) > 12) { posX = P.x; posZ = P.z; posL = POSTES.filter(q => Math.hypot(q.x - P.x, q.z - P.z) < 80); posL.sort((a, b) => (b.r === 'v') - (a.r === 'v')); } return posL; }
function quittePoste(p) { if (p.poste) { p.poste.qui = null; p.poste = null; } }
function auPoste(p, tot) { const n = p.groupe?.length || 1, l = postesPres(), d0 = tot ? 3 : 36, ok = q => !q.qui && Math.hypot(q.x - P.x, q.z - P.z) > d0; let q = n === 1 && !/Pilot|Police|Medical|Construction/.test(p.nom || p.mesh.userData.nom || '') && l.find(q => q.r === 'v' && ok(q)); if (!q && n === 1 && Math.hypot(P.x - MAI.x, P.z - MAI.z) < 45 && ouverteM() && Math.random() < .75) q = l.find(q => q.r === 'm' && !q.qui && Math.hypot(q.x - P.x, q.z - P.z) > (tot ? 2 : 9)); if (!q) { if (Math.random() > .42) return false; for (let k = 0; k < 12 && l.length; k++) { const c = l[Math.random() * l.length | 0]; if (c.r !== 'v' && (c.r !== 'm' || ouverteM()) && ok(c) && (n === 1 || c.r === 'g')) { q = c; break; } } } if (!q) return false;
  const s = sol(q.x, q.z); if (s < 0) return false; q.qui = p; p.poste = q; p.x = q.x; p.z = q.z; p.y = s; p.r = null; remet(p); p.pause = 1e9; p.seul = q.pose; p.mesh.rotation.y = q.h; if (p.groupe) for (const o of p.groupe) if (o !== p) placer(o); return true; }
