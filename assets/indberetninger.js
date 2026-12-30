// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Listen over brugernes fejlrapporter (indberetninger.php).
'use strict';
(() => {
  const $ = q => document.querySelector(q), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const TYPE = { navn: AtlasSprog.tekst('Forkert stednavn'), land: AtlasSprog.tekst('Forkerte landeoplysninger'), historie: AtlasSprog.tekst('Historisk fejl'), gammel: AtlasSprog.tekst('Forældede data'), sprog: AtlasSprog.tekst('Oversættelsesfejl'), graense: AtlasSprog.tekst('Forkert kortgrænse'), mangler: AtlasSprog.tekst('Manglende oplysninger'), andet: AtlasSprog.tekst('Noget andet') };
  const ST = { ny: AtlasSprog.tekst('Nye'), rettet: AtlasSprog.tekst('Rettet'), afvist: AtlasSprog.tekst('Afvist') };
  let liste = [], github = '', vis = 'ny', kode = '';
  const hvornaar = t => new Date(t * 1000).toLocaleString(AtlasSprog.locale, { dateStyle: 'medium', timeStyle: 'short' });
  async function kald(p) {
    $('#fejl').hidden = true;
    try {
      const r = await fetch('indberetninger.php', { method: 'POST', headers: { 'X-Atlas': 'indberetninger' }, body: new URLSearchParams({ ...p, kode }) }); let d; try { d = await r.json(); } catch { throw Error(AtlasSprog.saetning`Serveren sendte ikke et rigtigt svar (${r.status})`); }
      if (d.fejl === 'adgang') { $('#kodefelt').hidden = !d.kode; if (d.kode && !kode) return $('#kode').focus(); throw Error(d.kode ? AtlasSprog.tekst('Kodeordet er forkert.') : AtlasSprog.tekst('Listen er kun åben fra dit eget netværk. Vil du bruge den udefra, så skriv et kodeord ved kvalitet i app/config.php.')); }
      if (d.fejl) throw Error(AtlasSprog.fejl(d.fejl)); liste = d.liste; github = d.github; $('#kodefelt').hidden = true; tegn();
    } catch (e) { $('#fejl').textContent = e instanceof TypeError ? AtlasSprog.tekst('Serveren svarede ikke rigtigt. Kontrollér, at PHP kører.') : e.message; $('#fejl').hidden = false; }
  }
  const adr = q => location.origin + location.pathname.replace(/[^/]*$/, '') + (q.sprog ? '?lang=' + q.sprog : '') + q.link;
  const somTekst = q => [`#${q.nr} ${TYPE[q.type]}${q.sted ? ': ' + q.sted : ''}`, q.tekst, q.rigtigt && AtlasSprog.tekst('Burde være:') + ' ' + q.rigtigt, q.link && adr(q), `Atlas ${q.version}, ${q.sprog}, ${hvornaar(q.tid)}`].filter(Boolean).join('\n');
  // Navn og e-mail sendes aldrig med til GitHub. Et @ må ikke kalde på en fremmed bruger dér.
  const sag = q => { const t = s => s.replace(/@/g, '@\u200b').split('\n').map(l => '> ' + l).join('\n'), b = [t(q.tekst), q.rigtigt && AtlasSprog.tekst('Burde være:') + '\n\n' + t(q.rigtigt), `Atlas ${q.version}, ${q.sprog}` + (q.link ? '\n`' + q.link + '`' : '')].filter(Boolean).join('\n\n'); return github + '/issues/new?' + new URLSearchParams({ title: `${TYPE[q.type]}${q.sted ? ': ' + q.sted.replace(/@/g, '@\u200b') : ''}`, body: b.slice(0, 5000) }); };
  function tegn() {
    const n = s => liste.filter(q => q.status === s).length, a = liste.filter(q => q.status === vis);
    $('#valg').hidden = false; $('#valg').innerHTML = Object.keys(ST).map(s => `<button data-vis="${s}" aria-pressed="${s === vis}">${esc(ST[s])} (${n(s)})</button>`).join('') + (a.length ? AtlasSprog.html('<button class="h" data-alle="1">Kopiér dem alle</button>') : '');
    $('#ud').innerHTML = a.map(q => `<article data-nr="${q.nr}"><h2>${esc(TYPE[q.type] || q.type)}${q.sted ? ': ' + esc(q.sted) : ''}</h2><p class="under">${AtlasSprog.saetning`Nr. ${q.nr}`} · ${esc(hvornaar(q.tid))} · ${esc(q.sprog)} · ${esc(q.version)}</p><p class="t">${esc(q.tekst)}</p>${q.rigtigt ? AtlasSprog.html('<h3>Sådan burde det være</h3>') + `<p class="t">${esc(q.rigtigt)}</p>` : ''}${q.svar ? AtlasSprog.html('<h3>Vil gerne have svar</h3>') + `<p class="t">${/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(q.svar) ? `<a href="mailto:${esc(encodeURIComponent(q.svar).replace('%40', '@'))}">${esc(q.svar)}</a>` : esc(q.svar)}</p>` : ''}
      <div class="kn">${q.link ? AtlasSprog.skabelon`<a class="knap" target="_blank" href="${esc('./' + (q.sprog ? '?lang=' + q.sprog : '') + q.link)}">Vis i atlasset</a>` : ''}${AtlasSprog.html('<button data-kopi="1">Kopiér</button>')}${github ? AtlasSprog.skabelon`<a class="knap" target="_blank" rel="noopener" href="${esc(sag(q))}">Opret sag på GitHub</a>` : ''}${vis === 'ny' ? AtlasSprog.html('<button class="h" data-st="rettet">Rettet</button><button data-st="afvist">Afvis</button>') : AtlasSprog.html('<button class="h" data-st="ny">Sæt til ny igen</button>')}${AtlasSprog.html('<button class="slet" data-slet="1">Slet</button>')}</div></article>`).join('') || `<p>${vis === 'ny' ? AtlasSprog.tekst('Der er ingen nye indberetninger.') : AtlasSprog.tekst('Der er ikke nogen her.')}</p>`;
  }
  async function kopier(t, b) { try { await navigator.clipboard.writeText(t); } catch { const f = document.createElement('textarea'); f.value = t; document.body.append(f); f.select(); document.execCommand('copy'); f.remove(); } b.textContent = AtlasSprog.tekst('Kopieret'); }
  $('#valg').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.alle) return kopier(liste.filter(q => q.status === vis).map(somTekst).join('\n\n'), b); vis = b.dataset.vis; tegn(); $(`#valg [data-vis=${vis}]`).focus(); };
  $('#ud').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const q = liste.find(x => x.nr === +b.closest('article').dataset.nr);
    if (b.dataset.kopi) kopier(somTekst(q), b); else if (b.dataset.st) kald({ a: 'status', nr: q.nr, status: b.dataset.st }); else if (b.dataset.slet && confirm(AtlasSprog.saetning`Vil du slette nr. ${q.nr}? Det kan ikke fortrydes.`)) kald({ a: 'slet', nr: q.nr });
  };
  $('#kodefelt').onsubmit = e => { e.preventDefault(); kode = $('#kode').value; kald({ a: 'liste' }); };
  kald({ a: 'liste' });
})();
