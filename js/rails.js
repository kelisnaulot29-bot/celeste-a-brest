'use strict';
/* ===== Les rails =====
   Tram : rail à gorge posé au ras du sol. Champignon de 56 mm poli par les roues, gorge de 38 mm où passe le boudin,
   contre-rail, joints de résine noire de chaque côté. La profondeur de la gorge est calculée pour chaque point de l'image.
   Gare : rails à patin sur traverses. */
const RG = { champ: .056, gorge: .038, levre: .017, joint: .018, fond: .046 };
function matRail() {
  const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .3, color: 0xffffff, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, envMapIntensity: 1.1 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aTr; attribute vec2 aUs; varying vec3 vTr; varying vec2 vUs; varying vec3 vWr;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vTr = aTr; vUs = aUs; vWr = (modelMatrix * vec4(position, 1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vTr; varying vec2 vUs; varying vec3 vWr;
float hR(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float nR(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hR(i), hR(i + vec2(1., 0.)), f.x), mix(hR(i + vec2(0., 1.)), hR(i + 1.), f.x), f.y); }
float rRug, rMet, rPen;`).replace('#include <color_fragment>', `
{ float u = vUs.x, s = vUs.y, fw = fwidth(u) + 1e-5; vec3 Vr = normalize(cameraPosition - vWr); float vx = dot(Vr, normalize(vTr)), vy = max(Vr.y, .015);
  float usure = nR(vec2(s * .35, 3.)), raie = nR(vec2(u * 1500., s * .9)) * .6 + nR(vec2(u * 3400., s * 2.3)) * .4, sale = nR(vec2(u * 60., s * 3.7)), t = 0.;
  vec3 c; rPen = 0.;
  if (u < ${(-RG.champ).toFixed(4)} || u > ${(RG.gorge + RG.levre).toFixed(4)}) { /* résine */ c = vec3(.032, .031, .03) * (.75 + sale * .6); rRug = .82; rMet = 0.; float pz = smoothstep(.62, .8, nR(vec2(u * 300., s * 40.))); c = mix(c, vec3(.16, .15, .135), pz * .35); }
  else if (u > 0. && u < ${RG.gorge.toFixed(4)}) { /* la gorge */
    float k = vx / vy, dm = k > 0. ? u / k : (${RG.gorge.toFixed(4)} - u) / max(-k, 1e-4), d = min(dm, ${RG.fond.toFixed(4)}), fond = step(${RG.fond.toFixed(4)}, dm);
    float uf = u - k * d, ciel = exp(-d * 34.); vec3 mur = mix(vec3(.30, .255, .22), vec3(.16, .115, .085), smoothstep(.004, .03, d)), bas = mix(vec3(.075, .062, .05), vec3(.15, .13, .105), nR(vec2(uf * 420., s * 26.))) * (.6 + .4 * smoothstep(0., .008, min(uf, ${RG.gorge.toFixed(4)} - uf)));
    float feuille = smoothstep(.83, .88, nR(vec2(uf * 95., s * 9.))) * fond; bas = mix(bas, vec3(.21, .13, .055), feuille * .7);
    c = mix(mur, bas, fond) * (.16 + .84 * ciel) ; c *= .55 + .45 * raie; rRug = mix(.5, .92, fond); rMet = mix(.75, 0., fond) * ciel; }
  else { bool lev = u > 0.; float p = lev ? (u - ${RG.gorge.toFixed(4)}) / ${RG.levre.toFixed(4)} : (u + ${RG.champ.toFixed(4)}) / ${RG.champ.toFixed(4)};
    float poli = lev ? .25 * (1. - abs(p - .5) * 2.) : smoothstep(.04, .3, p) * (1. - smoothstep(.86, .99, p)); poli *= .82 + .18 * usure;
    c = mix(vec3(.23, .165, .12) * (.7 + sale * .6), vec3(.80, .81, .82), poli); c *= .84 + .2 * raie; rRug = mix(.62, .17 + raie * .16, poli); rMet = mix(.55, 1., poli);
    /* arêtes arrondies */ rPen = lev ? (smoothstep(.65, 1., p) - (1. - smoothstep(0., .35, p))) * .8 : smoothstep(.84, 1., p) * 1.1 - (1. - smoothstep(0., .13, p)) * .9; }
  /* soudure tous les dix-huit mètres */ float w = abs(fract(s / 18.) - .5) * 18.; if (w > 8.988 && (u < 0. || u > ${RG.gorge.toFixed(4)})) { c *= .72; rRug += .14; }
  float loin = smoothstep(.012, .045, fw); c = mix(c, vec3(.36, .35, .335), loin); rRug = mix(rRug, .42, loin); rMet = mix(rMet, .55, loin); rPen *= 1. - loin;
  diffuseColor.rgb *= c; }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rRug;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = rMet;').replace('#include <normal_fragment_maps>', 'normal = normalize(normal + (viewMatrix * vec4(normalize(vTr), 0.)).xyz * rPen);');
  }; m.customProgramCacheKey = () => 'railg1'; return m;
}
/* points réguliers, avec la direction moyenne à chaque sommet */
function suiteR(p, pas) { const R = []; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .02) continue; const n = Math.ceil(l / pas); for (let k = R.length ? 1 : 0; k <= n; k++) R.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } let s = 0; return R.map((q, i) => { const a = R[Math.max(0, i - 1)], b = R[Math.min(R.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (i) s += Math.hypot(q[0] - a[0], q[1] - a[1]); return [q[0], q[1], (b[0] - a[0]) / l, (b[1] - a[1]) / l, s]; }); }
function poseRails(scene) {
  const mat = matRail(), U = [-(RG.champ + RG.joint), -RG.champ - .004, RG.gorge + RG.levre + .004, RG.gorge + RG.levre + RG.joint], H = [-.02, .014, .014, -.02];
  for (const t of TRAMS) { const S = suiteR(t.p, 2), N = 140; for (let d = 0; d < S.length - 1; d += N) { const L = S.slice(d, d + N + 1), V = [], T = [], X = [], I = [];
    for (const c of [-1, 1]) L.forEach(([x, z, ux, uz, s], i) => { const y0 = Math.max(sol(x - uz * c * .72, z + ux * c * .72), 0); U.forEach((u, j) => { const o = c * (.7175 - u); V.push(x - uz * o, y0 + H[j], z + ux * o); T.push(uz * c, 0, -ux * c); X.push(u, s); }); if (i) { const q = V.length / 3 - 8; for (let j = 0; j < 3; j++) c > 0 ? I.push(q + j, q + j + 1, q + j + 4, q + j + 1, q + j + 5, q + j + 4) : I.push(q + j, q + j + 4, q + j + 1, q + j + 1, q + j + 4, q + j + 5); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('aTr', new THREE.Float32BufferAttribute(T, 3)); g.setAttribute('aUs', new THREE.Float32BufferAttribute(X, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(I); const m = new THREE.Mesh(g, mat); mat.side = THREE.DoubleSide; m.receiveShadow = true; scene.add(m); } }
  /* voies de la gare et du port */
  const PR = [[-.07, .02], [-.018, .045], [-.01, .12], [-.036, .135], [-.036, .165], [.036, .165], [.036, .135], [.01, .12], [.018, .045], [.07, .02]], cR = [[.2, .115, .07], [.2, .115, .07], [.23, .14, .085], [.3, .2, .14], [.68, .68, .67], [.68, .68, .67], [.3, .2, .14], [.23, .14, .085], [.2, .115, .07], [.2, .115, .07]], V = [], C = [], I = [], TR = [];
  for (const t of RAILS) { const S = suiteR(t.p, 3); for (const c of [-1, 1]) S.forEach(([x, z, ux, uz], i) => { const y = Math.max(sol(x, z), 0); PR.forEach(([o, h], j) => { const k = c * .7175 + o; V.push(x - uz * k, y + h + .06, z + ux * k); C.push(...cR[j]); }); if (i) { const q = V.length / 3 - 20; for (let j = 0; j < 9; j++) I.push(q + j, q + j + 1, q + j + 10, q + j + 1, q + j + 11, q + j + 10); } }); let r = 0; for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], l = b[4] - a[4]; for (; r < b[4]; r += .62) { const f = (r - a[4]) / l, x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f); TR.push([x, Math.max(sol(x, z), 0), z, Math.atan2(a[2], a[3])]); } } }
  { const v = [], t = [], ix = [], pr = [[-2.05, -.12], [-1.5, .055], [1.5, .055], [2.05, -.12]]; for (const l of RAILS) { const S = suiteR(l.p, 3); S.forEach(([x, z, ux, uz, s], i) => { pr.forEach(([o, h]) => { const X = x - uz * o, Z = z + ux * o; v.push(X, Math.max(sol(X, Z), 0) + h, Z); t.push(o / 1.6, s / 1.6); }); if (i) { const q = v.length / 3 - 8; for (let j = 0; j < 3; j++) ix.push(q + j, q + j + 1, q + j + 4, q + j + 1, q + j + 5, q + j + 4); } }); } if (v.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(t, 2)); g.setIndex(ix); g.computeVertexNormals(); const m = matP('ballast', { vertexColors: false, side: THREE.DoubleSide, roughness: 1, color: 0xb8aca0, normalScale: new THREE.Vector2(1.6, 1.6) }), q = new THREE.Mesh(g, m); q.receiveShadow = true; scene.add(q); } }
  if (V.length) { let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .75, roughness: .38, side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m);
    const q = new THREE.InstancedMesh(BOX, new THREE.MeshStandardMaterial({ roughness: .95 }), TR.length), o = new THREE.Object3D(), k = new THREE.Color(); TR.forEach(([x, y, z, h], i) => { o.position.set(x, y + .02, z); o.rotation.set(0, h, 0); o.scale.set(2.5, .12, .25); o.updateMatrix(); q.setMatrixAt(i, o.matrix); const v = .8 + (i * 7 % 11) / 26; q.setColorAt(i, k.setRGB(.36 * v, .33 * v, .29 * v)); }); q.receiveShadow = true; q.frustumCulled = false; scene.add(q); }
}
/* les courbes données en segments deviennent rondes : on coupe chaque angle trois fois */
function arrondi(p) { for (let n = 0; n < 3; n++) { const q = [p[0]]; for (let i = 1; i < p.length - 1; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, u = Math.min(.25, 5 / l), v = Math.min(.25, 5 / m), an = Math.abs(((a[0] - b[0]) * (c[1] - b[1]) - (a[1] - b[1]) * (c[0] - b[0])) / l / m); if (an < .004) { q.push(b); continue; } q.push([b[0] + (a[0] - b[0]) * u, b[1] + (a[1] - b[1]) * u], [b[0] + (c[0] - b[0]) * v, b[1] + (c[1] - b[1]) * v]); } q.push(p[p.length - 1]); p = q; } return p; }
