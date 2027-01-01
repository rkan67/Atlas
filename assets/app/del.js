// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Del kortet som link, eller gem det som billede
'use strict';

// ================================================= del eller gem kortet
const LAGK = { b: 'byer', v: 'vand', n: 'natur', g: 'net', a: 'arv', p: 'park' }, ryd = n => +n.toFixed(3);
// Linket: først opslaget som før (#land=DNK), derefter kortets indstillinger som &navn=værdi
function linkLav(ud, titel) {
  const h = location.hash.slice(1).split('&')[0], v = Kort.v, e = ud || Kort.udsnit(), u = [['k', v.stil], ['m', [ryd(e.lon), ryd(e.lat), ryd(v.k)].join()], ['e', [+e.w.toPrecision(4), +e.h.toPrecision(4)].join()], ['l', Object.keys(LAGK).filter(k => Kort.lag[LAGK[k]] || k === 'p' && visning === 'park').join('') || '0'], ['n', niv]];
  if (v.globus) u.push(['g', 1]); if ($('#del').value) u.push(['d', Object.keys(DELE).indexOf($('#del').value) + 1]);
  if (v.stil === 'tema') { u.push(['t', $('#tema').value]); if (rejse) u.push(['y', rejse.aar]); if ($('#tema').value === ALLI && aValgt) u.push(['al', aValgt]); if ($('#tema').value === RELI && relV) u.push(['rv', relV]); if ($('#tema').value === SPRO && sprG) u.push(['sg', sprG]); }
  if (v.stil === 'klima') { u.push(['q', $('#kvalg').value]); if (zFrem) u.push(['z', zFrem[1]]); } if (hi) u.push(['y', hi.aar[hi.i]]);
  if (Kort.lag.dag) u.push(['dn', dTid ? Math.round(dTid / 6e4) : 1]); if (tzLag) u.push(['tz', 1]); if (strPaa) u.push(['s', 1]); if (uro) u.push(['u', uro.per]);
  if (wk) u.push(['w', wk.felt + (wk.d ? ',' + wk.d.tid : '')]); if (visning === 'rejser') u.push(['r', opdValgt ?? 'alle']); if (erhv) u.push(['i', (erhv.valgt || 'alle') + (erhv.valgt ? '' : ',' + [...eGrupper()].join(''))]); if (dyrV) u.push(['dy', dyrV.valgt || (dyrV.region ? 'r-' + dyrV.region : 'alle')]); if (krig) u.push(['f', krig.k.id + (krig.nr === null ? '' : ',' + (krig.nr + 1))]); if (titel) u.push(['o', titel]);
  const opslag = { land: 'land', sted: 'sted', punkt: 'her', park: 'park', ordbog: 'ord', pyramide: 'pyramide', storbyer: h.startsWith('storby=') ? 'storby' : 'storbyer', kultur: 'kultur', religion: h.startsWith('tro=') ? 'tro' : 'religion', sprog: h.startsWith('sprog=') ? 'sprog' : 'sprogfamilie' }[visning]; return location.origin + location.pathname + '#' + [opslag && (h.startsWith(opslag + '=') || h === opslag) ? h : 'kort', ...u.map(([a, b]) => a + '=' + encodeURIComponent(b).replace(/%2C/g, ','))].join('&');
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
    if (k === 'tema' && (Object.hasOwn(D.def, o.t || '') || o.t === ALLI || Object.hasOwn(KUL, o.t || ''))) $('#tema').value = o.t; if (k === 'tema') { relV = Object.hasOwn(RVALG, o.rv || '') ? o.rv : ''; sprG = SPG[+o.sg] ? +o.sg : 0; } if (k === 'klima') { $('#kvalg').value = o.q === 'plante' ? 'plante' : 'klima'; }
    if (k === 'historisk') hOensk = +o.y; stil(k); if (k === 'historisk') { await vente(() => hi && hi.fs); hOensk = null; }
    if (k === 'klima' && /^\d+$/.test(o.z) && KLASSISK[$('#kvalg').value].zoner[+o.z]) { await vente(() => zKort.v === $('#kvalg').value); await zPanel($('#kvalg').value, +o.z); }
    if (k === 'tema' && $('#tema').value === ALLI) aPanel(Object.hasOwn(AL, o.al || '') ? o.al : undefined); else if (k === 'tema' && KUL[$('#tema').value]) { if (/^kort$/.test(linkLaes()[0])) await KUL[$('#tema').value][1](); } else if (k === 'tema' && +o.y > 1900 && $('#tema').value !== AREAL) await rejs($('#tema').value, +o.y);
    if (strPaa !== !!o.s) strSkift(!!o.s); if (o.tz) await tidSkift(true); if (['dag', 'uge', 'maaned'].includes(o.u)) { uroSkift(true); uro.per = o.u; $('#uper').value = o.u; uHent('s'); }
    if (o.r !== undefined) opdagelser(/^\d+$/.test(o.r) && REJSER[+o.r] ? +o.r : undefined);
    if (o.i) { const [id, g] = o.i.split(','); if (g) eVis = new Set([...g].filter(q => ERHVERV.G[q])); erhverv(id, null, false); }
    if (o.dy) dyreliv(o.dy, o.dy.startsWith('r-') ? o.dy.slice(2) : null, false);
    if (o.f) { const [id, n] = o.f.split(','), i = KRIGE.findIndex(q => q.id === id); if (i >= 0) krige(i, KRIGE[i].f[n - 1] ? n - 1 : null, false); }
    if (o.w) { const [f, t] = o.w.split(','); vejrSkift(true); if (Object.hasOwn(WF, f)) wk.felt = f; const n = Math.round((+t - Date.now() / 1000) / 10800); if (n > 0 && n <= 40) wGaa(n); wPanel(); }
  } catch (e) { console.warn(e); } finally { laas = false; }
}
async function linkUdsnit(o) {
  await new Promise(r => setTimeout(r, 80)); const [a, b, k] = (o.m || '').split(',').map(Number), [w, h] = (o.e || '').split(',').map(Number), ok = x => x > .004 && x < 40;   // panelet skal være åbnet, før pladsen måles
  if (Math.abs(a) <= 180 && Math.abs(b) <= 90) { if (ok(w) && ok(h)) Kort.tilUdsnit(a, b, w, h); else if (k > 0) Kort.til(a, b, Math.max(1, Math.min(220, k)), true); }
  if (o.o) { const e = $('#linkbanner'), t = document.createElement('span'), l = document.createElement('button'); t.textContent = o.o.slice(0, 90); l.textContent = '×'; l.setAttribute('aria-label', AtlasSprog.tekst('Luk')); l.onclick = () => e.hidden = true; e.replaceChildren(t, l); e.hidden = false; }
}
function udsnitVaelg() {                   // træk en ramme på kortet
  vin.close(); const r = $('#ramme'), l = document.createElement('div'); l.id = 'ramme1'; l.innerHTML = AtlasSprog.html('<p><span>Træk en ramme om det udsnit, du vil dele.</span><button class="knap">Annullér</button></p>'); r.append(l); let a = null, i = null;
  const slut = () => { l.remove(); removeEventListener('keydown', tast1, true); }, tast1 = e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); slut(); delVindue(); } }; addEventListener('keydown', tast1, true);
  const p = e => { const q = r.getBoundingClientRect(); return [Math.max(0, Math.min(q.width, e.clientX - q.left)), Math.max(0, Math.min(q.height, e.clientY - q.top))]; };
  const kasse = b => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])];
  $('button', l).onclick = () => { slut(); delVindue(); };
  l.onpointerdown = e => { if (e.target.closest('p')) return; e.preventDefault(); l.setPointerCapture(e.pointerId); a = p(e); if (!i) { i = document.createElement('i'); l.append(i); } };
  l.onpointermove = e => { if (!a) return; const [x, y, w, h] = kasse(p(e)); i.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; };
  l.onpointerup = e => { if (!a) return; const [x, y, w, h] = kasse(p(e)), s = Kort.skala(), g = w > 25 && h > 25 && Kort.geo(x + w / 2, y + h / 2); a = null; if (!g) { $('span', l).textContent = AtlasSprog.tekst('Rammen skal være lidt større og have midten på kortet. Prøv igen.'); i.remove(); i = null; return; } slut(); const ud = { lon: g[0], lat: g[1], w: w / s, h: h / s }; Kort.tilUdsnit(ud.lon, ud.lat, ud.w, ud.h); delVindue(ud); };
}

function kortNavn() {                      // forslag til overskrift
  const d = $('#del').value ? AtlasSprog.tekst($('#del').value) : '', s = Kort.v.stil, t = $('#tema').value;
  if (stb) return stb.valgt === null ? stbTitel() : stb.d.b[stb.valgt].n + ', ' + stb.d.aar[stb.i]; if (dyrV) return dyrTitel(); if (erhv) return erhvTitel(); if (krig) return krigTitel(); if (visning === 'rejser' && opdValgt !== null) return REJSER[opdValgt].n + ', ' + REJSER[opdValgt].aar; if (wk && wk.d) return WF[wk.felt].n + ', ' + wT(wk.d.tid); if (hi) return AtlasSprog.tekst('Verden') + ' ' + aarT(hi.aar[hi.i]);
  if (visning === 'park') return (d ? d + ': ' : '') + AtlasSprog.tekst('Nationalparker') + (parkType ? ', ' + PARKER.G[parkType].toLowerCase() : '');
  const n = s === 'tema' ? t === ALLI ? aValgt ? AL[aValgt].n : AtlasSprog.tekst('Forsvarsalliancer') : KUL[t] ? KUL[t][2]() : D.def[t].n + (rejse ? ' ' + rejse.aar : '') : s === 'klima' ? KLASSISK[$('#kvalg').value].navn : uro ? AtlasSprog.tekst('Jordskælv og vulkaner') : strPaa ? AtlasSprog.tekst('Havstrømme') : '';
  return d && n ? d + ': ' + n : d || n || (valgt && L[valgt] ? L[valgt].n : AtlasSprog.tekst('Verden'));
}
function forklar() {                       // signaturforklaringen som [{t: overskrift, r: [[farve, tekst, form]], g: farveskala}]
  if (stb) return [{ t: stbTitel(), r: [[stb.d.aar[stb.i] > 2025 ? '#7a5aa6' : '#b5402c', AtlasSprog.tekst('Jo større cirkel, jo flere mennesker'), 'o']] }];
  if (dyrV) return dyrForklar();
  if (erhv) return erhv.valgt ? [{ t: erhvTitel(), r: [[EFARVE[ETYPE.get(erhv.valgt).g], AtlasSprog.tekst('Vigtige områder')], ['#efc27a', AtlasSprog.tekst('Store producenter')]] }] : [{ t: erhvTitel(), r: Object.keys(ERHVERV.G).filter(g => eGrupper().has(g)).map(g => [EFARVE[g], ERHVERV.G[g]]) }];
  if (krig) { const k = krig.k; return [{ t: krigTitel(), r: k.baand ? k.baand.map(b => [b.f, b.n]) : k.f.map((f, i) => f.l && (krig.nr === null || i === krig.nr || k.f[krig.nr].som === i) && [krigFarve(k, i), f.d]).filter(Boolean) }].filter(q => q.r.length); }
  const u = [], f = $('#forklaring'), s = Kort.v.stil;
  if (!f.hidden && (s === 'tema' || s === 'klima')) {
    let r = $$('div,button', f).filter(e => $('i', e) && !$('div,button', e)); const v = r.filter(e => e.getAttribute('aria-pressed') === 'true'); if (v.length) r = v;
    u.push({ t: $('b', f).textContent, r: r.map(e => [getComputedStyle($('i', e)).backgroundColor, e.textContent.trim()]) });
  }
  if (wk && wk.d) { const F = WF[wk.felt]; u.push({ t: `${F.n} (${F.e})`, g: F.s.map(q => q[1]), fra: tal(F.s[0][0], 1), til: tal(F.s[F.s.length - 1][0], 1) }); }
  if (uro) { const r = []; if (uro.s) r.push(['#d0021b', AtlasSprog.tekst('Skælv den seneste time'), 'o'], ['#f5820b', AtlasSprog.tekst('Skælv det seneste døgn'), 'o'], ['#f7cf2e', AtlasSprog.tekst('Ældre skælv'), 'o']); if (uro.v) r.push(['#d0021b', AtlasSprog.tekst('Vulkan i udbrud eller uro'), 't'], ['#a8541c', AtlasSprog.tekst('Udbrud siden år 1900'), 't']); if (r.length) u.push({ t: AtlasSprog.tekst('Jordskælv og vulkaner'), r }); }
  if (strPaa) u.push({ t: AtlasSprog.tekst('Havstrømme'), r: [['#d2342a', AtlasSprog.tekst('Varm')], ['#1f63b8', AtlasSprog.tekst('Kold')]] });
  if (mVis().lande && Object.keys(mig.lande).length && (s === 'fysisk' || s === 'politisk')) u.push({ t: AtlasSprog.tekst('Mine steder'), r: [['#3f9d63', AtlasSprog.tekst('Besøgt')], ['#e8b53a', AtlasSprog.tekst('Vil gerne hen')]] });
  if (parkVises()) u.push({ t: AtlasSprog.tekst('Nationalparker'), r: parkType ? [[PFARVE[parkType], PARKER.G[parkType], 'o']] : [...Object.keys(PARKER.G).map(g => [PFARVE[g], PARKER.G[g], 'o']), ...(parker.length > PARKER.P.length ? [['#1f7a45', AtlasSprog.tekst('Andre nationalparker'), 'o']] : [])] });
  return u;
}
function kortKilder() {
  if (stb) return AtlasSprog.tekst('FN, World Urbanization Prospects 2025 (CC BY 3.0 IGO)') + ' · Natural Earth'; if (dyrV) return 'Natural Earth' + (dyrV.set ? ' · GBIF' : '') + ' · ' + AtlasSprog.tekst('Udbredelsen er forenklet.'); if (erhv) return 'Natural Earth' + (erhv.valgt && ETYPE.get(erhv.valgt).k ? ' · ' + ETYPE.get(erhv.valgt).k : '') + ' · ' + AtlasSprog.tekst('Symbolerne viser vigtige områder, ikke alle.'); if (krig) return 'Natural Earth · NASA · ' + krig.k.k + ' ' + AtlasSprog.tekst('Linjerne er forenklede.'); const s = Kort.v.stil, t = $('#tema').value, k = ['Natural Earth']; if (niv && Kort.lag.byer) k.push('GeoNames (CC BY 4.0)');
  if (hi) k.unshift('Historical Basemaps, André Ourednik (GPL 3.0)'); else if (s === 'fysisk') k.push('NASA'); else if (s === 'klima') k.unshift($('#kvalg').value === 'plante' ? 'RESOLVE Ecoregions 2017 (CC BY 4.0)' : 'Köppen-Geiger, Rubel et al. 2017');
  else if (s === 'tema') k.unshift(t === ALLI ? AtlasSprog.tekst('Forsvarsalliancer') + ' ' + AtlasSprog.tekst(ALLIANCER.kontrolleret) : t === RELI ? 'CIA World Factbook' : t === SPRO ? 'Glottography, Asher & Moseley 2007, Glottolog 5.4 (CC BY 4.0)' : rejse ? AtlasSprog.tekst('Verdensbanken') + ' (CC BY 4.0), ' + rejse.aar : (kildeK(t) + ', ' + aarSpan(Object.values(D.tal[t] || {}))).replace(/, $/, ''));
  if (wk) k.push('NOAA GFS, PacIOOS'); if (uro) k.push('USGS', 'Smithsonian GVP', 'NASA EONET'); if (tzLag) k.push('Timezone Boundary Builder, OpenStreetMap (ODbL)'); if (Kort.lag.arv) k.push('UNESCO, Wikidata'); if (parkVises() && !parkType && parker.length > PARKER.P.length) k.push('Wikidata'); return [...new Set(k)].join(' · ');
}
// Formater: [bredde, samlet højde] i skærmpunkter. A4 er regnet med 1 cm margen.
const BFORM = { a4l: [1100, 754], a4s: [780, 1138], kv: [1000, 1000] };
function billedLav(titel, medForkl, o = {}) {
  const S = '"Segoe UI",system-ui,sans-serif', u = document.createElement('canvas'), g = u.getContext('2d'), top = titel ? 52 : 0, M = 16, e = o.ud || Kort.udsnit(), fast = BFORM[o.form], a = Kort.lerred;
  let W, H; if (fast) { W = fast[0]; H = fast[1] - top - 100; } else if (o.ud) { W = e.w >= e.h ? 1000 : Math.max(480, 1000 * e.w / e.h); H = W * e.h / e.w; } else { W = a.clientWidth; H = a.clientHeight; } W = Math.round(W); H = Math.round(H);
  const D1 = o.proev ? 1 : Math.min((o.stor ? 4000 : 2000) / Math.max(W, H), Math.sqrt((o.stor ? 12e6 : 4e6) / W / H), o.stor ? 5 : 2);
  const maal = (t, font) => { g.font = font; return g.measureText(t).width; };
  const bund = () => {                     // bunden lægges først ud, så højden kendes, og tegnes bagefter
    const op = [], skrift = (t, x, y, font, farve = '#23292f') => op.push(() => { g.font = font; g.fillStyle = farve; g.fillText(t, x, y); }); let y = 24;
    if (medForkl) for (const o of forklar()) {
      let x = M; const F = `13px ${S}`; skrift(o.t, x, y, `700 13px ${S}`); x += maal(o.t, `700 13px ${S}`) + 16; if (x > W * .45) { x = M; y += 21; }
      if (o.g) { const x0 = x, y0 = y, b = Math.min(240, W - M - x - 90), p = maal(o.fra, F) + 7; skrift(o.fra, x0, y0, F); op.push(() => { const q = g.createLinearGradient(x0 + p, 0, x0 + p + b, 0); o.g.forEach((c, i) => q.addColorStop(i / (o.g.length - 1), c)); g.fillStyle = q; g.fillRect(x0 + p, y0 - 11, b, 13); }); skrift(o.til, x0 + p + b + 7, y0, F); }
      else for (const [c, t, form] of o.r) { const b = 24 + maal(t, F) + 16; if (x + b - 16 > W - M && x > M) { x = M; y += 21; } const x0 = x, y0 = y; op.push(() => { g.fillStyle = c; g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1; g.beginPath(); if (form === 'o') g.arc(x0 + 9, y0 - 4.5, 6, 0, 7); else if (form === 't') { g.moveTo(x0 + 9, y0 - 11); g.lineTo(x0 + 16, y0 + 1); g.lineTo(x0 + 2, y0 + 1); g.closePath(); } else g.rect(x0, y0 - 11, 18, 12); g.fill(); g.stroke(); }); skrift(t, x0 + 24, y0, F); x += b; }
      y += 27;
    }
    const mst = $('#maalestok'), bar = mst.style.visibility === 'hidden' ? 0 : parseFloat($('i', mst).style.width) || 0, bt = $('b', mst).textContent, y1 = y; let hoj = W - M;
    if (bar) { const b = bar + 8 + maal(bt, `12px ${S}`), x0 = W - M - b; hoj = x0 - 24; op.push(() => { g.strokeStyle = '#23292f'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y1 - 8); g.lineTo(x0, y1); g.lineTo(x0 + bar, y1); g.lineTo(x0 + bar, y1 - 8); g.stroke(); }); skrift(bt, x0 + bar + 8, y1, `12px ${S}`); }
    let l = ''; const F2 = `12px ${S}`, linje = () => { skrift(l, M, y, F2, '#4d5963'); y += 17; }; for (const q of (AtlasSprog.tekst('Kilder:') + ' ' + kortKilder()).split(' ')) { if (l && maal(l + ' ' + q, F2) > (y < y1 + 8 ? hoj : W - M) - M) { linje(); l = q; } else l += (l ? ' ' : '') + q; } linje();
    skrift(`Atlas, © Rasmus Andersen · ${dato(Date.now() / 1000)}`, M, y, F2, '#4d5963'); return { op, y: y + 12 };
  };
  const tegn = (D, f) => Kort.billede({ W, H, D, lon: e.lon, lat: e.lat, w: e.w, h: e.h, navne: o.navne !== false }, f);
  if (fast) for (let i = 0; i < 2; i++) H = fast[1] - top - Math.ceil(tegn(1, bund).y);   // målestokken og dermed bunden afhænger af kortets højde
  return tegn(D1, (q, m) => {
    const b = bund(), halv = fast || o.ud ? H : Kort.v.globus ? H : 1.3173 * m.s + 14, hh = Math.min(H, Math.round(2 * halv)), fra = (H - hh) / 2;   // tomt papir over og under verdenskortet skæres væk
    u.width = Math.round(W * D1); u.height = Math.round((top + hh + b.y) * D1); g.scale(D1, D1); g.fillStyle = '#fff'; g.fillRect(0, 0, W, top + hh + b.y);
    if (titel) { let z = 25; while (z > 13 && maal(titel, `700 ${z}px Georgia,serif`) > W - 2 * M) z--; g.font = `700 ${z}px Georgia,serif`; g.fillStyle = '#1e4678'; g.fillText(titel, M, 34); }
    const lag1 = q => { const k = q.height / H; g.drawImage(q, 0, fra * k, q.width, hh * k, 0, top, W, hh); }; lag1(q); if (wk && wk.vind && !fast && !o.ud) lag1(Kort.vindLaerred); g.strokeStyle = '#c6ced6'; g.lineWidth = 1; g.strokeRect(.5, top + .5, W - 1, hh - 1); g.translate(0, top + hh); b.op.forEach(q => q()); return u;
  });
}
async function pdfLav(c, form) {           // en PDF med én A4-side og kortet som billede
  const jpg = new Uint8Array(await new Promise(r => c.toBlob(async b => r(await b.arrayBuffer()), 'image/jpeg', .93))), ligg = form === 'a4l' || form !== 'a4s' && c.width >= c.height, [B, H] = ligg ? [841.89, 595.28] : [595.28, 841.89], m = 28.35, k = Math.min((B - 2 * m) / c.width, (H - 2 * m) / c.height), w = c.width * k, h = c.height * k;
  const dele = [], pos = []; let n = 0; const ind1 = x => { const b = typeof x === 'string' ? new TextEncoder().encode(x) : x; dele.push(b); n += b.length; }, obj = (i, t, data) => { pos[i] = n; ind1(`${i} 0 obj\n${t}\n`); if (data) { ind1('stream\n'); ind1(data); ind1('\nendstream\n'); } ind1('endobj\n'); };
  const tegn = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${((B - w) / 2).toFixed(2)} ${((H - h) / 2).toFixed(2)} cm /K Do Q`; ind1('%PDF-1.4\n');
  obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${B} ${H}]/Resources<</XObject<</K 4 0 R>>>>/Contents 5 0 R>>`);
  obj(4, `<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`, jpg); obj(5, `<</Length ${tegn.length}>>`, tegn);
  const x = n; ind1('xref\n0 6\n0000000000 65535 f \n' + [1, 2, 3, 4, 5].map(i => String(pos[i]).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`); return new Blob(dele, { type: 'application/pdf' });
}
function delVindue(ud) {
  if (!D) return; const V = { form: 'skaerm', type: 'png', stor: true, navne: true, ...(husk.eksport || {}) }, lokal = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1)/.test(location.hostname) || !location.hostname.includes('.'), auto = kortNavn(); let link = linkLav(ud), rettet = false;
  const valg = (id, n, l, v) => AtlasSprog.skabelon`<label>${n}<select id="${id}">${l.map(([k, t]) => AtlasSprog.skabelon`<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
  vindue(AtlasSprog.skabelon`<div class="dbund del"><h2>Del eller gem kortet</h2><p style="margin:0 0 8px">${ud ? AtlasSprog.tekst('Du deler det udsnit, du har valgt.') : AtlasSprog.tekst('Du deler det kort, du ser nu.')}</p><div class="knapper" style="margin-top:0"><button class="knap" id="du">${ud ? AtlasSprog.tekst('Vælg et andet udsnit') : AtlasSprog.tekst('Vælg et mindre udsnit')}</button>${ud ? AtlasSprog.html('<button class="knap" id="dh">Brug hele kortet</button>') : ''}</div>
      <h3>Titel</h3><div class="felter"><input id="dt" maxlength="90" value="${esc(auto)}" placeholder="Titel (kan udelades)" aria-label="Titel (kan udelades)"></div>
      <h3>Link til dette kort</h3><div class="dellink"><input id="dl" readonly value="${esc(link)}" aria-label="Link til dette kort"><button class="knap h" id="dk">Kopiér link</button>${navigator.share ? AtlasSprog.html('<button class="knap" id="dn">Del …</button>') : ''}</div><p class="under" style="margin-top:6px">Linket viser det samme udsnit på telefon og computer og husker korttype, årstal og lag. Skriver du din egen titel, kommer den med. Mine steder kommer ikke med.${lokal ? AtlasSprog.tekst(' Det virker kun for dem, der kan åbne din server på dit eget netværk.') : ''}</p>
      <h3>Gem som billede eller PDF</h3><div class="delvalg">${valg('dform', AtlasSprog.tekst('Format'), [['skaerm', ud ? AtlasSprog.tekst('Som udsnittet') : AtlasSprog.tekst('Som på skærmen')], ['a4l', AtlasSprog.tekst('A4 liggende')], ['a4s', AtlasSprog.tekst('A4 stående')], ['kv', AtlasSprog.tekst('Kvadrat')]], V.form)}${valg('dtype', AtlasSprog.tekst('Filtype'), [['png', 'PNG'], ['jpg', 'JPG'], ['pdf', 'PDF']], V.type)}${valg('dstor', AtlasSprog.tekst('Kvalitet'), [['1', AtlasSprog.tekst('Høj, til print')], ['', AtlasSprog.tekst('Normal, fylder mindre')]], V.stor ? '1' : '')}</div>
      <div class="flueben"><label><input type="checkbox" id="df" checked>Signaturforklaring</label><label><input type="checkbox" id="dna"${V.navne ? ' checked' : ''}>Navne på kortet</label></div><img id="dp" alt="Sådan bliver billedet"><div class="knapper"><button class="knap h" id="dg">Gem</button>${window.ClipboardItem && navigator.clipboard && navigator.clipboard.write ? AtlasSprog.html('<button class="knap" id="dkb">Kopiér billedet</button>') : ''}</div><p id="dfejl" role="status"></p></div>`);
  const nu = () => ({ form: $('#dform').value, type: $('#dtype').value, stor: !!$('#dstor').value, navne: $('#dna').checked }), lav = proev => billedLav($('#dt').value.trim(), $('#df').checked, { ...nu(), ud, proev }), vis1 = () => { if ($('#dp')) $('#dp').src = lav(true).toDataURL('image/jpeg', .85); }; let ur1 = 0;
  $('#df').parentElement.hidden = !forklar().length; vis1(); for (const i of ['dform', 'dtype', 'dstor', 'dna', 'df']) $('#' + i).onchange = () => { gem('eksport', nu()); if (i !== 'dtype' && i !== 'dstor') vis1(); };
  $('#dt').oninput = () => { rettet = $('#dt').value.trim() !== auto; link = linkLav(ud, rettet && $('#dt').value.trim()); $('#dl').value = link; clearTimeout(ur1); ur1 = setTimeout(vis1, 250); };
  $('#du').onclick = udsnitVaelg; if (ud) $('#dh').onclick = () => delVindue(); const fejl = t => { $('#dfejl').textContent = t; };
  $('#dk').onclick = async e => { const i = $('#dl'); try { await navigator.clipboard.writeText(link); } catch { i.focus(); i.select(); document.execCommand('copy'); } e.target.textContent = AtlasSprog.tekst('Kopieret'); };
  if ($('#dn')) $('#dn').onclick = () => navigator.share({ title: $('#dt').value.trim() || 'Atlas', url: link }).catch(() => {});
  if ($('#dkb')) $('#dkb').onclick = async e => { const b = e.target; try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise(r => lav().toBlob(r)) })]); b.textContent = AtlasSprog.tekst('Kopieret'); } catch { fejl(AtlasSprog.tekst('Browseren tillod ikke, at billedet blev kopieret. Gem det i stedet.')); } };
  $('#dg').onclick = async () => {
    const o = nu(), n = $('#dt').value.trim().toLowerCase().replace(/[^\p{L}\d]+/gu, '-').replace(/^-|-$/g, ''); try {
      const c = lav(), b = o.type === 'pdf' ? await pdfLav(c, o.form) : await new Promise(r => c.toBlob(r, o.type === 'jpg' ? 'image/jpeg' : 'image/png', .92)); if (!b) throw Error();
      const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = AtlasSprog.tekst('atlas-kort') + (n ? '-' + n : '') + '.' + o.type; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9000); fejl('');
    } catch { fejl(AtlasSprog.tekst('Billedet kunne ikke laves. Prøv med normal kvalitet.')); }
  };
}
