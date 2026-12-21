import { mkdir, writeFile, rename, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
// Public statistic_* tables in the verified Turso archive (not the indicator_* full catalogue).
export const DEFAULT_URL="https://murrosmatriisi-tilastomuuttujat.aws-eu-north-1.turso.io";
export const SQL=[
 "SELECT code,title,group_name,unit,description,source,source_url,decimals,sort_order FROM public__statistic_series WHERE published=1 ORDER BY sort_order,code",
 "SELECT v.series_code,v.year,v.value,v.note FROM public__statistic_values v JOIN public__statistic_series s ON s.code=v.series_code WHERE s.published=1 ORDER BY v.series_code,v.year"
];
export function decode(result){if(!Array.isArray(result?.cols)||!Array.isArray(result?.rows))throw Error("Virheellinen Turso-vastaus.");return result.rows.map(row=>{if(row.length!==result.cols.length)throw Error("Virheellinen sarakemäärä.");return Object.fromEntries(row.map((cell,i)=>{if(!["null","integer","float","text"].includes(cell.type))throw Error("Tuntematon arvotyyppi.");return [result.cols[i].name,cell.type==="null"?null:cell.value]}))})}
export async function readTurso({fetcher=fetch,url=DEFAULT_URL,token}={}){
 if(!token)throw Error("TURSO_AUTH_TOKEN puuttuu TTT-repositorion Actions-salaisuuksista.");
 const u=new URL(url.replace(/^libsql:/,"https:"));if(u.protocol!=="https:"||!u.hostname.endsWith(".turso.io")||u.username||u.password||u.search||u.hash||u.pathname!=="/")throw Error("Virheellinen Turso-osoite.");
 const statements=["BEGIN",...SQL,"COMMIT"];const requests=[...statements.map(sql=>({type:"execute",stmt:{sql,args:[]}})),{type:"close"}];
 const response=await fetcher(new URL("/v2/pipeline",u),{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({requests}),redirect:"error",signal:AbortSignal.timeout(60000)});
 if(!response.ok)throw Error("Turso-vienti epäonnistui (HTTP "+response.status+").");
 const data=await response.json();if(!Array.isArray(data.results)||data.results.length!==requests.length||data.results.some(r=>r.type!=="ok"))throw Error("Turso-luku epäonnistui; aiempi julkaisu säilytetään.");
 return [decode(data.results[1].response.result),decode(data.results[2].response.result)];
}
const clean=v=>v==null||String(v).trim()===""?null:String(v).trim();
const num=(v,field)=>{if(v===null||v===undefined||String(v).trim()===""||!Number.isFinite(Number(v)))throw Error("Virheellinen numero: "+field);return Number(v)};
export function buildExport(seriesRows,valueRows,generatedAt=new Date().toISOString()){
 if(!seriesRows.length||!valueRows.length)throw Error("Tyhjä Turso-vienti. Aiempi julkaisu säilytetään.");
 const codes=new Set(),byCode=new Map(),seen=new Set();for(const s of seriesRows){if(!/^[A-Z0-9_]+$/.test(s.code)||!clean(s.title)||codes.has(s.code))throw Error("Virheellinen tai toistuva sarjatunnus.");codes.add(s.code);byCode.set(s.code,[])}
 for(const row of valueRows){if(!codes.has(row.series_code))throw Error("Puuttuva sarjaviite.");const year=num(row.year,"year"),value=num(row.value,"value"),key=row.series_code+":"+year;if(!Number.isInteger(year)||seen.has(key))throw Error("Virheellinen tai toistuva vuosi.");seen.add(key);byCode.get(row.series_code).push({year,value,value_raw:String(row.value),...(clean(row.note)?{note:clean(row.note)}:{})})}
 const series=seriesRows.map(s=>Object.fromEntries(Object.entries({code:s.code,title:clean(s.title),group:clean(s.group_name),unit:clean(s.unit),description:clean(s.description),source:clean(s.source),source_url:clean(s.source_url),decimals:Number(s.decimals??1),sort_order:Number(s.sort_order??0),values:byCode.get(s.code).sort((a,b)=>a.year-b.year)}).filter(([,v])=>v!==null)));
 return {meta:{id:"tilastomuuttujat",title:"Suomen rakennemuutosten atlaksen tilastomuuttujat",schema_version:1,generated_at:generatedAt,source:"Turso",source_tables:["public__statistic_series","public__statistic_values"],count:series.length,series_count:series.length,value_count:valueRows.length},series};
}
export async function main(){const output=path.resolve(process.env.ATLAS_STATISTICS_OUTPUT??path.join("atlas","tilastomuuttujat.json"));const [series,values]=await readTurso({url:process.env.TURSO_DATABASE_URL||DEFAULT_URL,token:process.env.TURSO_AUTH_TOKEN});const data=buildExport(series,values);await mkdir(path.dirname(output),{recursive:true});const temp=output+".tmp";try{await writeFile(temp,JSON.stringify(data,null,2)+"\n","utf8");await rename(temp,output)}finally{await rm(temp,{force:true})}console.log("Turso-vienti valmis:",data.meta.series_count,"sarjaa,",data.meta.value_count,"arvoa");}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href)main().catch(e=>{console.error("Tilastovienti epäonnistui:",e.message);process.exitCode=1});
