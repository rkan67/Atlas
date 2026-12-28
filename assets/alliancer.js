// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
/* Forsvarsalliancer. Listen er skrevet ind i hånden og kan rettes her, når noget ændrer sig.
   m: medlemmer (landekoder) => år for medlemskab. passiv: står som medlem, men deltager ikke. omr: områder uden for landet selv, som er med. */
const ALLIANCER = (() => {
  const par = (aar, s) => Object.fromEntries(s.split(' ').map(k => [k, aar]));
  return { kontrolleret: '28. december 2026', liste: {
    nato: { n: 'NATO', kort: 'NATO', f: '#3f6fb5', type: 'Et angreb på ét land er et angreb på alle', start: 1949,
      t: 'Den Nordatlantiske Traktats Organisation blev grundlagt i 1949 af 12 lande, og Danmark var med fra begyndelsen. Artikel 5 siger, at et væbnet angreb på ét medlem betragtes som et angreb på alle. Den er brugt én gang, efter angrebet på USA den 11. september 2001.',
      m: { ...par(1949, 'BEL CAN DNK FRA ISL ITA LUX NLD NOR PRT GBR USA'), ...par(1952, 'GRC TUR'), DEU: 1955, ESP: 1982, ...par(1999, 'CZE HUN POL'), ...par(2004, 'BGR EST LVA LTU ROU SVK SVN'), ...par(2009, 'ALB HRV'), MNE: 2017, MKD: 2020, FIN: 2023, SWE: 2024 },
      omr: { GRL: 'DNK', FRO: 'DNK', ALA: 'FIN', SJM: 'NOR', SPM: 'FRA', BMU: 'GBR', GIB: 'GBR', JEY: 'GBR', GGY: 'GBR', IMN: 'GBR' },
      note: 'Vesttyskland kom med i 1955 og det tidligere DDR ved genforeningen i 1990. Traktaten dækker Europa, Tyrkiet, Nordamerika og øer i Atlanterhavet nord for Krebsens vendekreds. Kortet farver hele landet, også fx Fransk Guyana og Hawaii, selv om de ligger uden for området.' },
    csto: { n: 'CSTO', kort: 'CSTO', f: '#c2453d', type: 'Et angreb på ét land er et angreb på alle', start: 1992,
      t: 'Den Kollektive Sikkerhedstraktats Organisation samler Rusland og flere tidligere sovjetrepublikker. Traktaten er fra 1992, og organisationen blev dannet i 2002.',
      m: { ...par(1992, 'RUS KAZ KGZ TJK ARM'), BLR: 1993 }, passiv: { ARM: 'Armenien frøs sit medlemskab i 2024 og mistede stemmeretten i november 2026, men er ikke formelt trådt ud.' } },
    eu: { n: 'EU’s forsvarsklausul', kort: 'EU', f: '#9dbbe0', type: 'Pligt til at hjælpe et angrebet land', start: 2009,
      t: 'Artikel 42.7 i EU-traktaten forpligter medlemslandene til at hjælpe et medlem, der bliver angrebet. EU har ingen fælles kommando som NATO, og hvert land bestemmer selv, hvordan det hjælper. Frankrig brugte klausulen efter terrorangrebene i Paris i 2015.',
      m: { ...par(2009, 'AUT BEL BGR CYP CZE DNK EST FIN FRA DEU GRC HUN IRL ITA LVA LTU LUX MLT NLD POL PRT ROU SVK SVN ESP SWE'), HRV: 2013 },
      note: '23 af de 27 EU-lande er også med i NATO. Østrig, Cypern, Irland og Malta er det ikke. På oversigten vises kun de fire i EU’s farve.' },
    rio: { n: 'Rio-traktaten', kort: 'Rio-traktaten', f: '#6aa84f', type: 'Et angreb på ét land er et angreb på alle', start: 1947,
      t: 'Den Interamerikanske Traktat om Gensidig Bistand er ældre end NATO og dækker en stor del af Amerika.',
      m: par(null, 'ARG BHS BRA CHL COL CRI CUB DOM SLV GTM HTI HND PAN PRY PER TTO USA URY VEN'), passiv: { CUB: 'Cuba står stadig som part i traktaten, men deltager ikke.', VEN: 'Venezuela meldte sig ud, og en senere genindtræden i 2019 er omstridt. Landet står på traktatens officielle liste.' },
      note: 'Mexico, Bolivia, Ecuador og Nicaragua er trådt ud.' },
    gcc: { n: 'Golfstaternes forsvarsaftale (GCC)', kort: 'Golfstaterne', f: '#d9a441', type: 'Et angreb på ét land er et angreb på alle', start: 2000,
      t: 'De seks lande i Golfstaternes Samarbejdsråd underskrev en fælles forsvarsaftale i 2000. Deres fælles styrke, Peninsula Shield, er fra 1984.', m: par(2000, 'SAU ARE QAT KWT BHR OMN') },
    mak: { n: 'Mekka-aftalen', kort: 'Mekka-aftalen', f: '#3a9a8c', type: 'Et angreb på ét land er et angreb på alle', start: 2026,
      t: 'Saudi-Arabien, Tyrkiet og Pakistan underskrev aftalen i Mekka den 7. august 2026. Den bygger videre på en aftale mellem Saudi-Arabien og Pakistan fra 2025.', m: par(2026, 'SAU TUR PAK'),
      note: 'Aftalen er ny, og landene er stadig i gang med godkendelsen. Andre lande har vist interesse, men ingen er kommet med endnu.' },
    aes: { n: 'Alliancen af Sahelstater (AES)', kort: 'Sahelstaterne', f: '#a0703c', type: 'Fælles forsvar', start: 2023,
      t: 'Mali, Burkina Faso og Niger indgik en forsvarspagt i 2023. I december 2025 oprettede de en fælles styrke.', m: par(2023, 'MLI BFA NER') },
    anz: { n: 'ANZUS', kort: 'ANZUS', f: '#7a5bb0', type: 'Fælles handling ved angreb', start: 1951,
      t: 'Aftale mellem Australien, New Zealand og USA fra 1951.', m: par(1951, 'AUS NZL USA'), note: 'USA satte sine forpligtelser over for New Zealand i bero i 1986, da landet sagde nej til skibe med atomvåben eller atomdrift. Aftalen mellem Australien og USA gælder fuldt ud.' },
    usa: { n: 'USA’s forsvarsaftaler i Asien og Stillehavet', kort: 'USA i Asien', f: '#5fb3cf', type: 'Hver sin aftale med USA', start: 1951,
      t: 'USA har særskilte aftaler med Filippinerne og Japan fra 1951, Sydkorea fra 1953 og Thailand fra 1954. USA har også ansvaret for forsvaret af Mikronesien, Marshalløerne og Palau.', m: { USA: null, PHL: 1951, JPN: 1951, KOR: 1953, THA: 1954, FSM: 1986, MHL: 1986, PLW: 1994 },
      note: 'Landene har aftale med USA, ikke med hinanden.' },
    pac: { n: 'Australiens aftaler i Stillehavet', kort: 'Australiens aftaler', f: '#c39add', type: 'Hver sin aftale med Australien', start: 2025,
      t: 'Pukpuk-traktaten med Papua Ny Guinea trådte i kraft den 8. juli 2026. Australien og Fiji underskrev deres egen alliance i juli 2026.', m: { AUS: null, PNG: 2026, FJI: 2026 }, note: 'Landene har aftale med Australien, ikke med hinanden.' },
    rko: { n: 'Rusland og Nordkorea', kort: 'Rusland–Nordkorea', f: '#8d2f5c', type: 'Hjælp ved angreb', start: 2024, t: 'Aftalen fra 2024 forpligter de to lande til at hjælpe hinanden, hvis et af dem bliver angrebet.', m: par(2024, 'RUS PRK') },
    kko: { n: 'Kina og Nordkorea', kort: 'Kina–Nordkorea', f: '#e39a78', type: 'Hjælp ved angreb', start: 1961, t: 'Venskabs- og bistandsaftalen fra 1961 er Kinas eneste forsvarspagt.', m: par(1961, 'CHN PRK') },
    rss: { n: 'Regional Security System', kort: 'Østcaribien', f: '#c9b93a', type: 'Fælles sikkerhed', start: 1982, t: 'Otte små lande i og ved Det Caribiske Hav hjælper hinanden med forsvar, politi og katastrofehjælp.', m: par(null, 'ATG BRB DMA GRD GUY KNA LCA VCT') } },
    kilde: 'Kilder: NATO, OAS’ traktatregister, GCC, den australske regering, Wikipedia og nyhedsmedier. Kortet viser de største og bedst kendte aftaler om fælles forsvar. Løse samarbejder som AUKUS og de mange øvrige aftaler mellem to lande er ikke med.' };
})();

// Lokaliserede visningstekster.
for(const r of Object.values(ALLIANCER.liste)){for(const k of ['n','kort','type','t','note'])if(r[k])r[k]=AtlasSprog.tekst(r[k]);if(r.passiv)for(const k in r.passiv)r.passiv[k]=AtlasSprog.tekst(r.passiv[k]);}
