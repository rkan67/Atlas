<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Det, søgemaskiner og sociale medier læser: sidens rigtige adresse, sprogudgaver, beskrivelse og billede. Se SOEGEMASKINER.md.
declare(strict_types=1);
require_once __DIR__ . '/sikker.php';
require_once __DIR__ . '/sprog.php';

final class Seo
{
    /** Atlassets fulde adresse med skråstreg til sidst. Står den i config.php, gælder den, også når nogen kommer ind ad en anden vej. */
    public static function base(): string
    {
        $a = trim((string)Atlas::cfg('adresse'));
        if (preg_match('~^https?://[^\s"<>?#]+$~i', $a)) return rtrim($a, '/') . '/';
        $v = Sikker::vaert();
        if ($v === '') $v = 'localhost';
        elseif (preg_match('~:(\d+)$~D', (string)$_SERVER['HTTP_HOST'], $m) && !in_array($m[1], ['80', '443'], true)) $v .= ':' . $m[1];
        return (Sikker::https() ? 'https://' : 'http://') . $v . rtrim(str_replace('\\', '/', dirname((string)($_SERVER['SCRIPT_NAME'] ?? '/'))), '/') . '/';
    }

    /**
     * Linjerne til <head>. $stier: [sprog => sti efter base()], den samme side på hvert sprog. $data: beskrivelse til søgemaskiner (schema.org).
     */
    public static function hoved(string $titel, string $tekst, array $stier, array $sprog, bool $med = true, array $data = []): string
    {
        $b = self::base();
        $med = $med && Atlas::cfg('soegemaskiner');
        $ud = ['<title>' . atlas_e($titel) . '</title>', '<meta name="description" content="' . atlas_e($tekst) . '">', '<meta name="robots" content="' . ($med ? 'index, follow, max-image-preview:large' : 'noindex, follow') . '">'];
        $her = $b . $stier[$sprog['id']];
        if ($med) {
            $ud[] = '<link rel="canonical" href="' . atlas_e($her) . '">';
            foreach ($stier as $id => $s) $ud[] = '<link rel="alternate" hreflang="' . atlas_e((string)$id) . '" href="' . atlas_e($b . $s) . '">';
            $ud[] = '<link rel="alternate" hreflang="x-default" href="' . atlas_e($b . ($stier['en'] ?? $stier['da'])) . '">';
        }
        foreach (['og:type' => 'website', 'og:site_name' => 'Atlas', 'og:title' => $titel, 'og:description' => $tekst, 'og:url' => $her, 'og:image' => $b . 'assets/deling.jpg', 'og:image:width' => '1200', 'og:image:height' => '630',
            'og:locale' => str_replace('-', '_', $sprog['locale'])] as $n => $v) $ud[] = '<meta property="' . $n . '" content="' . atlas_e($v) . '">';
        $ud[] = '<meta name="twitter:card" content="summary_large_image">';
        if ($data && $med) $ud[] = '<script type="application/ld+json" nonce="' . Sikker::nonce() . '">' . json_encode(['@context' => 'https://schema.org', '@graph' => $data], JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . '</script>';
        return implode("\n", $ud) . "\n";
    }

    /** Stier til selve atlasset. Dansk er den rene adresse. */
    public static function forside(array $sprog): array
    {
        $u = [];
        foreach (array_keys($sprog['liste']) as $id) $u[$id] = $id === 'da' ? '' : '?lang=' . $id;
        return $u;
    }
}
