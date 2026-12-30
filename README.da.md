# Atlas

[English](README.md) | **Dansk**

Det gode gamle skoleatlas som hjemmeside, med oplysninger, der holder sig selv opdaterede. Ren PHP og JavaScript: intet byggetrin, intet framework og ingen API-nøgler. På dansk og engelsk.

![Fysisk kort](docs/da-fysisk.jpg)

## Indhold

- Fysisk, politisk, tematisk, klima- og historisk kort, fladt eller som globus
- Opslag om lande og byer med tal, vejr, klimadiagram og tekst fra Wikipedia
- 52 historiske kort fra 10.000 f.Kr. til 2010
- Dag og nat, vejrkort, tidszoner, havstrømme, jordskælv og vulkaner
- Dyrenes udbredelse: 73 dyr, dyreregioner, trækruter og observationer fra GBIF
- Nationalparker og naturreservater: udvalgte steder med tekst, resten af verdens nationalparker fra Wikidata
- Erhvervskort: landbrug, fiskeri, energi, råstoffer og industri med skoleatlassets symboler
- Felttog og fronter: fem historiske kort i skoleatlassets stil, fra Napoleon i Rusland til Elben 1945
- Geografisk quiz: find lande og byer på et kort uden navne, og gæt hovedstæder og flag
- Kulturgeografi: befolkningspyramider siden 1960, verdens største byområder, migration og uddannelse
- Fagordbog: 190 geografiske begreber med eksempler på kortet og en tegning af landskabets former
- Jordens opbygning: lagene fra skorpe til kerne, og hvad der sker, når pladerne mødes
- Flagtavle, bjerge og floder side om side, opdagelsesrejser og forsvarsalliancer
- *Hvad er her?* for ethvert punkt på jorden, og måling af afstande
- Del et link til kortet eller et valgt udsnit, eller gem det som PNG, JPG eller PDF med overskrift, signaturforklaring, målestok og kilder
- Virker uden forbindelse, når kortet er gemt i browseren (kræver https eller localhost)
- Rapportér en fejl direkte fra atlasset, og læs indberetningerne i `indberetninger.php`
- *Mine steder*: dine egne nåle med noter og fotos, som kun gemmes i din browser

| | |
|---|---|
| ![Historisk kort](docs/da-historisk.jpg) | ![Klimazoner](docs/da-klima.jpg) |
| ![Opdagelsesrejser](docs/da-rejser.jpg) | ![Bjerge og floder](docs/da-bjerge.jpg) |
| ![Jordens opbygning](docs/da-jorden.jpg) | ![Geografisk quiz](docs/da-quiz.jpg) |
| ![Felttog og fronter](docs/da-fronter.jpg) | ![Erhvervskort](docs/da-erhverv.jpg) |
| ![Nationalparker](docs/da-parker.jpg) | ![Dyrenes udbredelse](docs/da-dyr.jpg) |
| ![Landskabets former](docs/da-landskab.jpg) | ![Verdens største byområder](docs/da-storbyer.jpg) |

## Krav

PHP 7.4 eller nyere med `pdo_sqlite`, `mbstring` og `curl`. Webserveren skal kunne skrive i mappen `data/`.

## Kom i gang

```sh
git clone https://github.com/rkan67/Atlas.git
cd Atlas
php -S localhost:8080
```

Åbn <http://localhost:8080/>. Mangler der noget, kan du se hvad på <http://localhost:8080/tjek.php>. På en almindelig webserver lægger du bare mappen i webmappen.

### Indstillinger

Kopiér `app/config.eksempel.php` til `app/config.php`, og skriv din e-mail eller hjemmeside ved `kontakt`. Wikipedia og Wikidata vil vide, hvem der spørger, og kan ellers afvise forespørgslerne.

### På internettet

Mapperne `app/`, `data/` og `test/` må ikke kunne hentes udefra. På Apache sørger de medfølgende `.htaccess`-filer og på IIS `web.config` for det. På andre servere skal du selv spærre dem. Vejret fra Open-Meteo er kun gratis til ikke-kommerciel brug.

## Tilføj et sprog

Oversæt `sprog/skabelon.json`, og skriv sproget ind i `sprog/sprog.json`. Vejledningen ligger i `sprog/LAES-MIG.txt`. Kontrollér med `node test/sprog-test.cjs`.

## Kvalitetskontrol

Skriv et kodeord på mindst 12 tegn ved `kvalitet` i `app/config.php`, åbn `kvalitet.php`, log ind, og tryk **Start kontrollen**. Kør `php test/alt.php`, før du sender ændringer ind. Se [KVALITET.md](KVALITET.md).

Skal andre bruge atlasset, så læs [SIKKERHED.md](SIKKERHED.md) først.

![Kvalitetskontrol](docs/da-kvalitet.jpg)

## Licens

Copyright © 2026 Rasmus Andersen. Atlas er fri software under [GNU AGPL 3.0](LICENSE). Ændrer du det og lader andre bruge det over et netværk, skal du give dem adgang til din ændrede kildekode. Indstillingen `kildekode` viser et link til den.

Kort, data og biblioteker har deres egne licenser, se [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
