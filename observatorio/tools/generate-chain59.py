#!/usr/bin/env python3
"""Generate static evidence for phase 59. Requires openpyxl; no database secret."""
import argparse, concurrent.futures, datetime, json, math, pathlib, urllib.request, urllib.parse
import openpyxl
HERE=pathlib.Path(__file__).resolve().parent
P=argparse.ArgumentParser(); P.add_argument('--workbook',type=pathlib.Path); P.add_argument('--out',type=pathlib.Path,default=HERE.parent/'ansaintakyky-ketjuaineisto.js'); A=P.parse_args()
EIS='https://research-and-innovation.ec.europa.eu/document/download/c98d9c55-1ff8-4ec8-97b0-ea58c894c4aa_en?filename=ec_rtd_eis-2026-neighborhood-database.xlsx'
METHOD='https://research-and-innovation.ec.europa.eu/document/download/11ae69cb-a3f7-4340-9577-3f941232407a_en?filename=ec_rtd_eis-2026-methodology-report.pdf'
BASE='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
COUNTRIES=['FI','SE','DK','NO']; YEARS=list(range(2019,2027))
def request(url):
 with urllib.request.urlopen(url,timeout=60) as r: return r.read()
if not A.workbook:
 import io
 wb=openpyxl.load_workbook(io.BytesIO(request(EIS)),read_only=True,data_only=True)
else: wb=openpyxl.load_workbook(A.workbook,read_only=True,data_only=True)
codes={r[0]:r[1] for r in list(wb['Indicator table'].values)[1:] if str(r[0]).count('.')==2}
assert len(codes)==32
def numeric(x): return x if isinstance(x,(int,float)) and math.isfinite(x) else None
def sheet(name):
 rows=iter(wb[name].values); header=next(rows)
 return {(r[0],r[3]):{k:numeric(r[header.index(k)]) for k in codes} for r in rows if r[0] in COUNTRIES and r[3] in YEARS}
raw=sheet('Raw_data'); score=sheet('Scores_indexed_to_eu_2019'); assert len(raw)==len(score)==32
tax='D2_D5_D91_D61_M_D611V_D612_M_M_D613V_D614_M_D995'
spec={
 'education':('sdg_04_20',{'sex':'T','age':'Y25-34','unit':'PC','isced11':'ED5-8'}),
 'graduates':('educ_uoe_grad04',{'sex':'T','unit':'P_THAB','isced11':'ED5-8'}),
 'employment':('sdg_08_30',{'sex':'T','age':'Y20-64','unit':'PC_POP','indic_em':'EMP_LFS'}),
 'tax':('gov_10a_taxag',{'unit':'PC_GDP','sector':'S13','na_item':tax})}
def euro(item):
 key,(dataset,filters)=item
 params={'lang':'en',**filters,'geo':COUNTRIES,'sinceTimePeriod':'2000','untilTimePeriod':'2025'}
 url=BASE+dataset+'?'+urllib.parse.urlencode(params,doseq=True)
 d=json.loads(request(url))
 def pos(c,y):
  idx=0
  for dim,size in zip(d['id'],d['size']):
   cat=d['dimension'][dim]['category']['index']
   v=c if dim=='geo' else str(y) if dim=='time' else next(iter(cat))
   if v not in cat:return None
   if dim not in ('geo','time'): assert len(cat)==1,(key,dim,cat)
   idx=idx*size+cat[v]
  return str(idx)
 rows={}
 for c in COUNTRIES:
  for y in range(2000,2026):
   i=pos(c,y); rows[(c,y)]=[numeric(d.get('value',{}).get(i)),d.get('status',{}).get(i)]
 return key,rows,{'dataset':dataset,'url':url,'updated':d.get('updated'),'filters':filters}
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as exe: results=list(exe.map(euro,spec.items()))
out={'edition':2026,'countries':COUNTRIES,'years':YEARS,'codes':codes,'sources':{'eis':{'url':EIS,'method':METHOD,'sheets':['Raw_data','Scores_indexed_to_eu_2019']},**{k:s for k,_,s in results}},'rows':[[c,y,raw[(c,y)],score[(c,y)]] for c in COUNTRIES for y in YEARS],'actual':[[c,y,{k:v[(c,y)] for k,v,_ in results}] for c in COUNTRIES for y in range(2000,2026)]}
A.out.write_text("'use strict';\nconst ATLAS_EARNINGS_CHAIN_DATA="+json.dumps(out,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
print(A.out,len(out['rows']),len(out['actual']))
