#!/usr/bin/env python3
"""Refresh Phase 58 harmonised Eurostat data (or pass cached JSON directory)."""
import concurrent.futures,datetime,itertools,json,pathlib,sys,urllib.parse,urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
COUNTRIES=['FI','SE','DK','NO']; YEARS=list(range(1995,2026))
BD_SECTORS=['B-S_X_O_S94','C','J','J62','ICT']
BERD_SECTORS=['TOTAL','C','C21','C26','J','J62','M','M72']
RDS=['TOTAL','BES','GOV','HES','PNP']; INVEST=['N11G','N111G','N11MG','N1132G','N117G','N1171G','N1173G']; TRADE=['B1GQ','P6','P61','P62']; BOP=['S','SI','SI2','SJ','SH']
BD=['ENT_NR','ENT_BRTH_NR','ENT_DTH_NR','EMP_NR','EMP_BRTH_NR','EMP_DTH_NR','SAL_BRTH_NR','SAL_DTH_NR']
HG=['ENT_HGRW_NR','ENT_HGRWR_PC','SAL_HGRW_NR','SAL_HGRWR_PC','ENT_HGRW_YNG_NR']
def filt(k,vs):return [(k,str(v)) for v in vs]
def times(a,b):return filt('time',range(a,b+1))
Q={
 'rd':('rd_e_gerdtot',[('unit','PC_GDP')]+filt('sectperf',RDS)+times(1995,2025)),
 'invest':('nama_10_a64_p5',[('unit','CP_MEUR'),('nace_r2','TOTAL'),('na_item','P51G')]+filt('asset10',INVEST)+times(1995,2025)),
 'trade':('nama_10_gdp',[('unit','CP_MEUR')]+filt('na_item',TRADE)+times(1995,2025)),
 'bop':('bop_its6_det',[('currency','MIO_EUR'),('partner','WRL_REST'),('stk_flow','CRE')]+filt('bop_item',BOP)+times(2010,2025)),
 'bd':('bd_size',[('age','TOTAL'),('sizeclas','TOTAL')]+filt('nace_r2',BD_SECTORS)+filt('indic_sbs',BD)+times(2009,2024)),
 'hg':('bd_hg',filt('nace_r2',BD_SECTORS)+filt('indic_sbs',HG)+times(2009,2024)),
 'berd':('rd_e_berdindr2',[('unit','PC_GDP')]+filt('nace_r2',BERD_SECTORS)+times(2005,2025))}
BASE='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
def fetch(item):
 k,(ds,p)=item
 url=BASE+ds+'?'+urllib.parse.urlencode([('lang','en')]+filt('geo',COUNTRIES)+p)
 with urllib.request.urlopen(url,timeout=60) as r: return k,json.load(r)
def cell(j,**dims):
 idx=0
 for d,n in zip(j['id'],j['size']):
  c=j['dimension'][d]['category']['index'];k=dims.get(d,next(iter(c)) if len(c)==1 else None)
  if k not in c:return None,None
  idx=idx*n+c[k]
 return j.get('value',{}).get(str(idx)),j.get('status',{}).get(str(idx))
def collect(j, c,y,specs,extra=None):
 vals=[];flags={}
 for key,src,dims in specs:
  v,f=cell(j[src],geo=c,time=str(y),**dims,**(extra or {}));vals.append(v)
  if f:flags[key]=f
 return vals+[flags]
def build(j,date):
 macro=[(x,'rd',{'sectperf':s}) for x,s in zip(['rd','berd','govRd','higherRd','nonprofitRd'],RDS)]+[(x,'invest',{'asset10':s}) for x,s in zip(['investment','dwellings','machinery','ictEquipment','ip','capitalizedRd','software'],INVEST)]+[(x,'trade',{'na_item':s}) for x,s in zip(['gdp','exports','goods','services'],TRADE)]+[(x,'bop',{'bop_item':s}) for x,s in zip(['bopServices','digital','computer','otherBusiness','ipReceipts'],BOP)]
 business=[(x,'bd',{'indic_sbs':s}) for x,s in zip(['enterprises','births','deaths','persons','birthPersons','deathPersons','birthEmployees','deathEmployees'],BD)]+[(x,'hg',{'indic_sbs':s}) for x,s in zip(['highGrowth','highGrowthRate','highGrowthEmployees','highGrowthEmploymentShare','youngHighGrowth'],HG)]
 rows=[[c,y]+collect(j,c,y,macro) for c,y in itertools.product(COUNTRIES,YEARS)]
 bd=[[c,y,s]+collect(j,c,y,business,{'nace_r2':s}) for c,y,s in itertools.product(COUNTRIES,range(2009,2025),BD_SECTORS)]
 berd=[[c,y,s]+collect(j,c,y,[('rd','berd',{})],{'nace_r2':s}) for c,y,s in itertools.product(COUNTRIES,range(2005,2026),BERD_SECTORS)]
 sources={k:{'code':ds,'url':'https://ec.europa.eu/eurostat/databrowser/view/'+ds+'/default/table?lang=en','updated':j[k].get('updated'),'filters':p} for k,(ds,p) in Q.items()}
 return dict(retrieved=date,countries=COUNTRIES,years=YEARS,macroColumns=['country','year']+[s[0] for s in macro]+['flags'],macro=rows,businessColumns=['country','year','sector']+[s[0] for s in business]+['flags'],business=bd,berdColumns=['country','year','sector','rd','flags'],berd=berd,businessSectors=BD_SECTORS,berdSectors=BERD_SECTORS,sources=sources)
if __name__=='__main__':
 if len(sys.argv)>1:
  folder=pathlib.Path(sys.argv[1]);j={k:json.loads((folder/(k+'.json')).read_text()) for k in Q}
 else:
  with concurrent.futures.ThreadPoolExecutor(max_workers=7) as pool:j=dict(pool.map(fetch,Q.items()))
 d=build(j,sys.argv[2] if len(sys.argv)>2 else datetime.date.today().isoformat())
 dest=ROOT/'ansaintakyky-uudistumisaineisto.js'
 dest.write_text("'use strict';\nconst ATLAS_EARNINGS_RENEWAL_DATA="+json.dumps(d,ensure_ascii=False,separators=(',',':'))+";\n")
 print(len(d['macro']),len(d['business']),len(d['berd']),dest)
