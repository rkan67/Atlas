<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Offlinebrug. Laver det script, browseren bruger, når der ikke er forbindelse til serveren.
// Listen over filer og deres ændringstid står i scriptet, så browseren selv opdager, når noget er rettet.
require __DIR__ . '/app/sikker.php';
require __DIR__ . '/app/sprog.php';
Sikker::hoveder('fil');
$rest = ['kort/lande_fin.json', 'kort/land_fin.json', 'kort/land_hoej.json', 'kort/byer_1000.json', 'LICENSE', 'LAES-MIG.txt'];
$kerne = $alt = [];
foreach (['assets/*', 'assets/app/*', 'kort/*', 'kort/historie/*', 'flag/*', 'LICENSE', 'LAES-MIG.txt'] as $m) {
    foreach (glob(__DIR__ . '/' . $m) ?: [] as $f) {
        if (!is_file($f)) continue;
        $n = str_replace('\\', '/', substr($f, strlen(__DIR__) + 1));
        if (in_array($n, ['assets/deling.jpg', 'assets/leksikon.css'], true)) continue;      // bruges ikke offline
        $q = [$n, filesize($f), filemtime($f)];
        if (in_array($n, $rest, true) || strpos($n, 'kort/historie/') === 0 || strpos($n, 'flag/') === 0) $alt[] = $q; else $kerne[] = $q;
    }
}
header('Cache-Control: no-cache');
if (isset($_GET['liste'])) {
    header('Content-Type: application/json; charset=utf-8');
    exit(json_encode(['filer' => array_merge($kerne, $alt)]));
}
header('Content-Type: text/javascript; charset=utf-8');
$tid = max(array_merge([filemtime(__DIR__ . '/index.php')], array_map('filemtime', array_merge(glob(__DIR__ . '/app/*.php') ?: [], glob(__DIR__ . '/sprog/*.json') ?: []))));
echo 'const KERNE = ', json_encode($kerne), ",\n  ALT = ", json_encode(array_column($alt, 0)), ",\n  SPROG = ", json_encode(array_keys(atlas_sprog()['liste'])), ",\n  SIDE = ", $tid, ";\n";
?>
const ROD = new URL('./', self.location).pathname, FILER = 'atlas-filer ' + ROD, SVAR = 'atlas-svar ' + ROD, KENDT = new Set([...KERNE.map(q => q[0]), ...ALT]);
const noegle = f => new URL(ROD + f, self.location).href, side = s => noegle('?lang=' + s), GEMT = 'X-Atlas-Gemt';

self.addEventListener('install', e => e.waitUntil((async () => {
  // Alt hentes, før noget gemmes, så en afbrudt hentning ikke blander to versioner
  const u = [...KERNE.map(q => noegle(q[0])), ...SPROG.map(side)];
  const a = await Promise.all(u.map(async n => { const r = await fetch(n, { cache: 'no-cache', credentials: 'omit' }); if (!r.ok) throw Error(n); return [n, r]; }));
  const c = await caches.open(FILER); await Promise.all(a.map(([n, r]) => c.put(n, r))); await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(FILER), ok = new Set([...KENDT].map(noegle).concat(SPROG.map(side), noegle('_sprog'), noegle('_liste')));
  for (const k of await c.keys()) if (!ok.has(k.url)) await c.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (SPROG.includes(e.data && e.data.sprog)) e.waitUntil(caches.open(FILER).then(c => c.put(noegle('_sprog'), new Response(e.data.sprog)))); });

// Nettet først, det gemte bagefter. Så ses rettelser med det samme, og en langsom server holder ikke kortet tilbage.
async function nettet(e, hent, gem, gemt, ms) {
  const g = await gemt(), p = hent().then(r => { if (r.ok) e.waitUntil(gem(r.clone()).catch(() => {})); return r; });
  if (!g) return p; p.catch(() => {});
  const r = await Promise.race([p.catch(() => null), new Promise(q => setTimeout(q, ms, null))]);
  return r && r.ok ? r : g;
}
async function fil(e, n) { const c = await caches.open(FILER), k = noegle(n); return nettet(e, () => fetch(e.request), r => c.put(k, r), () => c.match(k), 4000); }
async function forside(e, u) {
  const c = await caches.open(FILER);
  return nettet(e, () => fetch(e.request), async () => {}, async () => { const m = await c.match(noegle('_sprog')), v = u.searchParams.get('lang'); return c.match(side(SPROG.includes(v) ? v : m ? await m.text() : 'da')); }, 5000);
}
async function svar(e) {
  const c = await caches.open(SVAR), k = e.request.url;
  return nettet(e, () => fetch(e.request), async r => {
    const b = await r.blob(); await c.put(k, new Response(b, { headers: { 'Content-Type': 'application/json; charset=utf-8', [GEMT]: String(Math.round(Date.now() / 1000)) } }));
    const a = await c.keys(); for (const q of a.slice(0, Math.max(0, a.length - 400))) await c.delete(q);   // de ældste opslag ryger ud først
  }, () => c.match(k), 12000);
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(ROD)) return;
  const n = u.pathname.slice(ROD.length);
  if (n === 'api.php') { if (!['start', 'opdater'].includes(u.searchParams.get('a'))) e.respondWith(svar(e)); }   // start gemmes af siden selv
  else if (KENDT.has(n)) e.respondWith(fil(e, n));
  else if (r.mode === 'navigate' && (n === '' || n === 'index.php')) e.respondWith(forside(e, u));
});
