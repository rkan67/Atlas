// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Rapportér en fejl: formularen og det, der selv bliver sendt med
'use strict';

// ================================================= rapportér en fejl
const MELD = {
  navn: [AtlasSprog.tekst('Forkert stednavn')], land: [AtlasSprog.tekst('Forkerte landeoplysninger')],
  historie: [AtlasSprog.tekst('Historisk fejl'), AtlasSprog.tekst('Grænserne i det historiske atlas er forenklede, og kilderne er ikke altid enige. Skriv gerne, hvor du har det fra.')],
  gammel: [AtlasSprog.tekst('Forældede data'), AtlasSprog.tekst('Årstallet står ved hvert tal. Kilden er ofte et til to år bagud, og nyere tal kommer af sig selv.')],
  sprog: [AtlasSprog.tekst('Oversættelsesfejl')],
  graense: [AtlasSprog.tekst('Forkert kortgrænse'), AtlasSprog.tekst('Zoom gerne ind på stedet, før du sender. Kortet viser, hvem der styrer et område i praksis, også når grænsen er omstridt.')],
  mangler: [AtlasSprog.tekst('Manglende oplysninger')], andet: [AtlasSprog.tekst('Noget andet')]
};
let mKladde = null;                        // det skrevne huskes, hvis vinduet lukkes, før det er sendt
// Hvor i atlasset er brugeren? Egne steder er private og kommer aldrig med.
function meldSted() {
  if (['mine', 'mitsted'].includes(visning)) return ['', ''];
  const h = vin.open && $('.tavle h2,.dtop h2', vin) || !panel.hidden && $('h2', ind), k = kortNavn(), t = h ? h.textContent.trim().replace(/\s+/g, ' ') : '';
  const l = linkLav(); return [(t && hi && !vin.open && k !== t ? t + ', ' + k : t || k).slice(0, 150), l.slice(l.indexOf('#'))];
}
function meld() {
  if (!D) return; const [sted1, link] = meldSted(), k = mKladde && mKladde.tekst ? mKladde : { type: '', sted: sted1, tekst: '', rigtigt: '', svar: '', link };
  vindue(AtlasSprog.skabelon`<form class="dbund meld"><h2>Rapportér en fejl</h2><p>Har du fundet noget, der ikke passer? Skriv det her, så bliver det set efter.</p>
      <div class="felter"><label class="f">Hvad drejer det sig om?<select id="me-type" required><option value="">Vælg …</option>${Object.entries(MELD).map(([q, [n]]) => AtlasSprog.skabelon`<option value="${q}"${q === k.type ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label><p class="under" id="me-raad" aria-live="polite"></p>
      <label class="f">Hvor i atlasset?<input id="me-sted" maxlength="150" value="${esc(k.sted)}"></label>
      <label class="f">Hvad er forkert?<textarea id="me-tekst" maxlength="2000" minlength="5" required>${esc(k.tekst)}</textarea></label>
      <label class="f">Hvordan burde det være, og hvor står det? (valgfrit)<textarea id="me-rigtigt" maxlength="1000">${esc(k.rigtigt)}</textarea></label>
      <label class="f">Din e-mail, hvis du vil have svar (valgfrit)<input id="me-svar" maxlength="120" autocomplete="email" value="${esc(k.svar)}"></label>
      <label class="me-hj" aria-hidden="true">Hjemmeside<input id="me-hj" tabindex="-1" autocomplete="off"></label></div>
      <p class="under">${k.link ? AtlasSprog.tekst('Det kort, du ser nu, sproget og atlassets version kommer med.') : AtlasSprog.tekst('Sproget og atlassets version kommer med. Dine egne steder sendes ikke.')} ${AtlasSprog.tekst('Atlasset gemmer ikke, hvem du er, medmindre du selv skriver det.')}</p>
      <div class="knapper"><button class="knap h" id="me-send">Send</button><button type="button" class="knap" id="me-kopi" hidden>Kopiér teksten</button></div><p id="me-fejl" class="besked" role="alert" hidden></p></form>`);
  const f = $('.meld', vin), v = n => $('#me-' + n, f), nu = () => ({ type: v('type').value, sted: v('sted').value.trim(), tekst: v('tekst').value.trim(), rigtigt: v('rigtigt').value.trim(), svar: v('svar').value.trim(), link: k.link });
  const raad = () => { v('raad').textContent = (MELD[v('type').value] || [])[1] || ''; }; raad(); v('type').onchange = raad; f.oninput = () => { mKladde = nu(); };
  v('kopi').onclick = async e => { const o = nu(), t = [(MELD[o.type] || [''])[0] + ': ' + o.sted, o.tekst, o.rigtigt].filter(Boolean).join('\n'), b = e.target; try { await navigator.clipboard.writeText(t); } catch { v('tekst').focus(); v('tekst').select(); document.execCommand('copy'); } b.textContent = AtlasSprog.tekst('Kopieret'); };
  f.onsubmit = async e => {
    e.preventDefault(); const b = v('send'), o = nu(); b.disabled = true; b.textContent = AtlasSprog.tekst('Sender …'); v('fejl').hidden = true; let t = '';
    try {
      const s = new AbortController(), ur = setTimeout(() => s.abort(), 20000); let r, d;
      try { r = await fetch('api.php?a=meld', { method: 'POST', headers: { 'X-Atlas': 'meld', 'Content-Type': 'application/json' }, body: JSON.stringify({ ...o, sprog: AtlasSprog.id, hjemmeside: v('hj').value }), signal: s.signal }); d = await r.json(); } catch { throw Error(AtlasSprog.tekst('Serveren svarer ikke lige nu. Det, du har skrevet, bliver stående, så du kan prøve igen.')); } finally { clearTimeout(ur); }
      if (!r.ok || !d.ok) throw Error(AtlasSprog.fejl(d.fejl || 'Ukendt fejl'));
      mKladde = null; if (!f.isConnected) return; f.innerHTML = AtlasSprog.skabelon`<h2 tabindex="-1">Tak for hjælpen</h2><p>Din indberetning er modtaget${d.nr ? AtlasSprog.saetning` og har nummer ${d.nr}` : ''}.</p><div class="knapper"><button type="button" class="knap h">Luk</button></div>`; $('button', f).onclick = () => vin.close(); f.onsubmit = q => q.preventDefault(); $('h2', f).focus(); return;
    } catch (q) { t = q.message; }
    if (!f.isConnected) return; b.disabled = false; b.textContent = AtlasSprog.tekst('Send'); v('fejl').textContent = t; v('fejl').hidden = v('kopi').hidden = false;
  };
}
// Den diskrete knap under et opslag og nederst i de store tavler
const meldKnap = () => AtlasSprog.html('<button class="meldk" data-vis="meld">Rapportér en fejl</button>');
