# Sådan bliver atlasset fundet på Google

Atlasset selv er ét stort kort, og det kan en søgemaskine ikke læse. Derfor følger der et leksikon med: en almindelig side om hvert land, en rangliste for hvert tal og fagordbogen, på dansk og engelsk. Siderne bruger atlassets egne tal og er altid lige så friske som kortet.

## Det skal du gøre én gang

1. **Læg atlasset på dets endelige adresse med https.** Skifter adressen senere, begynder du forfra hos søgemaskinerne.
2. **Skriv adressen** i `app/config.php`, fx `'adresse' => 'https://atlas.dit-domæne.dk/'`. Vælg enten med eller uden `www`, og send den anden videre dertil hos dit webhotel.
3. **Åbn atlasset**, og vent, til Data viser, at alle kilder er hentet. Ellers er leksikonet næsten tomt.
4. **Opret siden i [Google Search Console](https://search.google.com/search-console)**, og indsend `sitemap.php` under Sitemaps. Gør det samme i [Bing Webmaster Tools](https://www.bing.com/webmasters).
5. **Få et par links** fra andre sider, fx din egen hjemmeside og GitHub-siden. Uden links går det meget langsommere.

Der går ofte fra nogle dage til nogle uger, før siderne kommer frem. Ingen kan love en bestemt plads.

## robots.txt

Du behøver ingen. Vil du have en, skal den ligge øverst på domænet, ikke i atlassets mappe:

```
User-agent: *
Disallow:

Sitemap: https://atlas.dit-domæne.dk/sitemap.php
```

Spær ikke `api.php` eller `assets`, for så kan Google ikke tegne kortet.

## Skal atlasset ikke kunne findes?

Skriv `'soegemaskiner' => false` i `app/config.php`. Så beder alle sider søgemaskinerne om at holde sig væk.

## Hvad der allerede er på plads

- Hver side har sin egen titel, beskrivelse og faste adresse, og andre stavemåder sendes videre til den.
- Dansk og engelsk peger på hinanden, så Google viser den rigtige udgave.
- Et billede og en tekst følger med, når nogen deler et link på Facebook og lignende.
- Kvalitetskontrol, indberetninger og rå data kan ikke komme med i en søgemaskine.
- Ubeboede øer og tal, der ikke er hentet, bliver holdt ude, fordi tomme sider trækker ned.
