#!/usr/bin/env python3
"""Build a read-only, commit-pinned inventory. Equal keys are NOT semantic equivalence."""
import argparse, hashlib, json, math, re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen
ROOT=Path(__file__).resolve().parents[1]
MANIFEST=ROOT/"observatorio/data/indikaattorirekisteri-lahteet.json"
OUTPUT=ROOT/"observatorio/data/indikaattorirekisteri.json"
REPOS={"TTT","muutoksen-kartta","vivid-data-visions","nordic-data-benchmark","hyvinvointivaltion-atlas"}

def read(path): return json.loads(Path(path).read_text(encoding="utf-8"))
def digest(o): return hashlib.sha256(json.dumps(o,ensure_ascii=False,sort_keys=True,separators=(",",":"),allow_nan=False).encode()).hexdigest()
def fail(msg): raise ValueError(msg)
def source_url(s):
    if s["repo"] not in REPOS or not re.fullmatch(r"[a-f0-9]{40}",s["commit"]) or not re.fullmatch(r"[a-zA-Z0-9_./-]+\.json",s["path"]) or ".." in s["path"].split("/"): fail("Invalid source pointer")
    return "https://raw.githubusercontent.com/tilastomuuttujat/"+s["repo"]+"/"+s["commit"]+"/"+quote(s["path"])
def load_inputs(manifest,cache=None):
    out={}
    for s in manifest["sources"]:
        ident=s["id"]; url=source_url(s)
        if ident in out or not re.fullmatch(r"[a-z0-9-]+",ident): fail("Invalid/duplicate source id")
        if cache is not None: data=read(cache/(ident+".json"))
        else:
            with urlopen(url,timeout=60) as r: body=r.read(25*1024*1024+1)
            if len(body)>25*1024*1024: fail("Oversize source "+ident)
            data=json.loads(body)
        out[ident]=data
    return out

def string(v): return v if isinstance(v,str) else ""
def urls(v):
    if not isinstance(v,list): v=[v]
    return list(dict.fromkeys(x for x in v if isinstance(x,str) and x.startswith(("https://","http://"))))
def unique(rows,k):
    result={}
    for x in rows:
        key=x[k]
        if not isinstance(key,str) or not key or key in result: fail("Duplicate/invalid key "+str(key))
        result[key]=x
    return result
def years(row,first,values):
    start=row[first]; vals=row[values]
    if type(start) is not int or not isinstance(vals,list) or not vals or not all(v is None or (type(v) in (float,int) and math.isfinite(v)) for v in vals): fail("Invalid values")
    available=[start+i for i,v in enumerate(vals) if v is not None]
    return {"start":start,"end":start+len(vals)-1,"available":len(available),"missing":len(vals)-len(available),"firstAvailable":min(available) if available else None,"lastAvailable":max(available) if available else None,"basis":"julkaistun taulukon vuosipaikat; arvotyyppiä ei varmistettu"}
def record(source,key,title,**kw):
    if not isinstance(title,str) or not title: fail("Missing title "+key)
    return {"id":source+":"+key,"source":source,"key":key,"title":title,**kw}
def series_record(s,x):
    return record(s,x["key"],x["title"],unit=string(x.get("unit")),group=string(x.get("group")),theme=string(x.get("analysisTheme") or x.get("lane")),yearBasis=string(x.get("yearBasis")),coverage=years(x,"from","values"),kind="arvot julkaistu",dataClass="ei eritelty",note=string(x.get("note")),urls=urls(x.get("sources",[])),contentHash=digest(x))

def build(manifest,data):
    if manifest["schema"]!=1: fail("Bad manifest schema")
    sources={x["id"]:{**x,"contentHash":digest(data[x["id"]])} for x in manifest["sources"]}
    for x in sources.values(): source_url(x)
    tm=data["ttt-meta"]["sources"]["turso"]; nm=data["ttt-meta"]["sources"]["neon"]
    t=data["ttt-turso"]; m=data["muutos-turso"]; n=data["nordic-turso"]; v=data["vivid-teemat"]; scan=data["muutos-skanneri"]; neo=data["neon-ilmiot"]; legacy=data["nordic-vanha"]
    if tm["commit"]!=sources["muutos-turso"]["commit"] or tm["path"]!=sources["muutos-turso"]["path"] or tm["repo"]!=sources["muutos-turso"]["repo"] or tm["seriesCount"]!=len(t["series"]) or tm["exportRun"]!=t["exportRun"]: fail("TTT provenance mismatch")
    if t!=m: fail("TTT and upstream Turso snapshots differ: review before merging")
    if nm["commit"]!=sources["neon-ilmiot"]["commit"] or nm["generatedAt"]!=neo["generatedAt"] or nm["phenomena"]!=len(neo["phenomena"]) or nm["transitions"]!=len(neo["transitions"]): fail("Neon provenance mismatch")
    if n["upstreamCommit"]!=tm["commit"] or n["exportRun"]!=t["exportRun"] or n.get("additionalExportRuns",[])!=t.get("additionalExportRuns",[]): fail("Nordic provenance mismatch")
    if data["nordic-manifest"]["tables"]["indicators_ref"]["rows"]!=len(legacy): fail("Nordic metadata count mismatch")
    rows=[]; base=unique(t["series"],"key")
    for key,x in base.items():
        row=series_record("ttt-turso",x)
        row["mirrors"]=["muutos-turso"]
        rows.append(row)
    for key,x in unique(n["series"],"key").items():
        row=series_record("nordic-turso",x)
        original={k:v for k,v in x.items() if k!="analysisTheme"}
        if key in base and original==base[key]:
            row["sameSnapshotAs"]="ttt-turso:"+key
        else: row["note"]="Eri julkaisuversio tai metatieto; ei yhdistetä. "+row["note"]
        rows.append(row)
    seen=defaultdict(set); themes=defaultdict(set); names={x["id"]:x["name"] for x in v["themes"]}
    for cell in v["cells"]:
        for item in cell["series"]:
            seen[item["series_key"]].update(y for y in item.get("available_years",[]) if type(y) is int)
    for item in v["mappings"]:
        if item["theme_id"] in names: themes[item["series_key"]].add(names[item["theme_id"]])
    for key,x in unique(v["series_catalog"],"series_key").items():
        ys=seen[key]; q=x.get("quality",{})
        rows.append(record("vivid-teemat",key,x["title"],unit=string(x.get("unit")),group="",theme=" / ".join(sorted(themes[key])),yearBasis="",coverage={"start":min(ys) if ys else None,"end":max(ys) if ys else None,"available":len(ys),"reported":q.get("observation_count"),"basis":"teemasolujen ilmoittamat saatavilla olevat vuodet; ei koko sarjan kattavuustodistus"},kind="kattavuusmetatieto",dataClass=string(x.get("data_class")),note=string(q.get("validation_status")),urls=urls(x.get("source_url")),contentHash=digest(x)))
    for key,x in unique(data["vivid-paamittarit"],"series_key").items():
        q=x.get("quality",{})
        rows.append(record("vivid-paamittarit",key,x["title"],unit=string(x.get("unit")),group=string(x.get("geography")),theme=string(x.get("theme")),yearBasis=string(x.get("frequency")),coverage={"start":x.get("declared_start"),"end":x.get("declared_end"),"reported":q.get("observation_count"),"basis":"ilmoitettu rajaus, ei tarkastettuja arvoja"},kind="mittarimetatieto",dataClass=string(x.get("data_class")),note=string(x.get("description")),urls=urls(x.get("source_url")),contentHash=digest(x)))
    for key,x in unique(scan["series"],"k").items():
        rows.append(record("muutos-skanneri",key,x["t"],unit=string(x.get("u")),group="",theme=string(x.get("theme") or x.get("lane")),yearBasis="",coverage=years(x,"y0","v"),kind="arvot julkaistu",dataClass="havainnot/arviot erittelemättä",note="Skannerin aikasarjakooste; poikkeama- ja käänneliput eivät ole arvotyyppiä.",urls=[],contentHash=digest(x)))
    for key,x in unique(legacy,"external_id").items():
        rows.append(record("nordic-vanha",key,x.get("name") or key,unit=string(x.get("unit")),group="",theme=string(x.get("category_name")),yearBasis="",coverage={"start":x.get("year_start"),"end":x.get("year_end"),"basis":"vanhan mittariluettelon ilmoitettu rajaus, ei havaintoja"},kind="historiallinen mittarimetatieto",dataClass="ei eritelty",note=("Nimi puuttuu lähteestä; näytetään tunniste. " if not x.get("name") else "")+"Vanhan julkaisun tila: "+string(x.get("status")),urls=[],contentHash=digest(x)))
    rows.sort(key=lambda x:(x["key"],x["source"]))
    groups=defaultdict(list)
    for x in rows: groups[x["key"]].append(x)
    overlaps=[]
    for key,members in sorted(groups.items()):
        if len(members)<2: continue
        exact=[x["id"] for x in members if x.get("sameSnapshotAs")]
        status="sama julkaistu otos" if len(members)==2 and len(exact)==1 else "tarkistettava avainosuma"
        overlaps.append({"key":key,"ids":[x["id"] for x in members],"status":status,"exactMirrors":exact})
    phenomena=[{"id":x["id"],"title":x["title"],"start":x.get("start"),"end":x.get("end"),"kind":x.get("kind"),"status":x.get("status")} for x in unique(neo["phenomena"],"id").values()]
    counts=dict(sorted(Counter(x["source"] for x in rows).items()))
    out={"schema":1,"date":manifest["date"],"sources":list(sources.values()),"stats":{"records":len(rows),"keys":len(groups),"overlapKeys":len(overlaps),"candidateKeys":sum(x["status"]=="tarkistettava avainosuma" for x in overlaps),"verifiedUpstreamMirrors":len(base),"verifiedNordicMirrors":sum(bool(x.get("sameSnapshotAs")) for x in rows),"missingUnit":sum(not x["unit"] for x in rows),"phenomena":len(phenomena),"counts":counts},"records":rows,"overlaps":overlaps,"phenomena":phenomena}
    validate(out)
    return out

def validate(r):
    if r.get("schema")!=1: fail("Invalid registry schema")
    by=unique(r["records"],"id"); sources=unique(r["sources"],"id"); stats=r["stats"]; grouped=defaultdict(set)
    for x in sources.values():
        source_url(x)
        if not re.fullmatch(r"[a-f0-9]{64}",x["contentHash"]): fail("Invalid input checksum")
    for ident,row in by.items():
        if row["source"] not in sources or ident!=row["source"]+":"+row["key"]: fail("Invalid registry id")
        if not re.fullmatch(r"[a-f0-9]{64}",row["contentHash"]): fail("Invalid record checksum")
        grouped[row["key"]].add(ident)
        if row.get("sameSnapshotAs") and (row["sameSnapshotAs"] not in by or by[row["sameSnapshotAs"]]["key"]!=row["key"]): fail("Invalid mirror")
    overlaps=unique(r["overlaps"],"key")
    if set(overlaps)!={k for k,s in grouped.items() if len(s)>1}: fail("Missing overlap")
    for k,o in overlaps.items():
        if set(o["ids"])!=grouped[k]: fail("Invalid overlap")
    if stats["records"]!=len(by) or stats["keys"]!=len(grouped) or stats["phenomena"]!=len(unique(r["phenomena"],"id")) or stats["overlapKeys"]!=len(overlaps) or stats["counts"]!=dict(Counter(x["source"] for x in by.values())): fail("Invalid totals")
    return r
def write_bundle(r,output):
    output.parent.mkdir(parents=True,exist_ok=True)
    records=r["records"]; index={k:v for k,v in r.items() if k!="records"}; index["recordFiles"]=[]
    for i in range(0,len(records),250):
        rows=records[i:i+250]; name=output.stem+"-"+str(i//250+1).zfill(3)+".json"
        payload=(json.dumps(rows,ensure_ascii=False,separators=(",",":"),allow_nan=False)+"\n").encode()
        target=output.parent/name; tmp=target.with_suffix(".tmp"); tmp.write_bytes(payload); tmp.replace(target)
        index["recordFiles"].append({"file":name,"count":len(rows),"sha256":hashlib.sha256(payload).hexdigest()})
    tmp=output.with_suffix(".tmp");tmp.write_text(json.dumps(index,ensure_ascii=False,separators=(",",":"),allow_nan=False)+"\n",encoding="utf-8");tmp.replace(output)
def read_bundle(output):
    index=read(output);rows=[];files=set()
    for part in index["recordFiles"]:
        name=part["file"]
        if not re.fullmatch(re.escape(output.stem)+r"-[0-9]{3}\.json",name) or name in files: fail("Invalid shard name")
        files.add(name); payload=(output.parent/name).read_bytes()
        if hashlib.sha256(payload).hexdigest()!=part["sha256"]: fail("Registry shard checksum mismatch")
        items=json.loads(payload)
        if not isinstance(items,list) or len(items)!=part["count"]: fail("Registry shard count mismatch")
        rows.extend(items)
    return {**index,"records":rows}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument("--manifest",type=Path,default=MANIFEST);p.add_argument("--cache",type=Path);p.add_argument("--output",type=Path,default=OUTPUT);p.add_argument("--check",action="store_true");a=p.parse_args()
    if a.check: r=validate(read_bundle(a.output))
    else:
        mf=read(a.manifest);r=build(mf,load_inputs(mf,a.cache));write_bundle(r,a.output)
    print(json.dumps(r["stats"],ensure_ascii=False))
if __name__=="__main__": main()
