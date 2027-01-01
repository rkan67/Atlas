# Third-party licences / Tredjeparters licenser

Atlas itself is licensed under the GNU AGPL 3.0 (see [LICENSE](LICENSE)). The parts below keep their own licences.

| Part | Files | Licence |
|---|---|---|
| Historical Basemaps, André Ourednik et al. (modified) | `kort/historie/` | GPL 3.0, see `kort/historie/LICENSE` and `OM.txt` |
| Natural Earth | borders, rivers, lakes, names in `kort/` | Public domain |
| NASA Blue Marble, Black Marble and topography | `kort/*.jpg` | Public domain |
| GeoNames | `kort/byer_*.json` | CC BY 4.0 |
| United Nations, DESA, Population Division (2025), World Urbanization Prospects: The 2025 Revision (modified: cities selected, figures rounded, names translated) | `kort/storbyer.json` | CC BY 3.0 IGO |
| Language areas: Glottography, digitised by the Glottography project from Asher, R. E. & Moseley, C. (eds.) 2007, *Atlas of the World’s Languages*, 2nd edn. Language names, families and endangerment: Hammarström, Forkel, Haspelmath & Bank 2026, *Glottolog 5.4* (both modified: turned into a grid, grouped, small gaps filled, some areas corrected, Northern Sami and some islands added by hand, names translated) | `kort/sprog.png`, `kort/sprog.json` | CC BY 4.0 |
| CIA World Factbook via factbook.json (modified: religions grouped, Panama from an earlier edition) | `kort/religion.json` | Public domain |
| Köppen-Geiger, Rubel et al. (2017), via kgcPy (modified) | `kort/klima.png` | BSD 3-Clause, see `kort/klima-LICENS.txt` |
| RESOLVE Ecoregions 2017, Dinerstein et al., via Biome Atlas (modified) | `kort/planter.png` | CC BY 4.0 |
| Timezone Boundary Builder, OpenStreetMap contributors | `kort/tidszoner.json` | ODbL 1.0 |
| world-countries | `kort/lande.json` | ODbL 1.0 |
| Plate boundaries: Peter Bird, Hugo Ahlenius, Nordpil | `kort/plader.json` | ODC-By 1.0 |
| flag-icons | `flag/` | MIT, below |
| Fluent Emoji, Microsoft (modified) | animal symbols in `assets/dyr.js` | MIT, see `assets/dyr-LICENS.txt` |
| Game Icons, game-icons.net (modified) | animal symbols in `assets/dyr.js` | CC BY 3.0, see `assets/dyr-LICENS.txt` |
| d3-geo, d3-array, internmap, topojson-client | `assets/geo.js` | ISC, below |
| Mozilla CA certificates | `app/cacert.pem` | MPL 2.0 |

Data downloaded while the atlas runs: World Bank (CC BY 4.0), Wikidata (CC0), GBIF.org (CC0, CC BY and CC BY-NC), Wikipedia (CC BY-SA 4.0), Open-Meteo (CC BY 4.0, free for non-commercial use only), ExchangeRate-API, Mapzen Terrain Tiles via OpenTopoData, NOAA GFS via PacIOOS, USGS (public domain), Smithsonian Global Volcanism Program and NASA EONET.

## flag-icons

```
The MIT License (MIT)

Copyright (c) 2013 Panayiotis Lipiridis

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## d3-geo

```
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

This license applies to GeographicLib, versions 1.12 and later.

Copyright 2008-2012 Charles Karney

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.  IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

## d3-array

```
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```

## internmap

```
Copyright 2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```

## topojson-client

```
Copyright 2012-2019 Michael Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```
