<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Hvem der kommer ind på ejerens sider. Bruger en midlertidig database. Kør: php test/ejer-test.php
ob_start();
require __DIR__ . '/../app/ejer.php';
$m = sys_get_temp_dir() . '/atlas-ejer-' . bin2hex(random_bytes(4));
Atlas::cfg('database');
$c = new ReflectionProperty('Atlas', 'cfg');
if (PHP_VERSION_ID < 80100) $c->setAccessible(true);
$saet = function (string $k, $v) use ($c) { $c->setValue(null, [$k => $v] + $c->getValue()); };
$saet('database', $m . '/atlas.sqlite');
$fejl = 0;
$er = function (bool $ok, string $n) use (&$fejl) { if (!$ok) { $fejl++; echo "FEJL $n\n"; } };
$saet('kvalitet', '');
foreach ([['127.0.0.1', 'localhost:8092', true], ['::1', '[::1]', true], ['::ffff:127.0.0.1', '127.0.0.1', true], ['192.168.1.20', 'localhost', false], ['127.0.0.1', 'atlas.dk', false], ['127.0.0.1', 'localhost.ond.dk', false], ['127.0.0.1', '', false], ['8.8.8.8', 'atlas.dk', false], ['', 'localhost', false]] as [$ip, $h, $ok]) { $_SERVER = ['REMOTE_ADDR' => $ip, 'HTTP_HOST' => $h]; $er(Ejer::er() === $ok, "uden kodeord: $ip $h"); }
foreach (['HTTP_X_FORWARDED_FOR', 'HTTP_X_REAL_IP', 'HTTP_FORWARDED', 'HTTP_VIA'] as $h) { $_SERVER = ['REMOTE_ADDR' => '127.0.0.1', 'HTTP_HOST' => 'localhost', $h => '8.8.8.8']; $er(!Ejer::er(), "proxy: $h"); }
$_SERVER = ['REMOTE_ADDR' => '127.0.0.1', 'HTTP_HOST' => 'localhost', 'SCRIPT_NAME' => '/atlas/kvalitet.php'];
$er(Ejer::ind('') !== '' && !is_dir($m), 'et tomt kodeord må aldrig give adgang');
$saet('kvalitet', 'et langt kodeord');
$er(!Ejer::er(), 'med kodeord er localhost ikke nok');
$antal = function () use ($m) { return (int)(new PDO("sqlite:$m/ejer.sqlite"))->query('SELECT count(*) FROM login')->fetchColumn(); };
for ($i = 1; $i <= Ejer::FORSOEG; $i++) $er(Ejer::ind("forkert $i") === 'Kodeordet er forkert.', "forsøg $i");
$er(strpos(Ejer::ind('et langt kodeord'), 'For mange') === 0 && $antal() === 0, 'pausen gælder også det rigtige kodeord');
$_SERVER['REMOTE_ADDR'] = '10.0.0.9';
$er(Ejer::ind('et langt kodeord') === '' && $antal() === 1, 'rigtigt kodeord fra en anden adresse');
$raa = (string)file_get_contents("$m/ejer.sqlite");
$er(strpos($raa, 'et langt kodeord') === false && strpos($raa, '10.0.0.9') === false, 'kodeord og adresse må ikke gemmes');
$k = str_repeat('ab', 32);
$db = new PDO("sqlite:$m/ejer.sqlite");
$ind = function (int $til) use ($db, $k) { $db->prepare('REPLACE INTO login VALUES(?, ?)')->execute([hash_hmac('sha256', $k, 'login:et langt kodeord'), $til]); };
$ind(time() + 100);
$_COOKIE[Ejer::KAGE] = $k;
$er(Ejer::er(), 'gyldig kage');
$saet('kvalitet', 'et nyt langt kodeord');
$er(!Ejer::er(), 'nyt kodeord logger alle ud');
$saet('kvalitet', 'et langt kodeord');
$ind(time() - 1);
$er(!Ejer::er(), 'udløbet kage');
$ind(time() + 100);
Ejer::ud();
$er(!Ejer::er(), 'log ud');
foreach (["' OR 1=1 --", [$k], '', strtoupper($k)] as $x) { $_COOKIE[Ejer::KAGE] = $x; $er(!Ejer::er(), 'falsk kage'); }
foreach (glob($m . '/*') as $f) @unlink($f);
@rmdir($m);
ob_end_flush();
if ($fejl) exit(1);
echo "Adgangstest bestået: localhost, proxy, kodeord, pause, kage og log ud.\n";
