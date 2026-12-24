#!/usr/bin/env python3
"""Stage 65: Eurostat capital and output, census, Statistics Finland occupancy."""
import argparse,json,pathlib,urllib.request,urllib.parse
H=pathlib.Path(__file__).resolve().parent
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=H.parent);a=p.parse_args()
BASE='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
PX='https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/raku/15f6.px'
countries=['FI','SE','DK','NO'];years=list(range(1995,2026));nace=['TOTAL','A','B-E','F','G-I','J','K','L','M_N','O-Q','R-U']
regions=['FI193','FI194','FI195','FI196','FI197','FI1B1','FI1C1','FI1C2','FI1C3','FI1C4','FI1C5','FI1D1','FI1D2','FI1D3','FI1D5','FI1D7','FI1D8','FI1D9','FI200']
common=dict(freq='A',geo=countries,time=years,nace_r2=nace)
jobs=[('stock','nama_10_nfa_st',dict(**common,unit=['CRC_MEUR','CLV20_MEUR'],asset10='N11N')),('output','nama_10_a64',dict(**common,unit=['CP_MEUR','CLV20_MEUR'],na_item=['B1G','P51C'])),('census','cens_21dwob_r3',dict(time='2021',geo=countries+regions)),('census11','cens_11dwob_r3',dict(time='2011',geo=countries))]
def fetch(name,url,body=None):
 if a.cache:return json.loads((a.cache/(name+'.json')).read_text())
 req=urllib.request.Request(url,data=json.dumps(body).encode() if body else None,headers={'Content-Type':'application/json'} if body else {})
 with urllib.request.urlopen(req,timeout=60) as r:return json.load(r)
def get(d,**choices):
 ix=0
 for k,n in zip(d['id'],d['size']):
  t=d['dimension'][k]['category']['index'];v=choices.get(k,next(iter(t),None))
  if v not in t:return [None,None]
  ix=ix*n+t[v]
 vs=d['value'];ss=d.get('status',{})
 return [vs[ix] if isinstance(vs,list) else vs.get(str(ix)),ss[ix] if isinstance(ss,list) and ix<len(ss) else ss.get(str(ix)) if isinstance(ss,dict) else None]
out={'countries':countries,'years':years,'nace':nace,'regions':regions,'sources':{},'data':{},'census':{},'px':{}}
for name,db,args in jobs:
 url=BASE+db+'?lang=en&'+urllib.parse.urlencode(args,doseq=True);d=fetch(name,url)
 out['sources'][name]={'dataset':db,'url':url,'updated':d.get('updated'),'labels':{k:d['dimension'][k]['category']['label'] for k in d['id'] if k not in ['time','geo']}}
 if name in ['stock','output']:
  out['data'][name]={c:{y:{n:({'stock':get(d,geo=c,time=str(y),nace_r2=n,unit='CRC_MEUR',asset10='N11N'),'volume':get(d,geo=c,time=str(y),nace_r2=n,unit='CLV20_MEUR',asset10='N11N')} if name=='stock' else {'gva':get(d,geo=c,time=str(y),nace_r2=n,unit='CP_MEUR',na_item='B1G'),'volume':get(d,geo=c,time=str(y),nace_r2=n,unit='CLV20_MEUR',na_item='B1G'),'dep':get(d,geo=c,time=str(y),nace_r2=n,unit='CP_MEUR',na_item='P51C')}) for n in nace} for y in years} for c in countries}
 else:
  y=2011 if name=='census11' else 2021
  out['census'][y]={c:{'label':d['dimension']['geo']['category']['label'][c],'building':{b:{h:get(d,geo=c,building=b,housing=h) for h in ['DW','DW_OC','DW_NOC','UNK']} for b in ['TOTAL','RES','RES1','RES2','RES_GE3','NRES','UNK']}} for c in args['geo'] if c in d['dimension']['geo']['category']['index']}
meta=fetch('px-meta',PX);vs=meta['variables'];codes=[v['code'] for v in vs]
out['px']['labels']={v['code']:dict(zip(v['values'],v['valueTexts'])) for v in vs}
out['px']['ageOrder']=vs[2]['values'];out['px']['typeOrder']=vs[1]['values']
for name,area,types in [('px-regions',vs[0]['values'],['SSS']),('px-types',['SSS'],vs[1]['values'])]:
 q={'query':[{'code':v['code'],'selection':{'filter':'item','values':area if i==0 else types if i==1 else v['values']}} for i,v in enumerate(vs)],'response':{'format':'json-stat2'}}
 d=fetch(name,PX,q);out['sources'][name]={'dataset':'15f6','url':PX,'query':q,'updated':d.get('updated') or d.get('extension',{}).get('updated')}
 out['px'][name]={c:{t:{age:[get(d,**{codes[0]:c,codes[1]:t,codes[2]:age,codes[3]:h}) for h in ['SSS','1','0']] for age in vs[2]['values']} for t in types} for c in area}
(a.out/'ansaintakyky-kayttoarvoaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_USE_DATA="+json.dumps(out,separators=(',',':'),ensure_ascii=False,allow_nan=False)+";\n")
