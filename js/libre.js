'use strict';
/* ===== Entrées libres : on entre et on sort en marchant, sans bouton (magasins, tram, maison, téléphérique).
   Le tram n'ouvre que les portes du côté du quai ; les voyageurs montent et descendent par là. ===== */
const LIB = { arme: {}, refus: null, vu: 0, pass: 0 };
/* ---- De quel côté est le quai ? 1 ou -1, dans le sens de la marche (-1 = à droite) ---- */
let QUAIS_P;
const quais = () => QUAIS_P ||= D.o.quais.map(q => paires(q[3])).filter(p => p.length > 2);
const sensTram = m => m.rotation.y - (m.userData.inv ? Math.PI : 0);
/* point du tram en mètres dans la ville : voiture i, u vers l'avant, w sur le côté */
function ptTram(t, i, u, w) { const m = t.r.mods[i], r = sensTram(m), s = Math.sin(r), k = Math.cos(r), inv = m.userData.inv; return [m.position.x + k * w + s * u, m.position.y + .37 - Math.sin(m.rotation.x) * (inv ? -u : u), m.position.z - s * w + k * u, r]; }
const porteDe = m => m.userData.inv ? -m.userData.zd : m.userData.zd;
function coteQuai(t) {
  let a = 0, b = 0, da = 1e9, db = 1e9; const Q = quais().filter(p => Math.hypot(p[0][0] - t.x, p[0][1] - t.z) < 140), dist = (x, z) => { let d = 1e9; for (const p of Q) for (let i = 0; i < p.length; i++) d = Math.min(d, dSeg(x, z, p[i], p[(i + 1) % p.length])); return d; };
  t.r.mods.forEach((m, i) => { if (!m.visible) return; for (const c of [1, -1]) { const [x, , z] = ptTram(t, i, porteDe(m), c * 1.9), n = Q.some(p => dedans(p, x, z)) ? 1 : 0, d = n ? 0 : dist(x, z); if (c > 0) { a += n; da = Math.min(da, d); } else { b += n; db = Math.min(db, d); } } });
  return a !== b ? (a > b ? 1 : -1) : Math.abs(da - db) > .3 && Math.min(da, db) < 6 ? (da < db ? 1 : -1) : -1;
}
/* un arrêt commence : côté du quai, puis voyageurs */
function majArretTram(t, dt) {
  if (t.halte <= 0) { t.arr = 0; t.tient = 0; return; } if (!t.arr) { t.arr = 1; t.r.cote = coteQuai(t); t.mouv = 0; if (!INT.on && Math.hypot(P.x - t.x, P.z - t.z) < 70) voyageurs(t); }
  /* on ne referme pas sur quelqu'un, mais on n'attend pas toujours */
  if ((t.passe || 0) > 0) { t.passe -= dt; if ((t.tient += dt) < 14) t.halte = Math.max(t.halte, 2); }
}
const ouvertT = t => t.halte > .2 && t.r.ouv > .72;
/* Celeste est-elle dans l'embrasure d'une porte ouverte ? f et l : position dans la voiture */
function seuilTram(t, m, f, l) {
  if (!ouvertT(t) || P.car || P.velo || P.ko || P.plouf || Math.abs(f - m.userData.zd) > .6) return false; const inv = m.userData.inv; if (Math.sign(inv ? -l : l) !== t.r.cote || P.y > m.position.y + 1.2) return false;
  if (P.sp > .2) t.passe = .4; if (Math.abs(l) < 1.3) { const i = t.r.mods.indexOf(m); P.bord = { t, i, u: inv ? -f : f, w: inv ? -l : l, r: sensTram(m) }; P.vy = 0; P.air = false; P.garde = 0; tramV.opacity = .2; passagers(t); if (!LIB.vu) { LIB.vu = 1; annonce(`Tram ${t.l.l}, direction ${t.dest}`, 'Promène-toi dans la rame. À l’arrêt, sors par les portes ouvertes.', 4); } } return true;
}
const TLIM = 1.2; // avant et arrière de la rame : la cabine
function placeTram(t, i, u, w) { const z = porteDe(t.r.mods[i]), a = Math.abs(w), p = Math.abs(u - z) < .6; if (i === 0 && u > TLIM || i === 4 && u < -TLIM) return false; return a <= (p ? Math.sign(w) === t.r.cote && ouvertT(t) ? 1.7 : .95 : Math.abs(u) > TL / 2 - .35 ? .3 : .33); }
function quitteTram() { P.bord = null; tramV.opacity = .5; $('suivant').hidden = true; }
function pasTram(dt, a, b) {
  const t = b.t; { const r = sensTram(t.r.mods[b.i]), d = angle(r, b.r); yaw += d; P.h += d; b.r = r; } const l = Math.min(1, Math.hypot(a.x, a.y)); let v = 0;
  if (l > .1) { const h = Math.atan2(Math.sin(yaw) * a.y - Math.cos(yaw) * a.x, Math.cos(yaw) * a.y + Math.sin(yaw) * a.x); P.h += angle(h, P.h) * clamp(dt * 10, 0, 1); v = l * 1.5; const du = Math.cos(P.h - b.r) * v * dt, dw = Math.sin(P.h - b.r) * v * dt; if (placeTram(t, b.i, b.u + du, b.w)) b.u += du; else if (Math.abs(b.w) > .33) b.w -= Math.sign(b.w) * Math.min(Math.abs(b.w), dt * 1.1); if (placeTram(t, b.i, b.u, b.w + dw)) b.w += dw; }
  for (const s of [1, -1]) if (b.u * s > TL / 2 && t.r.mods[b.i - s]?.visible) { b.i -= s; b.u -= s * TL; b.r = sensTram(t.r.mods[b.i]); } b.u = clamp(b.u, -TL / 2 - .05, TL / 2 + .05);
  const ou = ouvertT(t); if (!ou && Math.abs(b.w) > .95) b.w = Math.sign(b.w) * .95; if (ou && Math.abs(b.w) > .5 && v > .2 && Math.sign(b.w) === t.r.cote) t.passe = .4;
  const q = ptTram(t, b.i, b.u, b.w); P.x = q[0]; P.z = q[2]; P.y = Math.abs(P.y - q[1]) < .8 && t.halte > 0 ? P.y + (q[1] - P.y) * clamp(dt * 12, 0, 1) : q[1]; P.sp = v;
  P.mesh.visible = true; P.mesh.position.set(P.x, P.y, P.z); P.mesh.rotation.y = P.h; P.mesh.userData.regard = null; animPerson(P.mesh, v, dt, { repos: 'idle_look_around' });
  if (Math.abs(b.w) > 1.36) { quitteTram(); P.vy = 0; P.okX = P.x; P.okZ = P.z; return; }
  const e = $('suivant'); e.hidden = false; setTxt(e, t.halte > 0 ? `${t.gare} : portes ouvertes à ${t.r.cote < 0 ? 'droite' : 'gauche'}` : t.next ? `Prochain arrêt : ${t.next}` : 'Fin de ligne');
}
/* caméra dans la rame : derrière l'épaule, sans traverser les vitres ni le plafond */
let camTD = 1.8;
function camTram(dt) {
  const b = P.bord, t = b.t, r = b.r, cp = Math.cos(pitch), e = .16, dx = -Math.sin(yaw) * cp, dy = Math.sin(pitch), dz = -Math.cos(yaw) * cp, tx = P.x - Math.cos(yaw) * e, tz = P.z + Math.sin(yaw) * e, ty = P.y + 1.5, s = Math.sin(r), k = Math.cos(r), du = dx * s + dz * k, dw = dx * k - dz * s, U = b.u - b.i * TL, w = b.w - (Math.cos(yaw) * k + Math.sin(yaw) * s) * e; let D = 2.1;
  if (Math.abs(dw) > .01) D = Math.min(D, ((dw > 0 ? 1.1 : -1.1) - w) / dw); if (Math.abs(du) > .01) D = Math.min(D, ((du > 0 ? 1.45 : -4 * TL - 1.45) - U) / du); if (dy > .01) D = Math.min(D, .6 / dy); if (dy < -.01) D = Math.min(D, -1.2 / dy); D = Math.max(.12, D);
  camTD += (D - camTD) * clamp(dt * (D < camTD ? 25 : 5), 0, 1); cT.set(P.x, P.y + 1.42, P.z); cD = camTD; cam.position.set(tx + dx * camTD, ty + dy * camTD, tz + dz * camTD); cam.lookAt(tx - dx, ty - dy * 1 + .02, tz - dz); P.mesh.visible = camTD > .6;
}
/* ---- Les voyageurs : ils descendent par les portes ouvertes, puis les gens du quai montent ---- */
function suitTram(p, t, c, fin) { // c : étapes [u, w] dans la voiture p.ti ; négatif = attendre
  let k = 0, T = 0; p.seuil = 1; joueSc(p, (dt, av, tn, o) => {
    T += dt; if (T > 45 || t.r.mods[p.ti].visible === false) { p.seuil = 0; return fin(p, 0); } const r = sensTram(t.r.mods[p.ti]); let e = c[k]; while (e && Math.hypot(e[0] - p.tu, e[1] - p.tw) < .05 && !(e[2] > 0)) e = c[++k]; if (!e) { p.seuil = 0; return fin(p, 1); }
    const sort = Math.abs(e[1]) > 1.2 || Math.abs(p.tw) > 1.2; if (e[2] > 0) { e[2] -= dt; tn(r + Math.PI / 2 * (Math.sign(e[1] - p.tw) || t.r.cote)); } else if (sort && !(t.halte > 0 && t.r.ouv > .8)) { if (t.halte <= 0 || t.r.ouv > 0 && t.halte < 1.6) { p.seuil = 0; return fin(p, 0); } tn(r + Math.PI / 2 * t.r.cote); }
    else { const du = e[0] - p.tu, dw = e[1] - p.tw, d = Math.hypot(du, dw), g = Math.min(d, 1.35 * dt); p.tu += du / d * g; p.tw += dw / d * g; av(r + Math.atan2(dw, du), 1.35); if (sort) t.passe = .3; }
    const q = ptTram(t, p.ti, p.tu, p.tw); p.x = q[0]; p.z = q[2]; const y = Math.abs(p.tw) < 1.35 ? q[1] : Math.max(solY(p.x, p.z, q[1] + .5), 0); p.y = Math.abs(p.y - y) > 1 ? y : lerp(p.y, y, clamp(dt * 12, 0, 1));
  });
}
/* une fois sur le quai : on rejoint le trottoir le plus proche en longeant le quai */
function versRue(p) { let b = null, bd = 1e9; for (const [r, s] of pres()) { if (r.vit) continue; const [x, z] = surLigne(r.p, s), d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; b = [r, s]; } } if (b && bd < 40) { p.r = b[0]; p.s = b[1]; p.d = pick([-1, 1]); p.off = clamp(p.off || 1, -2, 2); finSc(p); } else { p.r = null; finSc(p); } }
function longeQuai(p, t) { const r = sensTram(t.r.mods[p.ti]), s = Math.random() < .5 ? 1 : -1, h = r + (s > 0 ? 0 : Math.PI); let T = 0; joueSc(p, (dt, av) => { T += dt; av(h, 1.3); if (T > 1.5 && !quais().some(q => dedans(q, p.x, p.z)) || T > 14) versRue(p); }); }
const horsVue = q => Math.abs(angle(Math.atan2(q.x - cam.position.x, q.z - cam.position.z), yaw)) > 1.1 || Math.hypot(q.x - P.x, q.z - P.z) > 60;
const disparait = p => { p.r = null; finSc(p); };
function voyageurs(t) {
  const L = t.r.mods.map((m, i) => i).filter(i => t.r.mods[i].visible), c = t.r.cote, deja = P.bord?.t === t; let n = 0;
  for (const p of pietons) if (p.tassis === t && p.etat === 9 && n < 2 && Math.random() < .5) { p.tassis = 0; n++; const z = porteDe(t.r.mods[p.ti]); suitTram(p, t, [[p.tu, 0], [z, 0], [z, c * .6], [z + rr(-.25, .25), c * 2.15]], (q, ok) => ok ? longeQuai(q, t) : disparait(q)); }
  for (let k = n; k < 4; k++) { const p = libreP(deja ? 30 : 22, 400, horsVue); if (!p) break; const i = L[(k * 2 + (Math.random() * 2 | 0)) % L.length], z = porteDe(t.r.mods[i]); p.ti = i; p.tu = z + (k % 2 ? .22 : -.22); p.tw = -c * .2; const q = ptTram(t, i, p.tu, p.tw); p.x = q[0]; p.y = q[1]; p.z = q[2]; suitTram(p, t, [[p.tu, -c * .2, k > 1 ? 1.3 : .01], [p.tu, c * 2.15]], (q, ok) => ok ? longeQuai(q, t) : disparait(q)); }
  /* ceux qui attendaient sur le quai */
  let m = 0; for (const p of pietons) { if (m > 2) break; if (p.etat !== 0 || !p.poste || p.flic || p.voyou || p.chef || (p.groupe?.length || 1) > 1) continue; let b = null, bd = 9; for (const i of L) { const q = ptTram(t, i, porteDe(t.r.mods[i]), c * 2.3), d = Math.hypot(q[0] - p.x, q[2] - p.z); if (d < bd) { bd = d; b = i; } } if (b === null || !quais().some(q => dedans(q, p.x, p.z))) continue;
    m++; const M = t.r.mods[b], r = sensTram(M), X = p.x - M.position.x, Z = p.z - M.position.z, z = porteDe(M); p.ti = b; p.tu = X * Math.sin(r) + Z * Math.cos(r); p.tw = X * Math.cos(r) - Z * Math.sin(r); suitTram(p, t, [[z + .1, c * 2.3], [z + .1, c * 2.3, 2.2], [z, c * .3]], (q, ok) => ok && P.bord?.t === t ? assoitTram(q, t) : disparait(q)); }
}
/* sièges : même plan que dans formes.js */
function siegesTram(i) { const L = TL - .35, bout = i === 0 || i === 4, zd = i === 2 ? 0 : -L / 2 + 1.9, o = []; for (const s of [-1, 1]) for (const [u, v] of [[-L / 2, zd - .74], [zd + .74, bout ? L / 2 - 1.5 : L / 2]]) if (v - u > .3) for (let k = u + .55; k < v - .3; k += .85) o.push([k, s * .82]); return o; }
function assoitTram(p, t) {
  const l = []; for (let i = 0; i < 5; i++) if (t.r.mods[i].visible) for (const q of siegesTram(i)) l.push([i, ...q]); const ok = l.filter(q => !pietons.some(o => o.tassis === t && o.ti === q[0] && Math.hypot(o.tf - q[1], o.tl - q[2]) < .3)); if (!ok.length) return disparait(p); const q = ok[Math.random() * ok.length | 0], inv = t.r.mods[q[0]].userData.inv; p.tassis = t; p.ti = q[0]; p.tf = q[1]; p.tl = q[2]; p.tu = inv ? -q[1] - .42 : q[1] + .42; p.tw = inv ? -q[2] : q[2]; p.seuil = 1; const pose = pick(['sit_chair_idle', 'sit_chair_idle', 'u_Sitting_Talking_Loop']);
  joueSc(p, (dt, av, tn, o) => { const m = t.r.mods[p.ti]; if (!m.visible || P.bord?.t !== t && Math.hypot(P.x - t.x, P.z - t.z) > 45 || st.etoiles && !P.bord) { p.tassis = 0; p.seuil = 0; return disparait(p); } const q = ptTram(t, p.ti, p.tu, p.tw); p.x = q[0]; p.y = q[1]; p.z = q[2]; p.mesh.rotation.y = m.rotation.y; o.pose = pose; });
}
function passagers(t) { const n = pietons.filter(p => p.tassis === t && p.etat === 9).length; for (let k = n; k < (LEGER ? 4 : 7); k++) { const p = libreP(25, 400, horsVue); if (!p) return; assoitTram(p, t); } }
/* ---- Portes de magasins, maison, tribunal, lycée, téléphérique : on avance, on entre ---- */
function vaVers(ry, c) { return P.sp > .25 && Math.cos(angle(P.h, ry + Math.PI)) > c; }
function zoneLibre(k, d, r, ok) { if (d > 2.7 || LIB.arme[k] === undefined) LIB.arme[k] = d > r ? 1 : 0; if (!LIB.arme[k] || d > r || !ok) return false; LIB.arme[k] = 0; return true; }
function pasLibre() {
  if (P.air || P.cd > 0 || P.plouf || P.velo || P.seq || st.mode !== 'jeu') return false; const p = prochePorte;
  if (LIB.refus && Math.hypot(LIB.refus.fx - P.x, LIB.refus.fz - P.z) > 2.6) LIB.refus = null;
  if (p && p !== LIB.refus && vaVers(p.ry, .6)) { const X = P.x - p.x, Z = P.z - p.z, n = X * Math.sin(p.ry) + Z * Math.cos(p.ry), t = Math.abs(X * p.sx + Z * p.sz); if (n > -.2 && n < 1.05 && t < .62 && Math.abs(P.y - p.y) < 1.5) { LIB.refus = p; pousse(p); return true; } }
  if (MAISON && zoneLibre('maison', Math.hypot(MAISON.x - P.x, MAISON.z - P.z), .8, P.sp > .25)) { chezSoi(); return true; }
  for (const [k, q] of [['trib', TRIB], ['lyc', LYC]]) if (q && zoneLibre(k, Math.hypot(q[0] - P.x, q[1] - P.z), 1.3, vaVers(q[2], .4))) { const a = actionLieux(); if (a) { a[1](); return true; } }
  const g = GARES.findIndex(q => Math.hypot(q[0] - P.x, q[1] - P.z) < 3); if (g < 0) LIB.arme.tele = 1; else if (cab.halte > 1 && zoneLibre('tele', Math.hypot(GARES[g][0] - P.x, GARES[g][1] - P.z), 1.7, P.sp > .25)) { P.bord = { i: (cab.u < .5) === (g === 0) ? 0 : 1 }; P.mesh.visible = false; sfx.prise(); return true; }
  return false;
}
