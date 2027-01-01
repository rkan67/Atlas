// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Opslag om lande, steder og verdensarv
'use strict';

// ================================================= land
const hovedby = k => { const b = S.filter(q => q[0] === 'b' && q[4] === k), h = L[k].hs[0]; return b.find(q => q[1] === h) || b.find(q => q[7]); };
function andel(k) {                         // landets del af hele verden
  const V = D.verden || {}, ar = Object.values(L).reduce((a, l) => a + (l.areal || 0), 0), p = (n, v, a) => v && a ? AtlasSprog.skabelon`<dt>${n}</dt><dd>${tal(v / a * 100, v / a < .001 ? 3 : v / a < .1 ? 2 : 1)} %</dd>` : '';
  const x = p(AtlasSprog.tekst('Af alle mennesker'), vaerdi('SP.POP.TOTL', k), V['SP.POP.TOTL'] && V['SP.POP.TOTL'][0]) + p(AtlasSprog.tekst('Af alt land'), vaerdi(AREAL, k), ar) + p(AtlasSprog.tekst('Af verdens BNP'), vaerdi('NY.GDP.MKTP.CD', k), V['NY.GDP.MKTP.CD'] && V['NY.GDP.MKTP.CD'][0]);
  return x && AtlasSprog.skabelon`<h3>Landets del af verden</h3><dl>${x}</dl>`;
}
function land(k, flyv = true) {
  const l = L[k]; if (!l) return; valgt = k; by = null;
  if (fok && !fok.has(k)) verdensdel('');
  const f = fakta(k), hb = hovedby(k), z = D.zoner[k] || [];
  const rk = (n, v) => v ? AtlasSprog.skabelon`<dt>${n}</dt><dd>${v}</dd>` : '', li = a => a ? esc(a.map(AtlasSprog.tekst).join(', ')) : '';
  const kurs = c => { const r = D.kurser && D.kurser.r[c]; return r && c !== 'DKK' ? AtlasSprog.skabelon` <small>(100 ${c} = ${tal(100 / r, 2)} kr.)</small>` : ''; };
  const status = l.selv ? AtlasSprog.tekst('Selvstændig stat') : k === 'ATA' ? AtlasSprog.tekst('Ingen stat – styres efter Antarktistraktaten') : ['XKX', 'TWN', 'PSE', 'ESH'].includes(k) ? AtlasSprog.tekst('Omstridt status') : AtlasSprog.tekst('Område under et andet land');
  const byer = S.filter(q => q[0] === 'b' && q[4] === k && q[5] > 0).sort((a, b) => b[5] - a[5]).slice(0, 8);
  const steder = arv.map((a, i) => [a, i]).filter(q => q[0].l.includes(k));
  const mit = vis('land', AtlasSprog.skabelon`<img class="flag" src="flag/${l.i2}.svg" alt="${esc(l.n)}s flag">
      <h2>${esc(l.n)}</h2><p class="under">${esc([l.hj !== (l.da || l.n) ? l.hj : '', status].filter(Boolean).join(' · '))}</p>
      <div class="knapper"><button class="knap h" id="zl">Zoom til landet</button>${hb ? AtlasSprog.skabelon`<button class="knap" data-sted="${hb.i}">Om ${esc(AtlasSprog.sted(hb))}</button>` : ''}<button class="knap" id="sl">Sammenlign</button>${l.bef ? AtlasSprog.html('<button class="knap" id="spy">Befolkningspyramide</button>') : ''}</div><div class="knapper" id="ml"></div>
      <h3>Land og folk</h3><dl>${rk(AtlasSprog.tekst('Hovedstad'), hb ? l.hs.map((h, i) => i ? esc(byN(h)) : AtlasSprog.skabelon`<button class="link" data-sted="${hb.i}">${esc(byN(h))}</button>`).join(', ') || esc(AtlasSprog.sted(hb)) : esc(l.hs.map(byN).join(', ')))}${rk(AtlasSprog.tekst('Verdensdel'), esc(AtlasSprog.tekst(l.kd) + (l.sub && l.sub !== l.kd ? ` (${AtlasSprog.tekst(l.sub)})` : '')))}${rk(AtlasSprog.tekst('Officielle sprog'), li(l.sprog))}${rk(AtlasSprog.tekst('Nabolande'), l.naboer.map(landLink).filter(Boolean).join(', ') || (k === 'ATA' ? '' : AtlasSprog.tekst('Ingen landegrænser')))}${rk(AtlasSprog.tekst('Klokken'), z.length ? AtlasSprog.skabelon`<span data-ur="${esc(hb ? naerZone(k, hb) : z[0])}">${ur(hb ? naerZone(k, hb) : z[0])}</span>${z.length > 1 ? AtlasSprog.html(' <small>(landet har flere tidszoner)</small>') : ''}` : '')}</dl>
      <h3>Styre</h3><dl>${rk(AtlasSprog.tekst('Styreform'), li(f.form))}${rk(AtlasSprog.tekst('Statsoverhoved'), li(f.stat))}${rk(AtlasSprog.tekst('Regeringschef'), li(f.reg))}${f.form || f.stat ? '' : AtlasSprog.html('<dt>Styre</dt><dd>Hentes fra Wikidata ved næste opdatering</dd>')}</dl>
      ${aFor(k).length ? AtlasSprog.skabelon`<h3>Forsvarsalliancer</h3><p>${aFor(k).map(id => { const q = AL[id], y = q.m[aLand(id, k)]; return AtlasSprog.skabelon`<button class="link" data-alp="${id}"><i class="farve" style="background:${q.f}"></i>${esc(q.n)}</button>${y ? AtlasSprog.skabelon` <small>(${id === 'nato' || id === 'csto' ? AtlasSprog.tekst('med siden') : AtlasSprog.tekst('fra')} ${y}${(q.passiv || {})[k] ? ', ' + AtlasSprog.tekst('deltager ikke') : ''})</small>` : (q.passiv || {})[k] ? AtlasSprog.html(' <small>(deltager ikke)</small>') : ''}`; }).join(AtlasSprog.html('<br>'))}</p>` : ''}
      ${eLandHtml(k)}
      <h3>Tal og udvikling</h3><table class="tal"><tr><th>Tal</th><th class="r">Værdi</th><th class="r">Plads</th></tr>${talGrupper().map(([g, a]) => { const x = a.map(q => { const v = D.tal[q] && D.tal[q][k]; if (!v) return ''; const r = rang(q, k); return AtlasSprog.skabelon`<tr data-graf="${q}"><td><button class="tg">${esc(D.def[q].n)}</button>${verdenT(q) ? AtlasSprog.skabelon`<small>${esc(verdenT(q))}</small>` : ''}</td><td class="r" title="${esc(kildeT(q, k))}">${esc(fmt(q, v[0])) + tvivl(q, k)}${q === 'NY.GDP.PCAP.CD' && D.kurser && D.kurser.r.USD ? AtlasSprog.skabelon`<small>ca. ${tal(Math.round(v[0] / D.kurser.r.USD / 1000) * 1000)} kr.</small>` : ''}${v[1] ? AtlasSprog.skabelon`<small>${v[1]}</small>` : ''}</td><td class="r">${r ? r[0] + (DANSK ? '.' : '') : '–'}</td></tr>`; }).join(''); return x && AtlasSprog.skabelon`<tr class="gr"><th colspan="3">${esc(g)}</th></tr>${x}`; }).join('')}</table>${andel(k)}<div id="lgraf"></div>
      <h3>Praktisk</h3><dl>${rk(AtlasSprog.tekst('Valuta'), l.valuta.map(c => esc(valutaNavn(c)) + kurs(c[0])).join(AtlasSprog.html('<br>')))}${rk(AtlasSprog.tekst('Højeste punkt'), f.top ? esc(f.top[0]) + (f.top[1] ? ` (${tal(f.top[1])} m)` : '') : '')}${rk(AtlasSprog.tekst('Kørsel i'), f.side ? /venstre/i.test(f.side[0]) ? AtlasSprog.tekst('Venstre side') : AtlasSprog.tekst('Højre side') : '')}${rk(AtlasSprog.tekst('Telefonkode'), esc(l.tlf))}${rk(AtlasSprog.tekst('Internetdomæne'), esc(l.tld))}${rk(AtlasSprog.tekst('ISO-koder'), `${l.i2.toUpperCase()} / ${k}`)}</dl>
      ${hb ? AtlasSprog.skabelon`<h3>Vejret i ${esc(AtlasSprog.sted(hb))}</h3><div id="lvejr"><p class="vent">Henter vejret …</p></div>` : ''}
      <div id="lwiki"><p class="vent">Henter fra Wikipedia …</p></div>
      ${byer.length ? AtlasSprog.skabelon`<h3>Største byer</h3><div class="liste">${byer.map(q => AtlasSprog.skabelon`<button class="rk" data-sted="${q.i}"><span>${esc(stedN(q))}</span><small>${tal(q[5])}</small></button>`).join('')}</div>` : ''}
      ${steder.length ? AtlasSprog.skabelon`<h3>UNESCO’s verdensarv (${steder.length})</h3><div class="liste">${steder.map(([a, i]) => AtlasSprog.skabelon`<button class="rk" data-arv="${i}"><span>${esc(arvNavn(a))}</span><small>${a.aar || ''}</small></button>`).join('')}</div>` : ''}${parkLand(k)}${dyrLand(k)}
      <p class="kilde">Kilder: Verdensbanken (CC BY 4.0), Wikidata (CC0), Natural Earth, world-countries (ODbL)${D.kurser ? AtlasSprog.html(', <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a>') : ''}</p>`);
  mLand(k, mit); relTilLand(k, mit); $('#zl').onclick = () => Kort.tilLand(k); $('#sl').onclick = () => sammen(k); if ($('#spy')) $('#spy').onclick = () => pyramide(k);
  const visGraf = q => { if (q === AREAL) { $$('[data-graf]', ind).forEach(e => { const v = e.dataset.graf === q; e.classList.toggle('valgt', v); $('.tg', e).setAttribute('aria-pressed', v); }); $('#lgraf').innerHTML = AtlasSprog.html('<p class="vent">Arealet er et fast tal, så der er ingen udvikling at vise.</p>'); return; } $$('[data-graf]', ind).forEach(e => { const v = e.dataset.graf === q; e.classList.toggle('valgt', v); $('.tg', e).setAttribute('aria-pressed', v); }); const e = $('#lgraf'); e.innerHTML = AtlasSprog.html('<p class="vent">Henter udviklingen …</p>'); fyld('lgraf', mit, api('historik', { land: k, k: q }), (d, el) => { if ($('.valgt', ind).dataset.graf === q) { graf(el, [{ n: l.n, f: '#1e4678', p: d.p }], q); el.insertAdjacentHTML('beforeend', AtlasSprog.skabelon`<p class="kilde" style="margin-top:4px">Kilde: <a href="${wbLink(q, k)}" target="_blank" rel="noopener">Verdensbanken</a>, ${esc(D.def[q].f)}</p>`); } }); };
  $$('[data-graf]', ind).forEach(e => { e.onclick = () => visGraf(e.dataset.graf); });
  if ($('[data-graf]', ind)) visGraf('SP.POP.TOTL' in D.tal && D.tal['SP.POP.TOTL'][k] ? 'SP.POP.TOTL' : $('[data-graf]', ind).dataset.graf);
  if (hb) fyld('lvejr', mit, api('vejr', { land: k }), vejrHtml);
  fyld('lwiki', mit, api('wiki', { land: k }), wikiHtml, true);
  Kort.vaelg(k); Kort.maerk(null); Kort.fremhaev(null); if (flyv) Kort.tilLand(k);
  history.replaceState(null, '', '#land=' + k); document.title = l.n + ' – Atlas'; gem('land', k); senestHusk('land=' + k, l.n);
}
// Tidszonen for hovedstaden: PHP's liste er alfabetisk, så lande med flere zoner slås op her.
const HZ = { USA: 'America/New_York', RUS: 'Europe/Moscow', CAN: 'America/Toronto', AUS: 'Australia/Sydney', BRA: 'America/Sao_Paulo', MEX: 'America/Mexico_City', IDN: 'Asia/Jakarta', CHN: 'Asia/Shanghai', ESP: 'Europe/Madrid', PRT: 'Europe/Lisbon', FRA: 'Europe/Paris', DEU: 'Europe/Berlin', ARG: 'America/Argentina/Buenos_Aires', CHL: 'America/Santiago', NZL: 'Pacific/Auckland', GRL: 'America/Nuuk', KAZ: 'Asia/Almaty', MNG: 'Asia/Ulaanbaatar', UKR: 'Europe/Kyiv', COD: 'Africa/Kinshasa', ECU: 'America/Guayaquil', KIR: 'Pacific/Tarawa', FSM: 'Pacific/Pohnpei', PNG: 'Pacific/Port_Moresby', MYS: 'Asia/Kuala_Lumpur', PSE: 'Asia/Hebron', CYP: 'Asia/Nicosia', UZB: 'Asia/Tashkent', VNM: 'Asia/Ho_Chi_Minh', MHL: 'Pacific/Majuro', PYF: 'Pacific/Tahiti' };
const naerZone = k => HZ[k] || (D.zoner[k] || [])[0];

// ================================================= steder
function sted(i, flyv = true) {
  const q = S[i]; if (!q) return; by = i; valgt = null;
  const erBy = q[0] === 'b', l = L[q[4]], andet = [q[8], q[1]].find(n => n && n !== stedN(q));
  if (fok && l && !fok.has(q[4])) verdensdel('');
  const mit = vis('sted', AtlasSprog.skabelon`<h2>${esc(stedN(q))}</h2><p class="under">${esc(erBy && q[7] ? AtlasSprog.tekst('Hovedstad') : ART[q[0]])}${l ? I + landLink(q[4]) : ''}</p>
      <dl id="fakta">${q[5] ? AtlasSprog.skabelon`<dt>${q[0] === 't' ? AtlasSprog.tekst('Højde') : AtlasSprog.tekst('Indbyggere')}</dt><dd>${tal(q[5])}${q[0] === 't' ? ' m' : ''}</dd>` : ''}<dt>Beliggenhed</dt><dd>${posT(q[2], q[3])}</dd>${andet ? AtlasSprog.skabelon`<dt>Andet navn</dt><dd>${esc(andet)}</dd>` : ''}</dl>
      <div class="knapper"><button class="knap h" id="zs">Vis på kortet</button><a class="knap" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${q[3]}&mlon=${q[2]}#map=${erBy ? 12 : 9}/${q[3]}/${q[2]}">Gadekort</a>${erBy ? AtlasSprog.html('<button class="knap" id="sur">Føj til mine ure</button><button class="knap" id="smin">Gem i mine steder</button>') : ''}</div>
      ${erBy ? AtlasSprog.html('<h3>Vejret lige nu</h3><div id="svejr"><p class="vent">Henter vejret …</p></div><h3>Klima</h3><div id="sklima"><p class="vent">Beregner klimadiagrammet …</p></div>') : ''}
      <div id="swiki"><p class="vent">Henter fra Wikipedia …</p></div><p class="kilde">Kilder: Natural Earth${erBy ? AtlasSprog.html(', GeoNames (CC BY 4.0), Wikidata, <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0)') : ''}</p>`);
  const til = () => Kort.til(q[2], q[3], erBy ? 26 : { h: 2.5 + q[6] * 2, m: 5, o: 5, g: 5, i: 8, t: 22, f: 4, s: 9 }[q[0]]);
  $('#zs').onclick = til; if (erBy) { $('#sur').onclick = () => tilfoej(q); $('#smin').onclick = () => mGemPunkt([q[2], q[3]], stedN(q)); }
  if (erBy) {
    stbTilSted(q, mit); fyld('svejr', mit, api('vejr', { sted: i }), d => { if (d.zone) $('#fakta').insertAdjacentHTML('beforeend', AtlasSprog.skabelon`<dt>Klokken</dt><dd data-ur="${esc(d.zone)}">${ur(d.zone)}</dd>`); return vejrHtml(d); });
    fyld('sklima', mit, api('klima', { sted: i }), (d, el) => { klimaGraf(el, d); });
    const hoej = () => api('hoejde', { lat: q[3], lon: q[2] }).then(d => { if (mit === nr) $('#fakta').insertAdjacentHTML('beforeend', AtlasSprog.skabelon`<dt>Højde</dt><dd>${mOver(d.h)} <small>(i centrum)</small></dd>`); }).catch(() => {});
    api('by', { sted: i }).then(d => { if (mit !== nr) return; if (!d.fundet || d.hoejde === null) hoej(); if (!d.fundet) return; const r = (n, v) => v ? AtlasSprog.skabelon`<dt>${n}</dt><dd>${v}</dd>` : '';
      const e = $('#fakta'); if (d.bef && q[5] > 0 && q[0] === 'b') $('dd', e).innerHTML = tal(d.bef) + (d.befAar ? AtlasSprog.skabelon` <small>(${d.befAar})</small>` : '');
      e.insertAdjacentHTML('beforeend', r(AtlasSprog.tekst('Område'), esc(d.region)) + r(AtlasSprog.tekst('Areal'), d.areal ? tal(d.areal, 1) + ' km²' : '') + r(AtlasSprog.tekst('Tæthed'), d.areal && d.bef ? tal(d.bef / d.areal) + ' ' + AtlasSprog.tekst('pr. km²') : '') + r(AtlasSprog.tekst('Højde over havet'), d.hoejde !== null ? tal(d.hoejde) + ' m' : '') + r(AtlasSprog.tekst('Borgmester'), esc(d.borgmester)) + r(AtlasSprog.tekst('Grundlagt'), esc(d.grundlagt.replace('f.Kr.', AtlasSprog.tekst('f.Kr.')))) + r(AtlasSprog.tekst('Hjemmeside'), d.web ? AtlasSprog.skabelon`<a href="${esc(webAdr(d.web))}" target="_blank" rel="noopener">${esc(d.web.replace(/^https?:\/\/(www\.)?|\/$/g, ''))}</a>` : '')); }).catch(hoej);
  }
  fyld('swiki', mit, api('wiki', { sted: i }), wikiHtml, true);
  Kort.vaelg(null); Kort.fremhaev(q[0] === 'f' || q[0] === 's' ? q[1] : null, q[0]); Kort.maerk('btis'.includes(q[0]) ? [q[2], q[3]] : null); if (flyv) til();
  history.replaceState(null, '', '#sted=' + encodeURIComponent(q[1]) + ',' + q[2] + ',' + q[3]); document.title = AtlasSprog.sted(q) + ' – Atlas'; senestHusk('sted=' + q[1] + ',' + q[2] + ',' + q[3], stedN(q));
}
function visArv(i, flyv) {
  const a = arv[i]; if (!a) return; valgt = null; const be = DANSK ? a.b : a.be || a.b, wl = DANSK ? a.w : 'https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent(arvNavn(a));
  vis('arv', AtlasSprog.skabelon`${a.img ? AtlasSprog.skabelon`<img class="billede" src="${esc(a.img)}?width=640" alt="${esc(arvNavn(a))}" referrerpolicy="no-referrer" style="margin:0 0 14px">` : ''}<h2>${esc(arvNavn(a))}</h2><p class="under">${{ k: AtlasSprog.tekst('Kulturarv'), n: AtlasSprog.tekst('Naturarv'), b: AtlasSprog.tekst('Kultur- og naturarv'), u: AtlasSprog.tekst('Verdensarv') }[a.t]}${a.l.length ? I + a.l.map(landLink).join(', ') : ''}</p>${be ? AtlasSprog.skabelon`<p>${esc(be[0].toUpperCase() + be.slice(1))}</p>` : ''}
      <dl>${a.aar ? AtlasSprog.skabelon`<dt>Optaget på listen</dt><dd>${a.aar}</dd>` : ''}${a.kr ? AtlasSprog.skabelon`<dt>Kriterier</dt><dd>${esc(a.kr)} <small>(i–vi er kultur, vii–x er natur)</small></dd>` : ''}<dt>Beliggenhed</dt><dd>${posT(a.x, a.y)}</dd></dl>
      <div class="knapper"><button class="knap h" id="za">Vis på kortet</button>${wl ? AtlasSprog.skabelon`<a class="knap" target="_blank" rel="noopener" href="${esc(webAdr(wl))}">Wikipedia</a>` : ''}<a class="knap" target="_blank" rel="noopener" href="https://whc.unesco.org/en/list/${esc(a.whs)}">UNESCO’s side</a></div><p class="kilde">Kilder: Wikidata og Wikimedia Commons</p>`);
  const til = () => Kort.til(a.x, a.y, 16); $('#za').onclick = til; Kort.vaelg(null); Kort.fremhaev(null); Kort.maerk([a.x, a.y]); if (flyv) til(); if (a.whs) senestHusk('arv=' + a.whs, arvNavn(a));
}
