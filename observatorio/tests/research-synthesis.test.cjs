'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.join(__dirname,'..'),r=require('../data/uudistumispolut.json'),registry=require('../data/tutkimusrekisteri.json');
cp.execFileSync(process.execPath,[path.join(root,'tools/build-research-synthesis.cjs'),'--check'],{stdio:'inherit'});
assert.equal(r.paths.length,12);assert.equal(new Set(r.paths.map(x=>x.code)).size,12);
for(const x of r.paths){const m=x.metrics;assert.ok(m.population2025>0);assert.ok(Math.abs(m.selfSuff2024-m.jobs2024/m.employed2024*100)<1e-8);assert.ok(m.age65Plus2025>=m.age85Plus2025);assert.equal(x.baselineYear,null);assert.equal(x.status,'ehdotettu');}
assert.equal(r.paths.find(x=>x.region==='Helsinki').metrics.population2025,694392);
assert.equal(registry.phaseIndex.length,76);assert.equal(registry.records.filter(r=>r.evidenceClass==='M').length,8);
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
for(const f of ['index.html','ansaintakyky.html','tutkimuspoyta.html'])assert.ok(read(f).includes('tutkimussynteesi.html'));
const html=read('tutkimussynteesi.html');for(const id of ['alueet','rekisteri','mekanismit','region','search','class','phase','theme'])assert.ok(html.includes('id="'+id+'"'));
cp.execFileSync(process.execPath,['--check',path.join(root,'tutkimussynteesi.js')]);
console.log('PASS: regional source replay, pilot separation, phase index and UI wiring');
