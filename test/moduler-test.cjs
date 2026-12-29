'use strict';
// Programmets filer: står de alle i index.php, findes hvert navn kun ét sted, og kan de hentes i den rækkefølge?
// Kør: node test/moduler-test.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const php=read('index.php'),dele=[...php.match(/foreach \(\[([^\]]+)\] as \$del\)/)[1].matchAll(/'([\w-]+)'/g)].map(m=>m[1]);
assert.deepEqual([...dele].sort(),fs.readdirSync(path.join(root,'assets/app')).map(f=>f.replace(/\.js$/,'')).sort(),'index.php og mappen assets/app passer ikke sammen');
const faste=[...php.matchAll(/src="assets\/([\w-]+)\.js/g)].map(m=>`assets/${m[1]}.js`);assert.equal(faste.at(-1),'assets/app.js','app.js skal stå sidst');
const alle=[...faste.slice(0,-1),...dele.map(d=>`assets/app/${d}.js`),'assets/app.js'];
// samlet i én fil giver et dobbelt navn en syntaksfejl; for funktioner tjekkes det for sig
new vm.Script(alle.map(read).join('\n;\n'),{filename:'samlet.js'});
const f=new Map();for(const n of alle)for(const m of read(n).matchAll(/^(?:async )?function\s*\*?\s*([\w$]+)/gm)){assert.ok(!f.has(m[1]),`${m[1]} findes både i ${f.get(m[1])} og ${n}`);f.set(m[1],n);}
// en browser, der siger ja til alt, er nok til at afsløre navne, der bruges, før filen med dem er hentet
const alt=()=>{const p=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k===Symbol.iterator?function*(){}:k==='then'?undefined:k==='length'?0:p,set:()=>true,apply:()=>p,construct:()=>p,has:()=>true});return p;};
const d=alt(),c=vm.createContext({console,Intl,URL,URLSearchParams,isSecureContext:false,document:d,navigator:d,location:{href:'http://localhost/',hash:'',search:'',hostname:'',origin:'',pathname:''},localStorage:{},indexedDB:d,matchMedia:()=>d,setInterval(){},setTimeout(){},clearTimeout(){},clearInterval(){},requestAnimationFrame(){},cancelAnimationFrame(){},addEventListener(){},getComputedStyle:()=>d,ResizeObserver:d,MutationObserver:d,Image:d,ImageData:d,Option:d,Path2D:d,history:d,devicePixelRatio:1,innerWidth:1200,innerHeight:800,fetch:()=>new Promise(()=>{}),atob});
vm.runInContext('globalThis.window=globalThis;window.ATLAS_SPROG={id:"da",locale:"da-DK",tekster:{}};',c);
for(const n of alle)try{vm.runInContext(read(n),c,{filename:n});}catch(e){throw Error(`${n} kan ikke hentes: ${e.message}`);}
console.log(`Modultest bestået: ${alle.length} filer hentes i rækkefølge, og alle navne findes kun ét sted.`);
