<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Listen over de fejl, brugerne har indberettet. Har samme adgang som kvalitet.php.
declare(strict_types=1);
ini_set('display_errors', '0');
error_reporting(E_ALL);
require __DIR__ . '/app/sprog.php';
$sprog = atlas_sprog();
$v = require __DIR__ . '/app/version.php';
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
    $svar = static function ($d, int $kode = 200): void {
        http_response_code($kode);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        header('X-Content-Type-Options: nosniff');
        echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
        exit;
    };
    // Overskriften kan ikke sættes af en fremmed side, så ingen andre kan rette i listen gennem din browser
    if (($_SERVER['HTTP_X_ATLAS'] ?? '') !== 'indberetninger') $svar(['fejl' => 'Ukendt forespørgsel'], 400);
    try {
        require __DIR__ . '/app/kvalitet.php';
        if (!Kvalitet::adgang((string)($_POST['kode'] ?? ''))) { sleep(1); $svar(['fejl' => 'adgang', 'kode' => Atlas::cfg('kvalitet') !== ''], 403); }
        $nr = (int)($_POST['nr'] ?? 0);
        $a = (string)($_POST['a'] ?? '');
        if ($a === 'status') Indberet::saet($nr, (string)($_POST['status'] ?? ''));
        elseif ($a === 'slet') Indberet::slet($nr);
        elseif ($a !== 'liste') $svar(['fejl' => 'Ukendt forespørgsel'], 400);
        $svar(['liste' => Indberet::liste(), 'github' => Indberet::github()]);
    } catch (Throwable $e) {
        $svar(['fejl' => $e->getMessage()], 500);
    }
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
$t = static fn(string $s): string => atlas_t($s, $sprog);
?>
<!DOCTYPE html>
<html lang="<?= atlas_e($sprog['id']) ?>">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title><?= $t('Indberetninger') ?> – Atlas</title>
<link rel="icon" href="assets/ikon.svg" type="image/svg+xml">
<style>
*{box-sizing:border-box}[hidden]{display:none!important}body{font:16px/1.5 "Segoe UI",system-ui,sans-serif;margin:0;background:#f4f1e8;color:#23292f}header{background:#1f477a;color:#fff;padding:14px 20px}header a{color:#fff;margin-right:18px}h1{font:700 24px Georgia,serif;margin:0}main{max-width:900px;margin:0 auto;padding:20px}
button,.knap,input{font:inherit;border:1px solid #1f477a;border-radius:6px;padding:7px 14px;background:#fff;color:#1f477a}button,.knap{cursor:pointer;text-decoration:none;display:inline-block}button[aria-pressed=true]{background:#1f477a;color:#fff}:focus-visible{outline:3px solid #e08a00;outline-offset:2px}
.kn{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;align-items:center}.kn .h{margin-left:auto}
article{background:#fff;border-radius:8px;margin:14px 0;padding:14px 18px;overflow-wrap:anywhere}h2{font:700 19px Georgia,serif;color:#1f477a;margin:0}.under{color:#5d6871;margin:0 0 8px;font-size:14.5px}article p.t{white-space:pre-wrap;margin:4px 0 10px}h3{font-size:14px;margin:10px 0 0;color:#5d6871;font-weight:600}article .kn{margin-bottom:0}article .kn>*{font-size:15px;padding:5px 11px}.slet{color:#a0280f;border-color:#c98a7d}#fejl{border-left:6px solid #b3261e;background:#fff;padding:10px 14px}
@media(max-width:600px){.kn .h{margin-left:0}}
</style>
</head>
<body>
<header><h1><?= $t('Indberetninger') ?></h1><a href="./"><?= $t('Tilbage til atlasset') ?></a><a href="kvalitet.php"><?= $t('Kvalitetskontrol') ?></a></header>
<main>
<p><?= $t('Her står de fejl, brugerne har indberettet fra atlasset. Sæt dem til rettet eller afvist, når du er færdig. Så bliver de slettet efter et år.') ?></p>
<form id="kodefelt" class="kn" hidden><label><?= $t('Kodeord') ?> <input type="password" id="kode" autocomplete="current-password"></label><button><?= $t('Åbn') ?></button></form>
<p id="fejl" role="alert" hidden></p>
<div class="kn" id="valg" hidden></div>
<div id="ud" aria-live="polite"></div>
</main>
<noscript><?= $t('Atlas kræver JavaScript.') ?></noscript>
<script>window.VERSION = '<?= $v ?>'; window.ATLAS_SPROG = <?= json_encode(['id'=>$sprog['id'],'locale'=>$sprog['locale'],'tekster'=>(object)$sprog['tekster']], JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_INVALID_UTF8_SUBSTITUTE) ?>;</script>
<script src="assets/sprog.js?v=<?= $v ?>"></script>
<script src="assets/indberetninger.js?v=<?= $v ?>"></script>
</body>
</html>
