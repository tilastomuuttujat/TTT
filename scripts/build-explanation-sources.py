"""Lock phase-16 context sources; validate existing public files, no DB writes."""
import hashlib
import json
from pathlib import Path
import argparse
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'observatorio/data/selityslahteet.json'
COMMIT='5bddc667b58f7ad4b3e025370ca797684fb28338'
NEON='d1c44f06d7bdc7e1114e195980c2890f9b44b9cd'
def sha(b):return hashlib.sha256(b).hexdigest()
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'),allow_nan=False)
def ids(rows,key='id'):
    values=[r[key] for r in rows]
    if len(set(values))!=len(values) or not all(isinstance(v,str) and v for v in values):raise ValueError('Invalid source identifiers')
    return set(values)
def build(root=ROOT):
    files=[]
    for ident,path,repo,commit,source_path in [
        ('murros','murrosatlas.json','TTT',COMMIT,'murrosatlas.json'),
        ('selitys','atlas/selitysatlas.json','TTT',COMMIT,'atlas/selitysatlas.json'),
        ('neon','observatorio/data/neon-ilmiot.json','hyvinvointivaltion-atlas',NEON,'public/data/reasoning-chain.json')]:
        raw=(root/path).read_bytes();j=json.loads(raw)
        if ident=='murros':
            ids(j['items']);counts={'items':len(j['items'])}
            if not all(type(x.get('year_start')) is int and type(x.get('year_end')) is int and x['year_start']<=x['year_end'] for x in j['items']):raise ValueError('Invalid historical dates')
        elif ident=='selitys':
            ids(j['themes']);ids(j['hypotheses']);ids(j['mechanisms']);counts={k:len(j[k]) for k in ('themes','hypotheses','mechanisms')}
        else:
            p=ids(j['phenomena']);ids(j['transitions'])
            if not all(x['phenomenon'] in p for x in j['transitions']):raise ValueError('Unknown Neon transition')
            counts={k:len(j[k]) for k in ['phenomena','transitions']}
            ix=json.loads((root/'observatorio/data/indikaattorirekisteri.json').read_text())
            n=next(s for s in ix['sources'] if s['id']=='neon-ilmiot')
            if n['commit']!=NEON or n['contentHash']!=sha(canonical(j).encode()):raise ValueError('Neon snapshot differs from locked register')
        files.append({'id':ident,'local':path,'repo':repo,'commit':commit,'path':source_path,'sha256':sha(raw),'counts':counts})
    return {'schema':1,'date':'2026-12-21','files':files,'research':{
        'repo':'hyvinvointivaltion-atlas','commit':NEON,'path':'public/data/atlas.json',
        'gitBlobSha1':'7ac6891bb330e8340822ba25a5fabff251b2e8fa','bytes':9049966,
        'url':'https://raw.githubusercontent.com/tilastomuuttujat/hyvinvointivaltion-atlas/'+NEON+'/public/data/atlas.json'}}
def main():
    a=argparse.ArgumentParser(description=__doc__);a.add_argument('--check',action='store_true');args=a.parse_args()
    report=build();payload=json.dumps(report,ensure_ascii=False,separators=(',',':'))+'\n'
    if args.check:
        if OUT.read_text()!=payload:raise SystemExit('Selityslähteiden lukitus muuttunut – katselmoi lähdeversiot.')
    else:OUT.write_text(payload)
    print(json.dumps({x['id']:x['counts'] for x in report['files']},ensure_ascii=False))
if __name__=='__main__':main()

