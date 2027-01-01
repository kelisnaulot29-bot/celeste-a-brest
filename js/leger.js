'use strict';
/* ===== Tablettes et téléphones : même ville, mais une mémoire bien plus petite. LEGER = 0 ordinateur, 1 essai plus net, 2 tablette, 3 secours après un plantage ===== */
const LEGER = (() => {
  const u = /[?&]leger=(\d)/.exec(location.search); if (u) return +u[1];
  const tactil = matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 1 && /Macintosh|iPad|iPhone|Android/.test(navigator.userAgent)); let n = 0;
  /* le drapeau reste levé quand la page a été tuée en plein jeu : au retour, on allège encore */
  try { const L = localStorage, k = 'brest-enjeu', baisse = () => L.removeItem(k), leve = () => L.setItem(k, '1'); n = +L.getItem('brest-plante') || 0; if (L.getItem(k)) L.setItem('brest-plante', ++n); leve(); addEventListener('pagehide', baisse); addEventListener('pageshow', leve); document.addEventListener('visibilitychange', () => document.hidden ? baisse() : leve()); } catch (e) { }
  return tactil ? (n || navigator.deviceMemory < 3 ? 3 : 2) : n > 1 ? 2 : 0;
})();
/* taille des images envoyées à la carte graphique : la moitié sur tablette, le relief encore moins */
if (LEGER) window.TXMAX = (T, m) => { if (T.ciel) return m; if (!(T instanceof HTMLImageElement)) return Math.min(m, 1024); return Math.min(m, T.petit ? (LEGER > 2 ? 64 : 256) : LEGER > 1 && !T.net ? 256 : T.net ? 1024 : 512); };
/* les gros tableaux de la ville sont rendus à la mémoire une fois dans la carte graphique */
let VILLE_C = false; const oublie = function () { this.array = null; };
/* tableau qui grandit sans gaspiller */
class Pile {
  constructor() { this.a = new Float32Array(96); this.n = 0; }
  push(...v) { const l = v.length; if (this.n + l > this.a.length) { const b = new Float32Array(Math.max(this.n + l, Math.ceil(this.a.length * 1.6))); b.set(this.a.subarray(0, this.n)); this.a = b; } const a = this.a; let n = this.n; for (let i = 0; i < l; i++) a[n + i] = v[i]; this.n = n + l; return this.n; }
  get length() { return this.n; }
  set length(n) { this.n = n; }
  coupe() { const r = this.a.slice(0, this.n); if (LEGER && VILLE_C) { this.a = new Float32Array(0); this.n = 0; } else this.a = r; return r; }
}
addEventListener('webglcontextlost', e => { e.preventDefault(); try { localStorage.setItem('brest-plante', (+localStorage.getItem('brest-plante') || 0) + 1); localStorage.removeItem('brest-enjeu'); } catch (x) { } const d = document.createElement('div'); d.style = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#101a1e;color:#fff;font:700 20px Barlow,sans-serif;text-align:center;padding:24px'; d.innerHTML = '<button style="font:inherit;padding:16px 26px;border:0;border-radius:12px;background:#f6c436;color:#101a1e">L’appareil manque de mémoire. Touche ici pour reprendre en version allégée</button>'; d.onclick = () => location.reload(); document.body.append(d); }, true);
if (!LEGER) document.body.classList.add('flou'); /* verre dépoli : seulement sur ordinateur, trop lourd pour une tablette */
