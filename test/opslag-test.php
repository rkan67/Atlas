<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Serverens opslag. Bruger ikke nettet. Kør: php test/opslag-test.php
require __DIR__ . '/../app/kerne.php';
$fejl = 0;
$er = function ($a, $b, string $n) use (&$fejl) { if ($a !== $b) { $fejl++; echo "FEJL $n: ", json_encode($a, JSON_UNESCAPED_UNICODE), ' skulle være ', json_encode($b, JSON_UNESCAPED_UNICODE), "\n"; } };
$slaa = function (array $g) { $_GET = $g; try { return Atlas::sted(); } catch (InvalidArgumentException $e) { return $e->getMessage(); } };
// Numrene skal passe med browserens rækkefølge: steder, derefter byer over 5.000 og over 1.000
$nr = 0;
foreach (['steder', 'byer_5000', 'byer_1000'] as $f) {
    $l = json_decode(file_get_contents(__DIR__ . "/../kort/$f.json"), true);
    foreach ([0, intdiv(count($l), 2), count($l) - 1] as $i) { $s = $slaa(['sted' => (string)($nr + $i)]); $er([$s['navn'] ?? $s, $s['x'] ?? 0], [$l[$i][1], $l[$i][2]], "$f nr. $i"); }
    $nr += count($l);
}
$er($slaa(['sted' => (string)$nr]), 'Ukendt sted', 'nummer uden for listen');
$er($slaa(['sted' => '-5']), 'Ukendt sted', 'negativt nummer');
$er($slaa(['land' => 'DNK'])['en'], 'Denmark', 'land');
$er($slaa(['land' => "DNK' OR 1=1"]), 'Ukendt land', 'ugyldig landekode');
$er($slaa(['lat' => '55.67612', 'lon' => '12.56834'])['x'], 12.568, 'afrundet punkt');
$er($slaa(['lat' => '91', 'lon' => '0']), 'Ugyldig position', 'bredde uden for kloden');
$er($slaa(['lat' => 'nord', 'lon' => '0']), 'Ugyldig position', 'bredde som tekst');
foreach (Atlas::lande() as $k => $l) { if (strlen($k) !== 3 || !is_file(__DIR__ . "/../flag/{$l['i2']}.svg") || abs($l['y']) > 90) $er($k, '', 'landedata'); foreach ($l['naboer'] as $n) if (isset(Atlas::lande()[$n]) && !in_array($k, Atlas::lande()[$n]['naboer'], true)) $er($n, '', "nabo til $k mangler den anden vej"); }
if ($fejl) exit(1);
echo "Opslagstest bestået: numre, lande, positioner og landedata.\n";
