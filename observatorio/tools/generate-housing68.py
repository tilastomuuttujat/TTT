#!/usr/bin/env python3
"""Stage 68: StatFin original selections and Eurostat housing comparison. Cache original responses."""
import argparse,pathlib,json,math,urllib.request,urllib.parse,concurrent.futures
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parent.parent);a=p.parse_args()
BASE='https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/'
spec={
 'index':('ashi/13mz',{'talotyyppi_5_20111209':['0'],'huoneluku_1_20111212':['00'],'contentscode':['ind15','rind15']}),
 'gross':('muutl/11ae',{'contentscode':['muutl-vm43_tulo','muutl-vm43_lahto','muutl-vm43_netto']}),
 'age':('muutl/11a2',{'sukupuoli_9_20180101':['SSS'],'ikaryhma_10_20180101':[f'{i}-{i+4}' for i in range(20,65,5)],'timeperiod_y':[str(i) for i in range(2020,2026)],'contentscode':['muutl-vm43_tulo','muutl-vm43_lahto']}),
 'debt':('velk/157w',{'alue_23_20250101':'regions','kotital_koko_10_20221213':['SSS'],'velkatyyppi_15_20250515':['100'],'contentscode':['velkas_lkm','velall_pros','des50','velat_mean']}),
 'tenure':('asku/15gn',{'hallintaperuste_14_20120101':['SSS','1-2','3-5'],'talotyyppi_4_20210101':['SSS'],'huoneiden_lkm_4_20161108':['SSS'],'contentscode':['asku-Lkm']})
}
def fetch(name,url,body=None):
 f=a.cache/(name+'.json') if a.cache else None
 if f and f.exists():return json.loads(f.read_text())
 q=urllib.request.Request(url,data=json.dumps(body).encode() if body else None,headers={'Content-Type':'application/json'} if body else {})
 with urllib.request.urlopen(q,timeout=100) as r:d=json.load(r)
 if f:f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(d,ensure_ascii=False))
 return d
def pack(d,url,query=None):
 n=math.prod(d['size']);v=d['value'];s=d.get('status',{})
 return {'url':url,'query':query,'updated':d.get('updated') or d.get('extension',{}).get('updated'),'ids':d['id'],'dims':{k:sorted(d['dimension'][k]['category']['index'],key=d['dimension'][k]['category']['index'].get) if isinstance(d['dimension'][k]['category']['index'],dict) else d['dimension'][k]['category']['index'] for k in d['id']},'labels':{k:d['dimension'][k]['category']['label'] for k in d['id']},'size':d['size'],'values':v if isinstance(v,list) else [v.get(str(i)) for i in range(n)],'flags':{str(i):x for i,x in enumerate(s) if x} if isinstance(s,list) else s}
def one(item):
 name,(path,sel)=item;url=BASE+path+'.px';meta=fetch(path.replace('/','-')+'-meta',url)
 query=[]
 for v in meta['variables']:
  k=v['code'];vals=v['values'];s=sel.get(k,vals)
  if s=='regions':s=[x for x in vals if x=='SSS' or x.startswith('MK')]
  assert all(x in vals for x in s),(name,k,s)
  query.append({'code':k,'selection':{'filter':'item','values':s}})
 body={'query':query,'response':{'format':'json-stat2'}}
 d=fetch(name,url,body);print(name,d['size'],flush=True);return name,pack(d,url,body)
def euro(item):
 name,(db,opts)=item
 url='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'+db+'?'+urllib.parse.urlencode(dict(lang='en',geo=['FI','SE','DK','NO'],time=[str(y) for y in range(2010,2026)],**opts),doseq=True)
 d=fetch(name,url);print(name,d['size'],flush=True);return name,pack(d,url)
with concurrent.futures.ThreadPoolExecutor(max_workers=7) as ex:
 fs=[ex.submit(one,i) for i in spec.items()]+[ex.submit(euro,i) for i in {'nordicPrice':('prc_hpi_a',{'freq':'A','purchase':'TOTAL'}),'nordicTenure':('ilc_lvho02',{'freq':'A','unit':'PC','rskpovth':'TOTAL','hhcomp':'TOTAL'})}.items()]
 out=dict(f.result() for f in fs)
(a.out/'ansaintakyky-asuntoloukkuaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_HOUSING_DATA="+json.dumps(out,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
