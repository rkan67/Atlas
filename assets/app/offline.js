// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Offlinebrug: tilmelding af sw.php, og hentning af hele atlasset
'use strict';

// ================================================= uden forbindelse
// 'usikker': adressen må ikke. 'fejl': browseren sagde nej. 'fra': slået fra af brugeren. 'til': virker. 'venter': gøres klar
let offTil = 'venter', offFil = null, offTal = null, offFejl = '';
const offRod = new URL('./', location.href).pathname, offCache = 'atlas-filer ' + offRod, offUrl = n => new URL(offRod + n, location.href).href;
const offVis = () => { if (visning === 'data' && $('#off')) { $('#off').innerHTML = offHtml(); } };
const offListe = async () => { const r = await fetch('sw.php?liste=1'); if (!r.ok) throw Error('sw.php'); return (await r.json()).filer; };
async function offGemte() { const c = await caches.open(offCache), m = await c.match(offUrl('_liste')); return m ? m.json() : {}; }
async function offMangler() { const g = await offGemte(); return (await offListe()).filter(([n, b, t]) => g[n] !== t); }

async function offStart() {
  if (!isSecureContext || !('serviceWorker' in navigator) || !window.caches) { offTil = 'usikker'; return offVis(); }
  if (husk.off === false) { offTil = 'fra'; return offVis(); }
  offTil = 'venter'; offVis();
  try {
    const r = await navigator.serviceWorker.register('sw.php', { updateViaCache: 'none' }), ny = r.installing;
    await Promise.race([navigator.serviceWorker.ready, new Promise((_, nej) => { if (ny) ny.addEventListener('statechange', () => { if (ny.state === 'redundant') nej(Error()); }); setTimeout(nej, 90000, Error()); })]);
    (await navigator.serviceWorker.ready).active.postMessage({ sprog: AtlasSprog.id }); offTil = 'til';
    if (husk.off === 'alt') offAlt(true); else setTimeout(() => offFlag().catch(() => {}), 4000);
  } catch (e) { offTil = 'fejl'; console.warn(e); }
  offVis();
}
async function offFlag() {                   // flagene hentes stille bagefter, så landesider og quiz også har dem uden forbindelse
  const a = (await offMangler()).filter(q => q[0].startsWith('flag/')); if (!a.length) return; const c = await caches.open(offCache), g = await offGemte();
  await Promise.all(Array.from({ length: 4 }, async () => { let q; while ((q = a.shift())) { const r = await fetch(q[0]); if (!r.ok) return; await c.put(offUrl(q[0]), r); g[q[0]] = q[2]; } }));
  if (husk.off !== false && !offTal) await c.put(offUrl('_liste'), new Response(JSON.stringify(g), { headers: { 'Content-Type': 'application/json' } }));
}
async function offAlt(stille) {              // henter kun det, der mangler eller er ændret siden sidst
  if (offTal) return; offFejl = '';
  try {
    const a = await offMangler(), g = await offGemte(), c = await caches.open(offCache), k = [...a]; if (a.length || !stille) { offTal = [0, a.length]; offVis(); }
    if (!stille && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const gem = () => c.put(offUrl('_liste'), new Response(JSON.stringify(g), { headers: { 'Content-Type': 'application/json' } }));
    const hent = async () => { let q; while ((q = k.shift())) { const r = await fetch(q[0], { cache: 'no-cache' }); if (!r.ok) throw Error(q[0]); await c.put(offUrl(q[0]), r); g[q[0]] = q[2]; if (offTal) { offTal[0]++; if ($('#offp')) $('#offp').textContent = offTekst(); } } };
    try { await Promise.all(Array.from({ length: 6 }, hent)); } finally { k.length = 0; await gem(); }
    gem_off('alt');
  } catch (e) { if (!stille) offFejl = e.name === 'QuotaExceededError' ? AtlasSprog.tekst('Der er ikke plads nok i browseren.') : AtlasSprog.tekst('Hentningen blev afbrudt. Tryk igen for at fortsætte.'); }
  offTal = null; offVis();
}
const gem_off = v => gem('off', v), offTekst = () => AtlasSprog.saetning`Henter ${offTal[0]} af ${offTal[1]} filer …`;
async function offSlet() {
  gem_off(false); for (const n of await caches.keys()) if (n.endsWith(' ' + offRod) && n.startsWith('atlas-')) await caches.delete(n);
  const r = await navigator.serviceWorker.getRegistration(offRod); if (r) await r.unregister(); offTil = 'fra'; offVis();
}
function offHtml() {
  if (offTil === 'til' && !offFil) offListe().then(a => { offFil = a.reduce((s, q) => s + q[1], 0); offVis(); }).catch(() => {});
  const mb = offFil ? ` (${tal(offFil / 1048576)} MB)` : '';
  return offTil === 'usikker' ? AtlasSprog.html('<p>Browseren tillader kun offlinebrug, når atlasset åbnes med https eller på localhost.</p>')
    : offTil === 'fejl' ? AtlasSprog.html('<p>Browseren ville ikke slå offlinebrug til. Det sker typisk, når adressen begynder med https, og certifikatet ikke er godkendt på computeren. Godkend certifikatet, eller åbn atlasset med http://localhost.</p><div class="knapper"><button class="knap" data-off="til">Prøv igen</button></div>')
    : offTil === 'fra' ? AtlasSprog.html('<p>Offlinebrug er slået fra.</p><div class="knapper"><button class="knap" data-off="til">Slå offlinebrug til</button></div>')
    : offTil === 'venter' ? AtlasSprog.html('<p class="vent">Gør klar til offlinebrug …</p>')
    : (husk.off === 'alt' && !offTal ? AtlasSprog.html('<p>Hele atlasset er gemt i browseren og virker uden forbindelse. Vejr og opslag, du har set før, vises med de gemte oplysninger.</p>') : AtlasSprog.html('<p>Kortet, søgningen og det, du allerede har åbnet, virker uden forbindelse. Gem hele atlasset for også at få alle historiske kort, flag, små byer og de fineste kyster med.</p>'))
      + (offFejl ? AtlasSprog.skabelon`<div class="besked">${esc(offFejl)}</div>` : '')
      + AtlasSprog.skabelon`<div class="knapper">${offTal ? AtlasSprog.skabelon`<span id="offp" role="status">${offTekst()}</span>` : husk.off === 'alt' ? '' : AtlasSprog.skabelon`<button class="knap" data-off="alt">Gem hele atlasset${mb}</button>`}${offTal ? '' : AtlasSprog.html('<button class="knap" data-off="slet">Slet offlinekopien</button>')}</div>`;
}
ind.addEventListener('click', e => { const b = e.target.closest('[data-off]'); if (!b) return; if (b.dataset.off === 'alt') offAlt(); else if (b.dataset.off === 'slet') offSlet(); else { gem_off(true); offStart(); } });
