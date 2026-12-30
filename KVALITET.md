# Kvalitetssikring af Atlas

Der er tre lag. De finder hver sin slags fejl.

| Lag | Hvornår | Hvad det finder |
|---|---|---|
| Kvalitetskontrollen, `kvalitet.php` | Efter hver opdatering, og når noget virker forkert | Sikkerheden, manglende filer, kilder der er nede eller lavet om, usandsynlige tal, sider der fejler |
| `php test/alt.php` | Før en ny version lægges ud | Skrivefejl i koden, manglende oversættelser, forkerte regnestykker og data |
| GitHub, mappen `.github/workflows` | Ved hver ændring og hver mandag | Det samme, på to PHP-versioner og i en rigtig browser. Hver mandag spørges de rigtige kilder |

## Når du har opdateret

1. Pak zip-filen ud oven i den gamle, og behold `app/config.php`.
2. Åbn `kvalitet.php`, og log ind.
3. Tryk **Start kontrollen**, og lad fanen være synlig.
4. Rødt skal rettes. Gult skal ses efter. Tryk **Kopiér rapporten**, når du vil have hjælp til en fejl.

Skriv et kodeord på mindst 12 tegn ved `kvalitet` i `app/config.php`. Uden kodeord er siden kun åben på den computer, serveren kører på (localhost). Når du er logget ind, er der også knapper under Værktøj, Data.

Skal andre bruge atlasset, så læs også [SIKKERHED.md](SIKKERHED.md).

## Før en ny version lægges ud

1. Ret versionen i `app/version.php` og `LAES-MIG.txt`, og skriv i `CHANGELOG.md`.
2. Kør `php test/filer.php`. Den laver listen over filer, som kvalitetskontrollen bruger.
3. Kør `php test/alt.php`. JavaScript-testene kræver [Node.js](https://nodejs.org).
4. Kør kvalitetskontrollen, og se kortet på en telefon.
5. Læg ikke `app/config.php` og filer fra `data/` ud.

## Når der findes en fejl

Brugerne kan selv rapportere fejl fra atlasset. Dem finder du på `indberetninger.php`, og kvalitetskontrollen skriver, om der er nye.

1. Skriv ned, hvad du gjorde, og hvad der skete.
2. Lav en kontrol, der viser fejlen, før den rettes.
3. Ret fejlen, og se, at kontrollen bliver grøn. Så kommer den samme fejl ikke igen uden at blive opdaget.

Det er gjort for disse fejl:

| Fejl | Kontrol |
|---|---|
| Norge og Sverige havde forkerte arealer | Tallene, Kendte tal |
| Viborg lå for højt | Kilderne lige nu, OpenTopoData |
| Søgeforslagene stak ud over kanten på en telefon | Alle sider, Passer på en telefon |
| Zimbabwe stod til at bruge 60 % af BNP på uddannelse | Tallene, Usandsynlige tal |
| Tekster blev ikke oversat til engelsk | Filer, Oversættelsen er hel |
