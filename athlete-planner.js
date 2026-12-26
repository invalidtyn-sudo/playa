// Pure workout selection/estimation rules. The exercise catalog remains the source of truth.
const athletePlanner=(()=>{
 const levels=['foundation','beginner','intermediate','advanced'];
 const categories={box:['basis','foot','tech','def','combo','speed','tactic','apparatus','end'],warm:['warm'],cool:['rec']};
 const profiles=[
  {slots:['legs','push','pull','hips','core'],core:['legs','push','core'],circuit:true},
  {slots:['push','pull','shoulders','upper_stability'],core:['push','pull']},
  {slots:['legs','hips','calves','legs'],core:['legs','hips']},
  {slots:['core','core','upper_stability'],core:['core']},
  {slots:['legs','push','pull','hips','core'],core:['legs','push','core']},
  {slots:['cardio','cardio','legs','cardio','core'],core:['cardio'],circuit:true},
  {slots:['coord','coord','core','upper_stability'],core:['coord'],circuit:true},
  {slots:['stance','boxtech','boxdef','boxcombo','boxtech'],core:['stance','boxtech']},
  {slots:['stance','foot','foot','foot'],core:['foot']},
  {slots:['stance','boxspeed','boxtech','boxspeed'],core:['boxspeed']},
  {slots:['warm','warm','warm','warm'],core:['warm'],standalone:true},
  {slots:['cool','cool','cool'],core:['cool'],standalone:true},
  {slots:['push','pull','core','skill','legs'],core:['push','core']},
  {slots:['mob','mob','mob','mob'],core:['mob'],standalone:true},
  {slots:['cool','mob','cool','mob'],core:['cool','mob'],standalone:true},
  {slots:['chest','chest','chest','chest'],core:['chest']},
  {slots:['back','back','upper_stability','back'],core:['back']},
  {slots:['shoulders','shoulders','shoulders'],core:['shoulders']},
  {slots:['arms','arms','arms'],core:['arms']},
  {slots:['hips','hips','hips'],core:['hips']},
  {slots:['legs','push','hips','core','boxpower'],core:['legs','push','core']},
  {slots:['boxend','boxend','foot','boxend'],core:['boxend'],circuit:true},
  {slots:['stance','boxdef','boxdef','boxtech'],core:['boxdef']},
  {slots:['stance','boxcombo','boxcombo','boxtech'],core:['boxcombo']},
  {slots:['foot','coord','stance','coord'],core:['foot'],circuit:true},
  {slots:['cool','mob','cool','mob'],core:['cool'],standalone:true}
 ];
 const groupLabels={legs:'ноги',push:'жимові вправи',pull:'тягові вправи',hips:'сідниці',core:'кор',cardio:'кардіо',coord:'координація',stance:'стійка',boxtech:'техніка',boxdef:'захист',boxcombo:'комбінації',foot:'робота ніг',boxspeed:'швидкість',warm:'розминка',cool:'заминка',mob:'мобільність',chest:'груди',back:'спина',shoulders:'плечі',arms:'руки'};
 const has=(xs,...keys)=>keys.some(k=>xs?.includes(k));
 const coreMuscles=['core','obliques','lower_back','hip_flexors'];
 const isLegacy=x=>!x.id;
 function role(x,r){
  const cat=x.primary_category,sub=x.fitness_subcategory,m=x.primary_muscles||[],t=x.tags||[],j=x.j;
  if(x.key?.startsWith('base-')){
   if(r==='warm')return cat==='basis';
   if(r==='cool')return false;
   if(r==='stance')return cat==='basis';
   if(r==='foot')return cat==='foot';
   if(r==='boxdef')return cat==='def';
   if(r==='boxcombo')return cat==='combo';
   if(r==='boxtech')return has(['basis','foot','def','combo'],cat);
   if(r==='boxspeed')return false;
  }
  if(j!==undefined){
   if(r==='warm'||r==='cool'||r==='cardio')return j===0||j===1;
   if(r==='legs')return j===2||j===7;
   if(r==='hips')return j===4;
   if(r==='calves')return j===7;
   if(r==='push'||r==='chest'||r==='arms')return j===3;
   if(r==='core')return j===5||j===6;
   if(r==='upper_stability')return j===6;
   if(r==='coord')return j===1||j===6;
   if(r==='mob')return j===0;
   if(r==='skill')return j===3||x.key?.startsWith('cal-');
   return false;
  }
  switch(r){
   case 'warm':return cat==='warm';
   case 'cool':return cat==='rec';
   case 'mob':return sub==='mob'||has(['warm','rec'],cat)&&has(t,'mobility');
   case 'cardio':return sub==='cardio'||cat==='end';
   case 'coord':return cat==='coord'||has(t,'coordination','balance');
   case 'stance':return cat==='basis';
   case 'foot':return cat==='foot';
   case 'boxtech':return cat==='tech'||cat==='basis';
   case 'boxdef':return cat==='def';
   case 'boxcombo':return cat==='combo';
   case 'boxspeed':return cat==='speed'||has(t,'speed','punch_speed');
   case 'boxpower':return cat==='power'||cat==='strength'&&has(t,'punch_power_support');
   case 'boxend':return cat==='end'&&has(t,'conditioning','endurance','shadowboxing');
   case 'legs':return has(['legs','weights'],sub)&&has(m,'quads','calves','tibialis');
   case 'hips':return has(m,'glutes','hamstrings')&&has(['legs','weights'],sub);
   case 'calves':return has(m,'calves','tibialis')&&has(['legs','weights'],sub);
   case 'push':return has(['push','weights'],sub)&&has(m,'chest','triceps');
   case 'pull':return (sub==='pull'||sub==='weights'&&has(m,'lats','upper_back','biceps'))&&!x.no_special_equipment;
   case 'upper_stability':return sub==='pull'&&x.no_special_equipment||sub==='core'&&has(m,'lower_back','core');
   case 'core':return sub==='core'||sub==='weights'&&has(m,...coreMuscles);
   case 'skill':return sub==='skill'||has(t,'calisthenics')&&has(['push','pull','core'],sub);
   case 'chest':return has(m,'chest')&&has(['push','weights'],sub);
   case 'back':return has(m,'lats','upper_back','lower_back')&&has(['pull','weights','core'],sub);
   case 'shoulders':return has(m,'delts')&&has(['push','pull','weights'],sub);
   case 'arms':return has(m,'triceps','biceps','forearms')&&has(['push','pull','weights'],sub);
   default:return false;
  }
 }
 function type(x){
  if(x.mode)return x.mode;
  if(x.default_dose?.reps_per_set)return 'reps';
  if(x.j!==undefined)return [2,3,4,5,6,7].includes(x.j)?'reps':'time';
  if(x.fitness_subcategory==='core'&&x.default_dose?.work_seconds||/^bx_strength_00[45]$/.test(x.key)||x.fitness_subcategory==='skill'&&x.default_dose?.work_seconds)return 'hold';
  return categories.box.includes(x.primary_category)&&!x.fitness_subcategory?'round':'time';
 }
 function tasks(d,lookup){
  const expanded=d.items.flatMap((it,i)=>Array.from({length:it.sets},(_,j)=>({...it,i,j})));
  const phase=x=>x.part==='Розминка'?0:x.part==='Заминка'?2:1;
  if(d.circle)expanded.sort((a,b)=>phase(a)-phase(b)||a.j-b.j||a.i-b.i);
  return expanded.flatMap(x=>lookup[x.key]?.default_dose?.per_side&&x.mode!=='reps'?[{...x,side:1,rest:0},{...x,side:2}]:[x]);
 }
 const secondsPerRep=x=>/медлен|повіль|темп 3|темп 4|slow|tempo/i.test(x?.title_ru||x?.name||'')?5:3;
 function duration(d,lookup){
  return tasks(d,lookup).reduce((n,x,i,arr)=>n+(x.mode==='reps'?x.value*(lookup[x.key]?.default_dose?.per_side?2:1)*secondsPerRep(lookup[x.key]):x.value)+(i<arr.length-1?x.rest:0),0);
 }
 function entry(x,p,effort){
  const d=x.default_dose||{},mode=type(x),grade=Math.max(0,Math.min(3,+p.level||0));
  const defaultReps=Number(d.reps_per_set)||8,defaultTime=Number(d.work_seconds)|| (mode==='round'?60:mode==='hold'?20:30);
  // The library supplies upper starting doses; select smaller doses for new or fatigued participants.
  const scale=effort===2?.65:grade<2?.8:1;
  const value=mode==='reps'?Math.max(1,Math.min(defaultReps,Math.round(defaultReps*scale))):Math.max(10,Math.min(defaultTime,Math.round(defaultTime*scale/5)*5));
  const maxSets=Math.min(Number(d.sets)||3,grade<2?2:3,effort===2?1:4);
  const rest=Math.max(Number(d.rest_between_sets_seconds)||0,mode==='reps'?(p.goal===1?75:45):mode==='round'?(p.goal===1?45:30):20,effort===2?60:0);
  return {key:x.key,mode,value,sets:1,rest,maxSets:Math.max(1,maxSets)};
 }
 const plain=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s'’«»–—-]/g,'');
 const prerequisitesMet=(x,mastered=[])=>mastered.includes(x.key)||(!x.prerequisites_ru?.some(s=>!/^Только комфортный диапазон и отсутствие острых симптомов\.?$/i.test(s.trim()))&&!(x.key?.startsWith('base-')&&x.level_group==='advanced'));
 function build({id,title,db,lookup,p,mode,allowed,prior=[],effort,mastered=[]}){
  const template=profiles[id],rules=id===0&&[2,3].includes(p.goal)?{...template,slots:['cardio','legs','push','hips','core','cardio'],core:['cardio','legs','push','core'],circuit:true}:template,d={title,items:[],circle:!!rules?.circuit&&p.goal!==1||p.goal===3&&!!rules&&!rules.standalone&&id<7,context:{...p,gear:[...p.gear],limits:[...p.limits]},mode,notes:[]};
  if(!rules)return d;
  const budget=[600,900,1200,1800,2100,2700,3600][p.time]||900,seen=new Set(),main=[],covered=new Set();
  const pool=db.filter(x=>allowed(x,p)&&prerequisitesMet(x,mastered));
  const prefer=x=>x.id?0:4;
  function pick(r,exclude=seen){
   return pool.filter(x=>role(x,r)&&!exclude.has(x.key)&&!exclude.has(plain(x.name))).sort((a,b)=>{
    const desired=p.level<2?0:p.level;
    const score=x=>prefer(x)+Number(prior.includes(x.key))*6+(Math.abs(levels.indexOf(x.level_group)-desired))*2+(x.no_special_equipment?0:1);
    return score(a)-score(b)||a.key.localeCompare(b.key);
   })[0];
  }
  function remember(x){seen.add(x.key);seen.add(plain(x.name))}
  // Reserve warm-up and cool-down before the main work. Avoid prescribing stretches as strength tasks.
  const warm=[],cool=[];
  if(!rules.standalone){
   for(let i=0;i<2;i++){
    const x=pick('warm');if(!x)break;remember(x);
    const it=entry(x,p,effort);it.part='Розминка';it.rest=10;it.maxSets=1;warm.push(it);
   }
   const x=pick('cool');if(x){remember(x);const it=entry(x,p,effort);it.part='Заминка';it.rest=0;it.maxSets=1;cool.push(it)}
  }
  const compose=()=>{d.items=[...warm,...main,...cool]};
  for(const r of rules.slots){
   const x=pick(r);if(!x)continue;
   const it=entry(x,p,effort);main.push(it);compose();
   if(duration(d,lookup)>budget){main.pop();compose();continue}
   remember(x);covered.add(r);
  }
  // Give a safe, explicit limitation instead of a deceptively labelled full-body/targeted workout.
  if(!main.length||rules.core.some(r=>!covered.has(r)&&r!=='pull')){
   d.items=[];d.notes=['Немає достатньо сумісних вправ для цієї мети. Перевір рівень, навички та інвентар.'];return d;
  }
  for(const r of new Set([...rules.core,...(rules.slots.includes('pull')?['pull']:[])]))if(!covered.has(r)&&groupLabels[r])d.notes.push('Недоступні вправи для цілі: '+groupLabels[r]+'. Обери відповідний інвентар або іншу програму.');
  if(!rules.standalone&&(!warm.length||!cool.length)){d.items=[];d.notes=['Не знайдено сумісної розминки або заминки. Перевір обмеження та інвентар.'];return d;}
  // Gradually fill remaining time; preserve equal circuit rounds and respect each record's dose cap.
  if(!rules.standalone&&effort!==2){
   if(d.circle){
    while(main.every(x=>x.sets<x.maxSets)){
     main.forEach(x=>x.sets++);if(duration(d,lookup)>budget){main.forEach(x=>x.sets--);break}
    }
   }else{
    for(let round=0;round<3;round++)for(const it of main)if(it.sets<it.maxSets){it.sets++;if(duration(d,lookup)>budget)it.sets--}
   }
  }
  compose();
  if(!rules.standalone&&d.items.length&&duration(d,lookup)<budget*.8)d.notes.push('Коротший план за вибраний час: сумісні вправи та безпечне дозування мають пріоритет.');
  d.items=d.items.map(({maxSets,...it})=>it);
  return d;
 }
 return {role,type,tasks,duration,entry,prerequisitesMet,build};
})()
if(typeof module!=='undefined')module.exports=athletePlanner;
