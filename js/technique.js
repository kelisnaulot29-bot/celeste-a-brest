'use strict';
/* ===== Les techniques d'image, en grand en haut à gauche. Le texte suit l'heure, la météo et l'endroit ; touche G pour l'afficher ou le cacher ===== */
const TECHN = ['HDRI<br>sky lighting', 'Physically<br>based materials', 'Soft<br>shadows', 'Volumetric<br>light', 'Atmospheric<br>fog', 'Golden hour<br>lighting', 'Global<br>illumination', 'Ambient<br>occlusion', 'Subsurface<br>scattering', 'Fresnel<br>reflections', 'Emissive<br>lights', 'Bloom<br>and glow', 'Filmic<br>color grading'];
const TECH = { on: true, n: -1, t: 0, l: '', i: 0, k: 0 }; try { TECH.on = localStorage.getItem('brest-tech') !== '0'; } catch (e) { }
/* ce que le moteur est vraiment en train de faire ressortir, du plus visible au moins visible (numéros de 1 à 13) */
function techDuMoment() {
  const el = hautSoleil(st.heure), eau = [[14, 0], [-14, 0], [0, 14], [0, -14]].some(([a, b]) => enEau(P.x + a, P.z + b)) || D.bassins.some(b => P.x > b.b[0] - 12 && P.x < b.b[2] + 12 && P.z > b.b[1] - 12 && P.z < b.b[3] + 12), vert = sorteV(P.x, P.z) % 8 > 0;
  if (pluie > .35 || MOUIL.value > .45) return ['pluie', ...(el > -.02 ? [10, 5, 13] : [10, 11, 5])];
  if (el < -.02) return ['nuit', ...(eau ? [11, 10, 12] : [11, 12, 13])];
  if (el < .05) return ['brune', 13, 1, 12];
  if (el < .27) return ['dore', ...(eau ? [6, 10, 4] : vert ? [6, 9, 4] : [6, 4, 7])];
  return ['jour', ...(eau ? [10, 7, 1] : vert ? [9, 8, 3] : [7, 8, 2, 3])];
}
function ecrisTech(n) { const e = $('tech'); e.style.opacity = 0; clearTimeout(TECH.to); TECH.to = setTimeout(() => { $('techN').textContent = String(n).padStart(2, '0'); $('techB').style.width = n / 13 * 100 + '%'; $('techT').innerHTML = TECHN[n - 1]; e.style.opacity = 1; }, TECH.n < 0 || calm ? 0 : 350); TECH.n = n; }
function majTech(dt) {
  if (!TECH.on || mobile) return; TECH.t -= dt; if ((TECH.k -= dt) > 0) return; TECH.k = .5; const [ph, ...l] = techDuMoment(), c = l.join();
  /* le temps change : tout de suite le texte de ce temps-là ; seul l'endroit change : on finit le texte en cours s'il convient encore */
  if (c !== TECH.l) { const i = ph === TECH.ph ? l.indexOf(TECH.n) : -1; TECH.l = c; TECH.ph = ph; TECH.i = Math.max(0, i); if (i < 0) { TECH.t = 12; if (l[0] !== TECH.n) ecrisTech(l[0]); } return; }
  if (TECH.t > 0) return; TECH.t = 12; TECH.i = (TECH.i + 1) % l.length; if (l[TECH.i] !== TECH.n) ecrisTech(l[TECH.i]);
}
function choixTech(on) { TECH.on = on && !mobile; document.body.classList.toggle('tech', TECH.on); $('textes').textContent = `Textes : ${TECH.on ? 'oui' : 'non'}`; TECH.k = 0; try { localStorage.setItem('brest-tech', on ? '1' : '0'); } catch (e) { } }
$('textes').addEventListener('click', () => choixTech(!TECH.on)); addEventListener('keydown', e => { if (e.code === 'KeyG' && !e.repeat && !e.ctrlKey && !e.metaKey && st.mode === 'jeu' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) choixTech(!TECH.on); });
if (mobile) $('textes').hidden = true; else choixTech(TECH.on);
