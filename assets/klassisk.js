// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
/* Det klassiske atlas: klimazoner, plantebælter, havstrømme og tavlen med bjerge og floder. */
const KLASSISK = (() => {
  // Koderne er kortets 31 Køppen-typer: nummer => kode og andel af jordens landareal i procent
  const KODE = 'x Af Am As Aw BSh BSk BWh BWk Cfa Cfb Cfc Csa Csb Csc Cwa Cwb Cwc Dfa Dfb Dfc Dfd Dsa Dsb Dsc Dsd Dwa Dwb Dwc Dwd EF ET'.split(' ');
  const AK = [0, 4.52, 3.26, .48, 11.61, 6.54, 5.27, 14.15, 3.37, 4.8, 3.01, .22, 1.48, .97, .02, 2.75, 1.15, .03, .91, 5.89, 9.68, .64, .08, .34, .8, .13, .39, .89, 1.7, .14, 9.41, 5.35];
  const klima = {
    navn: 'Klimazoner', en: 'Klimazone', fil: 'klima', kode: KODE, andel: AK, kilde: 'Klimakort: Rubel m.fl. (2017) efter Køppen og Geiger, via kgcPy (BSD). Viser klimaet omkring 1986–2010.',
    zoner: [
      ['Tropisk regnskovsklima', '#1f7a4d', ['Af'], 'Varmt og vådt hele året. Der er næsten ingen forskel på månederne, og det regner i dem alle.'],
      ['Tropisk monsunklima', '#5fae6e', ['Am'], 'Meget regn, men med en kort tør tid. Regnen kommer med monsunen, når vinden vender og blæser ind fra havet.'],
      ['Savanneklima', '#b9d05e', ['As', 'Aw'], 'Varmt hele året med en regntid og en lang tørtid. Klimaet hører til på begge sider af de tropiske regnskove.'],
      ['Varmt steppeklima', '#efc24f', ['BSh'], 'Varmt og tørt, men ikke så tørt som ørkenen. Regnen falder på få måneder og svigter nogle år. Sahel syd for Sahara er et kendt eksempel.'],
      ['Køligt steppeklima', '#f7e6a6', ['BSk'], 'Tørt med kolde vintre og ofte varme somre. Findes midt inde i de store lande, langt fra havet eller i læ bag bjerge.'],
      ['Varmt ørkenklima', '#df7a3c', ['BWh'], 'Meget lidt regn og stærk sol. Dagene er hede, men natten kan blive kold, fordi der ikke er skyer til at holde på varmen.'],
      ['Køligt ørkenklima', '#f1b489', ['BWk'], 'Meget lidt nedbør og kolde vintre. Gobi og de højtliggende ørkener i Asien hører til her.'],
      ['Middelhavsklima', '#c08bd0', ['Csa', 'Csb', 'Csc'], 'Tørre somre og milde vintre med regn. Findes ved Middelhavet og på vestkyster som Californien, det midterste Chile, Cape Town og det sydvestlige Australien.'],
      ['Fugtigt subtropisk klima', '#8ed2c2', ['Cfa', 'Cwa'], 'Varme, fugtige somre og milde vintre. Ligger mest på østsiden af kontinenterne, fx i det sydøstlige USA og det sydlige Kina.'],
      ['Subtropisk højlandsklima', '#c5b08c', ['Cwb', 'Cwc'], 'Mildt hele året med tørre vintre, fordi landet ligger højt i et varmt område. Det kaldes sommetider evigt forår.'],
      ['Mildt tempereret klima', '#4fa6ca', ['Cfb', 'Cfc'], 'Kølige somre, milde vintre og regn hele året. Findes mest i lande, hvor vinden blæser ind fra havet, men også i højtliggende tropiske byer som Nairobi. Det meste af Danmark hører til her.'],
      ['Fastlandsklima', '#93afe0', ['Dfa', 'Dfb', 'Dsa', 'Dsb', 'Dwa', 'Dwb'], 'Varme somre og kolde vintre med sne. Jo længere fra havet, jo større er forskellen på sommer og vinter.'],
      ['Koldt fastlandsklima', '#6780c2', ['Dfc', 'Dfd', 'Dsc', 'Dsd', 'Dwc', 'Dwd'], 'Lange, meget kolde vintre og korte somre. De koldeste vintre uden for iskapperne findes her, i det østlige Sibirien.'],
      ['Tundraklima', '#c9c6d8', ['ET'], 'Den varmeste måned er under 10 grader. Træer kan ikke vokse. Findes langs Ishavet og højt oppe i bjergene.'],
      ['Isklima', '#f4f8fb', ['EF'], 'Alle måneder er under frysepunktet i gennemsnit. Sneen smelter ikke, men bliver til is. Findes i Grønlands indre og på Antarktis.']] };
  const plante = {
    navn: 'Plantebælter', en: 'Plantebælte', fil: 'planter', kode: null, andel: [0, 13.58, 2.64, .44, 8.72, 2.63, 10.39, 14.58, 7.25, .76, 3.3, 5.93, 2.27, 17.74, .29, 9.47], kilde: 'Plantebælter: RESOLVE Ecoregions 2017 (CC BY 4.0), bearbejdet af Biome Atlas og Atlas.',
    zoner: [
      ['Tropisk regnskov', '#1f7a4d', [1], 'Høje, stedsegrønne træer i flere etager. Ingen andre steder på land lever så mange forskellige arter.'],
      ['Mangrove', '#d0437a', [14], 'Træer, der tåler saltvand og står på stylter af rødder langs tropiske kyster. De beskytter kysten og er børnestue for mange fisk.'],
      ['Tropisk tørskov', '#9fbb4d', [2], 'Løvtræer, der taber bladene i tørtiden i stedet for om vinteren.'],
      ['Tropisk nåleskov', '#5d9a7c', [3], 'Fyrreskove i varme bjergegne, mest i Mexico og Mellemamerika.'],
      ['Savanne', '#e6bd4e', [7], 'Græsland med spredte træer. Brande, tørke og store græssende dyr holder skoven borte.'],
      ['Ørken og halvørken', '#ea9a63', [13], 'Så tørt, at planterne står spredt eller helt mangler. Mange gemmer vand eller spirer kun, når det har regnet.'],
      ['Middelhavskrat', '#b57bb8', [12], 'Buske og små træer med hårde, stedsegrønne blade, der tåler den tørre sommer. Oliven, laurbær og timian hører til her.'],
      ['Steppe og prærie', '#f5e494', [8], 'Tempereret græsland uden ret mange træer. Jorden er ofte meget frugtbar, og meget af den er i dag dyrket med korn.'],
      ['Løvskov og blandingsskov', '#74bd6c', [4], 'Skov, der taber bladene om vinteren, ofte blandet med nåletræer. Det er Danmarks naturlige plantebælte, selv om det meste nu er marker og byer.'],
      ['Tempereret nåleskov', '#3f8f86', [5], 'Nåleskov i egne med milde eller bjergrige forhold, bl.a. i Alperne og Nordamerikas vestkyst med de kæmpestore redwoodtræer.'],
      ['Nordlig nåleskov (tajga)', '#5b8aa8', [6], 'Gran, fyr, lærk og birk i et bredt bælte rundt om hele Jorden. Det er et af verdens største skovområder.'],
      ['Bjerggræsland', '#b99a6b', [10], 'Græs og lave buske over trægrænsen eller på højsletter, fx i Tibet, Andesbjergene og Etiopien.'],
      ['Sump og oversvømmet græsland', '#8fc9e6', [9], 'Sletter, der står under vand en del af året, som Pantanal i Brasilien, Everglades i Florida og Sudd i Sydsudan.'],
      ['Tundra', '#c9c4dc', [11], 'Mos, lav, græs og dværgbuske. Jorden er ofte frossen lige under overfladen, og sommeren er for kort til træer.'],
      ['Is og klippe', '#f7fafc', [15], 'Gletsjere, indlandsis og nøgne fjelde næsten uden planter.']] };

  // Havstrømme: navn, v(arm)/k(old), bredde, tekst, punkter (længde, bredde) i strømmens retning
  const STROEM = [
    ['Golfstrømmen', 'v', 3, 'En af verdens stærkeste havstrømme. Den fører varmt vand fra Den Mexicanske Golf forbi Florida og op langs USA’s kyst, før den drejer ud i Atlanterhavet.', [[-83.5, 24.2], [-80.4, 24.9], [-79.6, 28], [-78.6, 31.3], [-74.6, 35.2], [-70, 37.8], [-63, 39.6], [-55, 40.8], [-49, 42.3]]],
    ['Den Nordatlantiske Strøm', 'v', 3, 'Golfstrømmens forlængelse mod Europa. Sammen med vestenvinden giver den Nordvesteuropa mildere vintre end andre steder på samme breddegrad.', [[-46, 43.4], [-40, 47], [-32, 50], [-23, 53], [-15, 57], [-9.5, 60]]],
    ['Den Norske Strøm', 'v', 2, 'Varmt atlantisk vand op langs Norge. Den holder havnene isfri helt op til Nordkap og videre til Murmansk.', [[-5, 61.6], [1, 63.4], [5.5, 65.8], [9, 68], [13, 70], [18, 71.4], [26, 72], [35, 71.6]]],
    ['Spitsbergenstrømmen', 'v', 1.5, 'Den nordligste gren af det varme atlanterhavsvand. Den holder havet vest for Svalbard åbent det meste af året.', [[14, 72.5], [12, 75], [9.5, 77.5], [8.5, 79.6]]],
    ['Irmingerstrømmen', 'v', 1.5, 'En varm gren, som drejer mod vest syd for Island. Den er en af grundene til, at Reykjavik har milde vintre.', [[-20, 57.5], [-24, 60.5], [-27, 63], [-31, 64.6], [-36, 63.8]]],
    ['Den Østgrønlandske Strøm', 'k', 2, 'Koldt vand og havis fra Ishavet ned langs Østgrønland. Isen gør kysten svær at besejle en stor del af året.', [[-5, 79], [-11, 75.5], [-17, 71.5], [-23, 68.8], [-32, 66], [-39, 62.8], [-42.5, 59.8]]],
    ['Den Vestgrønlandske Strøm', 'v', 1.5, 'Lunere vand op langs Vestgrønland. Den holder sydvestkysten åben for skibe om vinteren.', [[-46, 59.5], [-50.5, 61.3], [-54, 64.3], [-56, 67.5], [-58.5, 71], [-63, 74]]],
    ['Labradorstrømmen', 'k', 2.5, 'Koldt vand fra Arktis med isbjerge. Hvor den møder Golfstrømmen ved Newfoundland, opstår tæt tåge. Titanic sejlede ind i et af dens isbjerge i 1912.', [[-62, 69], [-60.5, 64], [-60, 60], [-55.5, 55.5], [-51.5, 51.5], [-49.8, 47], [-50.5, 43.6]]],
    ['Den Kanariske Strøm', 'k', 2, 'Køligt vand ned langs Marokko og Vestsahara. Næringsrigt vand fra dybet gør havet til et godt fiskefelt og giver kysten et tørt klima.', [[-12, 43], [-12.5, 37], [-15, 31], [-18.3, 25], [-20, 19], [-24, 15.8]]],
    ['Den Nordækvatoriale Strøm (Atlanterhavet)', 'v', 2, 'Passatvinden skubber vandet mod vest. Columbus fulgte den vej til Vestindien.', [[-27, 14.5], [-36, 14], [-46, 14.3], [-57, 15.8]]],
    ['Den Caribiske Strøm', 'v', 2, 'Varmt vand gennem Det Caribiske Hav og op mellem Mexico og Cuba, hvor det bliver til Golfstrømmen.', [[-60, 12.8], [-67, 14], [-74, 14.8], [-80, 17.3], [-85, 20.4], [-86, 23]]],
    ['Antillerstrømmen', 'v', 1.5, 'Løber nord om De Vestindiske Øer og slutter sig til Golfstrømmen.', [[-60, 19.2], [-66, 21], [-71.5, 23.3], [-75.8, 26.8], [-77.8, 29.5]]],
    ['Guineastrømmen', 'v', 1.5, 'Varmt vand mod øst langs Vestafrikas sydkyst ind i Guineabugten.', [[-17, 7.5], [-12, 4.6], [-6, 3.3], [1, 3.6], [7, 2.7]]],
    ['Den Sydækvatoriale Strøm (Atlanterhavet)', 'v', 2.5, 'Går mod vest på begge sider af ækvator og deler sig ved Brasiliens østligste hjørne.', [[6, -4], [-5, -5], [-17, -6], [-27, -7], [-32.8, -7.8]]],
    ['Den Nordbrasilianske Strøm', 'v', 2, 'Fører varmt vand fra ækvator mod nordvest forbi Amazonflodens munding.', [[-34, -4.2], [-39.5, -1], [-45, 2], [-50, 5.5], [-55.5, 9]]],
    ['Den Brasilianske Strøm', 'v', 2, 'Varmt vand sydpå langs Brasilien, indtil det møder den kolde Falklandsstrøm ud for Argentina.', [[-33.5, -10.5], [-36.3, -17], [-39.3, -22.8], [-45, -27.5], [-50, -33], [-52.8, -37.3]]],
    ['Falklandsstrømmen', 'k', 2, 'Koldt vand nordpå langs Argentina. Mødet med Den Brasilianske Strøm giver et rigt fiskeri.', [[-63.5, -54.5], [-60, -52.8], [-60.8, -48.5], [-59.5, -44], [-56.5, -39.8]]],
    ['Benguelastrømmen', 'k', 2, 'Koldt vand langs Namibia. Det er en vigtig grund til, at Namibørkenen ligger helt ud til havet, og at der er tåge, men næsten ingen regn.', [[16, -35], [13.7, -30], [11.8, -24], [9.3, -18], [4, -12.5]]],
    ['Vestenvindsdriften', 'k', 3.5, 'Den antarktiske cirkumpolare strøm er verdens største havstrøm. Den løber hele vejen rundt om Antarktis, fordi intet land spærrer, og den holder det varme vand borte fra isen.', [[-62, -57.5], [-50, -55], [-35, -51], [-15, -49.5], [5, -49.5], [22, -49]]],
    ['Vestenvindsdriften', 'k', 3.5, '', [[32, -47.5], [50, -47], [72, -48], [95, -50.5], [115, -52]]],
    ['Vestenvindsdriften', 'k', 3.5, '', [[125, -52.8], [145, -55], [162, -57.5], [180, -58]]],
    ['Vestenvindsdriften', 'k', 3.5, '', [[-172, -58], [-150, -57], [-125, -57], [-100, -58], [-78, -59]]],
    ['Mozambiquestrømmen', 'v', 1.5, 'Varmt vand mellem Madagaskar og Afrika. Den går over i Agulhasstrømmen.', [[42.3, -11.5], [41.6, -16.5], [38.5, -21.3], [36, -25.5]]],
    ['Agulhasstrømmen', 'v', 2.5, 'En af de stærkeste strømme på den sydlige halvkugle. Når den møder storme fra sydvest, kan der rejse sig kæmpebølger, som skibene frygter.', [[34, -28], [31.6, -31.3], [27.5, -34.4], [22.5, -36.5], [18.5, -38.3], [21, -40.5], [28, -40]]],
    ['Den Sydækvatoriale Strøm (Det Indiske Ocean)', 'v', 2, 'Passatvinden driver vandet fra Australien mod Madagaskar.', [[108, -13], [95, -13.2], [80, -12.6], [66, -12], [54, -10.8]]],
    ['Den Vestaustralske Strøm', 'k', 1.5, 'Køligt vand nordpå et stykke ude for Vestaustralien. Tættere på land løber den varme Leeuwinstrøm den modsatte vej.', [[109, -34], [107.5, -29], [106, -23.5], [101.5, -18.5]]],
    ['Somalistrømmen', 'k', 2, 'Skifter retning med monsunen. Om sommeren løber den stærkt mod nord og trækker koldt vand op fra dybet, som vist her. Om vinteren vender den.', [[42.5, -3], [46.5, 1.2], [50, 5.2], [52.8, 9.8]]],
    ['Monsunstrømmen', 'v', 1.5, 'Følger vinden i det nordlige Indiske Ocean: mod øst om sommeren, som vist her, og mod vest om vinteren.', [[58, 9.5], [67, 8], [76, 5.3], [85, 4.6], [93, 4.4]]],
    ['Kuroshio', 'v', 3, 'Stillehavets svar på Golfstrømmen. Navnet betyder »den sorte strøm« på japansk, fordi vandet er mørkeblåt.', [[123.5, 19.5], [123.3, 23], [126.3, 27.3], [130, 30], [134.5, 32.2], [139.5, 33.8], [143, 35.6], [149, 36.3]]],
    ['Nordstillehavsstrømmen', 'v', 2, 'Kuroshios forlængelse tværs over Stillehavet mod Nordamerika.', [[154, 37.5], [167, 39.5], [180, 41], [-165, 42.3], [-150, 44], [-139, 46]]],
    ['Alaskastrømmen', 'v', 1.5, 'Lunt vand op langs Canada og Alaska. Den giver kysten et mildt og meget regnfuldt klima.', [[-137, 48.5], [-134.8, 53], [-138.5, 57.3], [-146, 58.8], [-153, 56.5], [-160, 53.5]]],
    ['Den Californiske Strøm', 'k', 2, 'Koldt vand sydpå langs USA’s vestkyst. Den giver San Francisco sin berømte sommertåge.', [[-128, 47], [-126.8, 41.5], [-123.8, 36], [-119.3, 31], [-115.5, 25.5], [-114.5, 20.5]]],
    ['Oyashio', 'k', 2, 'Koldt, næringsrigt vand fra Beringshavet. Navnet betyder »forældrestrømmen«, fordi den føder så mange fisk.', [[165.5, 57], [161.5, 52], [156, 47.5], [149.5, 43.5], [144.5, 40.4]]],
    ['Den Nordækvatoriale Strøm (Stillehavet)', 'v', 2.5, 'Passatvinden driver vandet hele vejen fra Mellemamerika til Filippinerne.', [[-114, 13], [-135, 12.8], [-158, 12.6], [180, 12.8], [160, 13], [142, 13.3], [130, 14.2]]],
    ['Den Ækvatoriale Modstrøm', 'v', 1.5, 'Løber mod øst mellem de to strømme, der går mod vest. Under El Niño bliver den stærkere.', [[135, 4.4], [155, 5.4], [175, 6], [-165, 6.4], [-145, 6.8], [-125, 7.2], [-105, 7.6], [-91, 7]]],
    ['Den Sydækvatoriale Strøm (Stillehavet)', 'v', 2.5, 'Går mod vest langs ækvator. Bliver passatvinden svag, bremser strømmen, og El Niño kan opstå.', [[-93, -3.5], [-112, -4.5], [-132, -5.2], [-152, -6.5], [-171, -8], [173, -9]]],
    ['Humboldtstrømmen', 'k', 3, 'Koldt vand nordpå langs Chile og Peru, opkaldt efter Alexander von Humboldt. Den giver et af verdens rigeste fiskerier og er med til at gøre Atacamaørkenen så tør.', [[-78, -45], [-76.3, -38], [-74, -31], [-72.6, -24], [-75.5, -17.5], [-79.8, -11.5], [-83.5, -6.3], [-89, -4]]],
    ['Den Østaustralske Strøm', 'v', 2, 'Varmt vand sydpå langs Australiens østkyst. Det er strømmen, som skildpadderne rejser med på film.', [[154, -16], [154.8, -22], [155, -27.5], [153.6, -32.5], [151.8, -37.2]]]];

  // Tavlen: navn i atlasset, vist navn, højde i meter, verdensdel
  const BJERGE = [['Mount Everest', '', 8849, 'as'], ['K2', '', 8611, 'as'], ['Kanchenjunga', '', 8586, 'as'], ['Dhaulagiri', '', 8167, 'as'], ['Nanga Parbat', '', 8126, 'as'], ['Damavand', '', 5610, 'as'], ['Ararat', '', 5137, 'as'], ['Fuji', '', 3776, 'as'],
    ['Cerro Aconcagua', 'Aconcagua', 6961, 'sa'], ['Nevado Ojos del Salado', 'Ojos del Salado', 6893, 'sa'], ['Nevado Huascarán', 'Huascarán', 6768, 'sa'], ['Chimborazo', '', 6263, 'sa'],
    ['Denali', '', 6190, 'na'], ['Mount Logan', '', 5959, 'na'], ['Pico de Orizaba', '', 5636, 'na'], ['Mount Whitney', '', 4421, 'na'], ['Mount Rainier', '', 4392, 'na'], ['Mauna Kea', 'Mauna Kea, Hawaii', 4205, 'oc'], ['Gunnbjørn Fjeld', 'Gunnbjørn Fjeld, Grønland', 3694, 'na'],
    ['Mount Kilimanjaro', 'Kilimanjaro', 5895, 'af'], ['Mount Kenya', '', 5199, 'af'], ['Mount Stanley', '', 5109, 'af'], ['Ras Dejen', '', 4550, 'af'], ['Jebel Toubkal', 'Toubkal', 4167, 'af'],
    ['Gora Elbrus', 'Elbrus', 5642, 'eu'], ['Mont Blanc', '', 4806, 'eu'], ['Matterhorn', '', 4478, 'eu'], ['Mulhacén', '', 3479, 'eu'], ['Etna', '', 3357, 'eu'], ['Zugspitze', '', 2962, 'eu'], ['Olympen', '', 2917, 'eu'], ['Galdhøpiggen', '', 2469, 'eu'], ['Hvannadalshnúkur', '', 2110, 'eu'], ['Kebnekaise', '', 2097, 'eu'], ['Ben Nevis', '', 1345, 'eu'], ['Vesuv', '', 1281, 'eu'], ['Møllehøj', '', 171, 'eu'], ['', 'Himmelbjerget', 147, 'eu', 9.685, 56.105],
    ['Puncak Jaya', '', 4884, 'oc'], ['Mount Cook', '', 3724, 'oc'], ['Mount Kosciuszko', '', 2228, 'oc'], ['Uluru', '', 863, 'oc'], ['Vinson Massif', 'Vinson', 4892, 'an'], ['Mount Erebus', 'Erebus', 3794, 'an']];
  const FLODER = [['Nilen', '', 6650, 'af'], ['Amazonfloden', '', 6400, 'sa'], ['Yangtze', '', 6300, 'as'], ['Mississippi', 'Mississippi med Missouri', 6275, 'na'], ['Jenisej', '', 5539, 'as'], ['Den Gule Flod', '', 5464, 'as'], ['Ob', 'Ob med Irtysj', 5410, 'as'], ['Paraná', '', 4880, 'sa'], ['Congo', '', 4700, 'af'], ['Amur', '', 4444, 'as'], ['Lena', '', 4400, 'as'], ['Mekong', '', 4350, 'as'], ['Mackenzie', '', 4241, 'na'], ['Niger', '', 4200, 'af'], ['Brahmaputra', '', 3969, 'as'], ['Murray', 'Murray med Darling', 3672, 'oc'], ['Volga', '', 3645, 'eu'], ['Eufrat', '', 3596, 'as'], ['Yukon', '', 3185, 'na'], ['Indus', '', 3180, 'as'], ['Saint Lawrence', '', 3058, 'na'], ['Rio Grande', '', 3057, 'na'], ['Colorado', 'Colorado med Green River', 2945, 'na'], ['Donau', '', 2888, 'eu'], ['Zambezi', '', 2740, 'af'], ['Ganges', '', 2704, 'as'], ['Oranjefloden', '', 2432, 'af'], ['Ural', '', 2428, 'eu'], ['Dnepr', '', 2287, 'eu'], ['Orinoco', '', 2101, 'sa'], ['Tigris', '', 1950, 'as'], ['Don', '', 1870, 'eu'], ['Elben', 'Elben med Moldau', 1252, 'eu'], ['Rhinen', '', 1233, 'eu'], ['Loire', '', 1012, 'eu'], ['Seine', '', 777, 'eu'], ['Themsen', '', 346, 'eu'], ['', 'Gudenåen', 149, 'eu', 9.6, 56.35]];
  const VD = { as: ['Asien', '#c9853f'], af: ['Afrika', '#b9a03a'], na: ['Nordamerika', '#7d8fb8'], sa: ['Sydamerika', '#5f9a62'], eu: ['Europa', '#a85a5a'], oc: ['Oceanien', '#8d6bab'], an: ['Antarktis', '#5fa3b5'] };
  return { klima, plante, STROEM, BJERGE, FLODER, VD };
})();

// Lokaliserede visningstekster.
for(const q of [KLASSISK.klima,KLASSISK.plante]){for(const k of ['navn','en','kilde'])q[k]=AtlasSprog.tekst(q[k]);q.zoner.forEach(z=>{z[0]=AtlasSprog.tekst(z[0]);z[3]=AtlasSprog.tekst(z[3]);});} KLASSISK.STROEM.forEach(z=>{z[0]=AtlasSprog.tekst(z[0]);z[3]=AtlasSprog.tekst(z[3]);});Object.values(KLASSISK.VD).forEach(z=>z[0]=AtlasSprog.tekst(z[0]));
