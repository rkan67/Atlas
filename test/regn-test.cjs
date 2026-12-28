'use strict';
// Kortprojektion, afstande, positioner, søgning og grunddata. Kør: node test/regn-test.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const c=vm.createContext({});vm.runInContext(read('assets/geo.js')+'\n'+read('assets/regn.js')+'\nglobalThis.R=Regn;globalThis.G=Geo;',c);
const {R,G}=c,naer=(a,b,t,m)=>assert.ok(Math.abs(a-b)<=t,`${m||''} ${a} skulle være ${b} ± ${t}`);
// projektion: frem og tilbage giver samme punkt, og arealer er i rigtigt forhold
const p=G.geoEqualEarth().scale(100).translate([0,0]).precision(0);
for(const g of [[0,0],[12.57,55.68],[-179,-60],[100,-85],[-74,40.7]]){const q=p.invert(p(g));naer(q[0],g[0],1e-3,'længde');naer(q[1],g[1],1e-3,'bredde');}
const felt=b=>{const w=p([10,b])[0]-p([-10,b])[0],h=p([0,b-.05])[1]-p([0,b+.05])[1];return w*h/Math.cos(b*Math.PI/180);};
for(const b of [20,45,60,80])naer(felt(b)/felt(0),1,.002,'arealtro ved '+b);
// globussen: intet land må fylde mere, end det skal, uanset hvordan kloden drejes
{
  const t=JSON.parse(read('kort/land_lav.json')),F=G.feature(t,t.objects.lande),l=[];
  for(const f of F.features||[F])for(const q of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates){const g={type:'Polygon',coordinates:q.map(r=>R.polRing(r.slice()))};if(G.geoArea(g)>6.2832)g.coordinates.forEach(r=>r.reverse());l.push([g,G.geoArea(g)]);}
  for(let lo=-180;lo<180;lo+=24)for(let la=-80;la<=80;la+=20){const sti=G.geoPath(G.geoOrthographic().rotate([-lo,-la]).scale(200).translate([0,0]).clipAngle(90).precision(.6));for(const [g,a] of l)assert.ok(sti.area(g)<=a*40000*1.02+30,`land og hav er byttet om ved ${lo}, ${la}`);}
}
// afstande og kurs
const KBH=[12.57,55.68],NY=[-74.01,40.71];
naer(R.km(KBH,NY),6190,25,'København–New York');naer(R.km([0,0],[180,0]),20015,2,'halvvejs rundt');naer(R.km([179.5,0],[-179.5,0]),111.2,.2,'over datolinjen');assert.equal(R.km(KBH,KBH),0);
naer(R.kurs([0,0],[10,0]),90,.01);naer(R.kurs([0,0],[0,10]),0,.01);naer(R.kurs([0,10],[0,0]),180,.01);naer(R.kurs(KBH,NY),295,3,'kurs mod New York');
// positioner
for(const [t,x,y] of [['55.68, 12.57',12.57,55.68],['55.68,12.57',12.57,55.68],['55,68 12,57',12.57,55.68],['55,68; 12,57',12.57,55.68],['-33.87 151.21',151.21,-33.87],['55, 12',12,55],
 ['55°41′ N, 12°34′ Ø',12.5667,55.6833],["55°40'34\" N 12°34'6\" E",12.5683,55.6761],['N55 41 E12 34',12.5667,55.6833],['33.87 S 151.21 E',151.21,-33.87],['12.57 Ø 55.68 N',12.57,55.68],['23°N 82°V',-82,23]]){const g=R.koord(t);assert.ok(g,t);naer(g[0],x,.001,t);naer(g[1],y,.001,t);}
for(const t of ['55,68','2010','København','K2','95, 12','55.68, 200.5','55°75′ N 12° E','12 N 13 N','',' ','Route 66'])assert.equal(R.koord(t),null,t);
// søgning
assert.equal(R.afstand('kobenhagen','kobenhavn',3),2);assert.equal(R.afstand('belrin','berlin',2),1);assert.equal(R.afstand('abc','abcdefgh',2),3);assert.equal(R.afstand('ens','ens',1),0);
assert.equal(R.fold(R.rens('Åbenrå')),R.fold(R.rens('Aabenraa')));assert.equal(R.fold(R.rens('København')),'kobenhavn');assert.equal(R.fold(R.rens('St. Petersborg')),R.fold(R.rens('Sankt Petersborg')));assert.equal(R.rens('São Tomé'),'sao tome');
// grunddata svarer til serverens
const lande=JSON.parse(read('kort/lande.json')),d=R.grunddata(lande),php=read('app/kerne.php');
for(const [k,v] of Object.entries(R.DEF)){const m=new RegExp(`'${k.replace(/\./g,'\\.')}'\\s*=> \\['([^']*)', '([^']*)', (\\d), '([^']*)', '([^']*)'\\]`).exec(php);assert.ok(m,k+' mangler i kerne.php');assert.equal([m[1],m[2],+m[3],m[4],m[5]].join('|'),v.join('|'));}
naer(d.tal['EN.POP.DNST'].DNK[0],d.tal['SP.POP.TOTL'].DNK[0]/lande.DNK.areal,.001);assert.ok(Object.keys(d.tal['SP.POP.TOTL']).length>200);
console.log('Regnetest bestået: projektion, afstande, positioner, søgning og grunddata.');
