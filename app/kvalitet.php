<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Kvalitetskontrollen: server, filer, kilder og tal. Bruges af kvalitet.php og af test/kilder-test.php.
declare(strict_types=1);
require_once __DIR__ . '/kerne.php';
require_once __DIR__ . '/indberet.php';
require_once __DIR__ . '/ejer.php';

final class Kvalitet
{
    /** Lande, hvor Verdensbanken har lavet skønnet om, eller hvor flygtninge er vendt hjem. Tallene er fra december 2026 og afløser grundtallene fra 2019 i kontrollen. */
    const FOLKETAL = ['COD' => 112832473, 'ERI' => 3607003, 'GNQ' => 1938431, 'SOM' => 19654739, 'SYR' => 25731836, 'TCD' => 21003705, 'YEM' => 41773878];

    /** Så mange lande skal der mindst være tal for. Resten af tallene skal dække 150. */
    const DAEKNING = ['SI.POV.GINI' => 120, 'SE.ADT.LITR.ZS' => 130, 'SM.POP.RHCR.EA' => 130];

    /** Et svar: [ok|adv|fejl|info, tekst, værdier til {0}, {1} …, liste]. */
    private static function r(string $trin, string $tekst, array $v = [], array $liste = []): array
    {
        return ['trin' => $trin, 'tekst' => $tekst, 'v' => array_map('strval', array_values($v)), 'liste' => array_slice(array_values($liste), 0, 40)];
    }

    private static function tal(float $n, int $d = 0): string { return number_format($n, $d, ',', '.'); }

    /** Alle kontroller: [id, gruppe, navn]. */
    public static function plan(): array
    {
        $p = [['server', 'server', 'Serverens udvidelser'], ['skriv', 'server', 'Databasen kan læses og skrives'], ['indstil', 'server', 'Dine indstillinger'], ['meldt', 'server', 'Fejl meldt af brugerne'], ['soeg', 'server', 'Søgemaskiner'],
            ['php', 'sikker', 'PHP er opdateret'], ['https', 'sikker', 'Krypteret forbindelse'], ['kodeord', 'sikker', 'Kodeord til dine sider'], ['opsaetning', 'sikker', 'Indstillinger i php.ini'], ['proxy', 'sikker', 'Proxy'], ['ansvarlig', 'sikker', 'Oplysninger om privatliv'],
            ['filer', 'filer', 'Alle filer er kommet med'], ['kort', 'filer', 'Kort og flag passer sammen'], ['sprog', 'filer', 'Oversættelsen er hel']];
        foreach (Atlas::kilder() as $k) $p[] = ['hent:' . $k['id'], 'data', $k['navn']];
        foreach (['historik' => 'Verdensbanken, kurver', 'alder' => 'Verdensbanken, aldersgrupper', 'wiki' => 'Wikipedia', 'by' => 'Wikidata, byer', 'vejr' => 'Open-Meteo, vejr', 'klima' => 'Open-Meteo, klima', 'hoejde' => 'OpenTopoData, højder', 'naerved' => 'Wikipedia, steder i nærheden',
            'vejrkort' => 'Vejrkortet', 'skaelv' => 'Jordskælv', 'vulkaner' => 'Vulkaner', 'udbrud' => 'Vulkanudbrud (NASA)', 'ugerapport' => 'Vulkanudbrud (Smithsonian)', 'dyrset' => 'GBIF, hvor dyrene er set'] as $id => $n) $p[] = ['live:' . $id, 'kilder', $n];
        foreach (['grund' => 'Kendte tal', 'antal' => 'Dækning', 'omraade' => 'Usandsynlige tal', 'spring' => 'Folketal mod grundtallene', 'sum' => 'Summer', 'alder' => 'Tallenes alder', 'fakta' => 'Fakta om landene', 'uddannelse' => 'Uddannelse', 'storbyer' => 'Verdens største byområder', 'arv' => 'Verdensarven', 'parker' => 'Nationalparkerne', 'dyr' => 'Dyrene'] as $id => $n) $p[] = ['tal:' . $id, 'tal', $n];
        return $p;
    }

    public static function koer(string $id): array
    {
        [$a, $b] = explode(':', $id, 2) + [1 => ''];
        try {
            if ($a === 'php') return self::phpAlder(PHP_VERSION, time(), DIRECTORY_SEPARATOR === '\\');
            if ($a === 'hent') return self::hentet($b);
            if ($a === 'live') { Atlas::$proev = true; try { return self::live($b); } finally { Atlas::$proev = false; } }
            if ($a === 'tal') return self::tallene($b);
            if (in_array($a, ['server', 'skriv', 'indstil', 'kodeord', 'https', 'proxy', 'opsaetning', 'ansvarlig', 'soeg', 'meldt', 'filer', 'kort', 'sprog'], true)) return self::$a();
        } catch (Throwable $e) {
            return self::r('fejl', 'Fejl: {0}', [$e->getMessage()]);
        }
        return self::r('fejl', 'Ukendt kontrol');
    }

    // ---------------------------------------------------------------- server og filer
    private static function server(): array
    {
        $m = [];
        if (PHP_VERSION_ID < 70400) $m[] = 'PHP ' . PHP_VERSION . ' < 7.4';
        foreach (['pdo_sqlite', 'mbstring'] as $u) if (!extension_loaded($u)) $m[] = $u;
        if (!extension_loaded('curl') && !(ini_get('allow_url_fopen') && extension_loaded('openssl'))) $m[] = 'curl';
        if (!is_file(__DIR__ . '/cacert.pem')) $m[] = 'app/cacert.pem';
        if ($m) return self::r('fejl', 'Der mangler noget. Se tjek.php.', [], $m);
        if ((int)date('Y') < 2026) return self::r('fejl', 'Serverens ur går forkert: {0}', [date('Y-m-d H:i')]);
        return self::r('ok', 'PHP {0}, og alt det nødvendige er slået til.', [PHP_VERSION]);
    }

    private static function skriv(): array
    {
        $db = Atlas::db();
        $n = 'proeve:' . bin2hex(random_bytes(4));
        $db->prepare('REPLACE INTO lager VALUES(?, ?, ?)')->execute([$n, time(), '1']);
        $db->prepare('DELETE FROM lager WHERE noegle = ?')->execute([$n]);
        $s = $db->query('PRAGMA quick_check')->fetchColumn();
        if ($s !== 'ok') return self::r('fejl', 'Databasen er beskadiget: {0}. Slet filen i mappen data, der begynder med atlas, så hentes alt igen.', [$s]);
        $f = Atlas::fil('atlas');
        $mb = is_file($f) ? filesize($f) / 1048576 : 0;
        return self::r($mb > 500 ? 'adv' : 'ok', 'Databasen er i orden og fylder {0} MB.', [self::tal($mb, 1)]);
    }

    private static function indstil(): array
    {
        if (!is_file(__DIR__ . '/config.php')) return self::r('adv', 'app/config.php mangler. Kopiér app/config.eksempel.php, og skriv din e-mail ved kontakt.');
        $k = trim((string)Atlas::cfg('kontakt'));
        if ($k === '') return self::r('adv', 'Skriv din e-mail eller hjemmeside ved kontakt i app/config.php. Wikipedia og Wikidata kan ellers afvise forespørgslerne.');
        if (strpos($k, '@') === false && !preg_match('~https?://|\w\.\w{2,}~', $k)) return self::r('info', 'Der står ikke en e-mail eller hjemmeside ved kontakt. Skriv en, før du lægger atlasset på internettet.');
        return self::r('ok', 'Kontakt er udfyldt.');
    }

    /** Alle udgivelsens filer med fingeraftryk. Linjeskift regnes ens, så Windows og Git ikke giver falske fejl. */
    public static function fingeraftryk(): array
    {
        $rod = dirname(__DIR__);
        $ud = [];
        $gaa = function (string $m) use (&$gaa, &$ud, $rod) {
            foreach (scandir($rod . ($m === '' ? '' : '/' . $m)) ?: [] as $f) {
                if ($f[0] === '.' && $f !== '.htaccess') continue;
                $n = $m === '' ? $f : "$m/$f";
                if (is_dir("$rod/$n")) { if ($m !== '' || in_array($f, ['app', 'assets', 'data', 'flag', 'kort', 'sprog', 'test'], true)) $gaa($n); continue; }
                if (in_array($n, ['app/config.php', 'app/config.lokal.php', 'app/filer.json'], true) || (strpos($n, 'data/') === 0 && !in_array($n, ['data/.htaccess', 'data/web.config', 'data/index.html'], true))) continue;
                if ($m === '' && !in_array($f, ['index.php', 'api.php', 'sw.php', 'tjek.php', 'kvalitet.php', 'indberetninger.php', 'leksikon.php', 'sitemap.php', 'LICENSE', 'LAES-MIG.txt', 'THIRD-PARTY-LICENSES.md', 'KVALITET.md', 'SIKKERHED.md', 'SOEGEMASKINER.md'], true)) continue;
                $t = (string)file_get_contents("$rod/$n");
                if (!preg_match('~\.(png|jpg)$~', $n)) $t = str_replace("\r\n", "\n", $t);
                $ud[$n] = substr(sha1($t), 0, 16);
            }
        };
        $gaa('');
        ksort($ud);
        return $ud;
    }

    /** Filer, som ingen må kunne hente. Kun ejeren får navnene, så browseren kan prøve at hente dem. */
    public static function private(): array
    {
        $rod = str_replace('\\', '/', (string)realpath(dirname(__DIR__))) . '/';
        $ud = [];
        foreach (['atlas', 'ejer', 'indberetninger', 'brems'] as $n) {
            $f = str_replace('\\', '/', (string)realpath(Atlas::fil($n)));
            if ($f !== '' && strpos($f, $rod) === 0) $ud[] = substr($f, strlen($rod));
        }
        return array_merge($ud, ['app/standard.php', 'app/config.php', 'app/filer.json', 'app/cacert.pem', 'test/regn-test.cjs']);
    }

    private static function kodeord(): array
    {
        $n = mb_strlen(Ejer::kodeord());
        $net = Sikker::paaNettet();
        if ($n === 0) return self::r('info', 'Der er ikke valgt et kodeord, så dine sider er kun åbne på selve serveren. Skriv et ved kvalitet i app/config.php, før du lægger atlasset på internettet.');
        return $n < 12 ? self::r($net ? 'fejl' : 'adv', 'Kodeordet er kort. Brug mindst 12 tegn.') : self::r('ok', 'Der er valgt et kodeord.');
    }

    /** Sidste dag med sikkerhedsrettelser og den ældste udgave uden de alvorlige huller, der var kendt i december 2026. Kilde: php.net */
    const PHP = ['8.2' => ['2026-12-31', 37], '8.3' => ['2027-12-31', 38], '8.4' => ['2028-12-31', 29], '8.5' => ['2029-12-31', 14], '8.6' => ['2030-12-31', 1]];

    public static function phpAlder(string $udgave, int $nu, bool $windows): array
    {
        [$a, $b, $c] = array_map('intval', explode('.', $udgave)) + [0, 0, 0];
        $g = "$a.$b";
        if (!isset(self::PHP[$g])) return version_compare($g, '8.2', '<') ? self::r('fejl', 'PHP {0} får ikke længere sikkerhedsrettelser. Skift til en nyere PHP.', [$udgave]) : self::r('ok', 'PHP {0} får stadig sikkerhedsrettelser.', [$udgave]);
        [$slut, $mindst] = self::PHP[$g];
        if ($nu > strtotime("$slut 23:59:59 UTC")) return self::r('fejl', 'PHP {0} får ikke længere sikkerhedsrettelser. Skift til en nyere PHP.', [$udgave]);
        if ($c < $mindst) return $windows ? self::r('fejl', 'PHP {0} har kendte sikkerhedshuller. Hent mindst {1}, eller den nyeste.', [$udgave, "$g.$mindst"])
            : self::r('adv', 'PHP {0} kan have kendte sikkerhedshuller. Rettet i {1}. Nogle systemer retter dem uden at skifte nummer, så spørg dit webhotel, eller opdatér systemet.', [$udgave, "$g.$mindst"]);
        if ($nu > strtotime("$slut UTC") - 90 * 86400) return self::r('adv', 'PHP {0} får kun sikkerhedsrettelser til {1}. Skift snart til en nyere PHP.', [$udgave, $slut]);
        return self::r('ok', 'PHP {0} får stadig sikkerhedsrettelser.', [$udgave]);
    }

    private static function https(): array
    {
        if (Sikker::https()) return Atlas::cfg('https') || !Sikker::paaNettet() ? self::r('ok', 'Forbindelsen er krypteret.') : self::r('info', 'Forbindelsen er krypteret. Skriv også https => true i app/config.php, så ingen kommer ind uden.');
        return Sikker::paaNettet() ? self::r('fejl', 'Atlasset er åbnet uden https. Slå et certifikat til hos dit webhotel, og skriv https => true i app/config.php.') : self::r('info', 'Atlasset er åbnet uden https. Det er i orden derhjemme, men ikke på internettet.');
    }

    private static function proxy(): array
    {
        $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
        if (empty($_SERVER['HTTP_X_FORWARDED_FOR']) && empty($_SERVER['HTTP_FORWARDED'])) return self::r('ok', 'Der er ingen proxy foran serveren.');
        return in_array($ip, (array)Atlas::cfg('proxy'), true) ? self::r('ok', 'Atlasset kender den proxy, der er foran serveren.')
            : self::r('adv', 'Der er en proxy foran serveren, så alle besøgende ligner den samme. Er det din egen, så skriv {0} ved proxy i app/config.php.', [$ip]);
    }

    private static function opsaetning(): array
    {
        $m = [];
        if (preg_match('~^(1|on|yes|true|stdout)$~i', trim((string)get_cfg_var('display_errors')))) $m[] = 'display_errors = Off';
        if (ini_get('expose_php')) $m[] = 'expose_php = Off';
        if (ini_get('allow_url_include')) $m[] = 'allow_url_include = Off';
        if (!$m) return self::r('ok', 'php.ini er sat rigtigt op.');
        return self::r(in_array('allow_url_include = Off', $m, true) ? 'fejl' : (Sikker::paaNettet() ? 'adv' : 'info'), 'php.ini kan sættes sikrere op. Atlasset slår selv fejlvisning fra, men skriv helst dette:', [], $m);
    }

    private static function soeg(): array
    {
        if (!Atlas::cfg('soegemaskiner')) return self::r('info', 'Søgemaskiner må ikke vise atlasset. Det er slået fra i app/config.php.');
        require_once __DIR__ . '/leksikon.php';
        $gemt = [$_GET, $_COOKIE];
        $x = Leksikon::paa('da');
        $n = (count($x->sider()) + 1) * count($x->sprog['liste']);
        [$_GET, $_COOKIE] = $gemt;
        if (Sikker::paaNettet() && trim((string)Atlas::cfg('adresse')) === '') return self::r('info', 'Klar med {0} sider. Skriv atlassets fulde adresse ved adresse i app/config.php, og giv søgemaskinerne adressen på sitemap.php. Se SOEGEMASKINER.md.', [(string)$n]);
        return self::r('ok', 'Klar med {0} sider til søgemaskinerne.', [(string)$n]);
    }

    private static function ansvarlig(): array
    {
        if (trim((string)Atlas::cfg('ansvarlig')) !== '') return self::r('ok', 'Siden Privatliv viser, hvem der er ansvarlig.');
        return self::r(Sikker::paaNettet() ? 'adv' : 'info', 'Skriv dit navn og din e-mail ved ansvarlig i app/config.php, før andre bruger atlasset. Det vises under Privatliv.');
    }

    private static function meldt(): array
    {
        if (!Atlas::cfg('indberet')) return self::r('ok', 'Fejlrapportering er slået fra.');
        $n = Indberet::nye();
        return $n ? self::r('info', '{0} nye venter på indberetninger.php.', [$n]) : self::r('ok', 'Der er ingen nye.');
    }

    private static function filer(): array
    {
        $l = json_decode((string)@file_get_contents(__DIR__ . '/filer.json'), true);
        if (!is_array($l)) return self::r('fejl', 'app/filer.json mangler. Pak zip-filen ud igen.');
        if ($l['version'] !== Atlas::version()) return self::r('fejl', 'Filerne er fra to forskellige versioner ({0} og {1}). Pak zip-filen ud igen.', [Atlas::version(), $l['version']]);
        $nu = self::fingeraftryk();
        $vaek = array_keys(array_diff_key($l['filer'], $nu));
        $aendret = array_keys(array_diff_assoc(array_intersect_key($l['filer'], $nu), $nu));
        $ekstra = array_filter(array_keys(array_diff_key($nu, $l['filer'])), fn($n) => strpos($n, 'sprog/') !== 0);
        if ($vaek) return self::r('fejl', '{0} filer mangler. Pak zip-filen ud igen.', [count($vaek)], array_merge($vaek, array_map(fn($n) => "≠ $n", $aendret)));
        if ($aendret) return self::r('adv', '{0} filer er ændret siden udgivelsen. Det er kun i orden, hvis du selv har rettet dem.', [count($aendret)], $aendret);
        if ($ekstra) return self::r('info', '{0} filer hører ikke til denne version og kan slettes.', [count($ekstra)], $ekstra);
        return self::r('ok', 'Alle {0} filer er de rigtige.', [count($nu)]);
    }

    private static function kort(): array
    {
        $rod = dirname(__DIR__);
        $m = [];
        $lande = Atlas::lande();
        foreach ($lande as $k => $l) {
            if (!is_file("$rod/flag/{$l['i2']}.svg")) $m[] = "$k: flag/{$l['i2']}.svg";
            if (abs($l['x']) > 180 || abs($l['y']) > 90 || trim($l['n']) === '' || trim($l['en']) === '') $m[] = "$k: kort/lande.json";
        }
        $n = 0;
        foreach (glob("$rod/kort/*.json") ?: [] as $f) { $n++; if (json_decode((string)file_get_contents($f)) === null) $m[] = 'kort/' . basename($f); }
        foreach (glob("$rod/kort/historie/*.json") ?: [] as $f) { $n++; if (json_decode((string)file_get_contents($f)) === null) $m[] = 'kort/historie/' . basename($f); }
        return $m ? self::r('fejl', '{0} fejl i kortmaterialet.', [count($m)], $m) : self::r('ok', '{0} lande har flag og position, og {1} kortfiler kan læses.', [count($lande), $n]);
    }

    private static function sprog(): array
    {
        $rod = dirname(__DIR__) . '/sprog/';
        $m = [];
        $t = 0;
        $felt = function ($s) { preg_match_all('~\{\d+\}~', $s, $x); sort($x[0]); return implode($x[0]); };
        $skab = json_decode((string)file_get_contents($rod . 'skabelon.json'), true) ?: [];
        foreach (json_decode((string)file_get_contents($rod . 'sprog.json'), true) ?: [] as $id => $x) {
            if ($id === 'da') continue;
            $d = json_decode((string)@file_get_contents("$rod$id.json"), true);
            if (!is_array($d)) { $m[] = "$id.json"; continue; }   // en tom tekst betyder, at det hedder det samme på begge sprog
            foreach ($skab as $k => $_) if (!isset($d[$k])) $m[] = "$id: $k"; elseif ($d[$k] !== '' && $felt((string)$k) !== $felt($d[$k])) $m[] = "$id {…}: $k"; else $t++;
        }
        return $m ? self::r('adv', '{0} tekster mangler eller har forkerte pladsholdere.', [count($m)], array_map(fn($s) => mb_substr($s, 0, 110), $m)) : self::r('ok', 'Alle {0} tekster er oversat.', [self::tal($t)]);
    }

    // ---------------------------------------------------------------- hentede data
    private static function hentet(string $id): array
    {
        $find = function () use ($id) { foreach (Atlas::kilder() as $k) if ($k['id'] === $id) return $k; return null; };
        $k = $find();
        if (!$k) return self::r('fejl', 'Ukendt kilde');
        if (!$k['hentet'] || $k['fejl'] !== '' || $k['hent']) $k = Atlas::opdater($id, true);
        if ($k['fejl'] !== '') return self::r($k['hentet'] ? 'adv' : 'fejl', $k['hentet'] ? 'Kunne ikke hentes: {0}. De gamle tal bruges.' : 'Kunne ikke hentes: {0}', [$k['fejl']]);
        if (!$k['hentet']) return self::r('fejl', 'Er aldrig hentet.');
        return self::r('ok', '{0} poster, hentet {1}.', [self::tal($k['antal']), date('Y-m-d H:i', $k['hentet'])]);
    }

    /** Et rigtigt svar fra hver kilde lige nu, uden om lageret. */
    private static function live(string $id): array
    {
        $kbh = ['slags' => 'p', 'navn' => '', 'en' => '', 'x' => 12.568, 'y' => 55.676, 'k' => ''];
        $adr = Atlas::cfg('adresser');
        $t = microtime(true);
        switch ($id) {
            case 'historik': $n = count(Atlas::historik('DNK', 'SP.POP.TOTL')['p']); $ok = $n >= 50; $s = '{0} år for Danmark'; break;
            case 'alder':
                $a = Atlas::alder('DNK');
                $q = array_filter($a['a']);
                $s1 = end($q);
                $n = count($q);
                $boern = ($s1[0] * array_sum(array_slice($s1[2], 0, 3)) + $s1[1] * array_sum(array_slice($s1[3], 0, 3))) / ($s1[0] + $s1[1]);
                $ok = $n >= 60 && $a['fra'] === 1960 && $s1[0] + $s1[1] > 5.7e6 && $s1[0] + $s1[1] < 6.8e6 && $boern > 11 && $boern < 20;
                $s = 'Aldersgrupper for Danmark i {0} år';
                break;
            case 'wiki': $a = Atlas::wiki(['slags' => 'land', 'k' => 'DNK', 'x' => 9.0, 'y' => 56.0, 'navn' => 'Danmark', 'en' => 'Denmark', 'hs' => 'København']); $n = mb_strlen($a['tekst']); $ok = $n > 100 && mb_strpos($a['tekst'], 'Danmark') !== false; $s = '{0} tegn om Danmark'; break;
            case 'by': $a = Atlas::by(['slags' => 'b', 'navn' => 'København', 'en' => 'Copenhagen', 'x' => 12.568, 'y' => 55.676, 'k' => 'DNK']); unset($a['hentet']); $n = count(array_filter($a)); $ok = $n >= 3; $s = '{0} oplysninger om København'; break;
            case 'vejr': $a = Atlas::vejr($kbh); $n = $a['nu']['temperature_2m']; $ok = is_numeric($n) && $n > -35 && $n < 42 && count($a['dage']['time'] ?? []) === 5; $s = '{0} °C i København'; break;
            case 'klima': $a = Atlas::klima($kbh)['m']; $n = $a[6][0]; $ok = count($a) === 12 && $n > 18 && $n < 28 && $a[0][0] < 8; $s = '{0} °C som højeste i juli i København'; break;
            // Viborg lå engang for højt i atlasset. Det må ikke ske igen.
            case 'hoejde': $n = Atlas::hoejde(['slags' => 'p', 'navn' => '', 'en' => '', 'x' => 9.402, 'y' => 56.453, 'k' => ''])['h']; $ok = $n >= 0 && $n <= 90; $s = 'Viborg ligger i {0} meters højde'; break;
            case 'naerved': $n = count(Atlas::naerved($kbh)['l']); $ok = $n >= 4; $s = '{0} artikler om steder i København'; break;
            case 'vejrkort': $a = Atlas::vejrkort(1); $n = strlen(base64_decode($a['d'])); $ok = $n === $a['b'] * $a['h'] * 6; $s = '{0} bytes'; break;
            case 'skaelv': $n = count(Atlas::skaelv('uge')['l']); $ok = $n >= 20; $s = '{0} jordskælv den seneste uge'; break;
            case 'vulkaner': $n = count(Atlas::vulkaner()['l'] ?? []); $ok = $n >= 500; $s = '{0} vulkaner'; break;
            case 'udbrud': $n = count(Atlas::hent($adr['udbrud'])['events'] ?? []); $ok = $n > 0; $s = '{0} udbrud'; break;
            case 'ugerapport': $n = preg_match_all('~vn_\d+~', Atlas::proevTekst($adr['ugerapport'])); $ok = $n > 0; $s = '{0} omtaler af vulkaner'; break;
            case 'dyrset': $b = Atlas::dyrset('loeve')['b']; $n = strlen($b[0]) + strlen($b[1]); $ok = count($b) === 2 && $n > 500; $s = '{0} tegn billede af, hvor løven er set'; break;
            default: return self::r('fejl', 'Ukendt kontrol');
        }
        $sek = microtime(true) - $t;
        $v = is_numeric($n) ? self::tal((float)$n, is_float($n + 0) ? 1 : 0) : json_encode($n);
        if (!$ok) return self::r('fejl', $s, [$v]) + ['foran' => 'Svaret ser forkert ud:'];
        return self::r($sek > 20 ? 'adv' : 'ok', $s, [$v]) + ['sek' => round($sek, 1)];
    }

    // ---------------------------------------------------------------- er tallene til at tro på?
    private static function tallene(string $id): array
    {
        $d = Atlas::start();
        $lande = Atlas::lande();
        $T = $d['tal'];
        $V = (array)$d['verden'];
        $navn = fn($k) => $lande[$k]['n'] ?? $k;
        $net = fn($kode) => array_filter($T[$kode] ?? [], fn($q) => empty($q[2]));   // kun hentede tal, ikke grundtal
        $koder = array_diff(array_keys(Atlas::TAL), [Atlas::FAST]);
        $m = [];
        switch ($id) {
            case 'grund':
                // Norge og Sverige er med, fordi arealerne engang var forkerte
                foreach ([['DNK', 42000, 44500], ['SWE', 440000, 460000], ['NOR', 320000, 390000], ['GRL', 2.1e6, 2.2e6], ['RUS', 1.6e7, 1.75e7], ['ISL', 1e5, 1.05e5]] as [$k, $a, $b]) { $v = $T[Atlas::FAST][$k][0] ?? 0; if ($v < $a || $v > $b) $m[] = $navn($k) . ', km²: ' . self::tal($v); }
                foreach ([['DNK', 5.7e6, 6.6e6], ['SWE', 1e7, 1.2e7], ['ISL', 3.4e5, 5e5], ['DEU', 7.9e7, 9e7], ['IND', 1.3e9, 1.6e9]] as [$k, $a, $b]) { $v = $T['SP.POP.TOTL'][$k][0] ?? 0; if ($v < $a || $v > $b) $m[] = $navn($k) . ': ' . self::tal($v); }
                if ($q = $net('SP.DYN.LE00.IN')) { $v = $q['DNK'][0] ?? 0; if ($v < 79 || $v > 87) $m[] = $navn('DNK') . ', ' . Atlas::TAL['SP.DYN.LE00.IN'][0] . ': ' . self::tal($v, 1); }
                if ($q = $net('NY.GDP.PCAP.CD')) { $v = $q['DNK'][0] ?? 0; if ($v < 45000 || $v > 130000) $m[] = $navn('DNK') . ', US$: ' . self::tal($v); }
                return $m ? self::r('fejl', '{0} tal, vi kender, er forkerte.', [count($m)], $m) : self::r('ok', 'Areal, folketal, levealder og BNP passer for de lande, vi kender.');
            case 'antal':
                foreach ($koder as $k) { $n = count($net($k)); if ($n < (self::DAEKNING[$k] ?? 150)) $m[] = Atlas::TAL[$k][0] . ': ' . $n; }
                return !$m ? self::r('ok', 'Alle {0} slags tal dækker mindst 150 lande. For ulighed, læsefærdighed og flygtninge er kravet lavere.', [count($koder)]) : self::r(count($m) > 5 ? 'fejl' : 'adv', '{0} slags tal dækker for få lande.', [count($m)], $m);
            case 'omraade':
                $mk = 0;
                foreach (Atlas::GRAENSER as $k => [$a, $b]) foreach ($net($k) as $l => $q) if (!is_finite($q[0]) || $q[0] < $a || $q[0] > $b) { $m[] = $navn($l) . ', ' . Atlas::TAL[$k][0] . ' ' . $q[1] . ': ' . self::tal($q[0], 2); if (!in_array($k, Atlas::KAN_SVINGE, true)) $mk++; }
                if (!$m) return self::r('ok', 'Ingen tal ligger uden for det normale.');
                if ($mk === count($m) && $mk <= 5) return self::r('info', '{0} tal hos kilden er usandsynlige. Atlasset skriver usikkert ved dem og holder dem ude af temakort og ranglister.', [$mk], $m);
                return self::r(count($m) > 25 ? 'fejl' : 'adv', '{0} tal ligger uden for det normale. Se dem efter, de kan godt være rigtige.', [count($m)], $m);
            case 'spring':
                $q = $net('SP.POP.TOTL');
                if (!$q) return self::r('fejl', 'Er aldrig hentet.');
                foreach ($q as $l => $v) {
                    [$g, $fra] = isset(self::FOLKETAL[$l]) ? [self::FOLKETAL[$l], 2025] : [$lande[$l]['bef'][0] ?? 0, 2019];
                    $x = $T['SP.POP.GROW'][$l][0] ?? 0;
                    $g *= (1 + max(-3, min(5, $x)) / 100) ** max(0, $v[1] - $fra);          // regn med landets egen vækst, så kontrollen ikke bliver gammel
                    if ($g > 100000 && abs($v[0] / $g - 1) > .3) $m[] = $navn($l) . ': ' . self::tal($g) . ' → ' . self::tal($v[0]);
                }
                return $m ? self::r(count($m) > 12 ? 'fejl' : 'adv', '{0} lande har et folketal, der er mere end 30 % ved siden af det ventede.', [count($m)], $m) : self::r('ok', 'Alle folketal ligger tæt på det ventede.');
            case 'sum':
                $q = $net('SP.POP.TOTL');
                if (!$q) return self::r('fejl', 'Er aldrig hentet.');
                $s = array_sum(array_column($q, 0));
                $w = $V['SP.POP.TOTL'][0] ?? 0;
                if (!$w || abs($s / $w - 1) > .02) $m[] = Atlas::TAL['SP.POP.TOTL'][0] . ': ' . self::tal($s) . ' ≠ ' . self::tal($w);
                foreach ($net('SL.AGR.EMPL.ZS') as $l => $a) { $b = $T['SL.IND.EMPL.ZS'][$l][0] ?? null; $c = $T['SL.SRV.EMPL.ZS'][$l][0] ?? null; if ($b !== null && $c !== null && abs($a[0] + $b + $c - 100) > 1.5) $m[] = $navn($l) . ', ' . Atlas::TAL['SL.AGR.EMPL.ZS'][0] . ' …: ' . self::tal($a[0] + $b + $c, 1) . ' %'; }
                return $m ? self::r('adv', '{0} summer går ikke op.', [count($m)], $m) : self::r('ok', 'Landene giver tilsammen {0} mio. mennesker, og det passer med tallet for hele verden.', [self::tal($s / 1e6)]);
            case 'alder':
                $aar = (int)date('Y');
                foreach ($koder as $k) { $q = array_column($net($k), 1); if (!$q) continue; sort($q); $x = $q[intdiv(count($q), 2)]; if ($x < $aar - 6) $m[] = Atlas::TAL[$k][0] . ': ' . $x; }
                foreach (Atlas::kilder() as $k) if ($k['hentet'] && time() - $k['hentet'] > 60 * 86400) $m[] = $k['navn'] . ': ' . date('Y-m-d', $k['hentet']);
                return $m ? self::r('adv', '{0} slags data er blevet gamle.', [count($m)], $m) : self::r('ok', 'De fleste tal er højst seks år gamle, og alle kilder er hentet inden for to måneder.');
            case 'fakta':
                $F = (array)$d['fakta'];
                $selv = array_keys(array_filter($lande, fn($l) => !empty($l['selv'])));
                foreach (['stat' => 170, 'reg' => 150, 'form' => 150, 'top' => 150, 'side' => 150] as $s => $min) { $n = count(array_filter($selv, fn($k) => !empty($F[$k][$s]))); if ($n < $min) $m[] = Atlas::FAKTA[$s][0] . ': ' . $n; }
                $u = array_map($navn, array_values(array_filter($selv, fn($k) => empty($F[$k]['stat']) && empty($F[$k]['reg']))));
                if ($m) return self::r('fejl', '{0} slags fakta dækker for få lande.', [count($m)], $m);
                return $u ? self::r('info', '{0} lande mangler både statsoverhoved og regeringschef i Wikidata.', [count($u)], $u) : self::r('ok', 'Alle selvstændige lande har statsoverhoved eller regeringschef.');
            case 'uddannelse':
                // En videregående uddannelse bygger oven på en gymnasial, så tallet kan ikke være højere
                $g = $net('SE.SEC.CUAT.UP.ZS');
                if (!$g) return self::r('fejl', 'Er aldrig hentet.');
                foreach ($net('SE.TER.CUAT.BA.ZS') as $l => $v) if (isset($g[$l]) && $g[$l][1] === $v[1] && $v[0] > $g[$l][0] + .5) $m[] = $navn($l) . ' ' . $v[1] . ': ' . self::tal($v[0], 1) . ' % > ' . self::tal($g[$l][0], 1) . ' %';
                $v = $net('SE.ADT.LITR.ZS')['IND'][0] ?? 0;
                if ($v < 65 || $v > 95) $m[] = $navn('IND') . ', ' . Atlas::TAL['SE.ADT.LITR.ZS'][0] . ': ' . self::tal($v, 1);
                return $m ? self::r('adv', '{0} tal om uddannelse passer ikke sammen.', [count($m)], $m) : self::r('ok', 'Tallene for læsefærdighed og uddannelse passer sammen.');
            case 'storbyer':
                $b = json_decode((string)file_get_contents(dirname(__DIR__) . '/kort/storbyer.json'), true);
                $i = array_search(2025, $b['aar'] ?? [], true);
                if ($i === false || count($b['b']) < 500) return self::r('fejl', 'Filen kort/storbyer.json kan ikke læses.');
                foreach ($b['b'] as $q) if (count($q[7]) !== count($b['aar']) || abs($q[3]) > 180 || abs($q[4]) > 85 || ($q[2] !== '' && !isset($lande[$q[2]]))) $m[] = $q[0];
                foreach (['Jakarta' => 41914, 'Dhaka' => 36585, 'Tokyo' => 33413] as $n => $t) { $q = array_values(array_filter($b['b'], fn($x) => $x[0] === $n)); if (($q[0][7][$i] ?? 0) !== $t) $m[] = $n . ': ' . self::tal($q[0][7][$i] ?? 0); }
                return $m ? self::r('fejl', '{0} storbyer har forkerte oplysninger.', [count($m)], $m) : self::r('ok', '{0} byområder, og de største har FN’s tal.', [count($b['b'])]);
            case 'arv':
            case 'parker':
                $a = $id === 'arv' ? Atlas::arv() : Atlas::parker();
                $min = $id === 'arv' ? 1000 : 1500;
                foreach ($a as $q) { [$x, $y, $n] = $id === 'arv' ? [$q['x'] ?? 999, $q['y'] ?? 999, $q['da'] ?? $q['n'] ?? $q['en'] ?? '?'] : [$q[1], $q[2], $q[3]]; if (!is_numeric($x) || abs($x) > 180 || abs($y) > 90 || ($x == 0 && $y == 0)) $m[] = (string)$n; }
                if (count($a) < $min) return self::r('fejl', 'Der er kun {0} steder. Der plejer at være mindst {1}.', [count($a), $min]);
                return $m ? self::r('adv', '{0} steder har en forkert position.', [count($m)], $m) : self::r('ok', '{0} steder, alle med position.', [self::tal(count($a))]);
            case 'dyr':
                $a = Atlas::dyr();
                foreach (Atlas::dyreliste() as $k => $n) if (empty($a[$k][1])) $m[] = $n;
                if (!$a) return self::r('fejl', 'Er aldrig hentet.');
                return $m ? self::r(count($m) > 15 ? 'fejl' : 'adv', '{0} dyr mangler billede.', [count($m)], $m) : self::r('ok', 'Alle {0} dyr har billede.', [count($a)]);
        }
        return self::r('fejl', 'Ukendt kontrol');
    }
}
