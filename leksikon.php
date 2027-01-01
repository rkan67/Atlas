<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Leksikonet: et opslag om hvert land, ranglister og fagordbogen som almindelige sider. Indholdet laves i app/leksikon.php.
require __DIR__ . '/app/leksikon.php';
$_GET = array_filter($_GET, 'is_string');
Sikker::hoveder('atlas');
header('Content-Type: text/html; charset=utf-8');
$liste = atlas_sprog()['liste'];
$x = Leksikon::paa(isset($liste[$_GET['lang'] ?? '']) ? $_GET['lang'] : 'da');
$t = static fn(string $s, ...$v): string => atlas_e($x->t($s, ...$v));
$e = 'atlas_e';
$link = static fn(string $slags, string $id, string $tekst): string => '<a href="' . atlas_e($x->sti($slags, $id)) . '">' . atlas_e($tekst) . '</a>';
$kort = './?lang=' . $x->sprog['id'];
$slags = $id = '';
$findes = $med = true;
try {
    foreach (['land', 'tal'] as $s) if (isset($_GET[$s])) {
        $slags = $s;
        $id = (string)$x->find($s, $_GET[$s]);
        $findes = $id !== '';
    }
    if ($slags === '' && isset($_GET['side'])) { $slags = 'ordbog'; $findes = $_GET['side'] === 'ordbog'; }
    // Én adresse til hver side. Andre stavemåder, landekoder og navne på et andet sprog sendes videre.
    if ($findes && $slags !== 'ordbog' && $slags !== '' && $_GET[$slags] !== Leksikon::adresse($slags === 'land' ? $x->navn($id) : $x->t(Atlas::TAL[$id][0]))) {
        header('Location: ' . $x->sti($slags, $id), true, 301);
        exit;
    }
    $x->data();
} catch (Throwable $f) {
    // 503 fortæller søgemaskinen, at den skal komme igen, i stedet for at glemme siden
    http_response_code(503);
    header('Retry-After: 3600');
    header('Cache-Control: no-store');
    exit('<!DOCTYPE html><meta charset="utf-8"><title>Atlas</title><p>' . atlas_e($x->t(preg_replace('~ \(.*~s', '', Sikker::fejltekst($f, false)))));
}
$stier = $findes ? $x->stier($slags, $id) : $x->stier();
$B = Seo::base();
$sti = [['', '', $x->t('Leksikon')]];
$krumme = '';
$skema = [];
if (!$findes) {
    http_response_code(404);
    $med = false;
    $h = $x->t('Siden findes ikke');
    $titel = "$h – Atlas";
    $tekst = $h;
} elseif ($slags === 'land') {
    $l = $x->lande[$id];
    $h = $x->navn($id);
    $titel = $x->t('{0}: kort, fakta og tal', $h) . ' – Atlas';
    $hs = implode(', ', array_map([$x, 'by'], $l['hs']));
    $bef = $x->vaerdi('SP.POP.TOTL', $id);
    $ar = $x->vaerdi('AG.SRF.TOTL.K2', $id);
    $omr = $x->t($l['sub'] ?: $l['kd']);
    $tekst = implode(' ', array_filter([
        $hs !== '' ? $x->t('Hovedstad: {0}.', $hs) : '',
        $bef ? $x->t('Indbyggere: {0}.', $x->tal((float)$bef[0])) : '',
        $ar ? $x->t('Areal: {0} km².', $x->tal((float)$ar[0])) : '',
        $x->t('Se {0} på kortet med nabolande, byer, økonomi, klima og verdensarv.', $h)]));
    $med = $x->medLand($id);
    $sti[] = ['land', $id, $h];
    $skema[] = array_filter(['@type' => $l['selv'] ? 'Country' : 'Place', 'name' => $h, 'alternateName' => $l['hj'] !== $h ? $l['hj'] : '', 'url' => $B . $stier[$x->sprog['id']], 'identifier' => $id,
        'geo' => ['@type' => 'GeoCoordinates', 'latitude' => $l['y'], 'longitude' => $l['x']]]);
} elseif ($slags === 'tal') {
    [$n, , , , $f] = Atlas::TAL[$id];
    $h = $x->t($n);
    $rang = $x->rangliste($id);
    $med = $x->medTal($id);
    $titel = $x->t('{0}: rangliste over verdens lande', $h) . ' – Atlas';
    $tekst = $x->t($f) . '.' . ($rang ? ' ' . $x->t('Øverst ligger {0}.', implode(', ', array_map(static fn($q) => $x->navn($q[0]) . ' (' . $x->vis($id, $q[1]) . ')', array_slice($rang, 0, 3)))) : '');
    $sti[] = ['tal', $id, $h];
} elseif ($slags === 'ordbog') {
    $o = $x->ordbog();
    $h = $x->t('Fagordbog');
    $titel = $x->t('Geografisk ordbog: {0} begreber forklaret', count($o['ord'])) . ' – Atlas';
    $tekst = $x->t('Korte forklaringer på geografiske begreber, fx {0}.', implode(', ', array_map('mb_strtolower', array_column(array_slice(array_values(array_filter($o['ord'], static fn($q) => in_array($q[0], ['fjord', 'delta', 'gletsjer', 'monsun', 'urbanisering'], true))), 0, 5), 2))));
    $sti[] = ['ordbog', '', $h];
} else {
    $h = $x->t('Leksikon');
    $titel = $x->t('Alle verdens lande: fakta, tal og ranglister') . ' – Atlas';
    $tekst = $x->t('Slå alle verdens lande op: hovedstad, indbyggere, areal, sprog, økonomi og nabolande. Med ranglister, fagordbog og kort.');
}
if (count($sti) > 1 && $findes) {
    $skema[] = ['@type' => 'BreadcrumbList', 'itemListElement' => array_map(static fn($q, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $q[2], 'item' => $B . $x->sti($q[0], $q[1])], $sti, array_keys($sti))];
    $krumme = '<nav class="krumme" aria-label="' . $t('Du er her') . '"><a href="' . $e($kort) . '">Atlas</a> › ' . $link('', '', $x->t('Leksikon')) . ' › ' . $e($h) . '</nav>';
}
if ($findes) header('Cache-Control: public, max-age=3600');
?>
<!DOCTYPE html>
<html lang="<?= $e($x->sprog['id']) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?= Seo::hoved($titel, $tekst, $stier, $x->sprog, $med, $skema) ?>
<link rel="icon" href="assets/ikon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/leksikon.css?v=<?= Atlas::version() ?>">
</head>
<body>
<header><div><a class="hjem" href="<?= $e($kort) ?>"><img src="assets/ikon.svg" alt="" width="26" height="26">Atlas</a>
<nav aria-label="<?= $t('Sprog') ?>"><?php foreach ($x->sprog['liste'] as $s => $info): if ($s !== $x->sprog['id']): ?><a hreflang="<?= $e($s) ?>" lang="<?= $e($s) ?>" href="<?= $e($stier[$s]) ?>"><?= $e($info['navn']) ?></a><?php endif; endforeach ?></nav></div></header>
<main>
<?= $krumme ?>

<?php if (!$findes): ?>
<h1><?= $e($h) ?></h1>
<p><?= $t('Adressen er måske stavet forkert.') ?> <?= $link('', '', $x->t('Se alle lande')) ?></p>
<?php elseif ($slags === 'land'):
    $rk = static function (string $n, string $v): void { if ($v !== '') echo '<dt>', $n, '</dt><dd>', $v, "</dd>\n"; };
    $li = static fn(array $a): string => atlas_e(implode(', ', array_map([$x, 't'], array_filter($a, 'is_string'))));
    $top = $x->fakta($id, 'top'); $side = $x->fakta($id, 'side');
    $nabo = array_filter($l['naboer'], static fn($k) => isset($x->lande[$k])); ?>
<img class="flag" src="flag/<?= $e($l['i2']) ?>.svg" alt="<?= $t('Flag: {0}', $h) ?>" width="120">
<h1><?= $e($h) ?></h1>
<?php if ($l['hj'] !== '' && $l['hj'] !== $h): ?><p class="under"><?= $e($l['hj']) ?></p><?php endif ?>
<p><?php
    echo $t($l['selv'] ? '{0} er en selvstændig stat.' : ($id === 'ATA' ? 'Antarktis er ikke en stat og styres efter Antarktistraktaten.' : (in_array($id, ['XKX', 'TWN', 'PSE', 'ESH'], true) ? '{0} har omstridt status.' : '{0} er et område under et andet land.')), $h), ' ';
    if ($omr !== '') echo $t('Beliggenhed: {0}.', $omr), ' ';
    if ($bef) { $p = $x->plads('SP.POP.TOTL', $id); echo $t('Der bor {0} mennesker', $x->tal((float)$bef[0])), $bef[1] ? ' (' . (int)$bef[1] . ')' : '', $p ? ', ' . $t('hvilket er nummer {0} af {1} lande', ...$p) : '', '. '; }
    if ($ar) { $p = $x->plads('AG.SRF.TOTL.K2', $id); echo $t('Arealet er {0} km²', $x->tal((float)$ar[0])), $p ? ', ' . $t('nummer {0} af {1}', ...$p) : '', '.'; } ?></p>
<p><a class="knap" href="<?= $e($kort . '#land=' . $id) ?>"><?= $t('Åbn på kortet: {0}', $h) ?></a></p>
<h2><?= $t('Land og folk') ?></h2>
<dl>
<?php
    $rk($t('Hovedstad'), $e($hs));
    $rk($t('Verdensdel'), $t($l['kd']));
    $rk($t('Officielle sprog'), $li($l['sprog']));
    [$rel, $raar] = $x->religion($id);
    $rk($t('Religion'), $e(implode(', ', array_map(static fn($q) => $q[0] . ' ' . $x->tal($q[1], $q[1] < 10 ? 1 : 0) . ' %', $rel))) . ($rel && $raar ? " ($raar)" : ''));
    $rk($t('Nabolande'), implode(', ', array_map(static fn($k) => $link('land', $k, $x->navn($k)), $nabo)) ?: ($id === 'ATA' ? '' : $t('Ingen landegrænser')));
    $rk($t('Styreform'), $li($x->fakta($id, 'form')));
    $rk($t('Statsoverhoved'), $li($x->fakta($id, 'stat')));
    $rk($t('Regeringschef'), $li($x->fakta($id, 'reg')));
    $rk($t('Valuta'), $e(implode(', ', array_map(static fn($c) => $x->t($c[1]) . " ($c[0])", $l['valuta']))));
    $rk($t('Højeste punkt'), $top ? $e($x->t((string)$top[0])) . (empty($top[1]) ? '' : ' (' . $x->tal((float)$top[1]) . ' m)') : '');
    $rk($t('Kørsel i'), $side ? $t(stripos((string)$side[0], 'venstre') !== false ? 'Venstre side' : 'Højre side') : '');
    $rk($t('Telefonkode'), $e($l['tlf']));
    $rk($t('Internetdomæne'), $e($l['tld']));
    $rk($t('ISO-koder'), strtoupper($l['i2']) . ' / ' . $e($id)); ?>
</dl>
<?php
    $gr = [];
    foreach (Atlas::TAL as $k => $q) if ($v = $x->vaerdi($k, $id)) $gr[$q[3]][] = [$k, $q[0], $v, $x->plads($k, $id)];
    if ($gr): ?>
<h2><?= $t('Tal og udvikling') ?></h2>
<div class="rul"><table><thead><tr><th scope="col"><?= $t('Tal') ?></th><th scope="col" class="r"><?= $t('Værdi') ?></th><th scope="col" class="r"><?= $t('År') ?></th><th scope="col" class="r"><?= $t('Plads') ?></th></tr></thead>
<?php foreach ($gr as $n => $a): ?><tbody><tr><th colspan="4" scope="rowgroup"><?= $t($n) ?></th></tr>
<?php foreach ($a as [$k, $navn, $v, $p]): ?><tr><td><?= $link('tal', $k, $x->t($navn)) ?></td><td class="r"><?= $e($x->vis($k, (float)$v[0])) ?></td><td class="r"><?= $v[1] ? (int)$v[1] : '' ?></td><td class="r"><?= $p ? $t('{0} af {1}', ...$p) : '' ?></td></tr>
<?php endforeach ?></tbody><?php endforeach ?></table></div>
<?php endif;
    if ($by = $x->byer($id)): ?>
<h2><?= $t('Største byer') ?></h2>
<ol><?php foreach ($by as $q): ?><li><?= $e($x->by($q[0])) ?> <small><?= $x->tal($q[1]) ?></small></li><?php endforeach ?></ol>
<?php endif;
    if ($arv = $x->verdensarv($id)): ?>
<h2><?= $t('UNESCO’s verdensarv') ?> (<?= count($arv) ?>)</h2>
<ul><?php foreach ($arv as $q): ?><li><?= $e($q[0]) ?><?= $q[1] ? ' <small>' . (int)$q[1] . '</small>' : '' ?></li><?php endforeach ?></ul>
<?php endif ?>
<p class="kilde"><?= $t('Kilder: Verdensbanken (CC BY 4.0), Wikidata (CC0), GeoNames (CC BY 4.0), CIA World Factbook, Natural Earth, world-countries (ODbL)') ?></p>
<?php elseif ($slags === 'tal'): ?>
<h1><?= $t('{0}: rangliste over verdens lande', $h) ?></h1>
<p><?= $t($f) ?>.</p>
<p><a class="knap" href="<?= $e($kort . '#kort&k=tema&t=' . $id) ?>"><?= $t('Se det på kortet') ?></a></p>
<?php if ($rang): ?>
<div class="rul"><table><thead><tr><th scope="col" class="r"><?= $t('Nr.') ?></th><th scope="col"><?= $t('Land') ?></th><th scope="col" class="r"><?= $e($h) ?></th><th scope="col" class="r"><?= $t('År') ?></th></tr></thead><tbody>
<?php foreach ($rang as [$k, $v, $y, $nr]): ?><tr><td class="r"><?= $nr ?></td><td><?= $link('land', $k, $x->navn($k)) ?></td><td class="r"><?= $e($x->vis($id, $v)) ?></td><td class="r"><?= $y ?: '' ?></td></tr>
<?php endforeach ?></tbody></table></div>
<?php else: ?><p><?= $t('Tallene er ikke hentet endnu.') ?></p><?php endif ?>
<p class="kilde"><?= $id === Atlas::FAST ? $t('Kilde: {0}', 'world-countries (ODbL)') : $t('Kilde: {0}', $x->t('Verdensbanken') . ' (CC BY 4.0)') ?></p>
<h2><?= $t('Andre ranglister') ?></h2>
<ul class="spalter"><?php foreach (Atlas::TAL as $k => $q) if ($k !== $id && $x->medTal($k)) echo '<li>', $link('tal', $k, $x->t($q[0])), '</li>'; ?></ul>
<?php elseif ($slags === 'ordbog'): ?>
<h1><?= $e($h) ?></h1>
<p><?= $t('Geografiske begreber forklaret kort. Tryk på et begreb for at se eksempler på kortet.') ?></p>
<?php foreach ($o['grupper'] as $g => $n): ?>
<h2><?= $e($n) ?></h2>
<dl class="ord"><?php foreach ($o['ord'] as $q) if ($q[1] === $g): ?><dt id="<?= $e($q[0]) ?>"><a href="<?= $e($kort . '#ord=' . $q[0]) ?>"><?= $e($q[2]) ?></a></dt><dd><?= $e($q[3]) ?></dd>
<?php endif ?></dl>
<?php endforeach ?>
<?php else: ?>
<h1><?= $t('Alle verdens lande') ?></h1>
<p><?= $t('Vælg et land og læs om hovedstad, indbyggere, areal, sprog, økonomi og nabolande.') ?> <?= $link('ordbog', '', $x->t('Fagordbog')) ?></p>
<p><a class="knap" href="<?= $e($kort) ?>"><?= $t('Åbn atlasset') ?></a></p>
<?php $del = []; foreach ($x->lande as $k => $q) $del[$q['kd']][$x->sorter($x->navn($k)) . $k] = $k;
    $orden = array_flip(['Europa', 'Asien', 'Afrika', 'Nordamerika', 'Sydamerika', 'Oceanien', 'Antarktis']);
    uksort($del, static fn($p, $q) => ($orden[$p] ?? 9) <=> ($orden[$q] ?? 9));
    foreach ($del as $n => $a): ksort($a, SORT_STRING); ?>
<h2><?= $t($n) ?></h2>
<ul class="spalter"><?php foreach ($a as $k) echo '<li>', $link('land', $k, $x->navn($k)), '</li>'; ?></ul>
<?php endforeach ?>
<h2><?= $t('Ranglister') ?></h2>
<ul class="spalter"><?php foreach (Atlas::TAL as $k => $q) if ($x->medTal($k)) echo '<li>', $link('tal', $k, $x->t($q[0])), '</li>'; ?></ul>
<?php endif ?>
</main>
<footer><?= $link('', '', $x->t('Alle lande')) ?> · <?= $link('ordbog', '', $x->t('Fagordbog')) ?> · <a href="<?= $e($kort) ?>">Atlas</a> · © Rasmus Andersen<?php if (preg_match('~^https?://~', (string)Atlas::cfg('kildekode'))): ?> · <a href="<?= $e(Atlas::cfg('kildekode')) ?>"><?= $t('Kildekode') ?></a> (AGPL 3.0)<?php endif ?></footer>
</body>
</html>
