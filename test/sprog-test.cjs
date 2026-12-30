'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'), read=n=>fs.readFileSync(path.join(root,n),'utf8');
const en=JSON.parse(read('sprog/en.json'));
function load(id,tekster={}) {
 const c=vm.createContext({ATLAS_SPROG:{id,locale:id==='da'?'da-DK':'en-GB',tekster}});
 vm.runInContext(read('assets/sprog.js')+'\nglobalThis.testSprog=AtlasSprog;',c);
 return c;
}
const da=load('da').testSprog,eng=load('en',en).testSprog;
assert.equal(da.tekst('Hjælp'),'Hjælp');
assert.equal(eng.tekst('Hjælp'),'Help');
assert.equal(eng.tekst('Ingen oversættelse'),'Ingen oversættelse');
assert.equal(eng.html('<button data-land="DNK" title="Hjælp">Hjælp</button>'),'<button data-land="DNK" title="Help">Help</button>');
assert.equal(eng.skabelon`<option value="${'Europa'}">${eng.tekst('Europa')}</option>`,'<option value="Europa">Europe</option>');
assert.equal(eng.skabelon`<p>${'Hjælp'}</p>`,'<p>Hjælp</p>'); // dynamiske brugertekster må ikke ændres
assert.equal(da.skabelon`<b>${'Danmark'}</b>  &amp; tekst`,'<b>Danmark</b>  &amp; tekst');
assert.equal(eng.land({n:'Danmark',en:'Denmark',i2:'dk'}),'Denmark');
assert.equal(eng.sted(['b','København']),'Copenhagen');
assert.equal(eng.sted(['b','Wellington']),'Wellington');
assert.equal(eng.sted(['i','Wellington']),'Wellington Island');
assert.equal(eng.sted(['b','Tema']),'Tema');
assert.equal(eng.fejl('Kilden svarede med fejl 503'),'The source responded with error 503');
assert.equal(da.fejl('Kilden svarede med fejl 503'),'Kilden svarede med fejl 503');
const a=load('en',{'Tal {0}':'Value {1}','Hjælp':'<script>test</script>'}).testSprog;
assert.equal(a.saetning`Tal ${12}`,'Tal 12');
assert.equal(a.html('<b>Hjælp</b>'),'<b>&lt;script&gt;test&lt;/script&gt;</b>');
for(const id of ['da','en']){
 const c=load(id,id==='en'?en:{});
 for(const n of ['hjaelp','historie','rejser','krige','erhverv','parker','dyr','ordbog','alliancer','klassisk'])vm.runInContext(read('assets/'+n+'.js'),c);
 assert(vm.runInContext('HJAELP.length>20 && REJSER.length>5 && KRIGE.length>4 && PARKER.P.length>100 && DYR.D.length>60 && DYR.D.every(d=>DYR.I[d.i]&&DYR.G[d.g]&&DYR.R.some(r=>r.id===d.r)&&(d.z||d.u.length&&d.u.every(u=>u.length%2===0&&u.length>5))) && PARKER.P.every(q=>PARKER.G[q[0]]&&q[5].length&&Math.abs(q[6])<=180&&Math.abs(q[7])<=90) && ERHVERV.S.every(q=>ERHVERV.T.some(t=>t.id===q[0])) && KRIGE.every(k=>k.f.length>4&&k.f.every(f=>f.l||f.s)) && Object.keys(HISTORIE).length>20 && ORDBOG.O.length>150 && new Set(ORDBOG.O.map(o=>o.id)).size===ORDBOG.O.length && ORDBOG.O.every(o=>/^[a-z]+$/.test(o.id)&&ORDBOG.G[o.g]&&o.t.length>30&&o.s.every(k=>k!==o.id&&ORDBOG.O.some(q=>q.id===k))&&o.e.every(e=>Math.abs(e[1])<=180&&Math.abs(e[2])<=85&&e[3]>=1))',c));
}
{ // hjælpen oversættes ét helt emne ad gangen
 const c=load('da');vm.runInContext(read('assets/hjaelp.js'),c);
 for(const [t,b] of JSON.parse(vm.runInContext('JSON.stringify(HJAELP)',c)))for(const q of [t,b.trim()])assert(q in en,'hjælpen mangler på engelsk: '+t);
}
for(const [k,v] of Object.entries(en))if(v){
 const slots=s=>[...s.matchAll(/\{\d+\}/g)].map(x=>x[0]).sort().join();
 assert.equal(slots(k),slots(v),k);
}
console.log('Sprogtest bestået: dansk fallback, engelsk, HTML, pladsholdere, ID’er og redaktionelle data.');
