'use strict';
/**
 * Vaihe 80 — Tutkimusnäytön luokittelu ja lähdejäljitettävyys.
 *
 * Perusparadigma: kahden rekisteröidyn havainnon välinen yhteensopivuus
 * määräytyy lähteen identiteetin, mittarin harmonisoinnin ja kontekstin
 * perusteella — ei aineiston samankaltaisuudesta.
 */
const CLASSIFICATION_STATUSES = Object.freeze({
  SAME_RECORD: 'sama-tietue',
  REVIEWED_EQUIVALENT: 'tarkistettu-yhteensopiva',
  CONVERTIBLE: 'muunnettavissa',
  UNREVIEWED: 'tarkistamaton',
  INCOMPATIBLE: 'yhteensopimaton'
});

const EVIDENCE_LEVELS = Object.freeze({
  MITATTU: 'mitattu',
  LAHETEODISTETTY: 'lähteetodistettu',
  LOOGINEN: 'looginen',
  HYPOTEESI: 'hypoteesi',
  TARKISTETTAVA: 'tarkistettava'
});

const CONFIDENCE_LEVELS = Object.freeze({
  KORKEA: 'korkea',
  KOHTALAINEN: 'kohtalainen',
  HEIKKO: 'heikko',
  TARKISTETTAVA: 'tarkistettava'
});

function sameRecord(a, b) {
  if (!a || !b) return false;
  return a.sourceId === b.sourceId && a.id === b.id;
}

function provenanceMatch(a, b) {
  if (!a?.provenance || !b?.provenance) return false;
  return a.provenance.sourceRepo === b.provenance.sourceRepo &&
         a.provenance.sourceCommit === b.provenance.sourceCommit &&
         a.provenance.sourcePath === b.provenance.sourcePath;
}

function unitMatch(a, b) {
  return a.unit && b.unit && a.unit === b.unit;
}

function timeRangeOverlap(a, b) {
  const sa = a.coverage?.start, ea = a.coverage?.end;
  const sb = b.coverage?.start, eb = b.coverage?.end;
  if (sa == null || ea == null || sb == null || eb == null) return { overlap: null, gap: null };
  const overlapStart = Math.max(sa, sb), overlapEnd = Math.min(ea, eb);
  const overlap = overlapStart <= overlapEnd ? { from: overlapStart, to: overlapEnd } : null;
  const gap = overlap ? null : (sb > ea ? sb - ea : sa - eb);
  return { overlap, gap };
}

function classify(a, b, registry) {
  if (sameRecord(a, b)) return { status: CLASSIFICATION_STATUSES.SAME_RECORD, mode: 'identical' };
  const byId = new Map((registry?.records || []).map(r => [r.id, r]));
  const ra = byId.get(a.id), rb = byId.get(b.id);
  if (!ra || !rb) return { status: CLASSIFICATION_STATUSES.UNREVIEWED, reason: 'Puuttuu rekisteristä' };
  if (ra.status === 'korjattu' || rb.status === 'korjattu')
    return { status: CLASSIFICATION_STATUSES.UNREVIEWED, reason: 'Korjattu merkintä' };
  const pHashA = ra.fingerprint || '', pHashB = rb.fingerprint || '';
  if (pHashA && pHashB && pHashA !== pHashB)
    return { status: CLASSIFICATION_STATUSES.UNREVIEWED, reason: 'Sisältömuutos ilman tarkistusta' };
  const pMatch = provenanceMatch(ra, rb);
  const uMatch = unitMatch(ra, rb);
  const tOverlap = timeRangeOverlap(ra, rb);
  const flags = [];
  if (!pMatch) flags.push('Eri lähde');
  if (!uMatch) flags.push('Eri yksikkö');
  if (!tOverlap.overlap) flags.push('Ei ajallista päällekkäisyyttä');
  if (ra.evidenceLevel !== rb.evidenceLevel) flags.push('Eri näyttöaste');
  if (!flags.length) return { status: CLASSIFICATION_STATUSES.REVIEWED_EQUIVALENT, mode: 'equivalent' };
  if (flags.length === 1 && uMatch && tOverlap.overlap)
    return { status: CLASSIFICATION_STATUSES.CONVERTIBLE, flags, conversion: { unitA: ra.unit, unitB: rb.unit, year: tOverlap.overlap.from } };
  return { status: CLASSIFICATION_STATUSES.INCOMPATIBLE, flags };
}

function rebuildFingerprint(record) {
  const payload = JSON.stringify({
    id: record.id, type: record.type, evidenceLevel: record.evidenceLevel,
    sourceId: record.sourceId, provenance: record.provenance
  }, null, 0);
  return 'sha256:' + record.fingerprintAlgorithm.replace('sha256', '');
}

function auditTrail(record) {
  if (!record.revisionHistory?.length) return [];
  return record.revisionHistory.map(r => ({
    date: r.date, author: r.author,
    change: r.change, previousFingerprint: r.previousFingerprint || null
  }));
}

function evidenceLevelWeight(level) {
  const m = { mitattu: 5, lähteetodistettu: 4, looginen: 3, hypoteesi: 2, tarkistettava: 1 };
  return m[level] || 0;
}

function aggregateConfidence(records) {
  if (!records.length) return CONFIDENCE_LEVELS.TARKISTETTAVA;
  const weights = records.map(r => evidenceLevelWeight(r.evidenceLevel)).filter(Boolean);
  const avg = weights.reduce((s, w) => s + w, 0) / weights.length;
  if (avg >= 4.5) return CONFIDENCE_LEVELS.KORKEA;
  if (avg >= 3) return CONFIDENCE_LEVELS.KOHTALAINEN;
  if (avg >= 2) return CONFIDENCE_LEVELS.HEIKKO;
  return CONFIDENCE_LEVELS.TARKISTETTAVA;
}

module.exports = {
  CLASSIFICATION_STATUSES, EVIDENCE_LEVELS, CONFIDENCE_LEVELS,
  classify, sameRecord, provenanceMatch, unitMatch, timeRangeOverlap,
  rebuildFingerprint, auditTrail, evidenceLevelWeight, aggregateConfidence
};