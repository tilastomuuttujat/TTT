#!/usr/bin/env python3
"""Extract Finnish 2024 gross fixed capital formation by NACE from Eurostat."""
import argparse, json, pathlib, urllib.request
URL='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nama_10_a64_p5?lang=en&freq=A&unit=CP_MEUR&asset10=N11G&na_item=P51G&geo=FI&time=2024'
p=argparse.ArgumentParser()
p.add_argument('--json', type=pathlib.Path,help='Optional downloaded original JSON-stat response')
p.add_argument('--out',type=pathlib.Path,default=pathlib.Path(__file__).resolve().parent.parent/'ansaintakyky-veturiaineisto.js')
a=p.parse_args()
if a.json: d=json.loads(a.json.read_text())
else:
 with urllib.request.urlopen(URL,timeout=60) as r:d=json.load(r)
assert d['id']==['freq','unit','nace_r2','asset10','na_item','geo','time']
assert all(n==1 for i,n in enumerate(d['size']) if i!=2)
for k,v in {'freq':'A','unit':'CP_MEUR','asset10':'N11G','na_item':'P51G','geo':'FI','time':'2024'}.items():assert v in d['dimension'][k]['category']['index']
idx=d['dimension']['nace_r2']['category']['index']
values={k:[d.get('value',{}).get(str(i)),d.get('status',{}).get(str(i))] for k,i in idx.items()}
assert values['TOTAL'][0] is not None
out={'year':2024,'source':{'code':'nama_10_a64_p5','url':URL,'updated':d.get('updated'),'unit':'CP_MEUR','asset10':'N11G','na_item':'P51G'},'values':values}
a.out.write_text("'use strict';\nconst ATLAS_EARNINGS_DRIVERS_DATA="+json.dumps(out,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
print(a.out,len(values))
