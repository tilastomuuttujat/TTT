#!/usr/bin/env python3
"""Stage 67: reproducible Eurostat national and territorial-typology dataset extraction."""
import argparse,concurrent.futures,urllib.request,urllib.parse,json,pathlib
p=argparse.ArgumentParser();p.add_argument('--cache',type=pathlib.Path);p.add_argument('--out',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parent.parent);a=p.parse_args()
BASE='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
geo=['FI','SE','DK','NO']; time=[str(y) for y in range(1990,2026)]
spec={
 'population':('demo_pjan',{'unit':'NR','sex':'T','age':'TOTAL'}),
 'area':('reg_area3',{'unit':'KM2','landuse':'L0008'}),
 'density':('demo_r_d3dens',{'unit':'PER_KM2'}),
 'typologyPopulation':('urt_gind3',{'indic_de':'JAN','terrtypo':['URB','INT','RUR','INT_CTC','INT_RMT','RUR_CTC','RUR_RMT']}),
 'typologyArea':('urt_d3area',{'unit':'KM2','landuse':'L0008','terrtypo':['URB','INT','RUR','INT_CTC','INT_RMT','RUR_CTC','RUR_RMT']}),
 'road':('road_if_roadsc',{'unit':'KM','tra_infr':['TOTAL','RD_STA','RD_PRO','RD_COM']}),
 'motorway':('road_if_motorwa',{'unit':'KM','tra_infr':'MWAY'}),
 'cofog':('gov_10a_exp',{'unit':['MIO_EUR','PC_GDP'],'sector':'S13','na_item':'TE','cofog99':['TOTAL','GF04','GF0405','GF05','GF06','GF07','GF09','GF10']}),
 'gdp':('nama_10_gdp',{'unit':['CP_MEUR','CP_MPPS_EU27_2020'],'na_item':'B1GQ'}),
 'beds':('hlth_rs_bds1',{'unit':['NR','P_HTHAB'],'facility':'HBEDT','hlthcare':'TOTAL'}),
 'unmet':('hlth_silc_08',{'unit':'PC','quant_inc':'TOTAL','reason':['TFAR','TXP','WLIST','TXP_TFAR_WLIST'],'age':'Y_GE16','sex':'T'})
}
def one(t):
 name,(db,opts)=t;url=BASE+db+'?lang=en&'+urllib.parse.urlencode(dict(freq='A',geo=geo,time=time,**opts),doseq=True);f=a.cache/(name+'.json') if a.cache else None
 if f and f.exists():d=json.loads(f.read_text())
 else:
  with urllib.request.urlopen(url,timeout=80) as r:d=json.load(r)
  if f:f.parent.mkdir(parents=True,exist_ok=True);f.write_text(json.dumps(d,ensure_ascii=False))
 print(name,d['size'],d.get('updated'),len(d.get('value',{})),flush=True)
 assert not d.get('error'),d.get('error')
 return name,{'dataset':db,'url':url,'updated':d.get('updated'),'ids':d['id'],'size':d['size'],'dims':{k:sorted(d['dimension'][k]['category']['index'],key=d['dimension'][k]['category']['index'].get) for k in d['id']},'labels':{k:d['dimension'][k]['category']['label'] for k in d['id']},'values':d['value'],'flags':d.get('status',{})}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:out=dict(ex.map(one,spec.items()))
(a.out/'ansaintakyky-asutuskustannusaineisto.js').write_text("'use strict';\nconst ATLAS_EARNINGS_SETTLEMENT_DATA="+json.dumps(out,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
