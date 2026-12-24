#!/usr/bin/env python3
"""Refresh A64 structural snapshot; use cached raw response directory optionally."""
import concurrent.futures,datetime,json,pathlib,sys,urllib.parse,urllib.request
ROOT=pathlib.Path(__file__).resolve().parents[1]
COUNTRIES=['FI','SE','DK','NO']
YEARS=list(range(1995,2026))
SECTORS='A01 A02 A03 B C10-C12 C13-C15 C16 C17 C18 C19 C20 C21 C22 C23 C24 C25 C26 C27 C28 C29 C30 C31_C32 C33 D35 E36 E37-E39 F G45 G46 G47 H49 H50 H51 H52 H53 I J58 J59_J60 J61 J62_J63 K64 K65 K66 L68 M69_M70 M71 M72 M73 M74_M75 N77 N78 N79 N80-N82 O84 P85 Q86 Q87_Q88 R90-R92 R93 S94 S95 S96 T U99'.split()
FIN='Maatalous ja metsästys|Metsätalous|Kalatalous|Kaivostoiminta|Elintarvikkeet, juomat ja tupakka|Tekstiilit, vaatteet ja nahkatuotteet|Puutuotteet|Paperi ja paperituotteet|Painaminen|Öljynjalostus ja koksi|Kemianteollisuus|Lääketeollisuus|Kumi- ja muovituotteet|Muut mineraalituotteet|Metallien jalostus|Metallituotteet|Tietokoneet, elektroniikka ja optiikka|Sähkölaitteet|Koneet ja laitteet|Moottoriajoneuvot|Muut kulkuneuvot|Huonekalut ja muu valmistus|Koneiden korjaus ja asennus|Sähkö, kaasu ja lämpö|Vedenotto ja -jakelu|Jätevesi, jätehuolto ja ympäristöpalvelut|Rakentaminen|Autokauppa ja korjaus|Tukkukauppa|Vähittäiskauppa|Maaliikenne ja putkikuljetus|Vesiliikenne|Ilmaliikenne|Varastointi ja liikenteen tukipalvelut|Posti- ja kuriiritoiminta|Majoitus ja ravitsemus|Kustannustoiminta|Elokuva, ääni ja yleisradiotoiminta|Televiestintä|Ohjelmistot ja tietopalvelut|Rahoituspalvelut|Vakuutus ja eläketoiminta|Rahoituksen tukipalvelut|Kiinteistöala|Laki-, laskenta- ja liikkeenjohdon palvelut|Arkkitehtuuri, insinööripalvelut ja testaus|Tutkimus ja kehittäminen|Mainonta ja markkinatutkimus|Muut ammatilliset palvelut ja eläinlääkintä|Vuokraus ja leasing|Työllistämispalvelut|Matkatoimistot ja varauspalvelut|Turvallisuus-, kiinteistönhoito- ja toimistopalvelut|Julkinen hallinto ja maanpuolustus|Koulutus|Terveyspalvelut|Sosiaalipalvelut ja asumispalvelut|Taide, kulttuuri ja rahapelit|Urheilu ja virkistys|Järjestötoiminta|Tietokoneiden ja kulutustavaroiden korjaus|Muut henkilökohtaiset palvelut|Kotitaloudet työnantajina|Kansainväliset organisaatiot'.split('|')
assert len(SECTORS)==len(FIN)==64
BASE='https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/'
UNITS=['CP_MEUR','CP_MNAC','PYP_MNAC','CLV_I20']
def download(kind,c):
    ds='nama_10_a64' if kind=='gva' else 'nama_10_a64_e'
    params=[('lang','en'),('geo',c),('na_item','B1G' if kind=='gva' else 'EMP_DC')]+[('unit',u) for u in (UNITS if kind=='gva' else ['THS_HW'])]+[('nace_r2',s) for s in ['TOTAL']+SECTORS]+[('time',str(y)) for y in YEARS]
    return json.load(urllib.request.urlopen(BASE+ds+'?'+urllib.parse.urlencode(params),timeout=90))
def cell(j,**dims):
    i=0
    for d,n in zip(j['id'],j['size']):
        idx=j['dimension'][d]['category']['index'];k=dims.get(d,next(iter(idx)) if len(idx)==1 else None)
        if k not in idx:return None,None
        i=i*n+idx[k]
    return j.get('value',{}).get(str(i)),j.get('status',{}).get(str(i))
def write(name,obj):
    (ROOT/('ansaintakyky-a64-'+name+'.js')).write_text("'use strict';\nconst ATLAS_EARNINGS_A64_"+name.upper()+"="+json.dumps(obj,ensure_ascii=False,separators=(',',':'))+";\n")
def build(j,date):
    meta=dict(retrieved=date,countries=COUNTRIES,years=YEARS,sectors=dict(zip(SECTORS,FIN)),english={s:j['gva','FI']['dimension']['nace_r2']['category']['label'][s] for s in SECTORS},columns=['eur','nac','pyp','volume','hours','flags'],sources={kind:{'code':'nama_10_a64' if kind=='gva' else 'nama_10_a64_e','url':'https://ec.europa.eu/eurostat/databrowser/view/'+('nama_10_a64' if kind=='gva' else 'nama_10_a64_e')+'/default/table?lang=en','updated':{c:j[kind,c].get('updated') for c in COUNTRIES}} for kind in ['gva','hours']})
    write('meta',meta)
    for c in COUNTRIES:
        gs,hs=j['gva',c],j['hours',c]
        rows={}
        for s in ['TOTAL']+SECTORS:
            arr=[]
            for y in YEARS:
                vs=[cell(gs,time=str(y),nace_r2=s,unit=u) for u in UNITS]+[cell(hs,time=str(y),nace_r2=s)]
                fl={k:f for k,(_,f) in zip(meta['columns'],vs) if f}
                arr.append([v for v,f in vs]+[fl])
            rows[s]=arr
        write(c.lower(),rows)
if __name__=='__main__':
    keys=[(k,c) for k in ['gva','hours'] for c in COUNTRIES]
    if len(sys.argv)>1:
        directory=pathlib.Path(sys.argv[1]);j={(k,c):json.loads((directory/(k+'-'+c+'.json')).read_text()) for k,c in keys}
    else:
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            j=dict(zip(keys,pool.map(lambda x:download(*x),keys)))
    build(j,sys.argv[2] if len(sys.argv)>2 else datetime.date.today().isoformat())
