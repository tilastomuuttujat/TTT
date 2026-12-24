#!/usr/bin/env python3
"""Extract observed income-side IO rows; preserve missing observations and flags.
Use --io-cache from the stage-62 extraction and --extra-cache from the source URLs.
Without an extra cache, download official Eurostat data."""
import argparse,json,pathlib,urllib.request,urllib.parse
H=pathlib.Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('--io-cache',type=pathlib.Path);p.add_argument('--extra-cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=H.parent);a=p.parse_args()
BASE='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
def getjson(url,file,cache):
 if cache:return json.loads((cache/file).read_text())
 with urllib.request.urlopen(url,timeout=60) as r:return json.load(r)
def lookup(d,**choices):
 ix=0
 for k,n in zip(d['id'],d['size']):
  t=d['dimension'][k]['category']['index'];v=choices.get(k,next(iter(t)))
  if v not in t:return [None,None]
  ix=ix*n+t[v]
 return [d['value'].get(str(ix)),d.get('status',{}).get(str(ix))]
out={'io':{},'sources':{},'macro':{},'row':{},'fats':{}}
for c in ['FI','DK']:
 stage=json.loads((H.parent/f'ansaintakyky-arvoketjuaineisto-{c.lower()}.js').read_text().split('=',1)[1].strip().rstrip(';'))
 out['io'][c]={}
 for y in [2020,2022,2023]:
  src=stage['years'][str(y)]['source'];f=f'naio_10_cp1750-{c}-{y}-eur.json'
  if c=='FI' and y in [2020,2023]:f=f'naio_10_cp1750-FI-{y}'+('-dom' if y==2020 else '')+'.json'
  d=getjson(src['url'],f,a.io_cache);codes=[s['code'] for s in stage['sectors']]
  cols={k:[lookup(d,ind_ava=k,ind_use=j,stk_flow='DOM') for j in codes] for k in ['B2A3G','B2A3N','P51C','D29X39']}
  out['io'][c][y]={'codes':codes,'columns':cols,'source':src}
  print(c,y,{k:sum(v[0] is None for v in vv) for k,vv in cols.items()})
jobs=[('macro','nama_10_gdp',dict(freq='A',unit='CP_MEUR',geo=['FI','SE','DK','NO'],na_item=['B1G','B1GQ','D11','D1','B2A3G','B2A3N','P51C','D29X39','B5GQ'],time=list(range(1995,2026)))),('row','nasa_10_nf_tr',dict(freq='A',unit='CP_MEUR',geo=['FI','SE','DK','NO'],direct=['RECV','PAID'],sector='S2',na_item=['D4','D42','D43','D1'],time=list(range(1995,2026)))),('fats','fats_activ',dict(freq='A',geo=['FI','SE','DK','NO'],nace_r2='B-S_X_O_S94',indic_sbs=['AV_MEUR','EMP_NR','NETTUR_MEUR'],c_ctrl=['WORLD','DOM','WRL_REST'],time=['2021','2022','2023','2024']))]
for name,db,args in jobs:
 url=BASE+db+'?lang=en&'+urllib.parse.urlencode(args,doseq=True)
 d=getjson(url,name+'.json',a.extra_cache)
 out['sources'][name]={'url':url,'updated':d.get('updated'),'labels':{k:d['dimension'][k]['category']['label'] for k in d['id'] if k not in ['time','geo']}}
 for c in args['geo']:
  out[name][c]={}
  for y in args['time']:
   common=dict(geo=c,time=str(y))
   if name=='macro':r={k:lookup(d,**common,na_item=k) for k in args['na_item']}
   elif name=='row':r={k+'_'+v:lookup(d,**common,na_item=k,direct=v,sector='S2') for k in args['na_item'] for v in args['direct']}
   else:r={k+'_'+v:lookup(d,**common,indic_sbs=k,c_ctrl=v,nace_r2=args['nace_r2']) for k in args['indic_sbs'] for v in args['c_ctrl']}
   out[name][c][y]=r
  print(name,c,{k:v for k,v in out[name][c][2023 if name!='fats' else '2023'].items()})
(a.out/'ansaintakyky-arvonjakoaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_DISTRIBUTION_DATA="+json.dumps(out,separators=(',',':'),ensure_ascii=False,allow_nan=False)+";\n")
