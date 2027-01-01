'use strict';
/* ===== Le rendu : ciel (vraies photos HDRI), ombres lointaines, puis image finale
   (ombres de contact, brume de distance, halo lumineux, rayons du soleil, courbe de film) ===== */

const AIR0 = { M: 9e-6 };
/* couleur du soleil après la traversée de l'air */
function soleilT(el, bM = AIR0.M) { const d = Math.max(el * 57.3, -1), m = 1 / (Math.sin(Math.max(el, .005)) + .15 * Math.pow(d + 3.885, -1.253)); return [[5.8, .65], [13.5, 1.88], [33.1, .085]].map(([r, o]) => Math.exp(-((r + o * 1.6) * 1e-6 * 8000 + bM * 1.1 * 1200) * m)); }

/* ---- Le ciel : dix vraies photos HDRI (Poly Haven, CC0), tournées pour que leur soleil soit celui du jeu, fondues l'une dans l'autre au fil des heures.
   Chaque photo garde sa lumière d'origine (très clair, très sombre) : c'est elle qui éclaire la ville et se reflète dans l'eau et les vitres ---- */
const PH = { nuit: { m: [1.05, .99, 1.07], t: [.66, .88, 1.45], e: .1 }, aube: { m: [1.867, 1.462, 1.967], t: [1, 1, 1], e: 0 }, lever: { m: [.914, 1.106, 1.421], t: [1.06, 1, .94], e: 0 }, matin: { m: [.87, 1.183, 1.685], t: [1, 1, 1], e: .25 }, midi: { m: [.838, 1.106, 1.384], t: [1, 1, 1], e: 1, n: .8 }, aprem: { m: [.799, .916, .966], t: [.97, 1, 1.1], e: 1, n: .8 }, dore: { m: [1.225, 1.206, 1.18], t: [1.03, 1, .95], e: .3 }, couchant: { m: [1.44, 1.322, 1.698], t: [1.08, 1, .9], e: 0 }, brune: { m: [1.097, 1.294, 1.712], t: [.95, 1, 1.05], e: 0 }, pluie: { m: [1.152, 1.137, 1.134], t: [.95, 1, 1.05], e: 0 } };
const HEURES = [[0, 'nuit'], [8.25, 'nuit'], [8.72, 'aube'], [9.3, 'lever'], [10.3, 'matin'], [12, 'midi'], [14.1, 'aprem'], [15.9, 'dore'], [17.05, 'couchant'], [17.85, 'brune'], [18.6, 'nuit'], [24, 'nuit']];
/* force moyenne du ciel selon l'heure */
const FORCE = [[0, .009], [8.2, .010], [8.6, .03], [8.85, .075], [9.2, .19], [9.6, .4], [10.5, .6], [12, .7], [14, .68], [15.5, .62], [16.5, .55], [17.2, .27], [17.6, .1], [17.95, .035], [18.5, .011], [24, .009]];
const forceCiel = h => { let i = 1; while (FORCE[i][0] < h) i++; const [a, x] = FORCE[i - 1], [b, y] = FORCE[i]; return Math.exp(lerp(Math.log(x), Math.log(y), (h - a) / (b - a))); };
const HD = { A: null, B: null, k: 0, sfx: LEGER ? '_p' : '' };
const HDU = { hA: { value: null }, hB: { value: null }, hC: { value: null }, hx: { value: 0 }, hp: { value: 0 }, rz: { value: 0 }, gA: { value: new V3() }, gB: { value: new V3() }, gC: { value: new V3() }, ha: { value: new V3() }, na: { value: new V3() }, sunH: { value: new THREE.Color() } };
Object.assign(SKY, HDU); /* le ciel vu lit directement les photos */
const PHOTOG = `uniform sampler2D hA,hB,hC;uniform float hx,hp,rz;uniform vec3 gA,gB,gC,ha,na,sunH;
vec4 ph1(sampler2D t,vec2 q,vec3 g,float n){vec3 s=texture2D(t,q).rgb;s*=s;vec3 c=3.*s/(1.-min(s,vec3(.985)));return vec4(c*g,1.-n*smoothstep(.72,.95,c.r/max(c.b,.001)));}
vec4 photo(vec3 v){float y=clamp(v.y,0.,1.);vec2 q=vec2(fract((atan(v.x,v.z)-rz)/6.2831853+.5),sqrt(asin(y)/1.5707963));vec4 c=vec4(0.);
if(hx<.999)c+=ph1(hA,q,gA,na.x)*(1.-hx);if(hx>.001)c+=ph1(hB,q,gB,na.y)*hx;if(hp>.001)c=mix(c,vec4(ph1(hC,q,gC,0.).rgb,.06),hp);
/* halo autour du soleil du jeu, là où celui de la photo a été retiré */
float m=max(dot(v,sun),0.),e=mix(ha.x,ha.y,hx)*(1.-hp);c.rgb+=sunH*e*(.0017/pow(1.5625-1.5*m,1.5)+.035/(1.+pow(max(1.-m,0.)*900.,.8)))*(.35+.65*c.a);return c;}`;
function photoCiel(n) { const p = PH[n]; if (p.at) return p.at; const im = new Image(); im.src = 'textures/hdri_' + n + HD.sfx + '.webp';
  return p.at = im.decode().then(() => createImageBitmap(im, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(LEGER > 2 ? { resizeWidth: 2048, resizeHeight: 512 } : {}) })).then(b => { b.ciel = 1; const t = new THREE.Texture(b); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; t.onUpdate = () => { t.onUpdate = null; b.close(); }; renderer.initTexture(t); p.tex = t; }).catch(() => { p.at = null; }); }
function rendPhoto(n) { const p = PH[n]; if (p.tex) { p.tex.dispose(); p.tex = null; p.at = null; } }
function heureCiel(h) { let i = 1; while (HEURES[i][0] < h) i++; const [a, A] = HEURES[i - 1], [b, B] = HEURES[i], f = clamp(((h - a) / (b - a) - .22) / .56, 0, 1); return A === B ? [A, A, 0] : [A, B, f * f * (3 - 2 * f), HEURES[i + 1]?.[1]]; }
function majPhotos(h, w, T) {
  let [A, B, k] = heureCiel(h); const U = HDU; if (k <= 0) B = A; if (k >= 1) { A = B; k = 0; } if (A === B) k = 0;
  const va = heureCiel((h + .5) % 24)[1]; photoCiel(A); photoCiel(B); if (LEGER) photoCiel(va); if (pluie > 0 || pluieVoulue) photoCiel('pluie');
  if (PH[A].tex && PH[B].tex) { HD.A = A; HD.B = B; HD.k = k; } if (!HD.A) return; A = HD.A; B = HD.B;
  if (LEGER) for (const n in PH) if (PH[n].tex && n !== A && n !== B && n !== va && !(n === 'pluie' && (pluie > 0 || pluieVoulue))) rendPhoto(n);
  const F = forceCiel(h), g = (n, u, f) => { const p = PH[n], l = p.l ??= p.m[0] * p.t[0] * .213 + p.m[1] * p.t[1] * .715 + p.m[2] * p.t[2] * .072; u.set(...p.t).multiplyScalar(f / l); };
  U.hA.value = PH[A].tex; U.hB.value = PH[B].tex; U.hC.value = PH.pluie.tex || PH[A].tex; U.hx.value = HD.k; U.rz.value = w; g(A, U.gA.value, F); g(B, U.gB.value, F); g('pluie', U.gC.value, F * .82); U.hp.value = PH.pluie.tex ? pluie * pluie * (3 - 2 * pluie) : 0;
  U.ha.value.set(PH[A].e, PH[B].e, 0); U.na.value.set(PH[A].n || 0, PH[B].n || 0, 0); U.sunH.value.setRGB(...T).multiplyScalar(22);
}
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: SKY,
  vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: `varying vec3 d;${NOISE}uniform float night,sol;uniform vec3 hor,sunC,sun;${PHOTOG}
  void main(){vec3 v=normalize(d),c=photo(v).rgb;float s=max(dot(v,sun),0.);
  float bas=smoothstep(.22,.0,sun.y),R=mix(.0075,.0145,bas),q=length(v-sun)/R;float dq=smoothstep(1.,.86,q);float bord=sqrt(max(1.-q*q,0.))*.55+.45;float tr=photo(sun).a;
  float hz=smoothstep(-.012,.004,v.y);c+=sunC*(dq*bord*mix(260.,34.,bas)*tr*hz+(pow(s,2400.)*2.2+pow(s,300.)*.28+pow(s,40.)*.03)*(.25+.75*tr));
  if(v.y>.02&&night>.01){vec2 g=v.xz/(v.y+.3)*170.;float h=h2(floor(g)),r=length(fract(g)-.5);c+=step(.9962,h)*smoothstep(.32,.05,r)*night*(1.-hp)*(.3+.5*fract(h*917.))*smoothstep(.02,.25,v.y)*smoothstep(.05,.012,dot(c,vec3(.33)));}
  if(sol>.5)c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.01,1.,.985),.55)*1.22;
  if(sol>.5&&v.y<.1)c=mix(c,mix(hor*.5,vec3(.17,.16,.145)*(sunC.r*.6+dot(hor,vec3(.33))*1.),smoothstep(0.,-.25,v.y)),smoothstep(.1,-.16,v.y));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
});
/* une petite copie du ciel sert aux reflets, à la brume et à l'eau */
const PANO = { a: null, n: 0, W: 2048, H: 640, pret: false };
const panoM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...HDU, sun: SKY.sun }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `precision highp float;varying vec2 u;uniform vec3 sun;${PHOTOG}
  void main(){float el=u.y*u.y*1.5707963,az=(u.x-.5)*6.2831853;vec4 c=photo(vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el)));gl_FragColor=vec4(min(c.rgb,vec3(60.)),c.a);}` });
const _pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), _ptri = new THREE.Mesh(new THREE.BufferGeometry(), panoM), _psc = new THREE.Scene(); _ptri.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); _ptri.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); _ptri.frustumCulled = false; _psc.add(_ptri);
function passe(m, rt) { const R = renderer, a = R.autoClear, s = R.shadowMap.autoUpdate; R.autoClear = false; R.shadowMap.autoUpdate = false; _ptri.material = m; R.setRenderTarget(rt); R.render(_psc, _pcam); R.autoClear = a; R.shadowMap.autoUpdate = s; }
function creePano() { if (window.QCIEL) { PANO.W = QCIEL * 3.2 | 0; PANO.H = QCIEL; } else if (mobile) { PANO.W = 1024; PANO.H = 320; } PANO.a = new THREE.WebGLRenderTarget(PANO.W, PANO.H, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); PANO.a.texture.wrapS = THREE.RepeatWrapping; SKY.tA.value = SKY.tB.value = PANO.a.texture; }
/* le ciel avance lentement : une copie toutes les quatre images suffit */
function peintCiel() { if (PANO.n++ % (mobile ? 6 : 4) || !HD.A) return; passe(panoM, PANO.a); renderer.setRenderTarget(null); }
function cielEntier() { if (!PANO.a) creePano(); ciel(0); PANO.n = 0; peintCiel(); PANO.pret = true; }

/* ---- Deuxième carte d'ombres, large, pour que la ville garde ses ombres au loin ---- */
/* un reflet infini noircirait toute une pièce : on borne la lumière de chaque point */
THREE.ShaderChunk.opaque_fragment = 'outgoingLight = ( any( isnan( outgoingLight ) ) || any( isinf( outgoingLight ) ) ) ? diffuseColor.rgb : clamp( outgoingLight, vec3( 0. ), vec3( 400. ) );\n' + THREE.ShaderChunk.opaque_fragment;
{ const a = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;', c = THREE.ShaderChunk.lights_fragment_begin;
  if (c.includes(a)) THREE.ShaderChunk.lights_fragment_begin = '#ifdef USE_ALPHATEST\n#define OMBD 1.\n#else\n#define OMBD 0.\n#endif\n' + c.replace(a, `#if ( UNROLLED_LOOP_INDEX == 0 ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )
		if ( receiveShadow ) { vec4 c0 = vDirectionalShadowCoord[ 0 ]; vec2 q0 = abs( c0.xy / c0.w - .5 ); float k0 = smoothstep( .42, .495, max( q0.x, q0.y ) ), o0 = 1.; if ( k0 < 1. ) o0 = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, c0 ); if ( k0 > 0. ) o0 = mix( o0, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ), k0 ); directLight.color *= o0 * smoothstep( .02, .2, dot( nonPerturbedNormal, directLight.direction ) + OMBD ); }
		#elif UNROLLED_LOOP_INDEX == 0
		${a}
		if ( receiveShadow ) directLight.color *= smoothstep( .02, .2, dot( nonPerturbedNormal, directLight.direction ) + OMBD );
		#endif`); }
let sun2 = null, s2t = 0, s2x = 1e9, s2z = 1e9;
function creeOmbresLoin() { if (mobile) return; sun2 = new THREE.DirectionalLight(0xffffff, 0); sun2.castShadow = true; sun2.shadow.mapSize.set(4096, 4096); Object.assign(sun2.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 1, far: 1600 }); sun2.shadow.bias = -.0009; sun2.shadow.normalBias = .9; sun2.shadow.autoUpdate = false; sun2.shadow.needsUpdate = true; scene.add(sun2, sun2.target); }
function majOmbresLoin(f, dt) { if (!sun2) return; s2t -= dt; if (s2t > 0 && Math.hypot(f.x - s2x, f.z - s2z) < 70) return; s2t = 2.5; s2x = f.x; s2z = f.z; sun2.target.position.set(f.x, f.y, f.z); sun2.position.copy(sun2.target.position).addScaledVector(sunDir, 800); sun2.shadow.needsUpdate = true; }

/* ---- Image finale ---- */
const POST = { ok: null, w: 0, h: 0 }, _u = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
const VSP = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', pm = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: _u(uniforms), vertexShader: VSP, fragmentShader: 'precision highp float;varying vec2 u;' + fragmentShader });
const PROF = `uniform highp sampler2D tD;uniform vec4 pr;float zV(vec2 q){float d=texture2D(tD,q).r;return pr.w/(1.-d*2.-pr.z);}vec3 pV(vec2 q){vec2 S=vec2(textureSize(tD,0));q=(clamp(floor(q*S+.01),vec2(0.),S-1.)+.5)/S;float z=zV(q);return vec3((q*2.-1.)*pr.xy*z,-z);}`;
const aoM = pm({ t: null, gi: 1, tD: null, pr: new THREE.Vector4(), px: new THREE.Vector2(), ray: 1.1 }, `${PROF}uniform sampler2D t;uniform vec2 px;uniform float ray,gi;
  float bru(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec3 P=pV(u);float z=-P.z;if(z>140.){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 a=pV(u+vec2(px.x,0.))-P,b=P-pV(u-vec2(px.x,0.)),c=pV(u+vec2(0.,px.y))-P,d=P-pV(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 N=cross(dx,dy);N=dot(N,N)>1e-20?normalize(N):vec3(0.,0.,1.);
  float an=bru(gl_FragCoord.xy)*6.2831853,s1=0.,s2=0.;float R=ray*(1.+z*.02),rs=min(R/(z*pr.x)*.5,.22),as=pr.y/pr.x;as=pr.x/pr.y;
  for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,r=k*k*rs+px.x*1.5;an+=2.39996;vec2 q=u+vec2(cos(an),sin(an)*as)*r;vec3 v=pV(q)-P;float l=dot(v,v),n=dot(v,N);float f=max(0.,1.-l/(R*R));s1+=f*max(0.,n-.012*z*.12-.015)/(sqrt(l)+.02);}
  float o=clamp(1.-s1/14.*2.5,0.,1.);
  /* contact : les derniers centimètres, sous les semelles, les pneus, les pots */
  float R3=.28*(1.+z*.03),r3=min(R3/(z*pr.x)*.5,.1),s3=0.;if(r3>px.x*1.5)for(int i=0;i<8;i++){float k=(float(i)+.5)/8.,r=k*r3+px.x;an+=2.39996;vec2 q=u+vec2(cos(an),sin(an)*as)*r;vec3 v=pV(q)-P;float l=dot(v,v);s3+=max(0.,1.-l/(R3*R3))*max(0.,dot(v,N)-.004-.002*z)/(sqrt(l)+.01);}o*=clamp(1.-s3/8.*1.7,.3,1.);
  /* illumination globale : la lumière renvoyée par les surfaces voisines (un mur orange chauffe le trottoir, l'herbe verdit le pied du mur) */
  vec3 G=vec3(0.);if(gi>.5){float R2=R*3.6,r2=min(R2/(z*pr.x)*.5,.3);for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,r=k*sqrt(k)*r2+px.x*2.;an+=2.39996;vec2 q=u+vec2(cos(an),sin(an)*as)*r;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;vec3 v=pV(q)-P;float l=dot(v,v),f=max(0.,1.-l/(R2*R2)),c=max(0.,dot(v,N)/(sqrt(l)+.05)-.06);G+=min(texture2D(t,q).rgb,vec3(3.))*f*c;s2+=f*c;}G/=10.;o*=1.-clamp(s2/10.*.95,0.,.5);}
  if(any(isnan(G))||any(isinf(G)))G=vec3(0.);if(isnan(o))o=1.;gl_FragColor=vec4(G*(1.-smoothstep(80.,140.,z)),mix(o,1.,smoothstep(80.,140.,z)));}`);
const flM = pm({ t: null, tD: null, pr: new THREE.Vector4(), px: new THREE.Vector2() }, `${PROF}uniform sampler2D t;uniform vec2 px;void main(){float z=zV(u),w=0.;vec4 s=vec4(0.);for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=u+(vec2(float(i),float(j))+.5)*px;float k=max(.001,1.-abs(zV(q)-z)/(.05*z+.05));s+=texture2D(t,q)*k;w+=k;}gl_FragColor=s/w;}`);
const bdM = pm({ t: null, px: new THREE.Vector2(), p0: 0 }, `uniform sampler2D t;uniform vec2 px;uniform float p0;vec3 T(float x,float y){vec3 c=min(texture2D(t,u+vec2(x,y)*px).rgb,vec3(30.));return p0>.5?c/(1.+max(c.r,max(c.g,c.b))*.35):c;}void main(){vec3 c=T(0.,0.)*.125+(T(-2.,2.)+T(2.,2.)+T(-2.,-2.)+T(2.,-2.))*.03125+(T(0.,2.)+T(-2.,0.)+T(2.,0.)+T(0.,-2.))*.0625+(T(-1.,1.)+T(1.,1.)+T(-1.,-1.)+T(1.,-1.))*.125;gl_FragColor=vec4(c,1.);}`);
const buM = pm({ t: null, px: new THREE.Vector2() }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,u+vec2(float(i),float(j))*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.,1.);}'); buM.blending = THREE.AdditiveBlending; buM.transparent = true;
/* rayons dans l'air : on suit le regard et on compte les morceaux d'air éclairés, d'après la carte des ombres */
const volM = pm({ tD: null, pr: new THREE.Vector4(), iv: new THREE.Matrix4(), s1: null, s2: null, m1: new THREE.Matrix4(), m2: new THREE.Matrix4(), dsun: new V3(), deux: 0 }, `${PROF}
#include <packing>
  uniform sampler2D s1,s2;uniform mat4 iv,m1,m2;uniform vec3 dsun;uniform float deux;
  float ec(vec3 W){vec3 q=(m1*vec4(W,1.)).xyz;if(all(greaterThan(q.xy,vec2(.01)))&&all(lessThan(q.xy,vec2(.99))))return step(q.z-.002,unpackRGBAToDepth(texture2D(s1,q.xy)));if(deux<.5)return 1.;q=(m2*vec4(W,1.)).xyz;if(all(greaterThan(q.xy,vec2(.01)))&&all(lessThan(q.xy,vec2(.99))))return step(q.z-.002,unpackRGBAToDepth(texture2D(s2,q.xy)));return 1.;}
  void main(){vec3 P=pV(u);float L=min(length(P),150.);vec3 v=mat3(iv)*normalize(P),o=iv[3].xyz;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),a=0.,t0=0.;for(int i=0;i<22;i++){float x=(float(i)+1.)/22.,t1=L*x*x,t=mix(t0,t1,j);vec3 W=o+v*t;a+=ec(W)*(t1-t0)*exp(-max(W.y-o.y+4.,0.)*.012);t0=t1;}
  float m=dot(v,dsun),g=.62,ph=(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);gl_FragColor=vec4(a/150.*ph*.12,0.,0.,1.);}`);
/* l'œil face au soleil : combien on en voit, et la tache qui reste quand on détourne le regard */
const solM = pm({ tD: null, tP: null, s: new THREE.Vector2(), asp: 1, vu: 0, dt: .016, seuil: 1 }, `uniform highp sampler2D tD;uniform sampler2D tP;uniform vec2 s;uniform float asp,vu,dt,seuil;void main(){vec4 p=texture2D(tP,vec2(.5));float a=0.;for(int i=0;i<24;i++){float r=sqrt((float(i)+.5)/24.)*.016,t=float(i)*2.39996;vec2 q=s+vec2(cos(t)/asp,sin(t))*r;a+=step(.999995,texture2D(tD,clamp(q,.002,.998)).r);}a/=24.;
  vec2 h=max(abs(s-.5)-.5,0.)*vec2(asp,1.);a*=vu*exp(-dot(h,h)*26.);float V=mix(p.r,a,1.-exp(-dt*14.));float c=smoothstep(.62,.1,length((s-.5)*vec2(asp,1.)))*V*seuil;float G=clamp(p.g+dt*(c*.9-(1.-c)*.16),0.,1.);vec2 o=c>.25?mix(p.ba,s,1.-exp(-dt*3.)):p.ba;gl_FragColor=vec4(V,G,o);}`);
const rayM = pm({ tD: null, s: new THREE.Vector2(), asp: 1 }, `uniform highp sampler2D tD;uniform vec2 s;uniform float asp;void main(){vec2 d=(s-u)/44.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),a=0.,w=1.;vec2 q=u+d*j;for(int i=0;i<44;i++){vec2 e=(q-s)*vec2(asp,1.);a+=step(.999995,texture2D(tD,clamp(q,0.,1.)).r)*w*exp(-dot(e,e)*5.);q+=d;w*=.978;}gl_FragColor=vec4(a/44.,0.,0.,1.);}`);
const finM = pm({ t: null, tA: null, tB: null, tR: null, tD: null, pr: new THREE.Vector4(), px: new THREE.Vector2(), iv: new THREE.Matrix4(), cy: 0, expo: 1, dehors: 1, fog: 0, soir: 0, sunC: new THREE.Color(), rayK: 0, tps: 0, pA: null, pB: null, pmx: 0, bloom: .05, tS: null, tV: null, sS: new THREE.Vector2(), asp: 1, volK: 0, force: 0, doux: 1, dore: 0, mauve: 0, tRive: null, dsun: new V3(0, 1, 0), houle: 1, goutte: 0, time: 0, eauK: 1 }, `${PROF}${NOISE}${ONDEG}uniform sampler2D tS,tV;uniform vec2 sS;uniform float dore,mauve;uniform vec3 dsun;uniform float asp,volK,force,doux,time,eauK;uniform sampler2D t,tA,tB,tR,pA,pB;uniform vec2 px;uniform mat4 iv;uniform float cy,expo,dehors,fog,soir,rayK,tps,pmx,bloom;uniform vec3 sunC;
  vec3 pan(vec3 v){vec2 q=vec2(atan(v.x,v.z)/6.2831853+.5,sqrt(asin(clamp(v.y,0.,1.))/1.5707963));return mix(texture2D(pA,q).rgb,texture2D(pB,q).rgb,pmx);}
  vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081;c=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
  float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  /* rayon réfléchi suivi dans l'image, F = part réfléchie selon l'angle (Fresnel) */
  vec4 suit(vec3 P,vec3 Q,float F,float st,float fr,float mn){float x=st*(.4+.6*fr);for(int i=0;i<30;i++){vec3 q=P+Q*x;if(q.z>-.2)break;vec2 k=q.xy/(-q.z)/pr.xy*.5+.5;if(k.x<0.||k.x>1.||k.y<0.||k.y>1.)break;float z=zV(k),e=-q.z-z;if(e>0.&&e<st*1.6+.3){/* on resserre autour du point touché */float hi=x,lo=x-st;for(int j=0;j<5;j++){float mi=(lo+hi)*.5;vec3 m=P+Q*mi;vec2 w=m.xy/(-m.z)/pr.xy*.5+.5;if(-m.z>zV(w)){hi=mi;k=w;}else lo=mi;}float d0=texture2D(tD,k).r;vec4 h=texture2D(t,k);if(d0<.999995&&h.a>mn){vec2 b=smoothstep(vec2(0.),vec2(.08),k)*smoothstep(vec2(0.),vec2(.08),1.-k);return vec4(min(h.rgb,vec3(12.)),clamp(F,0.,.92)*b.x*b.y);}}st*=1.17;x+=st;}return vec4(0.);}
  /* vitres des façades : presque transparentes de face, miroir de la rue en biais */
  vec4 vitre(vec3 P,float fr){vec3 a=pV(u+vec2(px.x,0.))-P,b=P-pV(u-vec2(px.x,0.)),c=pV(u+vec2(0.,px.y))-P,d=P-pV(u-vec2(0.,px.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d)),v=normalize(P);if(abs((mat3(iv)*N).y)>.25)return vec4(0.);float co=max(dot(-v,N),0.);return suit(P+N*.05,reflect(v,N),.05+.95*pow(1.-co,5.)+.1*(1.-co),.5+length(P)*.02,fr,.1);}
  /* reflets de la ville dans l'eau */
  vec4 reflet(vec3 P,vec3 W,float L,float fr,float fla){float rv=rive(W.xz),a=mix(.28,1.,smoothstep(4.,58.,rv))*houle;vec4 o=onde(W.xz,time,L,a);vec2 g=o.yz+rides(W.xz,time)*.1/(1.+L*.03)*(.5+a*.6);if(fla>.001)g=(vec2(ns(W.xz*5.+time),ns(W.xz*5.+31.-time))-.5)*.035+(vec2(ns(W.xz*23.),ns(W.xz*23.+57.))-.5)*.16*(1.-fla)/(1.+L*.06);vec3 N=normalize(vec3(-g.x,1.,-g.y)),v=normalize(mat3(iv)*P),R=reflect(v,N);R.y=sqrt(R.y*R.y+.0016);R=normalize(R);vec3 Q=transpose(mat3(iv))*R;float F=.02+.98*pow(1.-max(dot(-v,N),.02),5.);if(fla>.001)F=min(1.,F*1.25+.02);return suit(P,Q,F,.35+L*.012,fr,.5);}
  void main(){vec4 c4=texture2D(t,u);vec3 c=c4.rgb;vec3 n=texture2D(t,u+vec2(0.,px.y)).rgb,s=texture2D(t,u-vec2(0.,px.y)).rgb,e=texture2D(t,u+vec2(px.x,0.)).rgb,o=texture2D(t,u-vec2(px.x,0.)).rgb;
  {vec3 m=(n+s+e+o)*.25;float lm=lu(m),lc=lu(c);c*=clamp(1.+(lc-lm)/(max(lc,lm)+.02)*.38,.8,1.25);}
  float d=texture2D(tD,u).r;bool ci=d>.999995;
  vec4 S=texture2D(tS,vec2(.5));vec2 as=vec2(asp,1.);
  if(!ci){vec3 P=pV(u);if(eauK>.5&&c4.a<.5&&dehors>.5){vec3 W=mat3(iv)*P;vec4 h=reflet(P,W+iv[3].xyz,length(W),fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),c4.a>.1?max(smoothstep(.49,.2,c4.a),.01):0.);c=mix(c,h.rgb,h.a*(c4.a>.1?smoothstep(.5,.3,c4.a):1.-c4.a));}else if(eauK>.5&&dehors>.5&&abs(c4.a-.75)<.02){vec4 h=vitre(P,fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))));c=mix(c,h.rgb,h.a);}vec4 ag=texture2D(tA,u);float a=c4.a<.1?1.:pow(ag.a,1.45);vec3 al=c/(lu(c)+.06)*.34;a=mix(a,1.,clamp(lu(c)*.2,0.,.4));/* les recoins gardent la couleur de leur matière */vec3 ac=max(vec3(a),a*((a*(2.04*al-.33)-4.8*al+.64)*a+2.76*al+.69));c*=mix(vec3(a),ac,.7);if(c4.a>.1)c+=ag.rgb*mix(vec3(.3),al,.7)*2.1;
    if(dehors>.5){vec3 W=mat3(iv)*P;float L=length(W);vec3 v=W/L;float hy=max(cy,0.),k=1./55.,D=abs(v.y)<.0001?1.:(1.-exp(-v.y*L*k))/(v.y*L*k);float f=1.-exp(-L*fog*exp(-hy*k*.6)*D);vec3 fc=pan(normalize(vec3(v.x,max(v.y,.035),v.z)))*.55+pan(normalize(vec3(v.x,.12,v.z)))*.4;fc/=1.+lu(fc)*.45;{float vs=max(dot(v,dsun),0.);fc*=mix(vec3(1.),mix(vec3(.82,.9,1.06),vec3(1.9,1.2,.62),pow(vs,3.)),dore);}fc*=mix(vec3(1.),vec3(1.02,.95,1.14),mauve);c=mix(c,fc,clamp(f,0.,.97));}}
  else if(dehors>.5&&dore>0.){vec3 v=normalize(mat3(iv)*pV(u));float vs=max(dot(v,dsun),0.);c*=mix(vec3(1.),mix(mix(vec3(.95,.86,.84),vec3(1.12,.74,.36),pow(vs,2.)),mix(vec3(.72,.84,1.02),vec3(1.,.84,.62),vs*vs),smoothstep(.0,.55,v.y)),dore);}
  c=mix(c,texture2D(tB,u).rgb,bloom);c+=sunC*texture2D(tR,u).r*rayK;if(volK>0.){vec2 p2=px*2.;float V=0.,w=0.,z=zV(u);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 q=u+vec2(float(i),float(j))*p2*1.4;float k=1./(.02+abs(zV(q)-z)/z);V+=texture2D(tV,q).r*k;w+=k;}c+=sunC*V/w*volK;}
  /* éblouissement : voile, éclat, traits, reflets d'objectif, puis tache qui reste dans l'œil */
  float V=S.r*force;if(V>.002){vec2 q=(u-sS)*as;float r=length(q),ce=smoothstep(.8,.0,length((sS-.5)*as));float an=atan(q.y,q.x),st=0.;st+=pow(.5+.5*sin(an*6.+.6),26.)+.6*pow(.5+.5*sin(an*13.+2.1),18.)+.5*pow(ns(vec2(an*17.,3.)),4.)+.5*pow(ns(vec2(an*41.,9.)),4.);
    vec3 sc=sunC/max(max(sunC.r,max(sunC.g,sunC.b)),.01),bl=mix(sc,vec3(1.),.35*force);float vo=exp(-r*r*900.)*60.+exp(-r*19.)*9.+exp(-r*6.5)*2.1+exp(-r*2.2)*.42+ce*ce*(.12+1.1*exp(-r*1.6));c*=1.-.45*V*ce*doux;c+=bl*vo*V*1.25*mix(.45,1.,doux);c+=bl*st*(exp(-r*7.)*1.5+exp(-r*2.8)*.16)*V;
    vec2 ax=(.5-sS)*as,m=(u-.5)*as;for(int i=0;i<5;i++){float k=i==0?.35:i==1?.62:i==2?1.05:i==3?1.5:-.4,R=i==0?.035:i==1?.018:i==2?.075:i==3?.13:.05;float d=length(m-ax*k)/R;vec3 tc=i==0?vec3(.4,.9,.5):i==1?vec3(1.,.6,.3):i==2?vec3(.35,.5,1.):i==3?vec3(.6,.35,.9):vec3(.9,.8,.4);c+=sc*tc*V*.022*(smoothstep(1.,.93,d)*(.4+.6*d*d));}}
  if(S.g>.01){vec2 q=(u-S.ba)*as;float r=dot(q,q);c*=1.-min(S.g*1.3,.8)*exp(-r*170.)*(1.-.75*V)*vec3(.55,.95,.6);c+=S.g*(1.-V)*exp(-r*170.)*vec3(.03,.0,.045);}
  /* heure dorée : tout se réchauffe ; sous la pluie et à la brune : mauve et contrasté */
  c*=expo/.6;{float l1=lu(c);c*=mix(vec3(1.),mix(vec3(.9,.95,1.1),vec3(1.14,1.02,.8),smoothstep(.02,.42,l1)),dore);}{float l0=lu(c);c*=mix(vec3(1.),mix(vec3(.96,.92,1.2),vec3(1.1,1.,.94),smoothstep(.05,.9,l0)),mauve*.8);}
  c=aces(c);float l=lu(c);{float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),sa=(mx-mn)/max(mx,.001);c=max(mix(vec3(l),c,mix(1.2+.3*(1.-sa)*(1.-sa),1.06,soir)),0.);}c=mix(c,c*c*(3.-2.*c),.55);c=mix(c,sqrt(c)*.62,.13*(1.-smoothstep(0.,.35,l))*(1.-soir));c=mix(c,c*vec3(1.01,1.,.985)+vec3(0.,.002,.008)*(1.-l),1.);
  vec2 q=u-.5;c*=1.-dot(q,q)*.42;c=mix(12.92*c,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),c));
  float g=fract(sin(dot(gl_FragCoord.xy+fract(tps)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*mix(.016,.03,mauve);gl_FragColor=vec4(c,1.);}`);
function creePost() {
  const gl = renderer.getContext(); POST.ok = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) && renderer.capabilities.isWebGL2 && !window.SANSPOST; if (!POST.ok) return;
}
function taillePost() {
  const v = renderer.getDrawingBufferSize(new THREE.Vector2()), w = v.x, h = v.y; if (POST.w === w && POST.h === h) return; POST.w = w; POST.h = h; for (const k in POST) if (POST[k]?.isWebGLRenderTarget) { POST[k].depthTexture?.dispose(); POST[k].dispose(); } POST.bl?.forEach(b => b.dispose());
  const D = new THREE.DepthTexture(w, h, THREE.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, THREE.DepthStencilFormat); D.minFilter = D.magFilter = THREE.NearestFilter; const o = { depthBuffer: false, generateMipmaps: false }, H = { ...o, type: THREE.HalfFloatType }; POST.sc = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: LEGER > 2 ? 0 : mobile ? 2 : 4, stencilBuffer: true, depthTexture: D, generateMipmaps: false });
  const a = Math.ceil(w / 2), b = Math.ceil(h / 2); POST.ao = new THREE.WebGLRenderTarget(a, b, H); POST.ao2 = new THREE.WebGLRenderTarget(a, b, H); POST.vo = new THREE.WebGLRenderTarget(a, b, H); POST.s0 ||= new THREE.WebGLRenderTarget(1, 1, { ...H, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); POST.s1 ||= POST.s0.clone(); POST.ry = new THREE.WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), o); POST.bl = []; let x = a, y = b; for (let i = 0; i < 6 && Math.min(x, y) > 6; i++) { POST.bl.push(new THREE.WebGLRenderTarget(x, y, H)); x = Math.ceil(x / 2); y = Math.ceil(y / 2); }
}
const _sv = new V3(), _dv = new V3();
function rendre(sc, dt = .016) {
  if (sc !== scene && M3.on && M3.home) calcVue(dt);
  if (POST.ok === null) creePost(); const dehors = sc === scene; if (dehors && !window.CIELFIXE) peintCiel();
  if (!POST.ok) { renderer.setRenderTarget(null); renderer.render(sc, cam); return; }
  if (dehors) majSonde(dt); taillePost(); const p = cam.projectionMatrix.elements, U = finM.uniforms, pr = U.pr.value; pr.set(1 / p[0], 1 / p[5], p[10], -p[14]); pr.z = p[10]; aoM.uniforms.pr.value = flM.uniforms.pr.value = pr;
  renderer.setRenderTarget(POST.sc); renderer.render(sc, cam); const D = POST.sc.depthTexture, w = POST.w, h = POST.h;
  aoM.uniforms.tD.value = flM.uniforms.tD.value = rayM.uniforms.tD.value = U.tD.value = D; aoM.uniforms.t.value = POST.sc.texture; aoM.uniforms.gi.value = mobile ? 0 : 1; aoM.uniforms.px.value.set(2 / w, 2 / h); passe(aoM, POST.ao); flM.uniforms.t.value = POST.ao.texture; flM.uniforms.px.value.set(2 / w, 2 / h); passe(flM, POST.ao2);
  let s = POST.sc; POST.bl.forEach((b, i) => { bdM.uniforms.t.value = s.texture; bdM.uniforms.px.value.set(1 / s.width, 1 / s.height); bdM.uniforms.p0.value = i ? 0 : 1; passe(bdM, b); s = b; }); for (let i = POST.bl.length - 1; i > 0; i--) { buM.uniforms.t.value = POST.bl[i].texture; buM.uniforms.px.value.set(1 / POST.bl[i].width, 1 / POST.bl[i].height); passe(buM, POST.bl[i - 1]); }
  let k = 0; if (dehors) { _sv.copy(SKY.sun.value).multiplyScalar(1000).add(cam.position).project(cam); const dv = cam.getWorldDirection(new V3()).dot(SKY.sun.value); if (dv > .15 && SKY.sun.value.y > -.02) { k = Math.min(1, (dv - .15) * 2) * (1 - pluie) * lerp(.075, .035, clamp(SKY.sun.value.y / .4, 0, 1)); rayM.uniforms.s.value.set(_sv.x * .5 + .5, _sv.y * .5 + .5); rayM.uniforms.asp.value = w / h; passe(rayM, POST.ry); } }
  /* soleil dans l'œil et rayons dans l'air */
  { const el = SKY.sun.value.y, S = solM.uniforms, fo = dehors ? clamp((el + .015) / .06, 0, 1) * lerp(.13, 1, clamp(el / .34, 0, 1)) * (1 - clamp(pluie * 1.3, 0, 1)) : 0; _sv.copy(SKY.sun.value).multiplyScalar(1000).add(cam.position); const dv = cam.getWorldDirection(_dv).dot(SKY.sun.value); _sv.project(cam); S.s.value.set(dv > .1 ? _sv.x * .5 + .5 : 9, dv > .1 ? _sv.y * .5 + .5 : 9); S.asp.value = w / h; S.vu.value = dv > .1 ? fo > 0 ? 1 : 0 : 0; S.dt.value = Math.min(dt, .05); S.seuil.value = fo * (calm ? .3 : 1); S.tD.value = D; S.tP.value = POST.s0.texture; passe(solM, POST.s1); const x = POST.s0; POST.s0 = POST.s1; POST.s1 = x;
    U.tS.value = POST.s0.texture; U.sS.value.copy(S.s.value); U.asp.value = w / h; U.force.value = fo; U.doux.value = calm ? .35 : 1; U.volK.value = 0; U.eauK.value = dehors && !mobile && cam.position.y < 90 ? 1 : 0; U.tRive.value = RIVE.tRive.value; U.houle.value = RIVE.houle.value; U.time.value = SKY.time.value;
    if (dehors && !mobile && sun.shadow.map && el > -.01 && pluie < .8) { const Q = volM.uniforms; Q.tD.value = D; Q.pr.value = pr; Q.iv.value.copy(cam.matrixWorld); Q.s1.value = sun.shadow.map.texture; Q.m1.value.copy(sun.shadow.matrix); Q.deux.value = sun2?.shadow.map ? 1 : 0; if (sun2?.shadow.map) { Q.s2.value = sun2.shadow.map.texture; Q.m2.value.copy(sun2.shadow.matrix); } Q.dsun.value.copy(sunDir); passe(volM, POST.vo); U.tV.value = POST.vo.texture; U.volK.value = lerp(.17, .05, clamp(el / .55, 0, 1)) * (1 - pluie); } }
  U.t.value = POST.sc.texture; U.tA.value = POST.ao2.texture; U.tB.value = POST.bl[0].texture; U.tR.value = POST.ry.texture; U.px.value.set(1 / w, 1 / h); U.iv.value.copy(cam.matrixWorld); U.cy.value = cam.position.y; U.dsun.value.copy(SKY.sun.value); U.dehors.value = dehors ? 1 : 0; U.rayK.value = k; U.sunC.value.copy(sun.color).multiplyScalar(sun.intensity); U.tps.value = SKY.time.value; U.pA.value = SKY.tA.value; U.pB.value = SKY.tB.value; U.pmx.value = SKY.mx.value; U.bloom.value = (dehors ? .045 + .07 * st.nuit : .07) / POST.bl.length * 2.2; { const el = SKY.sun.value.y, d = dehors ? clamp((el + .01) / .05, 0, 1) * clamp((.42 - el) / .3, 0, 1) * (1 - pluie) : 0, m = dehors ? Math.max(pluie, clamp((.05 - el) / .07, 0, 1) * clamp((el + .2) / .1, 0, 1) * .8) : 0; U.dore.value = d; U.mauve.value = m; U.bloom.value *= 1 + 1.5 * d + .9 * m; } U.expo.value = dehors ? RENDU.expo * (1 + .16 * U.dore.value + .3 * U.mauve.value * (1 - pluie)) : 1; U.fog.value = RENDU.fog; U.soir.value = st.nuit; passe(finM, null);
}
finM.uniforms.rond = RIVE.rond;
/* ---- Éclairage indirect : une sonde suit Celeste et regarde la vraie ville dans six directions, une à la fois.
   La lumière que renvoient les murs, le sol et les arbres remplace celle du ciel qu'ils cachent (harmoniques sphériques, 9 coefficients) ---- */
const SONDE = { p: null, N: 16, f: 0, t: 0, att: null, F: [], E: [], but: Array.from({ length: 9 }, () => new V3()), cam: new THREE.PerspectiveCamera(90, 1, .3, 260), x: 1e9, z: 1e9, vite: 0, force: .85 };
const SDIR = [[1, 0, 0, 0, 1, 0], [-1, 0, 0, 0, 1, 0], [0, 0, 1, 0, 1, 0], [0, 0, -1, 0, 1, 0], [0, 1, 0, 0, 0, 1], [0, -1, 0, 0, 0, 1]], _sq = new V3();
function creeSonde() { const o = { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; SONDE.rt = new THREE.WebGLRenderTarget(SONDE.N, SONDE.N, o); SONDE.rc = new THREE.WebGLRenderTarget(SONDE.N, SONDE.N, { ...o, depthBuffer: false }); SONDE.p = new THREE.LightProbe(); SONDE.p.intensity = 1; scene.add(SONDE.p); SONDE.cc = new THREE.Color(); }
/* photographie une face : la ville sans le ciel, puis le ciel seul */
function faceSonde(i) {
  const S = SONDE, R = renderer, C = S.cam, d = SDIR[i], a = R.autoClear, s = R.shadowMap.autoUpdate, n = R.shadowMap.needsUpdate, ca = R.getClearAlpha(), v = P.mesh.visible, k = MIR.u.kMir.value, tm = MIR.u.tMir.value, sv = S.ciel ||= scene.children.filter(o => o.material === skyMat), fo = scene.fog; R.getClearColor(S.cc);
  C.up.set(d[3], d[4], d[5]); C.position.set(P.x, P.y + 2.6, P.z); C.lookAt(P.x + d[0], P.y + 2.6 + d[1], P.z + d[2]); C.updateMatrixWorld();
  P.mesh.visible = false; for (const o of sv) o.visible = false; MIR.u.kMir.value = 0; MIR.u.tMir.value = MIR.noir; R.autoClear = true; R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = false; R.setClearColor(0, 0);
  R.setRenderTarget(S.rt); R.render(scene, C); SKY.sol.value = 1; C.position.set(0, 0, 0); C.updateMatrixWorld(); R.setRenderTarget(S.rc); R.render(cielSeul, C); SKY.sol.value = 0;
  P.mesh.visible = v; for (const o of sv) o.visible = true; MIR.u.kMir.value = k; MIR.u.tMir.value = tm; R.autoClear = a; R.shadowMap.autoUpdate = s; R.shadowMap.needsUpdate = n; R.setClearColor(S.cc, ca);
}
function rangeSonde(i, A, B) {
  const S = SONDE, N = S.N, o = new Float32Array(27), q = new Float32Array(3), e = S.cam.matrixWorld.elements; let W = 0;
  const d = SDIR[i], z = [d[0], d[1], d[2]], X = [d[4] * -z[2] + d[5] * z[1], d[3] * z[2] - d[5] * z[0], -d[3] * z[1] + d[4] * z[0]], U = [d[3], d[4], d[5]];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = (x + .5) / N * 2 - 1, b = (y + .5) / N * 2 - 1, l = 1 + a * a + b * b, w = 4 / (l * Math.sqrt(l)) / (N * N), r = 1 / Math.sqrt(l), g = (y * N + x) * 4, vx = (z[0] + X[0] * a + U[0] * b) * r, vy = (z[1] + X[1] * a + U[1] * b) * r, vz = (z[2] + X[2] * a + U[2] * b) * r, c = A[g + 3] > .005 ? 1 : 0, Y = [.282095, .488603 * vy, .488603 * vz, .488603 * vx, 1.092548 * vx * vy, 1.092548 * vy * vz, .315392 * (3 * vz * vz - 1), 1.092548 * vx * vz, .546274 * (vx * vx - vy * vy)];
    for (let j = 0; j < 3; j++) { const ci = Math.min(B[g + j], 6) || 0; q[j] += ci * w * .282095; if (!c) continue; const L = (Math.min(A[g + j], 6) || 0) - ci; for (let m = 0; m < 9; m++) o[m * 3 + j] += L * Y[m] * w; } }
  S.F[i] = o; S.E[i] = q; let n = 0; for (let f = 0; f < 6; f++) n += S.F[f] ? 1 : 0; if (n < 6) return;
  /* somme des six faces ; l'ombre portée par la ville ne dépasse jamais la moitié de la lumière du ciel */
  const ciel0 = [0, 0, 0], T = new Float32Array(27); for (let f = 0; f < 6; f++) { for (let j = 0; j < 3; j++) ciel0[j] += S.E[f][j]; for (let m = 0; m < 27; m++) T[m] += S.F[f][m]; } let k = S.force; for (let j = 0; j < 3; j++) if (T[j] < 0) k = Math.min(k, .5 * ciel0[j] / -T[j]);
  for (let m = 0; m < 9; m++) S.but[m].set(T[m * 3], T[m * 3 + 1], T[m * 3 + 2]).multiplyScalar(k * (m > 3 ? .6 : m ? .9 : 1));
}
function majSonde(dt) {
  const S = SONDE; if (mobile || LEGER || !POST.ok || !HD.A || (typeof INT !== 'undefined' && INT.on)) return; if (!S.p) creeSonde(); const gl = renderer.getContext(), M = S.N * S.N * 4;
  if (S.att) { const q = gl.clientWaitSync(S.att.s, 0, 0); if (q === gl.TIMEOUT_EXPIRED && ++S.att.n < 60) { lisseSonde(dt); return; } const A = new Float32Array(M), B = new Float32Array(M); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, S.b1); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, A); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, S.b2); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, B); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); gl.deleteSync(S.att.s); rangeSonde(S.att.i, A, B); S.att = null; }
  if (Math.hypot(P.x - S.x, P.z - S.z) > 45) S.vite = 6; S.x = P.x; S.z = P.z; S.t -= dt;
  if (!S.att && (S.t < 0 || S.vite > 0)) { S.t = .14; S.vite = Math.max(0, S.vite - 1); const i = S.f = (S.f + 1) % 6, lis = (rt, k) => { S[k] ||= gl.createBuffer(); renderer.setRenderTarget(rt); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, S[k]); gl.bufferData(gl.PIXEL_PACK_BUFFER, M * 4, gl.STREAM_READ); gl.readPixels(0, 0, S.N, S.N, gl.RGBA, gl.FLOAT, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); }; faceSonde(i); lis(S.rt, 'b1'); lis(S.rc, 'b2'); renderer.setRenderTarget(null); S.att = { s: gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), n: 0, i }; gl.flush(); }
  lisseSonde(dt);
}
function lisseSonde(dt) { const S = SONDE, e = 1 - Math.exp(-dt * 2.2), c = S.p.sh.coefficients; for (let m = 0; m < 9; m++) c[m].lerp(S.but[m], e); }
/* tout de suite, sans attendre (arrivée dans la ville, captures) */
function sondeEntiere() { const S = SONDE; if (mobile || LEGER || !POST.ok || !HD.A) return; if (!S.p) creeSonde(); const M = S.N * S.N * 4; for (let i = 0; i < 6; i++) { faceSonde(i); const A = new Float32Array(M), B = new Float32Array(M), gl = renderer.getContext(); renderer.setRenderTarget(S.rt); gl.readPixels(0, 0, S.N, S.N, gl.RGBA, gl.FLOAT, A); renderer.setRenderTarget(S.rc); gl.readPixels(0, 0, S.N, S.N, gl.RGBA, gl.FLOAT, B); rangeSonde(i, A, B); } renderer.setRenderTarget(null); lisseSonde(9); }
const RENDU = { expo: 1, fog: .00042 };
