# Ændringer / Changelog

## 1.27.0 (2027-01-01)

Human geography, part 2: religion and language.

- New map of religions: the largest in each country, or the share of one religion at a time, with the breakdown for every country (CIA World Factbook, public domain).
- New map of language families with 4,183 language areas. Click anywhere to see which language is spoken, what it is related to and whether it is endangered, or search for a language (Glottography and Glottolog 5.4, CC BY 4.0).
- Religion is also shown in the country entries and in the encyclopedia.

## 1.26.0 (2026-12-31)

The atlas can be found by search engines.

- New encyclopedia (`leksikon.php`): an ordinary page for every country, a ranking for every figure and the glossary, in Danish and English. It works without JavaScript and uses the atlas's own data.
- `sitemap.php` lists every page for the search engines.
- Every page has its own title, description, canonical address, language links and structured data, and a picture for shared links.
- The API and the owner's pages are kept out of search engines.
- New settings `adresse` and `soegemaskiner`, a check in the quality control and a guide in SOEGEMASKINER.md (Danish).

## 1.25.0 (2026-12-30)

Security review of the whole atlas.

- The database files get random names, so they cannot be downloaded by guessing the address, not even on a web server that ignores `.htaccess`. Existing files are renamed automatically.
- Content Security Policy and other protective headers on every page. Only the atlas's own scripts can run.
- A limit on how much one visitor can make the server download, and a cap on the size of the cache.
- Error messages to strangers no longer contain paths or details about the server.
- Logging in over the internet requires https. New setting `https` sends everyone to https.
- The files in `test` can only be run from the command line. The folders `app`, `data` and `test` are blocked on IIS too.
- Downloads are limited to https and 64 MB, also after a redirect.
- E-mail addresses in error reports are deleted 30 days after the report is closed.
- New: a privacy page, the settings `ansvarlig`, `proxy` and `brems`, a guide in SIKKERHED.md, and a Security section in the quality control.

## 1.24.0 (2026-12-30)

- New: Human geography, a page that gathers maps and figures about age, cities, migration and education, with short explanations and caveats.
- New: population pyramid for every country and the world since 1960, with playback, comparison with another country and an outline of an earlier year.
- New: the world's largest urban areas on the map, 1975 to 2050, from the UN World Urbanization Prospects 2025 (539 cities).
- New figures from the World Bank: literacy, upper secondary and higher education, people born in another country, refugees and urban growth.
- The quality control checks age groups, education figures and the city file.

## 1.23.0 (2026-12-30)

- New: a glossary of 190 geographical terms in Danish and English, grouped by topic, with cross-references and real examples on the map. The terms can also be found with the search box and shared with a link.
- New: Landforms, a drawing of an imaginary landscape with 26 clickable terms.

## 1.22.1 (2026-12-30)

- Security: `kvalitet.php` and `indberetninger.php` now always require the password set at `kvalitet` in `app/config.php`. Without a password they are only open on the server itself (localhost), no longer to the whole local network.
- The owner logs in once and is remembered for 90 days. There is a log out button, and login pauses for fifteen minutes after five wrong passwords.
- The buttons for these pages and "Update all now" are only shown to, and only work for, the owner. The button also shows the number of new reports.
- Fixed: the new help topic about reporting errors was in Danish in the English edition.

## 1.22.0 (2026-12-30)

- New: users can report errors directly from the atlas: wrong place names, country information, historical errors, outdated data, translation errors, borders and missing information. The report includes the map being viewed, but never the user's own places.
- New: `indberetninger.php` lists the reports for the owner, with the same access rules as the quality control. A report can be turned into a GitHub issue when `kildekode` points to a GitHub repository.
- The reports are stored in `data/indberetninger.sqlite`. IP addresses are not stored. Switch the feature off with `'indberet' => false`.

## 1.21.1 (2026-12-30)

- Fixed: on narrow phones the list of search suggestions stuck out past the edge of the screen. It now uses the full width.
- Unlikely figures from a source (for example education spending of 60 % of GDP) are still shown, but marked "uncertain" and left out of theme maps and rankings.
- The quality control compares populations with newer reference figures and reports a few marked, unlikely figures as information instead of a warning.
- The phone test now also opens the search suggestions, at three screen widths.

## 1.21.0 (2026-12-30)
- Kvalitetskontrol: `kvalitet.php` gennemgår serveren, filerne, kilderne på nettet, tallene og alle atlassets sider på hvert sprog og laver en rapport.
- `php test/alt.php` kører alle test, der ikke bruger nettet. GitHub kører dem ved hver ændring, åbner alle sider i en browser og spørger kilderne hver mandag.
- Vejledning i KVALITET.md.
- Licenserne for dyresymbolerne og GBIF står nu også i THIRD-PARTY-LICENSES.md.

## 1.20.0 (2026-12-30)
- Dyrenes udbredelse: 73 dyr med udbredelseskort, jordens store dyreregioner, Wallacelinjen, tidligere udbredelse og trækruter. Find det i menuen Oplev.
- Observationer af dyrene kan hentes fra GBIF. Billeder og truethed kommer fra Wikidata.
- Dyrene står i landeopslaget, under Hvad er her?, i søgningen og i Senest besøgte og kan deles som link.

## 1.19.0 (2026-12-29)
- Nationalparker og naturreservater: 158 udvalgte steder med symbol for landskabet og en kort tekst, blandt andet alle fem danske nationalparker. Find dem i menuen Oplev.
- Resten af verdens nationalparker hentes fra Wikidata en gang om måneden og vises som grønne prikker.
- Parkerne kan slås til under Lag og står i landeopslaget, under Hvad er her?, i søgningen og i Senest besøgte. De kan deles som link.

## 1.18.0 (2026-12-28)
- Erhvervskort med 43 varer og industrier og knap 400 steder, vist med symboler som i skoleatlasset. Klik på en vare for at se, hvor den kommer fra, og hvilke lande der er store producenter. Tast 9.
- Landeopslaget viser fordelingen af beskæftigede på landbrug, industri og service og landets symboler på erhvervskortet.
- Tre nye tal fra Verdensbanken om beskæftigelse.

## 1.17.0 (2026-12-28)
- Felttog og fronter: fem historiske kort i skoleatlassets stil. Napoleon i Rusland 1812, krigen i 1864, Vestfronten 1914–1918, Østfronten 1941–1945 og Vestfronten 1944–1945. Tast A.

## 1.16.0 (2026-12-28)
- Menuen er samlet i grupperne Lande, Find, Oplev og Værktøj. Dag og nat, vejrkort, tidszoner, havstrømme og jordskælv ligger under Lag, som viser, hvor mange der er slået til.
- Del et udsnit: Træk en ramme på kortet. Links viser nu samme udsnit på alle skærmstørrelser og kan have en titel. Gamle links virker stadig.
- Eksport som PNG, JPG eller PDF, som på skærmen, A4 eller kvadrat, i høj opløsning og med eller uden navne.
- Senest besøgte opslag i menuen, i det tomme søgefelt og på tasten Y.
- 13 nye tal fra Verdensbanken, tal for hele verden og landets del af verden.
- Rettet: Flagene i landeopslag og quiz manglede uden forbindelse, hvis man ikke havde gemt hele atlasset.

## 1.15.0 (2026-12-28)
- Geografisk quiz: find landet, find byen, hvilket land er det, hovedstæder, flag og blandet. Hele verden, en verdensdel eller Norden, let eller svær. Tast Q.

## 1.14.0 (2026-12-28)
- Ny tavle under Klassikere: Jordens opbygning. Jorden skåret op, en rejse ned til midten og fire tegninger af pladernes grænser med eksempler på kortet. Tast I.
- Rettet: Et tastetryk, mens atlasset startede, kunne give en fejl.

## 1.13.0 (2026-12-28)
- Offlinebrug: kort, søgning, historie og klassikere virker, når serveren er stoppet. Hele atlasset kan gemmes under Data.
- Grafer og klimadiagrammer kan vises som tabel.
- Kortet kan bruges med tasterne: Enter slår midten op, og skærmlæsere får at vide, hvad der er midt på kortet.
- Fokus følger med ind i panelet og tilbage igen, når man bruger tasterne.

## 1.12.1 (2026-12-28)
- Koden i `assets/app.js` er delt op i 15 mindre filer i `assets/app/`. Ingen nye funktioner, og stadig intet byggetrin.
- Ny automatisk test af, at filerne passer sammen.

## 1.12.0 (2026-12-28)
- Atlasset starter, selv om serveren er langsom eller ikke svarer, og bruger de senest gemte tal.
- Del kortet: et link husker korttype, udsnit, årstal, lag og opslag.
- Gemte billeder får overskrift, signaturforklaring, målestok og kilder.
- Årstal ved tallene i ranglisten, Sammenlign og temakortet, og kilde ved hvert tal.
- Søgningen finder navne med stavefejl og uden accenter og læser positioner.
- Rettet: land og hav kunne blive byttet om på globussens klimakort.
- Automatiske test af projektion, afstande, positioner, søgning og opslag.

## 1.11.3 (2026-12-28)
- Engelsk udgave rettet og gjort færdig: stednavne, fejlbeskeder, tal og klokkeslæt.
- Engelske opslag bruger engelsk Wikipedia og Wikidata.
- Hele menuen kan ses på mindre skærme.
- Licens: GNU AGPL 3.0.

## 1.11.2
- Oversættelse til engelsk og mulighed for flere sprog.

## 1.11.0
- Flagtavle, 14 opdagelsesrejser og menuen Klassikere.

## 1.10.0
- Forsvarsalliancer.

## 1.9.0
- Klimazoner, plantebælter, havstrømme og tavlen med bjerge og floder.

## 1.8.0
- Mine steder: egne nåle med noter og fotos.
