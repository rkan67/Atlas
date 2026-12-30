<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Fejlrapporter: hvad der tages imod, renses, bremses og slettes. Bruger en midlertidig database. Kør: php test/indberet-test.php
require __DIR__ . '/../app/kerne.php';
$m = sys_get_temp_dir() . '/atlas-indberet-' . bin2hex(random_bytes(4));
Atlas::cfg('database');
$c = new ReflectionProperty('Atlas', 'cfg');
if (PHP_VERSION_ID < 80100) $c->setAccessible(true);
$saet = function (string $k, $v) use ($c) { $c->setValue(null, [$k => $v] + $c->getValue()); };
$fejl = 0;
$er = function (bool $ok, string $n) use (&$fejl) { if (!$ok) { $fejl++; echo "FEJL $n\n"; } };
$saet('database', $m . '/atlas.sqlite');
$saet('indberet', true);
require __DIR__ . '/../app/indberet.php';
$god = ['type' => 'navn', 'sted' => "Viborg\n<b>", 'tekst' => "Navnet er <script>alert(1)</script>\r\nforkert\x07", 'link' => '#sted=Viborg,9.4,56.4&k=fysisk', 'sprog' => 'da'];
$afvist = function (array $d) { try { Indberet::modtag($d, '1.2.3.4'); return false; } catch (InvalidArgumentException $e) { return true; } };
$er(Indberet::nye() === 0 && !is_dir($m), 'en tom liste må ikke lave en database');
$er($afvist(['type' => 'x'] + $god), 'ukendt type');
$er($afvist(['tekst' => '  a '] + $god), 'for kort tekst');
$er($afvist(['tekst' => ['a']] + $god) && $afvist(['type' => ['navn']] + $god), 'lister i stedet for tekst');
$er(Indberet::modtag(['hjemmeside' => 'http://spam'] + $god, '1.2.3.4')['nr'] === 0 && Indberet::nye() === 0, 'robotfeltet');
$er(Indberet::modtag($god, '1.2.3.4')['nr'] === 1 && Indberet::modtag($god, '1.2.3.4')['nr'] === 1, 'samme indberetning to gange');
$x = Indberet::liste()[0];
$er($x['sted'] === 'Viborg <b>' && $x['tekst'] === "Navnet er <script>alert(1)</script>\nforkert" && $x['link'] === $god['link'], 'rensning: ' . json_encode($x));
foreach (['javascript:alert(1)', '#a"onclick=x', "#a\n", 'https://x.dk', '#' . str_repeat('a', 1000)] as $i => $l) { Indberet::modtag(['link' => $l, 'tekst' => "link nummer $i"] + $god, '9.9.9.' . $i); $er(Indberet::liste()[0]['link'] === '', "farligt link: $l"); }
Indberet::modtag(['tekst' => str_repeat('æ', 5000)] + $god, '8.8.8.8');
$er(mb_strlen(Indberet::liste()[0]['tekst']) === 2000, 'lang tekst');
$stop = 0;
for ($i = 0; $i < 20; $i++) try { Indberet::modtag(['tekst' => "mange nummer $i"] + $god, '2001:db8:1:2::' . dechex($i)); } catch (ForMange $e) { $stop++; }
$er($stop === 20 - Indberet::I_TIMEN, "bremsen: $stop");
$er(strpos((string)file_get_contents(Indberet::fil()), '2001:db8') === false && strpos((string)file_get_contents(Indberet::fil()), '1.2.3.4') === false, 'adressen må ikke gemmes');
$n = Indberet::nye();
Indberet::saet(1, 'rettet');
$er(Indberet::nye() === $n - 1, 'status');
Indberet::slet(1);
$er(!in_array(1, array_column(Indberet::liste(), 'nr'), true), 'sletning');
foreach (['https://github.com/en/Atlas' => 'https://github.com/en/Atlas', 'https://github.com/en/at.las.git' => 'https://github.com/en/at.las', 'https://x.dk/a/b' => '', '' => ''] as $a => $b) { $saet('kildekode', $a); $er(Indberet::github() === $b, "GitHub: $a"); }
$saet('indberet', false);
$er($afvist($god), 'slået fra');
foreach (glob($m . '/*') as $f) @unlink($f);
@rmdir($m);
if ($fejl) exit(1);
echo "Indberetningstest bestået: modtagelse, rensning, links, bremse, status og sletning.\n";
