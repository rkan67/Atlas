<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Fejlrapporter fra brugerne. De ligger i deres egen database, så de ikke forsvinder, hvis atlas.sqlite slettes.
declare(strict_types=1);
require_once __DIR__ . '/sikker.php';

final class Indberet
{
    const TYPER = ['navn', 'land', 'historie', 'gammel', 'sprog', 'graense', 'mangler', 'andet'];
    const STATUS = ['ny', 'rettet', 'afvist'];
    const I_TIMEN = 15;          // fra samme afsender
    const I_DOEGNET = 300;       // fra alle tilsammen
    private static ?PDO $db = null;

    public static function fil(): string { return Atlas::fil('indberetninger'); }

    private static function db(): PDO
    {
        if (self::$db) return self::$db;
        $m = dirname(self::fil());
        if (!is_dir($m)) @mkdir($m, 0775, true);
        $db = new PDO('sqlite:' . self::fil(), null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 10]);
        $db->exec("CREATE TABLE IF NOT EXISTS rapport(nr INTEGER PRIMARY KEY AUTOINCREMENT, tid INTEGER, status TEXT DEFAULT 'ny', lukket INTEGER DEFAULT 0, type TEXT, sted TEXT, tekst TEXT, rigtigt TEXT, svar TEXT, link TEXT, sprog TEXT, version TEXT);
            CREATE TABLE IF NOT EXISTS brems(tid INTEGER, hvem TEXT);
            CREATE TABLE IF NOT EXISTS salt(s TEXT);");
        return self::$db = $db;
    }

    /** Renser en tekst: gyldig UTF-8, ingen styretegn, højst $max tegn. */
    private static function ren($s, int $max, bool $linjer = false): string
    {
        if (!is_string($s) || !mb_check_encoding($s, 'UTF-8')) return '';
        $s = str_replace(["\r\n", "\r"], "\n", $s);
        $s = preg_replace($linjer ? '~[^\P{C}\n\x{200D}]~u' : '~\p{C}+|\s+~u', $linjer ? '' : ' ', $s);
        return trim(mb_substr((string)$s, 0, $max));
    }

    /** Afsenderen kendes kun som en tilfældigt saltet kode, der slettes igen efter en time. Adressen selv gemmes ikke. */
    private static function hvem(string $ip): string
    {
        $db = self::db();
        $s = $db->query('SELECT s FROM salt')->fetchColumn();
        if (!$s) { $s = bin2hex(random_bytes(16)); $db->prepare('INSERT INTO salt VALUES(?)')->execute([$s]); }
        $b = @inet_pton($ip);
        if ($b !== false && strlen($b) === 16) $b = substr($b, 0, 8);     // et IPv6-hjem har et helt /64-net
        return substr(hash_hmac('sha256', (string)$b, (string)$s), 0, 16);
    }

    public static function modtag(array $d, string $ip): array
    {
        if (!Atlas::cfg('indberet')) throw new InvalidArgumentException('Fejlrapportering er slået fra');
        if (self::ren($d['hjemmeside'] ?? '', 50) !== '') return ['ok' => true, 'nr' => 0];      // feltet er skjult, så kun robotter udfylder det
        $type = (string)(is_string($d['type'] ?? null) ? $d['type'] : '');
        if (!in_array($type, self::TYPER, true)) throw new InvalidArgumentException('Vælg, hvad det drejer sig om.');
        $tekst = self::ren($d['tekst'] ?? '', 2000, true);
        if (mb_strlen($tekst) < 5) throw new InvalidArgumentException('Skriv, hvad der er forkert.');
        $link = is_string($d['link'] ?? null) && preg_match('~^#[\w=&%.,:;+()!*\'\~-]{1,900}$~D', $d['link']) ? $d['link'] : '';
        $r = [$type, self::ren($d['sted'] ?? '', 150), $tekst, self::ren($d['rigtigt'] ?? '', 1000, true), self::ren($d['svar'] ?? '', 120), $link, preg_match('~^[a-z]{2,3}(-\w{2,8})?$~iD', (string)(is_string($d['sprog'] ?? null) ? $d['sprog'] : '')) ? $d['sprog'] : '', Atlas::version()];
        $db = self::db();
        $nu = time();
        $db->prepare('DELETE FROM brems WHERE tid < ?')->execute([$nu - 3600]);
        $db->exec('DELETE FROM salt WHERE NOT EXISTS (SELECT 1 FROM brems)');       // en ny nøgle, når den gamle ikke bruges mere
        self::ryd();
        $q = $db->prepare('SELECT nr FROM rapport WHERE tid > ? AND type = ? AND sted = ? AND tekst = ?');
        $q->execute([$nu - 3600, $r[0], $r[1], $tekst]);
        $gl = $q->fetchColumn();
        $q->closeCursor();
        if ($gl) return ['ok' => true, 'nr' => (int)$gl];                 // sendt to gange
        $hvem = self::hvem($ip);
        $q = $db->prepare('SELECT count(*) FROM brems WHERE hvem = ?');
        $q->execute([$hvem]);
        $n = (int)$q->fetchColumn();
        $q->closeCursor();
        $q = $db->prepare('SELECT count(*) FROM rapport WHERE tid > ?');
        $q->execute([$nu - 86400]);
        $i = (int)$q->fetchColumn();
        $q->closeCursor();
        if ($n >= self::I_TIMEN || $i >= self::I_DOEGNET) throw new ForMange('Der er sendt mange indberetninger på kort tid. Prøv igen senere.');
        $db->prepare('INSERT INTO brems VALUES(?, ?)')->execute([$nu, $hvem]);
        $db->prepare('INSERT INTO rapport(tid, type, sted, tekst, rigtigt, svar, link, sprog, version) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?)')->execute(array_merge([$nu], $r));
        return ['ok' => true, 'nr' => (int)$db->lastInsertId()];
    }

    /** E-mailadressen slettes 30 dage efter, at sagen er lukket, og sagen selv efter et år. En sag, ingen har set på i et år, mister også sin adresse. */
    public static function ryd(): void
    {
        if (!is_file(self::fil())) return;
        $nu = time();
        self::db()->prepare("UPDATE rapport SET svar = '' WHERE svar <> '' AND ((status <> 'ny' AND lukket > 0 AND lukket < ?) OR tid < ?)")->execute([$nu - 30 * 86400, $nu - 365 * 86400]);
        self::db()->prepare("DELETE FROM rapport WHERE status <> 'ny' AND lukket > 0 AND lukket < ?")->execute([$nu - 365 * 86400]);
    }

    /** Antal nye. Laver ikke databasen, hvis der aldrig er kommet noget. */
    public static function nye(): int { return is_file(self::fil()) ? (int)self::db()->query("SELECT count(*) FROM rapport WHERE status = 'ny'")->fetchColumn() : 0; }

    public static function liste(): array
    {
        if (!is_file(self::fil())) return [];
        self::ryd();
        $a = self::db()->query('SELECT * FROM rapport ORDER BY nr DESC LIMIT 2000')->fetchAll();
        foreach ($a as &$x) { $x['nr'] = (int)$x['nr']; $x['tid'] = (int)$x['tid']; }
        return $a;
    }

    public static function saet(int $nr, string $status): void
    {
        if (!in_array($status, self::STATUS, true)) throw new InvalidArgumentException('Ukendt forespørgsel');
        self::db()->prepare('UPDATE rapport SET status = ?, lukket = ? WHERE nr = ?')->execute([$status, $status === 'ny' ? 0 : time(), $nr]);
    }

    public static function slet(int $nr): void { self::db()->prepare('DELETE FROM rapport WHERE nr = ?')->execute([$nr]); }

    /** Kildekodens adresse på GitHub, så en indberetning kan laves til en sag dér. */
    public static function github(): string { return preg_match('~^https://github\.com/([\w.-]+/[\w.-]+?)(\.git)?/?$~D', trim((string)Atlas::cfg('kildekode')), $m) ? 'https://github.com/' . $m[1] : ''; }
}
