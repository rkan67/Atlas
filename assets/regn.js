// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
/* Rene beregninger uden skærm og netværk, så de kan testes alene (test/regn-test.cjs). */
const Regn = (() => {
  // Samme tal som TAL i app/kerne.php. Bruges, når serveren ikke svarer.
  const DEF = {
    'SP.POP.TOTL': ['Indbyggere', '', 0, 'Befolkning', 'Samlet folketal'],
    'EN.POP.DNST': ['Befolkningstæthed', 'pr. km²', 1, 'Befolkning', 'Indbyggere pr. km² landareal'],
    'NY.GDP.PCAP.CD': ['BNP pr. indbygger', 'US$', 0, 'Økonomi', 'Bruttonationalprodukt pr. indbygger i løbende dollar'],
    'NY.GDP.MKTP.CD': ['BNP i alt', 'US$', 0, 'Økonomi', 'Bruttonationalprodukt i løbende dollar'],
    'AG.SRF.TOTL.K2': ['Areal', 'km²', 0, 'Natur og klima', 'Samlet areal med søer og floder. Oversøiske områder er ikke talt med'],
  };
  // Grundtal fra kortmaterialet: [værdi, årstal, 1], hvor 1 betyder, at tallet ikke er hentet fra nettet.
  function grunddata(lande) {
    const def = {}, tal = {}; for (const k in DEF) { const [n, e, d, g, f] = DEF[k]; def[k] = { n, e, d, g, f }; tal[k] = {}; }
    for (const [k, l] of Object.entries(lande)) {
      if (l.bef) { tal['SP.POP.TOTL'][k] = [l.bef[0], l.bef[1], 1]; if (l.areal > 0) tal['EN.POP.DNST'][k] = [l.bef[0] / l.areal, l.bef[1], 1]; }
      if (l.bnp) { tal['NY.GDP.MKTP.CD'][k] = [l.bnp[0], l.bnp[1], 1]; if (l.bef) tal['NY.GDP.PCAP.CD'][k] = [l.bnp[0] / l.bef[0], l.bnp[1], 1]; }
      if (l.areal > 0) tal['AG.SRF.TOTL.K2'][k] = [l.areal, 0, 1];
    }
    return { def, tal, fakta: {}, kurser: null, zoner: {}, kilder: [], kildekode: '' };
  }

  // Antarktis er i kortmaterialet skåret op langs 180° og ned til polen. På globussen kan snittet vende land og hav om, så det lukkes.
  function polRing(r) {
    if (!r.some(q => q[1] < -89.9)) return r; const u = r.slice(0, -1).filter(q => !(Math.abs(Math.abs(q[0]) - 180) < 1e-6 || q[1] < -89.9));
    if (u.length < 3) return r; u.push(u[0].slice()); return u;
  }

  const km = (a, b) => Geo.geoDistance(a, b) * 6371;
  function kurs(a, b) {                      // kompaskurs i grader fra a mod b, 0 er nord
    const r = Math.PI / 180, d = (b[0] - a[0]) * r, y = Math.sin(d) * Math.cos(b[1] * r), x = Math.cos(a[1] * r) * Math.sin(b[1] * r) - Math.sin(a[1] * r) * Math.cos(b[1] * r) * Math.cos(d);
    return (Math.atan2(y, x) / r + 360) % 360;
  }

  // ---- søgning
  const rens = s => s.toLowerCase().normalize('NFD').replace(/(?<!a)\u030a|[\u0300-\u0309\u030b-\u036f]/g, '').normalize('NFC');
  // Løsere form: kobenhavn finder København, aabenraa finder Åbenrå, st petersborg finder St. Petersborg
  const fold = s => /[åøæ.'’\-]|aa|oe|sankt|saint/.test(s) ? s.replace(/å|aa/g, 'a').replace(/ø|oe/g, 'o').replace(/æ/g, 'ae').replace(/[.'’]/g, '').replace(/-/g, ' ').replace(/\b(sankt|saint)\b/g, 'st') : s;
  // Hvor mange bogstaver skal ændres, byttes, tilføjes eller fjernes? Stopper, når det bliver flere end max.
  let A = new Uint8Array(66), B = new Uint8Array(66), C = new Uint8Array(66);   // genbruges, for der regnes på titusinder af navne
  function afstand(a, b, max) {
    const n = a.length, m = b.length; if (Math.abs(n - m) > max || n > 64 || m > 64) return max + 1;
    for (let j = 0; j <= m; j++) B[j] = j;
    for (let i = 1; i <= n; i++) {
      C[0] = i; let lav = i; const x = a.charCodeAt(i - 1), x0 = i > 1 ? a.charCodeAt(i - 2) : -1;
      for (let j = 1; j <= m; j++) {
        const y = b.charCodeAt(j - 1); let d = B[j - 1] + (x === y ? 0 : 1); if (B[j] + 1 < d) d = B[j] + 1; if (C[j - 1] + 1 < d) d = C[j - 1] + 1;
        if (j > 1 && x === b.charCodeAt(j - 2) && x0 === y && A[j - 2] + 1 < d) d = A[j - 2] + 1;
        C[j] = d; if (d < lav) lav = d;
      }
      if (lav > max) return max + 1; const t = A; A = B; B = C; C = t;
    }
    return B[m];
  }

  // Læser en position og giver [længde, bredde] eller null: 55.68, 12.57 · 55,68 12,57 · 55°41′ N, 12°34′ Ø · N55 41 E12 34
  function koord(t) {
    t = t.trim().replace(/−/g, '-').replace(/[’´`]/g, "'").replace(/''/g, '"'); let m;
    const ud = (b, l) => Math.abs(b) <= 90 && Math.abs(l) <= 180 ? [l, b] : null, n = s => +s.replace(',', '.');
    if ((m = /^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}\.\d+)$/.exec(t)) || (m = /^(-?\d{1,2}(?:[.,]\d+)?)\s*(?:[,;]\s+|;|\s)\s*(-?\d{1,3}(?:[.,]\d+)?)$/.exec(t))) return ud(n(m[1]), n(m[2]));
    const D = '(\\d{1,3}(?:[.,]\\d+)?)(?:[°º\\s]+(\\d{1,2}(?:[.,]\\d+)?))?(?:[\'′\\s]+(\\d{1,2}(?:[.,]\\d+)?))?[°º\'′"″\\s]*', B = '([NSØEVW])';
    let a, b; if ((m = new RegExp(`^${B}\\s*${D}[,;\\s]*${B}\\s*${D}$`, 'i').exec(t))) { a = [m[1], m[2], m[3], m[4]]; b = [m[5], m[6], m[7], m[8]]; }
    else if ((m = new RegExp(`^${D}${B}[,;\\s]*${D}${B}$`, 'i').exec(t))) { a = [m[4], m[1], m[2], m[3]]; b = [m[8], m[5], m[6], m[7]]; } else return null;
    const v = ([r, g, i, s]) => { if (n(i || '0') >= 60 || n(s || '0') >= 60) return NaN; return (n(g) + n(i || '0') / 60 + n(s || '0') / 3600) * (/[SVW]/i.test(r) ? -1 : 1); }, ns = q => /[NS]/i.test(q[0]);
    if (ns(a) === ns(b)) return null; if (!ns(a)) [a, b] = [b, a]; return ud(v(a), v(b));
  }
  return { DEF, grunddata, polRing, km, kurs, rens, fold, afstand, koord };
})();
