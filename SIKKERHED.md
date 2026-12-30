# Sikkerhed i Atlas

Intet program på internettet er 100 % sikkert. Denne side fortæller, hvad atlasset selv gør, og hvad du skal gøre, før andre kan åbne det.

## Før du lægger atlasset på internettet

1. **Brug et webhotel eller en almindelig webserver** (Apache, nginx, IIS eller en NAS). Læg ikke en hjemmelavet testserver eller `php -S` åbent på internettet. De er lavet til udvikling.
2. **Brug en opdateret PHP.** Vælg den nyeste, dit webhotel tilbyder. Gamle udgaver får ikke rettet nye huller.
3. **Slå https til.** Prøv, at `https://dit-domæne` virker. Skriv derefter `'https' => true` i `app/config.php`.
4. **Vælg et kodeord på mindst 12 tegn**, som du ikke bruger andre steder, og skriv det ved `kvalitet` i `app/config.php`.
5. **Skriv dit navn og din e-mail** ved `ansvarlig`. Det vises under Data, Privatliv.
6. **Åbn `kvalitet.php`** på den rigtige adresse, log ind, og tryk **Start kontrollen**. Alt under Sikkerhed skal være grønt eller blåt.
7. **Tag en kopi** af `app/config.php` og mappen `data` en gang imellem. Kopien kan indeholde dit kodeord og brugernes e-mailadresser, så pas på den.

Læg aldrig `app/config.php` eller filer fra `data` på GitHub.

## Spær mapperne

Mapperne `app`, `data` og `test` skal ikke kunne hentes.

| Webserver | Hvad du skal gøre |
|---|---|
| Apache og de fleste webhoteller | Ingenting. `.htaccess` sørger for det |
| IIS | Ingenting. `web.config` sørger for det |
| nginx | Tilføj linjerne herunder |
| Andre | Spær mapperne i serverens indstillinger |

```nginx
location ~ ^/atlas/(app|data|test)/ { deny all; }
```

Linjen skal stå før den blok, der sender `.php` videre til PHP. Ret `/atlas/`, hvis atlasset ligger et andet sted.

Det sikreste er at lægge databasen helt uden for webmappen. Lav en mappe, som PHP må skrive i, og skriv den fulde sti ved `database` i `app/config.php`. Flyt filerne fra `data` med, og kald dem `atlas.sqlite` og `indberetninger.sqlite`.

## Hvis der er en proxy foran

Nogle NAS-servere og tjenester som Cloudflare sidder mellem brugeren og webserveren.

- Skriv proxyens adresse ved `proxy`, fx `'proxy' => ['192.168.1.2']`. Ellers ligner alle besøgende den samme person, og bremserne rammer alle på én gang.
- Proxyen skal sende overskriften `X-Forwarded-Proto`, ellers kan atlasset ikke se, at forbindelsen er krypteret, og du kan ikke logge ind.

## Hvad atlasset selv gør

| Fare | Beskyttelse |
|---|---|
| Nogen henter databasen | Mapperne er spærret, og filerne har tilfældige navne, der ikke kan gættes |
| Fremmed kode i en indberetning, en Wikipedia-tekst eller et delt link | Al tekst vises som tekst. Browseren får besked på kun at køre atlassets egne scripts |
| Gæt på dit kodeord | 5 forsøg, derefter et kvarters pause |
| Kodeordet aflyttes | Login virker kun med https, når atlasset ligger på internettet |
| En fremmed side bruger dit login | Kommandoer kræver en overskrift, som fremmede sider ikke kan sende, og ejerens sider kan ikke vises i en ramme |
| Nogen bruger serveren til at overbelaste kilderne | Hver besøgende kan kun hente et begrænset antal nye opslag. Se `brems` i `app/standard.php` |
| Lageret fyldes op | De ældste opslag slettes, når der er for mange |
| Fejltekster afslører serverens opsætning | Fremmede ser kun en kort tekst. Resten står i serverens fejllog |
| En kilde bliver hacket og sender skadeligt indhold | Kun https, højst 64 MB, og svaret behandles som data |

Atlasset har ingen brugerkonti, og filer kan ikke lægges op på serveren.

## Hvis noget går galt

1. Skift kodeordet i `app/config.php`. Så er alle logget ud.
2. Hent en frisk zip, slet alle filer undtagen `app/config.php` og mappen `data`, og læg atlasset op igen.
3. Kør kvalitetskontrollen. Den viser, om en fil er ændret eller ikke hører til.
4. Har fremmede haft adgang til `data`, så fortæl det til dem, hvis e-mail stod i en indberetning.
