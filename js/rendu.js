'use strict';
/* ===== Le rendu : ciel calculé (atmosphère et nuages en volume), ombres lointaines, puis image finale
   (ombres de contact, brume de distance, halo lumineux, rayons du soleil, courbe de film) ===== */

/* ---- Atmosphère : la même formule sert au ciel dessiné et aux couleurs du soleil et de la brume ---- */
const AIR0 = { R: [5.8e-6, 13.5e-6, 33.1e-6], M: 9e-6, HR: 8000, HM: 1200, g: .78 };
const AIR_G = `const vec3 bR=vec3(5.8e-6,13.5e-6,33.1e-6);const vec3 bO=vec3(.65e-6,1.88e-6,.085e-6);const float RT0=6360e3,RA=6420e3;uniform float bM;
float sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,q=b*b-c;return q<0.?-1.:-b+sqrt(q);}
vec3 atmo(vec3 d,vec3 s,float E){vec3 o=vec3(0.,RT0+60.,0.);float L=min(sph(o,d,RA),420e3),dt=L/14.,mu=dot(d,s),pR=.0597*(1.+mu*mu),g=.78,pM=.0796*(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);vec3 sR=vec3(0.),sM=vec3(0.),sI=vec3(0.);float oR=0.,oM=0.;
for(int i=0;i<14;i++){float t=(float(i)+.5)/14.;t*=t;float t2=float(i+1)/14.;t2*=t2;float t1=float(i)/14.;t1*=t1;dt=(t2-t1)*L;vec3 p=o+d*t*L;float h=length(p)-RT0,hR=exp(-h/8000.)*dt,hM=exp(-h/1200.)*dt;oR+=hR;oM+=hM;float l=sph(p,s,RA)/5.,lR=0.,lM=0.;for(int j=0;j<5;j++){float k=length(p+s*(float(j)+.5)*l)-RT0;k=max(k,-600.);lR+=exp(-k/8000.)*l;lM+=exp(-k/1200.)*l;}
vec3 A=exp(-((bR+bO)*(oR+lR)+bM*1.1*(oM+lM)));vec3 V=exp(-((bR+bO)*oR+bM*1.1*oM));sR+=A*hR;sM+=A*hM;sI+=V*(hR*bR+hM*bM);}
vec3 am=vec3(.55,.75,1.)*smoothstep(-.12,.35,s.y);return E*(sR*bR*pR+sM*bM*pM+sI*am*.028);}`;
/* couleur du soleil après la traversée de l'air */
function soleilT(el, bM = AIR0.M) { const d = Math.max(el * 57.3, -1), m = 1 / (Math.sin(Math.max(el, .005)) + .15 * Math.pow(d + 3.885, -1.253)); return [[5.8, .65], [13.5, 1.88], [33.1, .085]].map(([r, o]) => Math.exp(-((r + o * 1.6) * 1e-6 * 8000 + bM * 1.1 * 1200) * m)); }

const PANO = { a: null, b: null, c: null, i: 0, n: 64, W: 2048, H: 640, pret: false };
const panoM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { sun: SKY.sun, sunT: { value: new THREE.Color(1, 1, 1) }, bM: { value: AIR0.M }, E: { value: 22 }, couv: { value: .42 }, gris: { value: 0 }, vent: { value: 0 }, nuit: SKY.night, lune: { value: new V3(.3, .7, .2) } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `precision highp float;varying vec2 u;uniform vec3 sun,sunT,lune;uniform float E,couv,gris,vent,nuit;${AIR_G}
  float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  const mat3 M3=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
  const float H0=1300.,H1=3300.;
  float forme(vec3 p){vec3 q=p*vec3(.00042,.0005,.00042)+vec3(vent*.0012,0.,vent*.0007);float a=n3(q)*.5;q=M3*q*2.03;a+=n3(q)*.25;q=M3*q*2.01;a+=n3(q)*.125;return a/.875;}
  float dens(vec3 p,bool fin){float h=(p.y-H0)/(H1-H0);if(h<0.||h>1.)return 0.;float zone=n3(vec3(p.xz*.00011+vent*.0004,3.7));float c=clamp(couv+(zone-.5)*.5,0.,1.);float haut=mix(.35+zone*.75,1.,gris);float g=smoothstep(0.,.09,h)*smoothstep(haut,haut*.35,h);float d=forme(p)*mix(.72,1.,g)-(1.-c);d=d*g;if(d<=0.)return 0.;
  if(fin){vec3 q=p*.0031+vec3(vent*.004,0.,0.);float e=n3(q)*.5+n3(M3*q*2.1)*.27+n3(M3*q*4.4)*.15+n3(q*9.3)*.08;d-=(1.-e)*.17*(1.-smoothstep(0.,.35,d));}
  return clamp(d*3.2,0.,1.);}
  float hg(float m,float g){return .0796*(1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
  void main(){float el=u.y*u.y*1.5707963,az=(u.x-.5)*6.2831853;vec3 d=vec3(sin(az)*cos(el),sin(el),cos(az)*cos(el));
  vec3 dc=normalize(vec3(d.x,max(d.y,.004),d.z)),c=atmo(dc,sun,E);vec3 zen=atmo(vec3(0.,1.,0.),sun,E)*1.0,horz=atmo(normalize(vec3(d.x,.06,d.z)),sun,E);
  c+=vec3(.0035,.006,.014)*nuit*(1.+.8*(1.-d.y));
  vec3 L=normalize(nuit>.6?lune:vec3(sun.x,max(sun.y,.02),sun.z));vec3 Lc=mix(sunT*E*.36*smoothstep(-.06,.05,sun.y),vec3(.06,.075,.11)*.5,step(.6,nuit));
  vec3 amb=mix(zen*1.5+horz*.75,vec3(dot(zen*1.5+horz*.75,vec3(.33))),.35)+vec3(.004,.005,.008)*nuit;
  float mu=dot(d,L),T=1.;vec3 S=vec3(0.);
  /* voile de cirrus */
  if(d.y>.03){vec2 q=d.xz/d.y*1.1+vent*.0006;float ci=n3(vec3(q*vec2(1.1,3.4),9.))*.5+n3(vec3(q*vec2(2.6,8.5)+n3(vec3(q*2.,1.))*1.6,4.))*.3+n3(vec3(q*vec2(6.,19.),7.))*.2;ci=smoothstep(.52,.86,ci)*.34*smoothstep(.03,.25,d.y)*(1.-gris);c=mix(c,Lc*(.24+.9*hg(mu,.6))+amb*.7,ci);}
  if(d.y>.012){float t0=H0/d.y,t1=min(H1/d.y,t0+14000.),ds=(t1-t0)/44.,t=t0+ds*h3(vec3(gl_FragCoord.xy,1.));float ph=mix(hg(mu,.72),hg(mu,-.18),.45)+.02;float tm=0.,tw=0.;
  if(t0<60000.)for(int i=0;i<44;i++){vec3 p=d*t;float r=dens(p,true);if(r>.002){float sg=r*.011*mix(1.,.8,gris),od=0.,st=70.;vec3 q=p;for(int j=0;j<5;j++){q+=L*st;od+=dens(q,false)*st;st*=1.75;}od*=.0105;
    float be=exp(-od)+.32*exp(-od*.24)+.12*exp(-od*.06),pw=1.-.55*exp(-od*2.-r*2.);float h=(p.y-H0)/(H1-H0);vec3 li=Lc*be*pw*(ph*4.2+.22)+amb*(.28+.75*h)*mix(1.,.72,gris);float a=exp(-sg*ds);S+=T*(1.-a)*li;tm+=T*(1.-a)*t;tw+=T*(1.-a);T*=a;if(T<.012)break;}t+=ds;}
  if(tw>0.){float f=1.-exp(-tm/tw/mix(26000.,14000.,gris));vec3 at=mix(c,horz,.35);S=mix(S,at*tw,f);}c=c*T+S;}
  c=mix(c,mix(horz,vec3(dot(horz,vec3(.33))),.55)*mix(1.,1.15,gris),smoothstep(.09,.0,d.y)*mix(.35,.9,gris));
  gl_FragColor=vec4(min(c,vec3(60.)),1.);}` });
const _pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), _ptri = new THREE.Mesh(new THREE.BufferGeometry(), panoM), _psc = new THREE.Scene(); _ptri.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); _ptri.geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); _ptri.frustumCulled = false; _psc.add(_ptri);
function passe(m, rt) { const R = renderer, a = R.autoClear, s = R.shadowMap.autoUpdate; R.autoClear = false; R.shadowMap.autoUpdate = false; _ptri.material = m; R.setRenderTarget(rt); R.render(_psc, _pcam); R.autoClear = a; R.shadowMap.autoUpdate = s; }
function creePano() { if (window.QCIEL) { PANO.W = QCIEL * 3.2 | 0; PANO.H = QCIEL; } else if (mobile) { PANO.W = 1280; PANO.H = 400; } for (const k of ['a', 'b', 'c']) { const t = PANO[k] = new THREE.WebGLRenderTarget(PANO.W, PANO.H, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); t.texture.wrapS = THREE.RepeatWrapping; t.scissorTest = true; } }
/* le ciel est peint case par case, 1 ou 2 par image ; deux ciels se fondent, donc les nuages avancent sans à-coup */
function peintCiel(cases) { const N = PANO.n, C = 8, w = PANO.W / C, h = PANO.H / (N / C); for (let k = 0; k < cases; k++) { const i = PANO.i++; PANO.c.scissor.set(i % C * w, (i / C | 0) * h, w, h); passe(panoM, PANO.c); if (PANO.i >= N) { PANO.i = 0; const a = PANO.a; PANO.a = PANO.b; PANO.b = PANO.c; PANO.c = a; panoM.uniforms.vent.value = SKY.time.value + 2; } } renderer.setRenderTarget(null); SKY.tA.value = PANO.a.texture; SKY.tB.value = PANO.b.texture; SKY.mx.value = PANO.i / N; }
function cielEntier() { if (!PANO.a) creePano(); panoM.uniforms.vent.value = SKY.time.value; PANO.i = 0; peintCiel(PANO.n); peintCiel(PANO.n); PANO.pret = true; }

/* ---- Deuxième carte d'ombres, large, pour que la ville garde ses ombres au loin ---- */
{ const a = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;', c = THREE.ShaderChunk.lights_fragment_begin;
  if (c.includes(a)) THREE.ShaderChunk.lights_fragment_begin = '#ifdef USE_ALPHATEST\n#define OMBD 1.\n#else\n#define OMBD 0.\n#endif\n' + c.replace(a, `#if ( UNROLLED_LOOP_INDEX == 0 ) && ( NUM_DIR_LIGHT_SHADOWS > 1 )
		if ( receiveShadow ) { vec4 c0 = vDirectionalShadowCoord[ 0 ]; vec2 q0 = abs( c0.xy / c0.w - .5 ); float k0 = smoothstep( .42, .495, max( q0.x, q0.y ) ), o0 = 1.; if ( k0 < 1. ) o0 = getShadow( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, c0 ); if ( k0 > 0. ) o0 = mix( o0, getShadow( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ].shadowMapSize, directionalLightShadows[ 1 ].shadowBias, directionalLightShadows[ 1 ].shadowRadius, vDirectionalShadowCoord[ 1 ] ), k0 ); directLight.color *= o0 * smoothstep( .02, .2, dot( nonPerturbedNormal, directLight.direction ) + OMBD ); }
		#elif UNROLLED_LOOP_INDEX == 0
		${a}
		if ( receiveShadow ) directLight.color *= smoothstep( .02, .2, dot( nonPerturbedNormal, directLight.direction ) + OMBD );
		#endif`); }
let sun2 = null, s2t = 0, s2x = 1e9, s2z = 1e9;
function creeOmbresLoin() { if (mobile) return; sun2 = new THREE.DirectionalLight(0xffffff, 0); sun2.castShadow = true; sun2.shadow.mapSize.set(2048, 2048); Object.assign(sun2.shadow.camera, { left: -420, right: 420, top: 420, bottom: -420, near: 1, far: 1600 }); sun2.shadow.bias = -.0009; sun2.shadow.normalBias = .9; sun2.shadow.autoUpdate = false; sun2.shadow.needsUpdate = true; scene.add(sun2, sun2.target); }
function majOmbresLoin(f, dt) { if (!sun2) return; s2t -= dt; if (s2t > 0 && Math.hypot(f.x - s2x, f.z - s2z) < 70) return; s2t = 2.5; s2x = f.x; s2z = f.z; sun2.target.position.set(f.x, f.y, f.z); sun2.position.copy(sun2.target.position).addScaledVector(sunDir, 800); sun2.shadow.needsUpdate = true; }

/* ---- Image finale ---- */
const POST = { ok: null, w: 0, h: 0 }, _u = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { value: v }]));
const VSP = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', pm = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: _u(uniforms), vertexShader: VSP, fragmentShader: 'precision highp float;varying vec2 u;' + fragmentShader });
const PROF = `uniform highp sampler2D tD;uniform vec4 pr;float zV(vec2 q){float d=texture2D(tD,q).r;return pr.w/(d*2.-1.+pr.z);}vec3 pV(vec2 q){vec2 S=vec2(textureSize(tD,0));q=(clamp(floor(q*S+.01),vec2(0.),S-1.)+.5)/S;float z=zV(q);return vec3((q*2.-1.)*pr.xy*z,-z);}`;
const aoM = pm({ tD: null, pr: new THREE.Vector4(), px: new THREE.Vector2(), ray: 1.1 }, `${PROF}uniform vec2 px;uniform float ray;
  float bru(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
  void main(){vec3 P=pV(u);float z=-P.z;if(z>140.){gl_FragColor=vec4(1.);return;}vec3 a=pV(u+vec2(px.x,0.))-P,b=P-pV(u-vec2(px.x,0.)),c=pV(u+vec2(0.,px.y))-P,d=P-pV(u-vec2(0.,px.y));vec3 dx=abs(a.z)<abs(b.z)?a:b,dy=abs(c.z)<abs(d.z)?c:d;vec3 N=normalize(cross(dx,dy));
  float an=bru(gl_FragCoord.xy)*6.2831853,s1=0.,s2=0.;float R=ray*(1.+z*.02),rs=min(R/(z*pr.x)*.5,.22),as=pr.y/pr.x;as=pr.x/pr.y;
  for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,r=k*k*rs+px.x*1.5;an+=2.39996;vec2 q=u+vec2(cos(an),sin(an)*as)*r;vec3 v=pV(q)-P;float l=dot(v,v),n=dot(v,N);float f=max(0.,1.-l/(R*R));s1+=f*max(0.,n-.012*z*.12-.015)/(sqrt(l)+.02);}
  float o=clamp(1.-s1/14.*2.3,0.,1.);gl_FragColor=vec4(mix(o,1.,smoothstep(80.,140.,z)),0.,0.,1.);}`);
const flM = pm({ t: null, tD: null, pr: new THREE.Vector4(), px: new THREE.Vector2() }, `${PROF}uniform sampler2D t;uniform vec2 px;void main(){float z=zV(u),s=0.,w=0.;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 q=u+(vec2(float(i),float(j))+.5)*px;float k=max(.001,1.-abs(zV(q)-z)/(.05*z+.05));s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(s/w,0.,0.,1.);}`);
const bdM = pm({ t: null, px: new THREE.Vector2(), p0: 0 }, `uniform sampler2D t;uniform vec2 px;uniform float p0;vec3 T(float x,float y){vec3 c=min(texture2D(t,u+vec2(x,y)*px).rgb,vec3(30.));return p0>.5?c/(1.+max(c.r,max(c.g,c.b))*.35):c;}void main(){vec3 c=T(0.,0.)*.125+(T(-2.,2.)+T(2.,2.)+T(-2.,-2.)+T(2.,-2.))*.03125+(T(0.,2.)+T(-2.,0.)+T(2.,0.)+T(0.,-2.))*.0625+(T(-1.,1.)+T(1.,1.)+T(-1.,-1.)+T(1.,-1.))*.125;gl_FragColor=vec4(c,1.);}`);
const buM = pm({ t: null, px: new THREE.Vector2() }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)c+=texture2D(t,u+vec2(float(i),float(j))*px).rgb*(i==0?2.:1.)*(j==0?2.:1.);gl_FragColor=vec4(c/16.,1.);}'); buM.blending = THREE.AdditiveBlending; buM.transparent = true;
const rayM = pm({ tD: null, s: new THREE.Vector2(), asp: 1 }, `uniform highp sampler2D tD;uniform vec2 s;uniform float asp;void main(){vec2 d=(s-u)/28.;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),a=0.,w=1.;vec2 q=u+d*j;for(int i=0;i<28;i++){vec2 e=(q-s)*vec2(asp,1.);a+=step(.999995,texture2D(tD,clamp(q,0.,1.)).r)*w*exp(-dot(e,e)*5.);q+=d;w*=.965;}gl_FragColor=vec4(a/28.,0.,0.,1.);}`);
const finM = pm({ t: null, tA: null, tB: null, tR: null, tD: null, pr: new THREE.Vector4(), px: new THREE.Vector2(), iv: new THREE.Matrix4(), cy: 0, expo: 1, dehors: 1, fog: 0, soir: 0, sunC: new THREE.Color(), rayK: 0, tps: 0, pA: null, pB: null, pmx: 0, bloom: .05 }, `${PROF}uniform sampler2D t,tA,tB,tR,pA,pB;uniform vec2 px;uniform mat4 iv;uniform float cy,expo,dehors,fog,soir,rayK,tps,pmx,bloom;uniform vec3 sunC;
  vec3 pan(vec3 v){vec2 q=vec2(atan(v.x,v.z)/6.2831853+.5,sqrt(asin(clamp(v.y,0.,1.))/1.5707963));return mix(texture2D(pA,q).rgb,texture2D(pB,q).rgb,pmx);}
  vec3 aces(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;vec3 a=c*(c+.0245786)-.000090537,b=c*(.983729*c+.432951)+.238081;c=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
  float lu(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
  void main(){vec3 c=texture2D(t,u).rgb;vec3 n=texture2D(t,u+vec2(0.,px.y)).rgb,s=texture2D(t,u-vec2(0.,px.y)).rgb,e=texture2D(t,u+vec2(px.x,0.)).rgb,o=texture2D(t,u-vec2(px.x,0.)).rgb;
  {vec3 m=(n+s+e+o)*.25;float lm=lu(m),lc=lu(c);c*=clamp(1.+(lc-lm)/(max(lc,lm)+.02)*.38,.8,1.25);}
  float d=texture2D(tD,u).r;bool ci=d>.999995;
  if(!ci){vec3 P=pV(u);float a=texture2D(tA,u).r;a=mix(a,1.,clamp(lu(c)*.22,0.,.45));c*=mix(vec3(a),pow(vec3(a),vec3(.92,1.,1.06)),.6);
    if(dehors>.5){vec3 W=mat3(iv)*P;float L=length(W);vec3 v=W/L;float hy=max(cy,0.),k=1./55.,D=abs(v.y)<.0001?1.:(1.-exp(-v.y*L*k))/(v.y*L*k);float f=1.-exp(-L*fog*exp(-hy*k*.6)*D);vec3 fc=pan(normalize(vec3(v.x,max(v.y,.035),v.z)))*.55+pan(normalize(vec3(v.x,.12,v.z)))*.4;fc/=1.+lu(fc)*.45;c=mix(c,fc,clamp(f,0.,.97));}}
  c=mix(c,texture2D(tB,u).rgb,bloom);c+=sunC*texture2D(tR,u).r*rayK;c*=expo/.6;
  c=aces(c);float l=lu(c);c=mix(vec3(l),c,mix(1.1,.92,soir));c=mix(c,c*c*(3.-2.*c),.22);c=mix(c,c*vec3(1.01,1.,.985)+vec3(0.,.002,.008)*(1.-l),1.);
  vec2 q=u-.5;c*=1.-dot(q,q)*.42;c=mix(12.92*c,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(vec3(.0031308),c));
  float g=fract(sin(dot(gl_FragCoord.xy+fract(tps)*61.,vec2(12.9898,78.233)))*43758.5453);c+=(g-.5)*.016;gl_FragColor=vec4(c,1.);}`);
function creePost() {
  const gl = renderer.getContext(); POST.ok = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) && renderer.capabilities.isWebGL2 && !window.SANSPOST; if (!POST.ok) return;
}
function taillePost() {
  const v = renderer.getDrawingBufferSize(new THREE.Vector2()), w = v.x, h = v.y; if (POST.w === w && POST.h === h) return; POST.w = w; POST.h = h; for (const k in POST) if (POST[k]?.isWebGLRenderTarget) { POST[k].depthTexture?.dispose(); POST[k].dispose(); } POST.bl?.forEach(b => b.dispose());
  const D = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); D.minFilter = D.magFilter = THREE.NearestFilter; const o = { depthBuffer: false, generateMipmaps: false }, H = { ...o, type: THREE.HalfFloatType }; POST.sc = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: mobile ? 2 : 4, depthTexture: D, generateMipmaps: false });
  const a = Math.ceil(w / 2), b = Math.ceil(h / 2); POST.ao = new THREE.WebGLRenderTarget(a, b, o); POST.ao2 = new THREE.WebGLRenderTarget(a, b, o); POST.ry = new THREE.WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), o); POST.bl = []; let x = a, y = b; for (let i = 0; i < 6 && Math.min(x, y) > 6; i++) { POST.bl.push(new THREE.WebGLRenderTarget(x, y, H)); x = Math.ceil(x / 2); y = Math.ceil(y / 2); }
}
const _sv = new V3();
function rendre(sc, dt = .016) {
  if (POST.ok === null) creePost(); const dehors = sc === scene; if (dehors && !window.CIELFIXE) peintCiel(mobile ? 1 : 2);
  if (!POST.ok) { renderer.setRenderTarget(null); renderer.render(sc, cam); return; }
  taillePost(); const p = cam.projectionMatrix.elements, U = finM.uniforms, pr = U.pr.value; pr.set(1 / p[0], 1 / p[5], p[10], -p[14]); pr.z = p[10]; aoM.uniforms.pr.value = flM.uniforms.pr.value = pr;
  renderer.setRenderTarget(POST.sc); renderer.render(sc, cam); const D = POST.sc.depthTexture, w = POST.w, h = POST.h;
  aoM.uniforms.tD.value = flM.uniforms.tD.value = rayM.uniforms.tD.value = U.tD.value = D; aoM.uniforms.px.value.set(2 / w, 2 / h); passe(aoM, POST.ao); flM.uniforms.t.value = POST.ao.texture; flM.uniforms.px.value.set(2 / w, 2 / h); passe(flM, POST.ao2);
  let s = POST.sc; POST.bl.forEach((b, i) => { bdM.uniforms.t.value = s.texture; bdM.uniforms.px.value.set(1 / s.width, 1 / s.height); bdM.uniforms.p0.value = i ? 0 : 1; passe(bdM, b); s = b; }); for (let i = POST.bl.length - 1; i > 0; i--) { buM.uniforms.t.value = POST.bl[i].texture; buM.uniforms.px.value.set(1 / POST.bl[i].width, 1 / POST.bl[i].height); passe(buM, POST.bl[i - 1]); }
  let k = 0; if (dehors) { _sv.copy(SKY.sun.value).multiplyScalar(1000).add(cam.position).project(cam); const dv = cam.getWorldDirection(new V3()).dot(SKY.sun.value); if (dv > .15 && SKY.sun.value.y > -.02) { k = Math.min(1, (dv - .15) * 2) * (1 - pluie) * .03; rayM.uniforms.s.value.set(_sv.x * .5 + .5, _sv.y * .5 + .5); rayM.uniforms.asp.value = w / h; passe(rayM, POST.ry); } }
  U.t.value = POST.sc.texture; U.tA.value = POST.ao2.texture; U.tB.value = POST.bl[0].texture; U.tR.value = POST.ry.texture; U.px.value.set(1 / w, 1 / h); U.iv.value.copy(cam.matrixWorld); U.cy.value = cam.position.y; U.dehors.value = dehors ? 1 : 0; U.rayK.value = k; U.sunC.value.copy(sun.color).multiplyScalar(sun.intensity); U.tps.value = SKY.time.value; U.pA.value = SKY.tA.value; U.pB.value = SKY.tB.value; U.pmx.value = SKY.mx.value; U.bloom.value = (dehors ? .045 + .07 * st.nuit : .07) / POST.bl.length * 2.2; U.expo.value = dehors ? RENDU.expo : 1; U.fog.value = RENDU.fog; U.soir.value = st.nuit; passe(finM, null);
}
const RENDU = { expo: 1, fog: .00042 };
