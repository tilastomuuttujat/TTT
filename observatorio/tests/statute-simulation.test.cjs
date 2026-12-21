const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'murrosmatriisi-saadossimulaattori-v6.html','utf8');
assert(!html.includes('supabase.co'));
const app=html.match(/<script>([\s\S]*?)<\/script>/)[1].replace(/\bload\(\);\s*$/,'');
const env=vm.createContext({console,URLSearchParams,location:{hash:'#f=2025'},document:{getElementById:()=>null}});
vm.runInContext(app,env);
vm.runInContext(`
const fixture = {schema:1,model:'statute_sim_v1',source:'Turso',
levers:[{lever_key:'test',title:'Test'}],effects:[{lever_key:'test',series_key:ORDER[0],effect_direction:1,favorable_direction:1,relative_strength:.5,implementation_coefficient:.5,lag_min_years:0,lag_max_years:2,persistence_years:5}],
normalization:ORDER.map(series_key=>({series_key,favorable_direction:1,lower_anchor:0,upper_anchor:100})),
baselines:ORDER.flatMap(series_key=>YEARS.map(year=>({series_key,year,score_0_100:50,value_kind:'projected'}))),indicator_series:[],indicator_values:[]};
validateSnapshot(fixture);
levers=fixture.levers;effects=fixture.effects;baselines=fixture.baselines;norms=Object.fromEntries(ORDER.map(k=>[k,1]));values={test:0};
readState();calculate();
if(focusYear!==2025||mapYear!==2025||pathEnd!==2025||composite.length!==26||composite[0].base!==50)throw Error('2025 link or baseline failed');
values.test=100;calculate();
if(!composite.some(p=>p.scen!==p.base))throw Error('effect calculation failed');
location.hash='#f=invalid';readState();if(!Number.isFinite(focusYear))throw Error('invalid focus');
`,env);
assert.throws(()=>vm.runInContext('validateSnapshot({...fixture,baselines:fixture.baselines.slice(1)})',env),/Puutteellinen/);
console.log('PASS: Turso snapshot validation, 2025 deep link, baseline coverage and simulated effects');
