<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Leksikonet og det, søgemaskiner læser. Kør: php test/seo-test.php
require __DIR__ . '/../app/leksikon.php';
$fejl = 0;
$er = function (bool $ok, string $n) use (&$fejl) { if (!$ok) { $fejl++; echo "FEJL $n\n"; } };
$c = new ReflectionProperty('Atlas', 'cfg');
if (PHP_VERSION_ID < 80100) $c->setAccessible(true);
Atlas::cfg('database');
$rod = sys_get_temp_dir() . '/atlas-seo-' . bin2hex(random_bytes(4));
$saet = function (string $k, $v) use ($c) { $c->setValue(null, [$k => $v] + $c->getValue()); };
$saet('database', "$rod/atlas.sqlite");
$saet('adresse', '');
$_SERVER = ['HTTP_HOST' => 'atlas.dk:8443', 'HTTPS' => 'on', 'SCRIPT_NAME' => '/kort/leksikon.php'];
$er(Seo::base() === 'https://atlas.dk:8443/kort/', 'adressen: ' . Seo::base());
$_SERVER = ['HTTP_HOST' => 'x"><script>', 'SCRIPT_NAME' => '/leksikon.php'];
$er(Seo::base() === 'http://localhost/', 'forkert navn: ' . Seo::base());
$saet('adresse', 'https://atlas.dk/a');
$er(Seo::base() === 'https://atlas.dk/a/', 'valgt adresse');

foreach (array_keys(atlas_sprog()['liste']) as $s) {
    $x = Leksikon::paa((string)$s);
    $set = [];
    foreach ($x->lande as $k => $l) {
        $a = Leksikon::adresse($x->navn((string)$k));
        $er(preg_match('~^[a-z0-9]+(-[a-z0-9]+)*$~D', $a) === 1 && !preg_match('~[^\x00-\x7f]~', $a), "$s: adressen til $k er $a");
        $er(!isset($set[$a]), "$s: $k og " . ($set[$a] ?? '') . ' har samme adresse');
        $set[$a] = $k;
        $er($x->find('land', $a) === (string)$k, "$s: $a finder ikke $k");
        if (preg_match('~[^\x00-\x7f]~', $x->navn((string)$k))) $er(strlen($a) >= mb_strlen(preg_replace("~['’]~u", '', $x->navn((string)$k))), "$s: et bogstav er faldet ud af $a");
    }
    $set = [];
    foreach (Atlas::TAL as $k => $q) {
        $a = Leksikon::adresse($x->t($q[0]));
        $er($a !== '' && !isset($set[$a]), "$s: ranglisten $k har samme adresse som en anden");
        $set[$a] = 1;
        $er($x->find('tal', $a) === $k, "$s: $a finder ikke $k");
    }
    $o = $x->ordbog();
    $er(count($o['ord']) === substr_count((string)file_get_contents(__DIR__ . '/../assets/ordbog.js'), "\n    [\"") && count($o['ord']) > 100 && count($o['grupper']) === 8, "$s: ordbogen har " . count($o['ord']) . ' ord');
}
$da = Leksikon::paa('da');
$er($da->sti('land', 'FRO') === 'leksikon.php?land=faeroeerne', 'Færøerne');
$er($da->stier('land', 'DEU') === ['da' => 'leksikon.php?land=tyskland', 'en' => 'leksikon.php?land=germany&lang=en'] || count($da->sprog['liste']) !== 2, 'Tyskland på to sprog');
$er($da->find('land', 'denmark') === 'DNK' && $da->find('land', 'dk') === 'DNK' && $da->find('land', '<b>') === null && $da->find('land', '') === null, 'andre stavemåder');
$n = array_map([$da, 'sorter'], ['Østrig', 'Zambia', 'Albanien', 'Åland', 'Ægypten']);
asort($n, SORT_STRING);
$er(implode(array_keys($n)) === '21403', 'æ, ø og å til sidst');
$er($da->tal(1234567.5, 1) === '1.234.567,5' && $da->tal(-0.01, 1) === '0' && $da->tal(100, 1) === '100' && Leksikon::paa('en')->tal(1234.5, 1) === '1,234.5', 'tal');
$r = $da->rangliste('SP.POP.TOTL');
$er(count($r) > 190 && $r[0][3] === 1 && $r[0][1] >= $r[1][1], 'rangliste');
$er($da->vis('NY.GDP.MKTP.CD', 3.5e11) === '350 mia. $', 'BNP: ' . $da->vis('NY.GDP.MKTP.CD', 3.5e11));
$er(!$da->medLand('BVT') && $da->medLand('DNK') && !$da->medTal('SI.POV.GINI'), 'tomme sider holdes ude');
$h = Seo::hoved('A "b" <c>', 'T', $da->stier('land', 'DNK'), $da->sprog, true, [['name' => '</script><script>']]);
$er(substr_count($h, '<script') === 1 && strpos($h, '<c>') === false && strpos($h, 'hreflang="x-default" href="https://atlas.dk/a/leksikon.php?land=denmark&amp;lang=en"') !== false, 'hovedet');
$saet('soegemaskiner', false);
$er(strpos(Seo::hoved('A', 'T', $da->stier(), $da->sprog), 'noindex') !== false, 'slået fra');
foreach (glob("$rod/*") ?: [] as $f) @unlink($f);
@rmdir($rod);
if ($fejl) exit(1);
echo 'Søgetest bestået: ' . (count($da->sider()) + 1) * count($da->sprog['liste']) . " sider med hver sin adresse.\n";
