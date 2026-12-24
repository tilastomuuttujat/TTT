#!/usr/bin/env python3
"""Source snapshots, JSON-stat indices retained. Optional --cache uses raw JSON."""
import argparse,json,urllib.request,pathlib
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);a=p.parse_args()
base='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
health=base+'hlth_sha11_hf?lang=en&freq=A&geo=FI&geo=SE&geo=DK&geo=NO&sinceTimePeriod=2014'
balance=base+'nasa_10_nf_tr?lang=en&freq=A&unit=CP_MEUR&direct=RECV&direct=PAID&geo=FI&geo=SE&geo=DK&geo=NO&sinceTimePeriod=1995&untilTimePeriod=2025&sector=S1&sector=S11&sector=S12&sector=S13&sector=S14_S15&sector=S2&na_item=B9&na_item=B8G&na_item=P3&na_item=D63'
kotsa='https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin_Passiivi/kotsa/statfinpas_kotsa_pxt_12qx.px'
def get(name,url,query=None):
 f=a.cache/(name+'.json') if a.cache else None
 if f and f.exists():return json.loads(f.read_text())
 req=urllib.request.Request(url,data=json.dumps(query).encode() if query else None,headers={'Content-Type':'application/json'} if query else {})
 with urllib.request.urlopen(req,timeout=60) as response: d=json.load(response)
 if f:f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(d,ensure_ascii=False))
 return d
def compact(d,url,query=None):
 return {'url':url,'query':query,'updated':d.get('updated'),'id':d['id'],'size':d['size'],'dimensions':{k:d['dimension'][k]['category'] for k in d['id']},'value':d['value'],'status':d.get('status',{})}
data={}
for key,name,unit in [('healthShare','sha74','PC_CHE'),('healthEuro','sha74eur','MIO_EUR'),('healthGDP','sha74gdp','PC_GDP')]:
 # Exact original parameter order retained for the first cached query.
 u=health+'&unit='+unit
 if key=='healthShare':u=base+'hlth_sha11_hf?lang=en&freq=A&unit=PC_CHE&geo=FI&geo=SE&geo=DK&geo=NO&sinceTimePeriod=2014'
 data[key]=compact(get(name,u),u)
data['sector']=compact(get('balance74',balance),balance)
meta=get('kotsa74meta',kotsa)
q={'query':[{'code':x['code'],'selection':{'filter':'item','values':x['values']}} for x in meta['variables']],'response':{'format':'json-stat2'}}
data['household']=compact(get('kotsa74',kotsa,q),kotsa,q)
out=pathlib.Path(__file__).resolve().parents[1]/'ansaintakyky-vastuu-tilastot.js'
out.write_text("'use strict';\n// Official source snapshots, missing values retained.\nconst ATLAS_EARNINGS_RESPONSIBILITY_STATS="+json.dumps(data,ensure_ascii=False,separators=(',',':'))+";\n")
print(out)
