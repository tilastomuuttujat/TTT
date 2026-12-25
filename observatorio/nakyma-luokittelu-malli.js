'use strict';
const crypto=require('node:crypto');
const CLASSIFICATION_STATUSES=Object.freeze({SAME_RECORD:'sama-tietue',REVIEWED_EQUIVALENT:'tarkistettu-yhteensopiva',CONVERTIBLE:'muunnettavissa',UNREVIEWED:'tarkistamaton',INCOMPATIBLE:'yhteensopimaton'});
const EVIDENCE_LEVELS=Object.freeze({MITATTU:'mitattu',LAHETEODISTETTY:'lähteetodistettu',LOOGINEN:'looginen',HYPOTEESI:'hypoteesi',TARKISTETTAVA:'tarkistettava'});
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
function rebuildFingerprint(r){const {fingerprint,...payload}=r;return 'sha256:'+crypto.createHash('sha256').update(JSON.stringify(canonical(payload))).digest('hex');}
function sameRecord(a,b){return !!(a&&b&&a.id===b.id&&a.fingerprint&&a.fingerprint===b.fingerprint&&a.fingerprint===rebuildFingerprint(a)&&b.fingerprint===rebuildFingerprint(b));}
function provenanceMatch(a,b){return !!(a?.provenance&&b?.provenance&&JSON.stringify(canonical(a.provenance))===JSON.stringify(canonical(b.provenance)));}
function unitMatch(a,b){return a?.unit&&b?.unit?a.unit===b.unit:null;}
function timeRangeOverlap(a,b){let s=Math.max(a?.coverage?.start??NaN,b?.coverage?.start??NaN),e=Math.min(a?.coverage?.end??NaN,b?.coverage?.end??NaN);return Number.isFinite(s)&&Number.isFinite(e)?{overlap:s<=e?{from:s,to:e}:null,gap:s>e?s-e:null}:{overlap:null,gap:null};}
function classify(a,b,registry){const st=CLASSIFICATION_STATUSES,ra=registry?.records.find(r=>r.id===a?.id),rb=registry?.records.find(r=>r.id===b?.id);if(!ra||!rb)return {status:st.UNREVIEWED,flags:['Puuttuu rekisteristä']};if(!sameRecord(a,ra)||!sameRecord(b,rb))return {status:st.UNREVIEWED,flags:['Tunniste tai tarkiste poikkeaa rekisteristä']};if(sameRecord(a,b))return {status:st.SAME_RECORD,flags:[]};let review=registry.comparisonReviews?.find(r=>r.a===a.id&&r.b===b.id&&r.fingerprintA===a.fingerprint&&r.fingerprintB===b.fingerprint&&r.reviewedBy&&r.reason);if(review&&[st.REVIEWED_EQUIVALENT,st.CONVERTIBLE,st.INCOMPATIBLE].includes(review.status))return {status:review.status,flags:[review.reason],conversion:review.conversion??null};return {status:st.UNREVIEWED,flags:['Ei erikseen dokumentoitua yhteismitallisuusarviota']};}
function auditTrail(r){return r.revisionHistory??[];}
function aggregateConfidence(){return 'tarkistettava';}
module.exports={CLASSIFICATION_STATUSES,EVIDENCE_LEVELS,classify,sameRecord,provenanceMatch,unitMatch,timeRangeOverlap,rebuildFingerprint,auditTrail,aggregateConfidence};
