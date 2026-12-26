// Healthy-adult, editorial starting prescriptions; not a clinical safety guarantee.
// ACSM 2026 https://pubmed.ncbi.nlm.nih.gov/41843416/
// ACSM 2009 https://pubmed.ncbi.nlm.nih.gov/19204579/
// RIR evidence https://pubmed.ncbi.nlm.nih.gov/38970765/
// WHO activity guidance https://www.who.int/europe/news-room/fact-sheets/item/physical-activity
const fitnessDose=(()=>{
 const levels=['foundation','beginner','intermediate','advanced'];
 const number=(v,f=0)=>v!==null&&v!==''&&Number.isFinite(+v)?+v:f;
 const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
 const tier=v=>levels.includes(v)?levels.indexOf(v):clamp(Math.round(number(v)),0,3);
 const has=(xs,...keys)=>keys.some(k=>xs?.includes(k));
 // [min repetitions, max repetitions, default repetitions, sets, rest seconds, target RIR]
 const reps=[
  [[8,12,10,2,60,4],[8,15,12,2,75,3],[10,18,14,3,90,3],[12,20,16,3,90,2]], // General
  [[6,10,8,2,90,4],[8,12,10,2,120,3],[5,10,8,3,150,3],[4,8,6,3,180,2]], // Strength; harder variant when appropriate
  [[8,12,10,2,45,4],[10,15,12,2,45,3],[12,20,15,3,45,3],[15,25,20,3,45,3]], // General conditioning
  [[10,12,10,2,45,4],[12,15,12,2,45,3],[15,20,16,3,60,3],[20,30,22,3,60,3]], // Endurance
  [[4,8,6,2,60,4],[4,8,6,2,60,4],[4,10,8,2,75,4],[4,10,8,3,90,3]], // Skill
  [[4,8,6,1,60,5],[4,8,6,1,60,5],[6,10,8,1,60,5],[6,10,8,1,60,5]], // Recovery
  [[8,12,10,2,90,4],[8,15,12,2,90,3],[8,15,12,3,120,2],[8,20,15,3,120,2]] // Hypertrophy
 ];
 const idOf=x=>x.key||x.id;
 function mastery(x,mastered){
  const k=idOf(x);return mastered===true||Array.isArray(mastered)&&mastered.some(v=>v===k||v===x.id)||mastered instanceof Set&&(mastered.has(k)||mastered.has(x.id));
 }
 function capacityOf(x,p,history,rir){
  const k=idOf(x), families=x.family_ids||[];
  // Family-level capacity is valid only if it names this exact variation.
  const raw=p.capacity?.[k]??p.capacity?.[x.id]??families.map(f=>p.capacity?.[f]).find(v=>v&&typeof v==='object'&&(v.key===k||v.id===x.id));
  const observed=v=>{
   if(typeof v==='number')return v>=1?v+2:null; // capacity questionnaire asks clean reps with ~2 RIR
   if(!v||typeof v!=='object'||v.pain||v.form===false||v.skipped)return null;
   const n=number(v.reps??v.value??v.completedReps??v.repetitions,NaN);
   const r=number(v.actualRir??v.rir,NaN);
   return n>=1&&r>=0&&r<=8?n+r:null;
  };
  const matches=h=>h?.key===k||h?.exerciseId===k||!!(x.id&&(h?.id===x.id||h?.key===x.id||h?.exerciseId===x.id));
  const records=Array.isArray(history)?history.slice(-24).flatMap(h=>{
   if(Array.isArray(h?.records)){
    const all=h.records.filter(matches).map(r=>{
     const observation={...r};
     // The planned RIR is not an observation. Only the user's explicit actualRir counts.
     delete observation.rir;
     if(x.default_dose?.per_side&&Number.isFinite(+observation.reps))observation.reps=Math.floor(+observation.reps/2);
     return observation;
    });
    if(h.skipped?.some(v=>matches(typeof v==='string'?{key:v}:v)))return [...all,{key:k,skipped:true}];
    return all;
   }
   return matches(h)?[h]:[];
  }):history?.[k]??history?.[x.id];
  const previous=Array.isArray(records)?records:records?[records]:[];
  // Most recent valid observed set wins. Sets of the same workout should be
  // ordered chronologically; a last set is conservative for repeat performance.
  const estimates=previous.slice(-8).map(observed).filter(n=>n!==null);
  const cap=observed(raw);
  const last=previous[previous.length-1];
  const sessions=Array.isArray(history)?history.filter(h=>h?.records?.some(matches)).slice(-2):[];
  const successful=sessions.filter(h=>{
   const selected=h.records.filter(matches);
   if(h.skipped?.some(v=>matches(typeof v==='string'?{key:v}:v)))return false;
   return selected.length>=1&&selected.every(v=>{
    const reps=number(v.reps,0)/(x.default_dose?.per_side?2:1);
    return reps>=number(v.value,Infinity)&&number(v.actualRir,-1)>=rir&&v.form!==false&&!v.pain;
   });
  }).length;
  const lastObserved=[...previous].reverse().find(v=>observed(v)!==null&&Number.isFinite(+v.value)&&+v.value>0);
  return {capacity:estimates.length?estimates[estimates.length-1]:cap,lastTarget:lastObserved?+lastObserved.value:null,successfulSessions:successful,adverse:!!(last&&(last.pain||last.form===false||last.skipped||last.actualRir===0||last.rir===0||last.completed===false))};
 }
 function prescribe(x={},p={},opt={}){
  const goal=clamp(Math.round(number(p.goal)),0,6),grade=tier(p.level),d=x.default_dose||{};
  const mode=opt.mode||x.mode||(d.reps_per_set?'reps':'time'),phase=String(opt.phase||'').toLowerCase();
  const sub=x.fitness_subcategory,cat=x.primary_category,t=x.tags||[];
  const seed=Math.max(1,Math.round(number(d.reps_per_set,8))),time=Math.max(5,Math.round(number(d.work_seconds,mode==='round'?60:mode==='hold'?20:30)));
  const easy=opt.effort===2, warm=/warm|розмин|размин/.test(phase)||cat==='warm',cool=/cool|замин/.test(phase)||cat==='rec';
  const mobility=warm||cool||sub==='mob'||has(t,'mobility','stretching')&&goal===5;
  const power=cat==='power'||has(t,'plyometric','plyometrics','explosive','explosiveness','power','punch_power')||/прыж|стриб|jump|explosive|плиометр/i.test(x.title_ru||x.name||'')&&sub!=='cardio';
  const loadProfile=String(x.load_profile||'').toLowerCase();
  const skilled=loadProfile==='skill'||sub==='skill'||x.requires_coach||x.auto_plan_eligible===false;
  const title=[x.title_ru,x.title_uk,x.title_en,x.name].filter(Boolean).join(' ');
  const demandingName=/лучник|лучниц|archer|одной рукой|одн(ією|ою) рук|one.arm|single.arm|пистолет|пістолет|pistol|стойка на руках|стійк[аи] на руках|handstand|muscle.up|выход силой|вихід силою|planche|планш|front lever|передн(ий|ій) вис|back lever|l.sit|угол(ок|ком)|куточ|pike push|брус| dips?|с ногами на опоре|з ногами на опорі|decline|взрывн|вибухов|explosive|clap push/i.test(title);
  // Athlete grade and movement grade are distinct. Legacy standard movements can
  // be marked intermediate/advanced merely because earlier cards used harder doses.
  const ordinaryName=x.key==='fit-3-2'||/отжиман|віджиман|push.up|присед|присід|squat|выпад|випад|lunge|тяга|row|ягодичн|сідничн|bridge|подъ.м на носки|підйом на носки|calf raise/i.test(title)&&!demandingName;
  const difficult=skilled||loadProfile==='demanding'||loadProfile==='complex'||(loadProfile!=='ordinary'&&!ordinaryName&&(demandingName||tier(x.level_group)>=2));
  const mastered=mastery(x,opt.mastered);
  const calculated=(value,maxSets,targetSets,rest,rir,repRange,note='')=>({value,maxSets,targetSets,rest,rir,repRange,note});
  if(mobility){
   // Warm-ups are prescribed once, low exertion, never inflated by the athlete tier.
   const val=mode==='reps'?clamp(seed,4,12):clamp(time,10,warm||cool?45:60);
   return calculated(val,warm||cool||easy?1:2,1,warm?10:cool?0:20,null,mode==='reps'?[4,12]:null,'Комфортна амплітуда, без силового навантаження.');
  }
  if(mode==='round'){
   // Boxing retains its card-defined duration; this is not a fitness rep progression.
   const value=clamp(Math.round(time*(easy?.65:grade<2?.8:1)/5)*5,10,time);
   const sets=easy?1:Math.max(1,Math.min(number(d.sets,3),grade<2?2:3));
   return calculated(value,sets,sets,Math.max(number(d.rest_between_sets_seconds,0),easy?60:goal===1?45:30),null,null,'');
  }
  if(mode==='reps'){
   let [lo,hi,val,sets,rest,rir]=reps[goal][grade];
   let note='';
   // Highly skilled/power drills are short, quality-first, never ordinary rep scaling.
   if(loadProfile==='activation'){lo=6;hi=12;val=clamp(seed,lo,hi);sets=Math.min(sets,2);rir=4;rest=60;note='Легка активація, не заміна повноцінної тяги.';}
   else if(power){lo=3;hi=6;val=clamp(seed,lo,hi);sets=Math.min(sets,3);rest=Math.max(rest,120);rir=4;note='Зупини підхід, якщо падає швидкість або погіршується техніка.';}
   else if(skilled){lo=Math.max(1,Math.min(seed,3));hi=Math.max(lo,Math.min(seed,8));val=hi;sets=Math.min(sets,mastered?3:2);rest=Math.max(rest,90);rir=4;note='Тільки освоєна вправа, не до відмови.';}
   else if(difficult){
    // Harder exercise selection need not imply more repetitions.
    lo=Math.max(2,Math.min(lo,seed));hi=Math.max(lo,Math.min(hi,seed+(mastered?3:1)));
    val=clamp(val,lo,hi);rest=Math.max(rest,90);
   }else if(goal===1&&grade>=2){
    // Ordinary movement might be too light for high-level strength; use moderate
    // practice reps until a specific capacity estimate or a harder variation is available.
    lo=8;hi=12;val=grade===3?12:10;
    note='Якщо залишаються понад 3 повторення, обери складніший освоєний варіант.';
   }
   const info=capacityOf(x,p,opt.history,rir),capacity=info.capacity;
   if(capacity!==null&&!power&&!skilled){
    const proposed=Math.floor(capacity-rir);
    // Never exceed observed estimated capacity minus reserve, even if below range.
    if(proposed<1){val=1;sets=1;note='Потрібен легший варіант: поточна вправа надто важка.';}
    else if(proposed<lo){val=proposed;sets=Math.min(sets,2);note='Краще легший варіант, щоб зберегти запас повторень.';}
    else if(proposed>hi&&goal===1){val=hi;note='Цей варіант надто легкий для сили; обери складніший освоєний.';}
    else val=clamp(proposed,lo,hi);
    if(info.lastTarget!==null&&val>info.lastTarget){
     // No automatic jump from a single unusually easy set. A confirmed repeat
     // of the target allows a small increment; explicit unknowns stay unknown.
     val=Math.min(val,info.lastTarget+(info.successfulSessions>=2?2:0));
    }
   }
   if(easy||info.adverse||goal===5){val=Math.max(1,Math.floor(val*(info.adverse?.70:.75)));sets=1;rir=Math.max(rir,4);rest=Math.max(rest,60);if(info.adverse)note='Зменш навантаження або обери легший варіант. При болю припини вправу.';}
   if(grade===3&&[0,3,6].includes(goal)&&!easy&&!info.adverse&&!power&&!skilled&&info.successfulSessions>=2&&info.lastTarget>=hi&&val>=hi)sets=Math.min(4,sets+1);
   const cap=sets; // 2–3 ordinary working sets; 4 only after repeated evidence.
   return calculated(val,cap,cap,rest,rir,[lo,hi],note);
  }
  // Timed holds, cardio and intervals are distinct; reserve means RIR is inapplicable.
  const hold=mode==='hold', cardio=sub==='cardio'||cat==='end'||x.j===1;
  let val,sets,rest,note='';
  if(hold){
   val=[20,25,35,45][grade];sets=[2,2,3,3][grade];rest=[45,60,60,75][grade];
   if(skilled||difficult){val=Math.min(val,time+(mastered?5:0));sets=Math.min(sets,mastered?3:2);}
   if(goal===1){val=Math.min(val,35);rest=Math.max(rest,90);}
   if(goal===5||goal===4){val=Math.min(val,20);sets=Math.min(sets,2);}
   note='Завершуй утримання до втрати положення або затримки дихання.';
  }else if(power||skilled){
   val=Math.min(time,20);sets=2;rest=90;note='Короткі якісні підходи, не до виснаження.';
  }else if(cardio){
   val=(goal===2||goal===3?[20,30,40,45]:[20,25,30,40])[grade];sets=[2,2,3,3][grade];rest=[40,35,30,30][grade];
   note='Темп контрольований; поступово збільшуй час, не до максимального виснаження.';
  }else{
   val=[20,25,30,40][grade];sets=[2,2,3,3][grade];rest=45;
   if(difficult)val=Math.min(val,time+(mastered?5:0));
  }
  if(easy||goal===5){val=Math.max(5,Math.round(val*.65/5)*5);sets=1;rest=Math.max(rest,45);}
  return calculated(val,sets,sets,rest,null,null,note);
 }
 return {prescribe,capacityOf,tier};
})();
if(typeof module!=='undefined')module.exports=fitnessDose;
