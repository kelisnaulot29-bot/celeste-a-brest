'use strict';
/* ===== Formes, matières, personnages, véhicules ===== */
const V3 = THREE.Vector3;
let seed = 29200;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + rnd() * (b - a);
const pick = a => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

/* ---- Assemblage : beaucoup de petites formes dans un seul maillage ---- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new V3(), _n3 = new THREE.Matrix3(), _c = new THREE.Color();
class Batch {
  constructor(k) { this.k = k; this.p = []; this.n = []; this.c = []; this.u = []; }
  geo(g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, parent) {
    _m.compose(new V3(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), new V3(sx, sy, sz));
    if (parent) _m.premultiply(parent);
    _n3.getNormalMatrix(_m); _c.set(color);
    const s = g.index ? g.toNonIndexed() : g, P = s.attributes.position, N = s.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.c.push(_c.r, _c.g, _c.b); if (this.k) { const l = this.p.length, x = this.p[l - 3], y = this.p[l - 2], z = this.p[l - 1], n = this.n; Math.abs(n[l - 2]) > .7 ? this.u.push(x * this.k, z * this.k) : Math.abs(n[l - 3]) > Math.abs(n[l - 1]) ? this.u.push(z * this.k, y * this.k) : this.u.push(x * this.k, y * this.k); } else this.u.push(0, 0);
    }
    return this;
  }
  /* boîte posée sur y */
  box(x, y, z, w, h, d, color, ry = 0, parent) { return this.geo(BOX, color, x, y + h / 2, z, 0, ry, 0, w, h, d, parent); }
  /* quadrilatère a,b,c,d (sens direct vu de l'extérieur) */
  quad(a, b, c, d, color, uv = [0, 0, 1, 0, 1, 1, 0, 1], shade = 1) {
    const A = new V3(...a), B = new V3(...b), C = new V3(...c), n = B.clone().sub(A).cross(C.clone().sub(A)).normalize();
    _c.set(color); const pts = [a, b, c, a, c, d], ix = [0, 1, 2, 0, 2, 3];
    pts.forEach((p, i) => {
      this.p.push(...p); this.n.push(n.x, n.y, n.z);
      const s = ix[i] < 2 ? shade : 1; this.c.push(_c.r * s, _c.g * s, _c.b * s);
      this.u.push(uv[ix[i] * 2], uv[ix[i] * 2 + 1]);
    });
  }
  build() {
    const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3));
    g.setAttribute('color', f(this.c, 3)); g.setAttribute('uv', f(this.u, 2));
    return g;
  }
}
const BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.IcosahedronGeometry(1, 1), SPH = new THREE.SphereGeometry(1, 14, 10);
const cyl = (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s);
const MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0 });

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
const NOISE = `float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}`;
const SKY = { tA: { value: null }, tB: { value: null }, mx: { value: 0 }, rA: { value: 0 }, rB: { value: 0 }, kA: { value: 1 }, hor: { value: new THREE.Color() }, sunC: { value: new THREE.Color() }, sun: { value: new V3(0, 1, 0) }, time: { value: 0 }, night: { value: 0 }, sol: { value: 0 } };
/* vrais ciels photographiés, enregistrés en racine(c/(1+c)) */
const CIELG = `uniform sampler2D tA,tB;uniform float mx,rA,rB,kA,time,night,sol;uniform vec3 hor,sunC,sun;
vec3 lit(sampler2D t,vec3 v,float r){vec2 u=vec2(fract((atan(v.x,v.z)+r)/6.2831853+.5),.5+asin(clamp(v.y,-1.,1.))/3.14159265);vec3 e=texture2D(t,u).rgb;e*=e;return e/(1.001-min(e,vec3(.985)));}
vec3 ciel(vec3 v){v.y=max(v.y,.004);v=normalize(v);vec3 c=lit(tA,v,rA);if(mx>.003)c=mix(c,lit(tB,v,rB),mx);return c*kA;}`;
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: SKY,
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;${NOISE}${CIELG}
  void main(){vec3 v=normalize(d),c=ciel(v);float s=max(dot(v,sun),0.);
  c*=.985+.05*fb(v.xz/(abs(v.y)+.12)*9.)*(1.-night);c+=sunC*(smoothstep(.99985,.99995,s)*14.+pow(s,1400.)*1.6+pow(s,90.)*.12);
  if(v.y>.02&&night>.01){vec2 g=v.xz/(v.y+.3)*170.;float h=h2(floor(g)),r=length(fract(g)-.5);c+=step(.9962,h)*smoothstep(.32,.05,r)*night*(.4+.6*fract(h*917.))*smoothstep(.02,.25,v.y);}
  c=mix(c,hor,smoothstep(.055,-.005,v.y)*.75);if(sol>.5&&v.y<0.)c=mix(hor*.55,vec3(.2,.19,.17)*(sunC.r*.5+dot(hor,vec3(.33))*1.1),smoothstep(0.,-.25,v.y));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
});
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...SKY, deep: { value: new THREE.Color('#0b3a42') }, fogD: { value: .0022 } },
  vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader: `varying vec3 w;uniform vec3 deep;uniform float fogD;${NOISE}${CIELG}
  void main(){vec3 e=cameraPosition-w;float dist=length(e);e/=dist;float k=1./(1.+dist*.007),k2=1./(1.+dist*.05);
  vec2 p=w.xz*.32+fb(w.xz*.02)*1.5;float t=time;vec2 q=vec2(ns(p+t*.45)+.5*ns(p*2.3-t*.6),ns(p+31.-t*.4)+.5*ns(p*2.1+9.+t*.55))-.75;q+=k2*.5*(vec2(ns(p*7.+t*1.3),ns(p*7.3+4.-t*1.2))-.5);
  vec3 n=normalize(vec3(q.x*.2*k+q.x*.02,1.,q.y*.2*k+q.y*.02));float f=.025+.975*pow(1.-max(dot(e,n),0.),5.);
  vec3 r=reflect(-e,n);r.y=abs(r.y)+.02;vec3 sk=ciel(r);float l=dot(hor,vec3(.33));vec3 c=mix(deep*(.25+1.5*l)+deep*.5*max(q.x+q.y,0.)*l,sk,clamp(f*.92,0.,.9));
  c+=sunC*(pow(max(dot(r,sun),0.),420.)*9.+pow(max(dot(r,sun),0.),60.)*.25);c+=vec3(.5)*l*smoothstep(.62,.8,q.x)*k;
  float fg=1.-exp(-fogD*fogD*dist*dist);gl_FragColor=vec4(mix(c,hor,fg),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
});
/* ---- Images ---- */
const TEXL = new THREE.TextureLoader(), attente = [];
function image3(f, o = {}) { const t = TEXL.load(`textures/${f}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = o.an ?? 8; if (!o.lin && !o.brut) t.colorSpace = THREE.SRGBColorSpace; if (o.brut) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapT = THREE.ClampToEdgeWrapping; } return t; }

const geoCache = {};
function limbGeo(key, f) { return geoCache[key] || (geoCache[key] = f(new Batch()).build()); }
/* ===== Véhicules : modèles Mint (CC0) ===== */
const VMAX = { berline: 33, suv: 30, compacte: 28, crossover: 30, routiere: 38, luxe: 36, camionnette: 25, bus: 17, camion: 21, scooter: 23, sport: 48 };
const CARS = {}, AUTOM = {}; let AUTOI;
/* images des modèles lues par <img> (les pages hébergées peuvent refuser fetch sur blob:) */
/* modèles en clair : nombres en JSON (écarts successifs), images .webp incluses ; on remonte un fichier 3D en mémoire */
const TYPN = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, NBN = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
async function chargeModele(L, url) {
  const r = await fetch(url); if (!r.ok) throw new Error(url); const { modele: g, nombres } = await r.json(); let o = 0; g.bufferViews = [];
  const T = g.accessors.map((a, i) => { const k = NBN[a.type], C = TYPN[a.componentType], n = nombres[i], t = C.BYTES_PER_ELEMENT, pas = a.indices || a.componentType === 5126 ? k * t : Math.ceil(k * t / 4) * 4, u = new Uint8Array(Math.ceil(a.count * pas / 4) * 4), v = new C(u.buffer), e = pas / t; for (let i = 0; i < a.count; i++) for (let c = 0; c < k; c++) { const q = i * k + c; if (a.componentType !== 5126 && i) n[q] += n[q - k]; v[i * e + c] = n[q]; } a.bufferView = i; const vue = { buffer: 0, byteOffset: o, byteLength: u.length }; if (pas !== k * t) vue.byteStride = pas; g.bufferViews.push(vue); delete a.indices; o += u.length; return u; });
  g.buffers = [{ byteLength: o }]; let j = new TextEncoder().encode(JSON.stringify(g)); const jl = Math.ceil(j.length / 4) * 4, B = new ArrayBuffer(28 + jl + o), d = new DataView(B), U = new Uint8Array(B); [0x46546c67, 2, B.byteLength, jl, 0x4e4f534a].forEach((v, i) => d.setUint32(i * 4, v, true)); U.fill(32, 20, 20 + jl); U.set(j, 20); d.setUint32(20 + jl, o, true); d.setUint32(24 + jl, 0x004e4942, true); let p = 28 + jl; for (const u of T) { U.set(u, p); p += u.length; }
  return L.parseAsync(B, url.slice(0, url.lastIndexOf('/') + 1));
}
const IMG_GLTF = p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'IMG' }; };
/* sommets en mètres ; une roue est centrée sur son essieu */
function enMetres(o, roue) { const g = o.geometry.clone(), F = (n, k) => { const a = g.attributes[n]; if (!a) return; const f = new Float32Array(a.count * k); for (let i = 0; i < a.count; i++) for (let e = 0; e < k; e++) f[i * k + e] = e ? e > 1 ? a.getZ(i) : a.getY(i) : a.getX(i); g.setAttribute(n, new THREE.BufferAttribute(f, k)); }; F('position', 3); F('normal', 3); g.applyMatrix4(o.matrixWorld); const c = new V3(); if (roue) { g.computeBoundingBox(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z); } g.computeBoundingSphere(); return { geometry: g, position: c }; }
async function chargerAutos(prog) {
  AUTOI = await (await fetch('modeles/v/autos.json')).json(); const L = new THREE.GLTFLoader(); L.setMeshoptDecoder(THREE.MeshoptDecoder).register(IMG_GLTF); let n = 0; const T = Object.keys(AUTOI);
  await Promise.all(T.map(async k => { const a = AUTOI[k], g = (await chargeModele(L, `modeles/v/${k}.json`)).scene, p = {}; g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh) p[o.name] = enMetres(o, /^roue/.test(o.name)); }); const corps = p.corps || Object.values(p)[0]; CARS[k] = { len: a.L, w: a.l, h: a.h, R: a.R, Z: a.Z, max: VMAX[k] || 28 }; AUTOM[k] = { corps, roues: [0, 1, 2, 3].map(i => p['roue' + i]).filter(Boolean), mats: {} }; prog?.(++n / T.length); }));
  const lo = (await chargeModele(L, 'modeles/v/loin.json')).scene; lo.updateMatrixWorld(true); lo.traverse(o => { if (o.isMesh) AUTOM[o.name].loin = enMetres(o).geometry; });
}
/* bandes et inscription « POLICE », projetées sur les flancs */
const POLT = canvasTex(1024, 256, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#17408f'; g.beginPath(); g.moveTo(40, 150); g.lineTo(980, 92); g.lineTo(980, 150); g.lineTo(40, 196); g.fill(); g.fillStyle = '#d02a35'; g.beginPath(); g.moveTo(40, 200); g.lineTo(980, 154); g.lineTo(980, 172); g.lineTo(40, 216); g.fill(); g.font = '800 92px Barlow,Arial,sans-serif'; g.textAlign = 'center'; g.fillStyle = '#17408f'; g.fillText('POLICE', 500, 92); });
function matAuto(k, t, police) {
  const c = t + (police ? 'P' : ''), M = AUTOM[k].mats; if (M[c]) return M[c]; const x = TEXL.load(`modeles/v/${k}_${t}.webp`); x.flipY = false; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4;
  const m = M[c] = new THREE.MeshPhysicalMaterial({ map: x, roughness: .42, metalness: .15, clearcoat: .8, clearcoatRoughness: .12 });
  if (police) { m.customProgramCacheKey = () => 'police'; m.onBeforeCompile = s => { s.uniforms.pol = { value: POLT }; s.uniforms.dm = { value: new THREE.Vector2(CARS[k].len, CARS[k].h) }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vNl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vNl=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vNl;uniform sampler2D pol;uniform vec2 dm;').replace('#include <map_fragment>', '#include <map_fragment>\nif(abs(vNl.x)>.55){float u=vL.z/(dm.x*.62)+.5;if(vL.x>0.)u=1.-u;vec2 q=vec2(u,(vL.y-dm.y*.24)/(dm.y*.4));if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 p=texture2D(pol,q);diffuseColor.rgb=mix(diffuseColor.rgb,p.rgb,p.a);}}'); }; }
  return m;
}
const LETT = {}; function lettrage(k, w, h, f) { return LETT[k] ||= new THREE.MeshBasicMaterial({ map: canvasTex(w, h, f), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); }
const motM = () => lettrage('mot', 512, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '800 150px Barlow,"Arial Rounded MT Bold",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('bibus', w / 2, h / 2 - 4, w - 20); });
const LIGNES = [['1', 'Porte de Guipavas'], ['3', 'Gare de Brest'], ['4', 'Port de Commerce'], ['5', 'Lambézellec'], ['6', 'Recouvrance'], ['7', 'Liberté']]; let nBus = 0;
function habilleBus(G, t) { const [n, d] = LIGNES[nBus++ % LIGNES.length], m = lettrage('gir' + n, 512, 96, (g, w, h) => { g.fillStyle = '#0d1113'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb52e'; g.font = '700 62px Barlow,Arial'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(n, 16, h / 2 + 3); g.textAlign = 'center'; g.fillText(d, w / 2 + 30, h / 2 + 3, w - 100); }), P = (mt, w, h, x, y, z, ry) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); o.position.set(x, y, z); o.rotation.y = ry; G.add(o); }; for (const s of [-1, 1]) { P(motM(), 1.15, .36, s * (t.w / 2 + .012), .98, -1.35, s * Math.PI / 2); P(m, 1.5, .28, s * (t.w / 2 + .012), 2.52, 4.1, s * Math.PI / 2); } P(m, 1.7, .32, 0, 2.66, t.len / 2 + .03, 0); }
function carMesh(type, teinte, police) {
  const A = AUTOM[type], G = new THREE.Group(), mt = matAuto(type, teinte, police), m = new THREE.Mesh(A.corps.geometry, mt); m.position.copy(A.corps.position); m.castShadow = m.receiveShadow = true; G.add(m); G.userData.corps = m; G.userData.wh = [];
  for (const r of A.roues) { const w = new THREE.Mesh(r.geometry, mt); w.position.copy(r.position); w.rotation.order = 'YXZ'; G.add(w); G.userData.wh.push(w); } { const l = new THREE.Mesh(A.loin, mt); l.visible = false; l.receiveShadow = true; G.add(l); G.userData.loin = l; }
  const t = CARS[type]; if (type === 'bus') habilleBus(G, t); if (police) { const b = new THREE.Mesh(BOX, new THREE.MeshStandardMaterial({ color: 0x20262c, roughness: .4 })); b.scale.set(1.12, .05, .26); b.position.set(0, t.h + .0, -.15); G.add(b); G.userData.lights = [-1, 1].map(s => { const l = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0x2255ff })); l.scale.set(.46, .11, .22); l.position.set(s * .31, t.h + .07, -.15); G.add(l); return l; }); }
  return G;
}
/* phares et feux : petits halos allumés la nuit */
const phareG = new THREE.PlaneGeometry(1, 1), haloT = canvasTex(64, 64, (g, W) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, W, W); });
const phareM = new THREE.MeshBasicMaterial({ map: haloT, color: 0xfff3d6, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), feuM = new THREE.MeshBasicMaterial({ map: haloT, color: 0xff2a1c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const faisM = new THREE.MeshBasicMaterial({ map: haloT, color: 0xffe9bd, transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
function phares(c) { const g = new THREE.Group(), t = c.t, a = (m, x, y, z, s, ry) => { const o = new THREE.Mesh(phareG, m); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = ry; g.add(o); return o; }; for (const s of [-1, 1]) { a(phareM, s * t.w * .36, t.h * .44, t.len / 2 + .05, .8, 0); a(feuM, s * t.w * .38, t.h * .5, -t.len / 2 - .05, .5, Math.PI); } const f = new THREE.Mesh(phareG, faisM); f.rotation.x = -Math.PI / 2; f.position.set(0, .08, t.len / 2 + 6); f.scale.set(6, 13, 1); g.add(f); c.mesh.add(g); return g; }
function boat(kind, color) {
  const b = new Batch(), hull = (L, W, H, c) => { const s = new THREE.Shape(); s.moveTo(-L / 2, -W / 2); s.lineTo(L * .2, -W / 2); s.quadraticCurveTo(L * .42, -W * .4, L / 2, 0); s.quadraticCurveTo(L * .42, W * .4, L * .2, W / 2); s.lineTo(-L / 2, W / 2); const g = new THREE.ExtrudeGeometry(s, { depth: H, bevelEnabled: false }); g.rotateX(-Math.PI / 2); b.geo(g, c, 0, -.7, 0); b.geo(g, '#f5f1e6', 0, H - .75, 0, 0, 0, 0, 1.02, .1, 1.04); b.geo(g, '#a77b4c', 0, H - .68, 0, 0, 0, 0, .95, .08, .92); };
  if (kind === 'voilier') { hull(7, 2.3, 1.4, color); b.box(-.3, .7, 0, 2.6, .6, 1.3, '#f5f1e6'); b.geo(cyl(.06, .08, 10, 6), '#e8e8e4', .6, 5.6, 0); b.quad([.45, 1.9, 0], [-2.9, 1.9, 0], [.45, 10, 0], [.45, 10, 0], '#fffaf0'); b.quad([-2.9, 1.9, 0], [.45, 1.9, 0], [.45, 10, 0], [.45, 10, 0], '#fffaf0'); b.quad([3.2, .9, 0], [.75, 1.6, 0], [.75, 9, 0], [.75, 9, 0], '#e8604a'); b.quad([.75, 1.6, 0], [3.2, .9, 0], [.75, 9, 0], [.75, 9, 0], '#e8604a'); }
  else if (kind === 'chalutier') { hull(15, 4.6, 2.8, color); b.box(2, 2.1, 0, 3.8, 2.8, 3, '#f7f3e8'); b.box(2.2, 3.5, 0, 3.6, .9, 3.1, '#2f4a57'); b.box(2, 4.9, 0, 4.4, .25, 3.5, color); b.geo(cyl(.1, .14, 7, 6), '#e0a02a', -1.5, 5.4, 0); b.geo(BOX, '#e0a02a', -4, 6.2, 0, 0, 0, .75, .16, 7, .16); b.box(-6.4, 2, 0, .3, 3.4, 3.6, '#e0a02a'); b.geo(SPH, '#3f8558', -4.4, 2.5, 0, 0, 0, 0, 1.4, .7, 1.4); }
  else { hull(44, 11, 6, '#1d3f6e'); b.box(6, 5.3, 0, 12, 5, 9, '#f7f3e8'); b.box(8, 10.3, 0, 8, 3, 8, '#f7f3e8'); b.box(8.2, 11.3, 0, 8, 1.2, 8.1, '#2f4a57'); b.box(8, 13.3, 0, 9, .4, 9, '#d8432f'); b.geo(cyl(1.1, 1.3, 5, 12), '#e0a02a', -1, 12, 2.4); b.geo(cyl(1.1, 1.3, 5, 12), '#e0a02a', -1, 12, -2.4); b.geo(cyl(.15, .25, 10, 6), '#f7f3e8', 8, 18, 0); b.box(-13, 5.3, 0, 3, 2.4, 4, '#e0a02a'); }
  if (kind === 'marine') { b.p.length = b.n.length = b.c.length = b.u.length = 0; const g = '#8d979c', f = '#7b858a'; hull(74, 11, 6.5, g); b.box(6, 5.6, 0, 26, 4, 9.4, g); b.box(11, 9.6, 0, 12, 3.6, 8, g); b.box(16.6, 11.2, 0, 1, 1.3, 7.4, '#2c373d'); b.geo(cyl(.8, 2, 11, 6), f, 7, 18, 0); b.box(7, 21, 0, .5, .4, 6, f); b.geo(SPH, '#d9dedf', 13, 14.6, 0, 0, 0, 0, 1.5, 1.6, 1.5); b.box(-3, 9.6, 0, 7, 4, 5, f); b.box(-14, 5.6, 0, 12, 4.6, 9, g); b.box(25, 5.7, 0, 3.4, 2, 3, f); b.geo(cyl(.16, .2, 6, 8), f, 28.6, 7.4, 0, 0, 0, Math.PI / 2 - .12); }
  const m = new THREE.Mesh(b.build(), MAT); m.castShadow = true; return m;
}

/* ---- Le tram : cinq caisses articulées, livrée vert anis, vitres transparentes et portes coulissantes ---- */
const TL = 6.5; let destTex;
const tramM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, metalness: .1, clearcoat: .7, clearcoatRoughness: .15 });
const tramV = new THREE.MeshStandardMaterial({ color: 0x1d2a30, roughness: .06, metalness: .55, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide }), tramI = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, emissive: 0xfff4e0, emissiveIntensity: .12 });
function porteTram() { return limbGeo('ptram', b => { b.box(0, .02, -.33, .05, 2.13, .05, '#b4d334').box(0, .02, .33, .05, 2.13, .05, '#b4d334').box(0, .02, 0, .05, .34, .7, '#b4d334').box(0, 2.07, 0, .05, .08, .7, '#b4d334').box(.012, .75, -.24, .06, .5, .03, '#e9efe6'); return b; }); }
const vitreP = new THREE.PlaneGeometry(.62, 1.72).rotateY(Math.PI / 2);
function tramRame(dest) {
  const anis = '#b4d334', noir = '#1e272c', gris = '#dfe3df', G = new THREE.Group(), mods = [], portes = [];
  for (let i = 0; i < 5; i++) {
    const bout = i === 0 ? 1 : i === 4 ? -1 : 0, L = TL - .35, zd = i === 2 ? 0 : -L / 2 + 1.9, z0 = -L / 2 + .2, z1 = bout ? L / 2 - 2.0 : L / 2 - .2;
    const geo = limbGeo('tram' + i, b => {
      const prof = [[1.2, .3], [1.27, .9], [1.27, 2.5], [1.16, 3.05], [.95, 3.3]];
      const secs = [[-L / 2, 1], [zd - .72, 1], [zd + .72, 1], ...(bout ? [[L / 2 - 1.9, 1], [L / 2 - .9, .94], [L / 2 - .15, .78], [L / 2 + .22, .56]] : [[L / 2, 1]])];
      const pt = (s, j, side) => { const [z, k] = s; let [x, y] = prof[j]; let zz = z; if (bout && z > L / 2 - 1.2) { zz -= Math.max(0, y - 1.1) * (z > L / 2 ? .62 : z > L / 2 - .5 ? .42 : .15); } return [x * k * side, y, zz]; };
      const pan = (A, B, C, D, c, side) => side > 0 ? b.quad(B, A, D, C, c) : b.quad(A, B, C, D, c);
      for (let s = 0; s < secs.length - 1; s++) for (let j = 0; j < 4; j++) for (const side of [1, -1]) { if (s === 1 && j < 2) continue; if (j === 1 && s < 3) { for (const [u, v] of [[.9, 1.12], [2.42, 2.5]]) pan([1.27 * side, u, secs[s][0]], [1.27 * side, u, secs[s + 1][0]], [1.27 * side, v, secs[s + 1][0]], [1.27 * side, v, secs[s][0]], v > 2 ? noir : anis, side); continue; } pan(pt(secs[s], j, side), pt(secs[s + 1], j, side), pt(secs[s + 1], j + 1, side), pt(secs[s], j + 1, side), j === 3 ? gris : j === 1 && s > 3 ? noir : anis, side); }
      const e = secs.at(-1); for (let j = 0; j < 4; j++) b.quad(pt(e, j, -1), pt(e, j, 1), pt(e, j + 1, 1), pt(e, j + 1, -1), j === 0 ? anis : j < 3 && bout ? noir : gris); const e0 = secs[0]; for (let j = 0; j < 4; j++) b.quad(pt(e0, j, 1), pt(e0, j, -1), pt(e0, j + 1, -1), pt(e0, j + 1, 1), noir);
      for (let s = 0; s < secs.length - 1; s++) b.quad(pt(secs[s], 4, -1), pt(secs[s + 1], 4, -1), pt(secs[s + 1], 4, 1), pt(secs[s], 4, 1), '#cfd4d0');
      for (const s of [1, -1]) { for (let z = z0; z <= z1 + .01; z += (z1 - z0) / 3) if (Math.abs(z - zd) > .8) b.box(s * 1.262, 1.12, z, .05, 1.36, .1, noir); for (const k of [-.76, .76]) b.box(s * 1.262, .32, zd + k, .05, 2.2, .08, '#e9efe6'); b.box(s * 1.262, 2.42, zd, .06, .1, 1.6, noir); b.box(s * 1.262, .84, (z0 + zd - .8) / 2, .04, .07, Math.max(.01, zd - .8 - z0), '#8c2a55'); b.box(s * 1.262, .84, (z1 + zd + .8) / 2, .04, .07, z1 - zd - .8, '#8c2a55'); }
      b.box(0, .06, 0, 2.1, .3, L - .5, '#2b3033'); if (i % 2 === 0) for (const z of [-.95, .95]) for (const s of [-1, 1]) b.geo(cyl(.29, .29, .12, 14), '#565d61', s * .72, .29, z, 0, 0, Math.PI / 2);
      b.box(0, 3.28, 0, 1.7, .28, L - 1.6, '#aeb6b3'); if (i < 4) b.box(0, .35, -L / 2 - .2, 2.2, 2.7, .5, '#3a4043');
      if (i === 2) { b.geo(BOX, '#2f3538', 0, 4.35, .55, .85, 0, 0, .08, 2.6, .08); b.geo(BOX, '#2f3538', 0, 5.35, .5, -.75, 0, 0, .08, 1.9, .08); b.box(0, 5.98, -.15, 1.7, .07, .3, '#2f3538'); }
      if (bout) for (const s of [-1, 1]) { b.box(s * .5, .8, L / 2 + .17, .3, .13, .2, '#fffde8'); b.box(s * .5, .6, L / 2 + .17, .2, .07, .2, '#d02a22'); }
      return b;
    });
    const inte = limbGeo('trami' + i, b => { const a = -L / 2, z = bout ? L / 2 - 1.5 : L / 2, q = (A, B, C, D, c) => b.quad(A, B, C, D, c); q([-1.22, .36, z], [1.22, .36, z], [1.22, .36, a], [-1.22, .36, a], '#5a6268'); q([-1.22, 2.6, a], [1.22, 2.6, a], [1.22, 2.6, z], [-1.22, 2.6, z], '#f3f4ef'); q([1.2, .36, z], [-1.2, .36, z], [-1.2, 2.6, z], [1.2, 2.6, z], bout ? '#cfd6d2' : '#9aa6a6'); q([-1.2, .36, a], [1.2, .36, a], [1.2, 2.6, a], [-1.2, 2.6, a], '#9aa6a6');
      for (const s of [-1, 1]) for (const [u, v] of [[a, zd - .74], [zd + .74, z]]) if (v - u > .3) { const A = [s * 1.235, .36, u], B = [s * 1.235, .36, v], C = [s * 1.235, 1.1, v], D = [s * 1.235, 1.1, u]; s > 0 ? q(A, B, C, D, '#dfe5de') : q(B, A, D, C, '#dfe5de'); for (let k = u + .55; k < v - .3; k += .85) { b.box(s * .82, .78, k, .74, .09, .44, '#7a2850').box(s * .82, .84, k - .2, .74, .62, .08, '#8c2a55').box(s * .82, .36, k, .1, .42, .1, '#59646a'); } }
      for (const s of [-1, 1]) b.geo(cyl(.018, .018, 2.24, 6), '#d9e04a', s * .55, 1.48, zd + .8).geo(cyl(.018, .018, 2.24, 6), '#d9e04a', s * .55, 1.48, zd - .8); b.box(0, 2.56, 0, .25, .03, L - 1.8, '#ffffff'); return b; });
    const o = new THREE.Mesh(geo, tramM); o.castShadow = true; o.receiveShadow = true; o.add(new THREE.Mesh(inte, tramI)); const vit = limbGeo('tramv' + i, b => { for (const s of [1, -1]) for (const [u, v] of [[-L / 2, zd - .72], [zd + .72, bout ? L / 2 - 1.9 : L / 2]]) if (v - u > .1) { const A = [s * 1.268, 1.12, u], B = [s * 1.268, 1.12, v], C = [s * 1.268, 2.42, v], E = [s * 1.268, 2.42, u]; s > 0 ? b.quad(B, A, E, C, '#fff') : b.quad(A, B, C, E, '#fff'); } return b; }); o.add(new THREE.Mesh(vit, tramV));
    for (const s of [1, -1]) for (const k of [-1, 1]) { const p = new THREE.Group(), c = new THREE.Mesh(porteTram(), tramM), v = new THREE.Mesh(vitreP, tramV); v.position.y = 1.22; p.add(c, v); p.position.set(s * 1.275, .34, zd + k * .355); o.add(p); portes.push({ p, s, k, z: zd + k * .355 }); }
    if (bout) o.userData.inv = bout < 0; o.userData.zd = zd; G.add(o); mods.push(o);
    if (bout) { const t = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#0d1113'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb52e'; g.font = '700 56px Barlow,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(dest, w / 2, h / 2 + 3, w - 24); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.25, .25), new THREE.MeshBasicMaterial({ map: t })); p.position.set(0, 2.62, TL / 2 - .82); p.rotation.x = -.5; o.add(p); } if (i !== 2) for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.25, .39), motM()); p.position.set(s * 1.262, .64, (zd + .8 + (bout ? L / 2 - 1.9 : L / 2)) / 2); p.rotation.set(0, s * Math.PI / 2, 0); o.add(p); }
  }
  return { G, mods, portes, ouv: 0 };
}
/* ouverture : les battants sortent un peu puis glissent le long de la caisse */
function ouvrePortes(r, but, dt) { const v = clamp(r.ouv + clamp(but - r.ouv, -dt * .8, dt * .8), 0, 1); if (v === r.ouv) return; r.ouv = v; const a = clamp(v / .2, 0, 1) * .07, b = clamp((v - .12) / .88, 0, 1), e = b * b * (3 - 2 * b) * .68; for (const q of r.portes) { q.p.position.x = q.s * (1.275 + a); q.p.position.z = q.z + q.k * e; } }
