'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),registry=fs.readFileSync(path.join(root,'moduulit.js'),'utf8');
const app=html.match(/<script>\s*\n([\s\S]*?)<\/script>/)[1];
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
class El{constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.handlers={};this.value='';this.checked=false;this.style={setProperty:(k,v)=>this.style[k]=v};this.dataset={};this.classList={add:()=>{},toggle:(k,v)=>this.attrs[k]=v}}setAttribute(k,v){this.attrs[k]=v}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}addEventListener(k,v){this.handlers[k]=v}focus(){this.focused=true}}
const elements=Object.fromEntries(ids.map(id=>[id,new El(id)]));
elements['scope-select'].value='selected';
const document={getElementById:id=>elements[id],createElement:t=>new El(t),createElementNS:(ns,t)=>new El(t),createTextNode:t=>t};
const window={handlers:{},addEventListener(k,v){this.handlers[k]=v}};
let hash='';const location={get hash(){return hash},set hash(v){hash=v;window.handlers.hashchange?.()}};
const ctx=vm.createContext({document,window,location});vm.runInContext(registry+'\n'+app,ctx);
const catalog=vm.runInContext('ATLAS_MODULES',ctx),directions=vm.runInContext('ATLAS_DIRECTIONS',ctx);
assert.equal(directions.length,8);assert.equal(new Set(catalog.map(x=>x.id)).size,catalog.length);
assert.equal(new Set(catalog.map(x=>x.href)).size,catalog.length);
assert.ok(catalog.every(x=>directions.some(d=>d.id===x.direction)&&x.path&&x.repo&&x.title&&Array.isArray(x.tags)));
assert.ok(catalog.filter(x=>x.repo==='vivid-data-visions').every(x=>x.href.includes('/#/')));
for(const x of catalog.filter(x=>x.href.includes('#ws='))){const payload=JSON.parse(decodeURIComponent(x.href.split('#ws=')[1]));assert.equal(payload.panes[0]+'.js',x.path.split('/').pop())}
const buttons=elements.wheel.children;assert.equal(buttons.length,8);
const selected=()=>vm.runInContext('matchingModules()',ctx);
for(const button of buttons){button.handlers.click();assert.equal(button.attrs['aria-pressed'],'true');assert.equal(buttons.filter(b=>b.attrs['aria-pressed']==='true').length,1);assert.ok(selected().length>0)}
location.hash='#peili';assert.equal(elements['detail-content'].children[1].textContent,'Pohjoismainen peili');
buttons[1].handlers.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(location.hash,'#tilastot');
elements['scope-select'].value='all';elements['scope-select'].handlers.change();assert.equal(selected().length,catalog.filter(x=>!x.legacy).length);
assert.equal(vm.runInContext('visibleLimit',ctx),8);elements['more-tools'].handlers.click();assert.equal(vm.runInContext('visibleLimit',ctx),16);
elements['module-search'].value='syntyvyys';elements['module-search'].handlers.input();assert.ok(selected().length>0);assert.ok(selected().length<catalog.length);
elements['repo-select'].value='nordic-data-benchmark';elements['repo-select'].handlers.change();assert.ok(selected().length>0&&selected().every(x=>x.repo==='nordic-data-benchmark'));
elements['module-search'].value='__ei_tuloksia__';elements['module-search'].handlers.input();assert.equal(selected().length,0);assert.equal(elements['more-tools'].hidden,true);
elements['clear-search'].handlers.click();assert.equal(elements['module-search'].value,'');assert.equal(elements['scope-select'].value,'selected');
elements['scope-select'].value='all';elements['legacy-toggle'].checked=true;elements['legacy-toggle'].handlers.change();assert.equal(selected().length,catalog.length);
elements['direction-select'].handlers.change({target:{value:'alueet'}});assert.equal(location.hash,'#alueet');assert.ok(selected().every(x=>x.direction==='alueet'));
console.log('PASS: '+catalog.length+' unique modules, 8 directions, hash links, search, repo and scope filter, pagination, legacy filter, keyboard');
