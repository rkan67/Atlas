// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
const HJAELP = [
['Velkommen til Atlas', `
Atlas er det gode gamle skoleatlas med verdenskort, landefakta og statistik. Forskellen er, at oplysningerne hentes fra nettet og derfor holder sig opdaterede.
## Sådan kommer du i gang
- Klik på et land på kortet, eller skriv navnet i søgefeltet øverst.
- Til højre ser du flag, fakta, tal, vejret i hovedstaden og en kort tekst fra Wikipedia.
- Klik på et tal i tabellen for at se, hvordan det har udviklet sig siden 1960.
- Vælg Fysisk, Politisk eller Tema over kortet for at skifte korttype.
- Klik på en by for at se vejr, klimadiagram og fakta om byen.
## Første gang
Kortet virker med det samme. Første gang atlasset åbnes, hentes de nyeste tal i baggrunden. Nederst til højre kan du se, hvor langt det er. Indtil da vises ældre grundtal fra kortmaterialet, hvor de findes.`],
['Dagens land', `
Hver dag fremhæver Atlas et nyt land med et par overraskende fakta, lidt som at slå op et tilfældigt sted i det gamle atlas.
- Vinduet vises, når atlasset åbnes. Det er det samme land hele dagen.
- Åbn det når som helst med Dagens land i menuen eller tasten T.
- Vis landet lukker vinduet og zoomer til landet.
- Et andet land viser et nyt land med det samme.
- Fjern fluebenet nederst i vinduet, hvis det ikke skal komme af sig selv.
## Hvor kommer fakta fra?
De regnes ud af atlassets egne tal: placeringer på verdensranglisten, sammenligninger med Danmark, nabolande, sprog, kørselsside, verdensarv og om hovedstaden er landets største by. De mest overraskende kommer først.`],
['Kortet', `
Kortet kan vises fladt eller som globus. Det flade kort er tegnet i Equal Earth-projektion, hvor alle lande har den rigtige størrelse i forhold til hinanden.
## Flyt og zoom
- Træk med musen for at flytte kortet. På det flade kort kan du trække hele vejen rundt om jorden.
- Rul med musehjulet for at zoome. Der zoomes omkring musen.
- Dobbeltklik for at zoome ind. På telefon og tablet zoomer du med to fingre.
- Knappen med huset eller tasten Home viser hele verden igen.
## Korttyper
- Fysisk: højder i grønt, gult og brunt med skyggede bjerge, og havdybder i blåt.
- Politisk: landene i dæmpede atlasfarver.
- Tema: landene farvet efter et tal, fx befolkningstæthed.
- Klima: klimazoner eller plantebælter.
## Det ser du på kortet
- Hovedstæder er en rød firkant, andre byer en hvid prik.
- Have, floder og søer har blå kursiv skrift. Bjergtoppe har en brun trekant og højden i meter.
- Flere navne kommer frem, jo mere du zoomer ind.
- Nederst til venstre står musens position i grader og minutter og en målestok.
## Lag
Under Lag slår du dag og nat, vejrkort, tidszoner, havstrømme samt jordskælv og vulkaner til og fra. Tallet på knappen viser, hvor mange af dem der er slået til. Nedenunder vælger du byer, floder og søer, have og bjerge, gradnet og verdensarv.
## Del eller gem kortet
Tryk på pilen under zoomknapperne, eller brug tasten P. Den findes også i menuen Værktøj.
- Vælg et mindre udsnit: Træk en ramme på kortet, så er det kun den del, du deler eller gemmer.
- Linket åbner det samme udsnit hos en anden, også på en skærm i en anden størrelse. Korttype, årstal, lag og det åbne opslag kommer med. Skriver du din egen titel, vises den på kortet. Dine egne steder kommer ikke med.
- Gem kortet som PNG, JPG eller PDF: som på skærmen, på A4 eller som kvadrat. Vælg høj kvalitet, hvis det skal printes.
- Billedet får overskrift, signaturforklaring, målestok og kilder. Uden navne på kortet kan det bruges som blindkort.
- Vindens bevægelser på vejrkortet kommer kun med, når formatet er som på skærmen.
## Flere eller færre byer
Under Lag vælger du, hvor mange byer der er med:
- Få: kun verdens større byer. Hurtigst.
- Over 15.000, 5.000 eller 1.000 indbyggere. Standard er over 5.000.
- Jo flere byer, jo flere navne kommer frem, når du zoomer ind. De kommer også med i søgningen og navneregistret.
- Norden har altid flere små byer med.
- Valget huskes. De store lister hentes først, når du vælger dem.`],
['Verdensdele', `
Som opslagene i et atlas kan du vise én verdensdel ad gangen: Europa, Asien, Afrika, Nordamerika, Sydamerika, Oceanien, Antarktis og desuden Norden.
- Vælg i listen Hele verden over kortet, eller brug tasterne 1 til 8.
- Tasten 0 viser hele verden igen.
## Det sker der
- Kortet zoomer til verdensdelen, og resten af verden bliver grå.
- Kun verdensdelens lande og byer får navne.
- Øverst til venstre står antal selvstændige stater og samlet befolkning.
- Temakort farves efter verdensdelens egne tal, så forskellene inden for fx Europa træder frem.
## Godt at vide
- Vælger du et land uden for verdensdelen, skifter kortet selv til hele verden.
- Rusland regnes til Europa, Tyrkiet til Asien og Grønland til Nordamerika.`],
['Temakort', `
Et temakort farver alle lande efter et tal, præcis som statistikkortene bagerst i det gamle atlas.
- Vælg Tema over kortet, og vælg derefter et tal i listen ved siden af.
- Signaturforklaringen nederst til venstre viser, hvad farverne betyder.
- Hold musen over et land for at se det præcise tal.
## Farverne
Landene deles i syv lige store grupper. De lyseste farver er de laveste værdier, de mørkeste er de højeste. Lande uden tal er grå.
## Emner
- Befolkning: indbyggere, tæthed, vækst, andel i byer, indvandrere og flygtninge.
- Sundhed: levealder og børn pr. kvinde.
- Uddannelse: læsefærdighed og gennemført uddannelse.
- Økonomi: BNP, arbejdsløshed og internetbrugere.
- Natur og klima: areal, skov, vedvarende energi og CO₂.`],
['Forsvarsalliancer', `
Hvem har lovet at forsvare hvem? Kortet viser NATO og tolv andre aftaler om fælles forsvar.
- Vælg Tema over kortet, og vælg Forsvarsalliancer nederst i listen.
- Klik på en alliance i forklaringen eller i panelet for kun at se den. Klik igen for at se alle.
- Under NATO kan du trække i årstallet eller trykke Afspil og se alliancen vokse fra 12 lande i 1949.
- Stribede lande er med i flere alliancer. Lyse farver er lande, der står som medlem, men ikke deltager.
- På et landeopslag står landets alliancer også.
## Hvor nyt er det?
Medlemskaber hentes ikke fra nettet, for der findes ingen samlet, gratis kilde. De er skrevet ind i hånden, og datoen for det seneste tjek står nederst i panelet. Ændrer noget sig, kan det rettes i filen assets/alliancer.js.
## Hvad er med?
Kun de største og bedst kendte aftaler, hvor lande lover hinanden hjælp ved angreb. Der findes mange flere aftaler mellem to lande.`],
['Opdagelsesrejser', `
Fjorten store rejser fra Leif den Lykkelige til Knud Rasmussen.
- Vælg Klassikere og derefter De store opdagelsesrejser, eller brug tasten U.
- Klik på en rute på kortet eller i listen.
- Tryk Følg rejsen for at se den blive tegnet stop for stop.
- Klik på et stop for at zoome ind og læse, hvad der skete.
- Hele linjer er til søs, og stiplede er over land.
- Rejserne i Arktis og til Sydpolen vises på globussen, for der er det flade kort meget strakt.
## Hvor præcist er det?
Ruterne viser hovedtrækkene. Fra de ældste rejser findes der kun fortællinger, så dem ved man mindst om. Længden er målt på kortets rute, ikke i skibets logbog.`],
['Kulturgeografi', `
Hvor bor menneskene, hvor gamle er de, hvad taler og tror de, hvor flytter de hen, og hvem går i skole?
- Vælg Kulturgeografi i menuen Oplev, og vælg et emne. Kortet skifter, og panelet fortæller, hvad du ser.
- Se udviklingen på kortet afspiller årene, og Hele ranglisten viser alle lande.
## Befolkningspyramiden
- Den viser mænd til venstre og kvinder til højre i grupper på fem år. Bred forneden betyder mange børn, bred foroven mange ældre.
- Træk i årstallet, eller tryk Afspil, og se et land blive ældre siden 1960.
- Vælg et andet land under Sammenlign med. Det tegnes som et orange omrids.
- Behold omridset gemmer årets figur, så du kan sammenligne med et andet år.
- Knappen findes også på hvert landeopslag.
## Religioner
- Kortet viser den største religion i hvert land. Striber betyder, at to er næsten lige store.
- Vælg en enkelt religion i listen for at se, hvor stor en del af befolkningen den har i hvert land.
- Klik på et land for at se hele fordelingen. Den findes også på landeopslaget.
## Sprog og sprogfamilier
- Farven viser sprogfamilien. Klik på kortet for at se, hvilket sprog der tales, hvem det er i familie med, og om det er truet.
- Klik på en farve i forklaringen for at fremhæve familien, eller søg efter et sprog i panelet.
- Hvert sted har kun ét sprog på kortet, også hvor folk taler flere.
## Verdens største byområder
- Cirklens areal viser, hvor mange der bor i byen. Klik på en by for at se dens udvikling fra 1975 til 2050.
- Røde cirkler er FN’s tal, og lilla er en fremskrivning.
- FN tæller sammenhængende, tæt bebyggelse og ikke kommuner. Derfor kan tallene være anderledes, end du er vant til.
## Hvor nye er tallene?
Tallene fra Verdensbanken opdateres af sig selv, og årstallet står ved hvert land. Bytallene er fra FN’s udgave fra 2025 og følger med programmet. Det gør kortene over religion og sprog også, så de ændrer sig kun med nye udgaver af atlasset.`],
['Erhvervskort', `
Som i skoleatlasset viser symbolerne, hvor verdens varer kommer fra: landbrug, fiskeri, energi, råstoffer og industri.
- Vælg Erhvervskort i menuen Oplev, eller brug tasten 9.
- Zoom ind for at se flere steder.
- Klik på et symbol eller en vare for kun at se den. Store producentlande bliver farvet.
- Fjern et flueben for at skjule en hel gruppe.
- Bogstaver som Fe og Cu er de kemiske tegn for jern og kobber.
I landeopslaget viser Erhverv, hvor mange der arbejder i landbrug, industri og service, og hvilke symboler landet har på kortet.
## Om kortet
Kortet er tegnet til atlasset og viser vigtige områder, ikke alle. Beskæftigelsen kommer fra Verdensbanken og opdateres sammen med de andre tal.`],
['Dyrenes udbredelse', `
Kortet viser, hvor 73 udvalgte dyr lever, og hvordan jorden er delt i store dyreregioner.
- Vælg Dyrenes udbredelse i menuen Oplev, og klik på et dyr på kortet eller i listen.
- Klik på navnet på en region for at læse om den og se dens dyr.
- Skravering viser, hvor dyret levede før, og pile viser trækruter.
- Slå Vis, hvor dyret er set til for at hente rigtige observationer fra GBIF, den internationale database over jordens arter.
Dyrene står også i landeopslaget, under Hvad er her? og i søgningen.
## Om kortet
Udbredelsen er tegnet til atlasset og stærkt forenklet. Dyrene lever ikke overalt i det farvede område. Billeder og truethed hentes fra Wikidata en gang om måneden.`],
['Nationalparker', `
Verdens fredede natur på kortet: ørkener, regnskove, koralrev, vulkaner og Danmarks egne fem nationalparker.
- Vælg Nationalparker i menuen Oplev. Du kan også slå dem til under Lag, så de bliver stående på kortet.
- Et symbol viser landskabet på de udvalgte steder. Zoom ind for at se flere.
- De grønne prikker er resten af verdens nationalparker.
- Klik på en landskabstype for kun at se den, og ordn listen efter verdensdel, størrelse eller alder.
Nationalparkerne kan også findes med søgefeltet, og de står i landeopslaget og under Hvad er her?
## Om kortet
Teksterne om de udvalgte steder er skrevet til atlasset. Resten hentes fra Wikidata en gang om måneden, og der kan være fejl og huller. Et sted vises som et punkt midt i området. Grænserne er ikke med, fordi den store verdensdatabase over dem ikke må deles frit.`],
['Felttog og fronter', `
Historiske kort i skoleatlassets stil. De viser, hvordan landskab, afstande og floder var med til at forme historien.
- Vælg Felttog og fronter i menuen Oplev, eller brug tasten A.
- Klik på et punkt i forløbet, eller på en linje eller et nummer på kortet, for at læse om det.
- Den lyse skygge ligger på den side, der var besat. Pilene viser hovedretningen.
- På kortet over 1812 viser båndets bredde, hvor mange soldater der var tilbage.
- Hvorfor netop her? forklarer, hvad geografien betød.
- Kortene kan deles og gemmes som andre kort. Brug pilen under zoomknapperne.
## Om linjerne
Linjerne er tegnet til atlasset efter flere kilder og er forenklede. I virkeligheden flyttede fronterne sig hver dag, og nogle steder var der slet ingen sammenhængende front.`],
['Flagtavlen', `
Alle verdens flag på ét opslag.
- Vælg Klassikere og derefter Flagtavlen, eller brug tasten F.
- Søg efter et land, eller vælg en verdensdel.
- Klik på et flag for at slå landet op.
- Sæt flueben ved Skjul navnene, og gæt selv. Klik på et flag for at se svaret.`],
['Klimazoner og plantebælter', `
De to klassiske farvekort fra det gamle skoleatlas.
- Vælg Klima over kortet, eller brug tasten C. Vælg derefter Klimazoner eller Plantebælter i listen.
- Klik på kortet for at læse om zonen og se klimaet netop der.
- Klik på en zone i forklaringen for at fremhæve den på hele kloden. Klik igen for at se alle.
- Under Hvad er der her? står stedets klimazone og plantebælte også.
## Klimazoner
Kortet bruger Køppens inddeling, som er den mest udbredte i verden. Den bygger på temperatur og nedbør måned for måned. Danske skoleatlas bruger tit Vahls inddeling i stedet, så grænserne kan ligge lidt anderledes end i din gamle bog. De 31 Køppen-typer er samlet i 15 zoner, og den præcise kode står, når du klikker.
## Plantebælter
Kortet viser den natur, der ville være uden mennesker. Derfor er Danmark løvskov, selv om det meste er marker.
## Hvor præcist er det?
Et felt på kortet er cirka 5 km. Grænserne er glidende i virkeligheden, og små områder kan mangle. Klimakortet viser årene omkring 1986 til 2010, og zonerne flytter sig langsomt, når klimaet ændrer sig.`],
['Havstrømme', `
De store strømme i verdenshavene. Røde pile er varme strømme, blå er kolde.
- Tryk Havstrømme under Lag, eller brug tasten O.
- Klik på en strøm, eller vælg den i listen, for at læse, hvad den betyder for klimaet.
- Strømmene kan vises sammen med alle korttyper. Prøv dem oven på klimazonerne: kolde strømme ligger ofte ud for ørkener.
## Hvor præcist er det?
Pilene viser hovedretningen som i et skoleatlas. De rigtige strømme bugter sig og ændrer sig med årstid og vind. Somalistrømmen og Monsunstrømmen vender helt om; de er vist, som de løber om sommeren.`],
['Bjerge og floder', `
Tavlen fra de gamle atlas: verdens kendte bjerge ved siden af hinanden og floderne lagt ud efter længde.
- Vælg Klassikere og derefter Bjerge og floder, eller brug tasten B.
- Farverne viser verdensdelen. Klik på en verdensdel for at fremhæve den.
- Vælg Størst først eller Efter verdensdel.
- Klik på et bjerg eller en flod for at rejse derhen på kortet.
## Om tallene
Flodlængder svinger fra bog til bog, fordi man ikke er enige om, hvor en flod begynder. Tavlen viser et udvalg og er ikke en fuld rangliste.`],
['Quiz', `
Vælg Quiz i menuen, eller brug tasten Q. Vælg derefter område, sværhed og en af de seks quizzer.
- Find landet: Klik på det rigtige land. Kortet viser ingen navne. Helt små lande har en ring, så du kan ramme dem.
- Find byen: Klik så tæt på byen, som du kan. Jo tættere på, jo flere point.
- Hvilket land er det, Hovedstæder og Flag: Vælg mellem fire svar. Du kan bruge tasterne 1 til 4.
- Blandet: Lidt af det hele.
Enter går videre til næste spørgsmål, og Esc stopper quizzen.
## Bagefter
Du kan se dine svar, læse om landene og øve dem, du missede. Den bedste score for hver quiz gemmes i din egen browser.`],
['Jordens opbygning', `
Tavlen viser Jorden skåret op, så du kan se skorpen, kappen og kernen.
- Vælg Klassikere og derefter Jordens opbygning, eller brug tasten I.
- Klik på et lag for at læse om det.
- Træk i Rejs ned i Jorden for at følge dybde, temperatur og tryk helt ind til midten.
- Under tegningen kan du se, hvad der sker, når pladerne mødes. Vis på kortet viser et rigtigt eksempel sammen med de seneste jordskælv.
## Om tallene
Dybde, tæthed og tryk kendes godt fra jordskælvsbølger. Temperaturerne er skøn.`],
['Historisk atlas', `
Bladr gennem 12.000 års historie, og se riger opstå, vokse og forsvinde.
- Vælg Historisk over kortet, eller brug tasten H.
- Træk i skyderen, brug pilene, eller tryk Afspil for at gå gennem 52 kort fra 10.000 f.Kr. til 2010.
- Panelet fortæller kort om verden og Danmark i hvert årstal og viser de største riger.
- Klik på et rige for at se, hvor stort det var gennem tiden, og læse om det på Wikipedia.
- Skriv et navn under Find et rige for at hoppe til det år, hvor det var størst.
## Hvem har hersket her?
Klik på kortet, og tryk Stedets historie. Så ser du, hvem der har haft magten netop der på alle kortene.
## Sammenlign med i dag
Sæt flueben ved Nutidens grænser eller Nutidens byer. Hold musen over et rige for at se, hvilket land det er i dag.
## Farver og grænser
- Samme magt har samme farve i alle år. Kolonier har moderlandets farve.
- Fuldt optrukne grænser er nogenlunde sikre. Stiplede er omtrentlige.
- Områder uden farve havde ikke et kendt rige på kortet. Det betyder ikke, at de var ubeboede.
## Hvor præcist er det?
Kortene er frivilliges arbejde og under stadig udvikling, så brug dem til overblik og ikke som bevis. Der er kun kort for de viste år, og et rige kan være opstået og forsvundet imellem dem. Kysten er nutidens i alle år. I Nordamerika og Australien bygger flere af kortene på nutidige oplysninger om oprindelige folks områder.
Navnene på store riger er oversat til dansk. Mange mindre folk og riger står med kildens navn.`],
['Tidsrejse', `
Se verden forandre sig fra 1960 til i dag. Temakortet skifter farve år for år, mens fx levealderen stiger, og familierne bliver mindre.
- Vælg Tema over kortet, vælg et tal, og tryk på Tidsrejse. Tasten J gør det samme.
- Rejsen starter af sig selv. Tryk Pause for at standse, eller træk i skyderen for at gå til et bestemt år.
- Vælg langsom, normal eller hurtig.
- Hold musen over et land for at se tallet for det år.
- Vælg en verdensdel for kun at følge den, eller et andet tal for at skifte emne undervejs.
- Afslut eller Esc fører tilbage til de nyeste tal.
## Sådan læses farverne
Farvegrænserne er de samme i alle år. Bliver et land mørkere, er tallet altså steget. På det almindelige temakort er grænserne kun beregnet ud fra de nyeste tal.
## Manglende tal
Mangler et år, bruges det seneste tal, hvis det højst er fem år gammelt. Ellers er landet gråt. Nogle emner begynder først senere, fx skov og internetbrugere.
Kortet viser nutidens grænser i alle år. Vil du se de gamle grænser, så vælg Historisk.
Første gang du vælger et emne, kan det tage lidt tid at hente. Derefter er det gemt.`],
['Dag og nat', `
Se, hvor på jorden det er dag og nat lige nu.
- Tryk på Dag og nat under Lag, eller brug tasten M.
- Den gule linje viser, hvor solen står op. Den orange linje viser, hvor den går ned.
- Solsymbolet viser det sted, hvor solen står lodret på himlen.
- På natsiden ser du lysene fra verdens byer.
- Overgangen mellem dag og nat er tusmørket.
## Rejs i døgnet og året
- Træk i skyderen for at skifte klokkeslæt. Klokken er din egen tid.
- Vælg en dato, og sammenlign fx 21. juni med 21. december for at se midnatssol og polarnat.
- Lige nu går tilbage til det rigtige tidspunkt, og så følger kortet med uret.
Prøv det på globussen, og drej rundt om jorden. Lysene er et fast billede fra NASA og viser ikke lyset lige nu.`],
['Mine steder', `
Sæt dine egne nåle på kortet med noter og fotos, og hold styr på, hvilke lande du har besøgt.
- Åbn med Mine steder i menuen eller tasten E.
- Sæt en nål: klik på kortet, og skriv navn, dato og noter. Vælg mellem Besøgt, Vil gerne hen, Favorit og Hjem.
- Tilføj fra fotos: vælg mange fotos på én gang. Har de en position (GPS), lægger de sig selv på kortet. Fotos taget inden for 1 km samles på samme sted.
- Fotos uden position kan du selv sætte på kortet bagefter.
- På et byopslag eller under Hvad er der her? kan du trykke Gem i mine steder.
- Gemmer du et sted, du har besøgt, bliver landet farvet. Sletter du det sidste sted i landet, forsvinder farven igen.
- På et landeopslag kan du trykke Har besøgt eller Vil gerne hen. Landet bliver farvet, og du ser, hvor stor en del af verden du har set.
- Ligger flere nåle tæt, vises et tal. Klik for at zoome ind.
## Hvem kan se dem?
Kun dig. Alt gemmes i din egen browser og sendes ikke til serveren. Andre, der bruger atlasset, har deres egne steder. Deler I den samme bruger på den samme computer, deler I dog også steder.
## Pas på dine steder
- De findes kun i den browser, hvor du lavede dem. Rydder du browserens data, forsvinder de. Et privat vindue glemmer dem, når det lukkes.
- Tryk Gem en kopi en gang imellem. Det giver en fil, som kan hentes ind igen, også på en anden computer eller telefon.
- Flytter atlasset til en ny adresse, så gem en kopi på den gamle og hent den på den nye.
## Fotos
JPEG, PNG og WebP kan bruges, og DNG, når filen har et indbygget JPEG-billede. Fotos gøres mindre (1600 punkter), så originalerne skal du stadig selv passe på.`],
['Hvad er der her?', `
Klik hvor som helst på jorden, også midt i ørkenen eller ude på havet, og få at vide, hvad der er.
- Tryk på Hvad er her? i menuen, eller brug tasten X, og klik på kortet. Tryk igen eller på Esc for at stoppe.
- Du kan også altid højreklikke på kortet uden at slå noget til.
- Et tilfældigt sted flyver dig til et sted, du nok aldrig har tænkt over.
## Det får du at vide
- Højden over havet eller havdybden og et tværsnit af landskabet 200 km mod vest og øst.
- Land, landskab eller hav, klokken, vejret og afstanden til København.
- Den nærmeste by og den nærmeste storby med retning og afstand.
- Wikipedia-artikler om steder inden for 10 km, bjerge, søer og floder inden for 250 km og verdensarv inden for 200 km.
- Hvor du kommer ud, hvis du graver lige ned gennem jorden.
- Stedets historie viser, hvem der har hersket der gennem tiden.
## Hvor præcist er det?
Højden gælder netop det punkt, du klikker på, og få hundrede meter kan gøre stor forskel i en bakket by. Klikker du på et bynavn, bruges byens centrum. Skarpe bjergtoppe bliver lidt for lave. Tværsnittet er strakt i højden, så forskellene kan ses.
Højdetjenesten er gratis og har en grænse på 1.000 opslag i døgnet. Steder, du har set før, huskes.
Adressen i browseren følger stedet, så du kan gemme eller sende det.`],
['Vejrkort', `
Se vejret over hele verden og fem dage frem, med vinden som striber, der bevæger sig.
- Tryk på Vejrkort under Lag, eller brug tasten W. Afslut slår det fra igen.
- Vælg temperatur, regn og sne, vindstyrke eller lufttryk i panelet. Farveskalaen står under valget.
- Striberne viser, hvor vinden blæser hen. De bevæger sig hurtigst, hvor det blæser mest. Flueben ved Vis vinden som striber slår dem til og fra.
- Hold musen over kortet for at se temperatur, vind og nedbør på stedet.
## Prognosen
- Træk i tidslinjen nederst, eller tryk Afspil. Hvert trin er 3 timer.
- Første gang et tidspunkt hentes, tager det lidt tid. Derefter er det gemt.
- Er Dag og nat slået til, følger skyggen med prognosen.
## Sådan læses det
- Om vinteren kan du se de kolde lavtryk i Nordatlanten dreje mod uret. På den sydlige halvkugle drejer de med uret.
- Lilla nedbør er sne. Det er et skøn ud fra temperaturen ved jorden.
- Farver, temperaturer og vind er beregnet af en vejrmodel og ikke målt.
## Hvor præcist er det?
Nettet er groft, omkring 150 km mellem punkterne. Bjerge, kyster og enkelte byger er ikke med. Klik på en by for at få en lokal udsigt. Brug ikke kortet til sejlads, flyvning eller varsler om farligt vejr.`],
['Tidszoner', `
Det klassiske opslag med verdens tidszoner, men med det rigtige klokkeslæt.
- Tryk på Tidszoner under Lag, eller brug tasten Z. Tryk igen for at slå det fra.
- Byerne på kortet viser, hvad klokken er. Hold musen over et land for at se forskellen til dig.
- Klik et sted på kortet for at se tidszonen, sommertid og byer med samme tid.
- Zoner med samme time har samme farve. Stribede zoner afviger med halve eller kvarte timer, fx Indien og Nepal.
- Den røde linje i Stillehavet er datolinjen. Nederst på kortet står tiden til havs.
## Mine ure
- Skriv en by under listen for at tilføje den, eller tryk Føj til mine ure på et byopslag. Krydset fjerner den.
- Urene huskes i browseren.
## Find et fælles tidspunkt
- Hver stribe viser dit døgn fra midnat til midnat med byens egne klokkeslæt i felterne.
- Grøn er arbejdstid kl. 8 til 17, gul er vågen tid, og mørkeblå er nat.
- Klik i en stribe, eller træk i skyderen øverst. Så flytter alle ure og kortet sig med. Er dag og nat slået til, følger skyggen også med.
- Lige nu går tilbage til det rigtige tidspunkt.
## Sommertid
Klokken regnes ud af browserens egen tidszonedatabase, så sommertid passer af sig selv. Ændrer et land regler, skal browseren være opdateret for at kende dem.`],
['Jordskælv og vulkaner', `
Se, hvor jorden ryster og ryger lige nu.
- Tryk på Jordskælv og vulkaner under Lag, eller brug tasten V. Tryk igen for at slå det fra.
- Slå jordskælv, vulkaner og pladegrænser til og fra øverst i panelet.
- Vælg perioden: seneste døgn, uge eller måned.
- Klik på en cirkel, en trekant eller en linje i listen for at læse mere.
## Jordskælv
- Jo større cirkel, jo kraftigere skælv.
- Rød er den seneste time, orange det seneste døgn og gul er ældre.
- Styrken er målt, så ét trin op svarer til omkring 32 gange mere energi. Skælv under 2,5 er sjældent til at mærke.
- Skælv nær overfladen mærkes normalt kraftigere end dybe skælv.
- Listen hentes igen hvert 5. minut, mens laget er slået til.
## Vulkaner
- Rød trekant: i udbrud eller uro ifølge Smithsonians ugerapport eller NASA's liste over åbne udbrud.
- Brun trekant: har haft udbrud siden år 1900.
- Grå trekant: andre vulkaner, der har været aktive i de seneste ca. 12.000 år. De kommer frem, når du zoomer ind.
## Pladegrænser
De røde linjer er grænserne mellem jordens plader. Læg mærke til, hvordan både skælv og vulkaner følger dem, især hele vejen rundt om Stillehavet.
## Vigtigt
Atlas er ikke et varslingssystem. Følg altid de lokale myndigheder, hvis du er et sted med fare for jordskælv, tsunami eller vulkanudbrud.`],
['Landefakta', `
Når du vælger et land, vises et opslag til højre.
- Øverst flag, navn, landets navn på dets eget sprog og status.
- Land og folk: hovedstad, verdensdel, sprog, nabolande og hvad klokken er.
- Styre: styreform, statsoverhoved og regeringschef.
- Tal og udvikling: 36 tal i grupper med værdi, årstal og placering blandt verdens selvstændige stater. Under navnet står tallet for hele verden, når Verdensbanken har det.
- Landets del af verden: hvor stor en del af alle mennesker, alt land og verdens BNP landet står for.
- Praktisk: valuta med dagens kurs, højeste punkt, kørselsside, telefonkode og internetdomæne.
- Vejret i hovedstaden, en tekst fra Wikipedia, de største byer og landets verdensarv.
## Grafen
Klik på en linje i tabellen for at se udviklingen. Peg på grafen for at se værdien i et bestemt år.
## Del et opslag
Adressen i browseren følger det land eller sted, du ser. Kopiér den for at gemme eller sende opslaget.`],
['Byopslag, vejr og klima', `
Klik på en by på kortet, eller find den i søgefeltet.
- Fakta: indbyggere, areal, højde over havet, borgmester og grundlæggelse, når Wikidata har dem.
- Vejret lige nu: temperatur, vind, fugtighed, solopgang og solnedgang samt udsigten for de næste dage.
- Gadekort åbner byen på OpenStreetMap.
## Klimadiagrammet
Det klassiske diagram fra atlasset. Blå søjler er nedbør pr. måned (højre akse), den røde kurve er middeltemperaturen (venstre akse), og det lyserøde bånd går fra nattens laveste til dagens højeste temperatur.
- Peg på en måned for at se tallene.
- Diagrammet bygger på de seneste ti hele år og beregnes igen hvert år.
## Om tallene
Vejr og klima kommer fra Open-Meteo. Ved kyster og i bjerge kan tallene afvige lidt fra den lokale vejrstation.`],
['Sammenlign lande', `
Sæt to lande op side om side, fx Danmark og Sverige.
- Åbn med Sammenlign i menuen, tasten K eller knappen i et landeopslag.
- Vælg landene i de to lister. Byt om bytter dem.
- Venstre land er blåt, højre land er orange.
- Det største tal står med fed, og i midten står, hvor mange gange større det er.
- Nederst er en fælles graf. Vælg, hvilket tal den skal vise.`],
['Rangliste', `
Ranglisten svarer til tabellerne "Verdens største lande" og "Flest indbyggere" i det gamle atlas.
- Åbn med Rangliste i menuen eller tasten R.
- Vælg, hvad der skal sorteres efter, og eventuelt en verdensdel.
- Knappen Største først vender rækkefølgen.
- Kun selvstændige stater udelader områder som Grønland og Puerto Rico.
- Klik på et land for at vise det.
- Kopiér listen lægger den i udklipsholderen, klar til at sætte ind i et regneark.`],
['Fagordbog', `
Hvad er et delta, en moræne eller en monsun? Ordbogen forklarer 190 geografiske begreber i få linjer.
- Vælg Fagordbog i menuen Find, eller skriv begrebet i søgefeltet øverst.
- Søg i ordbogen, eller vælg et emne, for eksempel Kyst og hav.
- Mange begreber har et rigtigt eksempel. Kortet flyver selv derhen, og knapperne viser flere eksempler.
- Se også fører videre til beslægtede begreber, og pilene bladrer i ordbogen.
## Landskabets former
Tavlen er en tegning af et opdigtet landskab. Klik på et navn for at læse om det, og se derefter et rigtigt eksempel på kortet. Den findes også under Klassikere.
## Om teksterne
Forklaringerne er skrevet til atlasset og er korte. Nogle begreber bruges lidt forskelligt fra bog til bog.`],
['Navneregister', `
Som registret bagerst i det gamle atlas: lande, byer, floder, søer, have, bjerge, ørkener, øer og verdensarv i alfabetisk orden.
- Åbn med Register i menuen eller tasten N.
- Skriv i søgefeltet, vælg en kategori, eller klik på et forbogstav.
- Der søges både på dansk og engelsk, så "Danube" finder Donau.
- Søgefeltet øverst finder også navne med stavefejl og læser positioner, fx 55.68, 12.57 eller 55°41′ N, 12°34′ Ø.
- Klik på et navn for at se det på kortet. Floder og søer fremhæves med rødt i hele deres længde.
## Senest besøgte
Menuen Find og tasten Y viser de seneste 40 lande, byer og steder, du har slået op. De seneste syv kommer også frem, når du klikker i det tomme søgefelt. Listen gemmes kun i din egen browser, og du kan rydde den.`],
['Mål afstand', `
Mål afstanden mellem to eller flere steder, fx København til New York eller en hel rundrejse.
- Tryk på Mål afstand i menuen eller tasten D.
- Klik på kortet for at sætte punkter. Klikker du på en by, bruges byens præcise position.
- En stiplet linje følger musen og viser afstanden til næste punkt.
- Højreklik, Backspace eller Fortryd punkt fjerner det sidste punkt.
- Esc eller Afslut stopper målingen.
## Om tallene
Ruten er den korteste vej over jordkuglen, sådan som fly flyver. Derfor ser den ofte buet ud på det flade kort. Skift til globus for at se den lige. Flyvetiden er et overslag på 850 km/t plus en halv time.`],
['UNESCO’s verdensarv', `
Slå laget til under Lag og Verdensarv for at se alle steder på UNESCO's verdensarvsliste.
- Orange prik: kulturarv. Grøn prik: naturarv.
- Halvt orange og halvt grøn: både kultur og natur.
- Blå prik: typen er ikke angivet i Wikidata.
- Er der ikke plads til alle, vises nogle af dem først, når du zoomer ind.
Klik på en prik for at se billede, beskrivelse, årstal og udvælgelseskriterier.`],
['Datakilder og opdatering', `
Alle kilder er gratis og kræver ingen nøgle eller konto.
- Verdensbanken: statistik. Hentes igen efter 7 dage.
- Landenes areal følger med programmet. Oversøiske områder tæller ikke med, så Danmark er uden Grønland og Norge uden Svalbard.
- Wikidata: styre, højeste punkt, kørselsside, byfakta og verdensarv. Hentes igen efter 3 til 30 dage.
- Wikipedia: korte tekster og billeder. Hentes, når du åbner et opslag.
- Open-Meteo: vejr hvert 10. minut og klima én gang om året. Gratis til privat brug.
- ExchangeRate-API: valutakurser én gang i døgnet.
- Natural Earth: grænser, floder, søer og navne. Følger med programmet.
- Historical Basemaps: historiske grænser. Følger med programmet.
- Timezone Boundary Builder: tidszonernes grænser. Følger med programmet.
- FN, World Urbanization Prospects 2025: verdens største byområder. Følger med programmet.
- GeoNames: mindre byer. Følger med programmet. Indbyggertallet på byopslaget hentes nyt fra Wikidata, når byen findes der.
- Mapzen Terrain Tiles via OpenTopoData: højde og havdybde. Hentes, når du slår et sted op.
- NOAA GFS via PacIOOS: vejrkortet. Hentes igen efter 3 timer.
- USGS: jordskælv. Hentes igen hvert 5. minut, mens laget er slået til.
- Smithsonian og NASA: vulkaner. Aktive hentes hver 6. time, hele listen hver måned.
## Opdatér selv
Er det dit eget atlas, og er du logget ind, så åbn Data, og tryk Opdatér alt nu. En kilde kan tidligst hentes igen efter 10 minutter, så de gratis tjenester ikke belastes.
## Uden internet
Alt, der er hentet, gemmes i databasen på serveren. Er der ingen forbindelse, bruges de gemte tal.
Browseren gemmer også kortet, så atlasset kan åbnes, når serveren er stoppet. Under Data, Uden forbindelse, kan du gemme hele atlasset eller slette kopien igen. Det kræver, at atlasset åbnes med https eller på localhost.
## Hvor nye er tallene?
Verdensbankens tal er typisk et til to år gamle, fordi landene selv skal indberette dem først. Årstallet står ved hvert tal.
## Grænser
Grænserne følger Natural Earth. Omstridte områder kan se anderledes ud i andre atlas. Taiwan og enkelte småområder findes ikke i Verdensbankens tal.`],
['Tastaturgenveje', `
* F1|Åbner hjælpen
* S eller Ctrl+F|Gå til søgefeltet
* R|Rangliste
* K|Sammenlign lande
* N|Navneregister
* T|Dagens land
* Y|Senest besøgte
* D|Mål afstand
* B|Bjerge og floder
* I|Jordens opbygning
* Q|Quiz
* A|Felttog og fronter
* 9|Erhvervskort
* F|Flagtavlen
* U|Opdagelsesrejser
* E|Mine steder
* X eller højreklik|Hvad er der her?
* G|Skift mellem fladt kort og globus
* J|Tidsrejse til og fra
* C|Klimazoner og plantebælter til og fra
* O|Havstrømme til og fra
* H|Historisk atlas til og fra
* M|Dag og nat til og fra
* V|Jordskælv og vulkaner til og fra
* Z|Tidszoner til og fra
* W|Vejrkort til og fra
* L|Zoom til det valgte land
* 1 til 8|Europa, Asien, Afrika, Nordamerika, Sydamerika, Oceanien, Antarktis, Norden
* 0 eller Home|Hele verden
* P eller Ctrl+S|Del eller gem kortet
* Esc|Luk opslaget eller stop målingen
## Når kortet er valgt
* Piletaster|Flytter kortet
* Enter|Slår stedet midt på kortet op
* + og -|Zoomer ind og ud
Bogstaverne bruges uden Ctrl, fordi browseren selv bruger fx Ctrl+N og Ctrl+T.`],
['Privatliv', `
Atlasset kender dig ikke. Der er ingen konto, ingen reklamer og ingen statistik over, hvad du ser på.
## I din egen browser
- Dine indstillinger, Mine steder, fotos, senest sete opslag og quizresultater ligger kun i din browser. De sendes ikke til serveren. Du kan slette dem i browserens indstillinger.
- Vælger du sprog, husker en cookie valget i et år. Den indeholder kun sproget.
## På serveren
- Slår du et sted op, henter serveren svaret fra Wikipedia, vejrtjenesten og de andre kilder. Kilderne ser serverens adresse og ikke din.
- For at stoppe misbrug laver serveren din internetadresse om til en kode og tæller, hvor meget der hentes. Selve adressen gemmes ikke, og koden slettes igen.
- Rapporterer du en fejl, gemmes det, du skriver. Skriver du en e-mailadresse, slettes den senest 30 dage efter, at sagen er lukket, og altid efter et år.
- Den, der driver webserveren, kan have en almindelig log over besøg. Den styrer atlasset ikke.
## Billeder
Billeder ved opslag hentes direkte fra Wikimedia, som driver Wikipedia. De kan derfor se din internetadresse, men ikke hvilken side du kom fra.
## Links
Trykker du på et link til en anden side, gælder den sides egne regler.`],
['Rapportér en fejl', `
Finder du noget, der ikke passer, kan du sige det direkte fra atlasset. Tryk på Rapportér en fejl nederst på kortet eller under et opslag. Den findes også i menuen Værktøj.
- Vælg, om det er et stednavn, landeoplysninger, historie, forældede data, oversættelse, en kortgrænse eller noget, der mangler.
- Skriv, hvad der er forkert, og gerne hvor det rigtige står.
- Atlasset sender selv det kort med, du ser. Zoom ind på stedet først, hvis fejlen er på kortet.
## Hvad bliver sendt?
Det, du skriver, kortet på skærmen, sproget og atlassets version. Dine egne steder kommer ikke med. Skriver du en e-mailadresse, bruges den kun til at svare dig.
Din internetadresse gemmes ikke. Serveren laver den om til en kode, så ingen kan sende hundredvis på en gang, og koden slettes igen.
## Har du selv sat atlasset op?
Åbn siden indberetninger.php, og log ind med dit kodeord. Dér kan du se kortet, som brugeren så det, og sætte fejlen til rettet eller afvist. Når du er logget ind, er der også en knap under Værktøj, Data.`],
['Kvalitetskontrol', `
Atlasset kan kontrollere sig selv.
- Kontrollen er kun for den, der har sat atlasset op. Åbn siden kvalitet.php, og log ind med dit kodeord. Bagefter er der også en knap under Værktøj, Data.
- Tryk på Start kontrollen, og lad fanen være synlig. Den tager et par minutter.
- Rød betyder fejl, gul betyder, at noget skal ses efter.
- Tryk på Kopiér rapporten, hvis du vil sende resultatet til andre.
Kontrollen ser på serveren, sikkerheden, filerne, kilderne på nettet, tallene og alle sider på hvert sprog. Dine egne steder og indstillinger bliver ikke ændret. Næste gang kan du se, hvilke fejl der er nye, og hvilke der er rettet.`],
['Fejlfinding', `
## Atlasset starter ikke
- Åbn tjek.php i samme mappe. Siden viser, om serveren mangler noget, og hvad du skal gøre.
## Serveren svarer ikke
- Kortet, søgningen, de historiske kort og klassikerne virker stadig. Atlasset viser de senest gemte tal og prøver selv igen hvert halve minut.
## Tallene bliver ikke hentet
- Åbn Data. Under hver kilde står, hvad der gik galt.
- "Kilden svarede med fejl 403" fra Wikidata betyder ofte, at kontaktoplysningen mangler. Skriv din e-mail ved kontakt i filen app/config.php.
- "Kilden svarede med fejl 429" betyder for mange forespørgsler. Atlasset prøver selv igen senere.
## Start forfra
- Slet filen i mappen data, der begynder med atlas. Så hentes alt på ny, næste gang atlasset åbnes.`],
];

// Lokaliserede visningstekster.
HJAELP.forEach(q=>{q[0]=AtlasSprog.tekst(q[0]);q[1]=AtlasSprog.tekst(q[1]);});
