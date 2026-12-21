"""Build the versioned pairwise comparability pilot from the locked registry."""
import argparse
import hashlib
import json
import math
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT/'observatorio/data'
STATUSES = ('comparable','convertible','conditional','not-comparable','unreviewed')
def sha(b): return hashlib.sha256(b).hexdigest()
def compact(x): return json.dumps(x,ensure_ascii=False,separators=(',',':'),allow_nan=False)
def canonical(x): return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)
def pair(a,b): return tuple(sorted((a,b)))

def build(data=DATA):
    index=json.loads((data/'indikaattorirekisteri.json').read_text())
    harmony_bytes=(data/'mittariharmonisointi.json').read_bytes()
    harmony=json.loads(harmony_bytes)
    rules=json.loads((data/'vertailusaannot.json').read_text())
    if rules['schema']!=1 or index['schema']!=1 or harmony['schema']!=1:
        raise ValueError('Unknown schema')
    fp=sha(compact([[f['file'],f['sha256'],f['count']] for f in index['recordFiles']]).encode())
    if fp!=harmony['registryFingerprint']:
        raise ValueError('Stale harmonization')
    records={}
    for f in index['recordFiles']:
        if not __import__('re').fullmatch(r'indikaattorirekisteri-\d{3}\.json',f['file']):
            raise ValueError('Invalid registry file')
        payload=(data/f['file']).read_bytes()
        if sha(payload)!=f['sha256']: raise ValueError('Changed registry shard')
        part=json.loads(payload)
        if len(part)!=f['count']: raise ValueError('Changed registry count')
        for r in part:
            if r['id'] in records: raise ValueError('Duplicate registry record')
            records[r['id']]=r
    if len(records)!=index['stats']['records']: raise ValueError('Registry count mismatch')
    variants={}
    for f in harmony['families']:
        for v in f['variants']:
            for r in v['records']:
                if records[r['id']]['contentHash']!=r['contentHash'] or r['id'] in variants:
                    raise ValueError('Stale or repeated variant record')
                variants[r['id']]={'id':v['id'],'label':v['label'],'family':f['label']}
    pairs={}
    def insert(r):
        a,b=r['a'],r['b']
        key=pair(a,b)
        if a==b or key in pairs or r['status'] not in STATUSES or not r['reason'] or not r['conditions']:
            raise ValueError('Invalid pair')
        if a not in records or b not in records or records[a]['contentHash']!=r['hashA'] or records[b]['contentHash']!=r['hashB']:
            raise ValueError('Stale pair evidence: '+str(key))
        if r['status']=='comparable' and r['mode']!='identical-snapshot':
            raise ValueError('No unqualified statistical equivalence rule in pilot')
        pairs[key]=r
    for r in records.values():
        if r.get('sameSnapshotAs'):
            b=records[r['sameSnapshotAs']]
            if r['key']!=b['key'] or r['kind']!='arvot julkaistu' or b['kind']!='arvot julkaistu':
                raise ValueError('Invalid mirror')
            insert(dict(a=r['id'],b=b['id'],hashA=r['contentHash'],hashB=b['contentHash'],
                        status='comparable',mode='identical-snapshot',
                        reason='Vaiheen 11 todennettu sama julkaisuotos ja lähdemetatieto; ei kaksi riippumatonta tilastolähdettä.',
                        conditions='Ainoastaan otosidentiteetti. Ei todistus lähteen oikeellisuudesta, havaintotyypistä tai soveltuvuudesta muuhun vertailuun.'))
    for src in rules['reviews']:
        r=dict(src)
        if r['status']=='comparable': raise ValueError('Explicit rules must not claim unqualified equivalence')
        if r['mode']=='country':
            a,b=records[r['a']],records[r['b']]
            if not (a['source']==b['source']=='ttt-turso' and a['unit']==b['unit']=='%' and
                    a['yearBasis']==b['yearBasis']=='calendar' and a['group']!=b['group'] and
                    {a['group'],b['group']} <= {'FI','SE','DK'} and a['urls']==b['urls'] and a['note']==b['note'] and
                    variants[a['id']]['id']==variants[b['id']]['id']):
                raise ValueError('Country evidence mismatch')
        if r['status']=='convertible':
            if r['mode']!='rebase': raise ValueError('Unsupported conversion')
            a,b=rules['rebaseEvidence']
            for row, rid in ((a,r['a']),(b,r['b'])):
                if 'muutos-skanneri:'+row['k']!=rid or sha(canonical(row).encode())!=records[rid]['contentHash']:
                    raise ValueError('Source conversion evidence does not match registry')
            if a['y0']!=b['y0'] or a['y0']!=1975 or b['dup']!=a['k'] or len(a['v'])!=len(b['v']) or not a['v'] or a['v'][0]<=0:
                raise ValueError('Invalid conversion evidence')
            if not all(isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v) for v in a['v']+b['v']):
                raise ValueError('Invalid raw conversion data')
            err=max(abs(x/a['v'][0]*100-y) for x,y in zip(a['v'],b['v']))
            if err>0.1: raise ValueError('Index calculation exceeds 0.1 point tolerance')
            r['conversion']={'formula':'I(t) = 100 × x(t) / x(1975)','baseYear':a['y0'],'baseValue':a['v'][0],
                'lastYear':a['y0']+len(a['v'])-1,'count':len(a['v']),'maxError':round(err,6),'tolerance':0.1,
                'direction':'a-to-b','unitA':a['u'],'unitB':b['u']}
        insert(r)
    counts=Counter(r['status'] for r in pairs.values())
    return {'schema':1,'date':rules['reviewDate'],'registryFingerprint':fp,
            'harmonizationSha256':sha(harmony_bytes),'rulesSha256':sha((data/'vertailusaannot.json').read_bytes()),
            'stats':{'records':len(records),'pairs':len(pairs),'counts':{k:counts[k] for k in STATUSES},
                     'unreviewedKeys':len(harmony['queue']),'reviewedRecordCount':len({i for k in pairs for i in k})},
            'variants':variants,'pairs':list(pairs.values())}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    report=build()
    payload=compact(report)+'\n'
    path=DATA/'vertailukelpoisuus.json'
    if args.check:
        if path.read_text()!=payload: raise SystemExit('Comparability report is stale. Review rules, rebuild and commit.')
    else: path.write_text(payload)
    print(compact(report['stats']))

if __name__=='__main__': main()
