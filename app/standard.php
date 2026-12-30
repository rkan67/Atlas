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
    // Kvalitetskontrollen (kvalitet.php) er kun åben fra dit eget netværk. Skriv et kodeord her, hvis du vil bruge den udefra:
    'kvalitet' => '',
    // Må brugerne rapportere fejl? De læses i indberetninger.php, der har samme adgang som kvalitetskontrollen:
    'indberet' => true,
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
