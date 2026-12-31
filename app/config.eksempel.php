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

    // Kodeord til ejerens sider, kvalitet.php og indberetninger.php. Mindst 12 tegn. Uden kodeord er de kun åbne på selve serveren (localhost):
    'kvalitet' => '',

    // Skriv false, hvis brugerne ikke skal kunne rapportere fejl. De læses i indberetninger.php:
    'indberet' => true,

    // Atlasset kun over https? Skriv true, når dit certifikat virker. Så sendes alle videre til https, og browseren husker det i et år:
    'https' => false,

    // Atlassets fulde adresse, fx 'https://atlas.dit-domæne.dk/'. Så ved søgemaskinerne, hvilken adresse der er den rigtige:
    'adresse' => '',
    // Må Google og andre søgemaskiner vise atlasset? Skriv false, hvis det kun er til dig selv:
    'soegemaskiner' => true,

    // Navn og e-mail på den, der er ansvarlig for siden. Vises under Privatliv. Skal stå der, når andre bruger atlasset:
    'ansvarlig' => '',

    // Ligger databasen uden for webmappen, kan den aldrig hentes udefra. Fuld sti, mappen skal findes:
    // 'database' => '/home/dig/atlas-data/atlas.sqlite',
];
