<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
declare(strict_types=1);

/** Fælles funktioner: indstillinger, database og hentning fra nettet. */
final class Atlas
{
    /** Tal fra Verdensbanken: kode => [navn, enhed, decimaler, gruppe, forklaring] */
    const TAL = [
        'SP.POP.TOTL'          => ['Indbyggere', '', 0, 'Befolkning', 'Samlet folketal'],
        'EN.POP.DNST'          => ['Befolkningstæthed', 'pr. km²', 1, 'Befolkning', 'Indbyggere pr. km² landareal'],
        'SP.POP.GROW'          => ['Befolkningsvækst', '% om året', 2, 'Befolkning', 'Årlig ændring i folketallet'],
        'SP.URB.TOTL.IN.ZS'    => ['Bybefolkning', '%', 1, 'Befolkning', 'Andel af befolkningen, der bor i byer'],
        'SP.POP.0014.TO.ZS'    => ['Børn under 15 år', '%', 1, 'Befolkning', 'Andel af befolkningen under 15 år'],
        'SP.POP.65UP.TO.ZS'    => ['65 år og ældre', '%', 1, 'Befolkning', 'Andel af befolkningen, der er 65 år eller ældre'],
        'SP.URB.GROW'          => ['Byvækst', '% om året', 1, 'Befolkning', 'Årlig ændring i antallet af mennesker, der bor i byer'],
        'SM.POP.TOTL.ZS'       => ['Født i et andet land', '%', 1, 'Befolkning', 'Andel af befolkningen, der er født i et andet land. Flygtninge er talt med'],
        'SM.POP.RHCR.EA'       => ['Flygtninge', 'personer', 0, 'Befolkning', 'Flygtninge i landet under FN’s flygtningeorganisation UNHCR'],
        'SM.POP.NETM'          => ['Nettoindvandring', 'personer', 0, 'Befolkning', 'Indvandrede minus udvandrede på et år'],
        'SP.DYN.LE00.IN'       => ['Levealder', 'år', 1, 'Sundhed', 'Forventet levealder ved fødslen'],
        'SP.DYN.TFRT.IN'       => ['Børn pr. kvinde', '', 2, 'Sundhed', 'Samlet fertilitet'],
        'SH.DYN.MORT'          => ['Børnedødelighed', 'pr. 1.000', 1, 'Sundhed', 'Børn, der dør, før de fylder fem år, pr. 1.000 fødte'],
        'SH.MED.PHYS.ZS'       => ['Læger', 'pr. 1.000', 1, 'Sundhed', 'Praktiserende læger og speciallæger pr. 1.000 indbyggere'],
        'SH.H2O.BASW.ZS'       => ['Adgang til drikkevand', '%', 1, 'Sundhed', 'Andel, der kan hente vand fra en beskyttet kilde på højst 30 minutter'],
        'SE.ADT.LITR.ZS'       => ['Kan læse og skrive', '%', 1, 'Uddannelse', 'Andel over 15 år, der kan læse og skrive en kort tekst. Rige lande måler det sjældent, fordi næsten alle kan'],
        'SE.SEC.CUAT.UP.ZS'    => ['Gymnasial uddannelse', '%', 1, 'Uddannelse', 'Andel over 25 år med mindst en ungdomsuddannelse, fx gymnasium eller erhvervsuddannelse'],
        'SE.TER.CUAT.BA.ZS'    => ['Videregående uddannelse', '%', 1, 'Uddannelse', 'Andel over 25 år med mindst en bacheloruddannelse eller tilsvarende'],
        'SE.XPD.TOTL.GD.ZS'    => ['Udgifter til uddannelse', '% af BNP', 1, 'Uddannelse', 'Det offentliges udgifter til uddannelse'],
        'NY.GDP.PCAP.CD'       => ['BNP pr. indbygger', 'US$', 0, 'Økonomi', 'Bruttonationalprodukt pr. indbygger i løbende dollar'],
        'NY.GDP.MKTP.CD'       => ['BNP i alt', 'US$', 0, 'Økonomi', 'Bruttonationalprodukt i løbende dollar'],
        'NY.GDP.MKTP.KD.ZG'    => ['Økonomisk vækst', '% om året', 1, 'Økonomi', 'Årlig ændring i BNP, når prisstigninger er trukket fra'],
        'FP.CPI.TOTL.ZG'       => ['Inflation', '% om året', 1, 'Økonomi', 'Årlig stigning i forbrugerpriserne'],
        'NE.EXP.GNFS.ZS'       => ['Eksport', '% af BNP', 1, 'Økonomi', 'Eksport af varer og tjenester'],
        'SI.POV.GINI'          => ['Ulighed (Gini)', '', 1, 'Økonomi', '0 betyder, at alle har lige meget, 100 at én har det hele'],
        'SL.AGR.EMPL.ZS'       => ['Beskæftigede i landbrug', '%', 1, 'Økonomi', 'Andel af de beskæftigede i landbrug, skovbrug og fiskeri (ILO-skøn)'],
        'SL.IND.EMPL.ZS'       => ['Beskæftigede i industri', '%', 1, 'Økonomi', 'Andel af de beskæftigede i industri, minedrift og byggeri (ILO-skøn)'],
        'SL.SRV.EMPL.ZS'       => ['Beskæftigede i service', '%', 1, 'Økonomi', 'Andel af de beskæftigede i handel, transport, skoler, hospitaler og andre tjenester (ILO-skøn)'],
        'SL.UEM.TOTL.ZS'       => ['Arbejdsløshed', '%', 1, 'Økonomi', 'Andel af arbejdsstyrken (ILO-skøn)'],
        'IT.NET.USER.ZS'       => ['Internetbrugere', '%', 1, 'Økonomi', 'Andel af befolkningen, der bruger internettet'],
        'AG.SRF.TOTL.K2'       => ['Areal', 'km²', 0, 'Natur og klima', 'Samlet areal med søer og floder. Oversøiske områder er ikke talt med'],
        'AG.LND.FRST.ZS'       => ['Skov', '%', 1, 'Natur og klima', 'Andel af landarealet, der er skov'],
        'AG.LND.AGRI.ZS'       => ['Landbrugsland', '%', 1, 'Natur og klima', 'Andel af landarealet med marker, græsning og plantager'],
        'EG.FEC.RNEW.ZS'       => ['Vedvarende energi', '%', 1, 'Natur og klima', 'Andel af det endelige energiforbrug'],
        'EN.GHG.CO2.MT.CE.AR5' => ['CO₂ i alt', 'mio. ton', 1, 'Natur og klima', 'Udledning uden arealanvendelse'],
        'EN.GHG.CO2.PC.CE.AR5' => ['CO₂ pr. indbygger', 'ton', 2, 'Natur og klima', 'Udledning uden arealanvendelse'],
    ];

    /** Arealet hentes ikke: Verdensbankens tal tæller havområder med for bl.a. Norge og Canada og mangler isen på Grønland. */
    const FAST = 'AG.SRF.TOTL.K2';

    /** Fakta fra Wikidata: id => [navn, egenskab] */
    const FAKTA = [
        'stat' => ['Statsoverhoved', 'P35'],
        'reg'  => ['Regeringschef', 'P6'],
        'form' => ['Styreform', 'P122'],
        'top'  => ['Højeste punkt', 'P610'],
        'side' => ['Kørselsside', 'P1622'],
        'wiki' => ['Artikler på dansk Wikipedia', ''],
    ];

    /** Artikler på engelsk Wikipedia, der ikke hedder det samme som landet. */
    const WIKI_EN = ['GEO' => 'Georgia (country)', 'IRL' => 'Republic of Ireland', 'FSM' => 'Federated States of Micronesia', 'MAF' => 'Collectivity of Saint Martin'];

    /** Hvad et tal må ligge imellem: kode => [mindst, højst]. Uden for er ikke altid forkert, men skal ses efter. */
    const GRAENSER = [
        'SP.POP.TOTL' => [300, 1.7e9], 'EN.POP.DNST' => [0, 26000], 'SP.POP.GROW' => [-20, 20], 'SP.URB.TOTL.IN.ZS' => [5, 100],
        'SP.POP.0014.TO.ZS' => [8, 55], 'SP.POP.65UP.TO.ZS' => [.5, 42], 'SM.POP.NETM' => [-8e6, 8e6], 'SP.URB.GROW' => [-15, 20], 'SM.POP.TOTL.ZS' => [0, 100], 'SM.POP.RHCR.EA' => [0, 8e6], 'SP.DYN.LE00.IN' => [40, 90],
        'SP.DYN.TFRT.IN' => [.4, 8], 'SH.DYN.MORT' => [.5, 180], 'SH.MED.PHYS.ZS' => [0, 13], 'SH.H2O.BASW.ZS' => [25, 100],
        'NY.GDP.PCAP.CD' => [100, 350000], 'NY.GDP.MKTP.CD' => [1e6, 5e13], 'NY.GDP.MKTP.KD.ZG' => [-60, 100], 'FP.CPI.TOTL.ZG' => [-15, 1000],
        'NE.EXP.GNFS.ZS' => [0, 250], 'SI.POV.GINI' => [20, 70], 'SE.XPD.TOTL.GD.ZS' => [0, 20], 'SE.ADT.LITR.ZS' => [15, 100], 'SE.SEC.CUAT.UP.ZS' => [0, 100], 'SE.TER.CUAT.BA.ZS' => [0, 75], 'SL.AGR.EMPL.ZS' => [0, 90],
        'SL.IND.EMPL.ZS' => [0, 65], 'SL.SRV.EMPL.ZS' => [4, 100], 'SL.UEM.TOTL.ZS' => [0, 45], 'IT.NET.USER.ZS' => [0, 100],
        'AG.LND.FRST.ZS' => [0, 100], 'AG.LND.AGRI.ZS' => [0, 100], 'EG.FEC.RNEW.ZS' => [0, 100], 'EN.GHG.CO2.MT.CE.AR5' => [0, 20000], 'EN.GHG.CO2.PC.CE.AR5' => [0, 80],
    ];

    /** Her kan store udsving være rigtige, så tallene markeres ikke som usikre i atlasset. */
    const KAN_SVINGE = ['SP.POP.TOTL', 'SP.POP.GROW', 'SP.URB.GROW', 'SM.POP.NETM', 'SM.POP.RHCR.EA', 'NY.GDP.MKTP.KD.ZG', 'FP.CPI.TOTL.ZG'];

    /** Kvalitetskontrollen sætter denne, så kilderne spørges igen, og fejl ikke skjules af gamle svar. */
    public static bool $proev = false;

    /** Kaldes, lige før noget hentes på nettet for en besøgende. Se Sikker::brems(). */
    public static $brems = null;
    const STOERST = 64 * 1048576;      // største svar fra en kilde

    private static ?array $cfg = null;
    private static ?PDO $db = null;

    public static function cfg(string $n)
    {
        if (self::$cfg === null) {
            self::$cfg = require __DIR__ . '/standard.php';
            if (is_file(__DIR__ . '/config.php')) self::$cfg = array_replace_recursive(self::$cfg, require __DIR__ . '/config.php');
            if (is_file(__DIR__ . '/config.lokal.php')) {
                self::$cfg = array_replace_recursive(self::$cfg, require __DIR__ . '/config.lokal.php');
            }
        }
        return self::$cfg[$n];
    }

    /**
     * Hvor databasen ligger. I standardmappen får filerne et tilfældigt navn, så ingen kan hente dem ved at gætte adressen,
     * heller ikke på en webserver, der ikke spærrer mappen data. Har ejeren selv valgt en placering, bruges den, som den er.
     */
    public static function fil(string $n): string
    {
        $f = (string)self::cfg('database');
        $m = dirname($f);
        if ($f !== __DIR__ . '/../data/atlas.sqlite') return $n === 'atlas' ? $f : "$m/$n.sqlite";
        static $kode = null;
        if ($kode === null) {
            $find = function () use ($m): string { foreach (@scandir($m) ?: [] as $x) if (preg_match('~^(?:atlas|ejer|indberetninger|brems)-([0-9a-f]{32})\.sqlite$~D', $x, $r)) return $r[1]; return ''; };
            $kode = $find();
            if ($kode === '') {
                if (!is_dir($m)) @mkdir($m, 0775, true);
                $laas = @fopen("$m/laas.txt", 'c');       // to besøgende på én gang må ikke lave hver sin database
                if (!$laas) { $kode = null; throw new PDOException('data'); }
                flock($laas, LOCK_EX);
                $kode = $find();
                if ($kode === '') { $kode = bin2hex(random_bytes(16)); touch("$m/atlas-$kode.sqlite"); }
                fclose($laas);
            }
        }
        $ny = "$m/$n-$kode.sqlite";
        $gl = "$m/$n.sqlite";                             // fra før version 1.25
        if (is_file($gl) && (!is_file($ny) || filesize($ny) === 0) && !@rename($gl, $ny)) return is_file($gl) ? $gl : $ny;
        return $ny;
    }

    /** Hvad fremmede må se af en fejltekst: det, der står før detaljerne om serveren. */
    public static function fejlFor(string $t, bool $ejer): string
    {
        return $ejer ? $t : (string)preg_replace('~^(Ingen forbindelse|Fejl i programmet):.*$~s', '$1', $t);
    }

    public static function version(): string { return require __DIR__ . '/version.php'; }

    public static function db(): PDO
    {
        if (self::$db) return self::$db;
        $fil = self::fil('atlas');
        if (!is_dir(dirname($fil))) @mkdir(dirname($fil), 0775, true);
        $db = new PDO('sqlite:' . $fil, null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_TIMEOUT => 10,
        ]);
        $db->exec('CREATE TABLE IF NOT EXISTS tal(kode TEXT, land TEXT, vaerdi REAL, aar INTEGER, PRIMARY KEY(kode, land));
            CREATE TABLE IF NOT EXISTS fakta(slags TEXT, land TEXT, data TEXT, PRIMARY KEY(slags, land));
            CREATE TABLE IF NOT EXISTS kilder(id TEXT PRIMARY KEY, hentet INTEGER DEFAULT 0, forsoeg INTEGER DEFAULT 0, antal INTEGER DEFAULT 0, fejl TEXT DEFAULT \'\');
            CREATE TABLE IF NOT EXISTS lager(noegle TEXT PRIMARY KEY, tid INTEGER, data TEXT);');
        return self::$db = $db;
    }

    public static function lande(): array
    {
        static $l = null;
        return $l ??= json_decode((string)file_get_contents(__DIR__ . '/../kort/lande.json'), true);
    }

    public static function hent(string $url): array
    {
        $d = json_decode(self::hentTekst($url), true);
        if (!is_array($d)) throw new RuntimeException('Kilden sendte et svar, der ikke kunne læses');
        return $d;
    }

    /** Henter en adresse som tekst. Bruger cURL, hvis den findes, ellers PHP's egne streams. */
    private static function hentTekst(string $url): string
    {
        $agent = 'AtlasWeb/' . self::version() . ' (' . (self::cfg('kontakt') ?: 'privat installation') . ') PHP/' . PHP_VERSION;
        $ca = __DIR__ . '/cacert.pem';
        $tid = (int)self::cfg('timeout');
        if (function_exists('curl_init')) {
            $c = curl_init($url);
            $svar = '';
            $kun = strncmp($url, 'https:', 6) === 0 ? 'https' : 'http,https';      // en sikker kilde må ikke sende os videre til en usikker adresse eller en fil
            if (defined('CURLOPT_PROTOCOLS_STR')) curl_setopt_array($c, [CURLOPT_PROTOCOLS_STR => $kun, CURLOPT_REDIR_PROTOCOLS_STR => $kun]);
            else curl_setopt_array($c, [CURLOPT_PROTOCOLS => $kun === 'https' ? CURLPROTO_HTTPS : CURLPROTO_HTTP | CURLPROTO_HTTPS, CURLOPT_REDIR_PROTOCOLS => $kun === 'https' ? CURLPROTO_HTTPS : CURLPROTO_HTTP | CURLPROTO_HTTPS]);
            curl_setopt_array($c, [
                CURLOPT_WRITEFUNCTION => static function ($c, string $d) use (&$svar): int { if (strlen($svar) + strlen($d) > self::STOERST) return 0; $svar .= $d; return strlen($d); },
                CURLOPT_FOLLOWLOCATION => true, CURLOPT_MAXREDIRS => 3,
                CURLOPT_CONNECTTIMEOUT => 10, CURLOPT_TIMEOUT => $tid, CURLOPT_USERAGENT => $agent,
                CURLOPT_ENCODING => '', CURLOPT_CAINFO => $ca,
                CURLOPT_HTTPHEADER => ['Accept: application/json, application/xml;q=0.9, */*;q=0.5'],
            ]);
            if (curl_exec($c) === false) $svar = false;
            $kode = (int)curl_getinfo($c, CURLINFO_RESPONSE_CODE);
            $fejl = curl_error($c);
            unset($c);
        } elseif (ini_get('allow_url_fopen') && (extension_loaded('openssl') || strncmp($url, 'http:', 5) === 0)) {
            $svar = @file_get_contents($url, false, stream_context_create([
                'http' => ['max_redirects' => 3, 'timeout' => $tid, 'user_agent' => $agent, 'header' => "Accept: application/json\r\n", 'ignore_errors' => true],
                'ssl'  => ['cafile' => $ca, 'verify_peer' => true],
            ]), 0, self::STOERST);
            $kode = isset($http_response_header[0]) && preg_match('~\s(\d{3})~', $http_response_header[0], $m) ? (int)$m[1] : 0;
            $fejl = $svar === false ? 'ingen forbindelse' : '';
        } else {
            throw new RuntimeException('PHP mangler udvidelsen curl eller openssl. Slå extension=curl til i php.ini.');
        }
        if ($svar === false || $kode === 0) throw new RuntimeException('Ingen forbindelse: ' . $fejl);
        if ($kode !== 200) throw new RuntimeException('Kilden svarede med fejl ' . $kode);
        return (string)$svar;
    }

    public static function proevTekst(string $url): string { return self::hentTekst($url); }

    /** Henter via lageret. Er kilden nede, bruges den gamle udgave, hvis der er en. */
    public static function lager(string $noegle, int $alder, callable $hent): array
    {
        $q = self::db()->prepare('SELECT tid, data FROM lager WHERE noegle = ?');
        $q->execute([$noegle]);
        $gl = $q->fetch();
        $q->closeCursor();     // ellers holder læsningen databasen låst, mens der hentes fra nettet
        if (!self::$proev && $gl && time() - $gl['tid'] < $alder) return json_decode($gl['data'], true) + ['hentet' => (int)$gl['tid']];
        try {
            if (self::$brems && !self::$proev) (self::$brems)();
            $ny = $hent();
        } catch (Throwable $e) {
            if ($gl && !self::$proev) return json_decode($gl['data'], true) + ['hentet' => (int)$gl['tid'], 'gammel' => true];
            throw $e;
        }
        try {
            self::db()->prepare('REPLACE INTO lager VALUES(?, ?, ?)')->execute([$noegle, time(), json_encode($ny, JSON_UNESCAPED_UNICODE)]);
            if (random_int(1, 100) === 1) self::rydLager();
        } catch (PDOException $e) {
            // Svaret er godt nok, selv om det ikke kunne gemmes. Det hentes igen næste gang.
        }
        return $ny + ['hentet' => time()];
    }

    // ---------------------------------------------------------------- kilder

    public static function kilder(): array
    {
        $r = self::db()->query('SELECT * FROM kilder')->fetchAll();
        $har = array_column($r, null, 'id');
        $ud = [];
        $til = function (string $id, string $navn, string $fra, int $alder) use (&$ud, $har) {
            $k = $har[$id] ?? ['hentet' => 0, 'forsoeg' => 0, 'antal' => 0, 'fejl' => ''];
            $foraeldet = time() - $k['hentet'] > $alder;
            $ud[] = ['id' => $id, 'navn' => $navn, 'fra' => $fra, 'hentet' => (int)$k['hentet'], 'antal' => (int)$k['antal'],
                'fejl' => $k['fejl'], 'hent' => $foraeldet && time() - $k['forsoeg'] > 600];
        };
        $a = self::cfg('alder');
        foreach (self::TAL as $kode => $t) if ($kode !== self::FAST) $til('wb:' . $kode, $t[0], 'Verdensbanken', $a['wb']);
        foreach (self::FAKTA as $kode => $t) $til('wd:' . $kode, $t[0], 'Wikidata', $a['wd']);
        $til('arv', 'UNESCO’s verdensarv', 'Wikidata', $a['arv']);
        $til('park', 'Verdens nationalparker', 'Wikidata', $a['park']);
        $til('dyr', 'Dyrene: billeder og truethed', 'Wikidata', $a['dyr']);
        $til('kurs', 'Valutakurser', 'ExchangeRate-API', $a['kurs']);
        return $ud;
    }

    /** Opdaterer én kilde. Gamle tal røres ikke, før de nye er hentet og ser rigtige ud. */
    public static function opdater(string $id, bool $tving): array
    {
        $kilde = null;
        foreach (self::kilder() as $k) if ($k['id'] === $id) $kilde = $k;
        if (!$kilde) throw new InvalidArgumentException('Ukendt kilde');
        if (!$kilde['hent'] && !($tving && time() - $kilde['hentet'] > 600)) return $kilde;

        $db = self::db();
        $db->prepare('INSERT INTO kilder(id, forsoeg) VALUES(?, ?) ON CONFLICT(id) DO UPDATE SET forsoeg = excluded.forsoeg')->execute([$id, time()]);
        try {
            [$type, $kode] = explode(':', $id . ':');
            $antal = $type === 'wb' ? self::hentTal($kode) : ($type === 'wd' ? self::hentFakta($kode) : ($type === 'arv' ? self::hentArv() : ($type === 'park' ? self::hentParker() : ($type === 'dyr' ? self::hentDyr() : self::hentKurser()))));
            $db->prepare("UPDATE kilder SET hentet = ?, antal = ?, fejl = '' WHERE id = ?")->execute([time(), $antal, $id]);
        } catch (Throwable $e) {
            if ($db->inTransaction()) $db->rollBack();
            $db->prepare('UPDATE kilder SET fejl = ? WHERE id = ?')->execute([(get_class($e) === 'RuntimeException' ? '' : 'Fejl i programmet: ') . $e->getMessage(), $id]);
        }
        foreach (self::kilder() as $k) if ($k['id'] === $id) return $k;
        return $kilde;
    }

    private static function hentTal(string $kode): int
    {
        $d = self::hent(self::cfg('adresser')['wb'] . '/country/all/indicator/' . $kode . '?format=json&mrnev=1&per_page=400');
        if (!isset($d[1]) || !is_array($d[1])) throw new RuntimeException('Verdensbanken har ikke dette tal lige nu');
        $lande = self::lande();
        $r = [];
        foreach ($d[1] as $x) {
            $k = $x['countryiso3code'] ?? '';
            if ((isset($lande[$k]) || $k === 'WLD') && is_numeric($x['value'] ?? null)) $r[$k] = [$kode, $k, (float)$x['value'], (int)$x['date']];
        }
        if (count($r) < 50) throw new RuntimeException('Svaret så forkert ud (kun ' . count($r) . ' lande)');
        $db = self::db();
        $db->beginTransaction();
        $db->prepare('DELETE FROM tal WHERE kode = ?')->execute([$kode]);
        $q = $db->prepare('INSERT INTO tal VALUES(?, ?, ?, ?)');
        foreach ($r as $x) $q->execute($x);
        $db->commit();
        return count($r) - (isset($r['WLD']) ? 1 : 0);
    }

    private static function hentFakta(string $slags): int
    {
        if ($slags === 'wiki') {
            $s = 'SELECT ?iso ?vLabel WHERE { ?c wdt:P298 ?iso . ?a schema:about ?c ; schema:isPartOf <https://da.wikipedia.org/> ; schema:name ?vLabel }';
        } else {
            $p = self::FAKTA[$slags][1];
            $s = "SELECT ?iso ?v ?vLabel ?vEn ?h WHERE { ?c wdt:P298 ?iso ; wdt:$p ?v . FILTER NOT EXISTS { ?c wdt:P576 ?slut } " . ($slags === 'top' ? 'OPTIONAL { ?v wdt:P2044 ?h } ' : '')
               . 'OPTIONAL { ?v rdfs:label ?vEn FILTER(LANG(?vEn) = "en") } '
               . 'SERVICE wikibase:label { bd:serviceParam wikibase:language "da,mul,nb,sv,en" } }';
        }
        $d = self::hent(self::cfg('adresser')['wd'] . '?format=json&query=' . rawurlencode($s));
        $lande = self::lande();
        $r = [];
        $en = [];                                                        // de samme værdier på engelsk, i samme rækkefølge
        foreach ($d['results']['bindings'] ?? [] as $x) {
            $k = $x['iso']['value'] ?? '';
            $n = $x['vLabel']['value'] ?? '';
            if (!isset($lande[$k]) || $n === '' || preg_match('~^Q\d+$~', $n)) continue;
            if ($slags === 'top') {
                if (!isset($r[$k])) { $r[$k] = [$n]; $en[$k] = [$x['vEn']['value'] ?? $n]; }
                if (isset($x['h']['value']) && $r[$k][0] === $n && !isset($r[$k][1])) $r[$k][1] = (float)$x['h']['value'];
            } elseif (!in_array($n, $r[$k] ?? [], true) && count($r[$k] ?? []) < 3) {
                $r[$k][] = $n;
                $en[$k][] = $x['vEn']['value'] ?? $n;
            }
        }
        if (count($r) < 50) throw new RuntimeException('Svaret så forkert ud (kun ' . count($r) . ' lande)');
        $db = self::db();
        $db->beginTransaction();
        $db->prepare('DELETE FROM fakta WHERE slags IN (?, ?)')->execute([$slags, "$slags:en"]);
        $q = $db->prepare('INSERT INTO fakta VALUES(?, ?, ?)');
        foreach ($r as $k => $v) $q->execute([$slags, $k, json_encode($v, JSON_UNESCAPED_UNICODE)]);
        if (in_array($slags, ['form', 'stat', 'reg', 'top'], true)) {
            foreach ($en as $k => $v) {
                if ($slags === 'top' && isset($r[$k][1])) $v[1] = $r[$k][1];
                if ($v !== $r[$k]) $q->execute(["$slags:en", $k, json_encode($v, JSON_UNESCAPED_UNICODE)]);
            }
        }
        $db->commit();
        return count($r);
    }

    private static function hentKurser(): int
    {
        $d = self::hent(self::cfg('adresser')['kurs']);
        if (($d['result'] ?? '') !== 'success' || count($d['rates'] ?? []) < 50) throw new RuntimeException('Svaret så forkert ud');
        self::db()->prepare('REPLACE INTO lager VALUES(?, ?, ?)')->execute(['kurser', time(), json_encode(['r' => $d['rates'], 'tid' => $d['time_last_update_unix'] ?? time()])]);
        return count($d['rates']);
    }

    private static function sparql(string $s): array
    {
        $d = self::hent(self::cfg('adresser')['wd'] . '?format=json&query=' . rawurlencode($s));
        return array_map(fn($r) => array_map(fn($v) => $v['value'], $r), $d['results']['bindings'] ?? []);
    }

    /** UNESCO's verdensarv – samme forespørgsel og sammenlægning som i Delphi-udgaven. */
    private static function hentArv(): int
    {
        $rk = self::sparql('SELECT ?sted ?navn ?navnEn ?beskr ?beskrEn ?pos ?iso ?billede ?aar ?whs ?artikel ?kritL WHERE {
  ?sted p:P1435 ?st . ?st ps:P1435 wd:Q9259 .
  FILTER NOT EXISTS { ?st pq:P582 ?slut }
  OPTIONAL { ?st pq:P580 ?start } BIND(YEAR(?start) AS ?aar)
  ?sted wdt:P625 ?pos .
  OPTIONAL { ?sted wdt:P757 ?whs }
  OPTIONAL { ?sted rdfs:label ?navn FILTER(LANG(?navn) = "da") }
  OPTIONAL { ?sted rdfs:label ?navnEn FILTER(LANG(?navnEn) = "en") }
  OPTIONAL { ?sted schema:description ?beskr FILTER(LANG(?beskr) = "da") }
  OPTIONAL { ?sted schema:description ?beskrEn FILTER(LANG(?beskrEn) = "en") }
  OPTIONAL { ?sted wdt:P17 ?land . ?land wdt:P298 ?iso }
  OPTIONAL { ?sted wdt:P18 ?billede }
  OPTIONAL { ?sted wdt:P2614 ?krit . ?krit rdfs:label ?kritL FILTER(LANG(?kritL) = "en") }
  OPTIONAL { ?artikel schema:about ?sted ; schema:isPartOf <https://da.wikipedia.org/> }
}');
        $romer = ['i' => 1, 'ii' => 2, 'iii' => 3, 'iv' => 4, 'v' => 5, 'vi' => 6, 'vii' => 7, 'viii' => 8, 'ix' => 9, 'x' => 10];
        $st = [];
        foreach ($rk as $r) {
            $q = basename($r['sted']);
            if (!isset($st[$q])) {
                if (!preg_match('~\(([-\d.eE]+) ([-\d.eE]+)\)~', $r['pos'], $m) || abs((float)$m[2]) > 90) continue;
                $st[$q] = ['x' => round((float)$m[1], 4), 'y' => round((float)$m[2], 4), 'n' => '', 'en' => '', 'b' => '', 'be' => '', 'l' => [], 'img' => '', 'aar' => 0, 'whs' => '', 'w' => '', 'kr' => []];
            }
            $s = &$st[$q];
            foreach (['n' => 'navn', 'en' => 'navnEn', 'img' => 'billede', 'whs' => 'whs', 'w' => 'artikel', 'aar' => 'aar'] as $a => $b) if (!$s[$a] && !empty($r[$b])) $s[$a] = $r[$b];
            if ($s['b'] === '') $s['b'] = $r['beskr'] ?? $r['beskrEn'] ?? '';
            if ($s['be'] === '') $s['be'] = $r['beskrEn'] ?? '';
            if (!empty($r['iso']) && !in_array($r['iso'], $s['l'], true)) $s['l'][] = $r['iso'];
            if (preg_match('~\((x|ix|iv|v?i{0,3})\)\s*$~', $r['kritL'] ?? '', $m) && isset($romer[$m[1]])) $s['kr'][$romer[$m[1]]] = $m[1];
            unset($s);
        }
        // Steder med flere dele samles under UNESCO-nummeret, så hvert sted kun vises én gang.
        $ud = [];
        foreach ($st as $q => $s) {
            if ($s['n'] === '') $s['n'] = $s['en'];
            if ($s['n'] === '') continue;
            ksort($s['kr']);
            $nr = array_keys($s['kr']);
            $k = (bool)array_filter($nr, fn($i) => $i <= 6);
            $n = (bool)array_filter($nr, fn($i) => $i > 6);
            $s['t'] = $k && $n ? 'b' : ($k ? 'k' : ($n ? 'n' : 'u'));
            $s['kr'] = implode(', ', $s['kr']);
            $s['aar'] = (int)$s['aar'];
            $s['img'] = str_replace('http://', 'https://', $s['img']);
            $hoved = strpos($s['whs'], '-') === false && $s['whs'] !== '';
            $s['whs'] = explode('-', $s['whs'])[0];
            $noegle = $s['whs'] ?: $q;
            if (!isset($ud[$noegle])) { $ud[$noegle] = $s + ['h' => $hoved]; continue; }
            $g = $ud[$noegle];
            [$a, $b] = $hoved && !$g['h'] ? [$s + ['h' => true], $g] : [$g, $s];
            foreach (['aar', 'img', 'kr'] as $f) if (!$a[$f]) $a[$f] = $b[$f];
            if ($a['t'] === 'u') $a['t'] = $b['t'];
            $a['l'] = array_values(array_unique(array_merge($a['l'], $b['l'])));
            $ud[$noegle] = $a;
        }
        if (count($ud) < 500) throw new RuntimeException('Svaret så forkert ud (kun ' . count($ud) . ' steder)');
        foreach ($ud as &$s) unset($s['h']);
        unset($s);
        usort($ud, fn($a, $b) => strcoll($a['n'], $b['n']));
        self::db()->prepare('REPLACE INTO lager VALUES(?, ?, ?)')->execute(['arv', time(), json_encode($ud, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        return count($ud);
    }

    public static function arv(): array
    {
        $j = self::db()->query("SELECT data FROM lager WHERE noegle = 'arv'")->fetchColumn();
        return $j ? json_decode($j, true) : [];
    }

    /** Verdens nationalparker. Hver park gemmes som [Wikidata-nummer, længde, bredde, dansk navn, engelsk navn, lande, oprettet, km², billede, dansk artikel]. */
    private static function hentParker(): int
    {
        $rk = self::sparql('SELECT DISTINCT ?park ?pos ?da ?en ?mul ?iso ?aar ?m2 ?billede ?artikel WHERE {
  ?park wdt:P31/wdt:P279* wd:Q46169 ; wdt:P625 ?pos .
  FILTER NOT EXISTS { ?park wdt:P576 ?slut }
  OPTIONAL { ?park rdfs:label ?da FILTER(LANG(?da) = "da") }
  OPTIONAL { ?park rdfs:label ?en FILTER(LANG(?en) = "en") }
  OPTIONAL { ?park rdfs:label ?mul FILTER(LANG(?mul) = "mul") }
  OPTIONAL { ?park wdt:P17 ?land . ?land wdt:P298 ?iso }
  OPTIONAL { ?park wdt:P571 ?start BIND(YEAR(?start) AS ?aar) }
  OPTIONAL { ?park p:P2046 ?areal . ?areal a wikibase:BestRank ; psn:P2046/wikibase:quantityAmount ?m2 }
  OPTIONAL { ?park wdt:P18 ?billede }
  OPTIONAL { ?artikel schema:about ?park ; schema:isPartOf <https://da.wikipedia.org/> }
}');
        $ud = [];
        foreach ($rk as $r) {
            $q = basename($r['park']);
            if (!preg_match('~^Q\d+$~', $q)) continue;
            if (!isset($ud[$q])) {
                if (!preg_match('~^Point\(([-\d.eE]+) ([-\d.eE]+)\)~i', $r['pos'], $m) || abs((float)$m[2]) > 90 || abs((float)$m[1]) > 180) continue;
                $en = trim($r['en'] ?? $r['mul'] ?? '');
                $da = trim($r['da'] ?? '');
                if ($en === '' && $da === '') continue;
                $ud[$q] = [$q, round((float)$m[1], 3), round((float)$m[2], 3), $da ?: $en, $en ?: $da, [], 0, 0, '', 0];
            }
            $s = &$ud[$q];
            if (!empty($r['iso']) && !in_array($r['iso'], $s[5], true)) $s[5][] = $r['iso'];
            $aar = (int)($r['aar'] ?? 0);
            if ($aar >= 1700 && $aar <= (int)date('Y') && (!$s[6] || $aar < $s[6])) $s[6] = $aar;
            $km = (float)($r['m2'] ?? 0) / 1e6;
            if (!$s[7] && $km > 0 && $km < 3e6) $s[7] = $km < 10 ? round($km, 1) : (int)round($km);
            if ($s[8] === '' && !empty($r['billede'])) $s[8] = basename($r['billede']);
            if (!empty($r['artikel'])) $s[9] = 1;
            unset($s);
        }
        if (count($ud) < 800) throw new RuntimeException('Svaret så forkert ud (kun ' . count($ud) . ' steder)');
        self::db()->prepare('REPLACE INTO lager VALUES(?, ?, ?)')->execute(['parker', time(), json_encode(array_values($ud), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        return count($ud);
    }

    public static function parker(): array
    {
        $j = self::db()->query("SELECT data FROM lager WHERE noegle = 'parker'")->fetchColumn();
        return $j ? json_decode($j, true) : [];
    }

    /** Dyrene på dyrekortet: id => videnskabeligt navn, læst fra den fil, kortet selv bruger. */
    public static function dyreliste(): array
    {
        preg_match_all('~"id":"([a-z]+)"[^{}]*?"la":"([A-Za-z ]+)"~', (string)file_get_contents(__DIR__ . '/../assets/dyr.js'), $m);
        return array_combine($m[1], $m[2]);
    }

    /** Billede, truethed og dansk artikel. Gemmes som id => [Wikidata-nummer, billede, truethed, dansk artikel]. */
    private static function hentDyr(): int
    {
        $navne = self::dyreliste();
        $rk = self::sparql('SELECT DISTINCT ?navn ?dyr ?billede ?status ?artikel WHERE {
  VALUES ?navn { ' . implode(' ', array_map(fn($n) => '"' . $n . '"', array_unique($navne))) . ' }
  ?dyr wdt:P225 ?navn .
  OPTIONAL { ?dyr wdt:P18 ?billede }
  OPTIONAL { ?dyr wdt:P141 ?s . ?s rdfs:label ?status FILTER(LANG(?status) = "en") }
  OPTIONAL { ?artikel schema:about ?dyr ; schema:isPartOf <https://da.wikipedia.org/> }
}');
        $trin = ['critically' => 'CR', 'near' => 'NT', 'least' => 'LC', 'vulnerable' => 'VU', 'extinct in the wild' => 'EW', 'endangered' => 'EN'];
        $fund = [];
        foreach ($rk as $r) {
            $q = basename($r['dyr']);
            if (!preg_match('~^Q\d+$~', $q)) continue;
            $n = $r['navn'];
            $billede = empty($r['billede']) ? '' : basename($r['billede']);
            if (isset($fund[$n]) && ($fund[$n][0] !== $q ? $fund[$n][1] !== '' || $billede === '' : false)) continue;   // flere med samme navn: tag den med billede
            if (!isset($fund[$n]) || $fund[$n][0] !== $q) $fund[$n] = [$q, $billede, '', 0];
            $t = strtolower($r['status'] ?? '');
            if ($fund[$n][2] === '') foreach ($trin as $ord => $k) if ($t !== '' && strpos($t, $ord) !== false) { $fund[$n][2] = $k; break; }
            if (!empty($r['artikel'])) $fund[$n][3] = 1;
        }
        if (count($fund) < count($navne) / 2) throw new RuntimeException('Svaret så forkert ud (kun ' . count($fund) . ' steder)');
        $ud = [];
        foreach ($navne as $id => $n) if (isset($fund[$n])) $ud[$id] = $fund[$n];
        self::db()->prepare('REPLACE INTO lager VALUES(?, ?, ?)')->execute(['dyr', time(), json_encode($ud, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]);
        return count($ud);
    }

    public static function dyr(): array
    {
        $j = self::db()->query("SELECT data FROM lager WHERE noegle = 'dyr'")->fetchColumn();
        return $j ? json_decode($j, true) : [];
    }

    /** Hvor et dyr er set siden 1970 ifølge GBIF: to små billeder, den vestlige og den østlige halvkugle. */
    public static function dyrset(string $id): array
    {
        $navn = self::dyreliste()[$id] ?? null;
        if ($navn === null) throw new InvalidArgumentException('Ukendt dyr');
        return self::lager("dyrset:$id", self::cfg('alder')['dyr'], function () use ($navn) {
            $adr = self::cfg('adresser')['gbif'];
            $t = self::hent($adr . '/v1/species/match?' . http_build_query(['kingdom' => 'Animalia', 'name' => $navn]));
            $nr = (int)($t['usageKey'] ?? 0);
            if (!$nr || ($t['matchType'] ?? '') === 'HIGHERRANK') throw new RuntimeException('GBIF kender ikke dyret');
            $b = [];
            foreach ([0, 1] as $x) {
                $p = self::hentTekst($adr . "/v2/map/occurrence/density/0/$x/0@1x.png?srs=EPSG:4326&style=classic.point&taxonKey=$nr&year=1970," . date('Y') . '&basisOfRecord=HUMAN_OBSERVATION&basisOfRecord=MACHINE_OBSERVATION&basisOfRecord=OBSERVATION');
                if (strncmp($p, "\x89PNG", 4) !== 0) throw new RuntimeException('Kilden sendte et svar, der ikke kunne læses');
                $b[] = base64_encode($p);
            }
            return ['nr' => $nr, 'b' => $b];
        });
    }

    /** Byfakta fra Wikidata: find byen ud fra position og navn, og hent så detaljerne. */
    public static function by(array $s, string $valg = 'da'): array
    {
        if ($s['slags'] !== 'b') throw new InvalidArgumentException('Ikke en by');
        return self::lager(sprintf('by:%s:%.2f:%.2f', $s['en'], $s['y'], $s['x']) . ($valg === 'en' ? ':en' : ''), self::cfg('alder')['by'], function () use ($s, $valg) {
            $r = self::sparql('SELECT ?by ?bef ?navnEn ?navnDa WHERE {
  SERVICE wikibase:around { ?by wdt:P625 ?pos .
    bd:serviceParam wikibase:center "Point(' . sprintf('%F %F', $s['x'], $s['y']) . ')"^^geo:wktLiteral .
    bd:serviceParam wikibase:radius "25" . }
  ?by wdt:P1082 ?bef .
  ?by wdt:P31/wdt:P279* wd:Q486972 .
  OPTIONAL { ?by rdfs:label ?navnEn FILTER(LANG(?navnEn) = "en") }
  OPTIONAL { ?by rdfs:label ?navnDa FILTER(LANG(?navnDa) = "da") }
} ORDER BY DESC(?bef) LIMIT 40');
            $q = '';
            foreach ($r as $x) {
                foreach ([$x['navnDa'] ?? '', $x['navnEn'] ?? ''] as $n) {
                    if ($n !== '' && (mb_strtolower($n) === mb_strtolower($s['navn']) || mb_strtolower($n) === mb_strtolower($s['en']))) { $q = basename($x['by']); break 2; }
                }
            }
            if (!preg_match('~^Q\d+$~', $q)) return ['fundet' => false];
            $r = self::sparql('SELECT ?regionL ?bef ?befAar ?arealM2 ?hoejde ?borgmesterL ?grundlagt ?artikel ?web WHERE {
  VALUES ?by { wd:' . $q . ' }
  OPTIONAL { ?by p:P1082 ?bs . ?bs a wikibase:BestRank ; ps:P1082 ?bef . OPTIONAL { ?bs pq:P585 ?bd } BIND(YEAR(?bd) AS ?befAar) }
  OPTIONAL { ?by p:P2046 ?as . ?as a wikibase:BestRank ; psn:P2046/wikibase:quantityAmount ?arealM2 }
  OPTIONAL { ?by p:P2044 ?hs . ?hs a wikibase:BestRank ; psn:P2044/wikibase:quantityAmount ?hoejde }
  OPTIONAL { ?by wdt:P131 ?region }
  OPTIONAL { ?by wdt:P6 ?borgmester }
  OPTIONAL { ?by wdt:P571 ?grundlagt }
  OPTIONAL { ?artikel schema:about ?by ; schema:isPartOf <https://da.wikipedia.org/> }
  OPTIONAL { ?by wdt:P856 ?web }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "' . ($valg === 'en' ? 'en,mul,da' : 'da,mul,en') . '" . ?region rdfs:label ?regionL . ?borgmester rdfs:label ?borgmesterL . }
}');
            $u = ['fundet' => true, 'bef' => null, 'befAar' => 0, 'areal' => null, 'hoejde' => null, 'region' => '', 'borgmester' => '', 'grundlagt' => '', 'web' => ''];
            foreach ($r as $x) {
                if (isset($x['bef']) && (int)($x['befAar'] ?? 0) >= $u['befAar']) { $u['bef'] = (float)$x['bef']; $u['befAar'] = (int)($x['befAar'] ?? 0); }
                if (isset($x['arealM2'])) $u['areal'] ??= (float)$x['arealM2'] / 1e6;
                if (isset($x['hoejde'])) $u['hoejde'] ??= (float)$x['hoejde'];
                foreach (['region' => 'regionL', 'borgmester' => 'borgmesterL'] as $a => $b) if ($u[$a] === '' && !preg_match('~^Q\d+$~', $x[$b] ?? 'Q1')) $u[$a] = $x[$b];
                if ($u['web'] === '' && preg_match('~^https?://~', $x['web'] ?? '')) $u['web'] = $x['web'];
                if ($u['grundlagt'] === '' && preg_match('~^([+-]?)0*(\d+)-~', $x['grundlagt'] ?? '', $m)) $u['grundlagt'] = $m[2] . ($m[1] === '-' ? ' f.Kr.' : '');
            }
            return $u;
        });
    }

    /** Klimadiagram: gennemsnit af de seneste 10 hele år. */
    public static function klima(array $s): array
    {
        $til = (int)date('Y') - 1;
        if ((int)date('n') === 1 && (int)date('j') < 10) $til--;       // årets sidste dage er først klar lidt inde i januar
        return self::lager(sprintf('klima:%d:%.2f:%.2f', $til, $s['y'], $s['x']), 400 * 86400, function () use ($s, $til) {
            $d = self::hent(self::cfg('adresser')['klima'] . '?' . http_build_query(['latitude' => $s['y'], 'longitude' => $s['x'],
                'start_date' => ($til - 9) . '-01-01', 'end_date' => $til . '-12-31', 'timezone' => 'GMT',
                'daily' => 'temperature_2m_max,temperature_2m_min,precipitation_sum']));
            $g = $d['daily'] ?? [];
            $m = array_fill(1, 12, [0, 0, 0, 0, 0]);
            foreach ($g['time'] ?? [] as $i => $dato) {
                $k = (int)substr($dato, 5, 2);
                $h = $g['temperature_2m_max'][$i] ?? null; $l = $g['temperature_2m_min'][$i] ?? null; $n = $g['precipitation_sum'][$i] ?? null;
                if ($h !== null && $l !== null) { $m[$k][0] += $h; $m[$k][1] += $l; $m[$k][2]++; }
                if ($n !== null) { $m[$k][3] += $n; $m[$k][4]++; }
            }
            $dage = [1 => 31, 28.25, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
            $ud = [];
            foreach ($m as $k => $x) {
                if (!$x[2] || !$x[4]) throw new RuntimeException('Klimadata er ufuldstændige for dette sted');
                $ud[] = [round($x[0] / $x[2], 1), round($x[1] / $x[2], 1), round($x[3] / $x[4] * $dage[$k], 1)];
            }
            return ['m' => $ud, 'fra' => $til - 9, 'til' => $til];
        });
    }

    // ------------------------------------------------- hvad er der her?

    /** Punkter samler sig i lageret, når der klikkes meget. De ældste ryger ud, når der er over 3.000. */
    private static function rydPunkter(): void
    {
        self::db()->exec("DELETE FROM lager WHERE noegle LIKE 'punkt:%' AND noegle NOT IN (SELECT noegle FROM lager WHERE noegle LIKE 'punkt:%' ORDER BY tid DESC LIMIT 3000)");
    }

    /** Lageret må ikke kunne fyldes op udefra. De ældste opslag ryger ud først. */
    private static function rydLager(): void
    {
        self::db()->prepare("DELETE FROM lager WHERE noegle LIKE 'vejr:%' AND tid < ?")->execute([time() - 7 * 86400]);
        foreach (['vejr' => 3000, 'klima' => 5000, 'by' => 10000, 'wiki' => 10000] as $n => $max)
            self::db()->exec("DELETE FROM lager WHERE noegle LIKE '$n:%' AND noegle NOT IN (SELECT noegle FROM lager WHERE noegle LIKE '$n:%' ORDER BY tid DESC LIMIT $max)");
    }

    /** Højde eller havdybde i punktet og et tværsnit 200 km mod vest og øst (41 punkter i én forespørgsel). */
    public static function hoejde(array $s): array
    {
        return self::lager(sprintf('punkt:h2:%.3f:%.3f', $s['y'], $s['x']), self::cfg('alder')['punkt'], function () use ($s) {
            $p = [];
            for ($i = -20; $i <= 20; $i++) {
                $x = $s['x'] + $i * 10 / (111.32 * max(.05, cos(deg2rad($s['y']))));
                $x = fmod(fmod($x + 180, 360) + 360, 360) - 180;
                $p[] = sprintf('%.4F,%.4F', max(-89.99, min(89.99, $s['y'])), $x);
            }
            $d = self::hent(self::cfg('adresser')['hoejde'] . '?locations=' . implode('%7C', $p));
            $r = array_map(fn($q) => isset($q['elevation']) ? round($q['elevation']) : null, $d['results'] ?? []);
            if (count($r) !== 41 || $r[20] === null) throw new RuntimeException('Højden kendes ikke her');
            self::rydPunkter();
            return ['h' => $r[20], 'p' => $r];
        });
    }

    /** Wikipedia-artikler om steder inden for 10 km – brugerens sprog først, det andet når der er få. */
    public static function naerved(array $s, string $valg = 'da'): array
    {
        return self::lager(sprintf('punkt:w:%.2f:%.2f', $s['y'], $s['x']) . ($valg === 'en' ? ':en' : ''), self::cfg('alder')['punkt'], function () use ($s, $valg) {
            $ud = [];
            foreach ($valg === 'en' ? ['en', 'da'] : ['da', 'en'] as $i => $sprog) {
                if ($i && count($ud) >= 4) break;
                $d = self::hent(sprintf(self::cfg('adresser')['wiki'], $sprog) . '?' . http_build_query([
                    'action' => 'query', 'format' => 'json', 'formatversion' => 2, 'generator' => 'geosearch', 'ggscoord' => $s['y'] . '|' . $s['x'],
                    'ggsradius' => 10000, 'ggslimit' => 50, 'prop' => 'coordinates|description|info|pageimages', 'inprop' => 'url', 'pithumbsize' => 120, 'colimit' => 50, 'pilimit' => 50]));
                $r = [];
                foreach ($d['query']['pages'] ?? [] as $p) {
                    $c = $p['coordinates'][0] ?? null;
                    if (!$c) continue;
                    $km = hypot(($c['lon'] - $s['x']) * cos(deg2rad($s['y'])), $c['lat'] - $s['y']) * 111.2;
                    $b = $p['thumbnail']['source'] ?? '';
                    $r[] = ['n' => $p['title'], 'u' => $p['fullurl'] ?? '', 'km' => round($km, 1), 'b' => (string)($p['description'] ?? ''), 'l' => $sprog,
                        'img' => preg_match('~^https://[a-z.]+\.wikimedia\.org/~', $b) ? $b : '', 'v' => ($p['length'] ?? 0) * exp(-$km / 4)];
                }
                // De længste artikler tæt på er som regel de mest interessante.
                usort($r, fn($a, $b) => $b['v'] <=> $a['v']);
                foreach (array_slice($r, 0, 8 - count($ud)) as $q) { unset($q['v']); $ud[] = $q; }
            }
            usort($ud, fn($a, $b) => $a['km'] <=> $b['km']);
            return ['l' => $ud];
        });
    }

    // ------------------------------------------------------------ vejrkort

    /**
     * Verdensvejret fra NOAA's model GFS i et net på 1,5 grader. $n er antal 3-timers skridt fra nu.
     * Pakkes binært: temperatur (0,1 °C, 16 bit), vind øst og nord (0,5 m/s), nedbør (kvadratrodsskala) og lufttryk (hPa over 870).
     */
    public static function vejrkort(int $n): array
    {
        if ($n < 0 || $n > 40) throw new InvalidArgumentException('Uden for prognosen');
        $tid = (intdiv(time() + 5400, 10800) + $n) * 10800;
        return self::lager("vejrkort:$tid", self::cfg('alder')['vejrkort'], function () use ($tid) {
            $d = '[(' . gmdate('Y-m-d\TH:i:s\Z', $tid) . ')][0:3:360][0:3:719]';
            $f = array_map(fn($v) => $v . $d, ['tmp2m', 'ugrd10m', 'vgrd10m', 'pratesfc', 'prmslmsl']);
            $csv = self::hentTekst(self::cfg('adresser')['vejrkort'] . '?' . str_replace(['%2C', '%3A', '%28', '%29'], [',', ':', '(', ')'], rawurlencode(implode(',', $f))));
            $b = 240; $h = 121;
            $t = $u = $v = $p = $s = array_fill(0, $b * $h, null);
            $antal = 0;
            for ($l = strtok($csv, "\n"); $l !== false; $l = strtok("\n")) {
                $x = explode(',', $l);
                if (count($x) < 8 || !is_numeric($x[3]) || !is_numeric($x[4]) || !is_numeric($x[5])) continue;
                $i = (int)round((90 - (float)$x[1]) / 1.5) * $b + (int)round((float)$x[2] / 1.5) % $b;
                if ($i < 0 || $i >= $b * $h) continue;
                $t[$i] = (int)round(((float)$x[3] - 273.15) * 10);
                $u[$i] = max(-127, min(127, (int)round((float)$x[4] * 2)));
                $v[$i] = max(-127, min(127, (int)round((float)$x[5] * 2)));
                $p[$i] = is_numeric($x[6]) ? min(255, (int)round(sqrt(max(0, (float)$x[6] * 3600)) * 40)) : 0;
                $s[$i] = is_numeric(trim($x[7])) ? max(0, min(255, (int)round((float)$x[7] / 100 - 870))) : 143;
                $antal++;
            }
            if ($antal < $b * $h * .98) throw new RuntimeException("Vejrmodellen sendte for få tal ($antal)");
            $fyld = fn($a, $std) => array_map(fn($q) => $q ?? $std, $a);
            self::db()->prepare("DELETE FROM lager WHERE noegle LIKE 'vejrkort:%' AND tid < ?")->execute([time() - 86400]);
            return ['tid' => $tid, 'b' => $b, 'h' => $h, 'd' => base64_encode(pack('v*', ...array_map(fn($q) => $q & 0xFFFF, $fyld($t, 0)))
                . pack('c*', ...$fyld($u, 0)) . pack('c*', ...$fyld($v, 0)) . pack('C*', ...$fyld($p, 0)) . pack('C*', ...$fyld($s, 143)))];
        });
    }

    // ------------------------------------------------- jordskælv og vulkaner

    /** Jordskælv fra USGS: 2,5+ det seneste døgn, 4,5+ den seneste uge eller måned. */
    public static function skaelv(string $periode): array
    {
        $fil = ['dag' => '2.5_day', 'uge' => '4.5_week', 'maaned' => '4.5_month'][$periode] ?? null;
        if (!$fil) throw new InvalidArgumentException('Ukendt periode');
        return self::lager("skaelv:$periode", self::cfg('alder')['skaelv'], function () use ($fil) {
            $d = self::hent(self::cfg('adresser')['skaelv'] . $fil . '.geojson');
            if (!isset($d['features'])) throw new RuntimeException('Ingen jordskælvsdata');
            $ud = [];
            foreach ($d['features'] as $f) {
                $p = $f['properties'];
                $c = $f['geometry']['coordinates'] ?? null;
                if (($p['type'] ?? '') !== 'earthquake' || !is_numeric($p['mag'] ?? null) || !$c) continue;
                $ud[] = ['id' => $f['id'], 'm' => round($p['mag'], 1), 's' => (string)$p['place'], 't' => (int)($p['time'] / 1000), 'x' => round($c[0], 3), 'y' => round($c[1], 3),
                    'd' => round($c[2] ?? 0), 'f' => (int)($p['felt'] ?? 0), 'a' => $p['alert'] ?? '', 'ts' => (int)($p['tsunami'] ?? 0), 'u' => (string)$p['url']];
            }
            return ['l' => $ud];
        });
    }

    /** Alle vulkaner fra Smithsonian, sat sammen med dem, der er i udbrud eller uro lige nu. */
    public static function vulkaner(): array
    {
        $alle = self::lager('vulkaner', self::cfg('alder')['vulkaner'], function () {
            $d = self::hent(self::cfg('adresser')['vulkaner']);
            $ud = [];
            foreach ($d['features'] ?? [] as $f) {
                $p = $f['properties'];
                $n = $p['Volcano_Name'] ?? $p['VolcanoName'] ?? '';
                if ($n === '' || !is_numeric($p['Latitude'] ?? null) || !is_numeric($p['Longitude'] ?? null)) continue;
                $ud[] = ['nr' => (int)$p['Volcano_Number'], 'n' => $n, 'x' => (float)$p['Longitude'], 'y' => (float)$p['Latitude'], 'h' => (int)($p['Elevation'] ?? 0),
                    't' => (string)($p['Primary_Volcano_Type'] ?? ''), 'l' => (string)($p['Country'] ?? ''), 'aar' => isset($p['Last_Eruption_Year']) ? (int)$p['Last_Eruption_Year'] : null];
            }
            if (count($ud) < 500) throw new RuntimeException('Smithsonian sendte for få vulkaner');
            return ['l' => $ud];
        });
        try {
            $nu = self::lager('udbrud', self::cfg('alder')['udbrud'], function () {
                $r = [];
                $fejl = 0;
                try {
                    foreach (self::hent(self::cfg('adresser')['udbrud'])['events'] ?? [] as $e) {
                        $g = $e['geometry'] ? $e['geometry'][count($e['geometry']) - 1] : [];
                        foreach ($e['sources'] as $k) if (preg_match('~vn=(\d+)~', $k['url'], $m)) $r[$m[1]] = ['k' => 'nasa', 'd' => substr($g['date'] ?? '', 0, 10)];
                    }
                } catch (Throwable $e) { $fejl++; }
                try {
                    $x = self::hentTekst(self::cfg('adresser')['ugerapport']);
                    if (preg_match_all('~<item>(.*?)</item>~s', $x, $m)) foreach ($m[1] as $i) {
                        if (!preg_match('~vn_(\d+)~', $i, $n)) continue;
                        $ny = (bool)preg_match('~<title>[^<]*New (Eruptive )?(Activity|Unrest)~i', $i);
                        $r[$n[1]] = ['k' => 'uge', 'ny' => $ny, 'd' => preg_match('~<pubDate>([^<]+)~', $i, $q) ? date('Y-m-d', (int)strtotime($q[1])) : ''];
                    }
                } catch (Throwable $e) { $fejl++; }
                if ($fejl === 2) throw new RuntimeException('Aktive vulkaner kunne ikke hentes');
                return ['a' => $r];
            });
        } catch (Throwable $e) {
            $nu = ['a' => [], 'ukendt' => true];
        }
        return ['l' => $alle['l'], 'a' => $nu['a'] ?: new stdClass, 'ukendt' => $nu['ukendt'] ?? false];
    }

    // ------------------------------------------------------- data til siden

    public static function start(): array
    {
        $db = self::db();
        $tal = $verden = [];
        // Grundtal fra Natural Earth, så atlasset også virker, før nettet er spurgt første gang.
        foreach (self::lande() as $k => $l) {
            if ($l['bef']) {
                $tal['SP.POP.TOTL'][$k] = [$l['bef'][0], $l['bef'][1], 1];      // 1: grundtal, ikke hentet fra nettet
                if ($l['areal'] > 0) $tal['EN.POP.DNST'][$k] = [$l['bef'][0] / $l['areal'], $l['bef'][1], 1];
            }
            if ($l['bnp']) {
                $tal['NY.GDP.MKTP.CD'][$k] = [$l['bnp'][0], $l['bnp'][1], 1];
                if ($l['bef']) $tal['NY.GDP.PCAP.CD'][$k] = [$l['bnp'][0] / $l['bef'][0], $l['bnp'][1], 1];
            }
            if ($l['areal'] > 0) $tal['AG.SRF.TOTL.K2'][$k] = [$l['areal'], 0, 1];
        }
        foreach ($db->query('SELECT * FROM tal') as $x) {
            if (isset(self::TAL[$x['kode']]) && $x['kode'] !== self::FAST) {
                if ($x['land'] === 'WLD') $verden[$x['kode']] = [(float)$x['vaerdi'], (int)$x['aar']];
                else $tal[$x['kode']][$x['land']] = [(float)$x['vaerdi'], (int)$x['aar']];
            }
        }
        $fakta = [];
        foreach ($db->query('SELECT * FROM fakta') as $x) $fakta[$x['land']][$x['slags']] = json_decode($x['data'], true);
        $q = $db->query("SELECT data FROM lager WHERE noegle = 'kurser'")->fetchColumn();
        $zoner = [];
        foreach (self::lande() as $k => $l) {
            $z = $k === 'XKX' ? ['Europe/Belgrade'] : @DateTimeZone::listIdentifiers(DateTimeZone::PER_COUNTRY, strtoupper($l['i2']));
            if ($z) $zoner[$k] = $z;
        }
        $def = [];
        foreach (self::TAL as $k => $t) $def[$k] = ['n' => $t[0], 'e' => $t[1], 'd' => $t[2], 'g' => $t[3], 'f' => $t[4]] + (isset(self::GRAENSER[$k]) && !in_array($k, self::KAN_SVINGE, true) ? ['gr' => self::GRAENSER[$k]] : []);
        return ['version' => self::version(), 'kildekode' => (string)self::cfg('kildekode'), 'indberet' => (bool)self::cfg('indberet'), 'def' => $def, 'tal' => $tal, 'verden' => $verden ?: new stdClass, 'fakta' => $fakta ?: new stdClass,
            'kurser' => $q ? json_decode($q, true) : null, 'zoner' => $zoner, 'kilder' => self::kilder()];
    }

    /** Læser kun den ene linje, der er brug for – bylisterne er for store til at pakke helt ud. */
    private static function stedNr(int $nr): ?array
    {
        if ($nr < 0) return null;
        foreach (['steder', 'byer_5000', 'byer_1000'] as $navn) {
            $f = @fopen(__DIR__ . "/../kort/$navn.json", 'r');
            if (!$f) continue;
            fgets($f);                                   // første linje er kun "["
            while (($l = fgets($f)) !== false && $l[0] === '[') {
                if ($nr-- === 0) { fclose($f); return json_decode(rtrim($l, ",\r\n"), true); }
            }
            fclose($f);
        }
        return null;
    }

    /** Slår et sted op ud fra landekode eller nummer i registeret – aldrig fri tekst fra brugeren. */
    public static function sted(): array
    {
        if (isset($_GET['land'])) {
            $k = (string)$_GET['land'];
            $l = self::lande()[$k] ?? null;
            if (!$l) throw new InvalidArgumentException('Ukendt land');
            return ['slags' => 'land', 'navn' => $l['n'], 'en' => $l['en'], 'x' => $l['x'], 'y' => $l['y'], 'k' => $k, 'hs' => $l['hs'][0] ?? ''];
        }
        if (isset($_GET['lat'], $_GET['lon'])) {
            // Et frit punkt på kortet. Afrundes til cirka 100 m; vejr og artikler nøjes med cirka 1 km.
            $y = filter_var($_GET['lat'], FILTER_VALIDATE_FLOAT);
            $x = filter_var($_GET['lon'], FILTER_VALIDATE_FLOAT);
            if ($x === false || $y === false || abs($y) > 90 || abs($x) > 180) throw new InvalidArgumentException('Ugyldig position');
            return ['slags' => 'p', 'navn' => '', 'en' => '', 'x' => round($x, 3), 'y' => round($y, 3), 'k' => ''];
        }
        if (isset($_GET['rige'])) {
            $n = json_decode((string)file_get_contents(__DIR__ . '/../kort/historie/navne.json'), true)['navne'][(int)$_GET['rige']] ?? null;
            if (!$n) throw new InvalidArgumentException('Ukendt rige');
            return ['slags' => 'r', 'navn' => trim(preg_replace('~ \(.*\)$~', '', $n['n'])), 'en' => (string)$n['w'], 'x' => 0, 'y' => 0, 'k' => ''];
        }
        if (isset($_GET['vulkan'])) {
            foreach (self::vulkaner()['l'] as $v) if ($v['nr'] === (int)$_GET['vulkan']) return ['slags' => 't', 'navn' => $v['n'], 'en' => $v['n'], 'x' => $v['x'], 'y' => $v['y'], 'k' => ''];
            throw new InvalidArgumentException('Ukendt vulkan');
        }
        $s = self::stedNr((int)($_GET['sted'] ?? -1));
        if (!$s) throw new InvalidArgumentException('Ukendt sted');
        return ['slags' => $s[0], 'navn' => $s[1], 'en' => ($s[8] ?? '') ?: $s[1], 'x' => $s[2], 'y' => $s[3], 'k' => $s[4]];
    }

    public static function wiki(array $s, string $valg = 'da'): array
    {
        $titel = $s['navn'];
        if ($s['slags'] === 'r' && $s['en'] === '') return ['tekst' => ''];   // navnet er ikke entydigt nok til et opslag
        if ($s['slags'] === 'land') {
            $q = self::db()->prepare("SELECT data FROM fakta WHERE slags = 'wiki' AND land = ?");
            $q->execute([$s['k']]);
            $j = $q->fetchColumn();
            $q->closeCursor();
            if ($j) $titel = json_decode($j, true)[0];
        }
        $valg = $valg === 'en' ? 'en' : 'da';
        if ($valg === 'en') {
            // Nogle engelske landenavne er også navne på noget andet, så artiklen hedder noget længere.
            $t = $s['slags'] === 'land' ? (self::WIKI_EN[$s['k']] ?? $s['en']) : ($s['en'] ?: $titel);
            $sp = [['en', $t]];
            // Mindre byer hedder ofte »Viborg, Denmark«.
            if ($s['slags'] === 'b' && isset(self::lande()[$s['k']])) $sp[] = ['en', "$t, " . self::lande()[$s['k']]['en']];
            $sp[] = ['da', $titel];
        } else {
            $sp = [['da', $titel], ['en', $s['en']]];
        }
        $cache = "wiki:{$s['slags']}:{$s['k']}:$titel:" . round($s['x']) . ($valg === 'en' ? ':en2' : '');
        return self::lager($cache, self::cfg('alder')['wiki'], function () use ($s, $sp) {
            foreach ($sp as [$sprog, $t]) {
                if (!$t) continue;
                $d = self::hent(sprintf(self::cfg('adresser')['wiki'], $sprog) . '?' . http_build_query([
                    'action' => 'query', 'format' => 'json', 'formatversion' => 2, 'redirects' => 1, 'titles' => $t,
                    'prop' => 'extracts|pageimages|info|coordinates|pageprops', 'ppprop' => 'disambiguation',
                    'exintro' => 1, 'explaintext' => 1, 'inprop' => 'url', 'pithumbsize' => 640]));
                $p = $d['query']['pages'][0] ?? [];
                if (isset($p['missing']) || isset($p['pageprops']['disambiguation']) || trim($p['extract'] ?? '') === '') continue;
                // En by skal ligge det rigtige sted, ellers er det en anden med samme navn.
                if ($s['slags'] !== 'land' && $s['slags'] !== 'r') {
                    $c = $p['coordinates'][0] ?? null;
                    $graense = $s['slags'] === 'b' ? 1.0 : ($s['slags'] === 't' ? 1.5 : 25);
                    if ($c) {
                        $dx = abs($c['lon'] - $s['x']);
                        $dx = min($dx, 360 - $dx) * cos(deg2rad($s['y']));
                        if (hypot($dx, $c['lat'] - $s['y']) > $graense) continue;
                    } elseif ($s['slags'] === 'b' || $s['slags'] === 't' || $s['slags'] === 'i') continue;
                }
                $afsnit = array_values(array_filter(array_map('trim', explode("\n", $p['extract'])),
                    fn($a) => $a !== '' && !preg_match('~^\(?(For alternative|Se også|For andre|Denne artikel|Ikke at forveksle)~u', $a)));
                $tekst = '';
                foreach ($afsnit as $a) {
                    if ($tekst !== '' && mb_strlen($tekst . $a) > 900) break;
                    $tekst .= ($tekst === '' ? '' : "\n") . $a;
                }
                if (mb_strlen($tekst) > 1000) $tekst = preg_replace('~^(.{300,1000}[.!?])\s.*$~us', '$1', $tekst);
                $b = $p['thumbnail']['source'] ?? '';
                if (!preg_match('~^https://[a-z.]+\.wikimedia\.org/~', $b) || preg_match('~flag|coat_of_arms|locator|location|_map|kort|\.svg~i', $p['pageimage'] ?? '')) $b = '';
                return ['titel' => $p['title'], 'tekst' => $tekst, 'billede' => $b, 'url' => $p['fullurl'] ?? '', 'sprog' => $sprog];
            }
            return ['tekst' => ''];
        });
    }

    public static function historik(string $land, string $kode): array
    {
        if (!isset(self::lande()[$land]) || !isset(self::TAL[$kode]) || $kode === self::FAST) throw new InvalidArgumentException('Ukendt land eller tal');
        return self::lager("historik:$land:$kode", self::cfg('alder')['historik'], function () use ($land, $kode) {
            $d = self::hent(self::cfg('adresser')['wb'] . "/country/$land/indicator/$kode?format=json&per_page=200");
            $r = [];
            foreach ($d[1] ?? [] as $x) if (is_numeric($x['value'] ?? null)) $r[] = [(int)$x['date'], (float)$x['value']];
            usort($r, fn($a, $b) => $a[0] <=> $b[0]);
            return ['p' => $r];
        });
    }

    const ALDRE = ['0004', '0509', '1014', '1519', '2024', '2529', '3034', '3539', '4044', '4549', '5054', '5559', '6064', '6569', '7074', '7579', '80UP'];

    /** Mænd og kvinder i femårsgrupper for hvert år siden 1960 – til befolkningspyramiden. Landet kan også være WLD.
        Pakkes som {fra, a: [[mænd i alt, kvinder i alt, [mænd i % af mænd …], [kvinder i % af kvinder …]] eller null, …]}. */
    public static function alder(string $land): array
    {
        if ($land !== 'WLD' && !isset(self::lande()[$land])) throw new InvalidArgumentException('Ukendt land eller tal');
        return self::lager("alder:$land", self::cfg('alder')['historik'], function () use ($land) {
            $v = [];
            foreach (['MA', 'FE'] as $i => $koen) {
                $koder = array_merge(["SP.POP.TOTL.$koen.IN"], array_map(fn($a) => "SP.POP.$a.$koen.5Y", self::ALDRE));
                $plads = array_flip($koder);
                $d = self::hent(self::cfg('adresser')['wb'] . "/country/$land/indicator/" . implode(';', $koder) . '?source=2&format=json&per_page=5000&date=1960:' . date('Y'));
                if (isset($d[0]['message'])) throw new RuntimeException('Verdensbanken har ikke dette tal lige nu');
                foreach ($d[1] ?? [] as $x) if (is_numeric($x['value'] ?? null) && isset($plads[$x['indicator']['id'] ?? ''])) $v[(int)$x['date']][$i][$plads[$x['indicator']['id']]] = (float)$x['value'];
            }
            // Et år er kun med, når alle grupper er der og tilsammen giver 100 %
            $n = count(self::ALDRE);
            foreach ($v as $aar => $q) foreach ([0, 1] as $i) if (count($q[$i] ?? []) !== $n + 1 || abs(array_sum($q[$i]) - $q[$i][0] - 100) > 1.5) { unset($v[$aar]); break; }
            if (!$v) throw new RuntimeException('Verdensbanken har ingen aldersfordeling for dette område');
            $fra = min(array_keys($v));
            $a = [];
            for ($y = $fra; $y <= max(array_keys($v)); $y++) {
                if (!isset($v[$y])) { $a[] = null; continue; }
                $r = [];
                foreach ([0, 1] as $i) { ksort($v[$y][$i]); $r[] = array_map(fn($q) => round($q, 2), array_slice($v[$y][$i], 1)); }
                $a[] = [(int)$v[$y][0][0], (int)$v[$y][1][0], $r[0], $r[1]];
            }
            return ['fra' => $fra, 'a' => $a];
        });
    }

    /** Alle lande og alle år for ét tal – til tidsrejsen. Pakkes som {fra, l: {DNK: [v, v, null, …]}, w: [verden]}. */
    public static function rejse(string $kode): array
    {
        if (!isset(self::TAL[$kode]) || $kode === self::FAST) throw new InvalidArgumentException('Ukendt tal');
        return self::lager("rejse:$kode", self::cfg('alder')['historik'], function () use ($kode) {
            $lande = self::lande();
            $v = [];
            $antal = [];
            // Hentes i bidder på 20 år, så svarene ikke bliver for store for serveren.
            for ($fra = 1960; $fra <= (int)date('Y'); $fra += 20) {
                $til = min($fra + 19, (int)date('Y'));
                $d = self::hent(self::cfg('adresser')['wb'] . "/country/all/indicator/$kode?format=json&per_page=10000&date=$fra:$til");
                if (!isset($d[1]) && ($d[0]['total'] ?? null) !== 0) throw new RuntimeException('Verdensbanken har ikke dette tal lige nu');
                foreach ($d[1] ?? [] as $x) {
                    $k = $x['countryiso3code'] ?? '';
                    if (!is_numeric($x['value'] ?? null) || !(isset($lande[$k]) || $k === 'WLD')) continue;
                    $v[$k][(int)$x['date']] = (float)sprintf('%.5g', $x['value']);
                    $antal[(int)$x['date']] = ($antal[(int)$x['date']] ?? 0) + 1;
                }
                unset($d);
            }
            $aar = array_keys(array_filter($antal, fn($n) => $n >= 40));
            if (count($aar) < 2) throw new RuntimeException('Der er ikke tal nok til en tidsrejse');
            [$a, $b] = [min($aar), max($aar)];
            $ud = [];
            foreach ($v as $k => $r) {
                $s = [];
                for ($i = $a; $i <= $b; $i++) $s[] = $r[$i] ?? null;
                $ud[$k] = $s;
            }
            $w = $ud['WLD'] ?? null;
            unset($ud['WLD']);
            return ['fra' => $a, 'til' => $b, 'l' => $ud, 'w' => $w];
        });
    }

    public static function vejr(array $s): array
    {
        if ($s['slags'] === 'land') {
            foreach (json_decode((string)file_get_contents(__DIR__ . '/../kort/steder.json'), true) as $x) {
                if ($x[0] === 'b' && $x[4] === $s['k'] && ($x[1] === $s['hs'] || ($x[7] && empty($fundet)))) {
                    $fundet = $x;
                    if ($x[1] === $s['hs']) break;
                }
            }
            if (!empty($fundet)) [$s['navn'], $s['x'], $s['y']] = [$fundet[1], $fundet[2], $fundet[3]];
        }
        return self::lager(sprintf('vejr:%.2f:%.2f', $s['y'], $s['x']), self::cfg('alder')['vejr'], function () use ($s) {
            $d = self::hent(self::cfg('adresser')['vejr'] . '?' . http_build_query([
                'latitude' => $s['y'], 'longitude' => $s['x'], 'timezone' => 'auto', 'forecast_days' => 5, 'wind_speed_unit' => 'ms',
                'current' => 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day',
                'daily' => 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset']));
            if (!isset($d['current']['temperature_2m'])) throw new RuntimeException('Ingen vejrdata');
            return ['sted' => $s['navn'], 'nu' => $d['current'], 'dage' => $d['daily'] ?? null, 'zone' => $d['timezone'] ?? ''];
        });
    }
}
