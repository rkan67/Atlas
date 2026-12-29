// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Tavlen Jordens opbygning: Jordens indre og pladernes grænser
'use strict';

// ================================================= jordens opbygning
// [fra km, til km, farve, navn, tilstand, stof, temperatur, tæthed, andel af massen i %, tekst]. Tæthed og tryk følger modellen PREM fra 1981.
const JLAG = [
  [0, 35, '#8b6b4a', 'Skorpen', 'Fast', 'Granit under landjorden, basalt under havet', 'Op til ca. 900 °C', '2,6 til 2,9', 0.5, 'Den tynde skal, vi bor på. Under havene er den kun 5 til 10 km tyk, under landjorden typisk 30 til 50 km og under de højeste bjerge op mod 70 km. Var Jorden et æble, ville skorpen være tyndere end skrællen.'],
  [35, 660, '#d9772f', 'Øvre kappe', 'Fast, men flyder langsomt', 'Tunge bjergarter med meget olivin', 'Ca. 900 til 1.600 °C', '3,4 til 4,0', 17.8, 'Den øverste del sidder fast på skorpen, og sammen danner de Jordens plader. Under dem er kappen så varm og blød, at den giver efter over tid, og derfor kan pladerne flytte sig. Det meste magma i vulkaner kommer herfra.'],
  [660, 2891, '#c2452d', 'Nedre kappe', 'Fast, men flyder langsomt', 'Tætte mineraler af magnesium, jern og silicium', 'Ca. 1.600 til 3.700 °C', '4,4 til 5,6', 49.2, 'Halvdelen af Jordens masse. Klippen er fast, men trækkes rundt få centimeter om året, fordi varm klippe stiger til vejrs og kold klippe synker.'],
  [2891, 5150, '#f0b429', 'Ydre kerne', 'Flydende', 'Jern og nikkel', 'Ca. 3.700 til 5.200 °C', '9,9 til 12,2', 30.8, 'Et hav af smeltet metal. Når det strømmer, virker det som en dynamo og skaber Jordens magnetfelt, som får kompasset til at pege mod nord og skærmer os mod partikler fra Solen.'],
  [5150, 6371, '#fff1b8', 'Indre kerne', 'Fast', 'Jern og nikkel', 'Ca. 5.200 til 5.400 °C', '12,8 til 13,1', 1.6, 'En kugle af metal, lidt mindre end Månen og næsten lige så varm som Solens overflade. Den er fast, fordi trykket er over tre millioner gange så højt som ved havets overflade. Den blev opdaget af den danske seismolog Inge Lehmann i 1936.'],
];
const JTEMP = [[0, 15], [35, 600], [100, 1300], [410, 1500], [660, 1600], [2700, 2500], [2891, 3700], [5150, 5200], [6371, 5400]];
const JTRYK = [[0, 0], [10, .2], [35, 1], [100, 3.1], [200, 6.4], [410, 13.7], [660, 23.4], [1000, 38.6], [1500, 62.1], [2000, 87], [2500, 113.5], [2891, 135.8], [3500, 198.7], [4000, 246], [4500, 287.1], [5000, 320.7], [5150, 329.1], [5700, 353.4], [6371, 364.1]];   // milliarder pascal
const jMellem = (a, x) => { const i = Math.max(1, a.findIndex(q => q[0] >= x)), p = a[i - 1], q = a[i]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); };
const jRund = (v, t) => Math.round(v / t) * t;
// [navn, tekst, eksempel, længde, bredde, zoom]
const JPLADER = [
  ['Pladerne glider fra hinanden', 'Magma stiger op i sprækken og størkner til ny havbund. Det sker mest midt i oceanerne.', 'Island ligger oven på grænsen og bliver omkring 2 cm bredere om året.', 'Island', -19, 64.8, 14],
  ['Den ene plade dykker ned', 'Tung havbund synker ned under et kontinent. Det giver dybhavsgrave, vulkaner og Jordens kraftigste jordskælv.', 'Nazcapladen skubber sig ind under Sydamerika og har løftet Andesbjergene.', 'Andesbjergene', -70, -20, 6],
  ['To kontinenter støder sammen', 'Ingen af dem er tunge nok til at synke, så skorpen foldes op i høje bjerge.', 'Indien har skubbet mod Asien i omkring 50 millioner år. Himalaya vokser stadig.', 'Himalaya', 84, 29, 7],
  ['Pladerne glider forbi hinanden', 'De sidder fast i hinanden, til spændingen bliver for stor. Så rykker de med et jordskælv.', 'San Andreas-forkastningen i Californien. Pladerne flytter sig omkring 5 cm om året.', 'Californien', -119.5, 35.8, 14],
];
function jPladeSvg(n) {
  const pil = (x, y, d) => `<path d="M${x},${y}h${d * 34}m${-d * 9},-7l${d * 9},7l${-d * 9},7" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M${x},${y}h${d * 34}m${-d * 9},-7l${d * 9},7l${-d * 9},7" fill="none" stroke="#23292f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  const himmel = '<rect width="320" height="180" fill="#dcebf5"/>', kappe = '<rect y="96" width="320" height="84" fill="#d9772f"/><path d="M0,150Q80,138 160,150T320,150V180H0Z" fill="#c2452d" opacity=".55"/>', hav = '<rect y="46" width="320" height="50" fill="#8fc1de"/>', H = '#55636b', L = '#c8a673', U = '#8f8a6a';
  const t = [
    `${himmel}${kappe}${hav}<path d="M0,72L120,66L153,56L157,96L120,112L0,122Z" fill="${H}"/><path d="M320,72L200,66L167,56L163,96L200,112L320,122Z" fill="${H}"/><path d="M160,50C170,70 166,96 186,150H134C154,96 150,70 160,50Z" fill="#f6c445"/><path d="M160,54C165,76 163,104 172,150H148C157,104 155,76 160,54Z" fill="#fff1b8"/>${pil(80, 94, -1)}${pil(240, 94, 1)}`,
    `${himmel}${kappe}<rect y="52" width="175" height="50" fill="#8fc1de"/><path d="M150,72L176,58L196,46L214,34L226,16L240,34L262,42L320,44V118H200L176,99Q152,77 124,75Z" fill="${L}"/><path d="M214,118L186,96L320,92V118Z" fill="${U}"/><path d="M0,74L118,74Q152,76 176,98L262,180H214L150,118Q134,104 112,104H0Z" fill="${H}"/><path d="M226,17L221,26Q226,40 224,60Q220,92 232,126Q238,92 231,60Q229,40 231,26Z" fill="#f0502d"/><path d="M226,14q-10,-10 4,-12q16,2 8,8q-4,4 -12,4" fill="#8c8c8c" opacity=".7"/>${pil(46, 89, 1)}${pil(300, 74, -1)}`,
    `${himmel}${kappe}<path d="M0,62L70,60L104,44L122,48L146,18L158,30L170,12L190,40L206,34L232,56L320,60V112L214,116Q160,158 108,116L0,112Z" fill="${L}"/><path d="M146,18L139,28L147,26L152,31L158,30Z M170,12L161,24L170,22L176,27L182,28Z" fill="#fff"/><path d="M0,84L84,82Q128,74 162,120M320,82L236,80Q196,70 162,120M60,70Q104,58 130,40M262,70Q222,60 196,42" fill="none" stroke="#7a5c33" stroke-width="2" opacity=".65"/><path d="M162,120L156,70L160,32" fill="none" stroke="#7a2f1c" stroke-width="2.5" stroke-dasharray="6 4"/>${pil(28, 98, 1)}${pil(292, 98, -1)}`,
    `<rect width="320" height="90" fill="#cdd9a6"/><rect y="90" width="320" height="90" fill="#e0cd9a"/><path d="M166,0C174,30 160,60 168,90" stroke="#3b82b5" stroke-width="8" fill="none"/><path d="M98,90C90,120 106,150 96,180" stroke="#3b82b5" stroke-width="8" fill="none"/><path d="M98,87H168" stroke="#3b82b5" stroke-width="4" opacity=".6"/><path d="M0,90L40,87L82,92L130,88L180,92L232,87L280,92L320,89" fill="none" stroke="#7a2f1c" stroke-width="4"/><g fill="none" stroke="#b3261e" stroke-width="2.5"><circle cx="232" cy="88" r="8"/><circle cx="232" cy="88" r="16" opacity=".6"/><circle cx="232" cy="88" r="24" opacity=".3"/></g>${pil(56, 44, 1)}${pil(238, 140, -1)}`,
  ];
  return `<svg viewBox="0 0 320 180" aria-hidden="true">${t[n]}</svg>`;
}
async function jLand(px) {                   // landene på globussen omkring udskæringen
  try {
    const t = await fetch('kort/land_lav.json?v=' + window.VERSION).then(r => r.json()), f = Geo.feature(t, t.objects.lande), sti = Geo.geoPath(px); let d = '';
    for (const q of f.features || [f]) for (const p of q.geometry.type === 'Polygon' ? [q.geometry.coordinates] : q.geometry.coordinates) { const g = { type: 'Polygon', coordinates: p.map(r => Regn.polRing(r.slice())) }; if (Geo.geoArea(g) > 2 * Math.PI) g.coordinates.forEach(r => r.reverse()); d += sti(g) || ''; }
    return d;
  } catch { return ''; }
}
function jorden(valg = 0) {
  const X = 290, Y = 306, R = 270, r = km => R * (1 - km / 6371), pt = (km, v) => [X + r(km) * Math.cos(v), Y + r(km) * Math.sin(v)], px = Geo.geoOrthographic().rotate([-12, -14]).scale(R).translate([X, Y]).clipAngle(90).precision(.5);
  const ydre = q => q[0] ? r(q[0]) : R + 1, bue = (a, b) => `M${X},${Y - a}A${a},${a} 0 0 1 ${X + a},${Y}L${X + b},${Y}${b > .5 ? `A${b},${b} 0 0 0 ${X},${Y - b}` : ''}Z`;
  const lag = JLAG.map((q, i) => { const n = AtlasSprog.tekst(q[3]); return AtlasSprog.skabelon`<path class="jl" data-jl="${i}" tabindex="0" role="button" aria-label="${esc(n)}" d="${bue(ydre(q), i === 0 ? R - 6 : i === JLAG.length - 1 ? 0 : r(q[1]))}" fill="${q[2]}"><title>${esc(n)}</title></path>`; }).join('');
  const V = [-.985, -.83, -.6, -.36, -.16], lab = JLAG.map((q, i) => { const m = i === 0 ? 8 : i === 1 ? 400 : (q[0] + q[1]) / 2, [a, b] = pt(m, V[i] * Math.PI / 2 * .98), y = 34 + i * 56; return AtlasSprog.skabelon`<g class="jt" data-jl="${i}"><path d="M${a.toFixed(1)},${b.toFixed(1)}L568,${y}H588" fill="none" stroke="#23292f"/><circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.2" fill="#23292f"/><text x="594" y="${y - 1}" class="n">${esc(AtlasSprog.tekst(q[3]))}</text><text x="594" y="${y + 17}">${i ? tal(q[0]) + '–' + tal(q[1]) : AtlasSprog.tekst('5–70')} km</text></g>`; }).join('');
  vindue(AtlasSprog.skabelon`<div class="tavle jord"><h2>Jordens opbygning</h2><div class="jg"><div><svg id="jsvg" viewBox="0 0 740 590" role="group" aria-label="Jorden skåret op, så lagene kan ses">
      <defs><radialGradient id="jh" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#a9d3ea"/><stop offset=".7" stop-color="#5b9cc6"/><stop offset="1" stop-color="#2e658f"/></radialGradient><radialGradient id="js" cx=".36" cy=".3" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#001a33" stop-opacity=".45"/></radialGradient><linearGradient id="jm" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".35" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
      <circle cx="${X}" cy="${Y}" r="${R}" fill="url(#jh)"/><path id="jland" fill="#b9c98d" stroke="#6f8354" stroke-width=".7"/><circle cx="${X}" cy="${Y}" r="${R}" fill="url(#js)" pointer-events="none"/>
      ${lag}<path d="${bue(R + 1, 0)}" fill="url(#jm)" pointer-events="none"/><g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.2" stroke-linecap="round" pointer-events="none"><path d="M372,150q30,-32 62,-8q20,24 -8,52m10,-3l-11,4l-3,-11"/><path d="M470,236q30,-10 34,20q-2,26 -34,28m8,7l-9,-7l8,-8"/></g>
      ${lab}<line id="jlin" x1="${X}" x2="${X}" y1="${Y - R}" y2="${Y - R}" stroke="#fff" stroke-width="2.5"/><circle id="jpkt" cx="${X}" cy="${Y - R}" r="7" fill="#fff" stroke="#b3261e" stroke-width="3.5"/></svg>
      <div class="jd"><label for="jdyb">Rejs ned i Jorden</label><input id="jdyb" type="range" min="0" max="6371" step="1" value="0"><output id="jud" for="jdyb"></output></div></div><div id="jinfo" aria-live="polite"></div></div>
      <h3>Når pladerne mødes</h3><p>Skorpen og det øverste af kappen er delt i plader, som flytter sig nogle få centimeter om året, omtrent så hurtigt som en negl vokser. De fleste jordskælv og vulkaner ligger langs grænserne.</p>
      <div class="jp">${JPLADER.map((q, i) => AtlasSprog.skabelon`<section>${jPladeSvg(i)}<h4>${esc(AtlasSprog.tekst(q[0]))}</h4><p>${esc(AtlasSprog.tekst(q[1]))}</p><p><b>Eksempel:</b> ${esc(AtlasSprog.tekst(q[2]))}</p><button class="knap" data-jp="${i}">Vis på kortet: ${esc(AtlasSprog.tekst(q[3]))}</button></section>`).join('')}</div>
      <h3>Hvordan ved man det?</h3><p>Ingen har været dernede. Det dybeste hul, der er boret, er 12,3 km og ligger på Kolahalvøen i Rusland. Det er kun 0,2 % af vejen til midten. Viden om Jordens indre kommer fra jordskælv: Rystelserne går gennem hele kloden og bliver bøjet, bremset eller stoppet undervejs. I 1909 fandt Andrija Mohorovičić grænsen mellem skorpe og kappe, i 1914 beregnede Beno Gutenberg dybden til kernen, og i 1936 opdagede Inge Lehmann den faste indre kerne.</p>
      <p class="kilde">Lagene er tegnet i rigtigt forhold, undtagen skorpen, som ellers ikke ville kunne ses. Dybde, tæthed og tryk: PREM, Dziewonski og Anderson 1981. Temperaturerne er skøn og kan være flere hundrede grader forkerte. Plader: USGS. Tegning: Atlas.</p></div>`, 'tavle');
  let nu = -1; const dyb = $('#jdyb');
  const info = i => {
    if (i === nu) return; nu = i; const q = JLAG[i]; $$('[data-jl]', vin).forEach(e => { e.classList.toggle('valgt', +e.dataset.jl === i); if (e.matches('.jl')) e.setAttribute('aria-pressed', +e.dataset.jl === i); });
    const komma = t => DANSK ? t : t.replace(/(\d),(\d)/g, '$1.$2');
    $('#jinfo').innerHTML = AtlasSprog.skabelon`<h3><i style="background:${q[2]}"></i>${esc(AtlasSprog.tekst(q[3]))}</h3><p>${esc(AtlasSprog.tekst(q[9]))}</p><dl><dt>Dybde</dt><dd>${i ? tal(q[0]) + ' ' + AtlasSprog.tekst('til') + ' ' + tal(q[1]) + ' km' : AtlasSprog.tekst('Ned til 5–70 km')}</dd><dt>Tilstand</dt><dd>${esc(AtlasSprog.tekst(q[4]))}</dd><dt>Består af</dt><dd>${esc(AtlasSprog.tekst(q[5]))}</dd><dt>Temperatur</dt><dd>${esc(AtlasSprog.tekst(q[6]))}</dd><dt>Tæthed</dt><dd>${esc(komma(q[7]).replace('til', AtlasSprog.tekst('til')))} ${AtlasSprog.tekst('gange vands')}</dd><dt>Andel af Jordens masse</dt><dd>${tal(q[8], 1)} %</dd></dl>`;
  };
  const vaelg = km => {
    dyb.value = km; const y = Y - r(km), t = jMellem(JTEMP, km), p = jMellem(JTRYK, km) * 9869.2, i = JLAG.findIndex(q => km <= q[1]); $('#jpkt').setAttribute('cy', y); $('#jlin').setAttribute('y2', y); info(i);
    const u = AtlasSprog.saetning`${tal(km)} km nede: ca. ${tal(jRund(t, km < 1 ? 5 : km < 35 ? 10 : 100))} °C og ${km < 1 ? AtlasSprog.tekst('almindeligt tryk') : AtlasSprog.saetning`${p >= 1e6 ? tal(p / 1e6, 1) + ' ' + AtlasSprog.tekst('mio.') : tal(jRund(p, p < 1e4 ? 100 : 1000))} gange trykket ved havets overflade`}`; $('#jud').textContent = u; dyb.setAttribute('aria-valuetext', AtlasSprog.tekst(JLAG[i][3]) + ', ' + u);
  };
  dyb.oninput = () => vaelg(+dyb.value); const lagValg = e => { const b = e.target.closest('[data-jl]'); if (b) { const q = JLAG[+b.dataset.jl]; vaelg(+b.dataset.jl ? Math.round((q[0] + q[1]) / 2) : 20); } return b; };
  $('#jsvg').onclick = lagValg; $('#jsvg').onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && lagValg(e)) e.preventDefault(); };
  $('.jp', vin).onclick = e => { const b = e.target.closest('[data-jp]'); if (!b) return; const q = JPLADER[+b.dataset.jp]; vin.close(); if (hi) stil('fysisk'); if (!uro) uroSkift(true); if (!uro.p) { uro.p = true; uKort(); uroPanel(); } Kort.til(q[4], q[5], q[6]); };
  if (valg) { const q = JLAG[valg]; vaelg(Math.round((q[0] + q[1]) / 2)); } else vaelg(0);
  jLand(px).then(d => { const e = $('#jland'); if (e) e.setAttribute('d', d); });
}
