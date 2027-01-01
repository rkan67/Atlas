// Atlas – Copyright © 2026 Rasmus Andersen. Licens: GNU AGPL 3.0, se filen LICENSE.
'use strict';
/* Atlas – kortmotoren. Tegner fladt kort (Equal Earth, arealtro) og globus på et canvas. */
const Kort = (() => {
  const G = Geo, RAD = Math.PI / 180, MAXK = 220;
  const c = document.getElementById('kort'), x = c.getContext('2d');
  const FARVER = ['#f3c6b4', '#f7e3a1', '#c9dfae', '#d9c5e0', '#f6cf98', '#bfdcd2', '#efb9c1', '#e6dcb8', '#c3cfe8'];
  const v = { lon: 12, lat: 20, k: 1, globus: false, stil: 'fysisk' };   // udsnit
  const lag = { byer: true, natur: true, vand: true, net: true, arv: false, park: false, dag: false };
  let W = 0, H = 0, D = 1, s = 1, proj, sti, bestilt = false, valgt = null, tema = null, flyv = 0, bev = 0;
  let lav = [], hoej = [], fin = [], floder = [], soeer = [], steder = [], lande = {}, tegnede = [], maerke = null, fokus = null, arv = [], arvPunkter = [], park = null, parkPunkter = [], maal = null, herTil = false, engang = null, vedFin = null, quiz = null, quizRinge = [], stor = false, stum = false, felt = null, feltPunkter = [], erhv = null, erhvPunkter = [], dyr = null, dyrPunkter = [], bob = null, bobPunkter = [], mine = null, minePunkter = [], mus = null, streg = null, tid = null, uro = null, uroPunkter = [], plader = null, tz = null, datolinje = null, vejr = null, zone = null, stroem = null, stroemPunkter = [], rejser = null, rejsePunkter = [], rejseStop = [], hist = null, hist0 = null; const kyst = {};
  const h = { klikLand() {}, klikSted() {}, klikArv() {}, klikPark() {}, klikUro() {}, klikHer() {}, klikMin() {}, klikStroem() {}, maalt() {}, hover() {}, flyt() {} };

  // ---- hjælpere
  function opmaal(f) {                       // midte og radius på kuglen, så usynlige ting kan springes over
    const gm = f.geometry, vend = p => { if (G.geoArea({ type: 'Polygon', coordinates: p }) > 6.2832) p.forEach(q => q.reverse()); };
    if (!f.hd && gm.type === 'Polygon') gm.coordinates = gm.coordinates.map(q => Regn.polRing(q.slice())), vend(gm.coordinates);   // ellers fyldes hele kloden undtagen landet
    else if (gm.type === 'MultiPolygon') gm.coordinates = gm.coordinates.map(p => p.map(q => Regn.polRing(q.slice()))), gm.coordinates.forEach(vend);
    const b = G.geoBounds(f);
    let x0 = b[0][0], x1 = b[1][0]; if (x1 < x0) x1 += 360;
    f.m = [((x0 + x1) / 2 + 540) % 360 - 180, (b[0][1] + b[1][1]) / 2];
    let r = 0, n = 0;
    (function g(a) { if (typeof a[0] === 'number') { n++; const d = G.geoDistance(f.m, a); if (d > r) r = d; } else a.forEach(g); })(f.geometry.coordinates);
    f.r = r; f.n = n; return f;
  }
  function hoveddel(f) {                   // største sammenhængende stykke – Frankrig uden Guyana osv.
    if (f.hd) return f.hd;
    const p = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    let b = null, ba = -1;
    for (const q of p) {
      let a = 0; const r = q[0];
      for (let i = 1; i < r.length; i++) a += (r[i][0] - r[i - 1][0]) * (Math.sin(r[i][1] * RAD) + Math.sin(r[i - 1][1] * RAD));
      a = Math.abs(a); if (a > ba) { ba = a; b = q; }
    }
    return f.hd = opmaal({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: b } });
  }
  const grund = () => v.globus ? Math.min(W, H) * .46 : Math.min(W / 5.5, H / 2.72);

  function saet() {
    s = grund() * v.k;
    if (v.globus) {
      v.lat = Math.max(-90, Math.min(90, v.lat));
      proj = G.geoOrthographic().rotate([-v.lon, -v.lat]).scale(s).translate([W / 2, H / 2]).clipAngle(90);
    } else {
      const p = G.geoEqualEarth().rotate([-v.lon, 0]).scale(s).translate([0, 0]);
      const top = 1.3173 * s, fri = Math.max(0, top - H / 2 + 26);
      let y = p([v.lon, Math.max(-89.9, Math.min(89.9, v.lat))])[1];
      y = Math.max(-fri, Math.min(fri, y));
      v.lat = p.invert([0, y])[1];
      proj = p.translate([W / 2, H / 2 - y]);
    }
    v.lon = ((v.lon + 540) % 360 + 360) % 360 - 180;
    proj.precision(v.k > 8 ? 0 : .6).clipExtent([[-60, -60], [W + 60, H + 60]]);
    sti = G.geoPath(proj, x);
  }
  function ses(f) {
    const rv = Math.hypot(W, H) / 2 / s * (v.globus ? 1.15 : 1.7);
    return rv > 1.3 || G.geoDistance([v.lon, v.lat], f.m) < rv + f.r;
  }
  function paaKort(lo, la) {
    if (v.globus && G.geoDistance([v.lon, v.lat], [lo, la]) > 1.52) return null;
    const p = proj([lo, la]);
    return p && p[0] > -20 && p[0] < W + 20 && p[1] > -20 && p[1] < H + 20 ? p : null;
  }

  // ---- relief: ét lille WebGL-program regner kortprojektionen baglæns for hvert punkt
  const relief = (() => {
    const cv = document.createElement('canvas'), g = cv.getContext('webgl', { preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false });
    if (!g) return { ok: false };
    const sh = (t, k) => { const o = g.createShader(t); g.shaderSource(o, k); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; };
    const p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec2 r,t;uniform float s,l0,p0,gl,nat;uniform vec3 sol;uniform float fp;uniform sampler2D b,ly,vj,zi,zp,sk;uniform float zn;const float PI=3.14159265;
      void main(){vec2 q=vec2(gl_FragCoord.x-t.x,gl_FragCoord.y-(r.y-t.y))/s;float la,lo;
        if(gl>.5){float d=dot(q,q);if(d>1.)discard;float z=sqrt(1.-d),cp=cos(p0),sp=sin(p0);la=asin(clamp(z*sp+q.y*cp,-1.,1.));lo=l0+atan(q.x,z*cp-q.y*sp);}
        else{if(abs(q.y)>1.3174)discard;float l=q.y,l2,l6;for(int i=0;i<7;i++){l2=l*l;l6=l2*l2*l2;l-=(l*(1.340264-.081106*l2+l6*(.000893+.003796*l2))-q.y)/(1.340264-.243318*l2+l6*(.006251+.034164*l2));}
          l2=l*l;l6=l2*l2*l2;float sl=sin(l)/.8660254;if(abs(sl)>1.)discard;la=asin(sl);
          float x=.8660254*q.x*(1.340264-.243318*l2+l6*(.006251+.034164*l2))/cos(l);if(abs(x)>PI)discard;lo=l0+x;}
        vec2 uv=vec2(fract(lo/(2.*PI)+.5),.5-la/PI);
        if(nat>2.5){vec3 f=vec3(0.);float st=max(fp,1./8192.)/3.,sx=st/max(cos(la),.05);      // klassekort: gennemsnit af 9 felter, så grænserne bliver bløde
          for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){float n=floor(texture2D(zi,uv+vec2(float(i)*sx,float(j)*st*2.)).r*(zn-.125*zn/32.)+.5);f+=texture2D(zp,vec2((n+.5)/zn,.5)).rgb;}
          gl_FragColor=vec4(f/9.*clamp(texture2D(sk,uv).r*1.5,.7,1.16),1.);return;}
        if(nat>1.5){gl_FragColor=texture2D(vj,uv);return;}
        if(nat<.5){gl_FragColor=vec4(texture2D(b,uv).rgb,1.);return;}
        float h=dot(vec3(cos(la)*cos(lo),cos(la)*sin(lo),sin(la)),sol),m=smoothstep(.02,-.25,h);if(m<=0.)discard;
        float g=texture2D(ly,uv,-1.).r*smoothstep(-.02,-.18,h);
        gl_FragColor=vec4(mix(vec3(.02,.05,.16),vec3(1.,.86,.5),clamp(g*1.8,0.,1.)),max(m*.7,min(1.,g*1.7)*.95));}`));
    g.linkProgram(p); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); g.useProgram(p); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const u = n => g.getUniformLocation(p, n), U = {}; ['r', 't', 's', 'l0', 'p0', 'gl', 'nat', 'sol', 'b', 'ly', 'vj', 'fp', 'zi', 'zp', 'sk', 'zn'].forEach(n => U[n] = u(n));
    g.uniform1i(U.b, 0); g.uniform1i(U.ly, 1); g.uniform1i(U.vj, 2); g.uniform1i(U.zi, 3); g.uniform1i(U.zp, 4); g.uniform1i(U.sk, 5); let vt = null, zt = {}, pt = null;
    const lag1 = (plads, tk, im, form, filt, w = g.CLAMP_TO_EDGE) => { g.activeTexture(g.TEXTURE0 + plads); g.bindTexture(g.TEXTURE_2D, tk); if (im) g.texImage2D(g.TEXTURE_2D, 0, form, form, g.UNSIGNED_BYTE, im); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, filt); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, filt); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); };
    g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE);
    lag1(5, g.createTexture(), new ImageData(new Uint8ClampedArray([170, 170, 170, 255]), 1, 1), g.RGB, g.LINEAR);
    const o = { ok: true, klar: false, lys: false,
      billede(im, plads = 0) {
        const mx = g.getParameter(g.MAX_TEXTURE_SIZE); if (im.width > mx) return;
        g.activeTexture(g.TEXTURE0 + plads); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im);
        if (plads) g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, plads ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        if (plads) o.lys = true; else o.klar = true;
      },
      vejr(im) {                           // farvelaget som billede på 1024 × 512
        g.activeTexture(g.TEXTURE2); if (!vt) vt = g.createTexture(); g.bindTexture(g.TEXTURE_2D, vt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      },
      skygge(im) { if (im.width <= g.getParameter(g.MAX_TEXTURE_SIZE)) lag1(5, g.createTexture(), im, g.RGB, g.LINEAR, g.REPEAT); },
      zone(o) {                            // o.im: klassenumre i gråtoner, o.pal: 32 farver
        if (!zt[o.id]) { let im = o.im; const mx = g.getParameter(g.MAX_TEXTURE_SIZE); if (im.width > mx) { const c2 = document.createElement('canvas'); c2.width = Math.min(4096, mx); c2.height = c2.width / 2; const q = c2.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(im, 0, 0, c2.width, c2.height); im = c2; } zt[o.id] = g.createTexture(); lag1(3, zt[o.id], im, g.LUMINANCE, g.NEAREST, g.REPEAT); }
        g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, zt[o.id]); lag1(4, pt ??= g.createTexture(), new ImageData(new Uint8ClampedArray(o.pal), o.n || 32, 1), g.RGBA, g.NEAREST); g.uniform1f(U.zn, o.n || 32);
      },
      tegn(sol) {
        if (cv.width !== c.width || cv.height !== c.height) { cv.width = c.width; cv.height = c.height; }
        g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
        const t = proj.translate();
        g.uniform2f(U.r, cv.width, cv.height); g.uniform2f(U.t, t[0] * D, t[1] * D); g.uniform1f(U.s, s * D);
        g.uniform1f(U.l0, v.lon * RAD); g.uniform1f(U.p0, v.lat * RAD); g.uniform1f(U.gl, v.globus ? 1 : 0); g.uniform1f(U.nat, sol === 'zone' ? 3 : sol === 'vejr' ? 2 : sol ? 1 : 0); g.uniform1f(U.fp, 1 / (s * D * 2 * Math.PI)); if (Array.isArray(sol)) g.uniform3f(U.sol, Math.cos(sol[1] * RAD) * Math.cos(sol[0] * RAD), Math.cos(sol[1] * RAD) * Math.sin(sol[0] * RAD), Math.sin(sol[1] * RAD));
        g.drawArrays(g.TRIANGLES, 0, 3); x.drawImage(cv, 0, 0, W, H);
      } };
    return o;
  })();

  // ---- solens plads: det punkt på jorden, hvor den står lodret (NOAA's formler, nøjagtige til en brøkdel af en grad)
  function solen(d) {
    const t = (d.getTime() / 864e5 + 2440587.5 - 2451545) / 36525, r = RAD;
    const L = (280.46646 + t * (36000.76983 + t * .0003032)) % 360, M = 357.52911 + t * (35999.05029 - .0001537 * t), e = .016708634 - t * .000042037;
    const c0 = Math.sin(M * r) * (1.914602 - t * .004817) + Math.sin(2 * M * r) * (.019993 - .000101 * t) + Math.sin(3 * M * r) * .000289;
    const lam = L + c0 - .00569 - .00478 * Math.sin((125.04 - 1934.136 * t) * r), ob = 23.4392911 - .0130042 * t + .00256 * Math.cos((125.04 - 1934.136 * t) * r);
    const de = Math.asin(Math.sin(ob * r) * Math.sin(lam * r)) / r, y = Math.tan(ob * r / 2) ** 2;
    const eot = 4 / r * (y * Math.sin(2 * L * r) - 2 * e * Math.sin(M * r) + 4 * e * y * Math.sin(M * r) * Math.cos(2 * L * r) - .5 * y * y * Math.sin(4 * L * r) - 1.25 * e * e * Math.sin(2 * M * r));
    const ut = d.getUTCHours() * 60 + d.getUTCMinutes() + d.getUTCSeconds() / 60;
    return [((-(ut + eot - 720) / 4 + 540) % 360 + 360) % 360 - 180, de];
  }
  const modsat = q => [q[0] > 0 ? q[0] - 180 : q[0] + 180, -q[1]];
  function natTegn(so) {
    if (relief.ok) relief.tegn(so);
    else for (const g of [89.2, 84, 78, 72]) { x.beginPath(); sti(G.geoCircle().center(modsat(so)).radius(g).precision(2)()); x.fillStyle = 'rgba(8,18,50,.2)'; x.fill(); }
  }
  function solTegn(so) {                   // linjerne, hvor solen står op og går ned, og solen selv
    const pk = G.geoCircle().center(modsat(so)).radius(89.17).precision(1)().coordinates[0], op = [], ned = []; proj.precision(.5);
    const morgen = p => ((p[0] - so[0] + 540) % 360 + 360) % 360 - 180 < 0;
    for (let i = 1; i < pk.length; i++) (morgen(pk[i]) ? op : ned).push([pk[i - 1], pk[i]]);
    for (const [l, f] of [[op, '#ffd23c'], [ned, '#ff7a3c']]) { x.beginPath(); sti({ type: 'MultiLineString', coordinates: l }); x.strokeStyle = 'rgba(40,20,0,.35)'; x.lineWidth = 4; x.stroke(); x.strokeStyle = f; x.lineWidth = 2.2; x.stroke(); }
    const p = paaKort(...so); if (!p) return;
    x.strokeStyle = '#e08a00'; x.lineWidth = 2.2; x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.moveTo(p[0] + Math.cos(a) * 12, p[1] + Math.sin(a) * 12); x.lineTo(p[0] + Math.cos(a) * 17, p[1] + Math.sin(a) * 17); } x.stroke();
    x.beginPath(); x.arc(p[0], p[1], 9, 0, 7); x.fillStyle = '#ffd23c'; x.fill(); x.stroke();
  }

  // ---- tegning
  function tegn() {
    bestilt = false; if (!W || !lav.length) return;
    saet();
    const fys = !erhv && !dyr && !bob && (!!felt || v.stil === 'fysisk'), tm = !felt && !erhv && !dyr && !bob && v.stil === 'tema' && tema;
    x.setTransform(D, 0, 0, D, 0, 0); x.lineJoin = 'round'; x.fillStyle = v.globus ? '#22364a' : '#f4f1e8'; x.fillRect(0, 0, W, H);
    x.beginPath(); sti({ type: 'Sphere' }); x.fillStyle = tm ? '#e3ebef' : '#bcdcee'; x.fill();
    const hi = !quiz && !felt && !erhv && !dyr && !bob && v.stil === 'historisk' && hist, zo = !quiz && !felt && !erhv && !dyr && !bob && zone && (zone.tema ? v.stil === 'tema' && !tema : v.stil === 'klima'), r = !quiz && (zo || (fys || hi) && relief.ok && relief.klar); if (zo) zoneTegn(); else if (r) relief.tegn(); const ude = k => fokus && !fokus.has(k);
    if (lag.net) {
      const tr = v.k > 24 ? 1 : v.k > 9 ? 2 : v.k > 4 ? 5 : v.k > 1.8 ? 10 : 20;
      const g = G.geoGraticule().step([tr, tr]);
      if (v.k > 4) { const d = Math.min(80, Math.hypot(W, H) / s / RAD); g.extent([[v.lon - d * 2, Math.max(-89, v.lat - d)], [v.lon + d * 2, Math.min(89, v.lat + d)]].map(p => p.map(q => Math.round(q / tr) * tr))); }
      x.beginPath(); sti(g()); x.strokeStyle = 'rgba(40,80,110,.2)'; x.lineWidth = .6; x.stroke();
    }
    let kilde = lav;
    if (stor) kilde = v.k > 2.5 && fin.length ? fin : hoej; else if (v.k > 1.9) { const n = l => l.reduce((a, f) => a + (ses(f) ? f.n : 0), 0); if (v.k > 5 && fin.length && (!bev || n(fin) < 30000)) kilde = fin; else if (!bev || n(hoej) < 26000) kilde = hoej; }
    const syn = kilde.filter(ses);
    if (dyr) { dyrTegn(syn); x.beginPath(); sti({ type: 'Sphere' }); x.strokeStyle = '#33506a'; x.lineWidth = 1.2; x.stroke(); return h.flyt(v, s); }
    if (bob) { bobTegn(syn); x.beginPath(); sti({ type: 'Sphere' }); x.strokeStyle = '#33506a'; x.lineWidth = 1.2; x.stroke(); return h.flyt(v, s); }
    if (erhv) { erhvTegn(syn); x.beginPath(); sti({ type: 'Sphere' }); x.strokeStyle = '#33506a'; x.lineWidth = 1.2; x.stroke(); return h.flyt(v, s); }
    if (quiz) { quizTegn(syn); x.beginPath(); sti({ type: 'Sphere' }); x.strokeStyle = '#33506a'; x.lineWidth = 1.2; x.stroke(); return h.flyt(v, s); }
    if (!r) for (const f of syn) {
      const k = f.properties.k;
      x.beginPath(); sti(f);
      x.fillStyle = ude(k) ? '#e5e2db' : tm ? tema(k) : k === 'ATA' ? '#fbfbf8' : fys || hi || v.stil === 'klima' ? '#e9e2b8' : FARVER[(f.properties.f - 1 + 9) % 9]; x.fill();
    }
    if (r && v.k > 4 && !zo) {                     // tæt på: skarp kyst i stedet for reliefbilledets slørede
      x.beginPath(); sti({ type: 'Sphere' }); for (const f of syn) sti(f);
      x.globalAlpha = Math.min(1, (v.k - 4) / 5); x.fillStyle = '#c3e0f0'; x.fill('evenodd'); x.globalAlpha = 1;
    }
    if (felt) { x.beginPath(); for (const f of syn) sti(f); x.fillStyle = 'rgba(250,244,226,.62)'; x.fill(); feltTegn(syn); return h.flyt(v, s); }
    if (vejr) { if (relief.ok) relief.tegn('vejr'); else vejrGrov(); }
    if (tz) tzTegn();
    if (mine && mine.lande && !hi) for (const f of syn) { const q = mine.lande[f.properties.k]; if (q) { x.beginPath(); sti(f); x.globalAlpha = .62; x.fillStyle = q === 'b' ? '#3f9d63' : '#e8b53a'; x.fill(); x.globalAlpha = 1; } }
    if (hi) histTegn();
    if (r && fokus && !hi) { x.beginPath(); for (const f of syn) if (ude(f.properties.k)) sti(f); x.fillStyle = 'rgba(236,234,228,.72)'; x.fill(); }
    if (lag.vand && v.k > 1.4) {
      const z = Math.log2(v.k) * 1.7 + (fys ? 1.6 : .4);
      x.strokeStyle = '#5c9cc4'; x.lineWidth = Math.min(1.6, .55 + v.k / 40);
      x.beginPath(); for (const f of floder) if (f.properties.r <= z && ses(f)) sti(f); x.stroke();
      x.beginPath(); for (const f of soeer) if (f.properties.r <= z + .5 && ses(f)) sti(f); x.fillStyle = tm ? '#e3ebef' : '#bcdcee'; x.fill(); x.lineWidth = .6; x.stroke();
    }
    if (!hi || hist.nutid) { x.beginPath(); for (const f of syn) sti(f); }
    if (hi) { if (hist.nutid) { x.setLineDash([2, 3]); x.strokeStyle = '#1e4678'; x.lineWidth = 1; x.stroke(); x.setLineDash([]); } } else x.strokeStyle = fys ? 'rgba(96,60,48,.62)' : tm ? 'rgba(255,255,255,.95)' : 'rgba(112,72,66,.8)'; x.lineWidth = Math.min(1.5, .6 + v.k / 30); if (!hi) x.stroke();
    if (valgt && !hi) for (const f of syn) if (f.properties.k === valgt) {
      x.beginPath(); sti(f); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#b3261e'; x.lineWidth = 2.2; x.stroke();
    }
    stroemTegn(); rejseTegn();
    const so = lag.dag ? solen(tid || new Date()) : null; if (so) natTegn(so);
    parkPlan(); if (stum) tegnede = []; else navne(fys || !!zo); if (so) solTegn(so);
    if (uro && uro.p && plader) { proj.precision(.5); x.beginPath(); sti(plader); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 4.5; x.stroke(); x.strokeStyle = '#c2183c'; x.lineWidth = 1.8; x.stroke(); }
    uroTegn();
    if (streg) { x.beginPath(); for (const f of streg) sti(f); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 6; x.stroke(); x.strokeStyle = '#cd1e28'; x.lineWidth = 2.6; x.stroke(); }
    parkTegn(); arvTegn(z0()); mineTegn(); maalTegn();
    if (maerke) { const p = paaKort(maerke[0], maerke[1]); if (p) { x.beginPath(); x.arc(p[0], p[1], 11, 0, 7); x.strokeStyle = '#fff'; x.lineWidth = 5; x.stroke(); x.strokeStyle = '#b3261e'; x.lineWidth = 2.5; x.stroke(); } }
    x.beginPath(); sti({ type: 'Sphere' }); x.strokeStyle = '#33506a'; x.lineWidth = 1.2; x.stroke();
    h.flyt(v, s);
  }
  // ---- vejrkort: farvelag og vind som striber
  const vc = document.getElementById('vind'), vx = vc.getContext('2d'); let dele = [], vrAF = 0, sidst = '', stille = matchMedia('(prefers-reduced-motion: reduce)');
  function gitter(a, lo, la) {             // blød aflæsning mellem nettets punkter
    const b = vejr.b, x0 = ((lo % 360 + 360) % 360) / 360 * b, y0 = Math.max(0, Math.min(vejr.h - 1.001, (90 - la) / 180 * (vejr.h - 1))), i = Math.floor(x0) % b, j = Math.floor(y0), p = x0 - Math.floor(x0), q = y0 - j, k = (i + 1) % b;
    return (a[j * b + i] * (1 - p) + a[j * b + k] * p) * (1 - q) + (a[(j + 1) * b + i] * (1 - p) + a[(j + 1) * b + k] * p) * q;
  }
  function vejrGrov() {                    // uden WebGL: samme farver i små felter
    const n = 6; for (let py = 0; py < H; py += n) for (let px = 0; px < W; px += n) { const g = proj.invert([px + 3, py + 3]); if (!g || !isFinite(g[0])) continue; const q = proj(g); if (!q || Math.hypot(q[0] - px - 3, q[1] - py - 3) > 1) continue; const i = (Math.floor((90 - g[1]) / 180 * 511.9) * 1024 + Math.floor((g[0] + 180) / 360 * 1023.9)) * 4, d = vejr.im.data; if (d[i + 3]) { x.fillStyle = `rgba(${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3] / 255})`; x.fillRect(px, py, n, n); } }
  }
  function nyDel(d) {
    for (let i = 0; i < 6; i++) { const px = Math.random() * W, py = Math.random() * H, g = proj.invert([px, py]); if (!g || !isFinite(g[0])) continue; const q = proj(g); if (q && Math.hypot(q[0] - px, q[1] - py) < 1) { d.x = g[0]; d.y = g[1]; d.p = q; d.a = 20 + Math.random() * 70; return; } }
    d.a = 5; d.p = null;
  }
  function vindSkridt() {
    const f = .13 / (s * RAD); vx.beginPath();
    for (const d of dele) {
      if (--d.a < 0 || !d.p) { nyDel(d); continue; }
      const u = gitter(vejr.u, d.x, d.y) / 2, w = gitter(vejr.v, d.x, d.y) / 2; d.x += u * f / Math.max(.08, Math.cos(d.y * RAD)); d.y = Math.max(-89, Math.min(89, d.y + w * f));
      const q = v.globus && G.geoDistance([v.lon, v.lat], [d.x, d.y]) > 1.54 ? null : proj([d.x, d.y]); if (!q || q[0] < -5 || q[0] > W + 5 || q[1] < -5 || q[1] > H + 5) { d.a = 0; continue; }
      if (Math.hypot(q[0] - d.p[0], q[1] - d.p[1]) < 30) { vx.moveTo(d.p[0], d.p[1]); vx.lineTo(q[0], q[1]); } d.p = q;
    }
    vx.strokeStyle = vejr.streg; vx.lineWidth = 1.25; vx.stroke();
  }
  function vind() {
    cancelAnimationFrame(vrAF); if (!vejr || !vejr.vind) { vc.width = vc.height = 1; dele = []; sidst = ''; return; }
    if (!proj || document.hidden) { vrAF = requestAnimationFrame(vind); return; }
    const nu = [W, H, D, v.lon.toFixed(4), v.lat.toFixed(4), v.k.toFixed(4), v.globus, vejr.nr].join();
    if (nu !== sidst) {                    // kortet er flyttet: begynd forfra med rene striber
      sidst = nu; vc.width = W * D; vc.height = H * D; vx.setTransform(D, 0, 0, D, 0, 0); vx.lineCap = 'round'; const n = Math.min(3200, Math.round(W * H / 260)); dele = Array.from({ length: n }, () => { const d = {}; nyDel(d); d.a *= Math.random(); return d; });
      if (stille.matches) { for (let i = 0; i < 16; i++) vindSkridt(); }
    }
    if (!stille.matches) { vx.globalCompositeOperation = 'destination-in'; vx.fillStyle = 'rgba(0,0,0,.94)'; vx.fillRect(0, 0, W, H); vx.globalCompositeOperation = 'source-over'; vindSkridt(); }
    vrAF = requestAnimationFrame(vind);
  }

  // ---- historisk atlas: rigerne males på et lærred for sig og klippes til efter kysten, for de gamle grænser er grovere end kortet
  const hc = document.createElement('canvas'), hx = hc.getContext('2d');
  // ---- klimazoner og plantebælter: farver på land, klippet skarpt til efter kysten
  function zoneTegn() {
    if (relief.ok) relief.tegn('zone'); else zoneGrov();
    const land = ((v.k > 6 && kystHent('fin')) || (v.k > 1.9 && kystHent('hoej')) || kystHent('lav') || lav).filter(f => ses(f) && (!v.globus || G.geoDistance([v.lon, v.lat], f.m) < 1.57 + f.r));   // småøer på bagsiden kan ellers vende billedet om
    x.beginPath(); sti({ type: 'Sphere' }); for (const f of land) sti(f); x.fillStyle = '#cbe3f1'; x.fill('evenodd');
    x.beginPath(); for (const f of land) sti(f); x.strokeStyle = '#7fa6bf'; x.lineWidth = .8; x.stroke();
  }
  const zc = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); zc.canvas.width = zc.canvas.height = 1; zc.imageSmoothingEnabled = false;
  function zoneNr(im, g) {                 // klassens nummer i et punkt
    zc.drawImage(im, Math.min(im.width - 1, Math.floor((g[0] + 180) / 360 * im.width)), Math.min(im.height - 1, Math.floor((90 - g[1]) / 180 * im.height)), 1, 1, 0, 0, 1, 1); return Math.round(zc.getImageData(0, 0, 1, 1).data[0] / 8);
  }
  const pixel = (im, g) => { zoneNr(im, g); return zc.getImageData(0, 0, 1, 1).data; };
  function zoneGrov() {                    // uden WebGL: små felter
    if (!zone.lille) { const q = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); q.canvas.width = 2048; q.canvas.height = 1024; q.imageSmoothingEnabled = false; q.drawImage(zone.im, 0, 0, 2048, 1024); zone.lille = q.getImageData(0, 0, 2048, 1024).data; }
    const n = bev ? 6 : 3; for (let py = 0; py < H; py += n) for (let px = 0; px < W; px += n) { const g = proj.invert([px, py]); if (!g || !isFinite(g[0])) continue; const q = proj(g); if (!q || Math.hypot(q[0] - px, q[1] - py) > 1) continue; const i = Math.round(zone.lille[(Math.min(1023, Math.floor((90 - g[1]) / 180 * 1024)) * 2048 + Math.min(2047, Math.floor((g[0] + 180) / 360 * 2048))) * 4] / (256 / (zone.n || 32))) * 4, d = zone.pal; x.fillStyle = `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`; x.fillRect(px, py, n, n); }
  }
  // ---- havstrømme: bløde kurver med pil, røde er varme og blå er kolde
  const KURVE = new Map();
  function kurve(p) {                      // Catmull-Rom gennem punkterne, også hen over datolinjen
    if (KURVE.has(p)) return KURVE.get(p); const a = p.map(q => q.slice()); for (let i = 1; i < a.length; i++) { while (a[i][0] - a[i - 1][0] > 180) a[i][0] -= 360; while (a[i][0] - a[i - 1][0] < -180) a[i][0] += 360; }
    const u = []; for (let i = 0; i < a.length - 1; i++) { const p0 = a[i - 1] || a[i], p1 = a[i], p2 = a[i + 1], p3 = a[i + 2] || p2; for (let k = 0; k < 10; k++) { const t = k / 10; u.push([0, 1].map(j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t))); } } u.push(a[a.length - 1]);
    for (const q of u) q[0] = ((q[0] + 540) % 360 + 360) % 360 - 180; KURVE.set(p, u); return u;
  }
  function stroemTegn() {
    stroemPunkter = []; if (!stroem) return; x.lineCap = 'round';
    stroem.l.forEach((q, nr) => {
      const stk = []; let nu = null, sidste = null;             // delt op, hvor den går ud af kortet eller om bag kloden
      for (const g of kurve(q[4])) { const ok = !(v.globus && G.geoDistance([v.lon, v.lat], g) > 1.5), p = ok ? proj(g) : null; if (!p || sidste && Math.hypot(p[0] - sidste[0], p[1] - sidste[1]) > Math.max(120, s * .35)) { nu = null; sidste = null; if (!p) continue; } if (!nu) stk.push(nu = []); nu.push(p); sidste = p; }
      const valgt1 = stroem.valgt === q[0], svag = stroem.valgt && !valgt1, f = q[1] === 'v' ? '#d2342a' : '#1f63b8', b = (q[2] + (valgt1 ? 1 : 0)) * Math.min(2, .72 + v.k * .13) * (W < 600 ? .75 : 1);
      stk.forEach((p, n) => {
        if (p.length < 2) return; const slut = n === stk.length - 1, e = p[p.length - 1], l = 5 + b * 2.6; let i = p.length - 2; while (i > 0 && Math.hypot(p[i][0] - e[0], p[i][1] - e[1]) < l) i--;
        const w = Math.atan2(e[1] - p[i][1], e[0] - p[i][0]), pil = (r, u) => { x.moveTo(e[0] + Math.cos(w) * (u + 1), e[1] + Math.sin(w) * (u + 1)); x.lineTo(e[0] - Math.cos(w) * l + Math.sin(w) * (l * .62 + r), e[1] - Math.sin(w) * l - Math.cos(w) * (l * .62 + r)); x.lineTo(e[0] - Math.cos(w) * l - Math.sin(w) * (l * .62 + r), e[1] - Math.sin(w) * l + Math.cos(w) * (l * .62 + r)); x.closePath(); };
        const linje = () => { x.beginPath(); const m = slut ? Math.max(1, i + 1) : p.length; x.moveTo(p[0][0], p[0][1]); for (let k = 1; k < m; k++) x.lineTo(p[k][0], p[k][1]); if (slut) x.lineTo(e[0] - Math.cos(w) * l * .8, e[1] - Math.sin(w) * l * .8); x.stroke(); };
        x.globalAlpha = svag ? .3 : 1; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = b + 2.6; linje(); if (slut) { x.beginPath(); pil(1.5, 2); x.fillStyle = 'rgba(255,255,255,.85)'; x.fill(); }
        x.strokeStyle = x.fillStyle = f; x.lineWidth = b; linje(); if (slut) { x.beginPath(); pil(0, 0); x.fill(); } x.globalAlpha = 1; stroemPunkter.push([p, nr]);
      });
    }); x.lineCap = 'butt';
  }
  const stroemVed = (px, py) => { let b = null, bd = 9; for (const [p, nr] of stroemPunkter) for (let i = 1; i < p.length; i++) { const [a, c1] = [p[i - 1], p[i]], dx = c1[0] - a[0], dy = c1[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a[0] + dx * t - px, a[1] + dy * t - py); if (d < bd) { bd = d; b = nr; } } return b; };
  // ---- opdagelsesrejser: rejser = { l: listen, valgt: nummer eller null, t: så langt er vi nået (punkt), stop: fremhævet stop }
  const RUTE = new Map();
  const SKR = '"Segoe UI",system-ui,sans-serif';
  function rute(r) {                       // blød linje, hvor hvert stykke kun bøjer så meget, som nabostykkerne er lange
    if (RUTE.has(r)) return RUTE.get(r); let land = false; const a = [], md = [], stop = [];
    for (const q of r.p) { if (q === 'land' || q === 'hav') { land = q === 'land'; continue; } if (q[2]) stop.push({ i: a.length, g: q, n: stop.length + 1 }); const p = [q[0], q[1]], f = a[a.length - 1]; if (f) { while (p[0] - f[0] > 180) p[0] -= 360; while (p[0] - f[0] < -180) p[0] += 360; } a.push(p); md.push(land); }
    const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), T = a.map((p, i) => { const f = a[i - 1], n = a[i + 1]; if (!f || !n) return [0, 0]; const l = d(f, n) || 1, m = Math.min(d(f, p), d(p, n)) * .8; return [(n[0] - f[0]) / l * m, (n[1] - f[1]) / l * m]; });
    const u = []; for (let i = 0; i < a.length - 1; i++) { const n = d(a[i], a[i + 1]) > 2 ? 10 : 3; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, w = j => (2 * t3 - 3 * t2 + 1) * a[i][j] + (t3 - 2 * t2 + t) * T[i][j] + (3 * t2 - 2 * t3) * a[i + 1][j] + (t3 - t2) * T[i + 1][j]; u.push({ g: [((w(0) + 540) % 360 + 360) % 360 - 180, Math.max(-89.9, w(1))], i: i + t, land: md[i + 1] }); } }
    u.push({ g: [((a[a.length - 1][0] + 540) % 360 + 360) % 360 - 180, a[a.length - 1][1]], i: a.length - 1, land: md[a.length - 1] });
    let km = 0; for (let i = 1; i < u.length; i++) km += G.geoDistance(u[i - 1].g, u[i].g) * 6371; const o = { u, stop, km }; RUTE.set(r, o); return o;
  }
  function rejseTegn() {
    rejsePunkter = []; rejseStop = []; if (!rejser) return; const en = rejser.valgt !== null, prik = g => { if (v.globus && G.geoDistance([v.lon, v.lat], g) > 1.55) return null; const p = proj(g); return p && isFinite(p[0]) ? p : null; };
    x.save(); x.lineCap = x.lineJoin = 'round';
    rejser.l.forEach((r, nr) => {
      if (en && nr !== rejser.valgt) return; const R = rute(r), til = en && rejser.t !== null ? rejser.t : 1e9, stk = []; let nu = null, sid = null;
      for (const q of R.u) { if (q.i > til) break; const p = prik(q.g); if (!p || sid && Math.hypot(p[0] - sid[0], p[1] - sid[1]) > Math.max(150, s * .4)) { nu = null; sid = null; if (!p) continue; } if (!nu || nu.land !== q.land) { const start = nu && nu.p[nu.p.length - 1]; stk.push(nu = { land: q.land, p: start ? [start] : [] }); } nu.p.push(p); sid = p; }
      const b = en ? 3 : 2, streg = (f, w, dash) => { for (const q of stk) { if (q.p.length < 2) continue; x.beginPath(); q.p.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.setLineDash(dash && q.land ? [w * 1.1, w * 2.4] : []); x.strokeStyle = f; x.lineWidth = w; x.stroke(); } x.setLineDash([]); };
      streg('rgba(255,255,255,.88)', b + 2.6); streg(r.f, b, true); for (const q of stk) rejsePunkter.push([q.p, nr]);
      // små pile viser retningen
      x.fillStyle = r.f; for (const q of stk) { let l = 0, naeste = en ? 55 : 110; for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], c1 = q.p[i], d = Math.hypot(c1[0] - a[0], c1[1] - a[1]); l += d; if (l > naeste && d > .5) { naeste = l + (en ? 120 : 260); const w = Math.atan2(c1[1] - a[1], c1[0] - a[0]), z = en ? 7.5 : 5.5; x.beginPath(); x.moveTo(c1[0] + Math.cos(w) * z, c1[1] + Math.sin(w) * z); x.lineTo(c1[0] + Math.cos(w + 2.5) * z, c1[1] + Math.sin(w + 2.5) * z); x.lineTo(c1[0] + Math.cos(w - 2.5) * z, c1[1] + Math.sin(w - 2.5) * z); x.closePath(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); x.fill(); } } }
      if (!en) return; for (const q of R.stop) { if (q.i > til + .01) break; const p = prik(q.g); if (p) rejseStop.push({ p, n: q.n, navn: q.g[2], f: r.f }); }
    });
    // stoppene tegnes bagfra, så det nyeste ligger øverst; det fremhævede allersidst
    const brugt = []; for (const q of [...rejseStop].sort((a, b) => (a.n === rejser.stop) - (b.n === rejser.stop) || a.n - b.n)) { const nu = q.n === rejser.stop, r = nu ? 11 : 8.5; x.beginPath(); x.arc(q.p[0], q.p[1], r, 0, 7); x.fillStyle = nu ? '#fff' : q.f; x.fill(); x.lineWidth = nu ? 3 : 1.6; x.strokeStyle = nu ? q.f : '#fff'; x.stroke(); x.fillStyle = nu ? q.f : '#fff'; x.font = `700 ${nu ? 12 : 10}px ${SKR}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.n, q.p[0], q.p[1] + .5); }
    x.restore();
  }
  const rejseVed = (px, py) => { for (let i = rejseStop.length - 1; i >= 0; i--) { const q = rejseStop[i]; if (Math.hypot(q.p[0] - px, q.p[1] - py) < 12) return { nr: rejser.valgt, stop: q.n }; } let b = null, bd = 8; for (const [p, nr] of rejsePunkter) for (let i = 1; i < p.length; i++) { const a = p[i - 1], c1 = p[i], dx = c1[0] - a[0], dy = c1[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a[0] + dx * t - px, a[1] + dy * t - py); if (d < bd) { bd = d; b = nr; } } return b === null ? null : { nr: b, stop: null }; };
  function kystHent(n) {
    if (kyst[n]) return kyst[n] === 1 ? null : kyst[n]; kyst[n] = 1;
    fetch(`kort/land_${n}.json?v=${window.VERSION}`).then(q => q.json()).then(t => {
      const u = []; for (const f of G.feature(t, t.objects.lande).features) { const g = f.geometry; if (g) for (const p of g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates]) u.push(opmaal({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: p } })); }
      kyst[n] = u; bestil();
    }).catch(() => { delete kyst[n]; }); return null;
  }
  function histTegn() {
    if (hc.width !== c.width || hc.height !== c.height) { hc.width = c.width; hc.height = c.height; }
    let land = (v.k > 6 && kystHent('fin')) || (v.k > 1.9 && kystHent('hoej')) || kystHent('lav') || lav; land = land.filter(ses);
    const fs = hist.fs.filter(ses), p = G.geoPath(proj, hx);
    hx.setTransform(D, 0, 0, D, 0, 0); hx.globalCompositeOperation = 'source-over'; hx.clearRect(0, 0, W, H); hx.lineJoin = 'round';
    const bred = Math.min(26, 3 + v.k * .9);      // lidt overmaling, så der ikke er huller ved kysten
    for (const f of fs) { hx.beginPath(); p(f); hx.fillStyle = hx.strokeStyle = hist.farve(f); hx.lineWidth = bred; hx.globalCompositeOperation = 'destination-over'; hx.stroke(); }
    hx.globalCompositeOperation = 'source-over';
    for (const f of fs) { hx.beginPath(); p(f); hx.fillStyle = hist.farve(f); hx.fill(); }
    for (const f of fs) { hx.beginPath(); p(f); const u = f.properties.p < 2; hx.setLineDash(u ? [4, 3] : []); hx.strokeStyle = u ? 'rgba(90,60,50,.55)' : 'rgba(70,35,30,.95)'; hx.lineWidth = u ? .9 : 1.2; hx.stroke(); } hx.setLineDash([]);
    if (hist.valgt !== null) for (const f of fs) if (f.properties.n === hist.valgt) { hx.beginPath(); p(f); hx.strokeStyle = '#fff'; hx.lineWidth = 6; hx.stroke(); hx.strokeStyle = '#b3001b'; hx.lineWidth = 3; hx.stroke(); }
    hx.globalCompositeOperation = 'destination-in'; hx.beginPath(); for (const f of land) p(f); hx.fillStyle = '#000'; hx.fill();
    x.globalAlpha = .8; x.drawImage(hc, 0, 0, W, H); x.globalAlpha = 1;
    x.beginPath(); for (const f of land) sti(f); x.strokeStyle = 'rgba(70,50,45,.85)'; x.lineWidth = .9; x.stroke();
  }
  function histNavne(skriv, F) {
    const a = []; for (const f of hist.fs) { const q = f.properties; if (q.q === undefined) continue; const r = q.q * RAD * s; if (r > 5) a.push([r, q]); }
    a.sort((p, q) => q[0] - p[0]); const set = new Map();
    for (const [r, q] of a) {
      const n = hist.navn(q.n), st = Math.max(10, Math.min(22, 7 + r / 7)), gange = set.get(q.n) || 0; if (gange > 2 || gange && r < 26) continue;
      const stort = r > 42; x.font = `600 ${st}px ${F}`; const w = x.measureText(stort ? n.toUpperCase() : n).width * (stort ? 1.12 : 1); if (w > r * (v.k > 6 ? 5.5 : 4.2) + 14) continue;
      const p = paaKort(q.x, q.y); if (p && skriv(stort ? n.toUpperCase() : n, p[0], p[1] + st * .35, `600 ${st}px ${F}`, '#3a1717', st, true, stort ? 1.4 : 0)) set.set(q.n, gange + 1);
    }
  }
  const z0 = () => Math.log2(v.k);
  function arvTegn(z) {                    // UNESCO's verdensarv
    arvPunkter = []; if (!lag.arv) return;
    const br = new Set(), fd = { k: '#d67818', n: '#2e8c46', u: '#285aa0' };
    arv.forEach((a, i) => {
      if (fokus && !a.l.some(k => fokus.has(k))) return;
      const p = paaKort(a.x, a.y); if (!p) return;
      const c1 = Math.round(p[0] / 9) + ',' + Math.round(p[1] / 9); if (br.has(c1)) return; br.add(c1);
      const rr = v.k > 6 ? 5 : 3.8; x.beginPath(); x.arc(p[0], p[1], rr, 0, 7); x.fillStyle = a.t === 'b' ? fd.k : fd[a.t]; x.fill();
      if (a.t === 'b') { x.beginPath(); x.arc(p[0], p[1], rr, -Math.PI / 2, Math.PI / 2); x.fillStyle = fd.n; x.fill(); }
      x.beginPath(); x.arc(p[0], p[1], rr, 0, 7); x.lineWidth = 1.4; x.strokeStyle = '#fff'; x.stroke(); arvPunkter.push([p[0], p[1], i]);
      if (z > 4.6) { x.font = '11px "Segoe UI",system-ui,sans-serif'; x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.8)'; x.strokeText(a.n, p[0] + 8, p[1] - 4); x.fillStyle = '#7a4208'; x.fillText(a.n, p[0] + 8, p[1] - 4); }
    });
  }
  // Nationalparker: de udvalgte får landskabets symbol, resten er små prikker
  const parkStier = new Map();
  let parkIkoner = [], parkBokse = [], parkNavne = [];
  const parkSkrift = '"Segoe UI",system-ui,sans-serif', parkFri = (a, b, c1, d) => !parkBokse.some(q => a < q[2] && c1 > q[0] && b < q[3] && d > q[1]), parkUde = q => fokus && !q.l.some(k => fokus.has(k));
  function parkPlan() {                    // pladsen findes før bynavnene, så de kan vige
    parkIkoner = []; parkBokse = []; parkNavne = []; if (!park || !lag.park && !park.vis) return; const o = park, r = o.r = 10.5 * Math.min(1.25, .85 + v.k / 40), udv = [];
    for (let i = 0; i < o.antal; i++) {    // de udvalgte står først i listen
      const q = o.P[i], nu = i === o.valgt; if (parkUde(q) || !nu && (o.type && q.t !== o.type || !o.type && q.r > 1 && v.k < (q.r > 2 ? 4 : 2.2))) continue;
      const p = paaKort(q.x, q.y); if (!p || p[0] < -20 || p[1] < -20 || p[0] > W + 20 || p[1] > H + 20) continue; udv.push([p, i, q, nu]);
    }
    udv.sort((a, b) => b[3] - a[3] || a[2].r - b[2].r);
    parkIkoner = udv.filter(([p, , , nu]) => { const ok = nu || parkFri(p[0] - r * .8, p[1] - r * .8, p[0] + r * .8, p[1] + r * .8); if (ok) parkBokse.push([p[0] - r, p[1] - r, p[0] + r, p[1] + r]); return ok; });
    if (v.k > 2.6 || o.type) for (const [p, , q, nu] of parkIkoner) {
      const n = o.navn(q); x.font = `600 12px ${parkSkrift}`; const b = [p[0] + r + 2, p[1] - 8, p[0] + r + 6 + x.measureText(n).width, p[1] + 7]; if (!nu && !parkFri(...b)) continue; parkBokse.push(b); parkNavne.push([n, p[0] + r + 4, p[1] + 4]);
    }
  }
  function parkTegn() {
    parkPunkter = []; if (!park || !lag.park && !park.vis) return; const o = park, br = new Set();
    if (!o.type) for (let i = o.antal; i < o.P.length; i++) {
      const q = o.P[i], nu = i === o.valgt; if (parkUde(q)) continue; const p = paaKort(q.x, q.y); if (!p || p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H) continue;
      const g = v.k < 2.2 ? 5 : 8, c1 = Math.round(p[0] / g) + ',' + Math.round(p[1] / g); if (!nu && br.has(c1)) continue; br.add(c1); const rr = nu ? 6 : v.k > 12 ? 5 : v.k > 4 ? 4 : v.k > 2.2 ? 3 : 2;
      x.beginPath(); x.arc(p[0], p[1], rr, 0, 7); x.fillStyle = '#1f7a45'; x.fill(); x.lineWidth = rr > 2 ? 1.2 : .7; x.strokeStyle = '#fff'; x.stroke(); parkPunkter.push([p[0], p[1], i, rr + 3]);
      if (v.k > 14 || nu) { const n = o.navn(q); x.font = `11.5px ${parkSkrift}`; const w = x.measureText(n).width, b = [p[0] + 7, p[1] - 8, p[0] + 9 + w, p[1] + 5]; if (nu || parkFri(...b)) { parkBokse.push(b); x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.85)'; x.strokeText(n, p[0] + 8, p[1] + 4); x.fillStyle = '#14532d'; x.fillText(n, p[0] + 8, p[1] + 4); } }
    }
    for (const [p, i, q, nu] of [...parkIkoner].reverse()) {
      const R = nu ? o.r * 1.25 : o.r, m = R * 1.3 / 24; x.beginPath(); x.arc(p[0], p[1], R, 0, 7); x.fillStyle = o.farve[q.t]; x.fill(); x.lineWidth = nu ? 3 : 1.4; x.strokeStyle = nu ? '#e08a00' : '#fff'; x.stroke();
      if (!parkStier.has(q.t)) parkStier.set(q.t, new Path2D(o.sti[q.t])); x.save(); x.translate(p[0] - 12 * m, p[1] - 12 * m); x.scale(m, m); x.fillStyle = '#fff'; x.fill(parkStier.get(q.t), 'evenodd'); x.restore(); parkPunkter.push([p[0], p[1], i, R + 2]);
    }
    x.font = `600 12px ${parkSkrift}`; x.lineJoin = 'round'; for (const [n, a, b] of parkNavne) { x.lineWidth = 3.5; x.strokeStyle = 'rgba(255,255,255,.88)'; x.strokeText(n, a, b); x.fillStyle = '#17361f'; x.fillText(n, a, b); }
  }
  function mineTegn() {                    // egne nåle; ligger flere oven i hinanden, vises antallet
    minePunkter = []; if (!mine || !mine.pins) return; const gr = [];
    for (const q of mine.pins) { const p = paaKort(q.x, q.y); if (!p) continue; const g = gr.find(a => Math.hypot(a.p[0] - p[0], a.p[1] - p[1]) < 24); if (g && v.k < MAXK * .9) g.l.push(q); else gr.push({ p, l: [q] }); }
    for (const { p, l } of gr) {
      const q = l.find(a => a.im) || l[0], [a, b] = p, foto = q.im && q.im.complete && q.im.naturalWidth, r = foto ? 17 : 10, cy = b - (foto ? 26 : 20); x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 5; x.shadowOffsetY = 1.5;
      x.beginPath(); x.arc(a, cy, r + 2, Math.PI * .8, Math.PI * .2); x.lineTo(a, b); x.closePath(); x.fillStyle = foto ? '#fff' : q.farve; x.fill(); x.restore();
      if (foto) { x.save(); x.beginPath(); x.arc(a, cy, r, 0, 7); x.clip(); const im = q.im, s = Math.max(2 * r / im.naturalWidth, 2 * r / im.naturalHeight); x.drawImage(im, a - im.naturalWidth * s / 2, cy - im.naturalHeight * s / 2, im.naturalWidth * s, im.naturalHeight * s); x.restore(); x.beginPath(); x.arc(a, cy, r + .5, 0, 7); x.strokeStyle = q.farve; x.lineWidth = 2.5; x.stroke(); }
      else { x.beginPath(); x.arc(a, cy, 4.2, 0, 7); x.fillStyle = '#fff'; x.fill(); }
      x.font = '700 11px "Segoe UI",system-ui,sans-serif'; if (l.length > 1) { const t = String(l.length), w = Math.max(17, x.measureText(t).width + 9); x.fillStyle = '#1e4678'; x.beginPath(); x.roundRect ? x.roundRect(a + r - 6, cy - r - 5, w, 17, 9) : x.rect(a + r - 6, cy - r - 5, w, 17); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(t, a + r - 6 + w / 2, cy - r + 7.5); x.textAlign = 'start'; }
      else if (v.k > 3) { x.font = '600 12px "Segoe UI",system-ui,sans-serif'; x.lineWidth = 3.5; x.strokeStyle = 'rgba(255,255,255,.9)'; x.strokeText(q.n, a + r + 6, cy + 4); x.fillStyle = '#1e2c3a'; x.fillText(q.n, a + r + 6, cy + 4); }
      minePunkter.push([a, cy, b, r + 3, l]);
    }
  }
  const minVed = (px, py) => { for (let i = minePunkter.length - 1; i >= 0; i--) { const [a, cy, b, r, l] = minePunkter[i]; if (Math.hypot(px - a, py - cy) < r || Math.abs(px - a) < 6 && py > cy && py < b + 3) return l; } return null; };
  const SF = t => t < 3600 ? '#d0021b' : t < 86400 ? '#f5820b' : '#f7cf2e';
  function uroTegn() {                     // vulkaner som trekanter, jordskælv som cirkler
    uroPunkter = []; if (!uro) return;
    if (uro.v) {
      const br = new Set();
      for (const w of uro.vulk) {          // listen er sorteret med de aktive først
        if (!w.akt && v.k < 2.2 && !(w.aar >= 1900)) continue;
        const p = paaKort(w.x, w.y); if (!p) continue;
        const c1 = Math.round(p[0] / 8) + ',' + Math.round(p[1] / 8); if (br.has(c1)) continue; br.add(c1);
        const r = w.akt ? 8 : 4.6; x.beginPath(); x.moveTo(p[0], p[1] - r); x.lineTo(p[0] + r, p[1] + r * .8); x.lineTo(p[0] - r, p[1] + r * .8); x.closePath();
        x.fillStyle = w.akt ? '#d0021b' : w.aar >= 1900 ? '#a8541c' : '#8b8178'; x.lineWidth = w.akt ? 3 : 1.6; x.strokeStyle = '#fff'; x.stroke(); x.fill(); uroPunkter.push([p[0], p[1], r + 3, 'v', w]);
        if (v.k > 14 || w.akt && v.k > 3) { x.font = `${w.akt ? 600 : 400} 11px "Segoe UI",system-ui,sans-serif`; x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.85)'; x.strokeText(w.n, p[0] + r + 3, p[1] + 4); x.fillStyle = w.akt ? '#a00015' : '#5c3a1c'; x.fillText(w.n, p[0] + r + 3, p[1] + 4); }
      }
    }
    if (uro.s) { const nu = Date.now() / 1000; for (const q of uro.skaelv) {   // de største først, så de små ligger øverst
      const p = paaKort(q.x, q.y); if (!p) continue; const r = Math.max(3.5, Math.pow(1.62, q.m - 2));
      x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.globalAlpha = .62; x.fillStyle = SF(nu - q.t); x.fill(); x.globalAlpha = 1; x.strokeStyle = '#5a2a00'; x.lineWidth = 1; x.stroke(); uroPunkter.push([p[0], p[1], Math.max(8, r), 's', q]);
    } }
  }
  const uroVed = (px, py) => { let b = null, bd = 1e9; for (const u of uroPunkter) { const d = Math.hypot(u[0] - px, u[1] - py); if (d < u[2] && d < bd) { bd = d; b = u; } } return b; };
  const km = Regn.km;
  function maalTegn() {
    if (!maal) return;
    const R = '#d6401c', linje = p => ({ type: 'LineString', coordinates: p });
    x.save(); x.lineCap = 'round';
    proj.precision(.4);
    if (maal.length > 1) { x.beginPath(); sti(linje(maal.map(p => p.g))); x.strokeStyle = 'rgba(255,255,255,.88)'; x.lineWidth = 5.5; x.stroke(); x.strokeStyle = R; x.lineWidth = 2.6; x.stroke(); }
    if (maal.length && mus) { const a = maal[maal.length - 1].g; x.beginPath(); sti(linje([a, mus])); x.setLineDash([6, 6]); x.strokeStyle = R; x.lineWidth = 2; x.stroke(); x.setLineDash([]); skilt(proj(mus), km(a, mus), 16); }
    maal.forEach((q, i) => {
      const p = paaKort(...q.g); if (p) { x.beginPath(); x.arc(p[0], p[1], 5, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = R; x.lineWidth = 2.4; x.stroke(); }
      if (i) { const f = G.geoInterpolate(maal[i - 1].g, q.g)(.5), m = paaKort(...f); if (m) skilt(m, km(maal[i - 1].g, q.g), 0); }
    });
    x.restore();
  }
  function skilt(p, d, dy) {
    if (!p) return; const t = Math.round(d).toLocaleString(AtlasSprog.locale) + ' km'; x.font = '600 12px "Segoe UI",system-ui,sans-serif';
    const w = x.measureText(t).width + 12; x.fillStyle = '#fff'; x.strokeStyle = '#d6401c'; x.lineWidth = 1; x.beginPath(); x.rect(p[0] - w / 2, p[1] - 10 + dy, w, 19); x.fill(); x.stroke(); x.fillStyle = '#a0280f'; x.fillText(t, p[0] - w / 2 + 6, p[1] + 4 + dy);
  }
  function maalSaet(px, py) {
    const i = stedVed(px, py), g = proj.invert([px, py]); let q = null;
    if (i !== null && steder[i][0] === 'b') q = { n: AtlasSprog.sted(steder[i]), g: [steder[i][2], steder[i][3]] };
    else if (g && isFinite(g[0])) { if (v.globus && Math.hypot(px - W / 2, py - H / 2) > s) return; q = { n: '', g }; }
    if (!q || maal.length && km(maal[maal.length - 1].g, q.g) < .5) return;
    maal.push(q); h.maalt(maal); bestil();
  }
  const moenstre = {};
  function skravering(f) {                 // zoner med halve timer får striber
    if (!moenstre[f]) { const a = document.createElement('canvas'); a.width = a.height = 8; const g = a.getContext('2d'); g.fillStyle = f; g.fillRect(0, 0, 8, 8); g.strokeStyle = 'rgba(70,50,90,.5)'; g.lineWidth = 1.6; g.beginPath(); for (const d of [-8, 0, 8]) { g.moveTo(d, 8); g.lineTo(d + 8, 0); } g.stroke(); moenstre[f] = x.createPattern(a, 'repeat'); }
    return moenstre[f];
  }
  function tzTegn() {
    x.save(); const al = v.stil === 'fysisk' ? .6 : .85; x.strokeStyle = '#4b3a78'; x.lineWidth = 1.1;
    for (const f of tz.f) if (ses(f)) { const [fa, halv] = tz.farve(f.properties.tzid); x.beginPath(); sti(f); x.fillStyle = halv ? skravering(fa) : fa; x.globalAlpha = al; x.fill(); x.globalAlpha = 1; x.stroke(); }
    x.beginPath(); for (let l = -172.5; l < 180; l += 15) sti({ type: 'LineString', coordinates: [[l, -88], [l, 88]] }); x.setLineDash([3, 5]); x.strokeStyle = 'rgba(75,58,120,.4)'; x.lineWidth = .9; x.stroke(); x.setLineDash([]);
    if (datolinje) { x.beginPath(); sti(datolinje); x.strokeStyle = '#fff'; x.lineWidth = 4.5; x.stroke(); x.strokeStyle = '#cd1e28'; x.lineWidth = 2; x.stroke(); }
    if (v.k < 5) { x.font = '600 11px "Segoe UI",system-ui,sans-serif'; x.textAlign = 'center'; for (let i = -11; i <= 12; i++) { const p = paaKort(i * 15, -56); if (!p) continue; const t = tz.hav(i), hop = [1, 2, 3, 4, 6].find(n => n * 15 * RAD * s * .62 > 42) || 6; if (i % hop) continue; x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(p[0] - 19, p[1] - 13, 38, 28); x.fillStyle = '#33265c'; x.fillText(t[0], p[0], p[1] - 1); x.fillText(t[1], p[0], p[1] + 11); } x.textAlign = 'start'; }
    x.restore();
  }
  function navne(fys) {
    const kasser = [...parkBokse], z = Math.log2(v.k); tegnede = [];
    const fri = (a, b, c2, d) => { for (const q of kasser) if (a < q[2] && c2 > q[0] && b < q[3] && d > q[1]) return false; kasser.push([a, b, c2, d]); return true; };
    const skriv = (t, px, py, font, farve, st, mid, ls) => {
      x.font = font; if ('letterSpacing' in x) x.letterSpacing = (ls || 0) + 'px';
      const w = x.measureText(t).width, a = mid ? px - w / 2 : px, ok = a > 2 && a + w < W - 2 && py > st && py < H - 4 && fri(a - 3, py - st, a + w + 3, py + 4);
      if (ok) { x.lineWidth = 3; x.strokeStyle = 'rgba(255,255,255,.78)'; x.strokeText(t, a, py); x.fillStyle = farve; x.fillText(t, a, py); }
      if (ls) x.letterSpacing = '0px';
      return ok ? [a, py - st, a + w, py + 4] : null;
    };
    const F = 'Georgia,"Times New Roman",serif', S = '"Segoe UI",system-ui,sans-serif';
    const hi = v.stil === 'historisk' && hist; if (hi) histNavne(skriv, F);
    if (rejser && rejser.valgt !== null) { const set = new Set(); for (const q of [...rejseStop].sort((a, b) => (b.n === rejser.stop) - (a.n === rejser.stop) || a.n - b.n)) { if (set.has(q.navn)) continue; set.add(q.navn); const nu = q.n === rejser.stop, ft = `700 ${nu ? 14 : 12.5}px ${S}`; x.font = ft; const w = x.measureText(q.navn).width; for (const [dx, dy] of [[15 + w / 2, 4], [-15 - w / 2, 4], [0, -15], [0, 24]]) if (skriv(q.navn, q.p[0] + dx, q.p[1] + dy, ft, '#1a1a1a', 12, true)) break; } }
    if (stroem) { const set = new Set(); for (const [p, nr] of stroemPunkter) { const q = stroem.l[nr], n = q[0].replace(/ \(.*/, ''); if (set.has(q[0]) || stroem.valgt && stroem.valgt !== q[0]) continue; let len = 0; for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (len < 46) continue;
      for (const t of [.5, .35, .7]) { const m = p[Math.floor(p.length * t)]; if (skriv(n, m[0], m[1] - 8, `italic 700 12px ${F}`, q[1] === 'v' ? '#a51d15' : '#154a8d', 12, true)) { set.add(q[0]); break; } } } }
    // hovedstæder og lande først
    if (!hi) for (const l of landeListe) {
      if (l.lr > 2 + z * 2.2 && v.k < 14 || fokus && !fokus.has(l.k)) continue;
      const p = paaKort(l.x, l.y); if (!p) continue;
      const rp = (l.f ? hoveddel(l.f).r : .005) * s, st = Math.max(10, Math.min(17, 8 + rp / 28)); if (rp < 13 && v.k < 9) continue;
      const stort = rp > 60, t = stort ? l.n.toUpperCase() : l.n;
      if (l.n.length > 22 && rp < 90) continue;
      skriv(t, p[0], p[1] + 4, `600 ${st}px ${F}`, '#4a2b2b', st, true, stort ? 1.2 : 0);
    }
    if (lag.natur) for (const q of natur) if (q[0] === 'h' && q[6] <= z * 1.6 + .6) {
      const p = paaKort(q[2], q[3]); if (p) { const b = skriv(AtlasSprog.sted(q), p[0], p[1], `italic ${q[6] < 1 ? 15 : 12}px ${F}`, '#23608a', 12, true, q[6] < 1 ? 1 : 0); if (b) tegnede.push([b, q.i]); }
    }
    // tæt på springes byer uden for udsnittet over, før de regnes om – der kan være over 100.000
    const db = v.k > 5 ? Math.hypot(W, H) / s / RAD * .8 : 999, dl = db / Math.max(.12, Math.cos(v.lat * RAD)) * 1.3, flere = niveau === 1000 ? 1.4 : niveau === 5000 ? .7 : 0;
    if (lag.byer && (!hi || hist.byer)) for (const q of byer) {
      if (Math.abs(q[3] - v.lat) > db) continue; if (dl < 180) { const a = Math.abs(q[2] - v.lon); if (Math.min(a, 360 - a) > dl) continue; }
      const gr = q[7] ? Math.max(.5, z * 2.1 - 1) : z * 1.95 - .6 + flere; if ((q[7] ? Math.min(q[6], 7) - 1.5 : q[6]) > gr) { if (q[6] > gr + 3) break; continue; }
      if (fokus && !fokus.has(q[4])) continue;
      const p = paaKort(q[2], q[3]); if (!p) continue;
      const st = q[5] > 3e6 ? 13 : q[5] > 5e5 ? 12 : 11, rr = q[7] ? 3.4 : q[5] > 1e6 ? 3 : 2.2;
      const nv = tz && (q[7] || q[5] > 1e6 || v.k > 8) ? AtlasSprog.sted(q) + '  ' + tz.by(q) : AtlasSprog.sted(q);
      const b = skriv(nv, p[0] + 7, p[1] + 4, `${q[7] ? 600 : 400} ${st}px ${S}`, '#1c1c1c', st, false) || skriv(nv, p[0] - 7 - x.measureText(nv).width, p[1] + 4, `${q[7] ? 600 : 400} ${st}px ${S}`, '#1c1c1c', st, false);
      if (!b) continue;
      x.beginPath(); if (q[7]) x.rect(p[0] - rr, p[1] - rr, rr * 2, rr * 2); else x.arc(p[0], p[1], rr, 0, 7);
      x.fillStyle = q[7] ? '#b3261e' : '#fff'; x.fill(); x.lineWidth = 1.1; x.strokeStyle = '#2b2b2b'; x.stroke();
      tegnede.push([[Math.min(b[0], p[0] - 6), Math.min(b[1], p[1] - 7), Math.max(b[2], p[0] + 6), b[3]], q.i]);
    }
    if (lag.natur && (fys || z > 3)) for (const q of natur) {
      if ( q[0] === 'h' || (q[0] === 't' ? q[6] > z * 1.7 - 1.2 : q[0] === 'i' ? q[6] > z * 1.5 - 1.5 : q[6] > z * 1.7 - (q[0] === 'f' ? 1.6 : .3))) continue;
      const p = paaKort(q[2], q[3]); if (!p) continue;
      const vand = q[0] === 'f' || q[0] === 's', top = q[0] === 't';
      const b = skriv(top ? `${AtlasSprog.sted(q)} ${q[5]}` : AtlasSprog.sted(q), p[0] + (top ? 6 : 0), p[1] + 4, `italic 11.5px ${F}`, vand ? '#23608a' : '#6b4a20', 11, !top);
      if (!b) continue;
      if (top) { x.beginPath(); x.moveTo(p[0], p[1] - 4); x.lineTo(p[0] + 4, p[1] + 3); x.lineTo(p[0] - 4, p[1] + 3); x.closePath(); x.fillStyle = '#6b4a20'; x.fill(); }
      tegnede.push([b, q.i]);
    }
  }
  let landeListe = [], byer = [], natur = [], niveau = 15000; const hentet = {};
  function sorterByer() { byer = steder.filter(q => q[0] === 'b' && (niveau || !q[9])).filter(q => !q.n || q.n >= niveau).sort((p, q) => (p[7] ? p[6] - 2 : p[6]) - (q[7] ? q[6] - 2 : q[6]) || q[5] - p[5]); }
  function bestil() { if (!bestilt) { bestilt = true; requestAnimationFrame(tegn); } }
  function roert() { clearTimeout(bev); bev = setTimeout(() => { bev = 0; bestil(); }, 160); bestil(); }
  function stoerrelse() { const r = c.parentElement.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); c.width = W * D; c.height = H * D; bestil(); }

  // ---- bevægelse
  function pan(dx, dy) {
    if (v.globus) { v.lon -= dx / s / RAD / Math.max(.25, Math.cos(v.lat * RAD)); v.lat += dy / s / RAD; }
    else {
      const a = proj([v.lon, v.lat]), b = proj([v.lon + 1 / v.k, v.lat]);
      v.lon -= dx / Math.max(1e-6, (b[0] - a[0]) * v.k);
      const p = proj.invert([W / 2, H / 2 - dy]); if (p && isFinite(p[1])) v.lat = p[1]; 
    }
    saet();
  }
  function zoom(f, px = W / 2, py = H / 2) {
    if (!proj) return;
    const g = proj.invert([px, py]); v.k = Math.max(1, Math.min(MAXK, v.k * f)); saet();
    if (g && isFinite(g[0]) && isFinite(g[1])) { const p = proj(g); if (p && Math.hypot(p[0] - px, p[1] - py) < W) pan(px - p[0], py - p[1]); }
    roert();
  }
  function til(lon, lat, k, straks) {
    cancelAnimationFrame(flyv); k = Math.max(1, Math.min(MAXK, k));
    if (straks || matchMedia('(prefers-reduced-motion: reduce)').matches) { Object.assign(v, { lon, lat, k }); roert(); return; }
    const a = { ...v }, t0 = performance.now(); let dl = ((lon - a.lon + 540) % 360 + 360) % 360 - 180;
    const afst = G.geoDistance([a.lon, a.lat], [lon, lat]), l0 = Math.log(a.k), l1 = Math.log(k), dyk = Math.min(l0, l1, Math.max(0, Math.log(2.2 / Math.max(.05, afst)))), T = 900 + afst * 350;
    (function trin(n) {
      const t = Math.min(1, (n - t0) / T), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const bue = Math.sin(Math.PI * t) * Math.max(0, (l0 + l1) / 2 - dyk);
      v.lon = a.lon + dl * e; v.lat = a.lat + (lat - a.lat) * e; v.k = Math.max(1, Math.exp(l0 + (l1 - l0) * e - bue));
      roert(); if (t < 1) flyv = requestAnimationFrame(trin);
    })(t0);
  }
  function tilLand(k, straks) {
    const l = lande[k]; if (!l) return; saet();
    if (!l.f) return til(l.x, l.y, 30, straks);
    const d = hoveddel(l.f), r = Math.max(d.r, .004), g = grund();
    til(d.m[0], d.m[1], Math.min(W, H * 1.2) * .36 / (r * g), straks);
  }
  // ---- dyrekortet
  const dyrGeo = new Map(), dyrStier = new Map();
  const dyrPar = a => { const u = []; for (let i = 0; i < a.length; i += 2) u.push([a[i], a[i + 1]]); return u; };
  function dyrFlade(a) {                   // fladen lukkes og vendes, så den altid er den lille side af kuglen
    if (dyrGeo.has(a)) return dyrGeo.get(a); const r = dyrPar(a); r.push(r[0]); let g = { type: 'Polygon', coordinates: [r] }; if (G.geoArea(g) > 2 * Math.PI) g = { type: 'Polygon', coordinates: [[...r].reverse()] }; dyrGeo.set(a, g); return g;
  }
  function dyrHer(g, paaLand, X) {            // giver en prøve: lever dyret ved punktet?
    return q => (q.a === 'b' || q.a === (paaLand ? 'l' : 'h')) && (q.z ? g[1] >= q.z[0] && g[1] <= q.z[1] && !X.some(a => G.geoContains(dyrFlade(a), g)) : q.u.some(a => G.geoContains(dyrFlade(a), g)));
  }
  function dyrSymbol(i, px, py, r) {       // stierne er tegnet i forskellig størrelse
    const [n, d, regel] = dyr.I[i]; if (!dyrStier.has(i)) dyrStier.set(i, d.map(q => new Path2D(q))); const m = r / n; x.save(); x.translate(px - r / 2, py - r / 2); x.scale(m, m); for (const q of dyrStier.get(i)) x.fill(q, regel ? 'evenodd' : 'nonzero'); x.restore();
  }
  function dyrPil(p, f, st) {              // en trækrute med pil for enden
    const u = p.map(q => v.globus && G.geoDistance([v.lon, v.lat], q) > 1.52 ? null : proj(q)).filter(q => q && isFinite(q[0])); if (u.length < 2) return; const vej = () => { x.beginPath(); x.moveTo(...u[0]); for (let i = 1; i < u.length - 1; i++) { const m = [(u[i][0] + u[i + 1][0]) / 2, (u[i][1] + u[i + 1][1]) / 2]; x.quadraticCurveTo(...u[i], ...(i === u.length - 2 ? u[i + 1] : m)); } if (u.length === 2) x.lineTo(...u[1]); };
    x.lineCap = x.lineJoin = 'round'; for (const [w, c1] of [[5.5, 'rgba(255,253,245,.92)'], [2.6, f]]) { vej(); x.lineWidth = w * st; x.strokeStyle = c1; x.stroke(); }
    const e = u[u.length - 1], a = u[u.length - 2], w = Math.atan2(e[1] - a[1], e[0] - a[0]), l = 11 * st; x.beginPath(); x.moveTo(e[0] + Math.cos(w) * l * .6, e[1] + Math.sin(w) * l * .6); for (const d of [2.6, -2.6]) x.lineTo(e[0] + Math.cos(w + d) * l, e[1] + Math.sin(w + d) * l); x.closePath(); x.fillStyle = f; x.fill(); x.lineWidth = 1.2; x.strokeStyle = '#fffdf5'; x.stroke();
  }
  function dyrTegn(syn) {
    const o = dyr, q = o.valgt === null ? null : o.D[o.valgt], F = 'Georgia,"Times New Roman",serif', S = '"Segoe UI",system-ui,sans-serif', st = Math.max(.72, Math.min(1.15, W / 950)) * (v.k > 3 ? 1.1 : 1), z = Math.log2(v.k) * 1.7 + 1.6; tegnede = []; dyrPunkter = [];
    const land = () => { x.beginPath(); for (const f of syn) sti(f); }, flade = (a, f) => { x.fillStyle = f; for (const r of a) { x.beginPath(); sti(dyrFlade(r)); x.fill(); } }, LANDF = '#e2904f', HAVF = '#5f97c9';
    if (q && q.a !== 'l') {
      if (q.z) { x.beginPath(); sti({ type: 'Sphere' }); x.fillStyle = HAVF; x.fill(); x.fillStyle = '#bcdcee'; for (const [m, r] of [[[0, 90], 90 - q.z[1]], [[0, -90], 90 + q.z[0]]]) if (r > .5) { x.beginPath(); sti(G.geoCircle().center(m).radius(r)()); x.fill(); } flade(o.X, '#bcdcee'); }
      else flade(q.u, HAVF);
    }
    land(); x.fillStyle = q || o.region ? '#f4edd8' : o.R[0].f; x.fill();
    x.save(); land(); x.clip();
    if (!q) for (const r of o.R) { if (o.region && r.id !== o.region) continue; if (r.u.length) flade([r.u], r.f); }
    else {
      if (q.h.length) { x.save(); x.beginPath(); for (const r of q.h) sti(dyrFlade(r)); x.clip(); x.fillStyle = 'rgba(190,150,110,.20)'; x.fillRect(0, 0, W, H); x.beginPath(); for (let i = -H; i < W; i += 7) { x.moveTo(i, H); x.lineTo(i + H, 0); } x.strokeStyle = 'rgba(150,95,50,.6)'; x.lineWidth = 1.1; x.stroke(); x.restore(); }
      if (q.a !== 'h') flade(q.u, q.a === 'b' && q.r === 'hav' ? HAVF : LANDF);
    }
    x.restore();
    if (!q || q.a !== 'b') for (const f of syn) if (f.properties.k === 'ATA') { x.beginPath(); sti(f); x.fillStyle = '#fbfbf8'; x.fill(); }
    if (v.k > 1.4) { x.strokeStyle = '#8bb8d3'; x.lineWidth = .9; x.beginPath(); for (const f of floder) if (f.properties.r <= z - 1 && ses(f)) sti(f); x.stroke(); }
    x.beginPath(); for (const f of soeer) if (f.properties.r <= z + .5 && ses(f)) sti(f); x.fillStyle = '#bcdcee'; x.fill();
    land(); x.strokeStyle = 'rgba(120,96,78,.5)'; x.lineWidth = Math.min(1.2, .5 + v.k / 40); x.stroke();
    if (q && o.set) { const br = new Set(), r = v.k > 6 ? 3 : v.k > 2.5 ? 2.2 : 1.5, g = r * 1.6; x.fillStyle = '#5b1a78'; for (const a of o.set) { const p = paaKort(a[0], a[1]); if (!p) continue; const c1 = Math.round(p[0] / g) + ',' + Math.round(p[1] / g); if (br.has(c1)) continue; br.add(c1); x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fill(); } }
    if (!q && !o.region) { x.beginPath(); sti({ type: 'LineString', coordinates: dyrPar(o.W) }); x.setLineDash([6, 4]); x.strokeStyle = '#8d2c22'; x.lineWidth = 1.9; x.stroke(); x.setLineDash([]); }
    if (q) for (const r of q.v) dyrPil(dyrPar(r), '#8d2c22', st);
    x.save(); const kasser = [], fri = (a, b, c1, d) => !kasser.some(k => a < k[2] && c1 > k[0] && b < k[3] && d > k[1]), r = 14 * st;
    const skriv = (t, px, py, font, f, ls) => { x.font = font; if ('letterSpacing' in x) x.letterSpacing = (ls || 0) + 'px'; const w = x.measureText(t).width, ok = px > 3 && px + w < W - 3 && py > 12 && py < H - 32 && fri(px - 1, py - 10, px + w + 1, py + 3); if (ok) { kasser.push([px - 1, py - 10, px + w + 1, py + 3]); x.lineWidth = 3; x.strokeStyle = 'rgba(255,253,245,.9)'; x.lineJoin = 'round'; x.strokeText(t, px, py); x.fillStyle = f; x.fillText(t, px, py); } if ('letterSpacing' in x) x.letterSpacing = '0px'; return ok; };
    if (!q) {
      const a = []; o.D.forEach((d, i) => { if (o.region && d.r !== o.region) return; const p = paaKort(d.p[0], d.p[1]); if (p && fri(p[0] - r * .86, p[1] - r * .86, p[0] + r * .86, p[1] + r * .86)) { kasser.push([p[0] - r, p[1] - r, p[0] + r, p[1] + r]); a.push([p, i, d]); } });
      for (const [p, i, d] of a) { x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = '#fffdf6'; x.fill(); x.lineWidth = 2; x.strokeStyle = o.moerk[d.r]; x.stroke(); x.fillStyle = '#2b2b2b'; dyrSymbol(d.i, p[0], p[1], r * 1.42); dyrPunkter.push([p, i, r]); }
      if (!stum && (v.k > 2 || o.region)) for (const [p, , d] of a) { const fo = `600 ${12 * Math.min(1.1, st)}px ${S}`; x.font = fo; const w = x.measureText(d.n).width; skriv(d.n, p[0] - w / 2, p[1] + r + 12, fo, '#2b2b2b') || skriv(d.n, p[0] + r + 4, p[1] + 4, fo, '#2b2b2b') || skriv(d.n, p[0] - r - 4 - w, p[1] + 4, fo, '#2b2b2b'); }
      if (!stum && !o.region) { const p = paaKort(131, 11.5), fo = `italic 700 ${12.5 * st}px ${F}`; if (p) skriv(o.linje, p[0], p[1], fo, '#8d2c22'); }
    }
    if (!stum && q) for (const l of landeListe) { if (!l.f || l.lr > 2 + Math.log2(v.k) * 2 && v.k < 14) continue; const rp = hoveddel(l.f).r * s; if (rp < 26) continue; const p = paaKort(l.x, l.y); if (!p) continue; const fo = `600 ${Math.max(10.5, Math.min(15, 8 + rp / 32))}px ${F}`, n = rp > 70 ? l.n.toUpperCase() : l.n; x.font = fo; const w = x.measureText(n).width; for (const dy of [4, -16, 24]) if (skriv(n, p[0] - w / 2, p[1] + dy, fo, '#6d5142', rp > 70 ? 1 : 0)) break; }
    x.restore();
  }
  const dyrVed = (px, py) => { let b = null, bd = 1e9; for (const [p, i, r] of dyrPunkter) { const d = Math.hypot(p[0] - px, p[1] - py); if (d < r + 3 && d < bd) { bd = d; b = i; } } return b; };
  // ---- erhvervskortet
  const erhvStier = new Map();
  function erhvTegn(syn) {
    const o = erhv, z = Math.log2(v.k) * 1.7 + 1.6, F = 'Georgia,"Times New Roman",serif', S = '"Segoe UI",system-ui,sans-serif', st = Math.max(.72, Math.min(1.15, W / 950)) * (v.k > 3 ? 1.1 : 1); tegnede = []; erhvPunkter = [];
    for (const f of syn) { const k = f.properties.k; x.beginPath(); sti(f); x.fillStyle = o.lande.has(k) ? '#efc27a' : k === 'ATA' ? '#fbfbf8' : '#f4edd8'; x.fill(); }
    if (v.k > 1.4) { x.strokeStyle = '#8bb8d3'; x.lineWidth = .9; x.beginPath(); for (const f of floder) if (f.properties.r <= z - 1 && ses(f)) sti(f); x.stroke(); }
    x.beginPath(); for (const f of soeer) if (f.properties.r <= z + .5 && ses(f)) sti(f); x.fillStyle = '#bcdcee'; x.fill();
    x.beginPath(); for (const f of syn) sti(f); x.strokeStyle = 'rgba(120,96,78,.62)'; x.lineWidth = Math.min(1.3, .6 + v.k / 40); x.stroke();
    x.save(); const kasser = [], fri = (a, b, c1, d, l = 0) => { for (const q of kasser) if (a < q[2] - l && c1 > q[0] + l && b < q[3] - l && d > q[1] + l) return false; return true; }, r = 11 * st;
    const a = []; o.S.forEach((q, i) => { const t = o.type.get(q[0]), nu = i === o.sted; if (o.valgt ? q[0] !== o.valgt : !o.grupper.has(t.g)) return; if (!nu && !o.valgt && q[4] > (v.k > 4.5 ? 3 : v.k > 1.9 ? 2 : 1)) return; const p = paaKort(q[1], q[2]); if (p) a.push([p, i, t, nu ? 0 : q[4]]); });
    a.sort((p, q) => p[3] - q[3]);                    // de vigtigste først; resten kun, hvor der er plads
    const tegnes = a.filter(([p, , , rang]) => { const b = [p[0] - r, p[1] - r, p[0] + r, p[1] + r]; if (rang && !fri(...b, 1.5 * st)) return false; kasser.push(b); return true; });
    for (const [p, i, t] of [...tegnes].reverse()) {
      const nu = i === o.sted, q = nu ? r * 1.3 : r, rund = 'lh'.includes(t.g); x.beginPath(); if (rund) x.arc(p[0], p[1], q, 0, 7); else if (t.g === 'i' && x.roundRect) x.roundRect(p[0] - q * .94, p[1] - q * .94, q * 1.88, q * 1.88, q * .45); else x.rect(p[0] - q * .92, p[1] - q * .92, q * 1.84, q * 1.84);
      x.fillStyle = o.farve[t.g]; x.fill(); x.strokeStyle = nu ? '#e08a00' : '#fff'; x.lineWidth = nu ? 3 : 1.4; x.stroke(); x.fillStyle = '#fff';
      if (t.i[0] === '#') { x.font = `700 ${q * 1.02}px ${S}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t.i.slice(1), p[0], p[1] + q * .06); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; }
      else { if (!erhvStier.has(t.id)) erhvStier.set(t.id, new Path2D(o.sti[t.i] || t.i)); const m = q * 1.3 / 24; x.save(); x.translate(p[0] - 12 * m, p[1] - 12 * m); x.scale(m, m); x.fill(erhvStier.get(t.id), 'evenodd'); x.restore(); }
      erhvPunkter.push([p, i, q]);
    }
    if (!stum) {
      const skriv = (t, px, py, font, f, ls) => { x.font = font; if ('letterSpacing' in x) x.letterSpacing = (ls || 0) + 'px'; const w = x.measureText(t).width, l = px, ok = l > 3 && l + w < W - 3 && py > 12 && py < H - 32 && fri(l - 1, py - 10, l + w + 1, py + 3); if (ok) { kasser.push([l - 1, py - 10, l + w + 1, py + 3]); x.lineWidth = 3; x.strokeStyle = 'rgba(255,253,245,.9)'; x.strokeText(t, l, py); x.fillStyle = f; x.fillText(t, l, py); } if ('letterSpacing' in x) x.letterSpacing = '0px'; return ok; };
      if (v.k > 3.2 || o.valgt) for (const [p, i, t, rang] of tegnes) { if (rang > 1 && v.k < 2.5 && !(i === o.sted)) continue; const n = o.S[i][3], fo = `600 ${12 * Math.min(1.1, st)}px ${S}`; x.font = fo; const w = x.measureText(n).width; skriv(n, p[0] + r + 4, p[1] + 4, fo, '#2b2b2b') || skriv(n, p[0] - r - 4 - w, p[1] + 4, fo, '#2b2b2b') || skriv(n, p[0] - w / 2, p[1] + r + 13, fo, '#2b2b2b') || skriv(n, p[0] - w / 2, p[1] - r - 5, fo, '#2b2b2b'); }
      for (const l of landeListe) { if (!l.f || l.lr > 2 + Math.log2(v.k) * 2 && v.k < 14) continue; const rp = hoveddel(l.f).r * s; if (rp < 26) continue; const p = paaKort(l.x, l.y); if (!p) continue; const fo = `600 ${Math.max(10.5, Math.min(15, 8 + rp / 32))}px ${F}`, n = rp > 70 ? l.n.toUpperCase() : l.n; x.font = fo; const w = x.measureText(n).width; for (const dy of [4, -16, 24, -34, 42]) if (skriv(n, p[0] - w / 2, p[1] + dy, fo, '#8a6a58', rp > 70 ? 1 : 0)) break; }
    }
    x.restore();
  }
  const erhvVed = (px, py) => { let b = null, bd = 1e9; for (const [p, i, r] of erhvPunkter) { const d = Math.hypot(p[0] - px, p[1] - py); if (d < r + 3 && d < bd) { bd = d; b = i; } } return b; };
  // ---- verdens største byområder som cirkler. Cirklens areal svarer til antallet af mennesker.
  const bobR = q => 15 * Math.max(.5, Math.min(1.15, W / 850)) * Math.min(2.2, Math.pow(v.k, .32)) * Math.sqrt(q / 1e4);
  function bobTegn(syn) {
    const o = bob, z = Math.log2(v.k) * 1.7 + 1.6, F = 'Georgia,"Times New Roman",serif', S = '"Segoe UI",system-ui,sans-serif', st = Math.max(.85, Math.min(1.1, W / 950)), mindst = v.k > 4 ? 0 : v.k > 2 ? 1500 : 3000; tegnede = []; bobPunkter = [];
    for (const f of syn) { x.beginPath(); sti(f); x.fillStyle = f.properties.k === 'ATA' ? '#fbfbf8' : '#f4edd8'; x.fill(); }
    if (v.k > 1.4) { x.strokeStyle = '#8bb8d3'; x.lineWidth = .9; x.beginPath(); for (const f of floder) if (f.properties.r <= z - 1 && ses(f)) sti(f); x.stroke(); }
    x.beginPath(); for (const f of soeer) if (f.properties.r <= z + .5 && ses(f)) sti(f); x.fillStyle = '#bcdcee'; x.fill();
    x.beginPath(); for (const f of syn) sti(f); x.strokeStyle = 'rgba(120,96,78,.62)'; x.lineWidth = Math.min(1.3, .6 + v.k / 40); x.stroke();
    const a = []; for (const b of o.b) { const q = b.v[o.i], nu = b.i === o.valgt; if (!q || !nu && (q < mindst || o.del && !o.del(b))) continue; const p = paaKort(b.x, b.y); if (p) a.push([p, b, bobR(q), nu]); }
    a.sort((p, q) => p[3] - q[3] || q[2] - p[2]); x.save();
    for (const [p, b, r, nu] of a) { x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.globalAlpha = nu ? .9 : .62; x.fillStyle = nu ? '#e08a00' : o.frem ? '#7a5aa6' : '#b5402c'; x.fill(); x.globalAlpha = 1; x.strokeStyle = nu ? '#7a4a00' : '#fff'; x.lineWidth = nu ? 2 : 1; if (o.frem && !nu) x.setLineDash([3, 2]); x.stroke(); x.setLineDash([]); bobPunkter.push([p, b.i, r]); }
    if (!stum) {
      const kasser = [], skriv = (t, l, py, font, f) => { x.font = font; const w = x.measureText(t).width, k = [l - 2, py - 11, l + w + 2, py + 4]; if (l < 3 || l + w > W - 3 || py < 13 || py > H - 32 || kasser.some(q => k[0] < q[2] && k[2] > q[0] && k[1] < q[3] && k[3] > q[1])) return false; kasser.push(k); x.lineWidth = 3; x.strokeStyle = 'rgba(255,253,245,.92)'; x.strokeText(t, l, py); x.fillStyle = f; x.fillText(t, l, py); return true; };
      const flest = v.k > 4 ? 60 : v.k > 2 ? 30 : W < 600 ? 10 : 20; [...a].sort((p, q) => q[3] - p[3] || q[2] - p[2]).slice(0, flest).forEach(([p, b, r, nu]) => { const fo = `${nu ? 700 : 600} ${(nu ? 14 : 12.5) * st}px ${S}`; x.font = fo; const w = x.measureText(b.n).width; skriv(b.n, p[0] + r + 3, p[1] + 4, fo, '#23292f') || skriv(b.n, p[0] - r - 3 - w, p[1] + 4, fo, '#23292f') || skriv(b.n, p[0] - w / 2, p[1] - r - 4, fo, '#23292f') || skriv(b.n, p[0] - w / 2, p[1] + r + 13, fo, '#23292f'); });
      if (v.k > 2) for (const l of landeListe) { if (!l.f || l.lr > 2 + Math.log2(v.k) * 2 && v.k < 14) continue; const rp = hoveddel(l.f).r * s; if (rp < 30) continue; const p = paaKort(l.x, l.y); if (!p) continue; const fo = `600 ${Math.max(10.5, Math.min(14, 8 + rp / 34))}px ${F}`; x.font = fo; const w = x.measureText(l.n).width; for (const dy of [4, -18, 26]) if (skriv(l.n, p[0] - w / 2, p[1] + dy, fo, '#8a6a58')) break; }
    }
    x.restore();
  }
  // Ligger flere cirkler oven i hinanden, menes den, man er tættest på midten af i forhold til dens størrelse
  const bobVed = (px, py) => { let b = null, bd = 1e9; for (const [p, i, r] of bobPunkter) { const d = Math.hypot(p[0] - px, p[1] - py), q = d / r; if (d < Math.max(r, 6) + 2 && q < bd) { bd = q; b = i; } } return b; };
  // ---- felttog og fronter i skoleatlassets stil
  function feltTegn(syn) {
    const F = 'Georgia,"Times New Roman",serif', S = '"Segoe UI",system-ui,sans-serif', { k, nr, farve } = felt, z = Math.log2(v.k) * 1.7 + 1.6, st = Math.max(.8, Math.min(1.25, W / 900)); tegnede = []; feltPunkter = [];
    x.strokeStyle = '#6fa6c8'; x.lineWidth = 1.1; x.beginPath(); for (const f of floder) if (f.properties.r <= z && ses(f)) sti(f); x.stroke();
    x.beginPath(); for (const f of soeer) if (f.properties.r <= z + .5 && ses(f)) sti(f); x.fillStyle = '#bcdcee'; x.fill();
    x.beginPath(); for (const f of syn) sti(f); x.strokeStyle = 'rgba(90,90,90,.5)'; x.lineWidth = .8; x.stroke();
    x.save(); x.lineJoin = x.lineCap = 'round';
    const pr = q => v.globus && G.geoDistance([v.lon, v.lat], q) > 1.52 ? null : proj([q[0], q[1]]), pkt = a => a.map(pr).filter(q => q && isFinite(q[0]));   // også punkter uden for skærmen, så linjerne ikke knækker, når man zoomer
    const blod = (p, n = 6) => { const u = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], c1 = p[i + 1], d = p[i + 2] || c1; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t; u.push([0, 1].map(m => .5 * (2 * b[m] + (c1[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c1[m] - d[m]) * t2 + (3 * b[m] - a[m] - 3 * c1[m] + d[m]) * t3))); } } if (p.length) u.push(p[p.length - 1]); return u; };
    const vej = p => { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); };
    const kasser = [], fri = (a, b, c1, d) => { if (kasser.some(q => a < q[2] && c1 > q[0] && b < q[3] && d > q[1])) return false; kasser.push([a, b, c1, d]); return true; };
    const skriv = (t, px, py, font, f, mid, tvang, ls) => { x.font = font; if ('letterSpacing' in x) x.letterSpacing = (ls || 0) + 'px'; const w = x.measureText(t).width, a = mid ? px - w / 2 : px, ok = (tvang || a > 3 && a + w < W - 3 && py > 14 && py < H - 32) && fri(a - 2, py - 12, a + w + 2, py + 4); if (ok) { x.lineWidth = 3.4; x.strokeStyle = 'rgba(255,253,245,.9)'; x.strokeText(t, a, py); x.fillStyle = f; x.fillText(t, a, py); } if ('letterSpacing' in x) x.letterSpacing = '0px'; return ok; };
    // bånd med bredde efter hærens størrelse
    for (const b of k.baand || []) {
      const p = b.p.map(q => [pr(q), q[2]]); if (p.some(q => !q[0])) continue; const m = Math.max(.35, Math.min(2.2, s / 2600)), u = blod(p.map(q => q[0]), 8), br = u.map((_, i) => { const j = Math.min(p.length - 2, Math.floor(i / 8)), t = i / 8 - j; return Math.max(1.6, (p[j][1] + (p[j + 1][1] - p[j][1]) * t) / 422 * 46 * m); });
      const ve = [], ho = []; u.forEach((q, i) => { const a = u[Math.max(0, i - 1)], c1 = u[Math.min(u.length - 1, i + 1)], l = Math.hypot(c1[0] - a[0], c1[1] - a[1]) || 1, nx = -(c1[1] - a[1]) / l * br[i] / 2, ny = (c1[0] - a[0]) / l * br[i] / 2; ve.push([q[0] + nx, q[1] + ny]); ho.push([q[0] - nx, q[1] - ny]); });
      vej([...ve, ...ho.reverse()]); x.closePath(); x.globalAlpha = .82; x.fillStyle = b.f; x.fill(); x.globalAlpha = 1; x.strokeStyle = 'rgba(255,253,245,.9)'; x.lineWidth = .8; x.stroke();
    }
    const L = k.f.map((f, i) => ({ f, i })).filter(q => q.f.l), valgt1 = nr === null ? null : k.f[nr].som !== undefined ? k.f[nr].som : k.f[nr].l ? nr : -1, orden = [...L].sort((a, b) => (a.i === valgt1) - (b.i === valgt1));
    for (const { f, i } of orden) {
      const p = blod(pkt(f.l)), nu = valgt1 === null || valgt1 === i; if (p.length < 2) continue; if (valgt1 === i && !f.g) {   // lys skygge på den besatte side
        const b = 15 * st, d = k.side; x.save(); x.globalAlpha = .3; x.strokeStyle = farve(i); x.lineWidth = b; x.lineCap = 'butt'; vej(p.map((q, j) => { const a = p[Math.max(0, j - 2)], c1 = p[Math.min(p.length - 1, j + 2)], l = Math.hypot(c1[0] - a[0], c1[1] - a[1]) || 1; return [q[0] - (c1[1] - a[1]) / l * d * b / 2, q[1] + (c1[0] - a[0]) / l * d * b / 2]; })); x.stroke(); x.restore();
      }
      x.globalAlpha = nu ? 1 : .38; for (const [w, c1] of [[nu ? 5.4 : 3.4, 'rgba(255,253,245,.9)'], [nu ? 2.9 : 1.7, farve(i)]]) { x.strokeStyle = c1; x.lineWidth = w * st; vej(p); x.stroke(); }
      if (f.l2 && (nu || valgt1 === null)) { const q = blod(pkt(f.l2)); vej(q); x.strokeStyle = 'rgba(255,253,245,.9)'; x.lineWidth = 5 * st; x.stroke(); x.setLineDash([7, 6]); x.strokeStyle = farve(i); x.lineWidth = 2.4 * st; x.stroke(); x.setLineDash([]); }
      x.globalAlpha = 1; feltPunkter.push([p, i]);
    }
    // brede pile som i skoleatlasset
    if (nr !== null) for (const a of k.f[nr].a || []) {
      const p = blod(pkt(a), 8), n = p.length; if (n < 4) continue; const e = p[n - 1], c1 = p[n - 5] || p[0], w = Math.atan2(e[1] - c1[1], e[0] - c1[0]), sp = 17 * st, krop = p.filter(q => Math.hypot(q[0] - e[0], q[1] - e[1]) > sp * .8), ve = [], ho = []; if (krop.length < 2) continue;
      krop.forEach((q, i) => { const a1 = krop[Math.max(0, i - 1)], b1 = krop[Math.min(krop.length - 1, i + 1)], l = Math.hypot(b1[0] - a1[0], b1[1] - a1[1]) || 1, b = (2 + 4 * i / krop.length) * st, nx = -(b1[1] - a1[1]) / l * b, ny = (b1[0] - a1[0]) / l * b; ve.push([q[0] + nx, q[1] + ny]); ho.push([q[0] - nx, q[1] - ny]); });
      const m = krop[krop.length - 1], v1 = [m[0] + Math.cos(w + 1.57) * 11 * st, m[1] + Math.sin(w + 1.57) * 11 * st], v2 = [m[0] - Math.cos(w + 1.57) * 11 * st, m[1] - Math.sin(w + 1.57) * 11 * st]; vej([...ve, v1, e, v2, ...ho.reverse()]); x.closePath(); x.globalAlpha = .85; x.fillStyle = farve(nr); x.fill(); x.globalAlpha = 1; x.strokeStyle = 'rgba(255,253,245,.95)'; x.lineWidth = 1.4; x.stroke();
    }
    // nummererede steder, så datoer på linjerne, så byer og til sidst landskabets navne
    const nummer = []; k.f.forEach((f, i) => { if (f.s) for (const g of Array.isArray(f.s[0]) ? f.s : [f.s]) { const p = paaKort(g[0], g[1]); if (p) { const ens = nummer.find(q => Math.hypot(q[0][0] - p[0], q[0][1] - p[1]) < 15); nummer.push([ens ? [p[0], p[1] + 21] : p, i]); } } });
    nummer.sort((a, b) => (a[1] === nr) - (b[1] === nr)); for (const [p, i] of nummer) { const nu = i === nr, r = (nu ? 11 : 8.5) * st; kasser.push([p[0] - r - 1, p[1] - r - 1, p[0] + r + 1, p[1] + r + 1]); x.globalAlpha = nr === null || nu ? 1 : .6; x.beginPath(); x.arc(p[0], p[1], r, 0, 7); x.fillStyle = nu ? '#fff' : farve(i); x.fill(); x.lineWidth = nu ? 3 : 1.6; x.strokeStyle = nu ? farve(i) : '#fff'; x.stroke(); x.fillStyle = nu ? farve(i) : '#fff'; x.font = `700 ${(nu ? 12.5 : 10.5) * st}px ${S}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (!stum) x.fillText(i + 1, p[0], p[1] + .5); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.globalAlpha = 1; feltPunkter.push([[p, p], i, 13]); }
    if (!stum) {
      const navnVed = (t, p, font, f) => skriv(t, p[0] + 17 * st, p[1] + 4, font, f) || skriv(t, p[0] - 17 * st - (x.font = font, x.measureText(t).width), p[1] + 4, font, f) || skriv(t, p[0], p[1] - 18 * st, font, f, true) || skriv(t, p[0], p[1] + 27 * st, font, f, true);
      if (nr !== null) for (const [p, i] of nummer) if (i === nr && (k.f[i].l === undefined || k.f[i].s)) navnVed(k.f[i].som !== undefined ? '' : k.f[i].sn || k.f[i].n, p, `700 ${14 * st}px ${S}`, '#23292f');
      if (!k.f.some(f => f.l) || nr === null) for (const [p, i] of nummer) if (!k.f[i].l && k.f[i].som === undefined) navnVed(k.f[i].sn || k.f[i].n, p, `600 ${12.5 * st}px ${S}`, '#3a2f26');
      for (const { f, i } of [...orden].reverse()) if (valgt1 === null || valgt1 === i) { const p = blod(pkt(f.l)); for (const t of [.42, .3, .55, .68, .2, .8, .1, .92]) { const q = p[Math.floor((p.length - 1) * ((t + i * .13) % 1))]; if (q && skriv(f.d, q[0] + 9, q[1] - 5, `italic 700 ${13 * st}px ${F}`, farve(i))) break; } }
      for (const q of k.s) { const p = paaKort(q[0], q[1]); if (!p) continue; if (nummer.some(n => Math.hypot(n[0][0] - p[0], n[0][1] - p[1]) < 9)) continue; const o = [p[0] - 6, p[1]]; if (!(skriv(q[2], p[0] + 7, p[1] + 4, `600 ${12.5 * st}px ${S}`, '#23292f') || skriv(q[2], o[0] - x.measureText(q[2]).width - 2, p[1] + 4, `600 ${12.5 * st}px ${S}`, '#23292f') || skriv(q[2], p[0], p[1] - 9, `600 ${12.5 * st}px ${S}`, '#23292f', true))) continue; x.beginPath(); x.arc(p[0], p[1], 3, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = '#23292f'; x.lineWidth = 1.4; x.stroke(); }
      for (const q of k.v) { const p = paaKort(q[0], q[1]); if (p) skriv(q[2], p[0], p[1], q[3] === 'l' ? `600 ${14 * st}px ${F}` : `italic ${12.5 * st}px ${F}`, q[3] === 'l' ? '#7a5a4a' : q[3] === 'b' ? '#6b4a20' : '#23608a', true, false, q[3] === 'l' ? 2 : 1); }
    }
    x.restore();
  }
  const feltVed = (px, py) => { let b = null, bd = 13; for (const [p, i, r] of feltPunkter) if (r) { const d = Math.hypot(p[0][0] - px, p[0][1] - py); if (d < bd) { bd = d; b = i; } } if (b !== null) return b; bd = 9; for (const [p, i, r] of feltPunkter) { if (r) continue; for (let j = 1; j < p.length; j++) { const a = p[j - 1], c1 = p[j], dx = c1[0] - a[0], dy = c1[1] - a[1], t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / (dx * dx + dy * dy || 1))), d = Math.hypot(a[0] + dx * t - px, a[1] + dy * t - py); if (d < bd) { bd = d; b = i; } } } return b; };
  // ---- quizzens kort: ingen navne, ens farver og en ring om de helt små lande
  function quizTegn(syn) {
    tegnede = []; quizRinge = []; const q = quiz;
    for (const f of syn) { const k = f.properties.k; x.beginPath(); sti(f); x.fillStyle = q.farver[k] || (k === 'ATA' ? '#fbfbf8' : q.dele.has(k) ? '#f0e4b4' : '#dedcd4'); x.fill(); }
    x.beginPath(); for (const f of soeer) if (f.properties.r <= Math.log2(v.k) * 1.7 + .5 && ses(f)) sti(f); x.fillStyle = '#bcdcee'; x.fill();
    x.beginPath(); for (const f of syn) sti(f); x.strokeStyle = 'rgba(112,72,66,.8)'; x.lineWidth = Math.min(1.5, .7 + v.k / 30); x.stroke();
    for (const l of landeListe) if (q.ringe.has(l.k) || q.farver[l.k]) {
      if ((l.f ? hoveddel(l.f).r : 0) * s >= (W < 600 ? 3 : 5)) continue; const p = paaKort(l.x, l.y); if (!p) continue; quizRinge.push([p, l.k]);
      x.beginPath(); x.arc(p[0], p[1], q.farver[l.k] ? 10 : W < 600 ? 5 : 7, 0, 7); x.fillStyle = q.farver[l.k] || 'rgba(240,228,180,.45)'; x.globalAlpha = q.farver[l.k] ? .75 : 1; x.fill(); x.globalAlpha = 1; x.strokeStyle = '#70483f'; x.lineWidth = 1.2; x.stroke();
    }
    if (q.streg) { x.beginPath(); sti({ type: 'LineString', coordinates: q.streg }); x.setLineDash([6, 5]); x.strokeStyle = '#23292f'; x.lineWidth = 1.8; x.stroke(); x.setLineDash([]); }
    const navn = (t, a, b) => { x.font = '700 14px "Segoe UI",system-ui,sans-serif'; const w = x.measureText(t).width; a = Math.max(6, Math.min(W - w - 6, a - w / 2)); x.lineWidth = 4; x.strokeStyle = '#fff'; x.strokeText(t, a, b); x.fillStyle = '#23292f'; x.fillText(t, a, b); };
    for (const [lo, la, f] of q.punkter) { const p = paaKort(lo, la); if (!p) continue; x.beginPath(); x.arc(p[0], p[1], 7, 0, 7); x.fillStyle = f; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.stroke(); }
    for (const [lo, la, , t] of q.punkter) { const p = t && paaKort(lo, la); if (p) navn(t, p[0], p[1] - 14); }
    for (const k of q.navne) { const l = lande[k], p = paaKort(l.x, l.y); if (p) navn(l.n, p[0], p[1] + ((l.f ? hoveddel(l.f).r : 0) * s < 24 ? -16 : 5)); }
  }
  function quizKlikket(px, py) {
    if (!quiz.klik) return; const l = landVed(px, py); if (!l) return;
    const r = quizRinge.map(([p, k]) => [Math.hypot(p[0] - px, p[1] - py), k]).filter(q => q[0] <= 12).sort((a, b) => a[0] - b[0]).map(q => q[1]); quiz.klik(l.g, [...new Set(l.k ? [l.k, ...r] : r)]);
  }
  function landVed(px, py) {
    const g = proj && proj.invert([px, py]); if (!g || !isFinite(g[0])) return null;
    const q = proj(g); if (!q || Math.hypot(q[0] - px, q[1] - py) > 2) return null;
    if (v.globus && Math.hypot(px - W / 2, py - H / 2) > s) return null;
    for (const f of (v.k > 5 && fin.length ? fin : v.k > 3 ? hoej : lav)) if (lande[f.properties.k] && G.geoDistance(g, f.m) <= f.r + .01 && G.geoContains(f, g)) return { k: f.properties.k, g };
    return { k: null, g };
  }
  const stedVed = (px, py) => { for (const [b, i] of tegnede) if (px >= b[0] - 2 && px <= b[2] + 2 && py >= b[1] - 2 && py <= b[3] + 2) return i; return null; };

  const parkVed = (px, py) => { let b = null, bd = 1e9; for (const [a, c1, i, r] of parkPunkter) { const d = Math.hypot(a - px, c1 - py), e = i < park.antal ? d * .4 : d; if (d < r + 2 && e < bd) { bd = e; b = i; } } return b; };
  const arvVed = (px, py) => { for (const [a, b, i] of arvPunkter) if (Math.hypot(a - px, b - py) < 9) return i; return null; };
  c.addEventListener('contextmenu', e => { e.preventDefault(); flyttet = 99; if (quiz || felt || erhv || dyr || bob) return; if (maal) { maal.pop(); h.maalt(maal); bestil(); } else herVed(pos(e)); });
  // Rammer klikket et bynavn, menes byen og ikke det sted, hvor navnet tilfældigvis står.
  const herVed = p => { const i = stedVed(...p), q = i !== null && steder[i][0] === 'b' ? steder[i] : null, l = landVed(...p); if (q) h.klikHer([q[2], q[3]]); else if (l) h.klikHer(l.g); };
  const fingre = new Map(); let flyttet = 0, knib = 0, hv = 0;
  const pos = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  c.addEventListener('pointerdown', e => { cancelAnimationFrame(flyv); c.setPointerCapture(e.pointerId); fingre.set(e.pointerId, pos(e)); if (fingre.size === 1) flyttet = 0; knib = 0; });
  c.addEventListener('pointermove', e => {
    const p = pos(e), g = fingre.get(e.pointerId);
    if (!g) { if (e.pointerType !== 'touch') { cancelAnimationFrame(hv); hv = requestAnimationFrame(() => { if (quiz) { c.style.cursor = quiz.klik ? 'crosshair' : 'grab'; return h.hover(landVed(...p), null, null); } if (bob) { const i = bobVed(...p); c.style.cursor = i !== null ? 'pointer' : 'grab'; return h.hover(landVed(...p), null, p, null, null, null, null, null, null, null, null, i); } if (dyr) { const i = dyrVed(...p); c.style.cursor = i !== null ? 'pointer' : 'grab'; return h.hover(landVed(...p), null, p, null, null, null, null, null, null, null, i); } if (erhv) { const i = erhvVed(...p); c.style.cursor = i !== null ? 'pointer' : 'grab'; return h.hover(landVed(...p), null, p, null, null, null, null, null, i); } if (felt) { c.style.cursor = feltVed(...p) !== null ? 'pointer' : 'grab'; return h.hover(landVed(...p), null, null); } const i = stedVed(...p), l = landVed(...p), ar = arvVed(...p), pk = parkVed(...p), ur = uroVed(...p); c.style.cursor = maal || herTil || engang ? 'crosshair' : ur || i !== null || ar !== null || pk !== null || (l && l.k) || (stroem && stroemVed(...p) !== null) || (rejser && rejseVed(...p)) ? 'pointer' : 'grab'; if (maal) { mus = l ? l.g : null; bestil(); } const mi = minVed(...p); if (mi && !maal && !engang) c.style.cursor = 'pointer'; h.hover(l, i, p, ar, ur, mi, stroem ? stroemVed(...p) : null, rejser ? rejseVed(...p) : null, null, pk); }); } return; }
    fingre.set(e.pointerId, p);
    if (fingre.size === 1) { flyttet += Math.abs(p[0] - g[0]) + Math.abs(p[1] - g[1]); if (flyttet > 5) { c.style.cursor = 'grabbing'; pan(p[0] - g[0], p[1] - g[1]); roert(); h.hover(null); } }
    else if (fingre.size === 2) { flyttet = 99; const [a, b] = [...fingre.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (knib) zoom(d / knib, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); knib = d; }
  });
  const slip = e => { const nede = fingre.delete(e.pointerId); knib = 0; if (nede && e.type === 'pointerup' && flyttet <= 5 && !fingre.size) { const p = pos(e); if (quiz) return quizKlikket(...p); if (bob) { const i = bobVed(...p); return i === null ? undefined : h.klikBoble(i); } if (dyr) { const i = dyrVed(...p); return i === null ? undefined : h.klikDyr(i); } if (erhv) { const i = erhvVed(...p); return i === null ? undefined : h.klikErhverv(i); } if (felt) { const i = feltVed(...p); return i === null ? undefined : h.klikFelt(i); } if (engang) { const l = landVed(...p); if (l) { const f = engang; engang = null; c.style.cursor = 'grab'; f(l.g); } return; } if (maal) return maalSaet(...p); const mi = minVed(...p); if (mi) { if (mi.length > 1 && v.k < MAXK * .5) { const m = mi.reduce((a, q) => [a[0] + q.x / mi.length, a[1] + q.y / mi.length], [0, 0]); return til(m[0], m[1], v.k * 3); } return h.klikMin(mi); } if (herTil) { herVed(p); return; } const ur = uroVed(...p); if (ur) return h.klikUro(ur[3], ur[4]); const ar = arvVed(...p); if (ar !== null) return h.klikArv(ar); const pk = parkVed(...p); if (pk !== null) return h.klikPark(pk); const i = stedVed(...p); const st = stroem ? stroemVed(...p) : null, rv = rejser ? rejseVed(...p) : null; if (rv) h.klikRejse(rv); else if (i !== null) h.klikSted(i); else if (st !== null) h.klikStroem(st); else { const l = landVed(...p); h.klikLand(l && l.k, l && l.g); } } };
  c.addEventListener('pointerup', slip); c.addEventListener('pointercancel', slip); c.addEventListener('pointerleave', () => { h.hover(null); if (mus) { mus = null; bestil(); } });
  c.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(flyv); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), ...pos(e)); }, { passive: false });
  c.addEventListener('dblclick', e => zoom(2, ...pos(e)));
  c.addEventListener('keydown', e => {
    const t = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[e.key];
    if (t) { pan(...t); roert(); } else if (e.key === '+' || e.key === '=') zoom(1.5); else if (e.key === '-') zoom(1 / 1.5); else return; e.preventDefault();
  });
  new ResizeObserver(stoerrelse).observe(c.parentElement);

  return {
    v, lag, h, bestil, laag: () => ({ W, H }), zoom, til, tilLand, lerred: c,
    async hent() {
      const j = u => fetch(u + '?v=' + window.VERSION).then(r => { if (!r.ok) throw Error(AtlasSprog.saetning`${u} mangler`); return r.json(); });
      const [a, b, l, st] = await Promise.all([j('kort/lande_lav.json'), j('kort/lande_hoej.json'), j('kort/lande.json'), j('kort/steder.json')]);
      const fe = (t, n) => G.feature(t, t.objects[n]).features.filter(f => f.geometry);
      lav = fe(a, 'lande').map(opmaal); hoej = fe(b, 'lande').map(opmaal); lande = l; steder = st; for (const q of Object.values(lande)) { q.da = q.n; q.n = AtlasSprog.land(q); }
      for (const f of hoej) if (lande[f.properties.k]) lande[f.properties.k].f = f;
      steder.forEach((q, i) => q.i = i); natur = steder.filter(q => q[0] !== 'b'); sorterByer();
      landeListe = Object.values(lande).sort((p, q) => p.lr - q.lr || q.areal - p.areal);
      stoerrelse();
      const im = u => { const i = new Image(); i.onload = () => { if (relief.ok) relief.billede(i); bestil(); }; i.src = u; };
      im('kort/relief_lille.jpg'); setTimeout(() => im('kort/relief.jpg'), 300);
      const ly = new Image(); ly.onload = () => { if (relief.ok) relief.billede(ly, 1); bestil(); }; ly.src = 'kort/lys.jpg';
      j('kort/lande_fin.json').then(t => { fin = fe(t, 'lande').map(opmaal); bestil(); if (vedFin) vedFin(); }).catch(() => {});
      Promise.all([j('kort/floder.json'), j('kort/soeer.json')]).then(([f, o]) => { floder = fe(f, 'x').map(opmaal); soeer = fe(o, 'x').map(opmaal); bestil(); }).catch(() => {});
      return { lande, steder };
    },
    async byniveau(n) {                    // 0, 15000, 5000 eller 1000 – listerne lægges altid til i samme rækkefølge, så numrene passer med serveren
      for (const g of [5000, 1000]) if (n && n <= g && !hentet[g]) {
        const r = await fetch(`kort/byer_${g}.json?v=${window.VERSION}`); if (!r.ok) throw Error(AtlasSprog.tekst('Bylisten mangler')); const a = await r.json();
        if (!hentet[g]) { hentet[g] = 1; for (const q of a) { q.i = steder.length; q.n = g; steder.push(q); } }
      }
      niveau = n; sorterByer(); bestil();
    },
    zone(o) { zone = o; if (o && relief.ok) relief.zone(o); bestil(); }, skygge(im) { if (relief.ok) { relief.skygge(im); bestil(); } }, zoneNr, pixel, rejser(o) { rejser = o; bestil(); }, rute, stroem(o) { stroem = o; bestil(); },
    her(t) { herTil = t; }, engang(f) { engang = f; }, mine(o) { mine = o; bestil(); }, finKlar(f) { if (fin.length) f(); else vedFin = f; }, landHer(g) { for (const f of fin.length ? fin : hoej) if (lande[f.properties.k] && G.geoDistance(g, f.m) <= f.r + .01 && G.geoContains(f, g)) return f.properties.k; return null; },
    async omraader() { const t = await fetch('kort/omraader.json?v=' + window.VERSION).then(r => { if (!r.ok) throw Error(AtlasSprog.tekst('Områderne mangler')); return r.json(); }); return G.feature(t, t.objects.x).features.filter(f => f.geometry).map(opmaal); },
    vejr(o) { vejr = o; if (o && relief.ok) relief.vejr(o.im); bestil(); vind(); }, vejrVed: (a, g) => gitter(a, g[0], g[1]), vindLaerred: vc,
    hist(o) { hist = o; bestil(); },
    async histHent(u) { const r = await fetch(`kort/historie/${u}.json?v=${window.VERSION}`); if (!r.ok) throw Error(AtlasSprog.tekst('Kortet mangler')); const t = await r.json();
      // Små øer er ens i alle år og ligger i én fil; hvert år fortæller kun, hvem de hørte til.
      hist0 ??= fetch(`kort/historie/oeer.json?v=${window.VERSION}`).then(q => { if (!q.ok) throw Error(AtlasSprog.tekst('Øerne mangler')); return q.json(); }).catch(e => { hist0 = null; throw e; }); const oe = await hist0;
      return [...G.feature(t, t.objects.h).features.filter(f => f.geometry && f.geometry.coordinates.length), ...(t.oe || []).map(([i, n, q]) => ({ type: 'Feature', properties: { n, s: q, p: 3 }, geometry: { type: 'MultiPolygon', coordinates: oe[i] } }))].map(opmaal); },
    indeni: (f, g) => G.geoDistance(g, f.m) <= f.r + .01 && G.geoContains(f, g), kasse: f => { const d = f.length ? f.map(hoveddel).sort((a, b) => b.r - a.r)[0] : null; return d && [d.m[0], d.m[1], Math.min(W, H * 1.2) * .36 / (Math.max(d.r, .01) * grund())]; },
    tz(t) { tz = t; bestil(); },
    async tzHent() { const [t, d] = await Promise.all(['tidszoner', 'datolinje'].map(n => fetch(`kort/${n}.json?v=${window.VERSION}`).then(r => { if (!r.ok) throw Error(AtlasSprog.tekst('Tidszonerne mangler')); return r.json(); }))); datolinje = d; return G.feature(t, t.objects.z).features.filter(f => f.geometry).map(opmaal); },
    tzVed(f, g) { for (const z of f) if (G.geoDistance(g, z.m) <= z.r + .01 && G.geoContains(z, g)) return z.properties.tzid; return null; },
    async uro(u) { uro = u; bestil(); if (u && u.p && !plader) { plader = await fetch('kort/plader.json?v=' + window.VERSION).then(r => r.json()); bestil(); } },
    solen, tid(d) { tid = d; bestil(); },
    // Udsnittet måles i jordens radius på skærmen og ikke i zoom, så et link viser det samme på en telefon og på en stor skærm
    udsnit: () => ({ lon: v.lon, lat: v.lat, w: W / s, h: H / s }), tilUdsnit(lon, lat, w, h) { til(lon, lat, Math.min(W / w, H / h) / grund(), true); },
    geo(px, py) { const g = proj.invert([px, py]); if (!g || !isFinite(g[0]) || v.globus && Math.hypot(px - W / 2, py - H / 2) > s) return null; const q = proj(g); return q && Math.hypot(q[0] - px, q[1] - py) < 2 ? g : null; },
    billede(o, f) {                        // tegner kortet i en anden størrelse, kalder f(lærred, mål) og lægger det gamle tilbage
      const foer = [W, H, D, bev, { ...v }], st = [c.width, c.height]; cancelAnimationFrame(flyv);
      try { [W, H, D] = [o.W, o.H, o.D]; bev = 0; stor = true; stum = !o.navne; v.lon = o.lon; v.lat = o.lat; v.k = 1; v.k = Math.max(1, Math.min(MAXK, Math.min(W / o.w, H / o.h) / grund())); c.width = Math.round(W * D); c.height = Math.round(H * D); tegn(); return f(c, { W, H, s }); }
      finally { [W, H, D, bev] = foer; Object.assign(v, foer[4]); stor = stum = false; [c.width, c.height] = st; tegn(); }
    },
    tilKasse([a, b, c1, d]) {               // hele kassen [vest, syd, øst, nord] i billedet
      const lon = (a + c1) / 2, p = v.globus ? G.geoOrthographic().rotate([-lon, -(b + d) / 2]).scale(1).translate([0, 0]) : G.geoEqualEarth().rotate([-lon, 0]).scale(1).translate([0, 0]), u = []; for (let i = 0; i <= 8; i++) for (const la of [b, d]) u.push(p([a + (c1 - a) * i / 8, la])); for (const lo of [a, c1]) u.push(p([lo, (b + d) / 2]));
      const xs = u.map(q => q[0]), ys = u.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), m = p.invert([(x0 + x1) / 2, (y0 + y1) / 2]); this.tilUdsnit(m[0], m[1], (x1 - x0) * W / Math.max(200, W - 24), (y1 - y0) * H / Math.max(160, H - 44));
    },
    dyr(o) { dyr = o; if (!o) dyrPunkter = []; bestil(); }, dyrHer,
    bobler(o) { bob = o; if (!o) bobPunkter = []; bestil(); },
    erhverv(o) { erhv = o; if (!o) erhvPunkter = []; bestil(); },
    felt(o) { felt = o; if (!o) feltPunkter = []; bestil(); },
    quiz(o) { quiz = o; if (!o) quizRinge = []; bestil(); }, quizMidt() { if (quiz) quizKlikket(W / 2, H / 2); }, synlig(g) { const p = paaKort(g[0], g[1]); return !!p && p[0] > 10 && p[1] > 10 && p[0] < W - 10 && p[1] < H - 10; },
    quizSes(k) { const l = lande[k]; return this.synlig([l.x, l.y]) && (l.f ? hoveddel(l.f).r : 0) * s > 5; },
    quizTil(k) { const l = lande[k], r = l.f ? hoveddel(l.f).r : 0; til(l.x, l.y, Math.max(1, Math.min(5, Math.min(W, H * 1.2) * .15 / (Math.max(r, .01) * grund())))); },
    vaelg(k) { valgt = k; bestil(); }, maerk(p) { maerke = p; bestil(); }, tema(f) { tema = f; bestil(); }, tegnNu: tegn,
    skala: () => s, fokus(a) { fokus = a ? new Set(a) : null; bestil(); }, arv(a) { arv = a; bestil(); }, park(o) { park = o; bestil(); },
    maal(t) { maal = t ? [] : null; mus = null; bestil(); }, maalFjern() { if (maal) { maal.pop(); h.maalt(maal); bestil(); } }, km,
    fremhaev(n, t) { streg = n ? (t === 's' ? soeer : floder).filter(f => f.properties.n === n) : null; if (streg && !streg.length) streg = null; bestil(); }
  };
})();
