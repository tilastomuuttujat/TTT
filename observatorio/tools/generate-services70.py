#!/usr/bin/env python3
"""Stage 70: reproducible StatFin and Eurostat extracts. Age cells aggregated in exact source order."""
import argparse,pathlib,json,math,urllib.request,urllib.parse,concurrent.futures,itertools
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parent.parent);a=p.parse_args()
BASE='https://pxdata.stat.fi/PxWeb/api/v1/fi/StatFin/'
spec={
 'schools':('kjarj/125j',{'omistajatyyppi_11_19930101':['S'],'kieli_15_20180102':['SSS'],'oppilaittostyyp_6_20180101':['11','12','19']}),
 'schoolChanges':('kjarj/13wq',{'alue_23_20230101':['SSS'],'oppilaittostyyp_6_20180101':['11']}),
 'finFiscal':('jmete/12a6',{'sektoriluokitus_7_20230101':['S13','S1311','S1313','S13131','S13132','S1314'],'taloustoimi_1_20180101':['OTES'],'julkisyht_teht_3_20010101':['SSS','G01','G0103','G03','G0302','G06','G07','G0702','G0703','G09','G0901','G0902','G10'],'contentscode':['jmete-cp','jmete-bkt_suhde','percapita']}),
 'providers':('paijat/14nx',{'taloustoimi_1_20180101':['OTR','OTE','B9','D1K','P2K','P51K','D73RS1311','D73RS1313','D5R']}),
 'debt':('paijat/14ny',{})
}
euro={'fiscal':('gov_10a_exp',{'sector':['S13','S1311','S1313','S1314'],'cofog99':['TOTAL','GF01','GF0103','GF03','GF0302','GF06','GF07','GF0702','GF0703','GF09','GF0901','GF0902','GF10'],'na_item':'TE','unit':['MIO_EUR','PC_GDP']}),
 'population':('demo_pjan',{'sex':'T','age':'TOTAL','unit':'NR'})}
def fetch(name,url,body=None):
 f=a.cache/(name+'.json') if a.cache else None
 if f and f.exists():return json.loads(f.read_text())
 q=urllib.request.Request(url,data=json.dumps(body).encode() if body else None,headers={'Content-Type':'application/json'} if body else {})
 with urllib.request.urlopen(q,timeout=90) as r:d=json.load(r)
 if f:f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(d,ensure_ascii=False))
 return d
def pack(d,url,query=None):
 n=math.prod(d['size']);v=d['value'];s=d.get('status',{})
 dims={i:sorted(d['dimension'][i]['category']['index'],key=d['dimension'][i]['category']['index'].get) if isinstance(d['dimension'][i]['category']['index'],dict) else d['dimension'][i]['category']['index'] for i in d['id']}
 return {'url':url,'query':query,'updated':d.get('updated') or d.get('extension',{}).get('updated'),'ids':d['id'],'dims':dims,'labels':{i:d['dimension'][i]['category']['label'] for i in d['id']},'size':d['size'],'values':v if isinstance(v,list) else [v.get(str(i)) for i in range(n)],'flags':{str(i):x for i,x in enumerate(s) if x} if isinstance(s,list) else s}
def one(item):
 name,(path,sel)=item;url=BASE+path+'.px';meta=fetch(path.replace('/','-')+'-meta',url)
 query=[]
 for v in meta['variables']:
  k=v['code'];vals=v['values'];s=sel.get(k,vals)
  assert all(x in vals for x in s),(name,k,s)
  query.append({'code':k,'selection':{'filter':'item','values':s}})
 body={'query':query,'response':{'format':'json-stat2'}}
 d=fetch(name,url,body);print(name,d['size'],flush=True);return name,pack(d,url,body)
def estat(item):
 name,(db,opts)=item
 url='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'+db+'?'+urllib.parse.urlencode(dict(lang='en',freq='A',geo=['FI','SE','DK','NO'],time=[str(y) for y in range(1990,2027 if name=='population' else 2026)],**opts),doseq=True)
 d=fetch('eu-'+name,url);print(name,d['size'],flush=True);return name,pack(d,url)
groups={'total':['SSS'],'school':[f'{i:03d}' for i in range(7,16)],'working':[f'{i:03d}' for i in range(20,65)],'old1':[f'{i:03d}' for i in range(65,75)],'old2':[f'{i:03d}' for i in range(75,85)],'old3':[f'{i:03d}' for i in range(85,100)]+['100-']}
def age_chunk(name,path,years):
 sel={'timeperiod_y':[str(y) for y in years],'sukupuoli_9_20180101':['SSS'],'ikaryhma_10_20180101':list(itertools.chain.from_iterable(groups.values()))}
 _,t=one((name,(path,sel)));ids=t['ids'];area=next(k for k in ids if k.startswith('alue_'));maps={k:{v:i for i,v in enumerate(t['dims'][k])} for k in ids}
 def cell(a,y,age):
  q={area:a,'timeperiod_y':str(y),'ikaryhma_10_20180101':age};i=0
  for k,n in zip(ids,t['size']):i=i*n+maps[k][q.get(k,t['dims'][k][0])]
  return t['values'][i],t['flags'].get(str(i))
 rows={}
 for a in t['dims'][area]:
  for y in years:
   values={};flags=set()
   for g,ages in groups.items():
    pairs=[cell(a,y,v) for v in ages];vs=[v for v,_ in pairs];values[g]=sum(vs) if all(v is not None for v in vs) else None;flags.update(f for _,f in pairs if f)
   rows[f'{a}:{y}']=[values[g] for g in groups]+[sorted(flags)]
 return {'url':t['url'],'query':t['query'],'updated':t['updated'],'rows':rows}
def aggregate(chunks):
 return {'groups':list(groups),'sources':[{k:v for k,v in c.items() if k!='rows'} for c in chunks],'rows':{k:v for c in chunks for k,v in c['rows'].items()}}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
 fs=[ex.submit(one,i) for i in spec.items()]+[ex.submit(estat,i) for i in euro.items()]
 obs=[ex.submit(age_chunk,'obs-'+str(i),'vaerak/11re',ys) for i,ys in enumerate([[2005,2010,2015],[2020,2021,2022],[2023,2024,2025]])]
 proj=[ex.submit(age_chunk,'proj-'+str(i),'vaenn/14wx',ys) for i,ys in enumerate([[2025,2030,2035],[2040,2045]])]
 data=dict(f.result() for f in fs);data['observedAge']=aggregate([f.result() for f in obs]);data['projectionAge']=aggregate([f.result() for f in proj])
(a.out/'ansaintakyky-palvelurakenneaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_SERVICE_DATA="+json.dumps(data,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
