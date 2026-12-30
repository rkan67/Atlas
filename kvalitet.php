<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Kvalitetskontrol af hele atlasset. Åbn siden, og tryk på knappen. Se KVALITET.md.
declare(strict_types=1);
set_time_limit(180);
require __DIR__ . '/app/sprog.php';
require __DIR__ . '/app/ejer.php';
$sprog = atlas_sprog();
$v = require __DIR__ . '/app/version.php';
$post = ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST';
$svar = static function ($d, int $kode = 200): void {
    http_response_code($kode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    Sikker::hoveder('data');
    echo json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
};
if ($post && !isset($_POST['login']) && !isset($_POST['logud'])) {
    // Overskriften kan ikke sættes af en fremmed side, så ingen andre kan starte kontrollen gennem din browser
    if (($_SERVER['HTTP_X_ATLAS'] ?? '') !== 'kvalitet') $svar(['fejl' => 'Ukendt forespørgsel'], 400);
    try {
        require __DIR__ . '/app/kvalitet.php';
        if (!Ejer::er()) $svar(['fejl' => 'adgang'], 403);
        $id = (string)($_POST['id'] ?? '');
        if ($id === 'plan') $svar(['plan' => Kvalitet::plan(), 'private' => Kvalitet::private(), 'php' => PHP_VERSION, 'server' => (string)($_SERVER['SERVER_SOFTWARE'] ?? '')]);
        $svar(in_array($id, array_column(Kvalitet::plan(), 0), true) ? Kvalitet::koer($id) : ['fejl' => 'Ukendt kontrol']);
    } catch (Throwable $e) {
        $svar(['fejl' => $e->getMessage()], 500);
    }
}
Ejer::vagt('kvalitet.php', 'Kvalitetskontrol', $sprog);     // kommer kun videre, når det er ejeren
header('Content-Type: text/html; charset=utf-8');
$t = static fn(string $s): string => atlas_t($s, $sprog);
?>
<!DOCTYPE html>
<html lang="<?= atlas_e($sprog['id']) ?>">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title><?= $t('Kvalitetskontrol') ?> – Atlas</title>
<link rel="icon" href="assets/ikon.svg" type="image/svg+xml">
<style>
*{box-sizing:border-box}body{font:16px/1.5 "Segoe UI",system-ui,sans-serif;margin:0;background:#f4f1e8;color:#23292f}header{background:#1f477a;color:#fff;padding:14px 20px}header a{color:#fff}header form{float:right;margin-top:-30px}header form button{padding:5px 12px}h1{font:700 24px Georgia,serif;margin:0}main{max-width:1000px;margin:0 auto;padding:20px}
button,.knap{font:inherit;border:1px solid #1f477a;border-radius:6px;padding:8px 16px;background:#fff;color:#1f477a;cursor:pointer;text-decoration:none;display:inline-block}button.h{background:#1f477a;color:#fff}button:disabled{opacity:.55;cursor:default}:focus-visible{outline:3px solid #e08a00;outline-offset:2px}
.kn{display:flex;gap:10px;flex-wrap:wrap;margin:16px 0}label{display:inline-flex;gap:8px;align-items:center;margin-right:18px}progress{width:100%;height:12px}
#dom{border-radius:8px;padding:14px 18px;margin:16px 0;background:#fff;border-left:8px solid #999}#dom b{font-size:19px}#dom.ok{border-color:#2f7a3a}#dom.adv{border-color:#d39a12}#dom.fejl{border-color:#b3261e}
section{background:#fff;border-radius:8px;margin:14px 0;padding:6px 18px 10px}h2{font:700 19px Georgia,serif;color:#1f477a;margin:10px 0 4px;display:flex;justify-content:space-between;gap:10px}h2 small{font:15px "Segoe UI",sans-serif;color:#5d6871}
ul{list-style:none;margin:0;padding:0}li{display:grid;grid-template-columns:92px 230px 1fr;gap:12px;padding:6px 0;border-top:1px solid #ece8dc}li>b{font-size:14px}.ok>b{color:#2a6d34}.adv>b{color:#8a5f00}.fejl>b{color:#b3261e}.info>b{color:#1f5f94}.vent>b{color:#5d6871;font-weight:400}
details{font-size:14.5px}summary{cursor:pointer;color:#1f477a}pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0;font:13.5px/1.5 Consolas,monospace}iframe{width:100%;height:560px;border:1px solid #cfc9b8;border-radius:6px;background:#fff;display:block;margin:auto}
.under{color:#5d6871;margin:4px 0}@media(max-width:700px){li{grid-template-columns:80px 1fr}li>span:last-child{grid-column:1/-1}}
</style>
</head>
<body>
<header><h1><?= $t('Kvalitetskontrol') ?></h1><a href="./"><?= $t('Tilbage til atlasset') ?></a> · <a href="indberetninger.php"><?= $t('Indberetninger') ?></a><?= Ejer::knap('kvalitet.php', $sprog) ?></header>
<main>
<p><?= $t('Kontrollen gennemgår serveren, filerne, kilderne på nettet, tallene og alle atlassets sider på hvert sprog. Den tager et par minutter, og du kan lave noget andet imens, men lad fanen være synlig.') ?></p>
<div id="valg"><label><input type="checkbox" value="server,sikker,filer" checked><?= $t('Server og filer') ?></label><label><input type="checkbox" value="data,kilder" checked><?= $t('Kilder på nettet') ?></label><label><input type="checkbox" value="tal" checked><?= $t('Tallene') ?></label><label><input type="checkbox" value="side" checked><?= $t('Alle sider') ?></label></div>
<div class="kn"><button class="h" id="start"><?= $t('Start kontrollen') ?></button><button id="kopi" hidden><?= $t('Kopiér rapporten') ?></button><button id="gem" hidden><?= $t('Gem rapporten som fil') ?></button></div>
<progress id="frem" value="0" max="1" hidden aria-label="<?= $t('Fremgang') ?>"></progress><p class="under" id="nu" aria-live="polite"></p>
<div id="dom" hidden role="status"></div><div id="ud"></div>
</main>
<noscript><?= $t('Atlas kræver JavaScript.') ?></noscript>
<script nonce="<?= Sikker::nonce() ?>">window.VERSION = '<?= $v ?>'; window.ATLAS_SPROG = <?= json_encode(['id'=>$sprog['id'],'locale'=>$sprog['locale'],'tekster'=>(object)$sprog['tekster']], JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_INVALID_UTF8_SUBSTITUTE) ?>; window.SPROGLISTE = <?= json_encode(array_keys($sprog['liste'])) ?>;</script>
<script src="assets/sprog.js?v=<?= $v ?>"></script>
<script src="assets/kvalitet.js?v=<?= $v ?>"></script>
</body>
</html>
