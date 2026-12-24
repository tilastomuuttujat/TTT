#!/usr/bin/env python3
"""Stage 64: Eurostat national accounts, fixed assets and capital account extraction."""
import argparse,json,pathlib,urllib.request,urllib.parse
H=pathlib.Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=H.parent);a=p.parse_args()
BASE='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
countries=['FI','SE','DK','NO'];years=list(range(1995,2026));sectors=['S1','S11','S12','S13','S14_S15'];assets=['N111','N112','N11M','N115','N117']
common=dict(freq='A',geo=countries,time=years)
jobs=[('accounts','nasa_10_nf_tr',dict(**common,unit='CP_MEUR',direct=['RECV','PAID'],sector=sectors,na_item=['B8G','B8N','P51G','P51C','P5G','B9','D9','NP','P52','P53'])),('gdp','nama_10_gdp',dict(**common,unit='CP_MEUR',na_item=['B1G','B1GQ','P51G','P5G'])),('capital-history','nama_10_nfa_st',dict(**common,unit='CRC_MEUR',nace_r2='TOTAL',asset10=['N11N',*[x+'N' for x in assets]])),('asset-history','nama_10_an6',dict(**common,unit='CP_MEUR',asset10=['N11G',*[x+'G' for x in assets]])),('dep-a64','nama_10_a64',dict(**common,unit='CP_MEUR',nace_r2='TOTAL',na_item='P51C'))]
def get(d,**choices):
 ix=0
 for k,n in zip(d['id'],d['size']):
  t=d['dimension'][k]['category']['index'];v=choices.get(k,next(iter(t),None))
  if v not in t:return [None,None]
  ix=ix*n+t[v]
 return [d['value'].get(str(ix)),d.get('status',{}).get(str(ix))]
out={'countries':countries,'years':years,'sectors':sectors,'assets':assets,'sources':{},'data':{}}
for name,db,args in jobs:
 url=BASE+db+'?lang=en&'+urllib.parse.urlencode(args,doseq=True)
 if a.cache:d=json.loads((a.cache/(name+'.json')).read_text())
 else:
  with urllib.request.urlopen(url,timeout=60) as r:d=json.load(r)
 out['sources'][name]={'dataset':db,'url':url,'updated':d.get('updated'),'labels':{k:d['dimension'][k]['category']['label'] for k in d['id'] if k not in ['time','geo']}}
 out['data'][name]={}
 for c in countries:
  out['data'][name][c]={}
  for y in years:
   q=dict(geo=c,time=str(y))
   if name=='accounts':
    r={s:{**{k:get(d,**q,sector=s,na_item=k,direct='PAID') for k in args['na_item'] if k!='D9'},'D9_RECV':get(d,**q,sector=s,na_item='D9',direct='RECV'),'D9_PAID':get(d,**q,sector=s,na_item='D9',direct='PAID')} for s in sectors}
   elif name=='gdp':r={k:get(d,**q,na_item=k) for k in args['na_item']}
   elif name in ['capital-history','asset-history']:r={k:get(d,**q,asset10=k) for k in args['asset10']}
   else:r={'P51C':get(d,**q,na_item='P51C',nace_r2='TOTAL')}
   out['data'][name][c][y]=r
 print(name,len(d['value']),d.get('updated'))
(a.out/'ansaintakyky-paaomaaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_CAPITAL_DATA="+json.dumps(out,separators=(',',':'),ensure_ascii=False,allow_nan=False)+";\n")
