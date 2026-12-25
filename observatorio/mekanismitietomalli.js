'use strict';
/**
 * Vaihe 81 — Rakenteellisten mekanismien yhteinen tietomalli.
 *
 * Lataa mekanismitietomalli.json, varmistaa tiedostotarkisteen,
 * ja tarjoaa työkalut luokitteluun, riippuvuusanalyysiin ja
 * mittarin yhdistämiseen.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_PATH = path.join(__dirname, 'data', 'mekanismitietomalli.json');

function sha256(obj) {
  return crypto.createHash('sha256')
    .update(JSON.stringify(obj, null, 0), 'utf8')
    .digest('hex');
}

function loadModel() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  const model = JSON.parse(raw);
  if (model.schema !== 1) throw new Error('Tuntematon mekanismitietomallin schema');
  if (!Array.isArray(model.mechanisms) || !model.mechanisms.length)
    throw new Error('Mekanismitietomalli on tyhjä');
  for (const m of model.mechanisms) {
    if (!m.id || !m.type || !m.title) throw new Error('Puuttuva mekanismikenttä: ' + m.id);
    if (!m.dependencies || !Array.isArray(m.dependencies))
      m.dependencies = [];
  }
  model.fingerprint = 'sha256:' + sha256(model.mechanisms);
  return model;
}

function byId(model) {
  const map = new Map();
  for (const m of model.mechanisms) map.set(m.id, m);
  return map;
}

function dependencyDepth(model, id) {
  const m = byId(model).get(id);
  if (!m || !m.dependencies.length) return 0;
  return 1 + Math.max(...m.dependencies.map(d => dependencyDepth(model, d)));
}

function reachableFrom(model, startId) {
  const visited = new Set();
  const queue = [startId];
  while (queue.length) {
    const id = queue.shift();
    if (visited.has(id)) continue;
    visited.add(id);
    const m = byId(model).get(id);
    if (m) queue.push(...m.dependencies.filter(d => !visited.has(d)));
  }
  return visited;
}

function sharedDependencies(model, idA, idB) {
  const reachA = reachableFrom(model, idA);
  const reachB = reachableFrom(model, idB);
  const shared = new Set();
  for (const id of reachA) { if (reachB.has(id) && id !== idA && id !== idB) shared.add(id); }
  return [...shared];
}

function indicatorsByTheme(model) {
  const themes = new Map();
  for (const m of model.mechanisms) {
    const t = m.theme || 'muu';
    if (!themes.has(t)) themes.set(t, []);
    themes.get(t).push({ id: m.id, title: m.title, type: m.type, confidence: m.confidence });
  }
  return themes;
}

function circularDependencies(model) {
  const ids = new Set(model.mechanisms.map(m => m.id));
  const cycles = [];
  for (const start of model.mechanisms) {
    const visited = new Set();
    const path = [];
    const dfs = (id) => {
      if (visited.has(id)) return;
      visited.add(id);
      path.push(id);
      const m = byId(model).get(id);
      if (m) {
        for (const dep of m.dependencies) {
          if (!ids.has(dep)) continue;
          if (dep === start.id && path.length > 0) { cycles.push(start.id); break; }
          if (!visited.has(dep)) dfs(dep);
        }
      }
      path.pop();
    };
    dfs(start.id);
  }
  return [...new Set(cycles)];
}

function integrityCheck(model) {
  const errors = [];
  const ids = new Set(model.mechanisms.map(m => m.id));
  for (const m of model.mechanisms) {
    for (const dep of m.dependencies) {
      if (!ids.has(dep)) errors.push({ mechanism: m.id, missingDependency: dep });
    }
  }
  const cycles = circularDependencies(model);
  if (cycles.length) errors.push({ type: 'circular', ids: cycles });
  return { valid: !errors.length, errors, fingerprint: model.fingerprint };
}

module.exports = {
  loadModel, byId, dependencyDepth, reachableFrom, sharedDependencies,
  indicatorsByTheme, circularDependencies, integrityCheck, DATA_PATH, sha256
};