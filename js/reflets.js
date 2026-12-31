'use strict';
/* ===== Reflets : la vitrine la plus proche devient un vrai miroir de la rue (Celeste, passants, voitures, soleil) ===== */
const MIR = { rt: null, cam: new THREE.PerspectiveCamera(), p: null, d: 1e9, k: 0, but: 0, lent: 0, sauf: false,
  u: { tMir: { value: null }, mMir: { value: new THREE.Matrix4() }, pMir: { value: new THREE.Vector4() }, kMir: { value: 0 }, dMir: { value: new THREE.Vector2(1, 1) }, jMir: { value: 1 } }, noir: new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1) };
MIR.noir.needsUpdate = true; MIR.u.tMir.value = MIR.noir;
/* une vitre propre renvoie 10 % de la lumière de face et presque tout de biais : en plein soleil la rue l'emporte, le soir l'intérieur éclairé efface le reflet */
function vitreMiroir(m, cle) {
  m.customProgramCacheKey = () => 'miroir' + cle; m.onBeforeCompile = s => { Object.assign(s.uniforms, MIR.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw,vMn;varying vec4 vMc;uniform mat4 mMir;').replace('#include <project_vertex>', '#include <project_vertex>\nvMw=(modelMatrix*vec4(transformed,1.)).xyz;vMn=mat3(modelMatrix)*objectNormal;vMc=mMir*vec4(vMw,1.);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMw,vMn;varying vec4 vMc;uniform sampler2D tMir;uniform vec4 pMir;uniform float kMir;uniform vec2 dMir;uniform float jMir;')
      .replace('#include <opaque_fragment>', `{float on=kMir*step(abs(dot(pMir.xyz,vMw)+pMir.w),.14)*step(.98,dot(normalize(vMn),pMir.xyz));vec3 e=normalize(cameraPosition-vMw);float c=max(0.,dot(e,normalize(vMn))),F=mix(.12,.21,jMir)+.76*pow(1.-c,4.);vec3 de=(totalDiffuse+totalEmissiveRadiance)*mix(1.,.58,jMir);outgoingLight=de+reflectedLight.directSpecular+reflectedLight.indirectSpecular*mix(1.,3.2,jMir);
      if(on>.001){vec2 u=vMc.xy/vMc.w;u+=vec2(sin(vMw.y*2.1+vMw.x*.7),sin((vMw.x+vMw.z)*1.7))*.0012;vec3 r=(texture2D(tMir,u).rgb*2.+texture2D(tMir,u+vec2(dMir.x,dMir.y)*.8).rgb+texture2D(tMir,u-vec2(dMir.x,-dMir.y)*.8).rgb)*.25;vec3 z=de*(1.-F)+reflectedLight.directSpecular+min(r,vec3(30.))*F*mix(1.3,1.7,jMir);outgoingLight=mix(outgoingLight,z,on);${cle === 'p' ? 'diffuseColor.a=mix(diffuseColor.a,.3+.7*F,on);' : ''}}}
      #include <opaque_fragment>`); };
}
vitreMiroir(shopMat, 'v');
const _mN = new V3(), _mP = new V3(), _mV = new V3(), _mT = new V3(), _mPl = new THREE.Plane(), _mQ = new THREE.Vector4(), _mC = new THREE.Vector4();
function choixMiroir(dt) {
  let b = null, bd = 19; const c = cam.position; cam.getWorldDirection(_mV); if ((MIR.t = (MIR.t || 0) - dt) < 0) { MIR.t = .5; MIR.l = PORTES.filter(p => Math.abs(p.x - c.x) < 34 && Math.abs(p.z - c.z) < 34); }
  for (const p of MIR.l || []) { const nx = Math.sin(p.ry), nz = Math.cos(p.ry), dx = c.x - p.x, dz = c.z - p.z, h = dx * nx + dz * nz; if (h < .25) continue; let t = -(dx * p.sx + dz * p.sz); const lat = Math.max(0, Math.abs(t) - 4), vue = -(_mV.x * nx + _mV.z * nz); if (vue < -.55) continue; let d = Math.hypot(h, lat) * (vue < .1 ? 1.5 : 1); if (p === MIR.p) d *= .75; if (d < bd) { bd = d; b = p; } }
  if (b !== MIR.p) { const m = MIR.p, meme = b && m && Math.abs(Math.sin(b.ry - m.ry)) < .01 && Math.abs((b.x - m.x) * Math.sin(m.ry) + (b.z - m.z) * Math.cos(m.ry)) < .06; if (meme) MIR.p = b; else { MIR.k -= dt * 5; if (MIR.k <= 0 || !m) { MIR.k = 0; MIR.p = b; } return; } } MIR.k = MIR.p ? Math.min(1, MIR.k + dt * 4) : 0;
}
function majMiroir(dt) {
  const u = MIR.u; u.jMir.value = 1 - st.nuit; const off = MIR.sauf || mobile || !POST.ok || INT.on || (P.car && Math.hypot(P.car.vx, P.car.vz) > 14) || cam.position.y > 90; if (off) { MIR.k = 0; u.kMir.value = 0; return; } choixMiroir(dt); u.kMir.value = MIR.k; if (!MIR.p || MIR.k <= 0) { u.kMir.value = 0; return; }
  const p = MIR.p, v = MIR.cam, w = Math.max(2, POST.w * .6 | 0), h = Math.max(2, POST.h * .6 | 0); if (!MIR.rt || MIR.rt.width !== w || MIR.rt.height !== h) { MIR.rt?.dispose(); MIR.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 2 }); u.dMir.value.set(1 / w, 1 / h); }
  _mN.set(Math.sin(p.ry), 0, Math.cos(p.ry)); _mP.set(p.x - _mN.x * .05, p.y, p.z - _mN.z * .05); u.pMir.value.set(_mN.x, 0, _mN.z, -_mN.dot(_mP)); cam.updateMatrixWorld();
  const D = _mN.dot(cam.position) + u.pMir.value.w; v.position.copy(cam.position).addScaledVector(_mN, -2 * D); cam.getWorldDirection(_mV); _mV.addScaledVector(_mN, -2 * _mV.dot(_mN)); v.up.set(0, 1, 0).applyQuaternion(cam.quaternion); v.up.addScaledVector(_mN, -2 * v.up.dot(_mN)); v.near = cam.near; v.far = cam.far; v.lookAt(_mT.copy(v.position).add(_mV)); v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
  u.mMir.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
  /* tout ce qui est derrière la vitre est coupé */
  _mPl.setFromNormalAndCoplanarPoint(_mN, _mT.copy(_mP).addScaledVector(_mN, .03)).applyMatrix4(v.matrixWorldInverse); _mC.set(_mPl.normal.x, _mPl.normal.y, _mPl.normal.z, _mPl.constant); const M = v.projectionMatrix.elements; _mQ.set((Math.sign(_mC.x) + M[8]) / M[0], (Math.sign(_mC.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); _mC.multiplyScalar(2 / _mC.dot(_mQ)); M[2] = _mC.x; M[6] = _mC.y; M[10] = _mC.z + 1; M[14] = _mC.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert();
  const k = u.kMir.value, sa = renderer.shadowMap.autoUpdate, su = renderer.shadowMap.needsUpdate; u.kMir.value = 0; u.tMir.value = MIR.noir; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.setRenderTarget(MIR.rt); const sv = sea.visible; if (p.y > 8) sea.visible = false; renderer.clear(); renderer.render(scene, v); sea.visible = sv; renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = su; u.kMir.value = k; u.tMir.value = MIR.rt.texture;
}
