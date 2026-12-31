<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Liste over alle sider til søgemaskinerne. Giv dem adressen på denne fil. Se SOEGEMASKINER.md.
require __DIR__ . '/app/leksikon.php';
Sikker::hoveder('fil');
if (!Atlas::cfg('soegemaskiner')) { http_response_code(404); exit; }
try {
    $x = Leksikon::paa('da');
    $rk = array_map(static fn($q) => $x->stier($q[0], $q[1]), $x->sider());
} catch (Throwable $e) {
    Sikker::fejltekst($e, false);
    http_response_code(503);
    header('Retry-After: 3600');
    exit;
}
array_unshift($rk, Seo::forside($x->sprog));
$b = Seo::base();
header('Content-Type: application/xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">', "\n";
foreach ($rk as $stier) {
    $alt = '';
    foreach ($stier as $id => $s) $alt .= '<xhtml:link rel="alternate" hreflang="' . atlas_e((string)$id) . '" href="' . atlas_e($b . $s) . '"/>';
    foreach ($stier as $s) echo '<url><loc>', atlas_e($b . $s), '</loc>', $alt, "</url>\n";
}
echo "</urlset>\n";
