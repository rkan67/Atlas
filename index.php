<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
require __DIR__ . '/app/ejer.php';
$v = require __DIR__ . '/app/version.php';
require_once __DIR__ . '/app/seo.php';
$sprog = atlas_sprog();
if (($_GET['lang'] ?? null) === $sprog['id']) setcookie('atlas_sprog', $sprog['id'], ['expires'=>time()+31536000,'samesite'=>'Lax']);
Sikker::hoveder('atlas', ($_GET['kvalitet'] ?? '') === '1' && Ejer::er());     // selvtesten må lidt mere, men kun hos ejeren
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');   // siden er forskellig fra sprog til sprog
header('Vary: Cookie');
$leks = 'leksikon.php' . ($sprog['id'] === 'da' ? '' : '?lang=' . $sprog['id']);
?>
<!DOCTYPE html>
<html lang="<?= atlas_e($sprog['id']) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<?php $o = static fn(string $s): string => ($sprog['tekster'][$s] ?? '') ?: $s; $titel = 'Atlas – ' . $o('verdenskort med lande, klima, historie og statistik');
echo Seo::hoved($titel, $o('Gratis verdensatlas på nettet. Fysiske, politiske og historiske kort, klima, vejr, dyr, nationalparker og friske tal om alle verdens lande.'), Seo::forside($sprog), $sprog, true, [
    ['@type' => 'WebSite', 'name' => 'Atlas', 'url' => Seo::base(), 'inLanguage' => array_map('strval', array_keys($sprog['liste']))],
    ['@type' => 'WebApplication', 'name' => 'Atlas', 'url' => Seo::base() . Seo::forside($sprog)[$sprog['id']], 'applicationCategory' => 'EducationalApplication', 'operatingSystem' => 'Web', 'isAccessibleForFree' => true, 'offers' => ['@type' => 'Offer', 'price' => 0, 'priceCurrency' => 'DKK'], 'author' => ['@type' => 'Person', 'name' => 'Rasmus Andersen']]]); ?>
<link rel="icon" href="assets/ikon.svg" type="image/svg+xml">
<link rel="stylesheet" href="assets/stil.css?v=<?= $v ?>">
</head>
<body>
<header>
  <h1><img src="assets/ikon.svg" alt="" width="26" height="26"><?= atlas_t('Atlas', $sprog) ?></h1>
  <div class="soeg"><input id="soeg" type="search" placeholder="<?= atlas_t('Søg i atlasset', $sprog) ?>" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="forslag" aria-label="<?= atlas_t('Søg i atlasset', $sprog) ?>"><div id="forslag" role="listbox" hidden></div></div>
  <select id="sprogvalg" aria-label="<?= atlas_t('Sprog', $sprog) ?>">
    <?php foreach ($sprog['liste'] as $id => $info): ?>
    <option value="<?= atlas_e($id) ?>"<?= $id === $sprog['id'] ? ' selected' : '' ?>><?= atlas_e($info['navn']) ?></option>
    <?php endforeach; ?>
  </select>
  <nav id="menu">
    <div class="mg"><button class="mk" aria-expanded="false" aria-haspopup="true"><?= atlas_t('Lande', $sprog) ?></button><div class="mu" hidden><button data-vis="dagens"><?= atlas_t('Dagens land', $sprog) ?><kbd>T</kbd></button><button data-vis="rang"><?= atlas_t('Rangliste', $sprog) ?><kbd>R</kbd></button><button data-vis="sammen"><?= atlas_t('Sammenlign', $sprog) ?><kbd>K</kbd></button></div></div>
    <div class="mg"><button class="mk" aria-expanded="false" aria-haspopup="true"><?= atlas_t('Find', $sprog) ?></button><div class="mu" hidden><button data-vis="ordbog"><?= atlas_t('Fagordbog', $sprog) ?></button><a href="<?= $leks ?>"><?= atlas_t('Leksikon', $sprog) ?></a><button data-vis="register"><?= atlas_t('Register', $sprog) ?><kbd>N</kbd></button><button data-vis="senest"><?= atlas_t('Senest besøgte', $sprog) ?><kbd>Y</kbd></button><button data-vis="her"><?= atlas_t('Hvad er her?', $sprog) ?><kbd>X</kbd></button></div></div>
    <div class="mg"><button class="mk" aria-expanded="false" aria-haspopup="true"><?= atlas_t('Oplev', $sprog) ?></button><div class="mu" hidden><button data-vis="quiz"><?= atlas_t('Quiz', $sprog) ?><kbd>Q</kbd></button><button data-vis="klassikere"><?= atlas_t('Klassikere', $sprog) ?></button><button data-vis="flagtavle"><?= atlas_t('Flagtavlen', $sprog) ?><kbd>F</kbd></button><button data-vis="kultur"><?= atlas_t('Kulturgeografi', $sprog) ?></button><button data-vis="erhverv"><?= atlas_t('Erhvervskort', $sprog) ?><kbd>9</kbd></button><button data-vis="dyr"><?= atlas_t('Dyrenes udbredelse', $sprog) ?></button><button data-vis="park"><?= atlas_t('Nationalparker', $sprog) ?></button><button data-vis="rejser"><?= atlas_t('Opdagelsesrejser', $sprog) ?><kbd>U</kbd></button><button data-vis="krig"><?= atlas_t('Felttog og fronter', $sprog) ?><kbd>A</kbd></button><button data-vis="tavle"><?= atlas_t('Bjerge og floder', $sprog) ?><kbd>B</kbd></button><button data-vis="jorden"><?= atlas_t('Jordens opbygning', $sprog) ?><kbd>I</kbd></button></div></div>
    <button data-vis="mine"><?= atlas_t('Mine steder', $sprog) ?></button>
    <div class="mg"><button class="mk" aria-expanded="false" aria-haspopup="true"><?= atlas_t('Værktøj', $sprog) ?></button><div class="mu" hidden><button data-vis="maal"><?= atlas_t('Mål afstand', $sprog) ?><kbd>D</kbd></button><button data-vis="del"><?= atlas_t('Del eller gem kortet', $sprog) ?><kbd>P</kbd></button><button data-vis="data"><?= atlas_t('Data', $sprog) ?></button><button data-vis="meld"><?= atlas_t('Rapportér en fejl', $sprog) ?></button></div></div>
    <button data-vis="hjaelp"><?= atlas_t('Hjælp', $sprog) ?></button>
  </nav>
</header>
<main>
  <div id="ramme">
    <canvas id="kort" tabindex="0" role="application" aria-label="<?= atlas_t('Verdenskort. Piletaster flytter, plus og minus zoomer, og Enter fortæller, hvad der er midt på kortet.', $sprog) ?>"></canvas>
    <canvas id="vind" aria-hidden="true"></canvas><div id="sigte" aria-hidden="true"></div><div id="sige" class="sr" role="status"></div>
    <div id="styring">
      <div class="seg" id="stil" role="group" aria-label="<?= atlas_t('Korttype', $sprog) ?>"><button data-stil="fysisk"><?= atlas_t('Fysisk', $sprog) ?></button><button data-stil="politisk"><?= atlas_t('Politisk', $sprog) ?></button><button data-stil="tema"><?= atlas_t('Tema', $sprog) ?></button><button data-stil="klima"><?= atlas_t('Klima', $sprog) ?></button><button data-stil="historisk"><?= atlas_t('Historisk', $sprog) ?></button></div>
      <select id="kvalg" aria-label="<?= atlas_t('Klimakort', $sprog) ?>" hidden><option value="klima"><?= atlas_t('Klimazoner', $sprog) ?></option><option value="plante"><?= atlas_t('Plantebælter', $sprog) ?></option></select>
      <select id="tema" aria-label="<?= atlas_t('Temakort', $sprog) ?>" hidden></select>
      <button id="rejs" class="kn" aria-pressed="false" hidden><?= atlas_t('Tidsrejse', $sprog) ?></button>
      <select id="del" aria-label="<?= atlas_t('Verdensdel', $sprog) ?>"></select>
      <button id="globus" class="kn" aria-pressed="false"><?= atlas_t('Globus', $sprog) ?></button>
      <details id="lagboks"><summary><?= atlas_t('Lag', $sprog) ?><b id="lagtal" hidden></b></summary><div>
        <p class="lh"><?= atlas_t('Vis på kortet', $sprog) ?></p><div id="lagvis"><button id="dag" class="kn" aria-pressed="false"><?= atlas_t('Dag og nat', $sprog) ?></button><button id="vejr" class="kn" aria-pressed="false"><?= atlas_t('Vejrkort', $sprog) ?></button><button id="tid" class="kn" aria-pressed="false"><?= atlas_t('Tidszoner', $sprog) ?></button><button id="stroem" class="kn" aria-pressed="false"><?= atlas_t('Havstrømme', $sprog) ?></button><button id="uro" class="kn" aria-pressed="false"><?= atlas_t('Jordskælv og vulkaner', $sprog) ?></button></div><p class="lh"><?= atlas_t('Detaljer', $sprog) ?></p>
        <label><input type="checkbox" data-lag="byer"><?= atlas_t('Byer', $sprog) ?></label><label class="niv"><?= atlas_t('Hvor mange byer', $sprog) ?><select id="niveau"><option value="0"><?= atlas_t('Få, kun de største', $sprog) ?></option><option value="15000"><?= atlas_t('Over 15.000 indbyggere', $sprog) ?></option><option value="5000"><?= atlas_t('Over 5.000 indbyggere', $sprog) ?></option><option value="1000"><?= atlas_t('Over 1.000 indbyggere', $sprog) ?></option></select></label><label><input type="checkbox" data-lag="vand"><?= atlas_t('Floder og søer', $sprog) ?></label><label><input type="checkbox" data-lag="natur"><?= atlas_t('Have og bjerge', $sprog) ?></label><label><input type="checkbox" data-lag="net"><?= atlas_t('Gradnet', $sprog) ?></label><label><input type="checkbox" data-lag="arv"><?= atlas_t('Verdensarv', $sprog) ?></label><label><input type="checkbox" data-lag="park"><?= atlas_t('Nationalparker', $sprog) ?></label></div></details>
    </div>
    <div id="overskrift" hidden></div>
    <div id="zoom"><button id="ind" aria-label="<?= atlas_t('Zoom ind', $sprog) ?>">+</button><button id="ud" aria-label="<?= atlas_t('Zoom ud', $sprog) ?>">−</button><button id="hele" aria-label="<?= atlas_t('Vis hele verden', $sprog) ?>" title="<?= atlas_t('Hele verden (Home)', $sprog) ?>">⌂</button><button id="del1" aria-label="<?= atlas_t('Del eller gem kortet', $sprog) ?>" title="<?= atlas_t('Del eller gem kortet (P)', $sprog) ?>"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M5 12v8h14v-8"/></svg></button></div>
    <div id="forklaring" hidden></div><div id="linkbanner" hidden></div>
    <div id="hoejre"><div id="maalboks" hidden></div><div id="dagboks" hidden></div></div>
    <div id="vejrboks" class="bund" hidden><button id="wspil" class="knap h"><?= atlas_t('Afspil', $sprog) ?></button><div><output id="wtid"></output></div><input id="wskyd" type="range" min="0" max="40" step="1" value="0" aria-label="<?= atlas_t('Tidspunkt i prognosen', $sprog) ?>"><button id="wluk" class="knap"><?= atlas_t('Afslut', $sprog) ?></button></div>
    <div id="histboks" class="bund" hidden><button id="hspil" class="knap h"><?= atlas_t('Afspil', $sprog) ?></button><div><output id="haar"></output></div><button id="hfoer" class="knap" aria-label="<?= atlas_t('Forrige kort', $sprog) ?>">‹</button><input id="hskyd" type="range" min="0" step="1" aria-label="<?= atlas_t('Årstal', $sprog) ?>"><button id="hnaeste" class="knap" aria-label="<?= atlas_t('Næste kort', $sprog) ?>">›</button></div>
    <div id="rejseboks" class="bund" hidden><button id="rspil" class="knap h"><?= atlas_t('Afspil', $sprog) ?></button><div><output id="raar"></output><span id="rverden"></span></div><input id="rskyd" type="range" step="1" aria-label="<?= atlas_t('Årstal', $sprog) ?>"><select id="rfart" aria-label="<?= atlas_t('Hastighed', $sprog) ?>"><option value="600"><?= atlas_t('Langsom', $sprog) ?></option><option value="300" selected><?= atlas_t('Normal', $sprog) ?></option><option value="130"><?= atlas_t('Hurtig', $sprog) ?></option></select><button id="rluk" class="knap"><?= atlas_t('Afslut', $sprog) ?></button></div>
    <div id="skilt" hidden></div>
    <div id="fod"><span id="pos"></span><span id="maalestok"><i></i><b></b></span><button id="status" data-vis="data"></button><button class="meldk" data-vis="meld"><?= atlas_t('Rapportér en fejl', $sprog) ?></button></div>
  </div>
  <aside id="panel" hidden aria-label="<?= atlas_t('Opslag', $sprog) ?>"><button id="luk" aria-label="<?= atlas_t('Luk panelet', $sprog) ?>">×</button><div id="indhold"></div><div id="pfod"><button class="meldk" data-vis="meld"><?= atlas_t('Rapportér en fejl', $sprog) ?></button></div></aside>
</main>
<dialog id="vindue"></dialog>
<noscript><p><?= atlas_t('Kortet kræver JavaScript. Leksikonet kan læses uden.', $sprog) ?> <a href="<?= $leks ?>"><?= atlas_t('Alle verdens lande', $sprog) ?></a></p></noscript>
<script nonce="<?= Sikker::nonce() ?>">window.VERSION = '<?= $v ?>';</script>
<script nonce="<?= Sikker::nonce() ?>">window.ATLAS_SPROG = <?= json_encode(['id'=>$sprog['id'],'locale'=>$sprog['locale'],'tekster'=>(object)$sprog['tekster']], JSON_HEX_TAG|JSON_HEX_AMP|JSON_HEX_APOS|JSON_HEX_QUOT|JSON_INVALID_UTF8_SUBSTITUTE) ?>;</script>
<script src="assets/sprog.js?v=<?= $v ?>"></script>
<script nonce="<?= Sikker::nonce() ?>">document.getElementById('sprogvalg').onchange = e => AtlasSprog.skift(e.target.value);</script>
<script src="assets/geo.js?v=<?= $v ?>"></script>
<script src="assets/regn.js?v=<?= $v ?>"></script>
<script src="assets/kort.js?v=<?= $v ?>"></script>
<script src="assets/hjaelp.js?v=<?= $v ?>"></script>
<script src="assets/mine.js?v=<?= $v ?>"></script>
<script src="assets/historie.js?v=<?= $v ?>"></script>
<script src="assets/klassisk.js?v=<?= $v ?>"></script>
<script src="assets/alliancer.js?v=<?= $v ?>"></script>
<script src="assets/rejser.js?v=<?= $v ?>"></script>
<script src="assets/krige.js?v=<?= $v ?>"></script>
<script src="assets/erhverv.js?v=<?= $v ?>"></script>
<script src="assets/parker.js?v=<?= $v ?>"></script>
<script src="assets/dyr.js?v=<?= $v ?>"></script>
<script src="assets/ordbog.js?v=<?= $v ?>"></script>
<?php // Programmet. Rækkefølgen betyder noget: app.js starter atlasset og skal stå sidst.
foreach (['faelles', 'grafer', 'opslag', 'soegning', 'tabeller', 'tema', 'klassikere', 'jorden', 'tid', 'uro', 'historisk', 'vejrkort', 'her', 'steder', 'data', 'offline', 'quiz', 'krige', 'erhverv', 'parker', 'dyreliv', 'kultur', 'sprogrel', 'ordbog', 'senest', 'del', 'meld'] as $del): ?>
<script src="assets/app/<?= $del ?>.js?v=<?= $v ?>"></script>
<?php endforeach ?>
<script src="assets/app.js?v=<?= $v ?>"></script>
</body>
</html>
