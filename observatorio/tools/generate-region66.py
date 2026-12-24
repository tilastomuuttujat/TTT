#!/usr/bin/env python3
"""Stage 66: documented Statistics Finland selections; --cache stores/reuses original responses."""
import argparse, concurrent.futures, json, pathlib, urllib.request
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parent.parent);a=p.parse_args()
BASE='https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/'
spec={
 'population':('vaerak/11ra',{'area':'mun','contentscode':['vaerak-vaesto','vaerak-maa_pa','vaesto_15_64_p','vaesto_askunta_skunta_p']}),
 'history':('vaerak/11rb',{'timeperiod_y':[str(y) for y in range(1850,2026)],'sukupuoli_9_20180101':['SSS'],'contentscode':['vaerak-vaesto']}),
 'migration':('muutl/11ae',{'area':'mun','contentscode':['muutl-luonvalisays','muutl-vm43_netto','muutl-vm4142','muutl-vakorjaus','muutl-kokmuutos']}),
 'jobs':('tyokay/115j',{'area':'mun','tyonantajasekt_1_20160317':['S'],'sukupuoli_9_20180101':['SSS']}),
 'employed':('tyokay/115b',{'area':'mun','paaasial_toimin_3_20180101':['11'],'sukupuoli_9_20180101':['SSS'],'ikaryhma_10_20180101':['SSS']}),
 'prices':('ashi/13mx',{'talotyyppi_5_20111209':['0']}),
 'roads':('tiet/12jz',{'area':'roads','tiet_2_20200101':['YH'],'tiet_1_20200101':['Y'],'contentscode':['tpituus','lsuorite']}),
 'gva':('altp/12bd',{'area':'region','taloustoimi_1_20180101':['B1GPH'],'toimiala_79_20180101':['SSS'],'sektoriluokitus_7_20230101':['S1'],'contentscode':['CP','altp-vol_muutos']}),
 'investment':('altp/12be',{'area':'region','toimiala_79_20180101':['SSS'],'sektoriluokitus_7_20230101':['S1'],'contentscode':['CP']}),
 'buildings':('raku/15f7',{'area':'region','rakennus_6_20180101':['SSS'],'polttoaineet_12_20260101':['SSS']}),
 'urban':('vaerak/11s3',{'area':'national','kaup_maaseutu_101_20190101':['SSS','KS','MS','M7','X'],'sukupuoli_9_20180101':['SSS'],'ikaryhma_10_20180101':['SSS']}),
 'forecast':('vaenn/14wx',{'area':'mun','sukupuoli_9_20180101':['SSS'],'ikaryhma_10_20180101':['SSS']})
}
def fetch(name,url,body=None):
 f=a.cache/(name+'.json') if a.cache else None
 if f and f.exists():return json.loads(f.read_text())
 q=urllib.request.Request(url,data=json.dumps(body).encode() if body else None,headers={'Content-Type':'application/json'} if body else {})
 with urllib.request.urlopen(q,timeout=90) as r:d=json.load(r)
 if f:f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(d,ensure_ascii=False))
 return d
def one(item):
 name,(path,sel)=item;url=BASE+path+'.px';meta=fetch(name+'-meta',url)
 query=[]
 for v in meta['variables']:
  k=v['code'];vals=v['values'];s=sel.get(k,vals)
  if k.startswith('alue_'):
   mode=sel.get('area','mun')
   s=[x for x in vals if (x=='SSS' or x.startswith('KU') or (name=='population' and (x.startswith('MK') or x=='MA1')))] if mode=='mun' else [x for x in vals if x=='SSS' or x.startswith('MK')] if mode=='region' else ['SSS'] if mode=='national' else [x for x in vals if x=='MA1' or x.startswith(('MK','KU'))]
  assert all(x in vals for x in s),(name,k,s)
  query.append({'code':k,'selection':{'filter':'item','values':s}})
 body={'query':query,'response':{'format':'json-stat2'}}
 d=fetch(name,url,body);print(name,d['size'],flush=True)
 # Store dimensions in the exact source order; arrays preserve nulls and flags.
 dims={k:list(d['dimension'][k]['category']['index']) for k in d['id']}
 labels={k:d['dimension'][k]['category']['label'] for k in d['id']}
 import math
 n=math.prod(d['size']);v=d['value'];s=d.get('status',{})
 values=v if isinstance(v,list) else [v.get(str(i)) for i in range(n)]
 flags={str(i):x for i,x in enumerate(s) if x} if isinstance(s,list) else s
 return name,{'url':url,'query':body,'updated':d.get('updated') or d.get('extension',{}).get('updated'),'ids':d['id'],'dims':dims,'labels':labels,'size':d['size'],'values':values,'flags':flags}
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:out=dict(ex.map(one,spec.items()))
(a.out/'ansaintakyky-aluekohtantoaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_REGION_DATA="+json.dumps(out,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
