// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Kvalitetskontrollens side: kører serverens kontroller én ad gangen og åbner derefter alle atlassets sider i en ramme.
'use strict';
(() => {
  const $ = q => document.querySelector(q), T = AtlasSprog.tekst, esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])), sov = ms => new Promise(r => setTimeout(r, ms));
  const GR = { server: T('Server'), sikker: T('Sikkerhed'), filer: T('Filer'), data: T('Hentede data'), kilder: T('Kilderne lige nu'), tal: T('Tallene'), side: T('Alle sider') }, TR = { ok: T('I orden'), adv: T('Se efter'), fejl: T('Fejl'), info: T('Til orientering'), vent: T('Venter') };
  let res = [], koerer = false, info = {};
  const fyld = (s, v) => T(s).replace(/\{(\d+)\}|\uE000(\d+)\uE001/g, (m, i, j) => { const x = v && v[i ?? j]; return x === undefined ? m : T(String(x)); });
  const linje = r => (r.foran ? T(r.foran) + ' ' : '') + fyld(r.tekst || '', r.v) + (r.sek ? ` (${r.sek.toLocaleString(AtlasSprog.locale)} s)` : '');
  async function kald(id) {
    const c = new AbortController(), u = setTimeout(() => c.abort(), 170000);
    try {
      const r = await fetch('kvalitet.php', { method: 'POST', headers: { 'X-Atlas': 'kvalitet' }, body: new URLSearchParams({ id }), signal: c.signal }); let d; try { d = await r.json(); } catch { throw Error(AtlasSprog.saetning`Serveren sendte ikke et rigtigt svar (${r.status})`); }
      if (d.fejl === 'adgang') { location.reload(); throw Object.assign(Error(T('Du er logget ud.')), { stop: true }); }
      if (d.fejl) throw Error(T(d.fejl)); return d;
    } catch (e) { if (e.name === 'AbortError') throw Error(T('Serveren svarede ikke i tide')); throw e; } finally { clearTimeout(u); }
  }
  // ---------------------------------------------------------------- visning
  function tegnGruppe(g) {
    let s = $(`#g-${g}`); if (!s) { s = document.createElement('section'); s.id = 'g-' + g; s.innerHTML = AtlasSprog.skabelon`<h2><span>${esc(GR[g])}</span><small></small></h2><ul></ul>`; $('#ud').append(s); }
    const a = res.filter(q => q.g === g), n = t => a.filter(q => q.r && q.r.trin === t).length; $(`#g-${g} h2 small`).textContent = [n('fejl') && AtlasSprog.saetning`${n('fejl')} fejl`, n('adv') && AtlasSprog.saetning`${n('adv')} skal ses efter`].filter(Boolean).join(', ') || (a.length && a.every(q => q.r) ? T('I orden') : '');
    $(`#g-${g} ul`).innerHTML = a.map(q => { const t = q.r ? q.r.trin : 'vent'; return `<li class="${t}"><b>${esc(TR[t])}</b><span>${esc(q.n)}</span><span>${q.r ? esc(linje(q.r)) : ''}${q.r && q.r.liste && q.r.liste.length ? `<details><summary>${esc(T('Vis liste'))}</summary><pre>${esc(q.r.liste.map(x => T(x)).join('\n'))}</pre></details>` : ''}</span></li>`; }).join('');
  }
  const ny = (id, g, n) => { const q = { id, g, n: T(n), r: null }; res.push(q); tegnGruppe(g); return q; };
  const saet = (q, trin, tekst, v = [], liste = []) => { q.r = { trin, tekst, v, liste }; tegnGruppe(q.g); };
  function rapport() {
    const n = t => res.filter(q => q.r && q.r.trin === t).length, l = [`Atlas ${window.VERSION} – ${T('Kvalitetskontrol')} ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`, `PHP ${info.php || '?'} · ${info.server || '?'}`, navigator.userAgent, `${T('Fejl')}: ${n('fejl')} · ${T('Se efter')}: ${n('adv')} · ${T('I orden')}: ${n('ok')}`, ''];
    for (const q of [...res].sort((a, b) => ['fejl', 'adv', 'info', 'ok'].indexOf(a.r?.trin) - ['fejl', 'adv', 'info', 'ok'].indexOf(b.r?.trin))) if (q.r) { l.push(`[${TR[q.r.trin]}] ${GR[q.g]} / ${q.n}: ${linje(q.r)}`); for (const x of (q.r.liste || []).slice(0, 20)) l.push('    ' + T(x)); }
    return l.join('\n');
  }
  function slut(afbrudt) {
    const f = res.filter(q => q.r && q.r.trin === 'fejl'), a = res.filter(q => q.r && q.r.trin === 'adv'), d = $('#dom'); d.hidden = false; d.className = f.length ? 'fejl' : a.length ? 'adv' : 'ok';
    let gl = null; try { gl = JSON.parse(localStorage.atlasKvalitet || 'null'); } catch {}
    const nye = gl && gl.f ? f.filter(q => gl.k.includes(q.id) && !gl.f.includes(q.id)) : [], vaek = gl && gl.f ? gl.f.filter(id => res.some(q => q.id === id && q.r && q.r.trin !== 'fejl')) : [];
    d.innerHTML = `<b>${esc(afbrudt || (f.length ? AtlasSprog.saetning`${f.length} fejl skal rettes` : a.length ? AtlasSprog.saetning`Ingen fejl, men ${a.length} ting skal ses efter` : T('Alt er i orden')))}</b>${gl && !afbrudt ? `<p class="under">${esc(AtlasSprog.saetning`Siden sidst (${new Date(gl.t).toLocaleString(AtlasSprog.locale)}): ${nye.length} nye fejl, ${vaek.length} rettet.`)}</p>` : ''}`;
    if (!afbrudt) try { localStorage.atlasKvalitet = JSON.stringify({ t: Date.now(), v: window.VERSION, f: f.map(q => q.id), k: res.filter(q => q.r).map(q => q.id) }); } catch {}
    $('#kopi').hidden = $('#gem').hidden = !res.some(q => q.r); $('#nu').textContent = ''; $('#frem').hidden = true; d.scrollIntoView({ block: 'center' }); window.KVALITET = { faerdig: true, afbrudt: afbrudt || '', fejl: f.length, adv: a.length, rapport: rapport() };
  }
  // ---------------------------------------------------------------- det, der skal være spærret, og filer browseren kan hente
  async function spaerret() {
    const hjemme = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])|\.(local|test|lan)$|^[^.]+$/.test(location.hostname);
    const q = ny('spaerret', 'sikker', 'Private mapper er spærret'), aabne = [], proev = async u => { try { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) return false; const t = (await r.text()).slice(0, 20000); return u.endsWith('/') ? /\.(sqlite|php|cjs)\b/.test(t) : u.endsWith('.php') ? /<\?php/.test(t) : !/<!doctype html/i.test(t); } catch { return false; } };
    for (const u of [...(info.private || []), 'data/', 'app/', 'test/']) if (await proev(u)) aabne.push(u);
    const slem = !hjemme && aabne.some(u => u.startsWith('data/') || u.endsWith('.php')); if (aabne.length) saet(q, slem ? 'fejl' : 'adv', 'Mapperne app, data og test kan læses udefra. Spær dem i webserveren, før du lægger atlasset på internettet. Se SIKKERHED.md.', [], aabne); else saet(q, 'ok', 'Mapperne app, data og test kan ikke læses udefra.');
    // Kommer overskrifterne helt frem, eller fjerner webserveren dem?
    const h = ny('hoveder', 'sikker', 'Browserens beskyttelse'); try { const r = await fetch('./', { cache: 'no-store' }), m = [['content-security-policy', /script-src 'self' 'nonce-/], ['x-content-type-options', /nosniff/], ['x-frame-options', /SAMEORIGIN/], ['referrer-policy', /same-origin/]].filter(([n, x]) => !x.test(r.headers.get(n) || '')).map(q => q[0]); saet(h, m.length ? 'fejl' : 'ok', m.length ? 'Webserveren fjerner nogle af de overskrifter, der beskytter mod fremmede scripts.' : 'Fremmede scripts og sider er spærret ude.', [], m); } catch (e) { saet(h, 'fejl', 'Fejl: {0}', [e.message]); }
  }
  // ---------------------------------------------------------------- selvtesten
  async function sider(sprog) {
    const f = document.createElement('iframe'); f.title = T('Atlasset under kontrol'); $('#g-side').append(f); f.scrollIntoView({ block: 'nearest' }); const navn = AtlasSprog.id === 'da' ? { da: 'dansk', en: 'engelsk' }[sprog] || sprog : sprog, sted = { nu: '' }, fund = new Map();
    const fejl = (hvor, t) => { const n = `${hvor}: ${t}`.slice(0, 260); if (fund.size < 60) fund.set(n, 1); }, W = () => f.contentWindow, E = s => W().eval(s);
    const qs = ny('side-start-' + sprog, 'side', AtlasSprog.saetning`Atlasset starter (${navn})`);
    await new Promise(r => { f.onload = r; f.src = './?lang=' + encodeURIComponent(sprog) + '&kvalitet=1'; setTimeout(r, 30000); });
    W().addEventListener('error', e => { if (e.message && !/ResizeObserver/.test(e.message)) fejl(sted.nu, e.message); }); W().addEventListener('unhandledrejection', e => { const m = String(e.reason && e.reason.message || e.reason); if (!/abort|play\(\)/i.test(m)) fejl(sted.nu, m); });
    const t0 = Date.now(); let klar = false; while (Date.now() - t0 < 45000) { try { if (E("typeof D!=='undefined'&&!!D&&reg.length>1000&&!!document.querySelector('#tema').options.length")) { klar = true; break; } } catch {} await sov(200); }
    if (!klar) { saet(qs, 'fejl', 'Atlasset startede ikke inden for 45 sekunder.', [], [...fund.keys()]); return f.remove(); }
    saet(qs, E('!!D.uden') ? 'fejl' : 'ok', E('!!D.uden') ? 'Atlasset kører uden server.' : 'Startede på {0} sekunder.', [((Date.now() - t0) / 1000).toLocaleString(AtlasSprog.locale, { maximumFractionDigits: 1 })]); await sov(500); E("vin.open&&vin.close()");
    const daarlig = /undefined|NaN(?![a-zæøå])|\[object |\{\d+\}|\uE000|\uE001/, tekst = () => E("(vin.open?vin.innerText:'')+'\\n'+(panel.hidden?'':ind.innerText)");
    const se = hvor => { const t = tekst(), m = daarlig.exec(t); if (m) fejl(hvor, '„' + t.slice(Math.max(0, m.index - 40), m.index + 40).replace(/\s+/g, ' ') + '”'); return t; };
    // hver prøve er [navn, kode]; koden skal give et panel eller et vindue med tekst i
    async function proev(id, titel, liste, ms, tomt) {
      const q = ny(id + '-' + sprog, 'side', AtlasSprog.saetning`${T(titel)} (${navn})`), foer = fund.size; let n = 0;
      for (const [hvor, k] of liste) { if (!koerer) break; sted.nu = hvor; $('#nu').textContent = `${navn}: ${hvor}`; try { await E(k); await sov(ms); const t = se(hvor); if (!tomt && t.trim().length < 15) fejl(hvor, T('siden er tom')); n++; } catch (e) { fejl(hvor, e.message); } try { E("vin.open&&vin.close()"); } catch {} }
      sted.nu = T(titel); const nye = [...fund.keys()].slice(foer); saet(q, nye.length ? 'fejl' : 'ok', nye.length ? '{0} fejl på {1} sider.' : '{1} sider åbnet uden fejl.', [nye.length, n], nye);
    }
    const J = JSON.stringify, L = E('Object.keys(L)'), hver = (a, n) => a.filter((_, i) => i % n === 0);
    await proev('side-menu', 'Menuens sider', E("Object.keys(VIS)").filter(k => !['maal', 'her', 'sammen', 'pyramide'].includes(k)).map(k => [k, `VIS[${J(k)}]()`]), 350);
    await proev('side-kort', 'Korttyper og lag', [...['politisk', 'tema', 'klima', 'fysisk'].map(k => [k, `luk();stil(${J(k)})`]), ...E("[...document.querySelector('#tema').options].map(o=>o.value)").map(k => [k, `stil('tema',${J(k)})`]), ['globus', "stil('fysisk');globus(true)"], ['globus', 'globus(false)'], ['dag', 'dag(true)'], ['dag', 'dag(false)']], 160, true);
    const maalt = ny('side-tegning-' + sprog, 'side', AtlasSprog.saetning`Kortet bliver tegnet (${navn})`); { E("luk();stil('politisk');Kort.til(12,20,1,true)"); await sov(900); let c = 0; try { c = E("(()=>{const l=Kort.lerred,k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d');g.drawImage(l,0,0,64,64);const d=g.getImageData(0,0,64,64).data,s=new Set();for(let i=0;i<d.length;i+=4)s.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return s.size})()"); } catch (e) { fejl('kort', e.message); } saet(maalt, c > 12 ? 'ok' : 'fejl', c > 12 ? 'Kortet har {0} farver.' : 'Kortet er næsten tomt ({0} farver).', [c]); E("stil('fysisk')"); }
    await proev('side-lande', 'Lande', [...new Set(['DNK', 'GRL', 'FRO', 'USA', 'VAT', 'XKX', 'ATA', 'RUS', ...hver(L, 9)])].filter(k => L.includes(k)).map(k => [k, `land(${J(k)})`]), 220);
    await proev('side-steder', 'Byer og steder', hver(E("S.map((q,i)=>i)"), Math.ceil(E('S.length') / 14)).map(i => [String(E(`S[${i}][1]`)), `sted(${i})`]), 220);
    await proev('side-parker', 'Nationalparker og verdensarv', [...hver(E('parker.map((q,i)=>i)').slice(0, 158), 8), ...hver(E('parker.map((q,i)=>i)').slice(158), 400)].map(i => [String(E(`parker[${i}].en`)), `visPark(${i},false)`]).concat(hver(E('arv.map((q,i)=>i)'), 130).map(i => [String(E(`arvNavn(arv[${i}])`)), `visArv(${i},false)`])), 120);
    await proev('side-dyr', 'Dyrene', E("DYR.D.map(d=>d.id)").map(k => [k, `dyreliv(${J(k)},null,false)`]).concat(E("DYR.R.map(d=>d.id)").map(k => [k, `dyreliv(null,${J(k)},false)`])), 60);
    await proev('side-erhverv', 'Erhvervskortet', E("ERHVERV.T.map(d=>d.id)").map(k => [k, `erhverv(${J(k)})`]), 60);
    await proev('side-kultur', 'Kulturgeografi', [...E('Object.keys(KTEKST)').map(k => [k, `kulturTal(${J(k)})`]), ...['DNK', 'WLD', 'NER', 'JPN'].map(k => [k, `pyramide(${J(k)}).then(()=>{if(!document.querySelector('.pyrg'))throw Error(document.querySelector('#pyi').innerText)})`]), ...[1975, 2025, 2050].map(y => [String(y), `storbyer(${y})`]), ['by', 'storbyer(null,0)'], ...E('Object.keys(RVALG)').concat('').map(k => ['religion ' + k, `religion(${J(k)})`]), ...['DNK', 'RUS', 'BRA', 'SAU', 'PRK', 'ALA'].map(k => ['religion ' + k, `relLand(${J(k)})`]), ...E('SPG.map((q,i)=>i)').map(i => ['sprog ' + i, `sprogfam(${i})`]), ...[1, 900, 2500, 4000].map(i => ['sprog nr. ' + i, `sprogVis(${i},null,true)`])], 250); E('luk()');
    await proev('side-ordbog', 'Fagordbog', E("ORDBOG.O.map(o=>o.id)").map(k => [k, `begreb(${J(k)},false)`]).concat([['tavle', 'landskabet()']]), 30);
    await proev('side-krig', 'Felttog og rejser', E("KRIGE.flatMap((k,i)=>[[k.id,i,null],...k.f.map((_,n)=>[k.id+' '+(n+1),i,n])])").map(([n, i, m]) => [n, `krige(${i},${m},false)`]).concat(E('REJSER.map((r,i)=>[r.n,i])').map(([n, i]) => [n, `opdagelser(${i})`])), 90);
    await proev('side-hjaelp', 'Hjælp', E('HJAELP.map((h,i)=>[h[0],i])').map(([n, i]) => [n, `hjaelp(${i})`]), 30);
    E("luk();stil('historisk')"); const vh = async () => { for (let t = 0; t < 150 && !E('!!(hi&&hi.fs)'); t++) await sov(100); }; await vh();
    if (!E('!!(hi&&hi.fs)')) saet(ny('side-historie-' + sprog, 'side', AtlasSprog.saetning`${T('Historisk atlas')} (${navn})`), 'fejl', 'Det historiske kort blev ikke hentet.');
    else await proev('side-historie', 'Historisk atlas', E('hi.aar').map((y, i) => [String(y), `(async()=>{hi.fs=null;await hAar(${i});for(let t=0;t<100&&!hi.fs;t++)await new Promise(r=>setTimeout(r,50));if(!hi.fs||!hi.fs.length)throw Error('kort/historie')})()`]), 60, true); E("stil('fysisk')");
    const soeg = ny('side-soeg-' + sprog, 'side', AtlasSprog.saetning`Søgning (${navn})`), sl = [['København', 'Copenhagen'], ['Danmark', 'Denmark'], ['Kilimanjaro', 'Kilimanjaro'], ['Løve', 'Lion'], ['Yellowstone', 'Yellowstone'], ['kobenhavn', 'Copenhagn'], ['55.68, 12.57', '55.68, 12.57']], ikke = []; for (const [a, b] of sl) { const o = sprog === 'da' ? a : b; try { E(`sf.value=${J(o)};sf.dispatchEvent(new Event('input',{bubbles:true}))`); await sov(260); if (!E("document.querySelectorAll('#forslag [role=option],#forslag button').length")) ikke.push(o); } catch (e) { ikke.push(o + ': ' + e.message); } } E("sf.value='';sf.dispatchEvent(new Event('input',{bubbles:true}));sf.blur();lukF()"); saet(soeg, ikke.length ? 'fejl' : 'ok', ikke.length ? '{0} søgninger gav ingen forslag.' : 'Alle {0} søgninger gav forslag.', [ikke.length || sl.length], ikke);
    const tlf = ny('side-telefon-' + sprog, 'side', AtlasSprog.saetning`Passer på en telefon (${navn})`), bred = []; f.style.width = '390px'; await sov(500); for (const k of ['klassikere', 'park', 'dyr', 'erhverv', 'data', 'quiz', 'krig', 'meld', 'kultur', 'storbyer']) { try { E(`VIS[${J(k)}]()`); await sov(250); const o = E('document.documentElement.scrollWidth-innerWidth'); if (o > 1) bred.push(`${k}: ${o} px`); } catch (e) { bred.push(k + ': ' + e.message); } } for (const b of [390, 360, 320]) { f.style.width = b + 'px'; for (const [n, k1] of [['DNK', "land('DNK',false)"], [T('Søgning'), "sf.value='dan';sf.dispatchEvent(new Event('input',{bubbles:true}))"]]) { E(k1); await sov(350); const o = E('Math.max(document.documentElement.scrollWidth,fl.hidden?0:Math.ceil(fl.getBoundingClientRect().right))-innerWidth'); if (o > 1) bred.push(`${n}, ${b}: ${o} px`); } E("sf.value='';lukF()"); } saet(tlf, bred.length ? 'fejl' : 'ok', bred.length ? '{0} sider er bredere end skærmen.' : 'Ingen sider er bredere end skærmen.', [bred.length], bred);
    f.remove();
  }
  // ---------------------------------------------------------------- hele kontrollen
  async function start() {
    if (koerer) { koerer = false; $('#start').textContent = T('Stopper …'); return; }
    koerer = true; res = []; $('#ud').replaceChildren(); $('#dom').hidden = $('#kopi').hidden = $('#gem').hidden = true; $('#frem').hidden = false; $('#frem').removeAttribute('value'); $('#start').textContent = T('Stop'); window.KVALITET = null; let af = '';
    const med = new Set([...document.querySelectorAll('#valg input:checked')].flatMap(i => i.value.split(','))); let gemt = null, kage = null;
    try {
      info = await kald('plan'); const p = info.plan.filter(q => med.has(q[1])), k = p.map(([id, g, n]) => ny(id, g, n)); $('#frem').max = k.length + (med.has('side') ? SPROGLISTE.length * 16 : 0); $('#frem').value = 0;
      if (med.has('sikker')) await spaerret();
      for (const q of k) { if (!koerer) break; $('#nu').textContent = `${GR[q.g]}: ${q.n}`; try { const r = await kald(q.id); q.r = r; } catch (e) { if (e.stop) throw e; q.r = { trin: 'fejl', tekst: 'Fejl: {0}', v: [e.message] }; } tegnGruppe(q.g); $('#frem').value++; }
      if (med.has('side') && koerer) {
        tegnGruppe('side'); gemt = { ...localStorage }; kage = (document.cookie.match(/(?:^|; )atlas_sprog=([^;]*)/) || [])[1] || null;   // dine egne steder og indstillinger røres ikke
        for (const s of SPROGLISTE) { if (!koerer) break; const n = $('#frem').value; await sider(s); $('#frem').value = n + 14; }
      }
      if (!koerer) af = T('Kontrollen blev stoppet');
    } catch (e) { af = e.message; } finally {
      if (gemt) { try { const egen = localStorage.atlasKvalitet; localStorage.clear(); for (const n in gemt) localStorage[n] = gemt[n]; if (egen) localStorage.atlasKvalitet = egen; } catch {} document.cookie = `atlas_sprog=${kage || AtlasSprog.id}; max-age=31536000; samesite=lax`; }
      koerer = false; $('#start').textContent = T('Start kontrollen'); document.querySelectorAll('iframe').forEach(f => f.remove()); slut(af);
    }
  }
  $('#start').onclick = start;
  $('#kopi').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(rapport()); } catch { const t = document.createElement('textarea'); t.value = rapport(); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); } b.textContent = T('Kopieret'); setTimeout(() => b.textContent = T('Kopiér rapporten'), 2000); };
  $('#gem').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rapport()], { type: 'text/plain;charset=utf-8' })); a.download = `atlas-kvalitet-${new Date().toISOString().slice(0, 10)}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  if (/[?&]auto=1/.test(location.search)) start();
})();
