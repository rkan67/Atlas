<?php
// Atlas – dine egne indstillinger. Kopiér filen til config.php, og ret den dér.
// Copy this file to config.php and edit the copy. Git ignores config.php.
// Alt, der ikke står her, tages fra standard.php.
return [
    // Wikipedia og Wikidata beder om, at programmer fortæller, hvem der spørger.
    // Skriv din e-mail eller adressen på din hjemmeside her:
    'kontakt' => '',

    // Adresse, hvor andre kan hente kildekoden (AGPL 3.0). Vises under Data, Om Atlas:
    'kildekode' => '',

    // Kvalitetskontrollen (kvalitet.php) og indberetningerne er kun åbne fra dit eget netværk. Skriv et langt kodeord her, hvis du vil bruge den udefra:
    'kvalitet' => '',

    // Skriv false, hvis brugerne ikke skal kunne rapportere fejl. De læses i indberetninger.php:
    'indberet' => true,
];
