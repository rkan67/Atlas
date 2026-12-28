// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
// Oversættelser gælder kun visning. Landekoder, kort-id'er og brugerdata ændres ikke.
const AtlasSprog = (() => {
  const cfg = globalThis.ATLAS_SPROG || { id: 'da', locale: 'da-DK', tekster: {} };
  try { new Intl.NumberFormat(cfg.locale); } catch { cfg.locale = cfg.id === 'da' ? 'da-DK' : 'en-GB'; } // en tastefejl i sprog.json må ikke stoppe atlasset
  const dic = cfg.tekster || {};
  const dansk = cfg.id === 'da';
  const escrow = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const own = (k) => Object.prototype.hasOwnProperty.call(dic, k);
  const mark = /\uE000(\d+)\uE001/g;
  
  const keyOf = s => s.replace(mark, (_, i) => '{'+i+'}');
  function oversaet(s, html = false) {
    if (dansk || typeof s !== 'string' || !s.trim()) return s;
    const k = keyOf(s.trim());
    if (!/\p{L}/u.test(k)) return s;
    if (!own(k) || typeof dic[k] !== 'string' || !dic[k]) return s;
    const besk = dic[k], slots = x => [...x.matchAll(/\{(\d+)\}/g)].map(m=>m[1]).sort().join(',');
    if (slots(k) !== slots(besk)) return s; // Misligholdte pladsholdere må ikke ødelægge visningen.
    const resultat = (html ? escrow(besk) : besk).replace(/\{(\d+)\}/g, (_,i)=>'\uE000'+i+'\uE001');
    return s.replace(s.trim(), () => resultat);
  }
  function tekst(s) { return oversaet(s); }
  function renderHtml(s) {
    // Mellem tags og i rent visuelle attributter. Ændrer aldrig id, value, data-*, href, class eller style.
    return s.split(/(<\/?[A-Za-z][^>]*>)/g).map((del,i) => i%2
      ? del.replace(/(\s(?:placeholder|aria-label|alt|title|label)\s*=\s*)(["'])(.*?)\2/gs, (m,a,q,v)=>a+q+oversaet(v,true)+q)
      : oversaet(del,true)).join('');
  }
  function html(s) { return dansk ? s : renderHtml(s); }
  function skabelon(str, ...v) {
    const s = str.map((x,i)=>x+(i<v.length?'\uE000'+i+'\uE001':'')).join('');
    return (dansk ? s : renderHtml(s)).replace(mark,(_,i)=>String(v[+i]));
  }
  function saetning(str, ...v) {
    const s = str.map((x,i)=>x+(i<v.length?'\uE000'+i+'\uE001':'')).join('');
    return tekst(s).replace(mark,(_,i)=>String(v[+i]));
  }
  function land(l) {
    if (!l || dansk) return l?.n || '';
    if (own(l.n) && dic[l.n]) return tekst(l.n);
    if (cfg.id === 'en') return l.en || l.n;
    try { return new Intl.DisplayNames([cfg.locale],{type:'region'}).of(l.i2.toUpperCase()) || l.n; } catch { return l.n; }
  }
  // Samme navn kan være både en by, en ø og et ord i menuen (Wellington, Tema, Verden).
  // Nøglen med slags, fx "b:Wellington", går derfor forud for den almindelige.
  function sted(q) {
    const n = q?.[1] || '', k = q?.[0] + ':' + n;
    return !dansk && own(k) && dic[k] ? dic[k] : tekst(n);
  }
  // Fejltekster fra serveren kan indeholde tal, fx "Kilden svarede med fejl 503".
  function fejl(s) {
    s = String(s ?? ''); if (dansk || !s) return s;
    if (own(s) && dic[s]) return dic[s];
    const t = [], k = s.replace(/\d+/g, x => '{' + (t.push(x) - 1) + '}');
    if (own(k) && dic[k]) return dic[k].replace(/\{(\d+)\}/g, (_, i) => t[i] ?? '');
    const m = /^(Ingen forbindelse|Databasen kan ikke åbnes\. Kontrollér, at PHP må skrive i mappen data\.)(.*)$/s.exec(s);
    return m ? tekst(m[1]) + m[2] : s;
  }
  function kilde(q) { for (const k of ['navn', 'fra']) q[k] = tekst(q[k]); return q; }
  function stat(d) {
    if (d?.def) for (const q of Object.values(d.def)) for (const k of ['n','g','f']) q[k]=tekst(q[k]);
    if (d?.kilder) for (const q of d.kilder) kilde(q);
    return d;
  }
  function skift(id) {
    const u = new URL(location.href); u.searchParams.set('lang', id); location.assign(u.href);
  }
  return { id:cfg.id, locale:cfg.locale, tekst, html, skabelon, saetning, land, sted, fejl, kilde, stat, skift };
})();
