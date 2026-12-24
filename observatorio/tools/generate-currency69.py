#!/usr/bin/env python3
"""Stage 69: WDI and Eurostat official annual observations; cache preserves original responses."""
import argparse,pathlib,json,math,urllib.request,urllib.parse,concurrent.futures
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parent.parent);a=p.parse_args()
countries=['FI','SE','DK','NO']; wbgeo=['FIN','SWE','DNK','NOR']; years=list(range(1960,2026))
wb={'fx':'PA.NUS.FCRF','gdp':'NY.GDP.MKTP.KD.ZG','exports':'NE.EXP.GNFS.KD.ZG','inflation':'FP.CPI.TOTL.ZG','unemployment':'SL.UEM.TOTL.ZS','currentAccount':'BN.CAB.XOKA.GD.ZS'}
euro={'effective':('ert_eff_ic_a',{'exch_rt':['NEER_IC37','REER_IC37_CPI','REER_IC37_ULCT'],'unit':'I15'}),
      'labour':('nama_10_lp_ulc',{'na_item':['NULC_HW','RLPR_HW','D1_SAL_HW'],'unit':'I15'}),
      'output':('nama_10_gdp',{'na_item':['B1GQ','P6','P61','P62'],'unit':'CLV_I15'}),
      'unemployment':('une_rt_a',{'age':'Y15-74','sex':'T','unit':'PC_ACT'}),
      'employment':('lfsi_emp_a',{'age':'Y20-64','sex':'T','unit':'PC_POP'})}
def fetch(name,url):
 f=a.cache/(name+'.json') if a.cache else None
 if f and f.exists():return json.loads(f.read_text())
 with urllib.request.urlopen(url,timeout=90) as r:d=json.load(r)
 if f:f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(d,ensure_ascii=False))
 return d
def wdi(item):
 k,db=item;url='https://api.worldbank.org/v2/country/'+';'.join(wbgeo)+'/indicator/'+db+'?date=1960:2025&format=json&per_page=300'
 d=fetch('wb-'+db,url);assert len(d)==2 and len(d[1])==264
 vals={x['countryiso3code']+':'+x['date']:x['value'] for x in d[1]}
 print(k,db,sum(v is not None for v in vals.values()),flush=True)
 return k,{'dataset':db,'url':url,'updated':d[0].get('lastupdated'),'label':d[1][0]['indicator']['value'],'values':{c:[vals.get(iso+':'+str(y)) for y in years] for c,iso in zip(countries,wbgeo)}}
def estat(item):
 k,(db,opts)=item;url='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'+db+'?'+urllib.parse.urlencode(dict(lang='en',freq='A',geo=countries,time=[str(y) for y in range(1970,2026)],**opts),doseq=True)
 d=fetch('eu-'+k,url);assert 'error' not in d,d
 n=math.prod(d['size']);v=d['value'];s=d.get('status',{})
 dims={i:sorted(d['dimension'][i]['category']['index'],key=d['dimension'][i]['category']['index'].get) if isinstance(d['dimension'][i]['category']['index'],dict) else d['dimension'][i]['category']['index'] for i in d['id']}
 print(k,db,d['size'],flush=True)
 return k,{'dataset':db,'url':url,'updated':d.get('updated'),'ids':d['id'],'dims':dims,'labels':{i:d['dimension'][i]['category']['label'] for i in d['id']},'size':d['size'],'values':v if isinstance(v,list) else [v.get(str(i)) for i in range(n)],'flags':{str(i):x for i,x in enumerate(s) if x} if isinstance(s,list) else s}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
 wf=[ex.submit(wdi,i) for i in wb.items()];ef=[ex.submit(estat,i) for i in euro.items()]
 data={'years':years,'wdi':dict(x.result() for x in wf),'eurostat':dict(x.result() for x in ef)}
(a.out/'ansaintakyky-valuuttaaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_CURRENCY_DATA="+json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
