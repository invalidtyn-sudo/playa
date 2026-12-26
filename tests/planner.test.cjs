const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const ctx=vm.createContext({console,structuredClone,Date,boot(){},window:{addEventListener(){}},document:{addEventListener(){}},setInterval(){},localStorage:{getItem(){return null},setItem(){}},location:{protocol:'http:'},today:()=> '2026-12-26',date:s=>new Date(s+'T12:00:00'),pad:n=>String(n).padStart(2,'0'),add:(s,n)=>{const d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}});
function load(name,transform=x=>x){vm.runInContext(transform(fs.readFileSync(path.join(root,name),'utf8')),ctx,{filename:name})}
load('library.js');load('library-import.js');load('fitness-expansion.js');load('app.js');load('fitness-dose.js');load('athlete-planner.js');load('client.js',s=>s.replace('return {browse,dots,slide,renderPage','return {test:{db,lookup,build,catalog,allowed,visible,period,duration,tasks,setMode(v){state.mode=v},setProfile(v){p={...p,...v}},skills(v){state.skills=v},history(v){state.history=v},state:()=>state},browse,dots,slide,renderPage'));
const a=vm.runInContext('athlete.test',ctx),lib=vm.runInContext('boxingLibrary',ctx);
const planner=vm.runInContext('athletePlanner',ctx);
const profile=(level=1,time=1,gear=[],limits=[],goal=0)=>({level,time,gear,limits,goal,dirs:[3],days:[0,2,4]});
assert.equal(lib.exercises.length,482);assert.equal(new Set(lib.exercises.map(x=>x.id)).size,482);
assert.equal(lib.exercises.filter(x=>x.training_domains.includes('fitness')).length,233);
assert.equal(lib.exercises.filter(x=>x.training_domains.includes('boxing')).length,329);
assert.equal(a.db.length,560);assert.equal(new Set(a.db.map(x=>x.key)).size,560);
const byId=Object.fromEntries(lib.exercises.map(x=>[x.id,x]));
assert(byId['bx_strength_001'].training_domains.includes('boxing')&&byId['bx_strength_001'].training_domains.includes('fitness'));
assert(byId['bx_foot_004'].route.length>1);assert(byId['bx_foot_004'].path||byId['bx_foot_004'].route);
for(const x of lib.exercises){
 assert(Array.isArray(x.equipment));assert(Array.isArray(x.prerequisites_ru));assert(x.instructions_ru);
 assert(x.source_ids.every(id=>lib.sources.some(s=>s.id===id)),x.id+' sources');
 if(x.requires_coach||x.contact_policy==='coach_controlled')assert(!x.auto_plan_eligible||!a.allowed(a.lookup[x.id],profile(3,3,lib.equipment_catalog.map(e=>e.id))));
}
const dose=vm.runInContext('fitnessDose',ctx);
const samples=[];
function get(mode,id,q,mastered=[]){a.setMode(mode);a.setProfile(q);a.skills(mastered);return a.build(id,q)}
function show(mode,id,q,mastered=[]){const d=get(mode,id,q,mastered);samples.push({mode,id,title:d.title,time:a.duration(d),notes:d.notes,items:d.items.map(x=>({key:x.key,sets:x.sets,value:x.value,mode:x.mode,rest:x.rest,rir:x.rir}))});return d}
const ordinary=a.lookup['fit-3-2'];const loads=[0,1,2,3].map(level=>dose.prescribe(ordinary,{level,goal:0},{mode:'reps'}));
assert.deepEqual(loads.map(x=>x.value),[10,12,14,16]);assert(loads[3].maxSets>=3&&loads[3].value>8);
assert(dose.prescribe(ordinary,{level:3,goal:3},{mode:'reps'}).value>=20);
assert(dose.prescribe(ordinary,{level:3,goal:1},{mode:'reps'}).rest>=150);
const squat=a.lookup['bx_strength_001'];
assert(dose.prescribe(squat,{level:3,goal:0},{mode:'reps'}).value>dose.prescribe(squat,{level:0,goal:0},{mode:'reps'}).value);
assert(dose.prescribe(squat,{level:3,goal:0,capacity:{bx_strength_001:{reps:5,rir:2}}},{mode:'reps'}).value<=5,'limited capacity is respected');
const plannedOnly=[{records:[{key:'fit-3-2',reps:100,rir:3}],skipped:[]}];
assert.equal(dose.capacityOf(ordinary,{},plannedOnly,2).capacity,null,'planned RIR is not actual evidence');
const actual=[{records:[{key:'fit-3-2',reps:20,actualRir:2}],skipped:[]}];
assert.equal(dose.capacityOf(ordinary,{},actual,2).capacity,22);
const easySession={records:[{key:'fit-3-2',reps:16,value:16,actualRir:4}],skipped:[]};
assert.equal(dose.prescribe(ordinary,{level:3,goal:0},{mode:'reps',history:[easySession]}).value,16,'one easy report does not inflate dose');
assert.equal(dose.prescribe(ordinary,{level:3,goal:0},{mode:'reps',history:[easySession,easySession]}).value,18,'two successful sessions allow 2 rep progression');
const advancedChest=show('fitness',15,profile(3,3,[],[],0));
assert(advancedChest.items.filter(x=>!x.part).some(x=>x.value>=12&&x.sets>=2),'advanced ordinary reps no longer stuck at 3x8');
const full=show('fitness',0,profile());assert(full.items.length>=5,'fullbody no gear');
assert(full.items.some(x=>x.key.startsWith('ft_')||x.key.startsWith('bx_')),'new source library contributes');
const chest=show('fitness',15,profile());assert(chest.items.length>=3,'chest');
assert(chest.items.filter(x=>!x.part).every(x=>planner.role(a.lookup[x.key],'chest')));
const foot=show('boxing',8,profile());assert(foot.items.length>=3,'footwork');
assert(foot.items.some(x=>x.key==='bx_foot_001'||x.key==='bx_foot_002'));
const box=show('boxing',7,profile());assert(box.items.length>=3,'boxing');
const speed=show('boxing',9,profile());assert(speed.items.length>=3,'speed');
const gear=lib.equipment_catalog.map(x=>x.id),mastered=lib.exercises.map(x=>x.id);
const advanced=show('fitness',4,profile(3,3,gear,[],1),mastered);assert(advanced.items.length>=4,'advanced');
assert(advanced.items.some(x=>a.lookup[x.key].level_group==='advanced'||a.lookup[x.key].level_group==='intermediate'));
const back=show('fitness',16,profile(2,3,gear),mastered);assert(back.items.length>=3,'back');
assert(back.items.filter(x=>!x.part).some(x=>planner.role(a.lookup[x.key],'back')));
const pwr=show('boxing',20,profile(2,3,['exercise_mat'],[],1),mastered);assert(pwr.items.length>=3,'boxing strength');
let checked=0,nonempty=0,used=new Set(),prereqExcluded=0;
const modes=[['fitness',[0,1,2,3,4,5,6,10,11,12,13,14,15,16,17,18,19,26,27,28,29,30]],['boxing',[7,8,9,20,21,22,23,24,25]]];
if(!process.env.QUICK_TEST) for(const [mode,ids] of modes)for(const id of ids)for(let level=0;level<4;level++)for(let time=0;time<7;time++)for(const inventory of [[],['exercise_mat','safe_wall'],gear])for(const limits of [[],[0],[1],[2],[3],[4]])for(const mastery of [[],mastered]){
 const q=profile(level,time,inventory,limits,level%7),d=get(mode,id,q,mastery);checked++;
 if(!d.items.length)continue;nonempty++;
 assert(a.duration(d)<=[600,900,1200,1800,2100,2700,3600][time],JSON.stringify({mode,id,level,time,limits,duration:a.duration(d)}));
 assert.equal(new Set(d.items.map(x=>x.key)).size,d.items.length,'plan should not repeat same ID');
 for(const it of d.items){const x=a.lookup[it.key];assert(x,'known ID');assert(a.visible(x));assert(a.allowed(x,q),'allowed');assert(!x.requires_coach&&x.auto_plan_eligible&&['none','equipment_only'].includes(x.contact_policy));assert(it.sets>=1&&it.value>=1);assert(planner.prerequisitesMet(x,mastery));used.add(it.key)}
 const ts=a.tasks(d);
 if(d.circle){let previous=-1;for(const t of ts){const phase=t.part==='Розминка'?0:t.part==='Заминка'?2:1;assert(phase>=previous);previous=phase}}
}
if(!process.env.QUICK_TEST)assert(used.size>100,'more than hardcoded handful of exercises considered');
a.setMode('fitness');assert(!a.allowed(a.lookup['fit-3-2'],profile(3,1,[],[2])),'floor pushups are blocked by floor restriction');assert(a.allowed(a.lookup['bx_strength_002'],profile()),'incline requires ordinary stable wall; the plan labels wall use');assert(a.allowed(a.lookup['bx_strength_002'],profile(1,1,['safe_wall'])),'wall satisfies alternative');assert(show('fitness',0,profile(1,2,[],[],3)).items.some(x=>!x.part&&planner.role(a.lookup[x.key],'cardio')),'goal changes composition');
const d={items:[{key:'ft_strength_006',mode:'reps',sets:2,value:6,rest:30},{key:'bx_strength_005',mode:'hold',sets:1,value:20,rest:0}],circle:false};
assert.equal(a.tasks(d).filter(x=>x.side).length,2);
assert(a.duration(d)>=2*6*2*3+40+60);
assert(a.period(d).startsWith('≈ '));
console.log(JSON.stringify({checked,nonempty,uniqueSelected:used.size,samples},null,2));
