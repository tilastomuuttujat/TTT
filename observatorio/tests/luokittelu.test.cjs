const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { classify, sameRecord, provenanceMatch, aggregateConfidence, CLASSIFICATION_STATUSES } = require('../nakyma-luokittelu-malli');

const registry = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'tutkimusrekisteri.json'), 'utf8'));
const rows = registry.records;
const a = rows[0], b = rows[1];

assert.equal(sameRecord(a, b), false);
assert.equal(sameRecord(a, { ...a, id: a.id, sourceId: a.sourceId }), true);

assert.equal(provenanceMatch(a, b), false);
assert.equal(provenanceMatch(a, { ...a }), true);

const rSame = classify(a, a, registry);
assert.equal(rSame.status, CLASSIFICATION_STATUSES.SAME_RECORD);

const rMissing = classify({ id: 'missing' }, b, registry);
assert.equal(rMissing.status, CLASSIFICATION_STATUSES.UNREVIEWED);

const rDiff = classify(a, b, registry);
assert.ok(Array.isArray(rDiff.flags));

const mitatut = rows.filter(r => r.evidenceLevel === 'mitattu');
assert.equal(aggregateConfidence(mitatut), 'korkea');

for (const r of rows) {
  assert.ok(r.id, 'missing id');
  assert.ok(r.type, 'missing type');
  assert.ok(r.evidenceLevel, 'missing evidenceLevel');
  assert.ok(r.status, 'missing status');
}

assert.equal(registry.statistics.totalRecords, rows.length);
assert.equal(registry.statistics.byType.havainto, rows.filter(r => r.type === 'havainto').length);

for (const r of rows) {
  assert.ok(Array.isArray(r.revisionHistory), r.id + ' revisionHistory not array');
  assert.ok(r.revisionHistory.length >= 1, r.id + ' revisionHistory empty');
}

console.log('PASS: Vaihe 80 — luokittelu, sameRecord, provenanceMatch, aggregateConfidence, registry integrity');
