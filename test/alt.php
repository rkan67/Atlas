<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Kører alle kontroller, der ikke bruger nettet. Kør: php test/alt.php
chdir(dirname(__DIR__));
$fejl = [];
$koer = function (string $navn, string $k) use (&$fejl) { exec($k . ' 2>&1', $ud, $kode); echo $kode ? "FEJL  $navn\n      " . implode("\n      ", $ud) . "\n" : "OK    $navn\n"; if ($kode) $fejl[] = $navn; };
$php = escapeshellarg(PHP_BINARY);
foreach (array_merge(glob('*.php'), glob('app/*.php'), glob('test/*.php')) as $f) { exec("$php -l " . escapeshellarg($f) . ' 2>&1', $u, $kode); if ($kode) { $fejl[] = $f; echo "FEJL  $f\n"; } }
echo "OK    PHP-syntaks er set efter\n";
$koer('Kvalitetstest', "$php test/kvalitet-test.php");
$koer('Adgangstest', "$php test/ejer-test.php");
$koer('Indberetningstest', "$php test/indberet-test.php");
$koer('Sikkerhedstest', "$php test/sikker-test.php");
$koer('Søgetest', "$php test/seo-test.php");
$koer('Opslagstest', "$php test/opslag-test.php");
exec('node --version 2>&1', $u, $node);
if ($node) echo "–     Node.js er ikke installeret, så JavaScript-testene er sprunget over. Hent det på nodejs.org.\n";
else {
    foreach (array_merge(glob('assets/*.js'), glob('assets/app/*.js')) as $f) $koer($f, 'node --check ' . escapeshellarg($f));
    foreach (glob('test/*-test.cjs') as $f) $koer(basename($f, '.cjs'), 'node ' . escapeshellarg($f));
}
echo $fejl ? "\n" . count($fejl) . " fejl. Ret dem, før versionen lægges ud.\n" : "\nAlt er i orden.\n";
exit($fejl ? 1 : 0);
