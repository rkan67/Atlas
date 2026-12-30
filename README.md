# Atlas

**English** | [Dansk](README.da.md)

The good old school atlas as a web page, with information that keeps itself up to date. Plain PHP and JavaScript: no build step, no framework, no API keys. In Danish and English.

![Physical map](docs/en-fysisk.jpg)

## Features

- Physical, political, thematic, climate and historical maps, flat or as a globe
- Country and city profiles with statistics, weather, climate charts and Wikipedia text
- 52 historical maps from 10,000 BC to 2010
- Day and night, weather map, time zones, ocean currents, earthquakes and volcanoes
- Animal distribution: 73 animals, animal regions, migration routes and observations from GBIF
- National parks and nature reserves: selected places with texts, the rest of the world’s national parks from Wikidata
- Economic map: farming, fishing, energy, raw materials and industry shown with school-atlas symbols
- Campaigns and fronts: five historical school-atlas maps, from Napoleon in Russia to the Elbe in 1945
- Geography quiz: find countries and cities on a map without names, and guess capitals and flags
- Human geography: population pyramids since 1960, the world's largest urban areas, migration and education
- Glossary: 190 geographical terms with examples on the map, and a drawing of landforms
- Structure of the Earth: layers from crust to core, and what happens where plates meet
- Flags, mountains and rivers side by side, great voyages of discovery, defence alliances
- *What is here?* for any point on Earth, and distance measuring
- Share a link to the map or a selected area, or save it as PNG, JPG or PDF with title, legend, scale and sources
- Works offline once the map is saved in the browser (requires https or localhost)
- Report an error directly from the atlas, and read the reports in `indberetninger.php`
- *My places*: your own pins with notes and photos, stored only in your browser

| | |
|---|---|
| ![Historical map](docs/en-historisk.jpg) | ![Climate zones](docs/en-klima.jpg) |
| ![Voyages](docs/en-rejser.jpg) | ![Mountains and rivers](docs/en-bjerge.jpg) |
| ![Structure of the Earth](docs/en-jorden.jpg) | ![Geography quiz](docs/en-quiz.jpg) |
| ![Campaigns and fronts](docs/en-fronter.jpg) | ![Economic map](docs/en-erhverv.jpg) |
| ![National parks](docs/en-parker.jpg) | ![Animal distribution](docs/en-dyr.jpg) |
| ![Landforms](docs/en-landskab.jpg) | ![The world's largest urban areas](docs/en-storbyer.jpg) |

## Requirements

PHP 7.4 or newer with `pdo_sqlite`, `mbstring` and `curl`. The web server must be able to write to `data/`.

## Getting started

```sh
git clone https://github.com/rkan67/Atlas.git
cd Atlas
php -S localhost:8080
```

Open <http://localhost:8080/>. If something is missing, <http://localhost:8080/tjek.php> tells you what. On an ordinary web server, just place the folder in the web root.

### Settings

Copy `app/config.eksempel.php` to `app/config.php` and enter your e-mail or website under `kontakt`. Wikipedia and Wikidata want to know who is asking and may otherwise reject requests.

### On the internet

`app/`, `data/` and `test/` must not be publicly accessible. The included `.htaccess` files take care of that on Apache; on other servers you must block them yourself. Weather from Open-Meteo is free for non-commercial use only.

## Adding a language

Translate `sprog/skabelon.json` and add the language to `sprog/sprog.json`. The guide is in `sprog/LAES-MIG.txt` (in Danish). Check with `node test/sprog-test.cjs`.

## Quality control

Set a password of at least 12 characters at `kvalitet` in `app/config.php`, open `kvalitet.php`, log in and press **Start the check**. Run `php test/alt.php` before you send in changes. See [KVALITET.md](KVALITET.md) (in Danish).

Before others use the atlas, read [SECURITY.md](SECURITY.md).

![Quality control](docs/en-kvalitet.jpg)

## Licence

Copyright © 2026 Rasmus Andersen. Atlas is free software under the [GNU AGPL 3.0](LICENSE). If you change it and let others use it over a network, you must offer them your modified source code; the `kildekode` setting shows a link to it.

Maps, data and libraries have their own licences, see [THIRD-PARTY-LICENSES.md](THIRD-PARTY-LICENSES.md).
