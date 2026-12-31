'use strict';
/* ===== Partir sans payer, braquer une caisse, se battre à l'intérieur ===== */
const CAISSES = { banque: [1800, 4200], bijoux: [900, 2200], super: [350, 900], tel: [400, 1100], tabac: [300, 800], pharmacie: [200, 600], hotel: [200, 650], bar: [150, 480], resto: [150, 420], parfum: [200, 520], sport: [180, 460] };
const texteM = (qui, t, d = 3) => annonce('', `${qui} « ${t} »`, d);
const enNote = () => M3.note > 0 && !M3.seq;
function braque() {
  const c = M3.cais; if (!c || M3.br) return; const I = INT.on, b = CAISSES[M3.plan] || [90, 320], dej = (VIE.braq ||= {})[I.nom]; if (dej !== undefined && dej >= VIE.jour) return texteM('Caisse :', 'Vous nous avez déjà tout pris ! Il n’y a plus rien !', 3); const arme = st.arme, r = Math.random(), refus = r > (arme ? .94 : .72);
  M3.br = { t: 0, tot: Math.round(rr(b[0], b[1])), pris: 0, dur: M3.plan === 'banque' ? 15 : 8, refus, alarme: refus ? 2 : rr(5, 11) }; P.garde = 99; P.h = Math.atan2(c.x - INT.x, c.z - INT.z); P.mesh.userData.un = null; sfx.vent(); texteM('Celeste :', pick(['La caisse, vite !', 'Tout le monde se calme, je veux juste l’argent !', 'Vide la caisse, tout de suite !']), 2.4); (VIE.braq)[I.nom] = VIE.jour + 1;
  for (const p of M3.gens) if (p !== c && p !== M3.vigile) { if (Math.random() < .5 || p.assis) { p.peur = 1; } else { p.fuit = 1; p.assis = 0; } }
}
function majBraque(dt) {
  const b = M3.br; if (!b) return ''; b.t += dt; const c = M3.cais, d = Math.hypot(c.x - INT.x, c.z - INT.z); if ((b.alarme -= dt) < 0 && !b.son) { b.son = 1; b.al = 0; M3.alarme ||= .01; } if (b.son && (b.al = (b.al || 0) - dt) < 0) { b.al = .5; nt(980, 0, .22, .05, 'square'); nt(740, .25, .22, .05, 'square'); }
  if (b.fini) return ''; if (b.refus) { if (b.t > 2.4 && !b.dit) { b.dit = 1; texteM('Caisse :', pick(['Non ! J’appelle la police, sortez !', 'Vous ne me faites pas peur.', 'Hors de question.']), 3); } if (b.t > 2.4 && !c.ko) return ''; if (c.ko) b.refus = 0; return ''; }
  if (d > 3.4) { b.fini = 1; P.garde = 1; c.mains = 0; return ''; } c.mains = 1; const k = Math.min(1, Math.max(0, b.t - 1.6) / b.dur), pr = Math.round(b.tot * k); if (pr > b.pris) { st.argent += pr - b.pris; b.pris = pr; if ((b.n = (b.n || 0) - dt) < 0) { b.n = .35; nt(1400 + Math.random() * 500, 0, .05, .06, 'triangle'); if (!occupe(c.m) && !c.ko) geste(c.m, 'u_Interact', { v: 2.4 }); } }
  if (k >= 1) { b.fini = 1; P.garde = 1; c.mains = 0; sfx.prise(); annonce('Caisse vidée', `${eur(b.tot)}. Pars avant la police !`, 3); sauve(); } return `La caisse se vide : ${eur(b.pris)}. Reste près du comptoir.`;
}
/* coup donné à l'intérieur */
function coupM() { if (P.cd > 0) return; P.cd = .5; P.garde = Math.max(P.garde, 2); geste(P.mesh, pick(['u_Punch_Jab', 'u_Punch_Cross']), { v: 1.9, fondu: .06 }); sfx.vent(); let q = null, bd = 1.45; for (const p of M3.gens) { if (p.ko) continue; const d = Math.hypot(p.x - INT.x, p.z - INT.z); if (d < bd && Math.abs(angle(Math.atan2(p.x - INT.x, p.z - INT.z), P.h)) < .9) { bd = d; q = p; } }
  if (!q) { const c = M3.cais; if (c && !M3.br && Math.hypot(c.x - INT.x, c.z - INT.z) < 2.6 && Math.abs(angle(Math.atan2(c.x - INT.x, c.z - INT.z), P.h)) < .7) braque(); return; }
  setTimeout(() => { if (!M3.on) return; sfx.poing(); q.vie = (q.vie ?? (q === M3.vigile ? 5 : 3)) - 1; secousse = calm ? 0 : .1; q.assis = 0; if (q.vie <= 0) { q.ko = 1; q.t = 0; q.m.userData.un = null; joue(q.m, 'u_Death01', .1, { un: true, relance: true, v: 1.5 }); M3.crime = 'ko'; } else { geste(q.m, pick(['u_Hit_Chest', 'u_Hit_Head']), { fondu: .05 }); q.fache = q === M3.vigile || Math.random() < .45 ? 1 : 0; if (!q.fache && q !== M3.cais) q.fuit = 1; M3.crime ||= 'coup'; } M3.alarme ||= .01; }, 190); }
/* réactions : à genoux, fuite vers la sortie, vigile qui intervient */
function reagitM(p, dt) {
  if (p.ko) { p.m.position.set(p.x, 0, p.z); animPerson(p.m, 0, dt, { pose: 'u_Death01' }); return true; }
  if (p.fuit) { const l = Math.abs(p.z - 4.6) < .3 || p.z < 4.6 ? [0, .2] : [p.x, 4.5], dx = l[0] - p.x, dz = l[1] - p.z, d = Math.hypot(dx, dz) || 1; p.h += angle(Math.atan2(dx, dz), p.h) * clamp(dt * 9, 0, 1); p.x += dx / d * 4.4 * dt; p.z += dz / d * 4.4 * dt; if (p.z < .5) { p.x = 90; p.fuit = 0; p.peur = 1; } p.m.position.set(p.x, 0, p.z); p.m.rotation.y = p.h; animPerson(p.m, 4.4, dt); return true; }
  if (p.fache || (p === M3.vigile && (M3.br || M3.crime))) { const dx = INT.x - p.x, dz = INT.z - p.z, d = Math.hypot(dx, dz) || 1; p.h += angle(Math.atan2(dx, dz), p.h) * clamp(dt * 9, 0, 1); let v = 0; if (d > .95) { v = 3.4; const X = p.x + dx / d * v * dt, Z = p.z + dz / d * v * dt; if (!bloqueM(X, p.z, .22)) p.x = X; if (!bloqueM(p.x, Z, .22)) p.z = Z; } else if ((p.cd = (p.cd ?? .5) - dt) < 0) { p.cd = rr(.9, 1.6); geste(p.m, pick(['u_Punch_Jab', 'u_Punch_Cross']), { v: 1.6, fondu: .06 }); setTimeout(() => { if (M3.on && !p.ko && Math.hypot(INT.x - p.x, INT.z - p.z) < 1.3) { sfx.poing(); st.vie -= 11; $('degats').style.opacity = .5; setTimeout(() => { $('degats').style.opacity = 0; }, 160); if (!occupe(P.mesh)) geste(P.mesh, 'u_Hit_Chest', { fondu: .05 }); if (st.vie <= 0) maitrise(); } }, 220); } p.m.position.set(p.x, 0, p.z); p.m.rotation.y = p.h; animPerson(p.m, v, dt, { garde: 1 }); return true; }
  if (p.peur) { p.m.position.set(p.x, 0, p.z); animPerson(p.m, 0, dt, { pose: 'u_Fixing_Kneeling' }); return true; }
  if (p.mains) { p.h += angle(Math.atan2(INT.x - p.x, INT.z - p.z), p.h) * clamp(dt * 6, 0, 1); }
  return false;
}
/* maîtrisée dans le magasin : la police l'attend dehors */
function maitrise() { if (M3.mait) return; M3.mait = 1; st.vie = 30; const L = crimesM(); sortM(() => { for (const k of L) st.delits[k] = (st.delits[k] || 0) + 1; annonce('Maîtrisée', 'On t’a retenue jusqu’à l’arrivée de la police.', 3); st.mode = 'arret'; st.arT = 2.5; }); }
const crimesM = () => { const l = []; if (M3.br && (M3.br.pris || M3.br.refus)) l.push(st.arme ? 'braqueA' : 'braque'); if (M3.crime) l.push(M3.crime); if (M3.panier.length) l.push('volmag'); if (M3.note > 0) l.push('grivele'); return l; };
/* passer la porte : seule, avec le panier, sans payer l'addition, ou après un braquage */
function passePorte() {
  const L = crimesM(), al = M3.alarme || 0, bu = total(), n = M3.panier.length; for (const e of M3.panier) { st.sac[e.p[0]] = (st.sac[e.p[0]] || 0) + 1; objetGagne(e.p); } if (n) { st.sacT = 1; for (let i = 0; i < 6; i++) nt(i % 2 ? 1300 : 1700, i * .16, .14, .12, 'square'); } M3.panier = []; const vu = M3.br || M3.crime || M3.vigile || Math.random() < .7, note = M3.note; if (!L.length) return sortM();
  sortM(() => { P.garde = 0; if (n) annonce(vu ? 'Le portique a sonné' : '', `${n} article${n > 1 ? 's' : ''} sans payer (${eur(bu)}).${vu ? ' Cours !' : ' Personne n’a rien vu.'}`, 3); else if (note && !M3.br) annonce('', `Partie sans payer l’addition (${eur(note)}).`, 3); if (vu) for (const k of L) { dT[k] = 0; delit(k); } if (al > 14) appel = Math.min(appel || 9, .5); for (const p of [...pietons]) if (L.some(k => /braque|ko/.test(k)) && Math.hypot(p.x - P.x, p.z - P.z) < 14) p.peur = 4; sauve(); });
}
