// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Kulturgeografi: kortene over religioner, sprogfamilier og sprog
'use strict';

// ================================================= religion
// Grupperne: [navn, farve]. K er alle kristne under ét og findes kun som valg, ikke i tallene.
const RGR = {
  k: [AtlasSprog.tekst('Katolikker'), '#8a70b8'], p: [AtlasSprog.tekst('Protestanter'), '#5b8fd0'], o: [AtlasSprog.tekst('Ortodokse'), '#b0608f'], c: [AtlasSprog.tekst('Andre kristne'), '#a9bfe0'],
  m: [AtlasSprog.tekst('Muslimer'), '#5aa469'], h: [AtlasSprog.tekst('Hinduer'), '#e58a3a'], b: [AtlasSprog.tekst('Buddhister'), '#f0c94a'], j: [AtlasSprog.tekst('Jøder'), '#2f4f86'], f: [AtlasSprog.tekst('Folkereligioner'), '#a0764f'],
  x: [AtlasSprog.tekst('Andre religioner eller blandet'), '#cbb7a0'], n: [AtlasSprog.tekst('Uden religion'), '#a7b0b8'], u: [AtlasSprog.tekst('Ikke oplyst'), '#e3e0da']
};
const RVALG = { K: [AtlasSprog.tekst('Kristne'), '#4a6fb0'], m: RGR.m, h: RGR.h, b: RGR.b, j: RGR.j, f: RGR.f, n: RGR.n }, RKRIS = ['k', 'p', 'o', 'c'];
const RTEKST = {
  K: AtlasSprog.tekst('Kristendommen begyndte i Mellemøsten for omkring 2.000 år siden. Den bredte sig i Romerriget og kom med europæerne til Amerika, Afrika og Oceanien. De tre store retninger er den katolske, den protestantiske og den ortodokse kirke.'),
  m: AtlasSprog.tekst('Islam begyndte i Mekka i 600-tallet. De fleste muslimer er sunnier. Shiamuslimer er i flertal i Iran, Irak, Aserbajdsjan og Bahrain. Landet med flest muslimer er ikke arabisk, men Indonesien.'),
  h: AtlasSprog.tekst('Hinduismen er vokset frem i Indien gennem mere end 3.000 år og har ingen enkelt grundlægger. Langt de fleste hinduer bor i Indien og Nepal. Andre er efterkommere af indiske arbejdere, for eksempel på Mauritius og i Surinam.'),
  b: AtlasSprog.tekst('Buddhismen udspringer af Buddhas lære i det nordlige Indien for omkring 2.500 år siden. I dag er den størst i Sydøstasien, Sri Lanka, Bhutan og Mongoliet og kun lille i Indien selv.'),
  j: AtlasSprog.tekst('Jødedommen er den ældste af de tre religioner, der bygger på fortællingen om Abraham. Israel er det eneste land med jødisk flertal. Næsten lige så mange jøder bor i USA.'),
  f: AtlasSprog.tekst('Her er samlet gamle religioner, der hører til et bestemt folk eller område: afrikanske religioner, kinesisk folkereligion, daoisme og japansk shinto. Mange dyrker dem ved siden af en anden religion, så tallet er usikkert.'),
  n: AtlasSprog.tekst('Tallet dækker både ateister, folk, der ikke tager stilling, og folk, der tror på noget uden at høre til en religion. Derfor kan det ikke bruges til at sige, hvor mange der er ateister.')
};
const REL_BEM = { RUS: AtlasSprog.tekst('Tallene for Rusland tæller kun dem, der jævnligt dyrker deres tro. Derfor er de meget lavere end i andre lande.'), JPN: AtlasSprog.tekst('I Japan hører mange til både shinto og buddhismen.'), CHN: AtlasSprog.tekst('Tallene for Kina er meget usikre. Mange følger skikke fra flere religioner uden at kalde sig troende.'), DNK: AtlasSprog.tekst('Det danske tal er medlemmer af folkekirken. Kilden samler resten uden at dele dem op.'), TWN: AtlasSprog.tekst('Daoisme er talt med under folkereligioner.'), GRC: AtlasSprog.tekst('Kilden angiver et interval. Her står midten af det.'), IRQ: AtlasSprog.tekst('Kilden angiver et interval. Her står midten af det.') };
let relD = null, relLager = null, relV = '';      // relV: '' er den største religion, ellers en nøgle i RVALG
const relHent = () => relLager ??= fetch('kort/religion.json?v=' + window.VERSION).then(r => { if (!r.ok) throw Error(AtlasSprog.tekst('Kortet mangler. Pak zip-filen ud igen.')); return r.json(); }).then(d => relD = d).catch(e => { relLager = null; throw e; });
const relTal = (q, g) => !q || !q.a ? null : g === 'K' ? RKRIS.reduce((s, r) => s + (q.a[r] || 0), 0) : q.a[g] || 0;
const pct = v => tal(v, v < 10 ? 1 : 0) + ' %';
function relStoerst(q) {                   // den største gruppe, og den næste, hvis de næsten er lige store: ['k', 'n']
  if (!q) return []; if (!q.a) return q.t === '-' ? [] : [...q.t];
  const top = [['K', relTal(q, 'K')], ...['m', 'h', 'b', 'j', 'f', 'n'].map(g => [g, q.a[g] || 0])].sort((a, b) => b[1] - a[1]), med = top.filter((t, i) => !i || t[1] >= 20 && t[1] >= top[0][1] * .7).slice(0, 2);
  return med.flatMap(([g]) => { if (g !== 'K') return [g]; if (q.r) return [q.r]; const s = RKRIS.map(r => [r, q.a[r] || 0]).sort((a, b) => b[1] - a[1]); return med.length === 1 && s[1][1] >= s[0][1] * .7 && s[1][0] !== 'c' && s[0][0] !== 'c' ? [s[0][0], s[1][0]] : [s[0][0]]; });
}
const RTRIN = [[80, 1], [50, .78], [20, .56], [5, .34], [1, .18], [0, .06]], bland = (h, d) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * d + 244 * (1 - d)).toString(16).padStart(2, '0')).join('');
const relDyb = { K: '#27498a', m: '#22703a', h: '#b85a10', b: '#b98a06', j: '#1f3d75', f: '#6f4a28', n: '#4b5660' };
const relUden = q => !q.a && [...q.t].some(g => g === relV || relV === 'K' && RKRIS.includes(g));      // kilden siger, at det er den største, men har ingen tal
function relFarve(k) {
  const q = relD && relD[k], INGEN = '#d6d6d2'; if (!q) return INGEN;
  if (relV) { const v = relTal(q, relV); return v === null ? relUden(q) ? aStriber([bland(relDyb[relV], .78), bland(relDyb[relV], .5)]) : INGEN : bland(relDyb[relV], RTRIN.find(t => v >= t[0])[1]); }
  const l = relStoerst(q).map(g => RGR[g][1]); return l.length > 1 ? aStriber(l) : l[0] || INGEN;
}
async function relKort() {
  const f = $('#forklaring'); f.hidden = false; if (!relD) { Kort.tema(() => '#d6d6d2'); f.innerHTML = AtlasSprog.html('<div>Henter kortet …</div>'); try { await relHent(); } catch (e) { f.innerHTML = `<div>${esc(e.message)}</div>`; return; } if (!kultKort(RELI)) return; }
  Kort.tema(relFarve); const aaben = $('details', f) ? $('details', f).open : innerWidth > 760 && innerHeight > 620, rk = (c, t) => AtlasSprog.skabelon`<div><i style="background:${c}"></i>${t}</div>`;
  f.innerHTML = AtlasSprog.skabelon`<details${aaben ? ' open' : ''}><summary><b>${relV ? esc(RVALG[relV][0]) + ' (%)' : AtlasSprog.tekst('Største religion')}</b></summary>${relV ? RTRIN.map(([v, d], i) => rk(bland(relDyb[relV], d), i === 0 ? '80 – 100' : i === RTRIN.length - 1 ? AtlasSprog.tekst('Under 1') : `${v} – ${RTRIN[i - 1][0]}`)).join('') : ['k', 'p', 'o', 'c', 'm', 'h', 'b', 'j', 'f', 'n'].map(g => rk(RGR[g][1], esc(RGR[g][0]))).join('')}${rk('#d6d6d2', AtlasSprog.tekst('Ingen tal'))}${relV ? Object.values(relD).some(relUden) ? AtlasSprog.html('<small>Striber: den største, men uden tal</small>') : '' : AtlasSprog.html('<small>Striber: to næsten lige store</small>')}</details>`;
}
const RKILDE = () => AtlasSprog.html('<p class="kilde">Kilde: <a href="https://github.com/factbook/factbook.json" target="_blank" rel="noopener">CIA World Factbook</a> (offentlig ejendom), lagt sammen af atlasset. Tallene bygger på folketællinger og skøn fra forskellige år og kan ikke opdateres af sig selv.</p>');
async function religion(v = relV, saet = true) {
  if (!D) return; if (visning === 'storbyer') luk(); relV = RVALG[v] ? v : ''; valgt = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); if (rejse) rejsSlut(); if (wk) vejrSkift(false); if (saet) { $('#tema').value = RELI; stil('tema', RELI); }
  const mit = vis('religion', AtlasSprog.html('<h2>Religioner</h2><p class="vent">Henter kortet …</p>')); try { await relHent(); } catch (e) { if (mit === nr) $('.vent', ind).textContent = fejlT(e); return; } if (mit !== nr) return;
  const a = relV ? Object.entries(relD).filter(([k, q]) => q.a && L[k] && L[k].selv).map(([k, q]) => [k, relTal(q, relV), q.y]).sort((p, q) => q[1] - p[1]).filter(q => q[1] >= 1).slice(0, 25) : [], dk = relD.DNK, V = { K: 31.1, m: 24.9, h: 15.2, b: 6.6, f: 5.6, n: 15.6 };
  vis('religion', AtlasSprog.skabelon`<h2>${relV ? esc(RVALG[relV][0]) : AtlasSprog.tekst('Religionernes udbredelse')}</h2><div class="felter"><select id="relvalg" aria-label="Hvad skal kortet vise?"><option value="">Største religion i hvert land</option>${Object.entries(RVALG).map(([g, q]) => AtlasSprog.skabelon`<option value="${g}"${g === relV ? ' selected' : ''}>${esc(q[0])}</option>`).join('')}</select></div>
      <p class="tekst">${relV ? esc(RTEKST[relV]) : AtlasSprog.tekst('Farven viser den religion, flest hører til. Kortet viser kun flertallet, og i næsten alle lande bor der folk med forskellig tro. Klik på et land for at se fordelingen.')}</p>
      ${relV ? AtlasSprog.skabelon`<dl>${V[relV] ? AtlasSprog.skabelon`<dt>Hele verden</dt><dd>${pct(V[relV])} <small>(2020)</small></dd>` : ''}</dl><h3>Størst andel</h3><div class="liste">${a.map(([k, x, y]) => AtlasSprog.skabelon`<button class="rk" data-rland="${k}"><span>${esc(L[k].n)}</span><span>${pct(x)}${y ? AtlasSprog.skabelon` <em class="aar">${y}</em>` : ''}</span></button>`).join('')}</div>`
      : AtlasSprog.skabelon`<h3>Hele verden</h3>${relSoejler(Object.entries(V).map(([g, x]) => [RVALG[g][0], g === 'K' ? '#5b8fd0' : RGR[g][1], x, g]))}<p class="under">Tal fra 2020. Jøder og andre religioner er hver under 1 %. Det er svært at tælle tro, og andre opgørelser når frem til flere uden religion, især i Kina.</p>`}
      <h3>Sådan skal kortet læses</h3><p>Nogle lande spørger i en folketælling, andre tæller medlemmer, og nogle steder er det skøn. At være medlem er ikke det samme som at tro. Sammenlign derfor store forskelle og ikke små.</p>
      <div class="knapper"><button class="knap" data-kul="">Alle emner</button></div>` + RKILDE());
  $('#relvalg').onchange = e => religion(e.target.value); history.replaceState(null, '', '#religion' + (relV ? '=' + relV : '')); document.title = relTitel() + ' – Atlas';
}
const relTitel = () => relV ? RVALG[relV][0] : AtlasSprog.tekst('Religionernes udbredelse');
const relSoejler = a => { const mx = Math.max(...a.map(q => q[2])); return `<div class="liste rang">${a.map(([n, f, x, g]) => `<${g ? `button data-rvalg="${g}"` : 'div'} class="rk"><small><i class="farve" style="background:${f}"></i></small><span>${esc(n)}</span><span>${pct(x)}</span><i class="bar" style="width:${Math.max(.5, x / mx * 100)}%;background:${f}"></i></${g ? 'button' : 'div'}>`).join('')}</div>`; };
const relOrd = q => q.a ? Object.entries(q.a).sort((a, b) => (a[0] === 'u') - (b[0] === 'u') || (a[0] === 'x') - (b[0] === 'x') || b[1] - a[1]) : [];
async function relLand(k) {                // fordelingen i ét land
  try { await relHent(); } catch { return; } const q = relD[k], l = L[k]; valgt = null; Kort.vaelg(k); Kort.maerk(null);
  vis('religion', AtlasSprog.skabelon`<img class="flag" src="flag/${l.i2}.svg" alt=""><h2>${esc(l.n)}</h2><p class="under">Religion${q && q.y ? ', ' + q.y : ''}</p>${!q || q.t === '-' ? AtlasSprog.html('<p>Kilden har ingen tal for landet.</p>') : q.a ? relSoejler(relOrd(q).map(([g, x]) => [RGR[g][0], RGR[g][1], x])) : AtlasSprog.skabelon`<p>Kilden har ikke brugbare tal, men nævner som størst: ${esc([...q.t].map(g => RGR[g][0].toLowerCase()).join(', '))}.</p>`}${REL_BEM[k] ? AtlasSprog.skabelon`<p class="under">${esc(REL_BEM[k])}</p>` : ''}${q && q.r ? AtlasSprog.skabelon`<p class="under">Kilden deler ikke de kristne op. Farven på kortet viser den retning, der er mest udbredt: ${esc(RGR[q.r][0].toLowerCase())}.</p>` : ''}
      <div class="knapper"><button class="knap h" id="relalle">Hele kortet</button><button class="knap" data-land="${k}">Om ${esc(l.n)}</button></div>` + RKILDE());
  $('#relalle').onclick = () => religion(relV, false); history.replaceState(null, '', '#tro=' + k); document.title = l.n + ': ' + AtlasSprog.tekst('Religion') + ' – Atlas';
}
// Til landeopslaget
const relTilLand = (k, mit) => relHent().then(() => { const q = relD[k], e = $('dl', ind); if (mit !== nr || !e || !q || q.t === '-') return; const t = q.a ? relOrd(q).filter(([g, x]) => g !== 'u' && x >= 3).slice(0, 4).map(([g, x]) => `${esc(RGR[g][0].toLowerCase())} ${pct(x)}`).join(', ') : esc([...q.t].map(g => RGR[g][0].toLowerCase()).join(', ')); e.insertAdjacentHTML('beforeend', AtlasSprog.skabelon`<dt>Religion</dt><dd><button class="link" data-rland="${k}">${t}</button>${q.y ? AtlasSprog.skabelon` <small>(${q.y})</small>` : ''}</dd>`); }).catch(() => {});
const kultKort = t => Kort.v.stil === 'tema' && $('#tema').value === t;
ind.addEventListener('click', e => {
  const b = e.target.closest('[data-rland],[data-rvalg],[data-spg],[data-spr]'); if (!b) return; const d = b.dataset;
  if (d.rland) { if (!kultKort(RELI)) { relV = ''; if (wk) vejrSkift(false); if (rejse) rejsSlut(); $('#tema').value = RELI; stil('tema', RELI); } relLand(d.rland); } else if (d.rvalg) religion(d.rvalg); else if (d.spg) sprogfam(+d.spg); else sprogVis(+d.spr, null, true);
});

// ================================================= sprog
// Grupperne i samme rækkefølge som i kort/sprog.png: [nøgle, navn, familie, farve, tekst]
const SPG = [null,
  ['germansk', 'Germanske sprog', 'i', '#d9534a', 'Dansk, svensk, norsk, tysk, hollandsk og engelsk. Engelsk kom med udvandrere og kolonier til Nordamerika og Australien.'],
  ['romansk', 'Romanske sprog', 'i', '#e8923f', 'De stammer fra latin, som blev talt i Romerriget. Spansk og portugisisk kom til Latinamerika fra omkring år 1500.'],
  ['slavisk', 'Slaviske sprog', 'i', '#d38aa4', 'Tales i Østeuropa, på Balkan og gennem hele Rusland. Nogle skrives med kyrilliske bogstaver, for eksempel russisk, andre med latinske, for eksempel polsk.'],
  ['baltisk', 'Baltiske sprog', 'i', '#8e3b52', 'Kun litauisk og lettisk er tilbage. Estisk hører ikke til her, men er i familie med finsk.'],
  ['keltisk', 'Keltiske sprog', 'i', '#3f9d5a', 'Walisisk, irsk, skotsk gælisk og bretonsk. For 2.000 år siden blev keltiske sprog talt i store dele af Vesteuropa.'],
  ['graesk', 'Græsk, albansk og armensk', 'i', '#a06cc0', 'Tre sprog, som hver for sig er deres egen gren af den indoeuropæiske familie.'],
  ['iransk', 'Iranske sprog', 'i', '#a8442a', 'Persisk, kurdisk, pashto, balochi og flere. Persisk er fjernt beslægtet med dansk, selv om det skrives med arabiske bogstaver.'],
  ['indoarisk', 'Indoariske sprog', 'i', '#f2b56b', 'Hindi, bengali, punjabi og mange flere i Nordindien og nabolandene. Singalesisk på Sri Lanka hører også med.'],
  ['uralsk', 'Uralske sprog', '', '#5a8fc7', 'Finsk, estisk, samisk, ungarsk og en række små sprog i det nordlige Rusland. De er ikke i familie med de fleste andre sprog i Europa.'],
  ['tyrkisk', 'Tyrkiske sprog', '', '#4fa3a5', 'De strækker sig fra Tyrkiet over Centralasien til jakutisk i Sibirien. Mange af dem ligner hinanden meget.'],
  ['mongolsk', 'Mongolske sprog', '', '#b5894f', 'Mongolsk, burjatisk og kalmykisk. Kalmykisk tales ved Det Kaspiske Hav, langt fra Mongoliet.'],
  ['tungusisk', 'Tungusiske sprog', '', '#9fc6a6', 'Evenki og even dækker enorme områder i Sibirien, men tales af få. Manchuisk var engang kejserens sprog i Kina og er næsten uddødt.'],
  ['kaukasisk', 'Sprog i Kaukasus', '-', '#54457f', 'Tre familier, som ikke er bevist at være beslægtede. Georgisk er det største. Nord for bjergene har næsten hver dal sit eget sprog.'],
  ['baskisk', 'Baskisk', '-', '#1f2f5b', 'Baskisk er ikke i familie med noget andet kendt sprog. Det var i området, før latin kom.'],
  ['semitisk', 'Semitiske sprog', 'a', '#9bc08a', 'Arabisk, hebraisk, amharisk og tigrinya. Arabisk bredte sig med islam fra 600-tallet og har dialekter, der kan være svære at forstå for hinanden.'],
  ['berberisk', 'Berberiske sprog', 'a', '#5f8f55', 'Tales i Nordafrika og Sahara af befolkninger, der var der før araberne. Tuaregerne taler også berbersprog.'],
  ['kushitisk', 'Kushitiske og omotiske sprog', 'a', '#2f7a6a', 'Somali, oromo, afar og mange mindre sprog på Afrikas Horn. Nogle forskere regner de omotiske sprog for en familie for sig.'],
  ['tchadisk', 'Tchadiske sprog', 'a', '#c0d67a', 'Hausa er det største og bruges som fællessprog i store dele af Vestafrika.'],
  ['nilosaharisk', 'Nilotiske og sahariske sprog m.fl.', '-', '#6c7fb8', 'Blandt andet dinka, masai og kanuri. De blev tidligere samlet i én familie, nilosaharisk, men slægtskabet er ikke bevist.'],
  ['nigercongo', 'Niger-Congo-sprog i Vestafrika', 'n', '#e6a0b4', 'Yoruba, igbo, fulani, wolof, akan og flere hundrede andre. Det er en af verdens største sprogfamilier.'],
  ['bantu', 'Bantusprog', 'n', '#c77f9e', 'En gren af Niger-Congo. Bantufolk bredte sig fra egnen ved Cameroun over det meste af det sydlige Afrika gennem flere tusind år. Swahili og zulu hører til her.'],
  ['khoisan', 'Kliksprog', '-', '#8b5a3c', 'Små sprog i det sydlige Afrika, kendt for deres kliklyde. De hører til flere familier og var der, før bantufolkene kom.'],
  ['dravidisk', 'Dravidiske sprog', '', '#7b4f9d', 'Tamil, telugu, kannada og malayalam i Sydindien. De er ikke i familie med hindi.'],
  ['kinesisk', 'Kinesiske sprog', 's', '#f0d36e', 'Mandarin er verdens største modersmål. Kantonesisk og wu er så forskellige fra det, at man ikke kan forstå hinanden, men skriften er fælles.'],
  ['tibetoburmansk', 'Tibeto-burmanske sprog', 's', '#8d9b3f', 'Tibetansk, burmesisk og flere hundrede små sprog i Himalaya og bjergene øst for.'],
  ['taikadai', 'Tai-kadai-sprog', '', '#5cbfd6', 'Thai, laotisk, shan og zhuang. De menes at være kommet sydpå fra det sydlige Kina.'],
  ['austroasiatisk', 'Austroasiatiske sprog', '', '#3d6fa3', 'Vietnamesisk og khmer er de største. Små sprog i Østindien og Malaysia er i familie med dem.'],
  ['hmongmien', 'Hmong-mien-sprog', '', '#b23a6b', 'Tales i små, spredte områder i bjergene i Sydkina, Laos og Vietnam.'],
  ['japansk', 'Japansk', '-', '#e07a9a', 'Japansk er kun i familie med sprogene på Ryukyuøerne i syd. Skriften er delvis lånt fra Kina, men sprogene er ikke beslægtede.'],
  ['koreansk', 'Koreansk', '-', '#9b5fc0', 'Koreansk er ikke sikkert i familie med andre sprog. Det har sit eget alfabet, hangul, fra 1400-tallet.'],
  ['austronesisk', 'Austronesiske sprog', '', '#3fa796', 'De bredte sig med sejlere fra Taiwan til hele øverdenen, fra Madagaskar ved Afrika til Hawaii og Påskeøen.'],
  ['papua', 'Papuasprog', '-', '#b59d3c', 'Flere hundrede sprog i mange familier på og omkring Ny Guinea. Intet andet sted på jorden er der så mange sprog på så lidt plads.'],
  ['australsk', 'Australske sprog', '-', '#a05a2c', 'Før europæerne kom, blev der talt over 250 sprog i Australien. I dag læres kun få af dem af børn, og de er for små til at ses på kortet.'],
  ['inuit', 'Inuitiske, yupik og aleutiske sprog', '', '#9cc9e6', 'Grønlandsk, inuktitut i Canada og yupik i Alaska. Man har talt dem langs hele den arktiske kyst.'],
  ['indianske', 'Amerikas oprindelige sprog', '-', '#7d4aa0', 'Mange familier uden kendt slægtskab. Quechua, guarani, aymara og mayasprogene tales stadig af millioner. De fleste andre er små og truede.'],
  ['sibirsk', 'Små familier og enlige sprog i Asien', '-', '#7b8794', 'Blandt andet tjuktjisk, ket, nivkh og burushaski. De var der, før de store sprog bredte sig.']
].map(q => q && { k: q[0], n: AtlasSprog.tekst(q[1]), fam: q[2], f: q[3], t: AtlasSprog.tekst(q[4]) });
const SPFAM = { i: AtlasSprog.tekst('Indoeuropæisk'), a: AtlasSprog.tekst('Afroasiatisk'), n: 'Niger-Congo', s: AtlasSprog.tekst('Sino-tibetansk') };
const SPTRUET = ['', AtlasSprog.tekst('Ikke truet'), AtlasSprog.tekst('Truet'), AtlasSprog.tekst('De unge skifter til et andet sprog'), AtlasSprog.tekst('Tales kun af ældre'), AtlasSprog.tekst('Næsten uddødt'), AtlasSprog.tekst('Uddødt')];
let sprD = null, sprLager = null, sprG = 0;        // sprG: den gruppe, der er fremhævet
const sprHent = () => sprLager ??= Promise.all([fetch('kort/sprog.json?v=' + window.VERSION).then(r => { if (!r.ok) throw 0; return r.json(); }), new Promise((ok, fejl) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fejl; i.src = 'kort/sprog.png?v=' + window.VERSION; })]).then(([d, im]) => sprD = { im, a: d.a, s: [null, ...d.s.map(([en, da, g, fam, kode, tr, x, y, l, km], i) => ({ i: i + 1, en, n: DANSK && da ? da : en, g, fam, kode, tr, x, y, l: l.match(/.{3}/g) || [], km }))] }).catch(() => { sprLager = null; throw Error(AtlasSprog.tekst('Kortet mangler. Pak zip-filen ud igen.')); });
const storB = s => s.charAt(0).toUpperCase() + s.slice(1), sprVed = g => { const [r, hi1, lo] = Kort.pixel(sprD.im, g), i = hi1 * 256 + lo; return r && sprD.s[i] ? sprD.s[i] : null; };
async function sprKort() {
  const f = $('#forklaring'); f.hidden = false; if (!sprD) { f.innerHTML = AtlasSprog.html('<div>Henter kortet …</div>'); Kort.tema(() => '#dcdcd6'); try { await sprHent(); } catch (e) { f.innerHTML = `<div>${esc(e.message)}</div>`; return; } if (!kultKort(SPRO)) return; }
  if (!zSkygge) { zSkygge = true; const q = new Image(); q.onload = () => Kort.skygge(q); q.src = 'kort/skygge.jpg?v=' + window.VERSION; }
  const pal = new Array(256).fill(255); for (let i = 0; i < 64; i++) { const h = SPG[i] ? SPG[i].f : '#dedcd4'; for (let c = 0; c < 3; c++) { let q = parseInt(h.slice(1 + c * 2, 3 + c * 2), 16); if (sprG && i && i !== sprG) q = q * .15 + 232 * .85; pal[i * 4 + c] = q; } }
  Kort.tema(null); Kort.zone({ id: 'sprog', im: sprD.im, pal, n: 64, tema: true }); const aaben = $('details', f) ? $('details', f).open && !!$('[data-sprg]', f) : false;      // listen er lang og står også i panelet
  f.innerHTML = AtlasSprog.skabelon`<details${aaben ? ' open' : ''}><summary><b>Sprogfamilier</b></summary>${SPG.map((q, i) => q && sprD.a[i] >= .005 ? AtlasSprog.skabelon`<button data-sprg="${i}" aria-pressed="${sprG === i}"><i style="background:${q.f}"></i>${esc(q.n)}</button>` : '').join('')}<div><i style="background:#dedcd4"></i>Næsten ubeboet</div></details>`;
  $$('[data-sprg]', f).forEach(b => b.onclick = () => sprogfam(sprG === +b.dataset.sprg ? 0 : +b.dataset.sprg));
}
const SPKILDE = () => AtlasSprog.html('<p class="kilde">Kilder: <a href="https://github.com/Glottography/asher2007world" target="_blank" rel="noopener">Glottography</a> efter Asher og Moseley, Atlas of the World’s Languages (2007), og <a href="https://glottolog.org" target="_blank" rel="noopener">Glottolog 5.4</a>, begge CC BY 4.0, bearbejdet til atlasset.</p>');
const sprRk = q => `<button class="rk" data-spr="${q.i}"><span>${esc(storB(q.n))}</span><small>${esc(q.l.slice(0, 2).map(k => L[k].n).join(', ') + (q.l.length > 2 ? ' …' : ''))}</small></button>`;
async function sprogfam(g = sprG, saet = true) {
  if (!D) return; if (visning === 'storbyer') luk(); sprG = SPG[g] ? g : 0; valgt = null; Kort.vaelg(null); Kort.maerk(null); Kort.fremhaev(null); if (rejse) rejsSlut(); if (wk) vejrSkift(false); if (saet) { $('#tema').value = SPRO; stil('tema', SPRO); }
  const mit = vis('sprog', AtlasSprog.html('<h2>Sprog</h2><p class="vent">Henter kortet …</p>')); try { await sprHent(); } catch (e) { if (mit === nr) $('.vent', ind).textContent = fejlT(e); return; } if (mit !== nr) return;
  const G = SPG[sprG], s = sprD.s.slice(1), l = sprG ? s.filter(q => q.g === sprG).sort((a, b) => b.km - a.km) : [];
  vis('sprog', G ? AtlasSprog.skabelon`<h2>${esc(G.n)}</h2><p class="under"><i class="farve" style="background:${G.f}"></i>${SPFAM[G.fam] ? AtlasSprog.skabelon`Sprogfamilie: ${esc(SPFAM[G.fam])}` : G.fam === '-' ? AtlasSprog.tekst('Ikke én samlet familie') : AtlasSprog.tekst('En sprogfamilie for sig')}</p><p class="tekst">${esc(G.t)}</p><dl><dt>Sprog på kortet</dt><dd>${tal(l.length)}</dd><dt>Andel af landjorden</dt><dd>${aProcent(sprD.a[sprG])}</dd></dl><div class="knapper"><button class="knap h" id="spalle">Alle sprogfamilier</button></div><h3>Størst udbredelse</h3><div class="liste" id="spliste">${l.slice(0, 15).map(sprRk).join('')}</div>${l.length > 15 ? AtlasSprog.skabelon`<div class="knapper"><button class="knap" id="spflere">Vis alle ${tal(l.length)}</button></div>` : ''}<p class="under">Listen er ordnet efter areal. Et sprog med mange talere kan godt dække et lille område.</p>` + SPKILDE()
    : AtlasSprog.skabelon`<h2>Sprog og sprogfamilier</h2><p class="tekst">Sprog, der stammer fra det samme gamle sprog, er i familie. Dansk, russisk, persisk og hindi er fjerne slægtninge, mens finsk og ungarsk hører til en helt anden familie. Klik på kortet for at se, hvilket sprog der tales.</p><div class="felter"><input id="spsoeg" type="search" placeholder="Find et sprog, fx swahili" aria-label="Find et sprog" autocomplete="off"></div><div class="liste" id="spfund"></div><h3>Familier og grupper</h3><div class="liste">${SPG.map((q, i) => q && [i, q]).filter(Boolean).sort((a, b) => sprD.a[b[0]] - sprD.a[a[0]]).map(([i, q]) => AtlasSprog.skabelon`<button class="rk" data-spg="${i}"><span><i class="farve" style="background:${q.f}"></i>${esc(q.n)}</span><small>${tal(s.filter(r => r.g === i).length)} sprog</small></button>`).join('')}</div>
      <h3>Sådan skal kortet læses</h3><p>Hvert sted har kun ét sprog på kortet, også hvor folk taler flere. Hvor et lille sprog ligger inde i et stort, er det lille vist. Farven siger ikke, hvor mange der taler sproget: Sibirien er stort, men næsten tomt.</p><p>Kortet har ${tal(s.length)} sprog. Nogle små mangler, og i storbyer tales der mange flere, end kortet kan vise. Kilden er fra 2007 og viser sprogområder, som forskere har tegnet dem. Det siger ikke noget om, hvem landet tilhører.</p><div class="knapper"><button class="knap" data-kul="">Alle emner</button></div>` + SPKILDE());
  if ($('#spalle')) $('#spalle').onclick = () => { sprogfam(0); Kort.til(12, 20, 1); }; if ($('#spflere')) $('#spflere').onclick = () => { $('#spliste').innerHTML = l.map(sprRk).join(''); $('#spflere').remove(); };
  if ($('#spsoeg')) $('#spsoeg').oninput = e => { const t = rens(e.target.value.trim()); $('#spfund').innerHTML = t.length < 2 ? '' : s.map(q => [q, [rens(q.n), rens(q.en)].map(x => x === t ? 0 : x.startsWith(t) ? 1 : x.includes(t) ? 2 : 9).sort()[0]]).filter(q => q[1] < 9).sort((a, b) => a[1] - b[1] || b[0].km - a[0].km).slice(0, 12).map(q => sprRk(q[0])).join('') || AtlasSprog.html('<p class="under">Sproget er ikke på kortet.</p>'); };
  history.replaceState(null, '', '#sprogfamilie' + (G ? '=' + G.k : '')); document.title = sprTitel() + ' – Atlas';
}
const sprTitel = () => sprG ? SPG[sprG].n : AtlasSprog.tekst('Sprog og sprogfamilier');
async function sprogVis(i, g, flyv) {      // ét sprog, og måske det punkt, der blev klikket på
  try { await sprHent(); } catch { return; } const q = sprD.s[i], G = q && SPG[q.g]; if (!q) return sprogfam(); if (!kultKort(SPRO)) { $('#tema').value = SPRO; stil('tema', SPRO); } valgt = null; Kort.vaelg(null); Kort.maerk(g || (flyv ? [q.x, q.y] : null));
  vis('sprog', AtlasSprog.skabelon`<h2>${esc(storB(q.n))}</h2><p class="under"><i class="farve" style="background:${G.f}"></i>${esc(G.n)}</p><dl>${q.fam ? AtlasSprog.skabelon`<dt>Sprogfamilie</dt><dd>${esc({ 'Indo-European': SPFAM.i, 'Afro-Asiatic': SPFAM.a, 'Sino-Tibetan': SPFAM.s, 'Atlantic-Congo': SPFAM.n }[q.fam] || (G.fam === '' ? G.n : q.fam))}</dd>` : q.kode ? AtlasSprog.html('<dt>Sprogfamilie</dt><dd>Ingen kendte slægtninge</dd>') : ''}${q.l.length ? AtlasSprog.skabelon`<dt>Tales i</dt><dd>${q.l.map(landLink).join(', ')}</dd>` : ''}${q.tr ? AtlasSprog.skabelon`<dt>Status</dt><dd>${esc(SPTRUET[q.tr])}</dd>` : ''}${g ? AtlasSprog.skabelon`<dt>Position</dt><dd>${posT(...g)}</dd>` : ''}</dl><p class="under">Kortet viser, hvor sproget er modersmål. Mange sprog, for eksempel swahili og engelsk, bruges også langt uden for deres område.</p><div class="knapper"><button class="knap h" data-spg="${q.g}">Om ${esc(DANSK ? G.n.toLowerCase() : G.n)}</button>${g ? AtlasSprog.html('<button class="knap" id="spher">Hvad er der her?</button>') : ''}<button class="knap" id="spalle">Alle sprogfamilier</button></div>${q.kode ? AtlasSprog.skabelon`<p><a href="https://glottolog.org/resource/languoid/id/${esc(q.kode)}" target="_blank" rel="noopener">Mere hos Glottolog</a></p>` : ''}` + SPKILDE());
  if ($('#spher')) $('#spher').onclick = () => her(g); $('#spalle').onclick = () => { sprogfam(0); Kort.til(12, 20, 1); }; if (flyv) Kort.til(q.x, q.y, q.km > 4e5 ? 3 : q.km > 5e4 ? 5 : q.km > 5e3 ? 9 : 16);
  history.replaceState(null, '', q.kode ? '#sprog=' + q.kode : '#sprogfamilie=' + G.k); document.title = storB(q.n) + ' – Atlas';
}
function sprKlik(g) { if (!sprD) return; const q = sprVed(g); if (q) sprogVis(q.i, g.map(x => Math.round(x * 1000) / 1000)); else vis('sprog', AtlasSprog.html('<h2>Næsten ubeboet</h2><p>Kilden viser intet sprog her. Det er især ørken, is og fjeld, hvor næsten ingen bor.</p><div class="knapper"><button class="knap" data-kul="sprog">Alle sprogfamilier</button></div>') + SPKILDE()); }
