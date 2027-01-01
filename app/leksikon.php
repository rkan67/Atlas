<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Leksikonets indhold: lande, ranglister og fagord som almindelige sider, der kan læses uden JavaScript og findes i en søgemaskine.
declare(strict_types=1);
require_once __DIR__ . '/seo.php';

final class Leksikon
{
    public array $sprog;
    public array $lande;
    private ?array $d = null;
    private static array $ord = [];

    public function __construct(string $id)
    {
        $_COOKIE['atlas_sprog'] = '';               // adressen alene bestemmer sproget, så alle ser det samme på samme adresse
        $_GET['lang'] = $id;
        $this->sprog = atlas_sprog();
        $this->lande = Atlas::lande();
    }
    public function dansk(): bool { return $this->sprog['id'] === 'da'; }

    /** Teksten på sidens sprog. {0}, {1} … udfyldes bagefter. Ikke klar til HTML. */
    public function t(string $s, ...$v): string
    {
        $o = $this->sprog['tekster'][$s] ?? $s;
        return $v ? strtr($o, array_combine(array_map(static fn($i) => '{' . $i . '}', array_keys($v)), array_map('strval', $v))) : $o;
    }
    public function by(string $n): string { return $this->sprog['tekster']['b:' . $n] ?? $this->t($n); }
    public function navn(string $k): string
    {
        $l = $this->lande[$k];
        return $this->dansk() ? $l['n'] : ($this->sprog['tekster'][$l['n']] ?? $l['en'] ?? $l['n']);
    }

    /** Navnet, som det står i adressen: Færøerne bliver til faeroeerne */
    public static function adresse(string $n): string
    {
        $n = strtr(mb_strtolower($n), ['æ' => 'ae', 'ø' => 'oe', 'å' => 'aa', 'ä' => 'a', 'ö' => 'o', 'ü' => 'u', 'é' => 'e', 'è' => 'e', 'ê' => 'e', 'ë' => 'e', 'á' => 'a', 'à' => 'a', 'â' => 'a', 'ã' => 'a', 'í' => 'i', 'î' => 'i', 'ï' => 'i', 'ó' => 'o', 'ô' => 'o', 'õ' => 'o', 'ú' => 'u', 'û' => 'u', 'ç' => 'c', 'ñ' => 'n', 'ș' => 's', 'ț' => 't', '₂' => '2', '’' => '', "'" => '']);
        return trim((string)preg_replace('~[^a-z0-9]+~', '-', $n), '-');
    }
    /** Nøgle til alfabetisk orden. På dansk står æ, ø og å til sidst. */
    public function sorter(string $n): string
    {
        return $this->dansk() ? str_replace(['ae', 'oe', 'aa'], ['~1', '~2', '~3'], self::adresse(str_replace(['ae', 'oe', 'aa'], ['a-e', 'o-e', 'a-a'], mb_strtolower($n)))) : self::adresse($n);
    }
    /** Stien til en side: '' er forsiden, ellers fx ['land' => 'DNK'] */
    public function sti(string $slags = '', string $id = ''): string
    {
        $q = [];
        if ($slags === 'land') $q['land'] = self::adresse($this->navn($id));
        elseif ($slags === 'tal') $q['tal'] = self::adresse($this->t(Atlas::TAL[$id][0]));
        elseif ($slags === 'ordbog') $q['side'] = 'ordbog';
        if (!$this->dansk()) $q['lang'] = $this->sprog['id'];
        return 'leksikon.php' . ($q ? '?' . http_build_query($q) : '');
    }
    /** Samme side på alle sprog */
    public function stier(string $slags = '', string $id = ''): array
    {
        $u = [];
        foreach (array_keys($this->sprog['liste']) as $s) $u[$s] = ($s === $this->sprog['id'] ? $this : self::paa((string)$s))->sti($slags, $id);
        return $u;
    }
    public static function paa(string $id): self { static $a = []; return $a[$id] ??= new self($id); }

    /** Finder landet eller tallet bag en adresse, også når navnet er på et andet sprog eller er landekoden */
    public function find(string $slags, string $n): ?string
    {
        $n = self::adresse(substr($n, 0, 100));
        $alle = array_keys($slags === 'land' ? $this->lande : Atlas::TAL);
        foreach (array_merge([$this], array_map(static fn($s) => self::paa((string)$s), array_keys($this->sprog['liste']))) as $x)
            foreach ($alle as $k) if (self::adresse($slags === 'land' ? $x->navn((string)$k) : $x->t(Atlas::TAL[$k][0])) === $n) return (string)$k;
        if ($slags === 'land') foreach ($this->lande as $k => $l) if (strtolower((string)$k) === $n || strtolower($l['i2']) === $n) return (string)$k;
        return null;
    }

    // ---------------------------------------------------------------- tal
    public function data(): array { return $this->d ??= Atlas::start(); }
    public function tal(float $v, int $d = 0): string
    {
        [$k, $t] = $this->dansk() ? [',', '.'] : ['.', ','];
        $s = number_format($v, $d, $k, $t);
        if ($d) $s = rtrim(rtrim($s, '0'), $k);
        return $s === '-0' ? '0' : $s;
    }
    public function vis(string $kode, float $v): string
    {
        [, $e, $d] = Atlas::TAL[$kode];
        $a = abs($v);
        $t = $kode === 'NY.GDP.MKTP.CD' && $a >= 1e6 ? ($a >= 1e12 ? $this->tal($v / 1e12, 2) . ' ' . $this->t('bio.') : ($a >= 1e9 ? $this->tal($v / 1e9, 1) . ' ' . $this->t('mia.') : $this->tal($v / 1e6, 1) . ' ' . $this->t('mio.'))) : $this->tal($v, $d);
        if ($e === 'US$') return $this->dansk() ? "$t $" : "$$t";
        return $e === '' ? $t : $t . ' ' . $this->t($e);
    }
    private static function rimelig(string $kode, float $v): bool
    {
        $g = Atlas::GRAENSER[$kode] ?? null;
        return !$g || in_array($kode, Atlas::KAN_SVINGE, true) || ($v >= $g[0] && $v <= $g[1]);
    }
    /** [værdi, år] eller null, når tallet mangler eller er usandsynligt */
    public function vaerdi(string $kode, string $k): ?array
    {
        $v = $this->data()['tal'][$kode][$k] ?? null;
        return $v && self::rimelig($kode, (float)$v[0]) ? $v : null;
    }
    /** Alle selvstændige stater med tallet, største først: [land, værdi, år, plads] */
    public function rangliste(string $kode): array
    {
        static $gemt = [];
        if (isset($gemt[$kode])) $a = $gemt[$kode];
        else {
            $a = [];
            foreach (array_keys($this->data()['tal'][$kode] ?? []) as $k) if (!empty($this->lande[$k]['selv']) && ($v = $this->vaerdi($kode, (string)$k))) $a[] = [(string)$k, (float)$v[0], (int)$v[1], 0];
            usort($a, static fn($p, $q) => $q[1] <=> $p[1] ?: strcmp($p[0], $q[0]));
            foreach ($a as $i => &$q) $q[3] = $i && $a[$i - 1][1] === $q[1] ? $a[$i - 1][3] : $i + 1;
            unset($q);
            $gemt[$kode] = $a;
        }
        return $a;
    }
    public function plads(string $kode, string $k): ?array
    {
        $a = $this->rangliste($kode);
        foreach ($a as $q) if ($q[0] === $k) return [$q[3], count($a)];
        return null;
    }
    /** Fakta fra Wikidata på sidens sprog */
    public function fakta(string $k, string $slags): array
    {
        $f = (array)($this->data()['fakta'][$k] ?? []);
        $v = $this->dansk() ? null : ($f["$slags:{$this->sprog['id']}"] ?? null);
        return (array)($v ?: ($f[$slags] ?? []));
    }

    /** De største byer i landet: [navn, indbyggere, længde, bredde] */
    public function byer(string $k, int $antal = 10): array
    {
        $a = [];
        foreach (json_decode((string)file_get_contents(__DIR__ . '/../kort/steder.json'), true) as $q) if ($q[0] === 'b' && $q[4] === $k && $q[5] > 0) $a[] = [$q[1], $q[5], $q[2], $q[3]];
        usort($a, static fn($p, $q) => $q[1] <=> $p[1]);
        return array_slice($a, 0, $antal);
    }
    public function verdensarv(string $k): array
    {
        $a = [];
        foreach (Atlas::arv() as $q) if (in_array($k, $q['l'], true)) $a[] = [$this->dansk() ? $q['n'] : ($q['en'] ?: $q['n']), $q['aar'] ?? null];
        usort($a, static fn($p, $q) => strcmp($p[0], $q[0]));
        return $a;
    }

    /** Fagordbogen: ['grupper' => [bogstav => navn], 'ord' => [[id, gruppe, begreb, forklaring], …]]. Læses fra den samme fil, som atlasset bruger. */
    public function ordbog(): array
    {
        if (!self::$ord) {
            $s = (string)file_get_contents(__DIR__ . '/../assets/ordbog.js');
            preg_match('~^  G: (\{.*\}),\r?$~m', $s, $g);
            preg_match_all('~^    (\["[a-z0-9_-]+",.*\]),?\r?$~m', $s, $m);
            self::$ord = ['grupper' => json_decode($g[1] ?? '', true) ?: [], 'ord' => array_values(array_filter(array_map(static fn($q) => json_decode($q, true), $m[1])))];
        }
        $o = [];
        foreach (self::$ord['ord'] as $q) $o[] = [$q[0], $q[1], $this->sprog['tekster']['ord:' . $q[2]] ?? $this->t($q[2]), $this->t($q[3])];
        return ['grupper' => array_map(fn($q) => $this->t($q), self::$ord['grupper']), 'ord' => $o];
    }

    /** Religionerne i landet: [[navn, procent], …] og årstal. Tomt, hvis kilden ikke har tal. */
    const RELIGION = ['k' => 'Katolikker', 'p' => 'Protestanter', 'o' => 'Ortodokse', 'c' => 'Andre kristne', 'm' => 'Muslimer', 'h' => 'Hinduer', 'b' => 'Buddhister', 'j' => 'Jøder', 'f' => 'Folkereligioner', 'x' => 'Andre religioner eller blandet', 'n' => 'Uden religion', 'u' => 'Ikke oplyst'];
    public function religion(string $k): array
    {
        static $d = null;
        $d ??= json_decode((string)@file_get_contents(__DIR__ . '/../kort/religion.json'), true) ?: [];
        $a = $d[$k]['a'] ?? [];
        arsort($a);
        $ud = [];
        foreach ($a as $g => $v) if ($g !== 'u' && $v >= 1) $ud[] = [$this->t(self::RELIGION[$g]), (float)$v];
        return [$ud, (int)($d[$k]['y'] ?? 0)];
    }

    // ---------------------------------------------------------------- hvilke sider findes
    /** Ubeboede øer har for lidt at fortælle til at komme med i en søgemaskine */
    public function medLand(string $k): bool { return !empty($this->lande[$k]['bef'][0]); }
    public function medTal(string $kode): bool { return count($this->rangliste($kode)) >= 20; }
    /** Alle sider til sitemap.php: [slags, id] */
    public function sider(): array
    {
        $u = [['', ''], ['ordbog', '']];
        foreach (array_keys($this->lande) as $k) if ($this->medLand((string)$k)) $u[] = ['land', (string)$k];
        foreach (array_keys(Atlas::TAL) as $k) if ($this->medTal($k)) $u[] = ['tal', $k];
        return $u;
    }
}
