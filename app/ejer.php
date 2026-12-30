<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Hvem er ejeren? Kvalitetskontrol, Indberetninger og Opdatér alt nu er kun for den, der har sat atlasset op.
declare(strict_types=1);
require_once __DIR__ . '/kerne.php';

final class Ejer
{
    const KAGE = 'atlas_ejer';
    const HUSKES = 90 * 86400;
    const FORSOEG = 5;           // forkerte kodeord fra samme afsender
    const FORSOEG_ALLE = 50;     // og fra alle tilsammen
    const PAUSE = 900;           // sekunder
    private static ?PDO $db = null;

    public static function kodeord(): string { return (string)Atlas::cfg('kvalitet'); }

    private static function fil(): string { return dirname((string)Atlas::cfg('database')) . '/ejer.sqlite'; }

    private static function db(): PDO
    {
        if (self::$db) return self::$db;
        $m = dirname(self::fil());
        if (!is_dir($m)) @mkdir($m, 0775, true);
        $db = new PDO('sqlite:' . self::fil(), null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 10]);
        $db->exec('CREATE TABLE IF NOT EXISTS login(noegle TEXT PRIMARY KEY, udloeber INTEGER); CREATE TABLE IF NOT EXISTS forsoeg(tid INTEGER, hvem TEXT);');
        return self::$db = $db;
    }

    /** Sidder man ved selve serveren? Både adressen og navnet i adresselinjen skal være maskinens egne, og der må ikke være en proxy imellem. */
    public static function lokal(): bool
    {
        foreach (['HTTP_X_FORWARDED_FOR', 'HTTP_X_FORWARDED_HOST', 'HTTP_X_FORWARDED_PROTO', 'HTTP_X_REAL_IP', 'HTTP_FORWARDED', 'HTTP_VIA', 'HTTP_CF_CONNECTING_IP'] as $h) if (!empty($_SERVER[$h])) return false;
        $ip = preg_replace('~^::ffff:~i', '', (string)($_SERVER['REMOTE_ADDR'] ?? ''));
        return preg_match('~^(127\.\d+\.\d+\.\d+|::1)$~D', $ip) && preg_match('~^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$~iD', (string)($_SERVER['HTTP_HOST'] ?? ''));
    }

    public static function er(): bool
    {
        if (self::kodeord() === '') return self::lokal();
        $k = $_COOKIE[self::KAGE] ?? '';
        if (!is_string($k) || !preg_match('~^[0-9a-f]{64}$~D', $k) || !is_file(self::fil())) return false;
        try {
            $q = self::db()->prepare('SELECT 1 FROM login WHERE noegle = ? AND udloeber > ?');
            $q->execute([self::noegle($k), time()]);
            $er = (bool)$q->fetchColumn();
            $q->closeCursor();
            return $er;
        } catch (PDOException $e) {
            return false;
        }
    }

    /** Kun et aftryk gemmes, og kodeordet indgår i det. Skiftes kodeordet, er alle logget ud. */
    private static function noegle(string $k): string { return hash_hmac('sha256', $k, 'login:' . self::kodeord()); }

    private static function kage(string $v, int $til): void
    {
        $sti = rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/';
        setcookie(self::KAGE, $v, ['expires' => $til, 'path' => $sti, 'httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off']);
    }

    /** Svarer med en fejltekst, eller med en tom tekst, når man er logget ind. */
    public static function ind(string $kode): string
    {
        if (self::kodeord() === '') return 'Der er ikke valgt et kodeord.';
        $db = self::db();
        $nu = time();
        $b = @inet_pton((string)($_SERVER['REMOTE_ADDR'] ?? ''));
        $hvem = substr(hash_hmac('sha256', $b !== false && strlen($b) === 16 ? substr($b, 0, 8) : (string)$b, 'hvem:' . self::kodeord()), 0, 16);
        $db->exec('BEGIN IMMEDIATE');                                     // ellers kunne mange forsøg på én gang smutte igennem
        $db->prepare('DELETE FROM forsoeg WHERE tid < ?')->execute([$nu - self::PAUSE]);
        $q = $db->prepare('SELECT count(*), sum(hvem = ?) FROM forsoeg');
        $q->execute([$hvem]);
        [$alle, $n] = $q->fetch(PDO::FETCH_NUM);
        $q->closeCursor();
        $stop = (int)$n >= self::FORSOEG || (int)$alle >= self::FORSOEG_ALLE;
        $ok = !$stop && hash_equals(self::kodeord(), $kode);
        if (!$stop && !$ok) $db->prepare('INSERT INTO forsoeg VALUES(?, ?)')->execute([$nu, $hvem]);
        if ($ok) {
            $ny = bin2hex(random_bytes(32));
            $db->prepare('DELETE FROM forsoeg WHERE hvem = ?')->execute([$hvem]);
            $db->prepare('DELETE FROM login WHERE udloeber < ?')->execute([$nu]);
            $db->prepare('INSERT INTO login VALUES(?, ?)')->execute([self::noegle($ny), $nu + self::HUSKES]);
        }
        $db->exec('COMMIT');
        if ($stop) return 'For mange forkerte forsøg. Vent et kvarter, og prøv igen.';
        if (!$ok) return 'Kodeordet er forkert.';
        self::kage($ny, $nu + self::HUSKES);
        return '';
    }

    public static function ud(): void
    {
        $k = $_COOKIE[self::KAGE] ?? '';
        if (is_string($k) && $k !== '' && is_file(self::fil())) self::db()->prepare('DELETE FROM login WHERE noegle = ?')->execute([self::noegle($k)]);
        self::kage('', 1);
    }

    /** Vagten foran en af ejerens sider. Er man ikke ejeren, vises login i stedet, og siden bliver ikke til noget. */
    public static function vagt(string $fil, string $titel, array $sprog): void
    {
        header('Cache-Control: no-store');
        header('X-Frame-Options: DENY');
        header('Referrer-Policy: same-origin');
        $fejl = '';
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
            try {
                if (isset($_POST['logud'])) { self::ud(); header('Location: ./', true, 303); exit; }
                if (isset($_POST['login'])) {
                    $fejl = self::ind(is_string($_POST['kode'] ?? null) ? $_POST['kode'] : '');
                    if ($fejl === '') { header('Location: ' . $fil, true, 303); exit; }
                }
            } catch (PDOException $e) {
                $fejl = 'Databasen kan ikke åbnes. Kontrollér, at PHP må skrive i mappen data.';
            }
        }
        if ($fejl === '' && self::er()) return;
        http_response_code(strpos($fejl, 'For mange') === 0 ? 429 : 403);
        header('Content-Type: text/html; charset=utf-8');
        $t = static fn(string $s): string => atlas_t($s, $sprog);
        $har = self::kodeord() !== '';
        ?>
<!DOCTYPE html>
<html lang="<?= atlas_e($sprog['id']) ?>">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title><?= $t($titel) ?> – Atlas</title>
<link rel="icon" href="assets/ikon.svg" type="image/svg+xml">
<style>*{box-sizing:border-box}body{font:16px/1.5 "Segoe UI",system-ui,sans-serif;margin:0;background:#f4f1e8;color:#23292f}header{background:#1f477a;color:#fff;padding:14px 20px}header a{color:#fff}h1{font:700 24px Georgia,serif;margin:0}main{max-width:460px;margin:40px auto;padding:22px 24px;background:#fff;border-radius:8px}p{margin:0 0 14px}label{display:block}input{font:inherit;display:block;width:100%;padding:8px 10px;margin:4px 0 14px;border:1px solid #9fb0c0;border-radius:6px}button{font:inherit;border:1px solid #1f477a;border-radius:6px;padding:8px 18px;background:#1f477a;color:#fff;cursor:pointer}:focus-visible{outline:3px solid #e08a00;outline-offset:2px}.fejl{border-left:6px solid #b3261e;padding-left:12px}</style>
</head>
<body>
<header><h1><?= $t($titel) ?></h1><a href="./"><?= $t('Tilbage til atlasset') ?></a></header>
<main>
<?php if ($har): ?>
<p><?= $t('Siden er kun for den, der har sat atlasset op.') ?></p>
<?php if ($fejl !== ''): ?><p class="fejl" role="alert"><?= $t($fejl) ?></p><?php endif ?>
<form method="post" action="<?= atlas_e($fil) ?>"><label><?= $t('Kodeord') ?><input type="password" name="kode" autocomplete="current-password" required autofocus></label><button name="login" value="1"><?= $t('Log ind') ?></button></form>
<?php else: ?>
<p><?= $t('Siden er kun for den, der har sat atlasset op. Den er åben på den computer, serveren kører på, når adressen er localhost.') ?></p>
<p><?= $t('Vil du bruge den fra andre computere, så skriv et kodeord ved kvalitet i app/config.php.') ?></p>
<?php endif ?>
</main>
</body>
</html>
<?php
        exit;
    }

    /** Knappen til at logge ud. Den er der kun, når man er logget ind med et kodeord. */
    public static function knap(string $fil, array $sprog): string
    {
        return self::kodeord() === '' ? '' : '<form method="post" action="' . atlas_e($fil) . '"><button name="logud" value="1">' . atlas_t('Log ud', $sprog) . '</button></form>';
    }
}
