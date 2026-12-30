<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Spørger de rigtige kilder på nettet og ser, om svarene ligner det, atlasset venter. Kør: php test/kilder-test.php [uden-tal]
// GitHub kører den hver uge. En rød kørsel betyder, at en kilde er nede eller har lavet noget om.
require __DIR__ . '/../app/kvalitet.php';
$ud = in_array('uden-tal', $argv ?? [], true);
$fejl = $n = 0;
foreach (Kvalitet::plan() as [$id, $g, $navn]) {
    if (!in_array($g, $ud ? ['kilder'] : ['data', 'kilder', 'tal'], true)) continue;
    $r = Kvalitet::koer($id);
    if ($r['trin'] === 'fejl' && $g !== 'tal') { sleep(20); $r = Kvalitet::koer($id); }     // kilder kan være travle et øjeblik
    $n++;
    if ($r['trin'] === 'fejl') $fejl++;
    $t = preg_replace_callback('~\{(\d+)\}~', fn($m) => $r['v'][$m[1]] ?? $m[0], $r['tekst']);
    echo str_pad(['ok' => 'OK', 'adv' => 'SE EFTER', 'fejl' => 'FEJL', 'info' => 'INFO'][$r['trin']], 9), "$navn: ", isset($r['foran']) ? $r['foran'] . ' ' : '', $t, "\n";
    if ($r['trin'] !== 'ok') foreach (array_slice($r['liste'], 0, 15) as $x) echo "           $x\n";
}
echo "\n$n kontroller, $fejl fejl\n";
exit($fejl ? 1 : 0);
