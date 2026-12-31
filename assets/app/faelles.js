// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Fælles: hjælpefunktioner, brugerens valg, tal og enheder, panel og vinduer
'use strict';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const forTitel = document.title;       // sidens egen titel, når intet opslag er åbent
const DANSK = AtlasSprog.id === 'da', I = ' ' + AtlasSprog.tekst('i') + ' ', stedN = AtlasSprog.sted, byN = n => stedN(['b', n]);
const nf = d => new Intl.NumberFormat(AtlasSprog.locale, { maximumFractionDigits: d, minimumFractionDigits: 0 });
const tal = (v, d = 0) => nf(d).format(v).replace(/^[-−]0$/, '0');
const api = async (a, p = {}, post) => {
  let r, d;
  try { r = await fetch('api.php?' + new URLSearchParams({ a, ...p, ...(['wiki', 'by', 'naerved'].includes(a) ? { lang: AtlasSprog.id } : {}) }), post ? { method: 'POST', headers: { 'X-Atlas': 'atlas' } } : {}); d = await r.json(); }
  catch { throw Error(AtlasSprog.tekst('Serveren svarede ikke rigtigt. Kontrollér, at PHP kører.')); }
  if (!r.ok || d.fejl && !d.id) throw Error(AtlasSprog.fejl(d.fejl || 'Ukendt fejl'));
  const g = r.headers.get('X-Atlas-Gemt'); if (g && !Array.isArray(d)) d.gammel = true;   // svaret kommer fra browserens offlinekopi
  return d;
};
let L = {}, S = [], D = null, arv = [], valgt = null, by = null, visning = null, fok = null, nr = 0;
const husk = (() => { try { return JSON.parse(localStorage.atlas || '{}'); } catch { return {}; } })();
let laas = false;                          // åbnes et delt link, må det ikke ændre brugerens egne valg
const gem = (k, v) => { if (laas) return; husk[k] = v; try { localStorage.atlas = JSON.stringify(husk); } catch {} };
const DELE = { Europa: [14, 54, 3.9], Asien: [90, 32, 2], Afrika: [18, 2, 2.3], Nordamerika: [-95, 48, 1.9], Sydamerika: [-60, -22, 2.3], Oceanien: [152, -22, 2.4], Antarktis: [0, -85, 1.6], Norden: [12, 65, 5.2] };
const NORDEN = ['DNK', 'NOR', 'SWE', 'FIN', 'ISL', 'FRO', 'GRL', 'ALA'];
const TEMA = ['#fff7bc', '#fee391', '#fec44f', '#fe9929', '#ec7014', '#cc4c02', '#8c2d04'];
const ART = { b: AtlasSprog.tekst('By'), h: AtlasSprog.tekst('Hav'), m: AtlasSprog.tekst('Bjergkæde'), o: AtlasSprog.tekst('Ørken'), g: AtlasSprog.tekst('Landskab'), i: AtlasSprog.tekst('Ø'), t: AtlasSprog.tekst('Bjerg'), f: AtlasSprog.tekst('Flod'), s: AtlasSprog.tekst('Sø') };
const AREAL = 'AG.SRF.TOTL.K2';
const mia = v => Math.abs(v) >= 1e12 ? tal(v / 1e12, 2) + ' ' + AtlasSprog.tekst('bio.') : Math.abs(v) >= 1e9 ? tal(v / 1e9, 1) + ' ' + AtlasSprog.tekst('mia.') : Math.abs(v) >= 1e6 ? tal(v / 1e6, 1) + ' ' + AtlasSprog.tekst('mio.') : tal(v);
const fmt = (k, v, kort) => { const d = D.def[k]; const t = k === 'NY.GDP.MKTP.CD' || kort && Math.abs(v) >= 1e6 ? mia(v) : tal(v, d.d); return d.e === 'US$' ? DANSK ? t + ' $' : v < 0 ? '−$' + t.replace(/^[-−]/, '') : '$' + t : d.e === '%' || d.e === '% om året' ? t + ' ' + AtlasSprog.tekst(d.e) : d.e ? t + ' ' + AtlasSprog.tekst(d.e) : t; };
const valutaNavn = c => { if (AtlasSprog.id === 'da') return c[1]; try { return new Intl.DisplayNames([AtlasSprog.locale], {type:'currency'}).of(c[0]) || AtlasSprog.tekst(c[1]); } catch { return AtlasSprog.tekst(c[1]); } };
// Wikidata har navne på begge sprog. Er de engelske ikke hentet endnu, bruges de danske.
const fakta = k => { const f = D.fakta[k] || {}; if (DANSK) return f; const u = { ...f }; for (const q of ['form', 'stat', 'reg', 'top']) if (f[q + ':en']) u[q] = f[q + ':en']; return u; };
const arvNavn = a => DANSK ? a.n : a.en || a.n;
const vaerdi = (k, l) => { const v = D.tal[k] && D.tal[k][l]; return v ? v[0] : null; };
// Tal, der ligger langt uden for det normale, er næsten altid tastefejl hos kilden. De vises, men tæller ikke med.
const usikker = (k, v) => { const g = D.def[k] && D.def[k].gr; return !!g && v !== null && (v < g[0] || v > g[1]); };
const tvivl = (k, l) => usikker(k, vaerdi(k, l)) ? AtlasSprog.html('<em class="tvivl" title="Tallet ligger langt uden for det normale og er sandsynligvis en fejl hos kilden">usikkert</em>') : '';
const verdenT = k => { const v = D.verden && D.verden[k]; return v && k !== 'SM.POP.NETM' ? AtlasSprog.saetning`Verden: ${fmt(k, v[0], true)}` : ''; };
// Tallene i grupper: [[Befolkning, [koder]], …]
const talGrupper = () => { const g = {}; for (const k in D.def) (g[D.def[k].g] ??= []).push(k); return Object.entries(g); };
const grad = (v, p, m) => { const a = Math.abs(v), g = Math.floor(a), n = Math.round((a - g) * 60); return `${n === 60 ? g + 1 : g}°${String(n === 60 ? 0 : n).padStart(2, '0')}′ ${v < 0 ? m : p}`; };
const posT = (x, y) => `${grad(y, 'N', 'S')}, ${grad(x, DANSK ? 'Ø' : 'E', DANSK ? 'V' : 'W')}`;
const dato = t => new Date(t * 1000).toLocaleDateString(AtlasSprog.locale, { day: 'numeric', month: 'short', year: 'numeric' });
const mOver = h => h < 0 ? AtlasSprog.saetning`${tal(-h)} m under havets overflade` : AtlasSprog.saetning`${tal(h)} m over havet`;
const landLink = k => L[k] ? AtlasSprog.skabelon`<button class="link" data-land="${k}">${esc(L[k].n)}</button>` : '';
const wbLink = (k, l) => `https://data.worldbank.org/indicator/${k}` + (l ? `?locations=${L[l].i2.toUpperCase()}` : '');
const kildeT = (k, l) => { const v = D.tal[k] && D.tal[k][l]; return !v ? '' : AtlasSprog.tekst('Kilde:') + ' ' + (k === AREAL ? 'world-countries' : v[2] ? 'Natural Earth' : AtlasSprog.tekst('Verdensbanken')) + (v[1] ? ', ' + v[1] : ''); };
const aarSpan = a => { const y = a.map(v => v[1]).filter(Boolean); if (!y.length) return ''; const x = Math.min(...y), z = Math.max(...y); return x === z ? String(z) : x + '–' + z; };
const kildeK = k => k === AREAL ? 'world-countries' : [...new Set(Object.values(D.tal[k] || {}).map(v => v[2] ? 'Natural Earth' : AtlasSprog.tekst('Verdensbanken')))].sort().reverse().join(', ');
const rang = (k, l) => { if (!L[l].selv) return null; const v = vaerdi(k, l); if (v === null || usikker(k, v)) return null; let r = 1, n = 0; for (const q in D.tal[k]) if (L[q] && L[q].selv && !usikker(k, D.tal[k][q][0])) { n++; if (D.tal[k][q][0] > v) r++; } return [r, n]; };

// ================================================= panel og vinduer
const panel = $('#panel'), ind = $('#indhold'), vin = $('#vindue');
// Browserens egen fejl, når der ikke er forbindelse, er på engelsk og siger ikke meget
const fejlT = e => e instanceof TypeError ? AtlasSprog.tekst('Der er ingen forbindelse, og filen er ikke gemt til offlinebrug.') : e.message;
// Bruges tasterne, flyttes fokus ind i panelet, når det åbnes, og tilbage igen, når det lukkes. Med mus sker der intet.
let tast = false, foer = null; addEventListener('keydown', () => { tast = true; }, true); addEventListener('pointerdown', () => { tast = false; }, true);
function visFokus(nyt) {
  const a = document.activeElement; if (!tast || a && a.id === 'kort' && visning !== 'punkt' || ind.contains(a) && a !== ind || !nyt && a !== document.body) return;
  if (nyt && a && a !== document.body) foer = a; const h = $('h2', ind); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function vis(navn, html) { const nyt = visning !== navn; if (visning === 'quiz' && navn !== 'quiz') quizSlut(); if (visning === 'krig' && navn !== 'krig') krigSlut(); if (visning === 'erhverv' && navn !== 'erhverv') erhvSlut(); if (visning === 'park' && navn !== 'park') parkSlut(); if (visning === 'dyr' && navn !== 'dyr') dyrSlut(); if (visning === 'storbyer' && navn !== 'storbyer') stbSlut(); if (visning === 'pyramide' && navn !== 'pyramide') pyrStop(); if (visning === 'rejser' && navn !== 'rejser') opdStop(); visning = navn; panel.hidden = false; ind.innerHTML = html; ind.scrollTop = 0; visFokus(nyt); $$('#menu [data-vis]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vis === navn || b.dataset.vis === 'maal' && maaler || b.dataset.vis === 'her' && herTil || b.dataset.vis === 'klassikere' && navn === 'rejser' || b.dataset.vis === 'kultur' && ['pyramide', 'storbyer'].includes(navn))); return ++nr; }
function luk() { if (tast && panel.contains(document.activeElement)) (foer && foer.isConnected && foer.offsetParent ? foer : $('#kort')).focus({ preventScroll: true }); foer = null; if (visning === 'rejser') opdStop(); if (visning === 'quiz') quizSlut(); if (visning === 'krig') krigSlut(); if (visning === 'erhverv') erhvSlut(); if (visning === 'park') parkSlut(); if (visning === 'dyr') dyrSlut(); if (visning === 'storbyer') stbSlut(); if (visning === 'pyramide') pyrStop(); panel.hidden = true; visning = null; nr++; valgt = null; by = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); Kort.engang(null); $$('#menu [data-vis]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vis === 'maal' && maaler || b.dataset.vis === 'her' && herTil)); history.replaceState(null, '', location.pathname + location.search); document.title = forTitel; }
$('#luk').onclick = luk;
function vindue(html, bred) { vin.className = bred === true ? 'bred' : bred || ''; vin.innerHTML = AtlasSprog.skabelon`<button class="lukv" aria-label="Luk">×</button>${html}`; const st = $('.tavle,.dtop~.dbund', vin); if (st) st.insertAdjacentHTML('beforeend', meldKnap()); $('.lukv', vin).onclick = () => vin.close(); if (!vin.open) vin.showModal(); }
vin.addEventListener('click', e => { if (e.target === vin) vin.close(); });
