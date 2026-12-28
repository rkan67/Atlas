// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Del kortet som link, eller gem det som billede
'use strict';

// ================================================= del eller gem kortet
const LAGK = { b: 'byer', v: 'vand', n: 'natur', g: 'net', a: 'arv' }, ryd = n => +n.toFixed(3);
// Linket: først opslaget som før (#land=DNK), derefter kortets indstillinger som &navn=værdi
function linkLav() {
  const h = location.hash.slice(1).split('&')[0], v = Kort.v, u = [['k', v.stil], ['m', [ryd(v.lon), ryd(v.lat), ryd(v.k)].join()], ['l', Object.keys(LAGK).filter(k => Kort.lag[LAGK[k]]).join('') || '0'], ['n', niv]];
  if (v.globus) u.push(['g', 1]); if ($('#del').value) u.push(['d', Object.keys(DELE).indexOf($('#del').value) + 1]);
  if (v.stil === 'tema') { u.push(['t', $('#tema').value]); if (rejse) u.push(['y', rejse.aar]); if ($('#tema').value === ALLI && aValgt) u.push(['al', aValgt]); }
  if (v.stil === 'klima') { u.push(['q', $('#kvalg').value]); if (zFrem) u.push(['z', zFrem[1]]); } if (hi) u.push(['y', hi.aar[hi.i]]);
  if (Kort.lag.dag) u.push(['dn', dTid ? Math.round(dTid / 6e4) : 1]); if (tzLag) u.push(['tz', 1]); if (strPaa) u.push(['s', 1]); if (uro) u.push(['u', uro.per]);
  if (wk) u.push(['w', wk.felt + (wk.d ? ',' + wk.d.tid : '')]); if (visning === 'rejser') u.push(['r', opdValgt ?? 'alle']);
  const opslag = { land: 'land', sted: 'sted', punkt: 'her' }[visning]; return location.origin + location.pathname + '#' + [opslag && h.startsWith(opslag + '=') ? h : 'kort', ...u.map(([a, b]) => a + '=' + encodeURIComponent(b).replace(/%2C/g, ','))].join('&');
}
function linkLaes() {                      // [opslag, indstillinger eller null]
  const af = t => { try { return decodeURIComponent(t); } catch { return ''; } }, [h, ...r] = location.hash.slice(1).split('&'), o = {}; for (const q of r) { const i = q.indexOf('='); if (i > 0) o[q.slice(0, i)] = af(q.slice(i + 1)); }
  return o.k ? [af(h), o] : [af(location.hash.slice(1)), null];   // gamle links har ingen indstillinger
}
const vente = async (ok, ms = 8000) => { const t = Date.now(); while (!ok() && Date.now() - t < ms) await new Promise(r => setTimeout(r, 60)); };
async function linkBrug(o) {               // alt i linket kontrolleres, så et forkert link højst giver standardkortet
  laas = true;
  try {
    if (o.l !== undefined) for (const k in LAGK) { Kort.lag[LAGK[k]] = o.l.includes(k); const i = $(`[data-lag=${LAGK[k]}]`); if (i) i.checked = Kort.lag[LAGK[k]]; }
    if (['0', '1000', '5000', '15000'].includes(o.n) && +o.n !== niv) await byer(+o.n);
    globus(o.g === '1'); verdensdel(Object.keys(DELE)[o.d - 1] || '', false); if (Kort.lag.dag !== !!o.dn) dag(!!o.dn); if (+o.dn > 1) { const t = new Date(+o.dn * 6e4); if (!isNaN(t)) { dTid = t; dagVis(); } }
    const k = ['fysisk', 'politisk', 'tema', 'klima', 'historisk'].includes(o.k) ? o.k : 'fysisk';
    if (k === 'tema' && (Object.hasOwn(D.def, o.t || '') || o.t === ALLI)) $('#tema').value = o.t; if (k === 'klima') { $('#kvalg').value = o.q === 'plante' ? 'plante' : 'klima'; }
    if (k === 'historisk') hOensk = +o.y; stil(k); if (k === 'historisk') { await vente(() => hi && hi.fs); hOensk = null; }
    if (k === 'klima' && /^\d+$/.test(o.z) && KLASSISK[$('#kvalg').value].zoner[+o.z]) { await vente(() => zKort.v === $('#kvalg').value); await zPanel($('#kvalg').value, +o.z); }
    if (k === 'tema' && $('#tema').value === ALLI) aPanel(Object.hasOwn(AL, o.al || '') ? o.al : undefined); else if (k === 'tema' && +o.y > 1900 && $('#tema').value !== AREAL) await rejs($('#tema').value, +o.y);
    if (strPaa !== !!o.s) strSkift(!!o.s); if (o.tz) await tidSkift(true); if (['dag', 'uge', 'maaned'].includes(o.u)) { uroSkift(true); uro.per = o.u; $('#uper').value = o.u; uHent('s'); }
    if (o.r !== undefined) opdagelser(/^\d+$/.test(o.r) && REJSER[+o.r] ? +o.r : undefined);
    if (o.w) { const [f, t] = o.w.split(','); vejrSkift(true); if (Object.hasOwn(WF, f)) wk.felt = f; const n = Math.round((+t - Date.now() / 1000) / 10800); if (n > 0 && n <= 40) wGaa(n); wPanel(); }
  } catch (e) { console.warn(e); } finally { laas = false; }
}
function linkUdsnit(o) { const [a, b, k] = (o.m || '').split(',').map(Number); if (Math.abs(a) <= 180 && Math.abs(b) <= 90 && k > 0) Kort.til(a, b, Math.max(1, Math.min(220, k)), true); }

function kortNavn() {                      // forslag til overskrift
  const d = $('#del').value ? AtlasSprog.tekst($('#del').value) : '', s = Kort.v.stil, t = $('#tema').value;
  if (visning === 'rejser' && opdValgt !== null) return REJSER[opdValgt].n + ', ' + REJSER[opdValgt].aar; if (wk && wk.d) return WF[wk.felt].n + ', ' + wT(wk.d.tid); if (hi) return AtlasSprog.tekst('Verden') + ' ' + aarT(hi.aar[hi.i]);
  const n = s === 'tema' ? t === ALLI ? aValgt ? AL[aValgt].n : AtlasSprog.tekst('Forsvarsalliancer') : D.def[t].n + (rejse ? ' ' + rejse.aar : '') : s === 'klima' ? KLASSISK[$('#kvalg').value].navn : uro ? AtlasSprog.tekst('Jordskælv og vulkaner') : strPaa ? AtlasSprog.tekst('Havstrømme') : '';
  return d && n ? d + ': ' + n : d || n || (valgt && L[valgt] ? L[valgt].n : AtlasSprog.tekst('Verden'));
}
function forklar() {                       // signaturforklaringen som [{t: overskrift, r: [[farve, tekst, form]], g: farveskala}]
  const u = [], f = $('#forklaring'), s = Kort.v.stil;
  if (!f.hidden && (s === 'tema' || s === 'klima')) {
    let r = $$('div,button', f).filter(e => $('i', e) && !$('div,button', e)); const v = r.filter(e => e.getAttribute('aria-pressed') === 'true'); if (v.length) r = v;
    u.push({ t: $('b', f).textContent, r: r.map(e => [getComputedStyle($('i', e)).backgroundColor, e.textContent.trim()]) });
  }
  if (wk && wk.d) { const F = WF[wk.felt]; u.push({ t: `${F.n} (${F.e})`, g: F.s.map(q => q[1]), fra: tal(F.s[0][0], 1), til: tal(F.s[F.s.length - 1][0], 1) }); }
  if (uro) { const r = []; if (uro.s) r.push(['#d0021b', AtlasSprog.tekst('Skælv den seneste time'), 'o'], ['#f5820b', AtlasSprog.tekst('Skælv det seneste døgn'), 'o'], ['#f7cf2e', AtlasSprog.tekst('Ældre skælv'), 'o']); if (uro.v) r.push(['#d0021b', AtlasSprog.tekst('Vulkan i udbrud eller uro'), 't'], ['#a8541c', AtlasSprog.tekst('Udbrud siden år 1900'), 't']); if (r.length) u.push({ t: AtlasSprog.tekst('Jordskælv og vulkaner'), r }); }
  if (strPaa) u.push({ t: AtlasSprog.tekst('Havstrømme'), r: [['#d2342a', AtlasSprog.tekst('Varm')], ['#1f63b8', AtlasSprog.tekst('Kold')]] });
  if (mVis().lande && Object.keys(mig.lande).length && (s === 'fysisk' || s === 'politisk')) u.push({ t: AtlasSprog.tekst('Mine steder'), r: [['#3f9d63', AtlasSprog.tekst('Besøgt')], ['#e8b53a', AtlasSprog.tekst('Vil gerne hen')]] });
  return u;
}
function kortKilder() {
  const s = Kort.v.stil, t = $('#tema').value, k = ['Natural Earth']; if (niv && Kort.lag.byer) k.push('GeoNames (CC BY 4.0)');
  if (hi) k.unshift('Historical Basemaps, André Ourednik (GPL 3.0)'); else if (s === 'fysisk') k.push('NASA'); else if (s === 'klima') k.unshift($('#kvalg').value === 'plante' ? 'RESOLVE Ecoregions 2017 (CC BY 4.0)' : 'Köppen-Geiger, Rubel et al. 2017');
  else if (s === 'tema') k.unshift(t === ALLI ? AtlasSprog.tekst('Forsvarsalliancer') + ' ' + AtlasSprog.tekst(ALLIANCER.kontrolleret) : rejse ? AtlasSprog.tekst('Verdensbanken') + ' (CC BY 4.0), ' + rejse.aar : (kildeK(t) + ', ' + aarSpan(Object.values(D.tal[t] || {}))).replace(/, $/, ''));
  if (wk) k.push('NOAA GFS, PacIOOS'); if (uro) k.push('USGS', 'Smithsonian GVP', 'NASA EONET'); if (tzLag) k.push('Timezone Boundary Builder, OpenStreetMap (ODbL)'); if (Kort.lag.arv) k.push('UNESCO, Wikidata'); return [...new Set(k)].join(' · ');
}
function billedLav(titel, medForkl) {
  Kort.tegnNu(); const a = Kort.lerred, f = a.width / a.clientWidth, W = a.clientWidth, H0 = a.clientHeight;
  const halv = Kort.v.globus ? H0 : 1.3173 * Kort.skala() + 14, H = Math.min(H0, Math.round(2 * halv)), fra = (H0 - H) / 2;   // tomt papir over og under verdenskortet skæres væk
  const S = '"Segoe UI",system-ui,sans-serif', u = document.createElement('canvas'), g = u.getContext('2d'), top = titel ? 52 : 0, M = 16;
  const op = [], skrift = (t, x, y, font, farve = '#23292f') => op.push(() => { g.font = font; g.fillStyle = farve; g.fillText(t, x, y); }), maal = (t, font) => { g.font = font; return g.measureText(t).width; };
  let y = 24;                              // bunden lægges først ud, så højden kendes, og tegnes bagefter
  if (medForkl) for (const o of forklar()) {
    let x = M; const F = `13px ${S}`; skrift(o.t, x, y, `700 13px ${S}`); x += maal(o.t, `700 13px ${S}`) + 16; if (x > W * .45) { x = M; y += 21; }
    if (o.g) { const x0 = x, y0 = y, b = Math.min(240, W - M - x - 90), p = maal(o.fra, F) + 7; skrift(o.fra, x0, y0, F); op.push(() => { const q = g.createLinearGradient(x0 + p, 0, x0 + p + b, 0); o.g.forEach((c, i) => q.addColorStop(i / (o.g.length - 1), c)); g.fillStyle = q; g.fillRect(x0 + p, y0 - 11, b, 13); }); skrift(o.til, x0 + p + b + 7, y0, F); }
    else for (const [c, t, form] of o.r) { const b = 24 + maal(t, F) + 16; if (x + b - 16 > W - M && x > M) { x = M; y += 21; } const x0 = x, y0 = y; op.push(() => { g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); if (form === 'o') g.arc(x0 + 9, y0 - 4.5, 6, 0, 7); else if (form === 't') { g.moveTo(x0 + 9, y0 - 11); g.lineTo(x0 + 16, y0 + 1); g.lineTo(x0 + 2, y0 + 1); g.closePath(); } else g.rect(x0, y0 - 11, 18, 12); g.fill(); g.stroke(); }); skrift(t, x0 + 24, y0, F); x += b; }
    y += 27;
  }
  const mst = $('#maalestok'), bar = mst.style.visibility === 'hidden' ? 0 : parseFloat($('i', mst).style.width) || 0, bt = $('b', mst).textContent, y1 = y; let hoj = W - M;
  if (bar) { const b = bar + 8 + maal(bt, `12px ${S}`), x0 = W - M - b; hoj = x0 - 24; op.push(() => { g.strokeStyle = '#23292f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y1 - 8); g.lineTo(x0, y1); g.lineTo(x0 + bar, y1); g.lineTo(x0 + bar, y1 - 8); g.stroke(); }); skrift(bt, x0 + bar + 8, y1, `12px ${S}`); }
  let l = ''; const F2 = `12px ${S}`, linje = () => { skrift(l, M, y, F2, '#4d5963'); y += 17; }; for (const o of (AtlasSprog.tekst('Kilder:') + ' ' + kortKilder()).split(' ')) { if (l && maal(l + ' ' + o, F2) > (y < y1 + 8 ? hoj : W - M) - M) { linje(); l = o; } else l += (l ? ' ' : '') + o; } linje();
  skrift(`Atlas, © Rasmus Andersen · ${dato(Date.now() / 1000)}`, M, y, F2, '#4d5963'); y += 12;
  u.width = a.width; u.height = Math.round((top + H + y) * f); g.scale(f, f); g.fillStyle = '#fff'; g.fillRect(0, 0, W, top + H + y);
  if (titel) { let z = 25; while (z > 13 && maal(titel, `700 ${z}px Georgia,serif`) > W - 2 * M) z--; g.font = `700 ${z}px Georgia,serif`; g.fillStyle = '#1e4678'; g.fillText(titel, M, 34); }
  const ud = q => { const k = q.height / H0; g.drawImage(q, 0, fra * k, q.width, H * k, 0, top, W, H); }; ud(a); if (wk && wk.vind) ud(Kort.vindLaerred); g.strokeStyle = '#c6ced6'; g.lineWidth = 1; g.strokeRect(.5, top + .5, W - 1, H - 1); g.translate(0, top + H); op.forEach(q => q()); return u;
}
function delVindue() {
  if (!D) return; const link = linkLav(), lokal = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1)/.test(location.hostname) || !location.hostname.includes('.');
  vindue(AtlasSprog.skabelon`<div class="dbund del"><h2>Del eller gem kortet</h2><h3>Link til dette kort</h3><div class="dellink"><input id="dl" readonly value="${esc(link)}" aria-label="Link til dette kort"><button class="knap h" id="dk">Kopiér link</button></div><p class="under" style="margin-top:6px">Linket husker korttype, udsnit, årstal og lag. Mine steder kommer ikke med.${lokal ? AtlasSprog.tekst(' Det virker kun for dem, der kan åbne din server på dit eget netværk.') : ''}</p>
      <h3>Gem som billede</h3><div class="felter"><input id="dt" maxlength="90" value="${esc(kortNavn())}" placeholder="Titel (kan udelades)" aria-label="Titel (kan udelades)"></div><div class="flueben"><label><input type="checkbox" id="df" checked>Signaturforklaring</label></div><img id="dp" alt="Sådan bliver billedet"><div class="knapper"><button class="knap h" id="dg">Gem billede</button></div></div>`);
  const lav = () => billedLav($('#dt').value.trim(), $('#df').checked), vis1 = () => { if (!$('#dp')) return; const a = lav(), c = document.createElement('canvas'); c.width = Math.min(1100, a.width); c.height = Math.round(a.height * c.width / a.width); c.getContext('2d').drawImage(a, 0, 0, c.width, c.height); $('#dp').src = c.toDataURL('image/jpeg', .85); }; let ur1 = 0;
  $('#df').closest('.flueben').hidden = !forklar().length; vis1(); $('#df').onchange = vis1; $('#dt').oninput = () => { clearTimeout(ur1); ur1 = setTimeout(vis1, 250); };
  $('#dk').onclick = async e => { const i = $('#dl'); try { await navigator.clipboard.writeText(link); } catch { i.focus(); i.select(); document.execCommand('copy'); } e.target.textContent = AtlasSprog.tekst('Kopieret'); };
  $('#dg').onclick = () => { const n = $('#dt').value.trim().toLowerCase().replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, ''); lav().toBlob(b => { const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = AtlasSprog.tekst('atlas-kort') + (n ? '-' + n : '') + '.png'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); }); };
}
