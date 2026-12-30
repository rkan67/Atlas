<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Kvalitetskontrollens egne tekster, plan og filliste. Bruger ikke nettet. Kør: php test/kvalitet-test.php
require __DIR__ . '/../app/kvalitet.php';
$fejl = 0;
$er = function (bool $ok, string $n) use (&$fejl) { if (!$ok) { $fejl++; echo "FEJL $n\n"; } };
$en = json_decode(file_get_contents(__DIR__ . '/../sprog/en.json'), true);
$tekster = [];
foreach (token_get_all(file_get_contents(__DIR__ . '/../app/kvalitet.php')) as $t) {
    if (!is_array($t) || $t[0] !== T_CONSTANT_ENCAPSED_STRING) continue;
    $s = stripslashes(trim($t[1], "'\""));
    if (preg_match('~^[A-ZÆØÅ{].*\s.*\S~u', $s) && !preg_match('~^(REPLACE|DELETE|PRAGMA)|^Y-m-d|^HTTP_~', $s)) $tekster[$s] = 1;
}
foreach (Kvalitet::plan() as $p) $tekster[$p[2]] = 1;
preg_match_all("~\\\$t\('([^']+)'\)~", file_get_contents(__DIR__ . '/../kvalitet.php'), $m);
foreach ($m[1] as $s) $tekster[$s] = 1;
preg_match_all("~\\\$t\('([^']+)'\)~", file_get_contents(__DIR__ . '/../indberetninger.php'), $m);
foreach ($m[1] as $s) $tekster[$s] = 1;
preg_match_all("~(?:\\\$t\(|return |\\\$fejl = )'([A-ZÆØÅ][^']+)'~", file_get_contents(__DIR__ . '/../app/ejer.php'), $m);
foreach ($m[1] as $s) $tekster[$s] = 1;
preg_match_all("~(?:Exception|ForMange)\('([^']+)'\)~", file_get_contents(__DIR__ . '/../app/indberet.php'), $m);
foreach ($m[1] as $s) $tekster[$s] = 1;
foreach (array_keys($tekster) as $s) $er(isset($en[$s]) && $en[$s] !== '', "mangler på engelsk: $s");
$er(count(array_unique(array_column(Kvalitet::plan(), 0))) === count(Kvalitet::plan()), 'to kontroller har samme id');
foreach (array_diff(array_keys(Atlas::TAL), [Atlas::FAST]) as $k) $er(isset(Atlas::GRAENSER[$k]), "ingen grænser for $k");
$r = Kvalitet::koer('filer');
$er($r['trin'] !== 'fejl', 'fillisten: ' . $r['tekst'] . ' ' . implode(', ', $r['liste']));
foreach (['kort', 'sprog'] as $k) { $r = Kvalitet::koer($k); $er($r['trin'] === 'ok', "$k: " . implode(', ', $r['liste'])); }
if ($fejl) exit(1);
echo 'Kvalitetstest bestået: ' . count(Kvalitet::plan()) . " kontroller, tekster, filliste og kortmateriale.\n";
