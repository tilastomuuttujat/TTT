'use strict';
const assert=require('node:assert/strict'),r=require('../data/tutkimusrekisteri.json'),m=require('../nakyma-luokittelu-malli');
const [a,b]=r.records;
assert.equal(r.records.length,new Set(r.records.map(x=>x.id)).size);
for(const row of r.records){assert.match(row.fingerprint,/^sha256:[a-f0-9]{64}$/);assert.equal(row.fingerprint,m.rebuildFingerprint(row));assert.ok(r.classes[row.evidenceClass]);assert.match(row.provenance.sourceCommit,/^[a-f0-9]{40}$/);assert.ok(row.limit);}
assert.equal(m.classify(a,a,r).status,'sama-tietue');
assert.equal(m.classify(a,b,r).status,'tarkistamaton');
assert.equal(m.classify({...a,title:'muutos'},a,r).status,'tarkistamaton');
assert.equal(m.classify({id:'missing'},a,r).status,'tarkistamaton');
const reviewed={...r,comparisonReviews:[{a:a.id,b:b.id,fingerprintA:a.fingerprint,fingerprintB:b.fingerprint,reviewedBy:'test',reason:'test only',status:'tarkistettu-yhteensopiva'}]};
assert.equal(m.classify(a,b,reviewed).status,'tarkistettu-yhteensopiva');
assert.equal(m.aggregateConfidence([a,b]),'tarkistettava');
assert.equal(m.unitMatch(a,b),null);
console.log('PASS: registry hashes, versions and conservative comparability');
