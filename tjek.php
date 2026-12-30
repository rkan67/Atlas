<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Tjekker, om serveren har det, Atlas skal bruge.
require __DIR__ . '/app/ejer.php';
Sikker::hoveder('ejer');
header('Content-Type: text/html; charset=utf-8');
require __DIR__ . '/app/sprog.php';
$sprog = atlas_sprog();
$tr = static fn($s) => atlas_t($s, $sprog);
$d = __DIR__ . '/data';
$net = extension_loaded('curl') || (ini_get('allow_url_fopen') && extension_loaded('openssl'));
$t = [
    ['PHP 7.4 eller nyere (du har', PHP_VERSION_ID >= 70400, 'Installér en nyere PHP.'],
    ['SQLite (pdo_sqlite)', extension_loaded('pdo_sqlite'), 'Fjern semikolon foran extension=pdo_sqlite i php.ini.'],
    ['Tekst på dansk (mbstring)', extension_loaded('mbstring'), 'Fjern semikolon foran extension=mbstring i php.ini.'],
    ['Hentning fra nettet (curl eller openssl)', $net, 'Fjern semikolon foran extension=curl og extension=openssl i php.ini.'],
    ['PHP må skrive i mappen data', is_dir($d) && is_writable($d), 'Giv webserveren skriveadgang til mappen data.'],
    ['Certifikater til sikre forbindelser', is_file(__DIR__ . '/app/cacert.pem'), 'Filen app/cacert.pem mangler. Pak zip-filen ud igen.'],
];
$ejer = Ejer::er();
$ok = !in_array(false, array_map(fn($x) => (bool)$x[1], $t), true);
?><!DOCTYPE html><html lang="<?= atlas_e($sprog['id']) ?>"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title><?= $tr('Atlas – tjek') ?></title>
<style>body{font:16px/1.5 "Segoe UI",sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#23292f}li{margin:10px 0}b{color:#1f7a3d}b.n{color:#b3261e}small{display:block;color:#5d6871}</style>
<h1><?= $tr('Tjek af serveren') ?></h1><ul><?php foreach ($t as [$n, $r, $h]) echo '<li><b' . ($r ? '>OK' : ' class="n">' . $tr('Mangler')) . '</b> ' . $tr($n) . ($n === 'PHP 7.4 eller nyere (du har' ? ' ' . ($ejer || !$ok ? atlas_e(PHP_VERSION) : '7.4+') . ')' : '') . ($r ? '' : '<small>' . $tr($h) . '</small>') . '</li>'; ?></ul>
<p><?= $ok ? $tr('Alt er klar.') . ' <a href="./">' . $tr('Åbn Atlas') . '</a>' . ($ejer ? ' · <a href="kvalitet.php">' . $tr('Kvalitetskontrol') . '</a>' : '') : $tr('Ret det, der mangler, genstart webserveren og genindlæs siden.') ?></p></html>
