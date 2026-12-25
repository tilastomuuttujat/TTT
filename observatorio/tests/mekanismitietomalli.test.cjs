'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  loadModel, byId, dependencyDepth, reachableFrom, sharedDependencies,
  indicatorsByTheme, circularDependencies, integrityCheck
} = require('../mekanismitietomalli');

// Schema validation: temporarily corrupt file, test, restore
const DATA_PATH = path.join(__dirname, '..', 'data', 'mekanismitietomalli.json');
const original = fs.readFileSync(DATA_PATH, 'utf8');
const bad = JSON.parse(original);
bad.schema = 99;
fs.writeFileSync(DATA_PATH, JSON.stringify(bad, null, 2) + '\n');
try {
  assert.throws(() => loadModel(), /schema/);
} finally {
  fs.writeFileSync(DATA_PATH, original);
}

const model = loadModel();
assert.ok(model.fingerprint.startsWith('sha256:'));
assert.ok(model.mechanisms.length >= 5);

const map = byId(model);
assert.ok(map.has('mek-001'));
assert.ok(!map.has('does-not-exist'));

assert.equal(dependencyDepth(model, 'mek-004'), 2);
assert.equal(dependencyDepth(model, 'mek-006'), 3);

const reach = reachableFrom(model, 'mek-006');
assert.ok(reach.has('mek-001'));
assert.ok(reach.has('mek-005'));

const shared = sharedDependencies(model, 'mek-003', 'mek-004');
assert.ok(shared.includes('mek-001'));
assert.ok(shared.includes('mek-002'));

const byTheme = indicatorsByTheme(model);
assert.ok(byTheme.has('asuminen'));
assert.ok(byTheme.has('uudistus'));

const cycles = circularDependencies(model);
assert.ok(Array.isArray(cycles));

const result = integrityCheck(model);
assert.equal(result.valid, true);
assert.deepEqual(result.errors, []);
assert.ok(result.fingerprint.startsWith('sha256:'));

model.mechanisms[0].dependencies = ['does-not-exist'];
const broken = integrityCheck(model);
assert.equal(broken.valid, false);
assert.ok(broken.errors.some(e => e.missingDependency === 'does-not-exist'));

console.log('PASS: Vaihe 81 — mekanismitietomalli integrity, depth, reachability, themes, cycles');
