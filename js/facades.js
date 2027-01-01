'use strict';
/* ===== Vraies façades de Brest, découpées dans les photos de rue de Brest métropole (Panoramax, Licence Ouverte 2.0).
   Une bibliothèque de façades empilées : étages d'un côté, rez-de-chaussée de l'autre. outils/facades/ les fabrique. ===== */
let BIB = []; const FACU = { tH: { value: null }, tR: { value: null }, nb: { value: new Float32Array(64) }, ne: { value: new Float32Array(64) }, nuitF: { value: 0 } };
async function chargeFacades(prog = () => {}) {
  BIB = await (await fetch('data/facades.json')).json(); const S = LEGER > 1 ? 256 : LEGER ? 512 : 1024, R = S / 2, nG = BIB.reduce((m, b) => Math.max(m, b.g + 1), 0), H = new Uint8Array(S * S * 4 * BIB.length), G = new Uint8Array(S * R * 4 * nG);
  const im = u => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error(u)); i.src = `textures/${u}.webp`; }), c = document.createElement('canvas'); c.width = S; c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
  const lis = (i, sx, sy, sw, sh, w, h, net) => { g.imageSmoothingEnabled = !net; g.drawImage(i, sx, sy, sw, sh, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const met = (T, o, a, m, w, h) => { for (let y = 0; y < h; y++) { let s = (h - 1 - y) * w * 4, d = o + y * w * 4; for (let x = 0; x < w; x++, s += 4, d += 4) { T[d] = a[s]; T[d + 1] = a[s + 1]; T[d + 2] = a[s + 2]; T[d + 3] = m[s]; } } };
  const v = await im('brest_v'); let n = 0;
  await Promise.all(BIB.map(async (b, k) => { const i = await im('brest' + String(k).padStart(2, '0')); met(H, k * S * S * 4, lis(i, 0, 0, i.width, i.height, S, S).slice(), lis(v, 0, k * 256, 256, 256, S, S, 1), S, S); prog(++n / BIB.length); }));
  await Promise.all(Array.from({ length: Math.ceil(nG / 4) }, async (_, p) => { const i = await im('brest_rdc' + p); for (let k = p * 4; k < Math.min(nG, p * 4 + 4); k++) { const a = lis(i, 0, (k - p * 4) * 512, 1024, 512, S, R); met(G, k * S * R * 4, a, a, S, R); } }));
  const tx = (d, w, h, n) => { const t = new THREE.DataArrayTexture(d, w, h, n); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = mobile ? 4 : 16; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; if (LEGER) t.image.data = null; }; return t; };
  FACU.tH.value = tx(H, S, S, BIB.length); FACU.tR.value = tx(G, S, R, nG); const sec = { 1: 7, 4: 28, 16: 13, 23: 2, 24: 17, 27: 25 }; for (const k in sec) { const a = BIB[k], b = BIB[sec[k]]; a.g = -1; a.g2 = b.g; a.gh = b.gh; } BIB[22].k = 'v'; BIB.forEach((b, k) => { FACU.nb.value[k] = b.c.length - 1; FACU.ne.value[k] = b.n; if (b.g >= 0) { FACU.nb.value[32 + b.g] = b.c.length - 1; FACU.ne.value[32 + b.g] = 1; } });
}
/* v porte aussi le numéro de façade : v + 8 + 64 × numéro ; à partir de 32 : rez-de-chaussée */
/* relief : les creux et les pierres de la photo prennent la lumière, avec un vrai grain d'enduit de près */
const FACREL = { value: image3('enduit_n', { lin: true, an: 4 }) }, FACDET = { value: image3('enduit', { lin: true, an: 4 }) };
const facMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0 }); facMat.customProgramCacheKey = () => 'brest2';
facMat.onBeforeCompile = s => { Object.assign(s.uniforms, FACU, { tDet: FACDET, mouil: MOUIL, tRel: FACREL });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vB;varying vec3 vWf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=uv;vWf=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;varying vec2 vB;varying vec3 vWf;uniform sampler2DArray tH,tR;uniform sampler2D tDet,tRel;float hF(vec2 q,float kf,bool rz,vec2 a,vec2 b){return dot(rz?textureGrad(tR,vec3(q,kf-32.),a,b).rgb:textureGrad(tH,vec3(q,kf),a,b).rgb,vec3(.33));}uniform float nb[64],ne[64],nuitF,mouil;float gM;vec3 lM;float hf(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nF(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hf(i),hf(i+vec2(1,0)),f.x),mix(hf(i+vec2(0,1)),hf(i+vec2(1,1)),f.x),f.y);}`)
  .replace('#include <map_fragment>', `float kf=floor(vB.y/64.);vec2 q=vec2(vB.x,vB.y-kf*64.-8.);bool rz=kf>31.5;int ki=int(kf+.5);vec2 gx=dFdx(q),gy=dFdy(q);vec4 fa=rz?textureGrad(tR,vec3(q,kf-32.),gx,gy):textureGrad(tH,vec3(q,kf),gx,gy);
  float ds=distance(vWf,cameraPosition);{vec3 fl_=rz?textureGrad(tR,vec3(q,kf-32.),gx*5.,gy*5.).rgb:textureGrad(tH,vec3(q,kf),gx*5.,gy*5.).rgb;fa.rgb=clamp(fa.rgb+(fa.rgb-fl_)*.55,fa.rgb*.35,fa.rgb*1.7+.02);float lf=dot(fa.rgb,vec3(.3,.59,.11));fa.rgb=max(mix(vec3(lf),fa.rgb,1.2),0.);}float cl=dot(fa.rgb,vec3(.33)),vi=rz?0.:step(.3,fa.a),al=max(0.,fa.a*2.-1.);gM=rz?(1.-smoothstep(.006,.022,cl))*.6:vi*(1.-smoothstep(.2,.55,cl));lM=vec3(vi,al,cl);float dt=texture2D(tDet,vec2(vWf.x+vWf.z,vWf.y)*.9).g*.55+texture2D(tDet,vec2(vWf.x+vWf.z,vWf.y)*.23).g*.45;vec3 mu_=fa.rgb*mix(vColor,vec3(1.),gM)*mix(1.+(dt/.81-1.)*1.5,1.,gM);if(ds<130.&&gM<.9){float al_=vWf.x+vWf.z,co=nF(vec2(al_*2.6,vWf.y*.16))*.6+nF(vec2(al_*7.,vWf.y*.4+9.))*.4,ta_=nF(vec2(al_*.35,vWf.y*.3+3.));mu_*=1.-(.17*smoothstep(.52,.82,co)+.1*smoothstep(.5,.8,ta_))*(1.-gM);}diffuseColor.rgb=mix(mu_,mu_*.7,gM)*(1.-.25*mouil*(1.-gM));`)
  .replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(mix(.93,.6,mouil),.07,smoothstep(.35,.8,gM));')
  .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  {vec3 Nw=inverseTransformDirection(normal,viewMatrix),T=normalize(vec3(Nw.z,0.,-Nw.x));float pr=1./(1.+ds*.035);vec2 e=max(vec2(.0016),(abs(gx)+abs(gy))*.8);float hx=hF(q+vec2(e.x,0.),kf,rz,gx,gy)-hF(q-vec2(e.x,0.),kf,rz,gx,gy),hy=hF(q+vec2(0.,e.y),kf,rz,gx,gy)-hF(q-vec2(0.,e.y),kf,rz,gx,gy);
  vec2 dt_=(texture2D(tRel,vec2(dot(vWf.xz,T.xz),vWf.y)*.55).xy*2.-1.)*.8*pr;vec2 b=(clamp(vec2(hx,hy)*2.6,-.75,.75)*pr+dt_)*(1.-gM);normal=normalize((viewMatrix*vec4(normalize(Nw+T*(dt_.x*(1.-gM)*.0-b.x)*1.+vec3(0.,1.,0.)*-b.y),0.)).xyz);}`)
  .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=mix(material.specularColor,vec3(.075),smoothstep(.35,.8,gM));')
  .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=gM>.6?.75:1.;').replace('#include <emissivemap_fragment>', '{float al=lM.x>.5?texelFetch(tH,ivec3(fract(q)*vec2(textureSize(tH,0).xy),ki),0).a:0.;float h=hf(vec2(floor(al*32.)+7.,kf)+floor(q)*5.3+floor(vWf.xz*.004)*3.);totalEmissiveRadiance+=nuitF*lM.x*mix(step(.6,h)*step(.4,al),.35,smoothstep(70.,220.,ds))*mix(vec3(1.,.6,.27),vec3(1.,.82,.58),fract(h*37.))*(.25+.8*fract(h*91.))*(.18+1.1*lM.z);}'); };
const TEINTES = ['#ffffff', '#fbf5ea', '#f3ebdd', '#e9eef0', '#fff3e2', '#e6e2da', '#f6e9dc', '#dfe5e6'];
/* façades possibles selon le quartier et la hauteur */
const _gr = {}; function choixFacade(zone, h, nEt) {
  const r = rnd(), g = zone === 0 ? (r < .7 ? 'c' : r < .88 ? 'v' : 'm') : zone === 3 ? (r < .42 ? 'c' : r < .85 ? 'v' : 'm') : r < .74 ? 'v' : r < .93 ? 'c' : 'm';
  const l = _gr[g] ||= BIB.map((b, i) => b.k === g ? i : -1).filter(i => i >= 0); return l[rnd() * l.length | 0];
}
/* un pan de mur : on le coupe en immeubles mitoyens de 11 à 20 m, chacun avec un nombre entier de travées */
function facade(q, a, b, L, y0, ym, H, zone, k0, teinte, rdc) {
  const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, pt = s => [a[0] + ux * s, a[1] + uz * s], n = L > 26 ? Math.round(L / 16) : 1; let s = 0;
  for (let i = 0; i < n; i++) { const e = L * (i + 1) / n, w = e - s, k = i ? choixFacade(zone, H - y0) : k0, f = BIB[k], t = i ? pick(TEINTES) : teinte, c = f.c, m = c.length - 1, A = pt(s), B = pt(e); s = e;
    let u0 = 0, u1 = 0; if (w < 1.3) { u0 = .002; u1 = .012; } else { let best = 1e9; const d0 = rnd() * m | 0; for (let d = 0; d < m; d++) { const j = (d + d0) % m; let W = 0, z = j; while (z < j + m * 12) { z++; const x1 = c[z % m] + Math.floor(z / m); W = (x1 - c[j]) * f.l; const er = Math.abs(Math.log(W / w)); if (er < best - .02) { best = er; u0 = c[j]; u1 = x1; } if (W > w * 1.5) break; } } }
    const gg = f.g >= 0 ? f.g : f.g2 ?? -1, bas = gg >= 0, h = H - y0; let gh = bas ? f.gh : 0; if (rdc) gh = Math.max(gh, 3.6); if (h < 4.6) gh = bas || rdc ? h : 0; const reste = h - gh, ne = reste > .8 ? Math.max(1, Math.round(reste / f.h)) : 0; if (!ne) gh = h;
    if (y0 > ym) mur(q.S, A[0], A[1], B[0], B[1], ym, y0 + .02, '#8f897c', 0, 0, 0, 0);
    if (gh > 0) { const V = bas ? 64 * (32 + gg) + 8 : 64 * k + 8; mur(q.B, A[0], A[1], B[0], B[1], y0, y0 + gh, t, u0, V + .004, u1, V + (bas ? .996 : 1 / f.n), .8); }
    if (ne) { const V = 64 * k + 8; mur(q.B, A[0], A[1], B[0], B[1], y0 + gh, H, t, u0, V, u1, V + ne / f.n, 1); } }
}
