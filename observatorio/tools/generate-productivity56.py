#!/usr/bin/env python3
"""Refresh the static Phase 56 Eurostat snapshot. Python standard library only."""
import concurrent.futures
import datetime
import itertools
import json
import pathlib
import sys
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
COUNTRIES = ['FI', 'SE', 'DK', 'NO']
SECTORS = ['TOTAL','A','B-E','F','G-I','J','K','L','M_N','O-Q','R-U']
YEARS = list(range(1995, 2026))
BASE = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
geos = [('geo', c) for c in COUNTRIES]
sectors = [('nace_r2', s) for s in SECTORS]
years = [('time', str(y)) for y in YEARS]
QUERIES = {
    'gva': ('nama_10_a10', [('unit', u) for u in ['CP_MEUR','CP_MNAC','PYP_MNAC','CLV_I20']]+[('na_item','B1G')]+sectors+years),
    'hours': ('nama_10_a10_e', [('unit','THS_HW'),('na_item','EMP_DC')]+sectors+years),
    'gdp': ('nama_10_gdp', [('unit','CP_MEUR'),('unit','CP_MPPS_EU27_2020'),('na_item','B1GQ')]+years),
    'stock': ('nama_10_nfa_st', [('unit','CLV20_MEUR'),('asset10','N11N')]+sectors+years),
    'invest': ('nama_10_a64_p5', [('unit','CP_MEUR'),('asset10','N11G'),('na_item','P51G')]+sectors+years)
}
def download(item):
    key, (dataset, params) = item
    url = BASE+dataset+'?'+urllib.parse.urlencode([('lang','en')]+geos+params)
    with urllib.request.urlopen(url,timeout=60) as response:
        return key,json.load(response)

def cell(j, **dims):
    idx=0
    for d, length in zip(j['id'],j['size']):
        index=j['dimension'][d]['category']['index']
        item=dims.get(d,next(iter(index)) if len(index)==1 else None)
        if item not in index:
            return None,None
        idx=idx*length+index[item]
    return j.get('value',{}).get(str(idx)), j.get('status',{}).get(str(idx))

def build(j, date):
    specs=[('eur','gva',{'unit':'CP_MEUR'}),('nac','gva',{'unit':'CP_MNAC'}),('pyp','gva',{'unit':'PYP_MNAC'}),('volume','gva',{'unit':'CLV_I20'}),('hours','hours',{}),('capital','stock',{}),('investment','invest',{})]
    rows=[]
    for c,y,s in itertools.product(COUNTRIES, YEARS, SECTORS):
        vals=[]; flags={}
        for name,src,dims in specs:
            value,flag=cell(j[src],geo=c,time=str(y),nace_r2=s,**dims)
            vals.append(value)
            if flag: flags[name]=flag
        rows.append([c,y,s,*vals,flags])
    prices=[]
    for c,y in itertools.product(COUNTRIES,YEARS):
        eur,ef=cell(j['gdp'],geo=c,time=str(y),unit='CP_MEUR')
        pps,pf=cell(j['gdp'],geo=c,time=str(y),unit='CP_MPPS_EU27_2020')
        prices.append([c,y,eur,pps,{k:v for k,v in [('eur',ef),('pps',pf)] if v}])
    sources={k:{'code':ds,'url':'https://ec.europa.eu/eurostat/databrowser/view/'+ds+'/default/table?lang=en','updated':j[k].get('updated'),'filters':params} for k,(ds,params) in QUERIES.items()}
    return dict(retrieved=date,countries=COUNTRIES,sectors=SECTORS,years=YEARS,columns=['country','year','sector']+[s[0] for s in specs]+['flags'],rows=rows,prices=prices,sources=sources)

if __name__=='__main__':
    # Optional cached JSON directory for fully repeatable offline construction.
    if len(sys.argv)>1:
        folder=pathlib.Path(sys.argv[1])
        j={k:json.loads((folder/(k+'.json')).read_text()) for k in QUERIES}
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
            j=dict(pool.map(download,QUERIES.items()))
    data=build(j,sys.argv[2] if len(sys.argv)>2 else datetime.date.today().isoformat())
    dest=ROOT/'ansaintakyky-tuottavuusaineisto.js'
    dest.write_text("'use strict';\nconst ATLAS_EARNINGS_PRODUCTIVITY_DATA="+json.dumps(data,ensure_ascii=False,separators=(',',':'))+";\n")
    print(dest, len(data['rows']), 'rows;', sum(r[8] is None for r in data['rows']), 'missing capital observations')
