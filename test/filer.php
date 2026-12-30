<?php
if (PHP_SAPI !== 'cli') { http_response_code(403); exit; }      // må ikke kunne køres fra nettet
// Laver app/filer.json: fingeraftryk af alle udgivelsens filer, så kvalitetskontrollen kan se, om noget mangler.
// Kør den som det sidste, før en ny version lægges ud: php test/filer.php
require __DIR__ . '/../app/kvalitet.php';
$f = Kvalitet::fingeraftryk();
file_put_contents(__DIR__ . '/../app/filer.json', json_encode(['version' => Atlas::version(), 'filer' => $f], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
echo Atlas::version() . ': ' . count($f) . " filer\n";
