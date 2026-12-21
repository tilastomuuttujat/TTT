const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),H=require('../hypoteesivertailu-malli.js');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const sandbox={URL,URLSearchParams,console};vm.createContext(sandbox);
for(const file of ['moduulit.js','sanasto.js','konteksti.js','tutkimuspolut.js','tutkimuspoyta.js'])vm.runInContext(read(file),sandbox,{filename:file});
const D=vm.runInContext('ATLAS_DESK',sandbox),C=vm.runInContext('ATLAS_CONTEXT',sandbox),date='2026-12-21T12:00:00.000Z',context=C.normalize({theme:'tyo',from:1990,to:2025});
const record=(id,type,extra={})=>D.validate({id,type,title:id,body:'testihavainto',source:'Lähde',limits:'Rajaus',url:'https://example.com/data',status:'tarkistettava',context,effective:context,created:date,updated:date,...extra});
const a=record('h1','hypoteesi'),b=record('h2','mekanismi'),e=record('e1','naytto',{status:'lahde-tarkistettu'}),f=record('e2','vastanaytto',{source:'',url:''});
let draft=H.add(H.add({...H.blank(),question:'Miksi muutos?'},a,'a'),b,'b');
assert.throws(()=>H.add(draft,a,'dup'),/jo vertailussa/);assert.throws(()=>H.add(draft,e,'bad'),/hypoteesi/);
draft.hypotheses[0].evidence=[{record:e.id,direction:'support',reason:'Perusteltu ehdotus'},{record:f.id,direction:'challenge',reason:'Ristiriita'}];
draft.hypotheses[1].evidence=[{record:e.id,direction:'challenge',reason:'Toinen tulkinta'},{record:'missing',direction:'context',reason:'Puuttuva aineisto'}];
const restored=H.parse(H.pack(draft));assert.deepEqual(restored,H.validate(draft));
let view=H.inspect(restored,[a,b,e,f]);assert.equal(view.rows[0].counts.support,1);assert.equal(view.rows[0].counts.challenge,1);assert.equal(view.rows[0].counts.checked,1);assert.equal(view.rows[0].counts.unchecked,1);assert.equal(view.rows[1].counts.missing,1);assert.equal(view.rows[1].counts.context,0);assert(view.rows[0].evidence[0].shared);assert(view.rows[1].evidence[0].shared);
const report=H.report(restored,[a,b,e,f]);assert.deepEqual(report.refs,['h1','e1','e2','h2','missing']);assert(report.text.includes('PUUTTUVA KIRJAUS'));assert(report.text.includes('ei riippumatonta lisänäyttöä'));
const snapshot=D.validate({id:'comparison1',type:'paatelma',status:'tarkistettava',title:'Vertailu',body:report.text,source:'käyttäjä',limits:'Ei varmennus',context,effective:context,refs:report.refs,relations:[],created:date,updated:date});
let old=[a,b,e,f],merged=D.merge(old,[snapshot]).records;assert.equal(merged.length,5);assert.equal(JSON.stringify(merged.slice(0,4)),JSON.stringify(old));assert.equal(merged[4].relations.length,0);assert.equal(D.parse(D.pack(merged)).length,5);
assert.throws(()=>H.report(H.blank(),old),/vähintään kaksi/);
const invalid=structuredClone(draft);invalid.hypotheses[0].evidence.push(invalid.hypotheses[0].evidence[0]);assert.throws(()=>H.validate(invalid),/vain kerran/);
const invalid2=structuredClone(draft);invalid2.hypotheses[0].evidence=[{record:'h1',direction:'support',reason:'itsensä'}];assert.throws(()=>H.validate(invalid2),/itseensä/);
const invalid3=structuredClone(draft);invalid3.from=2025;invalid3.to=1990;assert.throws(()=>H.validate(invalid3),/aikaväli/);
const invalid4=structuredClone(draft);invalid4.hypotheses[0].evidence[0].reason='';assert.throws(()=>H.validate(invalid4),/perustelu/);
const html=read('hypoteesivertailu.html'),js=read('hypoteesivertailu.js');
for(const id of [...js.matchAll(/\$\('([^']+)'\)/g)].map(m=>m[1]))assert(html.includes('id="'+id+'"'),id);
assert(html.includes('paattelyverkosto.html'));assert(js.includes("status:'tarkistettava'"));
console.log('PASS: competing explanations, explicit support/challenge, shared evidence, missing sources, validation, JSON roundtrip, desk-compatible non-destructive snapshot');
const revised=structuredClone(restored);revised.hypotheses[0].evidence[0].revision='2025-01-01T00:00:00.000Z';assert(H.inspect(revised,[a,b,e,f]).rows[0].evidence[0].stale);assert.equal(H.inspect(revised,[a,b,e,f]).rows[0].counts.checked,0);
class El{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.dataset={};this.value='';this.textContent='';this.disabled=false;}
 get options(){return this.children.filter(n=>n.tagName==='option')}
 append(n){this.children.push(n)}
 replaceChildren(...n){this.children=n;this.textContent='';this.value=''}
 addEventListener(k,v){this.handlers[k]=v}
}
const ids={};for(const x of html.matchAll(/\bid="([^"]+)"/g))ids[x[1]]=new El('div');
const storage=new Map([[D.KEY,D.pack(old)]]),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const handlers={};
Object.assign(sandbox,{document:{getElementById:k=>ids[k],createElement:t=>new El(t),body:new El('body')},crypto:require('node:crypto').webcrypto,location:{search:'?ehdokas=h1&kohde=e1'},localStorage,confirm:()=>true,window:{addEventListener:(k,fn)=>handlers[k]=fn}});
vm.runInContext(read('hypoteesivertailu-malli.js'),sandbox);vm.runInContext(js,sandbox);
assert.equal(ids.error.textContent,'');assert(!ids.incoming.hidden);
const getButton=(node,label)=>{if(node.tagName==='button'&&node.textContent===label)return node;for(const child of node.children){const found=getButton(child,label);if(found)return found}};
getButton(ids.incoming,'Valitse kohteeksi').handlers.click();getButton(ids.incoming,'Lisää vertailuun').handlers.click();
assert.equal(ids.hypotheses.children.length,1);ids.candidate.value='h2';ids['add-record'].handlers.click();
assert.equal(ids.hypotheses.children.length,2);
const editor=ids.hypotheses.children[0].children.find(n=>n.className==='entry'&&n.children.some(c=>c.textContent==='Liitä tutkimuspöydän kirjaus'));
const fields=editor.children.filter(n=>n.tagName==='label').map(n=>n.children[0]);
fields[0].value='e1';fields[0].handlers.change();fields[1].value='support';fields[2].value='Mahdollinen yhteys, ei varmennus';getButton(editor,'Liitä / päivitä arvio').handlers.click();
assert.equal(ids.error.textContent,'');assert(ids.hypotheses.children[0].children.some(n=>n.dataset.direction==='support'));

ids.question.value='Miksi muutos?';ids.question.handlers.input();ids['save-draft'].handlers.click();assert.equal(H.parse(storage.get(H.KEY)).hypotheses.length,2);assert.equal(H.parse(storage.get(H.KEY)).hypotheses[0].evidence[0].record,'e1');
ids['save-desk'].handlers.click();assert.equal(ids.error.textContent,'');assert.equal(D.parse(storage.get(D.KEY)).length,5);assert.equal(H.parse(D.parse(storage.get(D.KEY)).at(-1).comparison).hypotheses.length,2);
const before=storage.get(H.KEY);storage.set(H.KEY,H.pack(H.blank()));ids['save-draft'].handlers.click();assert.match(ids.error.textContent,/toisessa välilehdessä/);assert.notEqual(storage.get(H.KEY),before);
console.log('PASS: DOM boot, phase-16 deep link, candidate selection, save draft, save desk, stale-tab protection');
