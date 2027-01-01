'use strict';
/* ===== Modélisation procédurale des immeubles de Brest =====
   Chaque façade est décrite par une petite fiche (style, étages, travées, fenêtres, balcons, volets, pierre…).
   De loin, la fiche est peinte par la carte graphique sur un mur plat ; de près, le même dessin devient une vraie géométrie :
   fenêtres en creux, encadrements de granit, appuis, volets, garde-corps, balcons, bow-windows, corniches, portes, gouttières.
   Les emplacements, les contours et les hauteurs restent ceux des vrais immeubles. ?facades=photo remet les anciennes photos. */
const PROC = !/[?&]facades=photo/.test(location.search);
const PANS = [], PRC = { z: 40, cel: new Map(), tP: { value: null }, tV: { value: null }, fait: 0, dx: 1e9, dz: 1e9, file: [], go: null, N: 204 };
const RAYP = LEGER > 2 ? 40 : LEGER ? 62 : 105, RFIN = LEGER > 2 ? 0 : LEGER ? 22 : 30;
/* même tirage au sort dans le programme et sur la carte graphique */
const hu = (a, b, c) => { let h = Math.imul(a | 0, 0x9E3779B1) ^ Math.imul(b + 17 | 0, 0x85EBCA77) ^ Math.imul(c + 91 | 0, 0xC2B2AE3D); h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
const rvb = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; }, paq3 = c => { const k = new THREE.Color(c); return Math.round(k.r * 255) * 65536 + Math.round(k.g * 255) * 256 + Math.round(k.b * 255); };
const GRANIT = ['#9a958c', '#8a8680', '#a89f90', '#7b7976'], BETONC = ['#d8d3c6', '#e9e5da', '#c9c5ba', '#efece4'], BOISV = ['#eceae4', '#dfe3e3', '#5d7f8c', '#6f8f86', '#8c3f38', '#3f5d73', '#b9c4c0', '#e6e0d0', '#7d8a8f'], PORTESC = ['#2c4a3e', '#5a2b25', '#23384f', '#3b3d3f', '#6b4a2e', '#1f5f63', '#7a6a58'], ROCHEC = ['#ece4d2', '#e2d0ac', '#dcc19a', '#d6d8cc', '#e6c3a2', '#b9ccd0', '#e4d6a8', '#d3a98c', '#adc4b4', '#ebe2cf', '#dcb9ae', '#cfcabb', '#d9b67e', '#c49a82'];
/* ---- la grammaire : un pan de mur devient une fiche ---- */
function ficheStyle(r, zone, h, toit, L) { /* 0 reconstruction, 1 vieux Brest, 2 art déco, 3 moderne, 4 maison */
  if (h < 8.2) return zone === 0 ? (r < .5 ? 4 : 0) : toit || r < .5 ? 4 : 3;
  if (!toit) return zone === 0 ? (r < .6 ? 0 : 3) : r < .62 ? 3 : 0;
  if (zone === 0) return r < .7 ? 0 : r < .86 ? 2 : 1; if (zone === 3) return r < .42 ? 1 : r < .6 ? 2 : 0; return r < .68 ? 1 : r < .82 ? 2 : 0;
}
function panMur(q, a, b, L, y0, ym, H, zone, teinte, shop, o) {
  const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = L > 26 ? Math.round(L / 16) : 1, g0 = Math.round(a[0] * 10) * 7 + Math.round(a[1] * 10) * 13;
  for (let i = 0; i < n; i++) { const s0 = L * i / n, w = L / n; panUn(q, [a[0] + ux * s0, a[1] + uz * s0], ux, uz, w, y0, ym, H, zone, teinte, shop, { ...o, ca: o.ca && !i, cb: o.cb && i === n - 1, i, seed: o.seed + (n > 1 && o.st === 1 || n > 3 ? i >> 1 : 0) * 7919, g: g0 + i * 31 }); }
}
function panUn(q, A, ux, uz, w, y0, ym, H, zone, teinte, shop, o) {
  const h = H - y0, S = o.seed, k = o.k ?? ficheStyle(hu(S, 1, 0), zone, h, o.toit), R = i => hu(S, i, 3), P = { q, A, ux, uz, nx: uz, nz: -ux, w, y0, ym, h, k, zone, shop: +!!shop, seed: (o.g & 0xffff) + 1, ca: +!!o.ca, cb: +!!o.cb, toit: o.toit, cour: +!!o.cour, bows: [], sb: S };
  const gr = pick2(GRANIT, R(4)), be = pick2(BETONC, R(4)); P.mt = 0; P.cf = '#eeeeea'; P.cv = pick2(BOISV, R(5)); P.cp = pick2(PORTESC, R(6)); P.vol = 0; P.bal = 0; P.mot = 0; P.bq = 0; P.bow = 0; P.quo = 0; P.fer = pick2(['#23272a', '#2b3030', '#33383b', '#5f6a6c'], R(7));
  if (k === 0) { P.bw = 2.75 + R(8) * .6; P.fh = 2.95; P.gh = 3.75; P.ww = 1.2 + R(9) * .25; P.wh = 1.5; P.si = .9; P.enc = .13; P.ct = be; P.mot = R(10) < .3 ? 1 : R(10) < .75 ? 2 : 0; P.bal = R(11) < .35 ? 1 : R(11) < .6 ? 2 : 0; P.vol = R(12) < .7 ? 1 : 0; P.bq = R(13) < .6 ? 1 : 0; P.col = teinte; P.corn = .42; P.mt = R(14) < .2 ? 2 : 0; }
  else if (k === 1) { P.bw = 2.35 + R(8) * .5; P.fh = 3.15; P.gh = 3.9; P.ww = 1.0 + R(9) * .15; P.wh = 1.95; P.si = .5; P.enc = .2; P.ct = gr; P.mot = R(10) < .25 ? 1 : 0; P.bal = R(11) < .3 ? 1 : 0; P.vol = R(12) < .55 ? 2 : 0; P.bq = R(13) < .22 ? 1 : 0; P.col = zone === 0 ? teinte : pick2(ROCHEC, R(2)); P.corn = .3; P.quo = R(15) < .75 ? 1 : 0; P.mt = R(14) < .16 ? 1 : 0; }
  else if (k === 2) { P.bw = 2.7 + R(8) * .5; P.fh = 3.05; P.gh = 3.85; P.ww = 1.25 + R(9) * .2; P.wh = 1.75; P.si = .7; P.enc = .15; P.ct = R(3) < .5 ? be : pick2(['#f4f1ea', '#e6d6b4', '#d9e0dc'], R(4)); P.bow = 1; P.bq = 1; P.col = pick2(ROCHEC, R(2)); P.corn = .38; P.cf = R(5) < .7 ? '#eeeeea' : '#7a5a3c'; }
  else if (k === 3) { P.bw = 3.3 + R(8) * .7; P.fh = 2.8; P.gh = 3.2; P.ww = 1.9 + R(9) * .5; P.wh = 1.35; P.si = .95; P.enc = .05; P.ct = '#c9ccca'; P.cf = R(5) < .5 ? '#eceeee' : '#3a4145'; P.bal = R(11) < .72 ? 3 : 0; P.vol = 1; P.col = pick2(['#f0eee8', '#e6e3db', '#dcdedc', '#efe4d2', '#d8ddde'], R(2)); P.corn = .06; P.cp2 = pick2(['#c9ccca', '#8fa9b0', '#c98f5e', '#7f8c88', '#dcd3bf'], R(3)); P.mt = R(14) < .35 ? 2 : 0; }
  else { P.bw = 2.9 + R(8) * .6; P.fh = 2.85; P.gh = 2.9; P.ww = 1.1 + R(9) * .2; P.wh = 1.35; P.si = .95; P.enc = .18; P.ct = R(3) < .7 ? gr : be; P.vol = R(12) < .6 ? 2 : 1; P.col = pick2(ROCHEC, R(2)); P.corn = .16; P.quo = R(15) < .6 ? 1 : 0; P.mt = R(14) < .2 ? 1 : 0; }
  if (o.sub) Object.assign(P, o.sub);
  if (!o.sub) {
    if (shop) { let g = 0; for (const t of [.1, .5, .9]) { const X = A[0] + ux * w * t + P.nx * 1.2, Z = A[1] + uz * w * t + P.nz * 1.2, y = sol(X, Z); if (y > -20) g = Math.max(g, y - y0); } P.gh = Math.max(P.gh, g + 3.78); }
    const r = h - P.gh - .5; if (r < 2) { P.nf = 0; P.gh = h; } else { P.nf = Math.max(1, Math.round(r / P.fh)); P.fh = r / P.nf; }
    if (P.nf && P.fh < P.si + P.wh + .35) { P.wh = Math.max(1, P.fh - P.si - .35); }
  }
  { const c = new THREE.Color(P.col), m = k === 0 ? .86 : .93; P.col = '#' + c.multiply(new THREE.Color(m, m * .965, m * .9)).getHexString(); } P.n = Math.max(0, Math.round((w - .7) / P.bw)); if (!P.n && (w > 1.5 || o.sub)) P.n = 1; if (P.n) P.bw = (w - (P.n > 1 || w > 3 ? .7 : .04)) / P.n; P.mar = (w - P.n * P.bw) / 2; P.ww = Math.min(P.ww, P.bw - P.enc * 2 - (o.sub ? .04 : .16)); if (P.ww < .4) P.n = 0; if (P.vol === 2 && P.bw < P.ww * 2 + .25) P.vol = 1; if (w < 3.4) { P.bal = 0; if (!o.sub) P.quo = 0; }
  P.pb = !shop && !o.sub && P.n && !o.cour ? (P.n >> 1) - (R(16) < .3 && P.n > 2 ? 1 : 0) : -1; P.occ = 0; P.id = PANS.length; PANS.push(P);
  /* bow-windows : trois petits pans en saillie, chacun avec sa propre fiche */
  if (P.bow && P.n >= 3 && P.nf >= 2 && w > 8 && !o.cour) P.veutBow = 1;
}
const pick2 = (a, r) => a[Math.min(a.length - 1, r * a.length | 0)];
/* ouverture d'une travée b à l'étage f (-1 : rez-de-chaussée). Même règle dans peint() ci-dessous */
function ouvre(P, b, f) {
  if (P.cour) return null; if (f < 0) { if (P.shop || P.gh < 2.4) return null; if (b === P.pb) return { w: Math.min(1.15, P.bw - .5), s: 0, h: 2.35, porte: 1 }; if (P.occ > 1) return null; const h = Math.min(1.45, P.gh - 1.5); return { w: P.ww, s: 1.0, h, rdc: 1 }; }
  if (P.gh + f * P.fh < P.occ - .5) return null; if (P.bow && P.bows.includes(b) && f < P.nf - +(P.nf > 3)) return null;
  const pf = P.mot === 1 || (P.mot === 2 && b % 2 === 0) || (P.bal === 1 && f === 0) || (P.bal === 2 && f === P.nf - 1) || (P.bal === 3 && b % 2 === 0);
  return pf ? { w: P.ww, s: .1, h: P.si + P.wh - .1, pf: 1, bal: P.bal === 1 && f === 0 || P.bal === 2 && f === P.nf - 1 || P.bal === 3 && b % 2 === 0 } : { w: P.ww, s: P.si, h: P.wh };
}
const voletDe = (P, b, f) => P.vol === 1 ? Math.max(0, hu(P.seed, b, f * 3 + 5) - .62) * 2.1 : 0;

/* ---- carte graphique : morceaux communs ---- */
const G_COMMUN = `precision highp sampler2D;uniform sampler2D tDet,tRel,tPie,tPieN;uniform float mouil,nuitF;
float hP(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float nP(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hP(i),hP(i+vec2(1,0)),f.x),mix(hP(i+vec2(0,1)),hP(i+vec2(1,1)),f.x),f.y);}
float hu(int a,int b,int c){uint h=uint(a)*0x9E3779B1u^uint(b+17)*0x85EBCA77u^uint(c+91)*0xC2B2AE3Du;h^=h>>15;h*=0x2C1B3C6Du;h^=h>>12;h*=0x297A2D39u;h^=h>>15;return float(h>>1)/2147483648.;}
/* pièce vue à travers une fenêtre : rideaux, murs, plafond, fond ; p en mètres, V vers l'intérieur */
vec3 piece(vec2 p,vec2 D,float g,vec3 V,out float ri,out vec3 em){V.z=max(V.z,.08);float prof=3.+g*2.;vec3 lo=vec3(-.9-g,-1.,0.),hi=vec3(D.x+1.4,D.y+.35,prof);vec3 t=vec3(V.x>0.?(hi.x-p.x)/V.x:(lo.x-p.x)/min(V.x,-1e-3),V.y>0.?(hi.y-p.y)/max(V.y,1e-3):(lo.y-p.y)/min(V.y,-1e-3),prof/V.z);if(abs(V.x)<1e-3)t.x=1e3;float m=min(t.x,min(t.y,t.z));vec3 q=vec3(p,0.)+V*m;
 vec3 mu=mix(vec3(.62,.56,.47),mix(vec3(.45,.55,.56),vec3(.68,.45,.33),fract(g*23.)),.55*fract(g*7.));vec3 c=m==t.y?(V.y>0.?vec3(.78):vec3(.27,.17,.1)):mu;if(m==t.z){float ar=step(.25,fract(g*3.7))*step(abs(q.x-D.x*.3),.55)*step(q.y,.95);c=mix(c,vec3(.2,.13,.08),ar);float ta=step(abs(q.x-D.x*.75),.35)*step(abs(q.y-1.25),.26);c=mix(c,vec3(.2+.5*fract(g*11.),.3,.35),ta);}
 float lum=exp(-q.z*.42);vec3 inx=c*(.05+.3*lum);em=c*(.55+.5*(1.-abs(q.y/D.y-.6)));
 vec2 r=p+V.xy/V.z*.14;float ty=fract(g*91.),pl=.82+.18*sin(r.x*46.+sin(r.x*9.+g*40.)*2.),cv=0.;vec3 cc=mix(vec3(.86,.85,.8),vec3(.8,.72,.6),fract(g*5.));if(ty<.42)cv=.78;else if(ty<.72){float o=D.x*(.16+.14*fract(g*57.));cv=step(r.x,o)+step(D.x-o,r.x);if(ty>.6)cc=mix(vec3(.55,.2,.16),vec3(.25,.38,.45),fract(g*17.));}else if(ty<.8)cv=step(D.y*.45,r.y)*.9;cv=min(cv,1.);ri=cv;em=mix(em,cc*.75,cv*.85);return mix(inx,cc*pl*.72,cv);}
/* enduit : grain, taches, coulures */
vec3 mine(vec3 c,vec3 W,float mt,float ds,out float gr){float al=W.x;vec2 q=vec2(al,W.y);float d=texture2D(tDet,q*.9).g*.55+texture2D(tDet,q*.21).g*.45;gr=d;vec3 o=c*(1.+(d/.81-1.)*1.25);float co=nP(vec2(al*2.1,W.y*.14))*.6+nP(vec2(al*6.5,W.y*.35+9.))*.4,ta=nP(vec2(al*.33,W.y*.27+3.));o*=1.-.16*smoothstep(.5,.85,co)-.12*smoothstep(.48,.85,ta);o=mix(o,o*vec3(.93,.95,.86),smoothstep(.55,.9,nP(vec2(al*.2,W.y*.5))));return o;}
vec3 granit(vec3 c,vec3 W){vec2 q=vec2(W.x,W.y+W.z*.3);float s=nP(q*70.)*.5+nP(q*160.)*.5,f=1./(1.+length(fwidth(q))*90.);float l=nP(q*.9);return c*(1.+(s-.5)*.7*f)*(.84+.3*l);}
`;
const matU = s => Object.assign(s.uniforms, { tDet: FACDET, tRel: FACREL, tPie: { value: pierre.map }, tPieN: { value: pierre.normalMap }, mouil: MOUIL, nuitF: FACU.nuitF, tPan: PRC.tP, tVu: PRC.tV });
/* ---- le mur (loin : tout est peint ; près : mur percé, seules la matière et les salissures restent) ---- */
const murPr = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: 0 }); murPr.customProgramCacheKey = () => 'proc-mur1';
murPr.onBeforeCompile = s => { matU(s);
  s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec2 aS;attribute float aP;varying vec2 vS;flat varying float vP;varying vec3 vW3;uniform sampler2D tVu;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vS=aS;vP=aP;vW3=position;if(aP>0.){int i_=int(aP+.5)-1;if(texelFetch(tVu,ivec2(i_&255,i_>>8),0).r>.5)transformed=vec3(0.,-9e4,0.);}`);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vS;flat varying float vP;varying vec3 vW3;uniform highp sampler2D tPan;${G_COMMUN}
float tr(float x,float a,float b,float w){return clamp((min(x+w*.5,b)-max(x-w*.5,a))/w,0.,1.);}
vec3 cP(float v){return vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.;}
float gV,rG;vec3 eV;vec2 nB;`).replace('#include <map_fragment>', `gV=0.;eV=vec3(0.);rG=.93;nB=vec2(0.);float ds=distance(vW3,cameraPosition);vec3 Nm=inverseTransformDirection(normalize(vNormal),viewMatrix);vec3 Wm=vec3(dot(vW3.xz,normalize(vec2(-Nm.z,Nm.x)+1e-5)),vW3.y,0.);
{int id=int(abs(vP)+.5)-1;bool loin=vP>0.;ivec2 o=ivec2((id%204)*5,id/204);vec4 a=texelFetch(tPan,o,0),b=texelFetch(tPan,o+ivec2(1,0),0),c=texelFetch(tPan,o+ivec2(2,0),0),d=texelFetch(tPan,o+ivec2(3,0),0),e=texelFetch(tPan,o+ivec2(4,0),0);
float s=vS.x,y=vS.y,n=a.y,bw=a.z,mar=a.w,gh=b.x,fh=b.y,nf=b.z,h=b.w,ww=c.x,wh=c.y,si=c.z;int seed=int(c.w),fl=int(d.z);float enc=e.x,occ=e.y,mt=e.w,W=mar*2.+n*bw;vec2 fw=max(fwidth(vS),vec2(.002));vec3 base=vColor.rgb,ct=cP(d.x),cv=cP(d.y);float gr=.8;vec3 col;bool plat=y>500.;
if(plat){col=mine(base,Wm,0.,ds,gr);}else{
 if(mt>.5&&mt<1.5){vec2 q=Wm.xy*.3;vec3 p=texture2D(tPie,q).rgb;col=p*mix(vec3(.85),base,.35)*1.05;nB=(texture2D(tPieN,q).xy*2.-1.)*1.1;gr=.8;}
 else{col=mine(base,Wm,mt,ds,gr);if(mt>1.5&&y>gh){float jy=mod(y-gh,fh),jx=mod(s-mar,bw);float j=max(tr(jy,0.,.025,fw.y),tr(jx,0.,.02,fw.x));col*=1.-.35*j;}}
 /* soubassement de granit, traces au pied, ombre sous la corniche */
 if((fl&8)!=0){float g=tr(y,-30.,.62,fw.y);vec3 gp=granit(ct*.82,Wm);float jx=tr(mod(s,.9),0.,.015,fw.x);col=mix(col,gp*(1.-.4*jx),g);}
 col*=mix(.74,1.,smoothstep(-.2,1.5,y+nP(vec2(s*1.7,3.))*.7));col*=mix(.72,1.,smoothstep(0.,.9,h-y))*mix(.9,1.,smoothstep(0.,2.5,h-y));
 /* bandeaux et chaînes d'angle */
 if(loin){float bd=0.;if((fl&32)!=0)bd=tr(y,gh-.26,gh,fw.y);if((fl&16)!=0&&nf>0.){float q=mod(y-gh,fh);if(y>gh+.5&&y<h-.8)bd=max(bd,tr(q,0.,.14,fw.y));}col=mix(col,granit(ct,Wm),bd);
  float al=step(.5,fract(y/.62)),qa=(fl&2)!=0?tr(s,-1.,mix(.3,.46,al),fw.x):0.,qb=(fl&4)!=0?tr(W-s,-1.,mix(.3,.46,al),fw.x):0.;float qq=max(qa,qb);col=mix(col,granit(ct,Wm)*(1.-.3*tr(mod(y,.31),0.,.02,fw.y)),qq);}
 /* fenêtres */
 float f=floor((y-gh)/fh),y0=gh+f*fh;if(y<gh){f=-1.;y0=0.;}float bi=floor((s-mar)/bw);bool ok=n>.5&&bi>=0.&&bi<n&&f<nf&&(f>=0.||(fl&1)==0)&&(fl&64)==0;int B=int(bi),F=int(f);int nfi=int(nf),bal=int(d.w);
 if(ok){float oh=wh,os=si,ow=ww;bool porte=false,pf=false,bc=false;int mot=int(a.x/16.);if(f<0.){if(gh<2.4)ok=false;if(B==int(e.z)){porte=true;ow=min(1.15,bw-.5);os=0.;oh=2.35;}else{if(occ>1.)ok=false;os=1.;oh=min(1.45,gh-1.5);}}
  else{if(y0<occ-.5)ok=false;if((fl>>8>>min(B,14)&1)!=0&&F<nfi-(nfi>3?1:0))ok=false;bc=(bal==1&&F==0)||(bal==2&&F==nfi-1)||(bal==3&&B%2==0);pf=mot==1||(mot==2&&B%2==0)||bc;if(pf){oh=si+wh-.1;os=.1;}}
  float lx=s-mar-(bi+.5)*bw,ly=y-y0;
  /* coulures sous les appuis */
  {float u=ly-os;float below=smoothstep(-1.5,-.02,u)*step(u,0.);float ed=exp(-pow((abs(lx)-ow*.5-.03)*7.,2.));float st=nP(vec2(s*9.,f*3.+1.));if(ok&&!porte&&!pf)col*=1.-below*(.3*ed*(.4+st)+.09*step(abs(lx),ow*.5)*st);}
  if(ok&&loin){float x0=-ow*.5,x1=ow*.5,gx=max(fw.x,.004),gy=max(fw.y,.004);float H1=floor(hu(seed,B,F)*255.)/255.;
   float ho=tr(lx,x0,x1,gx)*tr(ly,os,os+oh,gy),ec=max(tr(lx,x0-enc,x1+enc,gx)*tr(ly,os-.1,os+oh+enc*1.1,gy)-ho,0.);col=mix(col,granit(ct,Wm)*1.03,ec);
   if(!porte&&int(mod(a.x,16.))!=3)col*=1.-.35*tr(ly,os-.2,os-.1,gy)*tr(lx,x0-enc,x1+enc,gx);
   if(ho>.001){vec3 N=normalize(vNormal);vec3 Nw=inverseTransformDirection(N,viewMatrix),T=vec3(-Nw.z,0.,Nw.x),V=normalize(vW3-cameraPosition);vec3 vt=vec3(dot(V,T),V.y,max(-dot(V,Nw),.06));float pr=.2;vec2 pg=vec2(lx,ly)+vt.xy/vt.z*pr;bool tab=pg.x<x0||pg.x>x1||pg.y<os||pg.y>os+oh;vec3 k;float vi=0.;
    if(porte){vec3 cp=cv;float pa=max(tr(abs(lx),.02,.06,gx),tr(mod(ly,1.1),.1,.16,gy))*.3;k=cp*(1.-pa)*.8;if(ly>2.02){k=vec3(.04);vi=.7;}}
    else{float ri;vec3 em;k=piece(vec2(lx-x0,ly-os),vec2(ow,oh),floor(hu(seed,B,F+40)*255.)/255.,vt,ri,em);vi=1.;float fr=max(max(tr(abs(lx),ow*.5-.075,9.,gx),tr(abs(lx),-.05,.05,gx)),max(tr(ly-os,-1.,.09,gy),tr(ly-os,oh-.075,9.,gy)));k=mix(k,vec3(.8),fr);vi=1.-fr;
     float lit=step(.58,H1);float vr=(fl&128)!=0?max(0.,hu(seed,B,F*3+5)-.62)*2.1:0.;float vo=vr>0.?tr(ly,os+oh*(1.-min(vr,1.)),99.,gy):0.;k=mix(k,cv*(.8+.2*step(.5,fract(ly/.05)))*.75,vo);vi*=1.-vo;eV=em*lit*vi*nuitF*(.35+.9*fract(H1*71.));}
    if(tab){k=base*.5;vi=0.;eV=vec3(0.);}k*=mix(.55,1.,smoothstep(0.,.5,os+oh-ly));col=mix(col,k,ho);gV=vi*ho;eV*=ho;}
   if((fl&4096*8)!=0&&f>=0.&&!pf){float sv=tr(abs(lx),ow*.5+enc*.4,ow*.97+enc*.4,gx)*tr(ly,os-.02,os+oh+.02,gy);col=mix(col,cv*(.72+.28*mix(step(.45,fract(ly/.07)),.6,clamp(gy/.06,0.,1.))),sv);}
   if(pf&&!porte){float rx=bc&&bal<3?bw*.5:ow*.5+.05,lis=tr(ly,1.,1.06,gy)+tr(ly,.12,.16,gy);float ba=mix(step(.84,fract(lx/.115)),.17,clamp(gx/.05,0.,1.))*tr(ly,.12,1.,gy);float g=min(1.,lis+ba)*step(abs(lx),rx);if(bal==3){col=mix(col,cP(d.x),tr(ly,.05,1.05,gy)*step(abs(lx),ow*.5+.3));g=0.;}col=mix(col,vec3(.03),g*.85);gV*=1.-g;if(bc){col=mix(col,ct*.9,tr(ly,-.02,.1,gy));col*=1.-.45*tr(ly,-.5,-.02,gy);}}
  }}
}
col=mix(col,col*.68,mouil*(1.-gV));diffuseColor.rgb=max(col,0.);rG=mix(mix(.93,.55,mouil),.05,gV);}`)
    .replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rG;')
    .replace('#include <normal_fragment_maps>', `{vec3 Nw=inverseTransformDirection(normal,viewMatrix),T=vec3(-Nw.z,0.,Nw.x);float pr=1./(1.+ds*.04);vec2 q=vec2(dot(vW3.xz,normalize(T.xz+1e-5)),vW3.y);vec2 b=((texture2D(tRel,q*.9).xy*2.-1.)*.75+nB)*pr*(1.-gV);normal=normalize((viewMatrix*vec4(normalize(Nw+T*b.x+vec3(0.,1.,0.)*b.y),0.)).xyz);}`)
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=eV*vec3(1.,.78,.5);')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=gV>.6?.75:1.;')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor=mix(material.specularColor,vec3(.085),gV);'); };
/* ---- les détails en relief : une seule matière, le numéro dit laquelle ---- */
const M_E = 0, M_G = 1, M_F = 2, M_P = 3, M_V = 4, M_Z = 5, M_R = 6, M_L = 7, M_B = 8, M_H = 9;
const detPr = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, metalness: 0 }); detPr.customProgramCacheKey = () => 'proc-det1';
detPr.onBeforeCompile = s => { matU(s);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM,aV;flat varying vec2 vM;varying vec2 vU;flat varying vec4 vV;varying vec3 vW3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=vec2(floor(aM.z*255.+.5),aM.w);vU=aM.xy;vV=aV;vW3=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nflat varying vec2 vM;varying vec2 vU;flat varying vec4 vV;varying vec3 vW3;${G_COMMUN}float gV,rG,mG;vec3 eV;float nY;`)
    .replace('#include <map_fragment>', `int m=int(vM.x);gV=0.;eV=vec3(0.);mG=0.;nY=0.;rG=.9;float gr;float ds=distance(vW3,cameraPosition);vec3 Nm=inverseTransformDirection(normalize(vNormal),viewMatrix);vec3 Wm=abs(Nm.y)>.7?vW3.xzy:vec3(dot(vW3.xz,normalize(vec2(-Nm.z,Nm.x)+1e-5)),vW3.y,dot(vW3.xz,Nm.xz));vec3 col=vColor.rgb;
if(m==0)col=mine(col,Wm,0.,ds,gr);else if(m==1){col=granit(col,Wm);rG=.85;}else if(m==2){rG=.42;mG=.35;}else if(m==3){rG=.38;col*=.94+.06*nP(vW3.xy*9.);}
else if(m==5){rG=.5;mG=.55;col*=.8+.35*nP(Wm.xy*2.);}
else if(m==6||m==7){float p=m==6?.055:.062,u=fract(vW3.y/p),k=clamp(1.-fwidth(vW3.y)/p*1.6,0.,1.);nY=(m==6?(u-.5)*1.5:.9*(u-.25))*k;col*=mix(.8,mix(1.,.38,smoothstep(.72,.98,u)),k);rG=.6;}
else if(m==8){vec2 q=Wm.xy;col*=.8+.4*nP(vec2(q.x*40.,q.y*2.5));rG=.45;}else if(m==9){col*=.55+.9*nP(vW3.xz*31.+vW3.y*23.);}
else if(m==4){vec3 N=normalize(vNormal),Nw=inverseTransformDirection(N,viewMatrix),T=vec3(-Nw.z,0.,Nw.x),V=normalize(vW3-cameraPosition);vec2 D=vV.xy*5.1;float ri;vec3 em;col=piece(vU*D,D,vV.z,vec3(dot(V,T),V.y,-dot(V,Nw)),ri,em);gV=1.;rG=.05;eV=em*step(.58,vV.w)*nuitF*(.35+.9*fract(vV.w*71.));col*=mix(.55,1.,smoothstep(0.,.3,1.-vU.y));}
diffuseColor.rgb=mix(col,col*.7,mouil*(1.-gV)*step(float(m),1.5));if(m<2)rG=mix(rG,.5,mouil);`)
    .replace('#include <color_fragment>', '').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rG;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=mG;')
    .replace('#include <normal_fragment_maps>', `if(nY!=0.)normal=normalize(normal+(viewMatrix*vec4(0.,1.,0.,0.)).xyz*nY);if(m==0){vec2 b=(texture2D(tRel,vec2(vW3.x+vW3.z,vW3.y)*.9).xy*2.-1.)*.6/(1.+ds*.04);normal=normalize(normal+(viewMatrix*vec4(b.x,b.y,b.x,0.)).xyz);}if(gV>.5)normal=normalize(normal+(viewMatrix*vec4((vV.w-.5)*.03,(vV.z-.5)*.03,(vV.z-.5)*.03,0.)).xyz);`)
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=eV*vec3(1.,.78,.5);')
    .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=gV>.6?.75:1.;')
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nif(gV>.5)material.specularColor=vec3(.085);'); };

/* ---- géométrie compacte, avec index ---- */
class Tas {
  constructor(det) { this.det = det; this.nv = 0; this.ni = 0; this.al(2048); }
  al(n) { const c = (T, k, o) => { const a = new T(n * k); if (o) a.set(o); return a; }; this.cap = n; this.p = c(Float32Array, 3, this.p); this.n = c(Int8Array, 4, this.n); this.c = c(Uint8Array, 4, this.c); if (this.det) { this.m = c(Uint8Array, 4, this.m); this.v = c(Uint8Array, 4, this.v); } else { this.s = c(Float32Array, 2, this.s); this.id = c(Float32Array, 1, this.id); } this.i = c(Uint32Array, 2, this.i); }
  geo() { const g = new THREE.BufferGeometry(), A = (n, a, k, z) => { const t = new THREE.BufferAttribute(a.slice(0, this.nv * k), k, z); t.onUpload(oublie0); g.setAttribute(n, t); }; A('position', this.p, 3); g.computeBoundingSphere(); A('normal', this.n, 4, true); A('color', this.c, 4, true); if (this.det) { A('aM', this.m, 4, true); A('aV', this.v, 4, true); } else { A('aS', this.s, 2); A('aP', this.id, 1); } const ix = new THREE.BufferAttribute(this.i.slice(0, this.ni), 1); ix.onUpload(oublie0); g.setIndex(ix); return g; }
}
const oublie0 = function () { if (VILLE_C || !LEGER) this.array = this.array.subarray ? new this.array.constructor(0) : this.array; };
/* repère d'un pan : s le long du mur, y depuis y0, o vers la rue */
class Plume {
  constructor(P, t, mur, fin) { this.fin = fin; this.P = P; this.t = t; this.mr = mur; }
  q(t, a, b, c, d, n, col) { const P = this.P; if (t.nv + 4 > t.cap) t.al(t.cap * 2); let v = t.nv, j = 0; const wx = P.ux * n[0] + P.nx * n[2], wz = P.uz * n[0] + P.nz * n[2]; for (const e of [a, b, c, d]) { const k = v + j++; t.p[k * 3] = P.A[0] + P.ux * e[0] + P.nx * e[2]; t.p[k * 3 + 1] = P.y0 + e[1]; t.p[k * 3 + 2] = P.A[1] + P.uz * e[0] + P.nz * e[2]; t.n[k * 4] = wx * 127; t.n[k * 4 + 1] = n[1] * 127; t.n[k * 4 + 2] = wz * 127; const l = e[3] ?? 1; t.c[k * 4] = Math.min(255, col[0] * 255 * l); t.c[k * 4 + 1] = Math.min(255, col[1] * 255 * l); t.c[k * 4 + 2] = Math.min(255, col[2] * 255 * l); t.c[k * 4 + 3] = 255; } const i = t.ni, I = t.i; I[i] = v; I[i + 1] = v + 2; I[i + 2] = v + 1; I[i + 3] = v; I[i + 4] = v + 3; I[i + 5] = v + 2; t.ni += 6; t.nv += 4; return v; }
  /* morceau de mur plein */
  m(s0, s1, y0, y1, o = 0, far) { if (s1 - s0 < .003 || y1 - y0 < .003) return; const t = this.mr, v = this.q(t, [s0, y0, o], [s1, y0, o], [s1, y1, o], [s0, y1, o], [0, 0, 1], this.P.rc ||= rvb(this.P.col)); const S = [s0, y0, s1, y0, s1, y1, s0, y1]; for (let i = 0; i < 8; i++) t.s[v * 2 + i] = S[i]; const id = (this.P.id + 1) * (far ? 1 : -1); for (let i = 0; i < 4; i++) t.id[v + i] = id; }
  d(a, b, c, d, n, mt, col, uv, V) { const t = this.t, v = this.q(t, a, b, c, d, n, col); for (let i = 0; i < 4; i++) { const k = (v + i) * 4; t.m[k] = uv ? uv[i * 2] * 255 : 0; t.m[k + 1] = uv ? uv[i * 2 + 1] * 255 : 0; t.m[k + 2] = mt; t.v[k] = V ? V[0] : 0; t.v[k + 1] = V ? V[1] : 0; t.v[k + 2] = V ? V[2] : 0; t.v[k + 3] = V ? V[3] : 0; } }
  /* boîte : f = faces (1 devant, 2 gauche, 4 droite, 8 dessus, 16 dessous) */
  b(s0, s1, y0, y1, o0, o1, mt, col, f = 31) { if (!this.fin && f === 31 && s1 - s0 > .5) f = 25;
    if (f & 1) this.d([s0, y0, o1], [s1, y0, o1], [s1, y1, o1], [s0, y1, o1], [0, 0, 1], mt, col);
    if (f & 2) this.d([s0, y0, o0, .7], [s0, y0, o1], [s0, y1, o1], [s0, y1, o0, .7], [-1, 0, 0], mt, col);
    if (f & 4) this.d([s1, y0, o1], [s1, y0, o0, .7], [s1, y1, o0, .7], [s1, y1, o1], [1, 0, 0], mt, col);
    if (f & 8) this.d([s0, y1, o1], [s1, y1, o1], [s1, y1, o0, .8], [s0, y1, o0, .8], [0, 1, 0], mt, col);
    if (f & 16) this.d([s0, y0, o0, .6], [s1, y0, o0, .6], [s1, y0, o1, .8], [s0, y0, o1, .8], [0, -1, 0], mt, col);
  }
}
/* ---- pièces du vocabulaire ---- */
const BLANP = rvb('#e9e9e4');
function fenetre(L, P, x0, x1, y0, y1, pr, b, f, fin, O) {
  const cf = P.rf ||= rvb(P.cf), w = x1 - x0, h = y1 - y0, o = -pr, e = .07, g = hu(P.seed, b, f + 40), lt = hu(P.seed, b, f), V = [w / 5.1 * 255, h / 5.1 * 255, g * 255, lt * 255];
  L.d([x0, y0, o], [x1, y0, o], [x1, y1, o], [x0, y1, o], [0, 0, 1], M_V, BLANP, [0, 0, 1, 0, 1, 1, 0, 1], V);
  const op = o + .035, ff = fin ? 31 : 1, B = (a, c, d, q, z = op) => L.b(a, c, d, q, o, z, M_P, cf, ff);
  B(x0, x0 + e, y0, y1); B(x1 - e, x1, y0, y1); B(x0 + e, x1 - e, y0, y0 + e); B(x0 + e, x1 - e, y1 - e, y1);
  const nv = w > 1.75 ? 3 : 2, im = P.k === 1 || P.k === 2; for (let i = 1; i < nv; i++) { const c = x0 + w * i / nv; B(c - .045, c + .045, y0 + e, y1 - e, op + .012); }
  if (im && h > 1.5) { const t = y1 - .48; B(x0 + e, x1 - e, t - .035, t + .035, op + .006); if (fin) for (let i = 0; i < nv; i++) { const a = x0 + w * i / nv, c = x0 + w * (i + 1) / nv; for (let y = y0 + .55; y < t - .25; y += .55) L.b(a + .04, c - .04, y - .012, y + .012, o, o + .02, M_P, cf, 25); } }
  if (fin) { const c = x0 + w / nv; L.b(c - .01, c + .01, y0 + h * .42, y0 + h * .42 + .1, op, op + .05, M_F, [.5, .5, .5], 31); }
}
function gardeCorps(L, P, x0, x1, y, o, fin, cotes, hh = 1.0) {
  const c = P.rfe ||= rvb(P.fer), z = o + .035; L.b(x0, x1, y + hh - .045, y + hh, o, z + .01, M_F, c, 31); L.b(x0, x1, y + .1, y + .13, o, z, M_F, c, fin ? 31 : 1); const m = P.k === 1 || P.k === 2; if (m) L.b(x0, x1, y + hh - .2, y + hh - .175, o, z, M_F, c, fin ? 25 : 1);
  const w = x1 - x0, n = Math.max(2, Math.round(w / .115)); for (let i = 1; i < n; i++) { const x = x0 + w * i / n; if (fin) L.b(x - .008, x + .008, y + .13, y + hh - .045, o + .008, o + .026, M_F, c, 7); else L.d([x - .009, y + .13, o + .02], [x + .009, y + .13, o + .02], [x + .009, y + hh - .04, o + .02], [x - .009, y + hh - .04, o + .02], [0, 0, 1], M_F, c);
    if (fin && m && i % 2) { const r = .036, yy = y + .42; L.d([x - r, yy, o + .03], [x, yy - r * 1.6, o + .03], [x + r, yy, o + .03], [x, yy + r * 1.6, o + .03], [0, 0, 1], M_F, c); } }
  if (cotes) for (const x of [x0, x1]) { L.b(x - .02, x + .02, y + hh - .045, y + hh, .0, o, M_F, c, 30); L.b(x - .015, x + .015, y + .1, y + .13, 0, o, M_F, c, 6); const k = Math.round(o / .115); for (let i = 0; i < k; i++) { const q = o * (i + .5) / k; L.b(x - .008, x + .008, y + .13, y + hh - .045, q - .008, q + .008, M_F, c, fin ? 7 : 6); } }
}
function balcon(L, P, x0, x1, y, pf, fin, plein) {
  const ct = P.rt; L.b(x0, x1, y - .16, y, 0, pf, M_E, ct, 31); L.b(x0 - .03, x1 + .03, y - .05, y + .01, 0, pf + .03, M_E, ct, 31);
  if (P.k === 1 || P.k === 2) for (let n = Math.max(2, Math.round((x1 - x0) / 1.5)), i = 0; i < n; i++) { const c = lerp(x0 + .2, x1 - .2, i / (n - 1)); for (const [a, b, d] of [[.16, .34, .55], [.34, .5, .3], [.5, .62, .14]]) L.b(c - .08, c + .08, y - b, y - a, 0, pf * d + .05, M_G, ct, 31); }
  if (plein) { const c = P.rc2 ||= rvb(P.cp2 || '#c9ccca'); L.b(x0, x1, y + .06, y + .98, pf - .06, pf, M_P, c, 31); L.b(x0, x1, y + .98, y + 1.03, pf - .07, pf + .02, M_F, rvb('#8b9192'), 31); L.b(x0, x0 + .04, y + .06, y + .98, 0, pf, M_P, c, 14); L.b(x1 - .04, x1, y + .06, y + .98, 0, pf, M_P, c, 14); }
  else gardeCorps(L, P, x0 + .03, x1 - .03, y, pf - .05, fin, 1);
}
function jardiniere(L, P, x0, x1, y, o, g) { L.b(x0, x1, y, y + .17, o, o + .18, M_E, rvb(g < .5 ? '#a35a3a' : '#4b5254'), 31); const n = Math.round((x1 - x0) / .16); for (let i = 0; i < n; i++) { const a = hu(i, g * 999 | 0, 2), x = lerp(x0 + .07, x1 - .07, i / Math.max(1, n - 1)), r = .07 + a * .05, c = rvb(a < .3 ? '#b8404a' : a < .45 ? '#e0b848' : '#4d7340'); L.b(x - r, x + r, y + .15, y + .22 + a * .16, o + .09 - r, o + .09 + r, M_H, c, 15); } }
function porteRue(L, P, x0, x1, y0, h, pr, fin) {
  const c = P.rp ||= rvb(P.cp), o = -pr, w = x1 - x0, y1 = y0 + h, t = y0 + 2.02, V = [w / 5.1 * 255, .07 * 255, 40, 200]; L.b(x0, x1, y0, t, o - .02, o, M_B, c, 1); L.d([x0, t, o], [x1, t, o], [x1, y1, o], [x0, y1, o], [0, 0, 1], M_V, BLANP, [0, 0, 1, 0, 1, 1, 0, 1], V); L.b(x0, x1, t - .03, t + .04, o, o + .04, M_B, c, 31); L.b(x0, x0 + .05, y0, y1, o, o + .04, M_B, c, 7); L.b(x1 - .05, x1, y0, y1, o, o + .04, M_B, c, 7);
  const k = w > 1 ? 2 : 1; for (let i = 0; i < k; i++) { const a = x0 + .06 + (w - .12) * i / k + .05, b = x0 + .06 + (w - .12) * (i + 1) / k - .05; for (const [u, v] of [[.15, .72], [.86, 1.9]]) { L.b(a, b, y0 + u, y0 + v, o, o + .018, M_B, c, 31); if (fin) L.b(a + .06, b - .06, y0 + u + .06, y0 + v - .06, o + .018, o + .034, M_B, c, 31); } } if (k > 1) L.b(x0 + w / 2 - .015, x0 + w / 2 + .015, y0, t, o, o + .03, M_B, c, 7);
  L.b(x0 + w / 2 + .05, x0 + w / 2 + .08, y0 + .92, y0 + 1.12, o + .02, o + .07, M_Z, [.75, .6, .3], 31); L.b(x0 - .05, x1 + .05, y0 - .5, y0 + .02, -pr, .12, M_G, P.rt, 31); L.b(x1 + P.enc + .12, x1 + P.enc + .24, y0 + 1.2, y0 + 1.5, 0, .03, M_Z, [.6, .6, .58], 31);
}
/* corniche moulurée : un profil tiré le long du mur, qui tourne aux angles */
function moulure(L, P, y, pro, mt, col, e0, e1) { for (let i = 1; i < pro.length; i++) { const [o0, a] = pro[i - 1], [o1, b] = pro[i], dy = b - a, d = o1 - o0, l = Math.hypot(dy, d) || 1, s = (o, k) => k ? P.w + (e1 ? o : 0) : -(e0 ? o : 0); L.d([s(o0, 0), y + a, o0, .85], [s(o0, 1), y + a, o0, .85], [s(o1, 1), y + b, o1], [s(o1, 0), y + b, o1], [0, -d / l, dy / l], mt, col); } for (const k of [0, 1]) if (!(k ? e1 : e0)) for (let i = 1; i < pro.length; i++) { const [o0, a] = pro[i - 1], [o1, b] = pro[i], x = k ? P.w : 0; if (b - a < .005) continue; const A = [x, y + a, 0], B = [x, y + a, o0], C = [x, y + b, o1], D = [x, y + b, 0]; k ? L.d(B, A, D, C, [1, 0, 0], mt, col) : L.d(A, B, C, D, [-1, 0, 0], mt, col); } }
/* ---- une façade complète, de près ---- */
function modele(P, t, mr, fin) {
  const L = new Plume(P, t, mr, fin), { w, h, n, bw, mar, gh, fh, nf, enc, k } = P, rc = P.rc ||= rvb(P.col), rt = P.rt ||= rvb(P.ct), bas = P.ym - P.y0, mtT = k === 1 || k === 4 || k === 0 && P.mt === 1 ? M_G : M_E, pr = k === 3 ? .16 : k === 1 ? .26 : .22;
  const rang = (f, yb, yh) => { /* une rangée de mur percée */
    const O = []; for (let b = 0; b < n; b++) { const o = ouvre(P, b, f); if (o) { const c = mar + (b + .5) * bw, y = (f < 0 ? 0 : gh + f * fh) + (o.porte ? P.dy || 0 : 0); O.push({ ...o, b, x0: c - o.w / 2, x1: c + o.w / 2, y0: y + o.s, y1: Math.min(y + o.s + o.h, yh - .05) }); } }
    if (!O.length) { L.m(0, w, yb, yh); return O; }
    /* entre deux fenêtres un trumeau plein, puis allège et linteau de chaque travée */
    let s = 0; for (const o of O) { L.m(s, o.x0, yb, yh); L.m(o.x0, o.x1, yb, o.y0); L.m(o.x0, o.x1, o.y1, yh); s = o.x1; } L.m(s, w, yb, yh); return O;
  };
  const R = [[-1, bas, nf ? gh : h]]; for (let f = 0; f < nf; f++) R.push([f, gh + f * fh, f === nf - 1 ? h : gh + (f + 1) * fh]);
  for (const [f, yb, yh] of R) { if (f < 0 && P.sous) continue; for (const o of rang(f, yb, yh)) { const { x0, x1, y0, y1, b } = o, pp = o.porte ? .3 : pr, c = rc, B = -pp;
    L.d([x0, y0, 0], [x0, y0, B, .6], [x0, y1, B, .5], [x0, y1, 0, .85], [1, 0, 0], M_E, c); L.d([x1, y0, B, .6], [x1, y0, 0], [x1, y1, 0, .85], [x1, y1, B, .5], [-1, 0, 0], M_E, c); L.d([x0, y1, B, .5], [x1, y1, B, .5], [x1, y1, 0, .8], [x0, y1, 0, .8], [0, -1, 0], M_E, c); if (!o.porte) L.d([x0, y0, 0], [x1, y0, 0], [x1, y0, B, .7], [x0, y0, B, .7], [0, 1, 0], mtT, rt);
    if (o.porte) porteRue(L, P, x0, x1, y0, y1 - y0, pp, fin); else fenetre(L, P, x0, x1, y0, y1, pp, b, f, fin, o);
    /* encadrement : pierres de taille alternées (vieux Brest) ou cadre de béton (reconstruction) */
    if (k !== 3) { const e = enc, z = k === 1 || k === 4 ? .025 : .06; if ((k === 1 || k === 4) && fin) { const m = Math.max(3, Math.round((y1 - y0) / .36)); for (let i = 0; i < m; i++) { const a = lerp(y0 - .1, y1, i / m), d = lerp(y0 - .1, y1, (i + 1) / m) - .012, q = i % 2 ? e : e * 1.45, t = .88 + hu(P.seed, b * 9 + i, f) * .24, cc = rt.map(v => v * t); L.b(x0 - q, x0, a, d, 0, z, M_G, cc, 31); L.b(x1, x1 + q, a, d, 0, z, M_G, cc, 31); } } else { L.b(x0 - e, x0, y0 - (o.porte ? 0 : .1), y1, 0, z, mtT, rt, 7); L.b(x1, x1 + e, y0 - (o.porte ? 0 : .1), y1, 0, z, mtT, rt, 7); }
      const lh = k === 1 ? .26 : k === 4 ? .22 : e; L.b(x0 - e * 1.2, x1 + e * 1.2, y1, Math.min(y1 + lh, yh - .02), 0, z + .01, mtT, rt, 31); if (k === 1) { L.b((x0 + x1) / 2 - .1, (x0 + x1) / 2 + .1, y1 - .02, y1 + lh + .05, 0, z + .05, M_G, rt, 31); if (f >= 0 && P.quo) { L.b(x0 - e * 1.3, x1 + e * 1.3, y1 + lh, y1 + lh + .07, 0, .11, M_G, rt, 31); } } }
    if (!o.porte && !o.bal) L.b(x0 - enc - .03, x1 + enc + .03, y0 - (k === 3 ? .05 : .11), y0 - .001, 0, k === 3 ? .05 : .1, mtT, rt, 31);
    /* volets */
    if (P.vol === 1 && !o.porte) { const g = Math.min(1, voletDe(P, b, f)), cv = P.rv0 ||= rvb(k === 3 ? '#d6d8d6' : '#e2dfd6'); if (k !== 3) L.b(x0, x1, y1 - .16, y1, -pp, -pp + .12, M_P, cv, 17); if (g > 0) L.d([x0 + .01, lerp(y1, y0, g), -pp + .07], [x1 - .01, lerp(y1, y0, g), -pp + .07], [x1 - .01, y1, -pp + .07, .7], [x0 + .01, y1, -pp + .07, .7], [0, 0, 1], M_R, cv); }
    if (P.vol === 2 && !o.porte && !o.bal && !(o.rdc && k === 1)) { const cv = P.rv ||= rvb(P.cv), v = o.w / 2, ferme = hu(P.seed, b, f * 5 + 9) < .1; for (const c of [0, 1]) { const a = ferme ? (c ? (x0 + x1) / 2 + .004 : x0 + .005) : c ? x1 + enc * .35 : x0 - enc * .35 - v, z0 = ferme ? -.06 : .065, z = z0 + .035; L.b(a, a + v, y0, y1, z0, z, M_L, cv, 31); const m = .065; L.b(a, a + m, y0, y1, z, z + .012, M_P, cv, fin ? 7 : 1); L.b(a + v - m, a + v, y0, y1, z, z + .012, M_P, cv, fin ? 7 : 1); for (const y of [y0, (y0 + y1) / 2 - .03, y1 - m]) L.b(a + m, a + v - m, y, y + m, z, z + .012, M_P, cv, fin ? 25 : 1); } }
    if (o.pf && !o.bal) gardeCorps(L, P, x0 - .03, x1 + .03, y0, .03, fin, 0, .98); if (f < 0 && !o.porte && k === 1 && hu(P.seed, b, 77) < .5) { const fe = P.rfe ||= rvb(P.fer); for (let x = x0 + .1; x < x1 - .05; x += .14) L.b(x - .01, x + .01, y0, y1, -.05, -.03, M_F, fe, 7); for (const y of [y0 + .2, y1 - .25]) L.b(x0, x1, y, y + .03, -.055, -.025, M_F, fe, 25); }
    if (fin && f >= 0 && !o.porte && !P.sous && hu(P.seed, b, f + 200) < (o.bal ? .6 : .34)) o.bal ? jardiniere(L, P, x0 + .1, x0 + .9, y0 + .02, .25, hu(P.seed, b, f)) : o.pf ? 0 : jardiniere(L, P, x0 + .05, x1 - .05, y0, -.1, hu(P.seed, b, f));
    if (o.bal && P.bal === 3) balcon(L, P, Math.max(.05, x0 - .55), Math.min(w - .05, x1 + .55), y0 - .1, 1.15, fin, 1); } }
  for (const [m, f] of [[1, 0], [2, nf - 1]]) if (P.bal === m && nf > 0 && gh + f * fh > P.occ) { const pf = k === 1 ? .7 : .85; balcon(L, P, .25, w - .25, gh + f * fh + .02, pf, fin); }
  /* soubassement, bandeaux, chaînes d'angle, corniche, descente d'eau */
  if (!P.sous) { if (P.occ < h * .6) {
    if (P.sbs && !P.shop) { const O = P.pb >= 0 ? ouvre(P, P.pb, -1) : null, c = O && mar + (P.pb + .5) * bw, g = rt.map(v => v * .82); const bb = (a, d) => d > a && L.b(a, d, bas, .6, 0, .05, M_G, g, 15); O ? (bb(0, c - O.w / 2 - enc * 1.5), bb(c + O.w / 2 + enc * 1.5, w)) : bb(0, w); }
    if (nf) moulure(L, P, gh - .27, [[0, 0], [.05, 0], [.05, .14], [.11, .2], [.11, .26], [0, .28]], mtT, rt, P.ca, P.cb);
    if (P.bq) for (let f = 1; f < nf; f++) if (!(P.bal === 2 && f === nf - 1)) moulure(L, P, gh + f * fh, [[0, 0], [.055, .01], [.055, .12], [0, .14]], mtT, rt, P.ca, P.cb); }
    if (P.quo) for (const q of [0, 1]) if (q ? P.cb : P.ca) { let i = 0; for (let y = .62; y < h - .35; y += .31, i++) { if (nf && y > gh - .4 && y < gh + .02) continue; const e = i % 2 ? .3 : .46, t = .88 + hu(P.seed, i, q + 60) * .24; L.b(q ? w - e : -.03, q ? w + .03 : e, y, Math.min(y + .295, h - .32), 0, .03, M_G, rt.map(v => v * t), fin ? 31 : 7); } }
    const c = P.corn, H = h; if (P.toit || k !== 3) { const cc = k === 1 || k === 4 ? rt : rvb(P.ct); moulure(L, P, H - .36 - c * .25, c > .2 ? [[0, 0], [.05, 0], [.05, .1], [.05 + c * .35, .1 + c * .25], [.05 + c * .35, .16 + c * .25], [c, .2 + c * .25], [c, .4 + c * .25], [0, .44 + c * .25]] : [[0, .1], [.05, .1], [c, .25], [c, .42], [0, .46]], mtT, cc, P.ca, P.cb); if (k === 1 && fin && c > .2) for (let x = .25; x < w - .1; x += .5) L.b(x - .07, x + .07, H - .3 - c * .25, H - .2, 0, c * .75, M_G, cc, 31); if (P.toit) { const z = rvb('#8c9498'); moulure(L, P, H - .02, [[c, 0], [c + .1, .02], [c + .13, .12], [c + .11, .12], [c, .08]], M_Z, z, P.ca, P.cb); if (w > 5 && P.occ < 2) { const x = P.ca ? .55 : .12; L.b(x, x + .09, bas + .2, H - .2, .05, .14, M_Z, z, 7); for (let y = 2; y < H - 1; y += 2.6) L.b(x - .015, x + .105, y, y + .04, .02, .155, M_Z, z, 31); L.b(x, x + .09, H - .25, H - .05, .05, c + .05, M_Z, z, 31); } } }
    else moulure(L, P, H - .1, [[0, 0], [.06, 0], [.06, .14], [0, .16]], M_Z, rvb('#a9b0b2'), P.ca, P.cb); }
}
/* ---- la ville entière ---- */
function bowDe(P) { /* saillies posées une fois connus les voisins */
  P.bows = []; if (P.occ > P.gh) { P.bow = 0; return; } const s0 = P.n % 2 && P.n < 6 ? [P.n >> 1] : P.n < 5 ? [0, P.n - 1].filter((_, i) => i < P.n / 2) : Array.from({ length: P.n }, (_, b) => b).filter(b => b % 3 === 1); P.bows = s0.filter(b => b < 15);
  const nf = P.nf - +(P.nf > 3), e = .7; for (const b of P.bows) { const c = P.mar + (b + .5) * P.bw, l = Math.min(P.bw - .25, 2.5) / 2, F = (s, o) => [P.A[0] + P.ux * s + P.nx * o, P.A[1] + P.uz * s + P.nz * o], p = [F(c - l, 0), F(c - l + .55, e), F(c + l - .55, e), F(c + l, 0)];
    for (let i = 0; i < 3; i++) { const a = p[i], d = p[i + 1], L = Math.hypot(d[0] - a[0], d[1] - a[1]); panUn(P.q, a, (d[0] - a[0]) / L, (d[1] - a[1]) / L, L, P.y0 + P.gh, P.y0 + P.gh, P.y0 + P.gh + nf * P.fh + .12, P.zone, P.col, 0, { seed: P.sb, g: P.seed * 3 + b * 7 + i, k: 2, toit: false, sub: { sous: 1, gh: 0, nf, fh: P.fh, bow: 0, bal: 0, bw: 9, enc: .07, ww: i === 1 ? Math.max(.7, L - .4) : .55, wh: P.wh, si: P.si, col: P.col, ct: P.ct, cf: P.cf, bq: 0, quo: 0, mt: 0 } }); }
    P.cap ||= []; P.cap.push([p, P.y0 + P.gh, P.y0 + P.gh + nf * P.fh + .12]); }
}
function finProc(scene) {
  /* les murs peints sont de vrais pignons : ni fenêtres ni balcons sous la fresque */
  for (const [x, z] of MURSF) for (const P of PANS) { const dx = x - P.A[0], dz = z - P.A[1], s = dx * P.ux + dz * P.uz; if (s > -2 && s < P.w + 2 && Math.abs(dx * P.nx + dz * P.nz) < .7) { P.n = P.shop ? P.n : 0; P.bal = P.bow = P.veutBow = P.bq = P.mot = P.vol = 0; P.pb = -1; } }
  for (let i = 0, N = PANS.length; i < N; i++) { const P = PANS[i]; if (!P.cour) { let occ = 1e9; for (const t of [.2, .5, .8]) { let m = 0; const X = P.A[0] + P.ux * P.w * t, Z = P.A[1] + P.uz * P.w * t; for (const o of [.5, 1.8]) { const x = X + P.nx * o, z = Z + P.nz * o; for (const s of autour(x, z)) if (x > s.a && x < s.c && z > s.b && z < s.d && dedans(s.p, x, z)) m = Math.max(m, s.yt - P.y0); } occ = Math.min(occ, m); } P.occ = occ; if (occ > 1) { P.pb = -1; if (occ > P.gh) P.bal = 0; } if (occ > P.h * .8) P.cache = 1; }
    if (P.pb >= 0) { const s = P.mar + (P.pb + .5) * P.bw, y = sol(P.A[0] + P.ux * s + P.nx * .5, P.A[1] + P.uz * s + P.nz * .5); P.dy = y > -20 ? clamp(y - P.y0 + .1, -1.1, Math.max(0, P.gh - 2.75)) : 0; } P.sbs = P.k !== 3 && !P.cour ? 1 : 0; if (P.veutBow) bowDe(P); else P.bow = 0; }
  const n = PANS.length, hau = Math.max(1, Math.ceil(n / 204)), T = new Float32Array(1024 * hau * 4); PRC.vu = new Uint8Array(256 * Math.ceil(n / 256)); const lots = new Map();
  for (const P of PANS) { const i = ((P.id / 204 | 0) * 1024 + P.id % 204 * 5) * 4; let fl = P.shop | P.ca * P.quo * 2 | P.cb * P.quo * 4 | (P.sbs || 0) * 8 | P.bq * 16 | (P.nf && !P.sous ? 32 : 0) | P.cour * 64 | (P.vol === 1 ? 128 : 0) | (P.vol === 2 ? 32768 : 0); for (const b of P.bows) fl |= b < 7 ? 256 << b : 0;
    T.set([P.k + 16 * P.mot, P.n, P.bw, P.mar, P.gh, P.fh, P.nf, P.h, P.ww, P.wh, P.si, P.seed, paq3(P.bal === 3 ? P.cp2 : P.ct), paq3(P.vol === 2 ? P.cv : P.pb >= 0 ? P.cp : '#e2dfd6'), fl, P.bal, P.enc, P.occ, P.pb, P.mt], i);
    let l = lots.get(P.q); if (!l) lots.set(P.q, l = new Tas()); const L = new Plume(P, null, l); L.m(0, P.w, P.ym - P.y0, P.h, 0, 1); const plat = (a, b, c, d, N, col) => { const v = L.q(l, a, b, c, d, N, col); for (let j = 0; j < 4; j++) { l.s[(v + j) * 2] = 0; l.s[(v + j) * 2 + 1] = 999; l.id[v + j] = P.id + 1; } };
    const rt = rvb(P.ct), bl = (a, b, y0, y1, o) => { plat([a, y0, o], [b, y0, o], [b, y1, o], [a, y1, o], [0, 0, 1], rt); plat([a, y0, 0, .5], [b, y0, 0, .5], [b, y0, o, .6], [a, y0, o, .6], [0, -1, 0], rt); plat([a, y1, o], [b, y1, o], [b, y1, 0], [a, y1, 0], [0, 1, 0], rt); };
    if (!P.sous && !P.cour && P.corn > .1) bl(P.ca ? -P.corn : 0, P.w + (P.cb ? P.corn : 0), P.h - .3, P.h + .04, P.corn); if (!P.cache && P.nf) { if (P.bal === 1) bl(.25, P.w - .25, P.gh - .14, P.gh + .02, .8); if (P.bal === 2) bl(.25, P.w - .25, P.gh + (P.nf - 1) * P.fh - .14, P.gh + (P.nf - 1) * P.fh + .02, .8); }
    if (P.cap) for (const [p, a, b] of P.cap) { const c = new THREE.Color(P.ct).multiplyScalar(.9); P.q.S.quad([p[0][0], a, p[0][1]], [p[1][0], a, p[1][1]], [p[2][0], a, p[2][1]], [p[3][0], a, p[3][1]], c); P.q.S.quad([p[3][0], a, p[3][1]], [p[2][0], a, p[2][1]], [p[1][0], a, p[1][1]], [p[0][0], a, p[0][1]], c); P.q.S.quad([p[3][0], b, p[3][1]], [p[2][0], b, p[2][1]], [p[1][0], b, p[1][1]], [p[0][0], b, p[0][1]], '#8c9498'); P.q.S.quad([p[0][0], b, p[0][1]], [p[1][0], b, p[1][1]], [p[2][0], b, p[2][1]], [p[3][0], b, p[3][1]], '#8c9498'); }
    if (P.cache || P.cour) continue; const X = P.A[0] + P.ux * P.w / 2, Z = P.A[1] + P.uz * P.w / 2, k = cle(Math.floor((X - X0) / PRC.z), Math.floor((Z - Z0) / PRC.z)); let c = PRC.cel.get(k); if (!c) PRC.cel.set(k, c = { a: 1e9, b: 1e9, c: -1e9, d: -1e9, l: [], et: -1, o: null }); c.l.push(P); for (const s of [0, P.w]) { const x = P.A[0] + P.ux * s, z = P.A[1] + P.uz * s; c.a = Math.min(c.a, x); c.b = Math.min(c.b, z); c.c = Math.max(c.c, x); c.d = Math.max(c.d, z); } }
  for (const t of TOITS) { const [x, z] = t[1].A, k = cle(Math.floor((x - X0) / PRC.z), Math.floor((z - Z0) / PRC.z)); let c = PRC.cel.get(k); if (!c) PRC.cel.set(k, c = { a: x, b: z, c: x, d: z, l: [], et: -1, o: null }); (c.t ||= []).push(t); } TOITS.length = 0;
  const tx = (d, w, h, f, t) => { const x = new THREE.DataTexture(d, w, h, f, t); x.minFilter = x.magFilter = THREE.NearestFilter; x.generateMipmaps = false; x.unpackAlignment = 1; x.needsUpdate = true; return x; }; PRC.tP.value = tx(T, 1024, hau, THREE.RGBAFormat, THREE.FloatType); PRC.tV.value = tx(PRC.vu, 256, PRC.vu.length / 256, THREE.RedFormat, THREE.UnsignedByteType);
  for (const l of lots.values()) { const o = new THREE.Mesh(l.geo(), murPr); o.castShadow = o.receiveShadow = true; scene.add(o); } PRC.sc = scene;
}
function jeteCel(c) { if (!c.o) return; for (const o of c.o) { PRC.sc.remove(o); o.geometry.dispose(); } c.o = null; c.et = -1; for (const P of c.l) PRC.vu[P.id] = 0; PRC.tV.value.needsUpdate = true; }
function* batis(c, et) { const d = new Tas(1), m = new Tas(); for (const P of c.l) { modele(P, d, m, et === 1); yield; } if (c.t) for (const t of c.t) modeleToit(t, d); const o = [new THREE.Mesh(m.geo(), murPr), new THREE.Mesh(d.geo(), detPr)]; for (const x of o) { x.castShadow = x.receiveShadow = true; x.matrixAutoUpdate = false; PRC.sc.add(x); } jeteCel(c); c.o = o; c.et = et; for (const P of c.l) PRC.vu[P.id] = 255; PRC.tV.value.needsUpdate = true; }
/* autour du joueur : les quartiers proches prennent leur relief, petit à petit, sans à-coup */
function majProc(x, z, tout) {
  if (!PROC || !PRC.sc) return; if (tout || Math.hypot(x - PRC.dx, z - PRC.dz) > 5) { PRC.dx = x; PRC.dz = z; PRC.file = []; for (const c of PRC.cel.values()) { const d = Math.hypot(Math.max(c.a - x, 0, x - c.c), Math.max(c.b - z, 0, z - c.d)); if (d > RAYP + 22) { jeteCel(c); continue; } const v = d < RFIN ? 1 : c.et === 1 && d < RFIN + 12 ? 1 : d < RAYP ? 0 : c.et; if (v >= 0 && v !== c.et) PRC.file.push([d, c, v]); } PRC.file.sort((a, b) => a[0] - b[0]); }
  const t = performance.now(); while (tout || performance.now() - t < (LEGER ? 2 : 3)) { if (!PRC.go) { const f = PRC.file.shift(); if (!f) return; PRC.go = batis(f[1], f[2]); } if (PRC.go.next().done) PRC.go = null; }
}
/* ---- toits : lucarnes à fronton, châssis, souches de cheminée avec leurs pots ---- */
const TOITS = [], repere2 = (x, y, z, ux, uz) => ({ A: [x, z], ux, uz, nx: uz, nz: -ux, y0: y });
/* de loin : le volume seul ; de près, modeleToit() ajoute menuiseries, zinc, pots et antennes par-dessus */
const face2 = (b, R, col, uv, ...p) => b.quad(...p.reverse().map(([s, y, o]) => [R.A[0] + R.ux * s + R.nx * o, R.y0 + y, R.A[1] + R.uz * s + R.nz * o]), col, uv);
function lucarne(q, x, y, z, ux, uz, seed, cl, mur) {
  const R = repere2(x, y, z, ux, uz), w = .625, e = w + .14, h0 = 1.4, h1 = 2.02, o0 = .16, o1 = -2.3, u = [0, .6, .4, .6, .4, 0, 0, 0]; TOITS.push([0, R, seed]);
  face2(q.S, R, mur, undefined, [-w, -.3, 0], [w, -.3, 0], [w, h0 + .02, 0], [-w, h0 + .02, 0]); face2(q.S, R, mur, undefined, [-w, -.3, -2.2], [-w, -.3, 0], [-w, h0 + .02, 0], [-w, h0 + .02, -2.2]); face2(q.S, R, mur, undefined, [w, -.3, 0], [w, -.3, -2.2], [w, h0 + .02, -2.2], [w, h0 + .02, 0]); face2(q.G, R, '#4d6673', undefined, [-.42, .12, .03], [.42, .12, .03], [.42, 1.24, .03], [-.42, 1.24, .03]);
  if (seed < .7) { face2(q.S, R, mur, undefined, [-w, h0, 0], [w, h0, 0], [0, h1 - .06, 0], [0, h1 - .06, 0]); face2(q.A, R, cl, u, [-e, h0, o1], [-e, h0, o0], [0, h1, o0], [0, h1, o1]); face2(q.A, R, cl, u, [e, h0, o0], [e, h0, o1], [0, h1, o1], [0, h1, o0]); } else face2(q.S, R, '#8c9498', undefined, [-e, h0 + .1, o0], [e, h0 + .1, o0], [e, h0 + .2, o1], [-e, h0 + .2, o1]);
}
function souche(q, x, y, z, r, s) { const w = .5 + s * .55, c = pick2(['#8a5f4e', '#c9c1b0', '#b5aa97', '#94685a', '#d9d2c2'], hu(s * 9999 | 0, 2, 2)), h = 1.5 + s, R = repere2(x, y, z, Math.cos(r), -Math.sin(r)), d = .28; TOITS.push([1, R, s]); for (const k of [1, -1]) { face2(q.S, { ...R, ux: R.ux * k, uz: R.uz * k, nx: R.nx * k, nz: R.nz * k }, c, undefined, [-w, -1.6, d], [w, -1.6, d], [w, h, d], [-w, h, d]); face2(q.S, { ...R, ux: R.ux * k, uz: R.uz * k, nx: R.nx * k, nz: R.nz * k }, c, undefined, [w, -1.6, d], [w, -1.6, -d], [w, h, -d], [w, h, d]); } face2(q.S, R, '#9a958b', undefined, [-w, h, d], [w, h, d], [w, h, -d], [-w, h, -d]); }
function modeleToit([t, R, s], tas, fin) {
  const L = new Plume(R, tas, null, 1), c = BLANP, z = rvb('#8c9498');
  if (!t) { for (const k of [-.45, 0, .45]) L.b(k - (k ? .045 : .03), k + (k ? .045 : .03), .1, 1.26, 0, .07, M_P, c, 7); L.b(-.5, .5, 1.2, 1.28, 0, .09, M_P, c, 25); L.b(-.52, .52, .04, .11, 0, .14, M_Z, z, 25); const e = .765; if (s < .7) for (const k of [-1, 1]) { const a = [0, 2.03, .17], b = [k * e, 1.41, .17], n = [k * .63, .78, 0], f = [0, 1.9, .17], g = [k * e, 1.28, .17]; k > 0 ? L.d(f, g, b, a, [0, 0, 1], M_P, c) : L.d(g, f, a, b, [0, 0, 1], M_P, c); } else L.b(-e, e, 1.4, 1.51, -.2, .18, M_Z, z, 23); }
  else { const w = .5 + s * .55, h = 1.5 + s, pot = rvb('#a8603f'); L.b(-w - .07, w + .07, h - .02, h + .12, -.35, .35, M_E, rvb('#9a958b'), 31); L.d([w + .07, h - .02, -.35], [-w - .07, h - .02, -.35], [-w - .07, h + .12, -.35], [w + .07, h + .12, -.35], [0, 0, -1], M_E, rvb('#9a958b')); const n = Math.round(w / .18); for (let i = 0; i < n; i++) { const x = ((i + .5) / n - .5) * 2 * w; for (let a = 0; a < 6; a++) { const t0 = a * 1.0472, t1 = t0 + 1.0472, P = (t, r, y) => [x + Math.sin(t) * r, y, Math.cos(t) * r], m = t0 + .52; L.d(P(t0, .125, h + .12), P(t1, .125, h + .12), P(t1, .09, h + .52), P(t0, .09, h + .52), [Math.sin(m), .1, Math.cos(m)], M_E, pot); } }
    if (s > .6) { const g = rvb('#7d8488'); L.b(-.018, .018, h, h + 1.75, -.018, .018, M_F, g, 7); for (let i = 0; i < 4; i++) { const k = .35 - i * .06, y = h + 1.15 + i * .14; L.b(-k, k, y, y + .02, -.01, .01, M_F, g, 31); } } }
}
function toitProc(q, p, I, H, ri, cT, h, S) {
  const n = p.length, pre = (x, z) => I.reduce((m, a, i) => Math.min(m, dSeg(x, z, a, I[(i + 1) % I.length])), 1e9), blanc = '#e6e2d8'; if (h > 7.5) for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 6 || L > 70) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, D = pre(mx, mz), pe = ri / Math.max(.3, D), m = Math.floor((L - 2) / 3.4), ry = Math.atan2(uz, -ux); if (D < 1 || pe < .18) continue;
    for (let k = 0; k < m; k++) { const g = hu(S, i * 31 + k, 5), s = L / 2 + (k - (m - 1) / 2) * 3.4; if (g > .72) continue; const io = pe > .45 ? .55 : 1.2, x = a[0] + ux * s - uz * io, z = a[1] + uz * s + ux * io; if (!dedans(p, x, z) || dedans(I, x, z)) continue; if (g < .5 && D > 1.6) lucarne(q, x, H + io * pe - .1, z, ux, uz, hu(S, 3, 3), cT, hu(S, 4, 4) < .5 ? blanc : '#7c868c'); else { const u = Math.min(D * .5, 1.8), X = a[0] + ux * s - uz * u, Z = a[1] + uz * s + ux * u; const V = repere2(X, H + u * pe, Z, ux, uz), v = (d, a, b, m, c) => face2(m, V, c, undefined, [-a, -b * pe + d, b], [a, -b * pe + d, b], [a, b * pe + d, -b], [-a, b * pe + d, -b]); v(.07, .45, .55, q.S, '#3b4145'); v(.09, .37, .47, q.G, '#4d6673'); } } }
  const c = Math.min(5, 1 + (n > 6) + (Math.abs(aire(p)) / 130 | 0)); for (let k = 0; k < c; k++) { const j = Math.floor(hu(S, k, 8) * I.length), a = I[j], b = I[(j + 1) % I.length], t = hu(S, k, 9), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; souche(q, lerp(a[0], b[0], t), H + ri - .25, lerp(a[1], b[1], t), Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + Math.PI / 2, hu(S, k, 10)); }
}
/* toit plat : acrotère, édicule, gaines, antennes */
function terrasseProc(q, p, H, S, teinte) { const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .4) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz * .24, nz = ux * .24, h = .5; mur(q.S, a[0], a[1], b[0], b[1], H, H + h, teinte, 0, 0, 0, 0); mur(q.S, b[0] + nx, b[1] + nz, a[0] + nx, a[1] + nz, H, H + h, teinte, 0, 0, 0, 0); q.S.quad([b[0], H + h, b[1]], [a[0], H + h, a[1]], [a[0] + nx, H + h, a[1] + nz], [b[0] + nx, H + h, b[1] + nz], '#a9b0b2'); }
  if (Math.abs(aire(p)) < 60) return; const x = p.reduce((s, a) => s + a[0], 0) / n, z = p.reduce((s, a) => s + a[1], 0) / n, r = Math.atan2(-(p[1][1] - p[0][1]), p[1][0] - p[0][0]); for (let k = 0; k < 7; k++) { const g = hu(S, k, 21), X = x + (hu(S, k, 22) - .5) * 12, Z = z + (hu(S, k, 23) - .5) * 12; if (!dedans(p, X, Z)) continue; if (!k) { q.S.box(X, H, Z, 3.2, 2.3, 2.8, teinte, r); q.S.box(X, H + 2.3, Z, 3.5, .14, 3.1, '#9aa0a2', r); } else if (g < .4) { q.S.box(X, H, Z, .9, .9, .9, '#a9b0b2', r); q.S.geo(cyl(.28, .28, .3, 10), '#7d8488', X, H + 1.05, Z); } else if (g < .75) q.S.geo(cyl(.11, .11, 1.1, 7), '#b5bbbd', X, H + .5, Z); else { q.S.box(X, H, Z, .05, 2.8, .05, '#8a9194'); for (let i = 0; i < 5; i++) q.S.box(X, H + 1.8 + i * .2, Z, .8 - i * .12, .025, .025, '#8a9194', r + 1); } } }
