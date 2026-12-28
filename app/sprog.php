<?php
// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
// Sprog vælges fra en lokal liste. Ugyldige valg falder tilbage til dansk.
function atlas_sprog(): array {
    $mappe = __DIR__ . '/../sprog/';
    $liste = json_decode((string)file_get_contents($mappe . 'sprog.json'), true) ?: ['da'=>['navn'=>'Dansk','locale'=>'da-DK']];
    $valg = 'da';
    foreach ([$_GET['lang'] ?? null, $_COOKIE['atlas_sprog'] ?? null] as $v) {   // et ugyldigt valg i adressen ændrer ikke det gemte
        if (is_string($v) && preg_match('/^[a-z]{2,3}(?:-[A-Za-z]{2,8})?$/D', $v) && isset($liste[$v])) { $valg = $v; break; }
    }
    $tekster = [];
    if ($valg !== 'da' && is_file($mappe . $valg . '.json')) $tekster = json_decode((string)file_get_contents($mappe . $valg . '.json'), true) ?: [];
    $tekster = array_filter($tekster, static fn($v) => is_string($v) && $v !== '');
    return ['id'=>$valg, 'locale'=>$liste[$valg]['locale'] ?? ($valg === 'da' ? 'da-DK' : 'en-GB'), 'tekster'=>$tekster, 'liste'=>$liste];
}
function atlas_e(string $s): string { return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'); }
function atlas_t(string $s, array $oversaet): string {
    $v = $oversaet['tekster'][$s] ?? '';
    return atlas_e(is_string($v) && $v !== '' ? $v : $s);
}
