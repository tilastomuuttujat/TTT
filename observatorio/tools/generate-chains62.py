#!/usr/bin/env python3
"""Extract observed domestic industry-by-industry symmetric IO tables."""
import argparse,json,pathlib,urllib.request
HERE=pathlib.Path(__file__).resolve().parent
P=argparse.ArgumentParser();P.add_argument('--cache',type=pathlib.Path,help='Directory containing original Eurostat JSON-stat responses from this extraction');P.add_argument('--out',type=pathlib.Path,default=HERE.parent);a=P.parse_args()
meta=json.loads((HERE.parent/'ansaintakyky-a64-meta.js').read_text().split('=',1)[1].strip().rstrip(';'))
mapping={'C10-C12':'C10-12','C13-C15':'C13-15','C31_C32':'C31_32','D35':'D','E37-E39':'E37-39','J59_J60':'J59_60','J62_J63':'J62_63','L68':['L68A','L68B'],'M69_M70':'M69_70','M74_M75':'M74_75','N80-N82':'N80-82','O84':'O','P85':'P','Q87_Q88':'Q87_88','R90-R92':'R90-92'}
sectors=[{'code':s,'a64':c} for c in meta['sectors'] if c!='U99' for s in (mapping.get(c,c) if isinstance(mapping.get(c,c),list) else [mapping.get(c,c)])]
assert len(sectors)==64 and len({s['code'] for s in sectors})==64
codes=[s['code'] for s in sectors]
base='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/naio_10_cp1750?lang=en&unit='
for country in ['FI','DK']:
 out={'country':country,'sectors':sectors,'years':{}}
 for year in [2020,2022,2023]:
  file=f'naio_10_cp1750-{country}-{year}-eur.json'
  unit='MIO_EUR';flow='&stk_flow=DOM'
  if a.cache and country=='FI' and year in [2020,2023]:
   file=f'naio_10_cp1750-FI-{year}'+('-dom' if year==2020 else '')+'.json';unit='MIO_NAC';flow='&stk_flow=DOM' if year==2020 else ''
  url=base+unit+flow+f'&geo={country}&time={year}'
  if a.cache:d=json.loads((a.cache/file).read_text())
  else:
   with urllib.request.urlopen(url,timeout=60) as r:d=json.load(r)
  m=d['dimension'];dims=d['id'];sizes=d['size'];vals=d['value'];statuses=d.get('status',{})
  assert country in m['geo']['category']['index'] and str(year) in m['time']['category']['index'] and unit in m['unit']['category']['index']
  def get(i,j):
   ix=0
   for k,n in zip(dims,sizes):
    t=m[k]['category']['index'];q={'ind_ava':i,'ind_use':j,'stk_flow':'DOM'}.get(k,next(iter(t)));ix=ix*n+t[q]
   return vals.get(str(ix)),statuses.get(str(ix))
  z=[[get(i,j)[0] for j in codes] for i in codes]
  assert all(x is not None and x>=-.1 for r in z for x in r),(country,year)
  # U is absent in all selected sources; not imputed. L68A/B replace L68.
  assert get('P1','U')[0] in (None,0)
  keys=['P1','B1G','IMP','D21X31','D11','D1']
  cols={k:[get(k,j)[0] for j in codes] for k in keys}
  totals={k:get(k,'TOTAL')[0] for k in keys}
  assert all(x is not None for k in keys[:4] for x in cols[k])
  assert all(x>0 for x in cols['P1'])
  residual=[cols['P1'][i]-cols['B1G'][i]-cols['IMP'][i]-cols['D21X31'][i]-sum(r[i] for r in z) for i in range(len(codes))]
  assert max(map(abs,residual))<.2 and abs(sum(cols['P1'])-totals['P1'])<.2 and abs(sum(cols['B1G'])-totals['B1G'])<.2,(country,year,residual)
  flags=[{'row':i,'col':j,'flag':get(i,j)[1]} for i in codes+keys for j in codes if get(i,j)[1]]
  out['years'][str(year)]={'source':{'url':url,'updated':d.get('updated'),'unit':unit,'flow':'DOM'},'z':z,'columns':cols,'totals':totals,'residual':residual,'flags':flags}
 p=a.out/f'ansaintakyky-arvoketjuaineisto-{country.lower()}.js'
 p.write_text("'use strict';\nconst ATLAS_EARNINGS_CHAINS_"+country+"="+json.dumps(out,separators=(',',':'),ensure_ascii=False,allow_nan=False)+";\n")
 print(p,p.stat().st_size)
