<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Sikkerheden: hemmelige filnavne, flytning fra ældre udgaver, afsender, https, bremse og fejltekster. Kør: php test/sikker-test.php
ob_start();
require __DIR__ . '/../app/kvalitet.php';
require_once __DIR__ . '/../app/indberet.php';
$fejl = 0;
$er = function (bool $ok, string $n) use (&$fejl) { if (!$ok) { $fejl++; echo "FEJL $n\n"; } };
$c = new ReflectionProperty('Atlas', 'cfg');
if (PHP_VERSION_ID < 80100) $c->setAccessible(true);
Atlas::cfg('database');
$saet = function (string $k, $v) use ($c) { $c->setValue(null, [$k => $v] + $c->getValue()); };
$rod = sys_get_temp_dir() . '/atlas-sikker-' . bin2hex(random_bytes(4));
ini_set('error_log', "$rod.log");

// En kopi af app i en midlertidig mappe, så standardplaceringen kan prøves uden at røre den rigtige database
mkdir("$rod/app", 0700, true); mkdir("$rod/data");
foreach (['kerne', 'standard', 'sikker', 'ejer', 'indberet', 'version'] as $f) copy(__DIR__ . "/../app/$f.php", "$rod/app/$f.php");
$php = escapeshellarg(PHP_BINARY);
file_put_contents("$rod/navn.php", '<?php require __DIR__ . "/app/indberet.php"; require __DIR__ . "/app/ejer.php"; Ejer::er(); foreach (["indberetninger", "ejer", "atlas"] as $n) echo basename(Atlas::fil($n)), "\n";');
$navne = function () use ($rod, $php): array { $ud = []; exec("$php " . escapeshellarg("$rod/navn.php") . ' 2>&1', $ud); return $ud; };
$a = $navne();
$er(count($a) === 3 && preg_match('~^indberetninger-([0-9a-f]{32})\.sqlite$~', $a[0], $m) && $a[2] === "atlas-$m[1].sqlite", 'filnavnene skal være tilfældige: ' . implode(' ', $a));
$er($navne() === $a, 'navnene skal være de samme næste gang');
foreach (glob("$rod/data/*") as $f) unlink($f);
foreach (['atlas', 'indberetninger', 'ejer'] as $n) file_put_contents("$rod/data/$n.sqlite", "gammel $n");
$b = $navne();
$er(count($b) === 3 && $b[2] !== $a[2], 'ny kode i en ny mappe');
foreach (['indberetninger', 'ejer', 'atlas'] as $i => $n) $er(!is_file("$rod/data/$n.sqlite") && @file_get_contents("$rod/data/" . ($b[$i] ?? '-')) === "gammel $n", "$n.sqlite skal flyttes med");
foreach (array_merge(glob("$rod/data/*"), glob("$rod/app/*"), glob("$rod/*.php")) as $f) @unlink($f);

$saet('database', "$rod/data/atlas.sqlite");
$saet('proxy', []);
$_SERVER = ['REMOTE_ADDR' => '10.0.0.1', 'HTTP_X_FORWARDED_FOR' => '9.9.9.9, 8.8.8.8'];
$er(Sikker::ip() === '10.0.0.1', 'en ukendt afsender må ikke vælge sin egen adresse');
$saet('proxy', ['10.0.0.1']);
$er(Sikker::ip() === '8.8.8.8', 'kendt proxy: den sidste fremmede adresse gælder');
$_SERVER['HTTP_X_FORWARDED_FOR'] = "8.8.8.8, <script>";
$er(Sikker::ip() === '10.0.0.1', 'forkert adresse fra proxyen');
$saet('proxy', []);
foreach (['atlas.dk' => true, 'atlas.dk:8443' => true, '93.184.216.34' => true, 'localhost:8092' => false, '127.0.0.1' => false, '192.168.1.5:80' => false, '[::1]:80' => false, 'nas' => false, 'nas.local' => false, 'localhost.ond.dk' => true, "a b" => false] as $h => $ok) { $_SERVER = ['HTTP_HOST' => $h]; $er(Sikker::paaNettet() === $ok, "på nettet: $h"); }
foreach ([[['HTTPS' => 'on'], true], [['HTTPS' => 'off'], false], [['HTTP_X_FORWARDED_PROTO' => 'https'], true], [[], false]] as [$s, $ok]) { $_SERVER = $s; $er(Sikker::https() === $ok, 'https: ' . json_encode($s)); }

// Login på internettet kræver https
$saet('kvalitet', 'et langt kodeord');
$_SERVER = ['REMOTE_ADDR' => '8.8.8.8', 'HTTP_HOST' => 'atlas.dk', 'SCRIPT_NAME' => '/kvalitet.php'];
$er(strpos(Ejer::ind('et langt kodeord'), 'Åbn siden med https') === 0, 'login uden https på internettet');
$_SERVER['HTTPS'] = 'on';
$er(Ejer::ind('et langt kodeord') === '', 'login med https');

// Bremsen
$saet('brems', [5, 8, 12]);
$_SERVER = ['REMOTE_ADDR' => '8.8.8.8'];
$kald = function () { try { Sikker::brems(); return true; } catch (ForMange $e) { return false; } };
$n = 0; for ($i = 0; $i < 50; $i++) $n += (int)$kald();
$er($n === 5, "bremsen for én: $n");
$_SERVER['REMOTE_ADDR'] = '8.8.4.4';
$er($kald(), 'andre må ikke rammes af det');
$n = 1; for ($i = 0; $i < 40; $i++) { $_SERVER['REMOTE_ADDR'] = "9.9.9.$i"; $n += (int)$kald(); }
$er($n === 7, "bremsen for alle: $n");
$er(strpos((string)file_get_contents("$rod/data/brems.sqlite"), '8.8.8.8') === false, 'adressen må ikke gemmes');
$saet('brems', [600, 6000, 20000]);

// Lageret bruger det gamle svar, når bremsen siger stop
Atlas::$brems = static function () { throw new ForMange('stop'); };
$d = Atlas::db();
$d->exec("INSERT INTO lager VALUES('x', 1, '{\"a\":1}')");
$er((Atlas::lager('x', 1, fn() => ['a' => 2])['a'] ?? 0) === 1, 'gammelt svar');
$er((function () { try { Atlas::lager('y', 1, fn() => ['a' => 2]); return false; } catch (ForMange $e) { return true; } })(), 'intet svar');
Atlas::$brems = null;

// Fejltekster til fremmede
$er(Sikker::fejltekst(new PDOException('/home/hemmelig/data'), false) === 'Databasen kan ikke åbnes. Kontrollér, at PHP må skrive i mappen data.', 'databasefejl');
$er(Sikker::fejltekst(new TypeError('x() in /home/hemmelig'), false) === 'Fejl i programmet', 'programfejl');
$er(Sikker::fejltekst(new RuntimeException('Ingen forbindelse: Failed 10.0.0.7'), false) === 'Ingen forbindelse', 'netfejl');
$er(strpos(Sikker::fejltekst(new TypeError('detalje'), true), 'detalje') !== false, 'ejeren ser det hele');

// Hentning: kun nettet, aldrig filer
foreach (['file:///etc/passwd', 'ftp://127.0.0.1/x', 'gopher://127.0.0.1:1/x'] as $u) { try { $t = Atlas::proevTekst($u); $er(false, "hentede $u"); } catch (RuntimeException $e) { $er(true, ''); } }

// E-mailadresser slettes
$god = ['type' => 'navn', 'sted' => 'x', 'tekst' => 'forkert navn', 'svar' => 'a@b.dk'];
$nr = Indberet::modtag($god, '1.1.1.1')['nr'];
$db = new PDO('sqlite:' . Indberet::fil());
$er(Indberet::liste()[0]['svar'] === 'a@b.dk', 'adressen er der, mens sagen er åben');
$db->exec("UPDATE rapport SET status = 'rettet', lukket = " . (time() - 31 * 86400) . " WHERE nr = $nr");
$er(Indberet::liste()[0]['svar'] === '', 'adressen slettes 30 dage efter');

// PHP-udgaver
$t = strtotime('2026-12-30 12:00 UTC');
foreach ([['7.4.33', $t, false, 'fejl'], ['8.1.34', $t, false, 'fejl'], ['8.2.37', $t, false, 'adv'], ['8.2.40', $t + 3 * 86400, false, 'fejl'], ['8.6.0', $t, true, 'fejl'], ['8.6.0', $t, false, 'adv'], ['8.6.1', $t, true, 'ok'], ['8.4.30', $t, true, 'ok'], ['8.7.0', $t, true, 'ok'], ['9.0.0', $t, true, 'ok']] as [$u, $nu, $w, $trin]) $er(Kvalitet::phpAlder($u, $nu, $w)['trin'] === $trin, "PHP $u");

// Alle sider og testfiler har deres vagt
foreach (['index', 'api', 'sw', 'tjek', 'kvalitet', 'indberetninger'] as $f) { $k = (string)file_get_contents(__DIR__ . "/../$f.php"); $er(preg_match('~Sikker::hoveder\(~', $k) === 1 || strpos($k, 'Ejer::vagt(') !== false, "$f.php mangler overskrifter"); $er(!preg_match('~<script>|<script (?!nonce|src="assets)~', $k), "$f.php har et script uden kode"); }
foreach (glob(__DIR__ . '/*.php') as $f) $er(strpos((string)file_get_contents($f), "PHP_SAPI !== 'cli'") !== false, basename($f) . ' kan køres fra nettet');
foreach (['app', 'data', 'test'] as $m) foreach (['.htaccess', 'web.config', 'index.html'] as $f) $er(is_file(__DIR__ . "/../$m/$f"), "$m/$f mangler");

unset($db, $d);
foreach (glob("$rod/data/*") as $f) @unlink($f);
@rmdir("$rod/data"); @rmdir("$rod/app"); @rmdir($rod); @unlink("$rod.log");
ob_end_flush();
if ($fejl) exit(1);
echo "Sikkerhedstest bestået: filnavne, flytning, afsender, https, bremse, fejltekster, sletning og PHP-udgaver.\n";
