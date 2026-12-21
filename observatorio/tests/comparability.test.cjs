const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),data=path.join(root,'data'),read=p=>JSON.parse(fs.readFileSync(path.join(data,p),'utf8'));
const model=require('../vertailukelpoisuus.js'),r=read('vertailukelpoisuus.json'),ix=read('indikaattorirekisteri.json'),rows=ix.recordFiles.flatMap(f=>read(f.file)),by=new Map(rows.map(x=>[x.id,x]));
for(const p of r.pairs){const a=by.get(p.a),b=by.get(p.b);assert.equal(model.classify(a,b,r).status,p.status);assert.equal(model.classify(b,a,r).status,p.status);assert.equal(model.classify({...a,contentHash:'changed'},b,r).status,'unreviewed');}
const a=by.get('ttt-turso:eurostat.nordics.lfsa_ergan.y25_29'),b=by.get('ttt-turso:eurostat.nordics.lfsa_ergan.y30_34.dk');
assert.equal(model.classify(a,b,r).status,'unreviewed');
assert.equal(model.classify(a,a,r).mode,'same-record');
assert.ok(model.matches('25–29 Suomi',a,r.variants[a.id],ix.sources.find(s=>s.id===a.source)));
const c=r.pairs.find(p=>p.status==='convertible').conversion;assert.equal(model.rebase(c.baseValue,c),100);assert.throws(()=>model.rebase(NaN,c),/Virheellinen/);
assert.ok(model.diagnostics(a,b,r.variants).some(x=>x[3]==='Eri työmääritys'));
const html=fs.readFileSync(path.join(root,'vertailukelpoisuus.html'),'utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);assert.ok(!/supabase\.co|TURSO_AUTH_TOKEN/.test(html));
console.log('PASS: all reviewed pairs, reverse order, stale source denial, unreviewed pairs, search, conversion, diagnostics and browser syntax');

class El{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.dataset={};this.value='';this.textContent='';}
 append(x){this.children.push(x);}
 replaceChildren(...x){this.children=x;this.textContent='';this.value='';}
 addEventListener(name,fn){this.handlers[name]=fn;}
 get options(){return this.children;}
 focus(){}
}
async function ui(stale=false){
 const ids=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(x=>[x[1],new El('div')]));
 const location={search:'?'+new URLSearchParams({a:a.id,b:a.id+'.dk'})};
 const context=vm.createContext({document:{getElementById:id=>ids[id],createElement:t=>new El(t)},console,TextEncoder,TextDecoder,URL,URLSearchParams,crypto:require('node:crypto').webcrypto,location,history:{replaceState(){}},fetch:async u=>{
  const p=fs.readFileSync(path.join(root,u));const raw=stale&&u.endsWith('vertailusaannot.json')?Buffer.concat([p,Buffer.from(' ')]):p;
  return {ok:true,arrayBuffer:async()=>raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength)};
 }});
 vm.runInContext(fs.readFileSync(path.join(root,'vertailukelpoisuus.js'),'utf8'),context);
 await vm.runInContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],context);
 if(stale){assert.match(ids.error.textContent,/vanhentunut/);return;}
 assert.equal(ids.error.textContent,'');assert.equal(ids.detail.children[0].children[0].textContent,'Ehdollinen');
 ids.status.value='convertible';ids.status.handlers.change();ids.preset.value=ids.preset.options[1].value;ids.preset.handlers.change();assert.equal(ids.detail.children[0].children[0].textContent,'Muunnettavissa');
 ids['search-b'].value='gini';ids['search-b'].handlers.input();assert.ok(ids['count-b'].textContent.includes('osumaa'));
}
(async()=>{await ui();await ui(true);console.log('PASS: DOM boot, pair deep links, selection and stale report rejection');})().catch(e=>{console.error(e);process.exitCode=1;});
