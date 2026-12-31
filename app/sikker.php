<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Sikkerhed for alle sider: overskrifter til browseren, https, hvem der spørger, og bremsen mod misbrug. Se SIKKERHED.md.
declare(strict_types=1);
ini_set('display_errors', '0');          // fejl må aldrig vise filnavne og indstillinger til fremmede
error_reporting(E_ALL);
if (!headers_sent()) header_remove('X-Powered-By');
require_once __DIR__ . '/kerne.php';

class ForMange extends RuntimeException {}

final class Sikker
{
    private static ?string $nonce = null;

    /** Kodeordet til sidens egne scripts. Kun scripts med det rigtige kodeord må køre, og det er nyt hver gang. */
    public static function nonce(): string { return self::$nonce ??= bin2hex(random_bytes(16)); }

    /** Er forbindelsen krypteret? En proxy foran serveren fortæller det i X-Forwarded-Proto. */
    public static function https(): bool
    {
        $h = strtolower((string)($_SERVER['HTTPS'] ?? ''));
        return ($h !== '' && $h !== 'off') || (string)($_SERVER['SERVER_PORT'] ?? '') === '443'
            || strtolower(trim(explode(',', (string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''))[0])) === 'https';
    }

    /** Navnet i adresselinjen uden port. Tomt, hvis det ikke ligner et navn. */
    public static function vaert(): string
    {
        return preg_match('~^(\[[0-9a-f:.]+\]|[a-z0-9._-]+)(:\d+)?$~iD', (string)($_SERVER['HTTP_HOST'] ?? ''), $m) ? strtolower($m[1]) : '';
    }

    /** Ligger atlasset på internettet? Nej, når navnet hører til maskinen selv eller netværket derhjemme. */
    public static function paaNettet(): bool
    {
        $v = trim(self::vaert(), '[]');
        if (filter_var($v, FILTER_VALIDATE_IP)) return (bool)filter_var($v, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE);
        return strpos($v, '.') !== false && !preg_match('~\.(local|localhost|test|lan|home|internal|arpa)$~', $v);
    }

    /** Hvem spørger? X-Forwarded-For kan forfalskes og bruges derfor kun, når den kommer fra en proxy, ejeren selv har skrevet ind. */
    public static function ip(): string
    {
        $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
        $proxy = (array)Atlas::cfg('proxy');
        if (!$proxy || !in_array($ip, $proxy, true)) return $ip;
        foreach (array_reverse(explode(',', (string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? ''))) as $x) {
            $x = trim($x);
            if (!filter_var($x, FILTER_VALIDATE_IP)) break;
            if (!in_array($x, $proxy, true)) return $x;
        }
        return $ip;
    }

    /** Overskrifter, der får browseren til at sige nej til fremmede scripts, rammer og adresser. $slags: atlas, ejer, data eller fil */
    public static function hoveder(string $slags, bool $selvtest = false): void
    {
        header('X-Content-Type-Options: nosniff');
        header('Referrer-Policy: same-origin');
        if (Atlas::cfg('https')) {
            if (self::https()) header('Strict-Transport-Security: max-age=31536000');
            elseif (self::vaert() !== '' && in_array($_SERVER['REQUEST_METHOD'] ?? '', ['GET', 'HEAD'], true)) {
                header('Location: https://' . self::vaert() . (string)preg_replace('~^/*~', '/', (string)($_SERVER['REQUEST_URI'] ?? '/')), true, 302);
                exit;
            }
        }
        if ($slags === 'fil') return;
        if ($slags !== 'atlas') header('X-Robots-Tag: noindex');       // data og ejerens sider skal ikke findes i en søgemaskine
        if ($slags === 'data') { header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'"); return; }
        header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()');
        header('X-Frame-Options: ' . ($slags === 'atlas' ? 'SAMEORIGIN' : 'DENY'));
        header("Content-Security-Policy: default-src 'none'; script-src 'self' 'nonce-" . self::nonce() . "'" . ($selvtest ? " 'unsafe-eval'" : '') . "; style-src 'self' 'unsafe-inline'; "
            . "img-src 'self' data: blob: https://*.wikimedia.org; connect-src 'self'; worker-src 'self'; frame-src 'self'; form-action 'self'; base-uri 'none'; object-src 'none'; frame-ancestors " . ($slags === 'atlas' ? "'self'" : "'none'"));
    }

    /**
     * Bremsen: hvor mange gange en besøgende kan få serveren til at hente noget nyt på nettet. Det, der allerede er gemt, tæller ikke.
     * Uden den kunne en fremmed bruge serveren til at overbelaste de gratis kilder, så de spærrer for os.
     * Adressen gemmes kun som en kode med et nyt, tilfældigt salt hver dag.
     */
    public static function brems(): void
    {
        [$ti, $dag, $alle] = array_values((array)Atlas::cfg('brems')) + [600, 6000, 20000];
        try {
            $fil = Atlas::fil('brems');
            if (!is_dir(dirname($fil))) @mkdir(dirname($fil), 0775, true);
            $db = new PDO('sqlite:' . $fil, null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]);
            $db->exec('CREATE TABLE IF NOT EXISTS kald(spand TEXT, hvem TEXT, n INTEGER, dag INTEGER, PRIMARY KEY(spand, hvem)); CREATE TABLE IF NOT EXISTS salt(dag INTEGER PRIMARY KEY, s TEXT);');
            $d = intdiv(time(), 86400);
            $db->exec('BEGIN IMMEDIATE');
            $db->prepare('INSERT OR IGNORE INTO salt VALUES(?, ?)')->execute([$d, bin2hex(random_bytes(16))]);
            foreach (['salt', 'kald'] as $t) $db->prepare("DELETE FROM $t WHERE dag <> ?")->execute([$d]);
            $q = $db->prepare('SELECT s FROM salt WHERE dag = ?');
            $q->execute([$d]);
            $salt = (string)$q->fetchColumn();
            $q->closeCursor();
            $b = @inet_pton(self::ip());
            if ($b !== false && strlen($b) === 16) $b = substr($b, 0, 8);     // et IPv6-hjem har et helt /64-net
            $hvem = substr(hash_hmac('sha256', (string)$b, $salt), 0, 16);
            $spande = [['m' . intdiv(time(), 600), $hvem, (int)$ti], ["d$d", $hvem, (int)$dag], ["d$d", 'alle', (int)$alle]];
            $stop = false;
            $q = $db->prepare('SELECT n FROM kald WHERE spand = ? AND hvem = ?');
            foreach ($spande as [$s, $h, $max]) { $q->execute([$s, $h]); if ((int)$q->fetchColumn() >= $max) $stop = true; $q->closeCursor(); }
            // Et afvist kald tæller ikke med, ellers kunne én besøgende bruge alles kvote op
            if (!$stop) foreach ($spande as [$s, $h]) $db->prepare('INSERT INTO kald VALUES(?, ?, 1, ?) ON CONFLICT(spand, hvem) DO UPDATE SET n = n + 1')->execute([$s, $h, $d]);
            $db->exec('COMMIT');
        } catch (PDOException $e) {
            error_log('Atlas, bremsen: ' . $e->getMessage());        // bremsen må ikke stoppe atlasset
            return;
        }
        if ($stop) throw new ForMange('Der er hentet meget på kort tid. Vent lidt, og prøv igen.');
    }

    /** Fejltekst til siden. Fremmede får kun at vide, at noget gik galt. Resten skrives i serverens fejllog. */
    public static function fejltekst(Throwable $e, bool $ejer): string
    {
        $egen = $e instanceof InvalidArgumentException || in_array(get_class($e), ['RuntimeException', 'ForMange'], true);
        if (!$egen) error_log('Atlas: ' . get_class($e) . ': ' . $e->getMessage() . ' i ' . $e->getFile() . ':' . $e->getLine());
        if ($e instanceof PDOException) return 'Databasen kan ikke åbnes. Kontrollér, at PHP må skrive i mappen data.' . ($ejer ? ' (' . $e->getMessage() . ')' : '');
        return Atlas::fejlFor($egen ? $e->getMessage() : 'Fejl i programmet: ' . $e->getMessage(), $ejer);
    }
}
