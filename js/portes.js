'use strict';
/* ===== Portes de magasins : vrai trou dans la façade, porte que l'on pousse (groom, sonnette) ou portes vitrées automatiques ===== */
const vant = []; let ptT = 0, prochePorte = null;
/* une porte tombe parfois derrière un mur voisin, un arbre ou un abri : on la glisse le long de la vitrine jusqu'à un endroit libre */
const PORTESX = { glisse: 0, murees: 0 };
function degagePortes() { for (let i = PORTES.length - 1; i >= 0; i--) { const p = PORTES[i], ok = (x, z) => libre(x, z, .3, false) && sol(x, z) - p.y < 1.6; if (ok(p.fx, p.fz)) continue; let f = 0; for (let d = .5; d < 7 && !f; d += .5) for (const s of [-d, d]) if (ok(p.fx + p.sx * s, p.fz + p.sz * s) && PORTES.every(q => q === p || Math.hypot(q.fx - p.fx - p.sx * s, q.fz - p.fz - p.sz * s) > 1)) { p.x += p.sx * s; p.z += p.sz * s; p.fx += p.sx * s; p.fz += p.sz * s; f = 1; break; } if (f) PORTESX.glisse++; else { PORTES.splice(i, 1); PORTESX.murees++; } } }
const AUTOP = new Set(['super', 'pharmacie', 'parfum', 'optique', 'tel', 'epicerie', 'jeux', 'sport']);
const porteAuto = p => p.auto ??= AUTOP.has(typeDe(p.nom, p.k)) || banque(p.nom) || !!styleDe(p.nom, p.k).m;
function fermeA(p) { const h = st.heure, n = p.nom, k = p.k; return banque(n) ? jourSem() === 6 || h < 9 || h > 18 : k === 2 ? h > 2 && h < 7 : k === 0 ? h < 7 || h > 23.5 : k !== 4 && (h < 8.5 || h > 20); }
/* l'intérieur vu par la porte : une pièce calculée point par point, avec sa vraie profondeur, pour que Celeste puisse y entrer */
const SEUIL = { m: null, sten: null }, LARG = 1.04, HAUT = 2.42;
function matSeuil() {
  if (SEUIL.m) return; SEUIL.sten = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
  SEUIL.m = new THREE.ShaderMaterial({ stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, depthFunc: THREE.AlwaysDepth, uniforms: { tVit: VITX, k: { value: 1 }, j: { value: new THREE.Color() } },
    vertexShader: 'attribute vec4 cel;varying vec4 vC;varying vec3 vL,vO;varying mat4 vP;void main(){vC=cel;vL=position;mat3 R=mat3(modelMatrix);vO=transpose(R)*(cameraPosition-modelMatrix[3].xyz);vP=projectionMatrix*modelViewMatrix;gl_Position=vP*vec4(position,1.);}',
    fragmentShader: `${VITGL}uniform float k;uniform vec3 j;varying vec4 vC;varying vec3 vL,vO;varying mat4 vP;
    void main(){vec3 d=normalize(vL-vO),D=vec3(d.x,d.y,max(1e-3,-d.z));D.xy+=step(abs(D.xy),vec2(1e-4))*2e-4;vec2 w=vec2(vL.x/6.,vL.y/3.);vec3 c=piece(vC.x,vec3(vL.x,vL.y,max(0.,-vL.z)),D,dFdx(w),dFdy(w));vec3 t=max((vec3(-3.6,0.,-7.)-vL)/d,(vec3(3.6,3.,0.)-vL)/d);vec3 p=vL+d*min(t.x,min(t.y,d.z<0.?t.z:99.));
    vec3 L=vec3(1.,.95,.88)*k+j*exp(p.z*1.1);gl_FragColor=vec4(c*L,1.);vec4 q=vP*vec4(p,1.);gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,1.);}` });
}
function creePortes(n) {
  degagePortes(); matSeuil(); cam.layers.enable(1); const c = '#2b3236', al = '#c9ced0', cad = new Batch(), W = LARG / 2;
  for (const s of [-1, 1]) cad.box(s * (W + .035), -.06, -.09, .07, HAUT + .12, .26, c); cad.box(0, HAUT, -.09, LARG + .14, .09, .26, c).box(0, -.05, -.09, LARG, .062, .28, '#8d9294');
  const auto = new Batch().box(0, HAUT + .09, .02, LARG * 2.1, .13, .13, c).box(0, HAUT + .11, .09, .16, .06, .03, '#0e1112').box(-W * 1.5, 0, .02, W, .012, .05, al).box(W * 1.5, 0, .02, W, .012, .05, al), led = new THREE.MeshBasicMaterial({ color: '#ff3b20' }), ledV = new THREE.MeshBasicMaterial({ color: '#39e06a' });
  /* vantail battant : cadre, plinthe, barre de poussée, poignée tube, groom */
  const lf = LARG - .02, ba = new Batch(); for (const x of [.04, lf - .04]) ba.box(x, .015, 0, .08, HAUT - .03, .045, c); ba.box(lf / 2, .015, 0, lf, .2, .045, c).box(lf / 2, HAUT - .1, 0, lf, .085, .045, c); for (const s of [-1, 1]) { ba.geo(cyl(.016, .016, .62, 12), '#e2e6e7', lf - .13, 1.12, s * .075); for (const y of [.86, 1.38]) ba.geo(cyl(.01, .01, .055, 8), '#e2e6e7', lf - .13, y, s * .048, Math.PI / 2); } ba.box(lf - .05, .98, 0, .05, .16, .06, '#aeb5b7').box(.28, HAUT - .1, -.055, .3, .07, .06, '#8f979a').box(lf - .22, 1.52, .024, .2, .1, .004, '#f4f1ea');
  const vB = new THREE.PlaneGeometry(lf - .15, HAUT - .3).translate(lf / 2, HAUT / 2 + .05, 0);
  /* demi-vantail coulissant */
  const co = new Batch(), lc = W + .01; for (const x of [.025, lc - .025]) co.box(x, .015, 0, .05, HAUT - .02, .035, c); co.box(lc / 2, .015, 0, lc, .1, .035, c).box(lc / 2, HAUT - .06, 0, lc, .05, .035, c).box(lc / 2, 1.42, .019, lc * .55, .035, .003, '#f4f1ea').box(lc / 2, 1.5, .019, lc * .55, .015, .003, '#f4f1ea'); const vC = new THREE.PlaneGeometry(lc - .1, HAUT - .15).translate(lc / 2, HAUT / 2 + .03, 0);
  const g = { cad: cad.build(), auto: auto.build(), ba: ba.build(), co: co.build() }, m = new THREE.MeshStandardMaterial({ color: 0xa9c4c8, transparent: true, opacity: .16, roughness: .04, metalness: .6, depthWrite: false, side: THREE.DoubleSide }); vitreMiroir(m, 'p'); const trou = new THREE.PlaneGeometry(LARG, HAUT).translate(0, HAUT / 2, -.03), lg = new THREE.PlaneGeometry(.05, .02);
  for (let i = 0; i < n; i++) {
    const G = new THREE.Group(), T = trou.clone(); T.setAttribute('cel', new THREE.BufferAttribute(new Float32Array(16), 4)); G.renderOrder = 1; const add = (o, r, p = G) => { o.renderOrder = r; p.add(o); return o; };
    const a = add(new THREE.Mesh(T, SEUIL.sten), 0), b = add(new THREE.Mesh(T, SEUIL.m), 1); a.layers.set(1); b.layers.set(1); add(new THREE.Mesh(g.cad, MAT), 2);
    const B = new THREE.Object3D(); B.position.set(-W + .01, 0, 0); add(new THREE.Mesh(g.ba, MAT), 3, B).castShadow = true; add(new THREE.Mesh(vB, m), 3, B); G.add(B);
    const A = new THREE.Object3D(); add(new THREE.Mesh(g.auto, MAT), 3, A); const L = add(new THREE.Mesh(lg, led), 3, A); L.position.set(0, HAUT + .14, .107); const F = [-1, 1].map(s => { const f = new THREE.Object3D(); add(new THREE.Mesh(g.co, MAT), 3, f); add(new THREE.Mesh(vC, m), 3, f); A.add(f); return f; }); G.add(A);
    G.visible = false; scene.add(G); vant.push({ G, T, B, A, F, L, led, ledV, p: null, o: 0, vo: 0, dem: 0 });
  }
}
const vantDe = p => vant.find(v => v.p === p);
function majPortes(dt) {
  SEUIL.m.uniforms.k.value = lerp(.95, .8, st.nuit); SEUIL.m.uniforms.j.value.setRGB(1, 1, 1).multiplyScalar(lerp(1.6, .05, st.nuit));
  if ((ptT -= dt) < 0) {
    ptT = .35; const l = PORTES.filter(p => Math.abs(p.fx - P.x) < 45 && Math.abs(p.fz - P.z) < 45).sort((a, b) => Math.hypot(a.fx - P.x, a.fz - P.z) - Math.hypot(b.fx - P.x, b.fz - P.z)).slice(0, vant.length), S = new Set(l); for (const v of vant) if (!S.has(v.p)) { v.p = null; v.G.visible = false; }
    const pris = new Set(vant.map(v => v.p)); for (const p of l) if (!pris.has(p)) { const v = vant.find(v => !v.p); if (!v) break; v.p = p; v.o = v.vo = v.dem = 0; v.G.visible = true; v.G.rotation.y = p.ry; v.G.position.set(p.x, p.y + .06, p.z); const au = porteAuto(p); v.A.visible = au; v.B.visible = !au; const c = v.T.attributes.cel, t = p.tl || 0; for (let i = 0; i < 4; i++) c.setXYZW(i, t, 0, 0, 0); c.needsUpdate = true; }
    prochePorte = l[0] && Math.hypot(l[0].fx - P.x, l[0].fz - P.z) < 1.9 ? l[0] : null;
    for (const v of vant) if (v.p) v.gens = porteAuto(v.p) && !fermeA(v.p) && [...pietons, P].some(q => { const X = q.x - v.p.x, Z = q.z - v.p.z, n = X * Math.sin(v.p.ry) + Z * Math.cos(v.p.ry), t = Math.abs(X * v.p.sx + Z * v.p.sz); return n > -2.2 && n < 2.3 && t < 1.15; });
  }
  for (const v of vant) if (v.p) {
    v.dem = Math.max(0, v.dem - dt); const pr = Math.hypot(v.p.x - P.x, v.p.z - P.z) < 13;
    if (porteAuto(v.p)) { const b = v.gens || v.dem > 0 ? 1 : 0; if (b !== v.b0) { v.b0 = b; if (pr && (b || v.o > .3)) bruit(.75, b ? 620 : 480, .07); } v.L.material = b ? v.ledV : v.led; v.vo += clamp((b - v.o) * 5 - v.vo, -dt * 6, dt * 6); v.o = clamp(v.o + v.vo * dt, 0, 1); if (v.o === 0 || v.o === 1) v.vo = 0; const e = v.o * (LARG / 2 - .03); v.F[0].position.set(-LARG / 2 - e, 0, .035); v.F[1].position.set(-.01 + e, 0, .035); }
    else { /* battant : poussé par la main, puis ramené par le groom, avec le petit à-coup de la fin */
      if (v.dem > 0) { v.vo += ((1 - v.o) * 26 - v.vo * 8.5) * dt; } else { const f = v.o > .16 ? .52 : v.o > .05 ? .2 : .34; v.vo += (-f - v.vo) * clamp(dt * 5, 0, 1); }
      const o0 = v.o; v.o += v.vo * dt; if (v.o <= 0) { if (o0 > 0 && pr) { bruit(.09, 260, .3); bruit(.04, 1500, .12); } v.o = 0; v.vo = 0; } if (v.o > 1.02) { v.o = 1.02; v.vo *= -.2; } v.B.rotation.y = v.o * 1.5;
    }
  }
  majVisites(dt);
}
/* ---- Celeste entre et sort ---- */
const surG = v => (G, r) => G.traverse(o => { o.renderOrder = r; }), devant = surG();
const ptPorte = (p, t, n) => [p.x + Math.sin(p.ry) * n + Math.cos(p.ry) * t, p.z + Math.cos(p.ry) * n - Math.sin(p.ry) * t];
Object.assign(GESTES, { pousseP: { d: 1.15, k: [{ t: .2, R: [-.2, 1.12, .34], bu: .1, inc: .02 }, { t: .34, R: [-.17, 1.14, .52], bu: .26, inc: .07, p: [0, -.01, .04] }, { t: .72, R: [-.02, 1.16, .56], bu: .34, inc: .08, p: [0, -.01, .05] }, { t: 1.15 }], libre: 1 } });
function passeSeuil(p, f) { const v = vantDe(p); if (!v || P.car || P.velo || Math.hypot(p.fx - P.x, p.fz - P.z) > 4) { sfx.cloche(); return f(); } const au = porteAuto(p), [ax, az] = ptPorte(p, au ? 0 : .06, au ? 1.1 : .72), d = Math.hypot(ax - P.x, az - P.z); P.imp = null; P.seq = { q: 'porte', v, p, au, f, t: 0, x0: P.x, z0: P.z, ax, az, T: Math.max(.12, d / 1.7), dy: 0 }; devant(P.mesh, 2); P.fume && eteins?.(); }
function sortSeuil(p) { const v = vantDe(p) || (ptT = 0, majPortes(.001), vantDe(p)); if (!v) return; const [x, z] = ptPorte(p, .05, -1.7); P.x = x; P.z = z; P.y = p.y + .06; P.h = p.ry; yaw = p.ry + 1.95; pitch = .1; cT.set(P.x, P.y + 1.42, P.z); P.mesh.position.set(x, P.y, z); P.seq = { q: 'porte', out: 1, v, p, au: porteAuto(p), t: 0, dy: 0 }; devant(P.mesh, 2); }
function finSeuil() { if (P.seq?.q === 'porte') P.seq = null; devant(P.mesh, 0); }
function majSeuil(q, dt, o) {
  const { v, p } = q; if (v.p !== p || st.mode === 'arret') { finSeuil(); place(p.fx, p.fz, p.ry); return 0; } let n, s = 0; const nn = Math.sin(p.ry), nz = Math.cos(p.ry), va = (w, t) => { P.h += angle(w, P.h) * clamp(dt * t, 0, 1); };
  if (q.out) { n = -1.7 + Math.max(0, q.t - .15) * 1.45; if (n > -.75 && !q.a) { q.a = 1; if (!q.au) { lance(P.mesh, 'pousseP'); sfx.cloche(); } } if (n > -1.5) v.dem = Math.max(v.dem, n < .3 ? .3 : 0); if (!q.au && !q.at && n > -.62 && v.o < .55) { q.at = 0; n = -.62; q.t -= dt; } else s = q.t > .15 ? 1.45 : 0; [P.x, P.z] = ptPorte(p, .05, n); va(p.ry, 12); if (n >= 1.45) { finSeuil(); P.okX = P.x; P.okZ = P.z; } }
  else if (q.t < q.T) { const k = q.t / q.T; P.x = lerp(q.x0, q.ax, k); P.z = lerp(q.z0, q.az, k); s = Math.hypot(q.ax - q.x0, q.az - q.z0) / q.T; va(s > .4 ? Math.atan2(q.ax - q.x0, q.az - q.z0) : p.ry + Math.PI, 14); if (q.au) v.dem = .5; n = 1; }
  else { const t = q.t - q.T; if (!q.a) { q.a = 1; if (!q.au) lance(P.mesh, 'pousseP'); } va(p.ry + Math.PI, 12); if (q.au) v.dem = Math.max(v.dem, .5); else if (t > .3) { if (!q.b) { q.b = 1; sfx.cloche(); bruit(.12, 380, .22); bruit(.5, 240, .05); } v.dem = t < 1.5 ? .3 : 0; }
    const t0 = q.au ? (v.o > .5 ? (q.tt ??= t) : 9e9) : .62; const u = Math.max(0, t - t0); n = (q.au ? 1.1 : .72) - u * 1.45; s = u > 0 && n > -2.3 ? 1.45 : 0; n = Math.max(n, -2.3); [P.x, P.z] = ptPorte(p, q.au ? 0 : .06, n); if (n < -.75 && !q.f1) { q.f1 = 1; q.f(); } if (t > 14) { finSeuil(); place(p.fx, p.fz, p.ry); } }
  const g = Math.max(sol(P.x, P.z, p.y + 1), 0), but = n > .9 ? Math.min(g, p.y + .5) : p.y + .06; P.y += (but - P.y) * clamp(dt * 14, 0, 1); [q.cx, q.cz] = ptPorte(p, 0, Math.max(n, .55)); const w = q.out ? p.ry + 1.95 : p.ry + Math.PI - .45; if (!q.out || q.t < .3) yaw += angle(w, yaw) * clamp(dt * 4, 0, 1); return s;
}
/* ---- Les passants aussi entrent et sortent des boutiques ---- */
let visT = 6;
function majVisites(dt) {
  if ((visT -= dt) > 0 || st.mode !== 'jeu' || typeof joueSc !== 'function') return; visT = rr(5, 11);
  const c = vant.filter(v => v.p && !v.vis && !fermeA(v.p) && P.seq?.p !== v.p && (d => d > 5 && d < 34)(Math.hypot(v.p.fx - P.x, v.p.fz - P.z))); if (!c.length) return; const v = pick(c), p = v.p, sort = Math.random() < .5, q = sort ? libreP(36, 400, a => Math.abs(angle(Math.atan2(a.x - cam.position.x, a.z - cam.position.z), yaw)) > 1.2) : pietons.filter(a => a.etat === 0 && !a.flic && !a.voyou && !a.chef && (a.groupe?.length || 1) < 2 && !a.dealer && !(a.peur > 0) && Math.hypot(a.x - p.fx, a.z - p.fz) < 9)[0]; if (!q) return;
  v.vis = 1; let n = sort ? -1.9 : 9, t = 0, a = 0; const fin = () => { v.vis = 0; q.seuil = 0; devant(q.mesh, 0); finSc(q); }, pos = () => { [q.x, q.z] = ptPorte(p, .05, n); q.y = lerp(q.y, n > .9 ? Math.max(sol(q.x, q.z, p.y + 1), 0) : p.y + .06, clamp(dt * 12, 0, 1)); };
  if (sort) { q.y = p.y + .06; pos(); q.r = q.r || null; }
  joueSc(q, (dt, av, tn, o) => { t += dt; if (v.p !== p || t > 22 || INT.on) return fin(); const h = p.ry + (sort ? 0 : Math.PI);
    if (!sort && !a) { const dx = p.fx - q.x, dz = p.fz - q.z, d = Math.hypot(dx, dz); if (d > .35) return av(Math.atan2(dx, dz), 1.4); a = 1; n = 1.5; q.seuil = 1; }
    if (sort && !a) { a = 1; q.seuil = 1; } devant(q.mesh, 2); if (!q.mesh.leger && n < 1.2 && n > -1.2 && !porteAuto(p) && a === 1) { a = 2; lance(q.mesh, 'pousseP'); } if (n < 1 && n > -1.5) v.dem = Math.max(v.dem, .45); if (P.seq?.p === p && n > .6) { tn(h); return; }
    const bl = !sort ? n < .72 && n > .5 && v.o < .6 : n > -.75 && n < -.5 && v.o < .6; if (bl) tn(h); else { av(h, 1.25); n += (sort ? 1 : -1) * 1.25 * dt; } pos(); if (sort ? n > 1.7 : n < -2.1) { if (!sort) q.r = null; fin(); } });
}
