<?php
// Atlas – standardværdier. Ret ikke her, men i config.php, som går forud for denne fil.
return [
    // Wikipedia og Wikidata beder om, at programmer fortæller, hvem der spørger.
    // Skriv gerne din e-mail eller adressen på din hjemmeside her:
    'kontakt'  => '',
    // Åbner du atlasset for andre på nettet, kræver AGPL 3.0, at de kan hente kildekoden.
    // Skriv adressen her, så vises et link under Data, Om Atlas:
    'kildekode' => '',
    'database' => __DIR__ . '/../data/atlas.sqlite',
    // Kodeord til ejerens sider, kvalitet.php og indberetninger.php. Mindst 12 tegn. Uden kodeord er de kun åbne på selve serveren (localhost):
    'kvalitet' => '',
    // Må brugerne rapportere fejl? De læses i indberetninger.php:
    'indberet' => true,
    // Atlasset kun over https? Skriv true, når dit certifikat virker. Så sendes alle videre til https, og browseren husker det i et år:
    'https' => false,
    // Atlassets fulde adresse, fx 'https://atlas.dit-domæne.dk/'. Så ved søgemaskinerne, hvilken adresse der er den rigtige:
    'adresse' => '',
    // Må Google og andre søgemaskiner vise atlasset? Skriv false, hvis det kun er til dig selv:
    'soegemaskiner' => true,
    // Navn og e-mail på den, der er ansvarlig for siden. Vises under Privatliv. Skal stå der, når andre bruger atlasset:
    'ansvarlig' => '',
    // Adressen på din egen proxy, fx ['192.168.1.2']. Kun hvis der er en foran webserveren:
    'proxy' => [],
    // Hvor mange gange serveren må hente nyt på nettet: for hver besøgende på 10 minutter og på et døgn, og for alle på et døgn:
    'brems' => [600, 6000, 20000],
    'timeout'  => 45,                    // sekunder pr. hentning
    'alder' => [                         // hvor gamle må data blive, før de hentes igen (sekunder)
        'wb'       => 7 * 86400,         // Verdensbanken
        'wd'       => 3 * 86400,         // Wikidata (statsoverhoved, regering m.m.)
        'arv'      => 7 * 86400,         // UNESCO's verdensarv
        'park'     => 30 * 86400,        // verdens nationalparker
        'dyr'      => 30 * 86400,        // billeder og truethed for dyrene på dyrekortet, og hvor de er set
        'by'       => 30 * 86400,        // byfakta
        'kurs'     => 86400,             // valutakurser
        'wiki'     => 14 * 86400,        // Wikipedia-tekster
        'historik' => 14 * 86400,        // kurver over tid
        'punkt'    => 30 * 86400,        // højde, havdybde og artikler for et punkt
        'vejrkort' => 3 * 3600,          // vejrkortet (modellen regnes om hver 6. time)
        'skaelv'   => 300,               // jordskælv
        'udbrud'   => 6 * 3600,          // aktive vulkaner
        'vulkaner' => 30 * 86400,        // listen over alle vulkaner
        'vejr'     => 600,               // vejret
    ],
    'adresser' => [
        'wb'   => 'https://api.worldbank.org/v2',
        'wd'   => 'https://query.wikidata.org/sparql',
        'gbif' => 'https://api.gbif.org',
        'kurs' => 'https://open.er-api.com/v6/latest/DKK',
        'wiki' => 'https://%s.wikipedia.org/w/api.php',
        'hoejde' => 'https://api.opentopodata.org/v1/mapzen',
        'vejrkort' => 'https://pae-paha.pacioos.hawaii.edu/erddap/griddap/ncep_global.csv0',
        'skaelv' => 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/',
        'vulkaner' => 'https://webservices.volcano.si.edu/geoserver/GVP-VOTW/ows?service=WFS&version=2.0.0&request=GetFeature&typeName=GVP-VOTW:Smithsonian_VOTW_Holocene_Volcanoes&outputFormat=application/json',
        'ugerapport' => 'https://volcano.si.edu/news/WeeklyVolcanoRSS.xml',
        'udbrud' => 'https://eonet.gsfc.nasa.gov/api/v3/events?category=volcanoes&status=open',
        'vejr' => 'https://api.open-meteo.com/v1/forecast',
        'klima' => 'https://archive-api.open-meteo.com/v1/archive',
    ],
];
