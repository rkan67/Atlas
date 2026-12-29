// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Felttog og fronter: historiske kort i skoleatlassets stil
'use strict';

// ================================================= felttog og fronter
let krig = null;                           // {k: kortet, i: nummer, nr: valgt fase eller null}
const KFARVE = ['#9a6212', '#b3261e', '#6d3f97', '#1f6b4f', '#b5490f', '#24588f', '#3b3f45'];
const krigFarve = (k, i) => { const f = k.f[i]; if (f.som !== undefined) return krigFarve(k, f.som); return f.l ? f.g ? '#1f6b4f' : KFARVE[k.f.slice(0, i).filter(q => q.l).length % KFARVE.length] : '#5b4a3a'; };
function krigSlut() { krig = null; Kort.felt(null); $('#ramme').classList.remove('felt'); }
function krigUdsnit(b) { setTimeout(() => { if (krig) Kort.tilKasse(b); }, 90); }   // panelet skal være åbnet først
function krige(i, nr = null, udsnit = true) {
  if (!D) return; if (maaler) maal(false); if (herTil) herSkift(false); if (rejse) rejsSlut(); if (hi) stil('fysisk'); if (wk) vejrSkift(false); if (visning && visning !== 'krig') luk(); valgt = null; by = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null);
  if (i === undefined) {
    krigSlut(); return vis('krig', AtlasSprog.skabelon`<h2>Felttog og fronter</h2><p class="tekst">Historiske kort, som viser, hvordan landskab, afstande og floder var med til at forme historien.</p><div class="klas">${KRIGE.map((k, n) => AtlasSprog.skabelon`<button data-krig="${n}"><b>${esc(k.n)}</b><span>${esc(k.aar)}</span></button>`).join('')}</div><p class="under">Linjerne er forenklede og tegnet til dette atlas. Samlingen bliver større med tiden.</p>`);
  }
  const k = KRIGE[i]; krig = { k, i, nr }; $('#ramme').classList.add('felt');
  vis('krig', AtlasSprog.skabelon`<h2>${esc(k.n)}</h2><p class="under">${esc(k.aar)}</p><p class="tekst">${esc(k.t)}</p>
      <h3>Forløbet</h3><p class="under">${k.baand ? AtlasSprog.tekst('Klik på et punkt for at læse om det.') : AtlasSprog.tekst('Klik på en dato for at fremhæve den på kortet. Den lyse skygge ligger på den side, der var besat.')}</p><ol class="stop fase">${k.f.map((f, n) => AtlasSprog.skabelon`<li><button data-fase="${n}" aria-current="false"><i style="background:${krigFarve(k, n)}">${n + 1}</i><span><b>${esc(f.n)}</b><small>${esc(f.d)}</small><em>${esc(f.t)}</em></span></button></li>`).join('')}</ol>
      <div class="knapper"><button class="knap" id="kalle">Vis hele forløbet</button></div><h3>Hvorfor netop her?</h3><p class="tekst">${esc(k.h)}</p><h3>Mennesker</h3><p class="tekst">${esc(k.m)}</p>
      <div class="knapper"><button class="knap" id="kfor">Forrige kort</button><button class="knap" id="knae">Næste kort</button><button class="knap" id="kover">Alle kort</button></div><p class="kilde">${esc(k.k)} ${AtlasSprog.tekst('Linjerne er forenklede og kan afvige nogle kilometer. De tynde, grå linjer er nutidens grænser.')}</p>`);
  const frem = (n, rul) => { krig.nr = n; Kort.felt({ k, nr: n, farve: q => krigFarve(k, q) }); $$('[data-fase]', ind).forEach(b => { const v = +b.dataset.fase === n; b.setAttribute('aria-current', v); if (v && rul) b.scrollIntoView({ block: 'nearest' }); }); $('#kalle').hidden = n === null; };
  krig.frem = frem; frem(nr, nr !== null); if (udsnit) krigUdsnit(k.b); $$('[data-fase]', ind).forEach(b => b.onclick = () => frem(krig.nr === +b.dataset.fase ? null : +b.dataset.fase));
  $('#kalle').onclick = () => { frem(null); krigUdsnit(k.b); }; $('#kover').onclick = () => krige(); $('#kfor').onclick = () => krige((i + KRIGE.length - 1) % KRIGE.length); $('#knae').onclick = () => krige((i + 1) % KRIGE.length);
}
ind.addEventListener('click', e => { const b = e.target.closest('[data-krig]'); if (b) krige(+b.dataset.krig); });
const krigTitel = () => krig ? krig.k.n + ' ' + krig.k.aar + (krig.nr === null ? '' : ': ' + krig.k.f[krig.nr].n) : '';
