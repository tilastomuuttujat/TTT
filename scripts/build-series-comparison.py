"""Build the comparison input manifest from commit-pinned public sources, never a live database."""
import argparse
import hashlib
import json
import math
import re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/'observatorio/data'
SOURCES=('ttt-turso','muutos-skanneri','nordic-turso')
def sha(b): return hashlib.sha256(b).hexdigest()
def compact(x): return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def canonical(x): return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)
def build(data=DATA):
    index=json.loads((data/'indikaattorirekisteri.json').read_text())
    review_bytes=(data/'vertailukelpoisuus.json').read_bytes()
    review=json.loads(review_bytes)
    fp=sha(compact([[f['file'],f['sha256'],f['count']] for f in index['recordFiles']]).encode())
    if index['schema']!=1 or review['schema']!=1 or fp!=review['registryFingerprint']:
        raise ValueError('Stale registry or comparability report')
    records={}
    for f in index['recordFiles']:
        if not re.fullmatch(r'indikaattorirekisteri-\d{3}\.json',f['file']): raise ValueError('Invalid registry file')
        payload=(data/f['file']).read_bytes()
        if sha(payload)!=f['sha256']: raise ValueError('Registry shard hash mismatch')
        part=json.loads(payload)
        if len(part)!=f['count']: raise ValueError('Registry shard count mismatch')
        for r in part:
            if r['id'] in records: raise ValueError('Duplicate record')
            records[r['id']]=r
    if len(records)!=index['stats']['records']: raise ValueError('Registry count mismatch')
    source_map={s['id']:s for s in index['sources']}
    files=[]; seen=set(); observations=0; missing=0; minyear=9999; maxyear=0
    for ident in SOURCES:
        rel='aikasarjat/'+ident+'.json'
        raw=(data/rel).read_bytes()
        obj=json.loads(raw)
        source=source_map[ident]
        if sha(canonical(obj).encode())!=source['contentHash']:
            raise ValueError('Source snapshot differs from locked registry: '+ident)
        n=0; m=0
        for row in obj['series']:
            if ident=='muutos-skanneri': key,start,vals=row['k'],row['y0'],row['v']
            else: key,start,vals=row['key'],row['from'],row['values']
            rid=ident+':'+key
            r=records.get(rid)
            if not r or rid in seen or r['kind']!='arvot julkaistu' or sha(canonical(row).encode())!=r['contentHash']:
                raise ValueError('Missing, duplicate or stale row: '+rid)
            if type(start) is not int or not vals or any(v is not None and (type(v) not in (int,float) or not math.isfinite(v)) for v in vals):
                raise ValueError('Invalid annual values: '+rid)
            if start!=r['coverage']['start'] or start+len(vals)-1!=r['coverage']['end'] or sum(v is not None for v in vals)!=r['coverage']['available']:
                raise ValueError('Coverage differs from registry: '+rid)
            seen.add(rid);n+=sum(v is not None for v in vals);m+=sum(v is None for v in vals)
            minyear=min(minyear,start);maxyear=max(maxyear,start+len(vals)-1)
        observations+=n;missing+=m
        files.append({'source':ident,'file':rel,'sha256':sha(raw),'rows':len(obj['series']),'numericValues':n,'missingSlots':m,
                      'repo':source['repo'],'commit':source['commit'],'path':source['path'],'sourceContentHash':source['contentHash']})
    expected={r['id'] for r in records.values() if r['kind']=='arvot julkaistu' and r['source'] in SOURCES}
    if seen!=expected: raise ValueError('A source series is missing')
    pairs=[]
    for p in review['pairs']:
        a,b=p['a'],p['b']
        if records[a]['contentHash']!=p['hashA'] or records[b]['contentHash']!=p['hashB']: raise ValueError('Stale pair')
        if a in seen and b in seen:pairs.append(p)
    return {'schema':1,'date':review['date'],'registryFingerprint':fp,'reviewSha256':sha(review_bytes),'files':files,
            'stats':{'series':len(seen),'numericValues':observations,'missingSlots':missing,'start':minyear,'end':maxyear,'availablePairs':len(pairs),'totalPairs':len(review['pairs']),
                     'metadataOnly':len(records)-len(seen)}}

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');args=parser.parse_args()
    out=DATA/'aikasarjavertailu.json';report=build();payload=compact(report)+'\n'
    if args.check:
        if out.read_text()!=payload: raise SystemExit('Aikasarjavertailun manifesti on vanhentunut.')
    else: out.write_text(payload)
    print(compact(report['stats']))
if __name__=='__main__':main()
