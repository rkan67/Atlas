// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
/* Mine steder: lager i browseren (IndexedDB) og aflæsning af position, dato og billede fra fotos. Intet sendes til serveren. */
const Mine = (() => {
  let db = null;
  const aabn = () => db ??= new Promise((ok, fejl) => {
    if (!window.indexedDB) return fejl(Error(AtlasSprog.tekst('Browseren kan ikke gemme egne steder')));
    const r = indexedDB.open('atlas-mine', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('steder', { keyPath: 'id' }); r.result.createObjectStore('fotos', { keyPath: 'id' }); r.result.createObjectStore('lande', { keyPath: 'k' }); };
    r.onsuccess = () => ok(r.result); r.onerror = () => { db = null; fejl(Error(AtlasSprog.tekst('Browseren tillader ikke at gemme her. Er det et privat vindue?'))); };
  });
  const kald = async (lager, skriv, f) => { const d = await aabn(); return new Promise((ok, fejl) => { const t = d.transaction(lager, skriv ? 'readwrite' : 'readonly'), r = f(t.objectStore(lager)); let v; if (r) r.onsuccess = () => v = r.result; t.oncomplete = () => ok(v); t.onabort = t.onerror = () => fejl(t.error && t.error.name === 'QuotaExceededError' ? Error(AtlasSprog.tekst(AtlasSprog.tekst('Der er ikke mere plads i browseren. Slet nogle fotos, eller gem en kopi først.'))) : t.error || Error(AtlasSprog.tekst(AtlasSprog.tekst('Kunne ikke gemme')))); }); };
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

  /* ---- fotos: JPEG (EXIF) og DNG/TIFF (samme opbygning, med indlejret JPEG) */
  function tiff(b, start) {
    const d = new DataView(b, start), m = d.getUint16(0), le = m === 0x4949; if (!le && m !== 0x4D4D || d.getUint16(2, le) !== 42) return null;
    const T = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8, 4], n = d.byteLength;
    const ifd = o => { const u = {}; if (o < 8 || o + 2 > n) return u; const c = d.getUint16(o, le); for (let i = 0; i < c && o + 14 + i * 12 <= n; i++) { const e = o + 2 + i * 12, t = d.getUint16(e + 2, le), a = d.getUint32(e + 4, le), l = (T[t] || 1) * a, p = l > 4 ? d.getUint32(e + 8, le) : e + 8; if (a > 5000 || p + l > n) continue;
      const v = []; if (t === 2) { let s = ''; for (let k = 0; k < a; k++) { const q = d.getUint8(p + k); if (!q) break; s += String.fromCharCode(q); } u[d.getUint16(e, le)] = s; continue; }
      for (let k = 0; k < a; k++) { const q = p + k * T[t]; v.push(t === 3 ? d.getUint16(q, le) : t === 4 || t === 13 ? d.getUint32(q, le) : t === 5 ? d.getUint32(q, le) / (d.getUint32(q + 4, le) || 1) : t === 10 ? d.getInt32(q, le) / (d.getInt32(q + 4, le) || 1) : d.getUint8(q)); } u[d.getUint16(e, le)] = v; } return u; };
    const f = ifd(d.getUint32(4, le)), x = f[0x8769] ? ifd(f[0x8769][0]) : {}, g = f[0x8825] ? ifd(f[0x8825][0]) : {}, ud = { retning: f[274] ? f[274][0] : 1, dato: x[0x9003] || f[306] || '' };
    if (g[2] && g[4] && g[2].length === 3 && g[4].length === 3) { const s = a => a[0] + a[1] / 60 + a[2] / 3600, la = s(g[2]) * (g[1] === 'S' ? -1 : 1), lo = s(g[4]) * (g[3] === 'W' ? -1 : 1); if (Math.abs(la) <= 90 && Math.abs(lo) <= 180 && (la || lo)) { ud.x = lo; ud.y = la; } }
    ud.sub = [f, ...(f[330] || []).map(ifd)]; return ud;
  }
  function exif(b) {
    const d = new DataView(b); if (d.byteLength < 12) return {};
    const m = d.getUint16(0); if (m === 0x4949 || m === 0x4D4D) { const t = tiff(b, 0) || {}; t.raa = true; return t; } if (m !== 0xFFD8) return {};
    for (let o = 2; o + 10 < d.byteLength;) { if (d.getUint8(o) !== 0xFF) break; const k = d.getUint8(o + 1), l = d.getUint16(o + 2); if (k === 0xE1 && d.getUint32(o + 4) === 0x45786966) return tiff(b, o + 10) || {}; if (k === 0xDA) break; o += 2 + l; } return {};
  }
  async function billede(b, e, type) {
    if (!e.raa) return createImageBitmap(new Blob([b], { type: type || 'image/jpeg' }));
    let bedst = null; for (const s of e.sub || []) { const o = s[273] || s[513], l = s[279] || s[514]; if (!o || !l || o.length !== 1 || ![6, 7].includes((s[259] || [])[0]) && !s[513]) continue; try { const im = await createImageBitmap(new Blob([new Uint8Array(b, o[0], l[0])], { type: 'image/jpeg' })); if (!bedst || im.width > bedst.width) bedst = im; } catch { /* selve råbilledet kan browseren ikke vise */ } } return bedst;
  }
  function tegn(im, maks, r) {
    const s = Math.min(1, maks / Math.max(im.width, im.height)), b = Math.round(im.width * s), h = Math.round(im.height * s), v = r === 6 || r === 8, c = document.createElement('canvas'); c.width = v ? h : b; c.height = v ? b : h;
    const g = c.getContext('2d'); g.translate(c.width / 2, c.height / 2); g.rotate(r === 6 ? Math.PI / 2 : r === 8 ? -Math.PI / 2 : r === 3 ? Math.PI : 0); g.imageSmoothingQuality = 'high'; g.drawImage(im, -b / 2, -h / 2, b, h); return c;
  }
  const blob = (c, q) => new Promise((ok, fejl) => c.toBlob(b => b ? ok(b) : fejl(Error(AtlasSprog.tekst('Billedet kunne ikke gemmes'))), 'image/jpeg', q));
  async function laes(fil) {
    const b = await fil.arrayBuffer(); let e = {}; try { e = exif(b); } catch { e = {}; } let im = null; try { im = await billede(b, e, fil.type); } catch { im = null; } if (!im) throw Error(AtlasSprog.tekst('Kan ikke vises'));
    const r = e.raa ? e.retning : 1, u = { id: id(), navn: fil.name, stor: await blob(tegn(im, 1600, r), .84), mini: tegn(im, 240, r).toDataURL('image/jpeg', .8) }; im.close && im.close();
    const m = /^(\d{4}):(\d{2}):(\d{2})/.exec(e.dato || ''); return { foto: u, x: e.x, y: e.y, dato: m && +m[1] > 1900 ? `${m[1]}-${m[2]}-${m[3]}` : '' };
  }
  async function mini(b) { const im = await createImageBitmap(b), u = tegn(im, 240, 1).toDataURL('image/jpeg', .8); im.close && im.close(); return u; }

  /* ---- kopi: én linje pr. post, så store samlinger ikke skal være i hukommelsen på én gang */
  const b64 = b => new Promise((ok, fejl) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = fejl; r.readAsDataURL(b); });
  async function kopi(medFotos) {
    const st = await kald('steder', 0, s => s.getAll()), la = await kald('lande', 0, s => s.getAll()), del = [JSON.stringify({ atlas: 'mine-steder', version: 1, tid: new Date().toISOString() }) + '\n'];
    for (const s of st) del.push(JSON.stringify({ sted: medFotos ? s : { ...s, fotos: [] } }) + '\n'); for (const l of la) del.push(JSON.stringify({ land: l }) + '\n');
    if (medFotos) for (const s of st) for (const i of s.fotos) { const f = await kald('fotos', 0, q => q.get(i)); if (f) del.push(new Blob([JSON.stringify({ foto: { id: f.id, navn: f.navn, d: await b64(f.stor) } }) + '\n'])); }
    return new Blob(del, { type: 'application/x-ndjson' });
  }
  const tx = (v, n) => String(v ?? '').slice(0, n), erId = v => typeof v === 'string' && /^[a-z0-9]{6,40}$/.test(v);
  function rensSted(s) { if (!s || !erId(s.id) || !(Math.abs(s.x) <= 180) || !(Math.abs(s.y) <= 90)) return null; return { id: s.id, n: tx(s.n, 120) || AtlasSprog.tekst('Uden navn'), x: +s.x, y: +s.y, note: tx(s.note, 10000), art: ['b', 'v', 'f', 'h'].includes(s.art) ? s.art : 'b', dato: /^\d{4}-\d{2}-\d{2}$/.test(s.dato) ? s.dato : '', fotos: (Array.isArray(s.fotos) ? s.fotos : []).filter(erId).slice(0, 500), aendret: +s.aendret || 0 }; }
  async function hentKopi(fil, landOk) {
    const l = fil.stream().pipeThrough(new TextDecoderStream()).getReader(); let rest = '', n = 0, steder = 0, fotos = 0;
    const linje = async t => { if (!t.trim()) return; const o = JSON.parse(t); if (n++ === 0) { if (o.atlas !== 'mine-steder') throw Error(AtlasSprog.tekst('Filen er ikke en kopi af Mine steder')); return; }
      if (o.sted) { const s = rensSted(o.sted); if (!s) return; const g = await kald('steder', 0, q => q.get(s.id)); if (!g || s.aendret > g.aendret || !g.fotos.length && s.fotos.length) { if (g && !s.fotos.length) s.fotos = g.fotos; await kald('steder', 1, q => q.put(s)); steder++; } }
      else if (o.land && landOk(o.land.k) && ['b', 'v'].includes(o.land.s)) await kald('lande', 1, q => q.put({ k: o.land.k, s: o.land.s, ...(o.land.m ? { m: 1 } : {}) }));
      else if (o.foto && erId(o.foto.id) && typeof o.foto.d === 'string') { const r = atob(o.foto.d), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); const b = new Blob([u], { type: 'image/jpeg' }); try { const m = await mini(b); await kald('fotos', 1, q => q.put({ id: o.foto.id, navn: tx(o.foto.navn, 200), stor: b, mini: m })); fotos++; } catch (e) { if (/plads/.test(e.message)) throw e; } } };
    try { for (;;) { const { value, done } = await l.read(); if (done) break; rest += value; let i; while ((i = rest.indexOf('\n')) >= 0) { const t = rest.slice(0, i); rest = rest.slice(i + 1); await linje(t); } } await linje(rest); } catch (e) { throw e instanceof SyntaxError ? Error(AtlasSprog.tekst('Filen er ikke en kopi af Mine steder, eller den er beskadiget')) : e; }
    if (!n) throw Error(AtlasSprog.tekst('Filen er tom')); return { steder, fotos };
  }
  return { id, laes, exif, kopi, hentKopi, rensSted,
    steder: () => kald('steder', 0, s => s.getAll()), lande: () => kald('lande', 0, s => s.getAll()), foto: i => kald('fotos', 0, s => s.get(i)),
    gemSted: s => { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); return kald('steder', 1, q => q.put(s)); }, gemFoto: f => kald('fotos', 1, s => s.put(f)), sletFoto: i => kald('fotos', 1, s => s.delete(i)),
    sletSted: async s => { for (const i of s.fotos) await kald('fotos', 1, q => q.delete(i)); await kald('steder', 1, q => q.delete(s.id)); }, gemLand: (k, s) => kald('lande', 1, q => s ? q.put({ k, s, m: 1 }) : q.delete(k)) };
})();
