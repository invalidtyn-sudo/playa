// Athlete workspace. Retain the coach data and the original training library.
const athlete=(()=>{
 const key='tatami.personal.1', levels=['foundation','beginner','intermediate','advanced'],grade=['База','Початковий','Середній','Високий']
 const sports=['Бокс','Власна вага','Калістеніка','Функціональний','Кардіо','Мобільність','Відновлення']
 const goals=['Загальна форма','Сила','Схуднення','Витривалість','Техніка','Відновлення','М’язова маса']
 const programs=['Усе тіло','Верх тіла','Ноги','Прес','Сила','Витривалість','Координація','Техніка боксу','Робота ніг','Швидкість','Розминка','Заминка','Калістеніка','Мобільність','Відновлення','Груди','Спина','Плечі','Руки','Сідниці','Силова підготовка','Витривалість боксера','Захист','Комбінації','Координація боксу','Відновлення боксера','Біцепс','Трицепс','Литки','Задня поверхня стегна','Схуднення · кондиційне']
 const groups=['Хода','Кроки','Ноги','Жим','Сідниці','Прес','Баланс','Стопи']
 const muscles=['Стегна, литки','Стегна, сідниці','Стегна, сідниці','Груди, трицепс','Сідниці, задня поверхня стегна','М’язи живота','Спина, м’язи живота','Литки, стегна']
 const mistakes=['Не відхиляйся назад','Уникай різкого гальмування','Не зводь коліна всередину','Не прогинай поперек','Не закидай таз надто високо','Не відривай поперек від підлоги','Не розвертай таз убік','Не завалюй стопу назовні']
 const equip=Object.fromEntries(boxingLibrary.equipment_catalog.map(x=>[x.id,x.title_uk]))
 const cats=Object.fromEntries(boxingLibrary.categories.map(x=>[x.id,x.title_uk]))
 const extra=drillGroups.flatMap((g,j)=>g.slice(0,8).map((x,i)=>{
  const [title_ru,instructions_ru]=x.split('|')
  return {...drillGuides[title_ru],title_ru,instructions_ru,primary_category:['basis','foot','def','combo','end'][j],level_group:i<5?'beginner':'advanced',eligible_levels:levels.slice(i<5?1:3),equipment:[],training_mode:'solo',contact_policy:'none',auto_plan_eligible:true}
 }))
 const db=[...boxingLibrary.exercises,...extra].map((x,index)=>({...x,index,key:x.id||'base-'+x.title_ru,group:cats[x.primary_category],name:x.title_ru,hint:x.instructions_ru||x.route[0]}))
 const fit=Object.values(fitMoves).map((set,j)=>set.map((v,i)=>{
  const [name,hint]=v.split('|'),lv=[0,1,2,3][i]
  const x={key:'fit-'+j+'-'+i,name,hint,load_profile:j===3&&i===3?'demanding':'ordinary',group:groups[j],j,i,level_group:levels[lv],eligible_levels:levels.slice(Math.max(1,lv)),equipment:j===3&&i<2?['safe_wall']:[],training_mode:'solo',contact_policy:'none',auto_plan_eligible:true}
  db.push(x);return x
 }))
 const calData=[
 ['Віджимання з колін','Долоні трохи ширше плечей, опора на коліна. Опускай груди й таз разом, розігни руки без ривка.',3,0,'reps'],
 ['Планка з колін','Лікті під плечима, коліна на підлозі. Утримуй пряму лінію від голови до колін. Дихай вільно.',5,0,'hold'],
 ['Упор на прямих руках','Долоні під плечима. Витягни ноги назад, опора на носки. Утримуй таз на лінії з плечима й п’ятами.',5,1,'hold'],
 ['Дотик до плеча в упорі','З упору на прямих руках розстав стопи трохи ширше. Торкнись протилежного плеча, поверни долоню на підлогу. Чергуй руки.',5,2,'reps'],
 ['Вузькі віджимання','З упору на долонях на ширині плечей зігни руки, ведучи лікті вздовж тулуба. Відтиснись усім корпусом.',3,3,'reps'],
 ['Статичний присід біля стіни','Притули спину до стіни, стопи трохи попереду. Неглибоко присядь, утримуй положення без затримки дихання. Плавно підведись.',2,1,'hold']]
 const cal=calData.map(([name,hint,j,i,mode],n)=>{
  const x={key:'cal-'+n,name,hint,j,i,mode,load_profile:'ordinary',group:'Калістеніка',level_group:levels[i],eligible_levels:levels.slice(Math.max(1,i)),equipment:n===5?['safe_wall']:[],training_mode:'solo',contact_policy:'none',auto_plan_eligible:true}
  db.push(x);return x
 })
 const lookup=Object.fromEntries(db.map(x=>[x.key,x]))
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}}
 let state={fav:[],saved:[],history:[],skills:[],...read()},p=state.profile||{dirs:[0],days:[0,2,4],level:1,gear:[],limits:[],goal:0,time:1},run=state.run,plan,tab=0,screen='',filter={},month=today().slice(0,7),interval
 state.mode??=p.dirs.includes(0)?'boxing':'fitness'
 const boxing=()=>state.mode==='boxing'
 const boxingPrograms=[7,8,9,20,21,22,23,24,25]
 const legacyIsBox=x=>!!x&&(x.key.startsWith('base-')||['basis','foot','tech','def','combo','speed','tactic','apparatus','partner'].includes(x.primary_category)||
 /^bx_(power_01[01]|warm_006|end_(002|006|007|008|010|011|015|016|017|019|020|021)|coord_(015|016|020|022|023|025|026))$/.test(x.key))
 const visible=x=>!!x&&(Array.isArray(x.training_domains)?x.training_domains.includes(state.mode):legacyIsBox(x)===boxing())
 const optionalGear=(x,k)=>['exercise_mat','safe_wall'].includes(k)&&x?.no_special_equipment===true
 const neededGear=x=>x.equipment.filter(k=>!optionalGear(x,k))
 const hasGear=(x,q)=>neededGear(x).every(k=>q.gear.includes(k))&&(!x.equipment_any_of?.length||x.equipment_any_of.some(k=>q.gear.includes(k)||optionalGear(x,k)))
 const freeGear=x=>!neededGear(x).length&&(!x.equipment_any_of?.length||x.equipment_any_of.some(k=>optionalGear(x,k)))
 // Hide confirmed same-movement legacy aliases only when they are not in the user's existing favorites or skills.
 const aliases={'fit-3-0':'ft_strength_001','cal-0':'ft_strength_002','cal-4':'ft_strength_003','fit-4-0':'bx_strength_003','cal-2':'ft_strength_063','base-Бічний крок':'bx_foot_002','fit-3-2':'bx_strength_016'}
 const legacyUsed=x=>state.fav.includes(x.key)||state.skills.includes(x.key)
 const listed=(x,q=p)=>visible(x)&&(!aliases[x.key]||!visible(lookup[aliases[x.key]])||legacyUsed(x)||x.key==='fit-3-2'&&!allowed(lookup[aliases[x.key]],q))
 const catalog=(q=p)=>db.filter(x=>listed(x,q))
 const directions=()=>boxing()?[0]:p.dirs.some(Boolean)?p.dirs.filter(Boolean):[3]
 const inMode=v=>v.mode?v.mode===state.mode:(v.records||v.items).some(x=>legacyIsBox(lookup[x.key]))===boxing()
 const logs=()=>state.history.filter(inMode)
 const badges=()=>state.skills.filter(k=>visible(lookup[k]))
 function switchMode(mode){
  if(mode===state.mode)return
  if(run)return warn('Заверши активне тренування перед зміною режиму.')
  state.mode=mode;filter={};plan=null;save();go(4)
 }
 function modePicker(){
  return '<div role="group" aria-label="Режим тренувань" class="ptGrid">'+['boxing','fitness'].map((m,i)=>'<button aria-pressed="'+(state.mode===m)+'" class="'+(state.mode===m?'ptOn':'')+'" onclick="athlete.switchMode(\''+m+'\')">'+(i?'Фітнес':'Бокс')+'</button>').join('')+'</div>'
 }
 const save=()=>{state.run=run;state.profile=p;try{localStorage.setItem(key,JSON.stringify(state));return true}catch{warn('Не вдалося зберегти. Перевір вільне місце на пристрої.');return false}}
 const b=(title,act,c='')=>btn(title,'athlete.'+act,c)
 const tile=(title,body)=>'<section class="ptTile">'+(title?'<h3>'+title+'</h3>':'')+body+'</section>'
 const row=(title,val='')=>'<div class="ptRow"><b>'+title+'</b><small>'+val+'</small></div>'
 const format=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60))
 const level=x=>grade[levels.indexOf(x.level_group)]
 const kit=x=>[...x.equipment.map(k=>(equip[k]||k)+(optionalGear(x,k)?(k==='safe_wall'?' (стійка стіна)':' (рівна підлога або килимок)'):'')),...(x.equipment_any_of?.length?[x.equipment_any_of.map(k=>equip[k]||k).join(' або ')]:[])].join(', ')||'Без інвентарю'
 const select=(name,list,v)=>'<select aria-label="'+esc(({goal:'Ціль',time:'Час',level:'Рівень',cat:'Категорія',lv:'Рівень вправи'})[name])+'" name="'+name+'">'+list.map((t,i)=>'<option value="'+i+'" '+(i==v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'
 const checks=(name,list,vs)=>'<div class="ptGrid">'+list.map((s,i)=>'<label><input type="checkbox" name="'+name+'" value="'+i+'" '+(vs.includes(i)?'checked':'')+'><span>'+esc(s)+'</span></label>').join('')+'</div>'
 const days=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'], kits=Object.keys(equip)
 const limits=['Без стрибків','Без опори на руки','Без вправ на підлозі','Без присідань та випадів','Без ударів']
 const capacityFields=[['push','Віджимання від підлоги',['bx_strength_016','fit-3-2']],['squat','Присідання з власною вагою',['bx_strength_001']],['pull','Підтягування звичайним хватом',['bx_strength_015']]];
 function capacityForm(q){
  return '<details><summary>Моя поточна форма (необов’язково)</summary><p>Якщо знаєш: скільки чистих повторів можеш зробити без болю, залишивши приблизно 2 повтори в запасі. Не треба тестувати максимум. Порожнє поле = автоматичний підбір.</p>'+
   capacityFields.map(([k,label,ids])=>'<label>'+label+'<input type="number" inputmode="numeric" min="1" max="100" name="cap_'+k+'" placeholder="Не знаю" value="'+esc(q.capacity?.[ids[0]]?.reps??(typeof q.capacity?.[ids[0]]==='number'?q.capacity[ids[0]]:''))+'"></label>').join('')+'</details>'
 }
 function readCapacity(f,prior={}){
  const result={...prior};
  for(const [k,,ids] of capacityFields){
   if(!f.has('cap_'+k))continue;
   const n=+f.get('cap_'+k);
   for(const id of ids){if(Number.isInteger(n)&&n>=1&&n<=100)result[id]={reps:n,rir:2};else delete result[id]}
  }
  return result;
 }
 const masteredCache=new WeakMap();
 const masteredFor=q=>{const c=masteredCache.get(q);if(c?.skills===state.skills&&c?.capacity===q.capacity&&c?.history===state.history&&c?.historyLength===state.history.length)return c.ids;const verified=state.history.slice(-30).flatMap(h=>(h.records||[]).filter(v=>v.reps>0&&Number.isInteger(v.actualRir)&&v.actualRir>=1&&v.form!==false&&!v.pain).map(v=>v.key));const ids=[...new Set([...state.skills,...verified,...Object.entries(q.capacity||{}).filter(([id,v])=>capacityFields.some(([, ,ids])=>ids.includes(id))&&Number(v?.reps??v)>0).map(([id])=>id)])];masteredCache.set(q,{skills:state.skills,capacity:q.capacity,history:state.history,historyLength:state.history.length,ids});return ids}

 function setup(){
  const q=p
  return '<h1>Твій план</h1><form class="ptForm" onsubmit="event.preventDefault();athlete.configure(this)">'+
  (boxing()?'':tile('Напрями',checks('dirs',sports.slice(1),directions().map(i=>i-1))))+
  tile('Параметри','<label>Ціль'+select('goal',goals,q.goal)+'</label><label>Рівень'+select('level',grade,q.level)+'</label><label>Час на заняття'+select('time',['10 хв','15 хв','20 хв','30 хв','35 хв','45 хв','60 хв'],q.time)+'</label>')+
  (boxing()?'':capacityForm(q))+tile('Дні тренувань','<p>Частота на тиждень дорівнює кількості вибраних днів.</p>'+checks('days',days,q.days))+
  tile('Інвентар','<details><summary>'+(q.gear.length?q.gear.length+' вибрано':'Без обладнання')+'</summary><p>Залиш порожнім для занять без обладнання.</p>'+b('Без обладнання','clearGear()')+checks('gear',Object.values(equip),q.gear.map(k=>kits.indexOf(k)))+'</details>')+
  tile('Обмеження',checks('limits',limits,q.limits)+'<label><input name="mute" type="checkbox" '+(q.mute?'checked':'')+'> Без звукових сигналів</label>')+
  '<button class="ptMain">Зберегти план</button></form>'
 }
 function configure(form){
  const f=new FormData(form),many=k=>f.getAll(k).map(Number)
  if(!boxing()&&!many('dirs').length||!many('days').length)return warn('Обери хоча б один напрям і день.')
  p={...p,capacity:readCapacity(f,p.capacity),dirs:boxing()?p.dirs:many('dirs').map(i=>i+1),days:many('days'),gear:many('gear').map(i=>kits[i]),limits:many('limits'),level:+f.get('level'),goal:+f.get('goal'),time:+f.get('time'),mute:f.has('mute')}
  if(save())go(0)
 }
 const matches=(x,q=p)=>x.level_group==='foundation'||x.eligible_levels?.includes(levels[q.level])
 function allowed(x,q=p){
  if(!x||!visible(x)||!matches(x,q)||!['solo','solo_equipment'].includes(x.training_mode)||x.requires_coach||!x.auto_plan_eligible||!['none','equipment_only'].includes(x.contact_policy)||!hasGear(x,q)||!athletePlanner.prerequisitesMet(x,masteredFor(q)))return false
  // Only movements with known compatible constraints are suggested when limitations are selected.
  if(!q.limits.length)return true
  if(x.j!==undefined){
   if(q.limits.includes(1)&&[3,6].includes(x.j)||q.limits.includes(2)&&[4,5,6].includes(x.j)||q.limits.includes(3)&&[2,7].includes(x.j))return false
   if(q.limits.includes(2)&&x.j===3&&x.i>=2)return false
   if(q.limits.includes(3)&&x.j===1&&x.i>=2)return false
   if(x.key?.startsWith('cal-')&&(q.limits.includes(1)||q.limits.includes(2))&&x.key!=='cal-5')return false
   return true
  }
  // The old safe mobility allow-list is retained, except when a marked restriction conflicts.
  if(['bx_warm_002','bx_warm_003','bx_warm_005','bx_rec_004'].includes(x.key))return true
  return false
 }

 const [walk,side,legs,press,hips,core,back,rise]=fit
 const push=[press[0],press[1],cal[0],press[2],press[3],cal[4]]
 const plank=[cal[1],cal[2],cal[3]]
 const type=x=>athletePlanner.type(x)
 const units={reps:'повт.',time:'с',hold:'с утримання',round:'с раунду'}
 const last=()=>logs().at(-1)
 const context=()=>plan?.context||p
 function entry(x,q=context()){const {maxSets,targetSets,...it}=athletePlanner.entry(x,q,last()?.effort,{sport:state.mode,history:logs(),mastered:masteredFor(q)});return it}
 const tasks=d=>athletePlanner.tasks(d,lookup)
 const duration=d=>athletePlanner.duration(d,lookup)
 const period=d=>!d.items.length?'—':d.items.some(x=>x.mode==='reps')?'≈ '+Math.max(1,Math.ceil(duration(d)/60))+' хв':format(duration(d))
 const weekday=s=>(date(s).getDay()+6)%7
 function pick(dir){
  return [[7,20,21,21,7,25,20],[0,4,30,5,4,14,4],[12,12,12,12,12,12,12],[0,4,30,5,6,14,4],[5,5,5,5,6,5,5],[13,13,13,13,13,13,13],[14,14,14,14,14,14,14]][dir]?.[p.goal]??0
 }
 function build(id,q=p){
  const readyGoals={4:1,5:3,10:4,11:5,13:5,14:5,20:1,21:3,25:5,30:2};if(q===p&&readyGoals[id]!==undefined)q={...q,goal:readyGoals[id]};
  return athletePlanner.build({id,title:programs[id],db:catalog(q),lookup,p:q,mode:state.mode,allowed,prior:last()?.records.map(r=>r.key)||[],effort:last()?.effort,mastered:masteredFor(q),history:logs()})
 }

 const legacy=()=>boxer.log.filter(v=>!!v.fitness!==boxing()).map(v=>({day:v.day,title:v.fitness?'Фітнес · '+fitGoals[v.goal]?.[0]:v.rounds?genGoals[v.goal]:boxingSessions[v.id]?.[0]}))
 const history=()=>legacy().concat(logs()).sort((a,b)=>a.day.localeCompare(b.day))
 const dates=()=>Array.from({length:7},(_,i)=>add(today(),i-weekday(today())))
 function week(){
  const list=dates(),done=history().filter(x=>list.includes(x.day))
  return tile('',row('Цього тижня',done.length+' / '+p.days.length+' занять')+'<div class="ptWeek">'+list.map((d,i)=>'<div>'+days[i]+'<strong class="'+(done.some(h=>h.day===d)?'hit':d===today()?'now':'')+'">'+(done.some(h=>h.day===d)?'✓':Number(d.slice(-2)))+'</strong>'+(p.days.includes(i)?'•':'')+'</div>').join('')+'</div>')
 }
 function direction(i){const weekIndex=Math.floor(Date.UTC(date(today()).getFullYear(),date(today()).getMonth(),date(today()).getDate()-weekday(today()))/604800000);const dirs=directions();return dirs[(i+weekIndex*p.days.length)%dirs.length]}
 function schedule(){
  return tile('План на тиждень',dates().map((d,i)=>{
   const j=p.days.indexOf(i)
   return j<0?row(days[i],'Відпочинок'):b(row(days[i],sports[direction(j)]+' ›'),'preview('+pick(direction(j))+')','ptLink')
  }).join(''))
 }
 function home(){
  const i=p.days.indexOf(weekday(today())),dir=direction(Math.max(i,0)),id=pick(dir)
  const recent=last(),easy=recent?.day===today()||recent?.effort===2&&recent.day===add(today(),-1)
  const options=boxing()?[id,7,8,25]:[id,0,2,6,14]
  if(easy)options.unshift(boxing()?25:14)
  const chosen=options.find(k=>build(k).items.length)
  const d=chosen===undefined?null:build(chosen)
  const photo=boxing()?'<span class="ovPhoto" aria-hidden="true"></span>':cover(({5:5,6:6,12:1,13:8,14:8})[chosen]??0)
  return week()+'<section class="ptHero"><div class="ptArt">'+photo+'</div><small>Для тебе · '+grade[p.level]+'</small><h1>'+(d?d.title:'Підбір заняття')+'</h1><p>'+(d?period(d)+' · '+tasks(d).length+' підходів':'Перевір інвентар та обмеження')+'</p>'+
  (d?b('Переглянути →','preview('+chosen+')','ptMain'):b('До профілю','go(4)','ptMain'))+'</section>'+
  '<h3>Швидкий старт</h3><div class="ptGrid">'+(boxing()?boxingPrograms.map(i=>b(programs[i],'preview('+i+')')):sports.slice(1).map((t,i)=>b(t,'preview('+pick(i+1)+')'))).join('')+'</div>'
 }
 function training(){
  return b('Скласти під ціль','generator()','ptMain')+b('＋ Своє тренування','custom()','ptLink')+
  state.saved.map((v,i)=>inMode(v)?b(esc(v.title)+' ›','load('+i+')','ptLink'):'').join('')+schedule()+
  '<h3>Готові програми</h3><div class="ptGrid">'+programs.map((t,i)=>boxingPrograms.includes(i)===boxing()?b(t,'preview('+i+')'):'').join('')+'</div>'+
  (boxing()?'':tile('Калістеніка · шлях до віджимань',push.map((x,i)=>b((i+1)+' · '+x.name+(state.skills.includes(x.key)?' ✓':''),'card('+db.indexOf(x)+')','ptLink')).join('')))
 }
 let browseGear=''
 const gearOptions=()=>boxing()?[['','Без інвентарю','person'],['heavy_bag','Мішок','bag'],['focus_mitts','Лапи','mitt'],['floor_markers','Мітки','mark']]:[['','Власна вага','person'],['dumbbells','Гантелі','weight'],['exercise_mat','Килимок','mat'],['resistance_band','Гумка','band']]
 const gearPaths={
 person:'M12 3a2 2 0 1 0 .01 0M3 8l9 2 9-2M12 10v5l-6 6m6-6 6 6',
 bag:'M9 6l3-4 3 4M7 8q0-2 2-2h6q2 0 2 2v11q0 2-2 2H9q-2 0-2-2zM7 10h10M7 17h10',
 mitt:'M5 13C1 1 16-2 18 8l1 6-3 6H8zM9 20v2h7v-2M9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
 mark:'M3 18h18L15 5H9zM6 13h12M8 9h8M2 21h20',
 weight:boxerPaths[1],mat:'M7 7h10a5 5 0 0 1 0 10H7a5 5 0 0 1 0-10m0 0a5 5 0 0 1 0 10m0-3a2 2 0 1 1 2-2m6-5v10',
 band:'M5 17C-3 5 14-1 19 7c4 7-9 19-13 10s7-14 10-8c2 4-4 9-6 6'
 }
 const withGear=(x,k)=>k?x.equipment.includes(k)||x.equipment_any_of?.includes(k):freeGear(x)
 // The photo sheet uses the approved mockup's image regions, independent of text size.
 const frames=[[22,282,240,260],[279,282,240,260],[22,854,240,260],[279,854,240,260],...[354,528,701,875,1049].map(y=>[600,y,132,132])]
 function cover(i){
  const [x,y,w,h]=frames[i]
  return '<span aria-hidden="true" class="ovCover" style="aspect-ratio:'+w+'/'+h+';background-size:'+112200/w+'% '+140200/h+'%;background-position:'+100*x/(1122-w)+'% '+100*y/(1402-h)+'%"></span>'
 }
 const collections=['Сила з власною вагою','Тонус із гумкою']
 const courses=[[1,3],[2,4],[1,4],[2,3],[3,4]]
 const courseLevel=['База','Початківець','Середній','Високий']
 function collection(group){
  const cards=courses.map(([level,count],i)=>b(cover(group*2+i%2)+'<span><strong>'+courseLevel[level]+'</strong>'+count+' рази на тиждень<small>8 тиж. · '+count*8+' заняття</small></span>','course('+group+','+i+')','ovPlan')).join('')
  return '<section class="ovShelf"><h2>'+collections[group]+'</h2><div class="ptRow"><small>5 планів</small><div class="ovShift">'+[-1,1].map(n=>b(n<0?"‹":"›","slide("+n+",this.closest('section').querySelector('.ovPlans'))")).join("")+'</div><button aria-expanded="false" onclick="athlete.expandShelf(this)">Показати все ›</button></div><div class="ovPlans">'+cards+'</div></section>'
 }
 function expandShelf(el){
  const open=el.parentElement.nextElementSibling.classList.toggle('expanded')
  el.setAttribute('aria-expanded',open);el.textContent=open?'Згорнути':'Показати все ›'
 }
 // Course pages are a dedicated journey inside the existing Overview; no shelf or global layout changes.
 const courseIcons={
  clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  list:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
  lock:'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2',
  tick:'M5 12l4 4L19 6',arrow:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',
  push:'M2 18h20M3 15l13-6 3 6M20 5a2 2 0 1 0 .1 0',
  legs:'M4 20h7l-4-8h9l-3-8M6 7h14',
  core:'M4 19h16M5 15l5 2 4-8 6 1',
  pull:'M4 4h16M12 8a2 2 0 1 0 .01 0M6 5l3 8 3 1 3-1 3-8M12 14v6',
  cardio:'M4 21l6-8 4 1 4 7M7 10l5-5 5 5 5-1M12 5v8',
  mob:'M12 3a2 2 0 1 0 .01 0M3 8l9 2 9-2M12 10v5l-6 6m6-6 6 6'
 }
 const courseIcon=(k,t='')=>icon(courseIcons[k]||courseIcons.mob,t)
 const courseThumb=x=>'<span class="course-thumb" aria-hidden="true">'+courseIcon(x?.fitness_subcategory||({2:'legs',3:'push',5:'core',0:'cardio'})[x?.j]||'mob')+'</span>'
 const courseInfo=(d)=>d?.items?.length?'<span>'+courseIcon('clock')+period(d)+'</span><span>'+courseIcon('list')+d.items.length+' впр.</span>':'<span>Потрібно змінити налаштування</span>'
 function courseShell(title,action,body,kind=''){
  show('<div class="course-view course-screen '+kind+'"><div class="course-shell"><header class="course-header">'+b(courseIcon('back','Назад'),action,'course-back')+'<h2 tabindex="-1">'+esc(title)+'</h2></header>'+body+'</div></div>')
  if(!modal.hasAttribute('data-course-dialog')){modal.setAttribute('data-course-dialog','');modal.addEventListener('close',()=>{modal.removeAttribute('data-course-dialog');modal.removeAttribute('aria-label')},{once:true})}
  modal.setAttribute('aria-label',title);modal.querySelector('.course-header h2')?.focus({preventScroll:true})
 }
 const courseTitle=g=>g?'Фітнес із гумкою':'Власна вага'
 const courseLabel=(g,i)=>collections[g]+' · '+courseLevel[courses[i][0]]
 let courseModel=null
 function courseData(group,i){
  const [level,count]=courses[i],id=courseProgress.courseId(group,level,count),status=courseProgress.status(state.history,id,count)
  const ids=(group?[17,2,1,3]:[4,2,0,3]).slice(0,count)
  const plans=new Map()
  function getPlan(day){
   if(plans.has(day))return plans.get(day)
   const slot=(day-1)%count,program=ids[slot]
   // Preserve v53 course load/time choices; the selected profile is the cap.
   const q={...p,gear:group?['resistance_band']:[],level:Math.min(level,p.level),goal:group?0:1,time:p.time}
   const d=build(program,q)
   const band=d.items.some(it=>neededGear(lookup[it.key]).includes('resistance_band'))
   if(group&&program===17&&!band){d.items=[];d.notes=[...(d.notes||[]),'Немає сумісної вправи з гумкою для цього дня. Перевір рівень і обмеження.']}
   d.title=collections[group]+' · День '+day+' · '+programs[program]
   d.course=courseProgress.marker(id,day)
   d.courseFocus=programs[program]
   plans.set(day,d)
   return d
  }
  return {group,i,level,count,id,status,getPlan}
 }
 const rangeText=ds=>{
  const mins=ds.filter(d=>d.items.length).map(d=>Math.max(1,Math.ceil(duration(d)/60)))
  if(!mins.length)return 'немає сумісного плану'
  const a=Math.min(...mins),z=Math.max(...mins)
  return (a===z?a:a+'–'+z)+' хв'
 }
 function course(group,i,openWeek){
  if(boxing()||!collections[group]||!courses[i])return
  const m=courseModel=courseData(group,i),s=m.status
  const day=s.nextDay??s.total,d=m.getPlan(day),finished=s.nextDay===null
  let hero='<section class="course-hero"><div class="course-hero-image">'+cover(group*2+i%2)+'</div><div class="course-highlight"><span class="course-kicker">'+esc(courseLabel(group,i))+' · 8 тижнів</span>'+
   '<h1>'+(finished?'Готово!':'День '+day)+'</h1><div class="course-meta">'+courseInfo(d)+'</div><p>'+esc(d.courseFocus)+'</p>'+
   (finished?'<span class="course-chip course-chip--done">Курс завершено</span>':'<span class="course-chip">Наступне тренування</span>')+
   b(finished?'Переглянути останній день':'Відкрити','courseDay('+day+')','course-cta')+'</div></section>'
  let progress='<section class="course-progress"><div class="course-ring" role="progressbar" aria-label="Прогрес курсу" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+s.percent+'" style="--course-percent:'+s.percent+'%">'+s.percent+'%</div><div><strong>'+s.completed+' з '+s.total+' днів</strong><p>'+m.count+' тренування на тиждень · 8 тижнів</p><span class="course-chip course-chip--neutral">'+(group?'Потрібна гумка':'Без обладнання*')+'</span></div></section>'
  const weeks=s.weeks.map(w=>{
   const ds=w.days.map(x=>m.getPlan(x.day))
   const rows=w.days.map((x,j)=>{
    const d=ds[j],current=x.status==='current',done=x.status==='completed'
    const badge=done?'<span class="course-chip course-chip--done">Завершено</span>':current?'<span class="course-chip">Далі за планом</span>':''
    const label=done?'Завершено · повторити':'Відкрити'
    return '<button type="button" class="course-day course-day--'+(done?'done':current?'current':'available')+'" onclick="athlete.courseDay('+x.day+')"'+' aria-label="'+esc('День '+x.day+' · '+d.courseFocus+' · '+label)+'">'+courseThumb(lookup[d.items[0]?.key])+'<span class="course-day-text"><strong>День '+x.day+'</strong>'+badge+'<small>'+esc(d.courseFocus)+'</small><small>'+esc(d.items.length?period(d)+' · '+d.items.length+' впр.':'Немає сумісного плану')+'</small></span><span class="course-state" aria-hidden="true">'+courseIcon(done?'tick':'arrow')+'</span></button>'
   }).join('')
   return '<details class="course-week" '+(w.week===(openWeek??s.currentWeek)?'open':'')+'><summary class="course-week-head"><span class="course-week-num">'+w.week+'</span><span class="course-week-info"><strong>Тиждень '+w.week+'</strong><small>'+w.days.length+' тренування · '+rangeText(ds)+(w.completed?' · '+w.completed+' виконано':'')+'</small></span></summary><div class="course-week-days">'+rows+'</div></details>'
  }).join('')
  const levelNotice=m.level>p.level?'<p class="course-muted">Навантаження адаптоване до твого рівня: '+esc(grade[p.level])+'. Вищий рівень можна обрати в профілі.</p>':''
  const notice='<p class="course-muted">'+(group?'Для курсу потрібна еластична гумка. Якщо її немає, обери програму з власною вагою.':'* Для деяких вправ потрібна стійка стіна або опора.')+' Вправи та час залежать від підготовки, обмежень і історії. Усі дні доступні одразу. Можна тренуватися в будь-якому порядку; прогрес зараховується за повністю завершені дні.</p>'
  courseShell(courseTitle(group),'closeCourse()',hero+progress+levelNotice+'<h2 class="course-section-title">'+s.total+' тренувальних днів</h2><div class="course-weeks">'+weeks+'</div><div class="course-guidance">'+notice+'</div>','course-overview-page')
 }
 function closeCourse(){courseModel=null;modal.close()}
 function courseAccess(day){const m=courseModel;if(!m)return false;return Number.isInteger(day)&&day>=1&&day<=m.status.total}
 function courseDay(day){
  const m=courseModel;if(!m||!courseAccess(day))return
  const d=m.getPlan(day);m.day=day;m.dayPlan=structuredClone(d)
  const good=d.items.length>0,done=courseProgress.status(state.history,m.id,m.count).days[day-1]?.status==='completed'
  const head='<div class="course-day-summary"><span class="course-chip '+(done?'course-chip--done':'')+'">'+(done?'Завершено':'Тиждень '+Math.ceil(day/m.count))+'</span><h1>День '+day+'</h1><h3>'+esc(d.courseFocus)+'</h3><div class="course-meta">'+courseInfo(d)+'</div><p>'+esc(grade[d.context?.level??p.level])+' · '+esc(goals[d.context?.goal??p.goal])+'</p>'+
   (d.notes?.length?d.notes.map(t=>'<p class="course-muted">'+esc(t)+'</p>').join(''):'')+'</div>'
  const list=d.items.map((it,k)=>{
   const x=lookup[it.key]
   return b(courseThumb(x)+'<span class="course-day-text"><small>'+esc(it.part||x.group||'Вправа')+'</small><strong>'+esc(x.title_uk||x.name)+'</strong><small>'+esc(summary(it))+'</small></span><span class="course-state" aria-hidden="true">'+courseIcon('arrow')+'</span>','courseExercise('+k+')','course-exercise')
  }).join('')
  courseShell('День '+day,'course('+m.group+','+m.i+','+Math.ceil(day/m.count)+')',head+
   '<h2 class="course-section-title">Вправи</h2><p class="course-muted">Натисни на вправу, щоб переглянути техніку, задіяні м’язи та кількість підходів.</p><div class="course-exercises">'+(list||'<div class="course-tech-copy"><p>Немає сумісних вправ. Перевір інвентар, рівень, навички та обмеження.</p></div>')+'</div>'+
   '<p class="course-muted">Орієнтовний план для здорових дорослих. Не тренуйся через біль. Вивчай незнайому техніку з тренером.</p>'+
   '<footer class="course-footer course-footer--start">'+(good?b(run?'Повернутися до активного тренування':done?'Повторити тренування':'Почати тренування','courseStart()','course-cta'):b('До профілю','courseProfile()','course-cta'))+'</footer>','course-day-page')
 }
 function courseProfile(){modal.close();go(4)}
 function courseStart(){
  if(run)return resumeView()
  const m=courseModel;if(!m||!courseAccess(m.day)||!m.dayPlan?.items?.length)return
  plan=structuredClone(m.dayPlan);start()
 }
 // Ready for a verified exercise-specific loop later. Generic artwork remains
 // explicitly marked as thematic, never presented as a movement demonstration.
 function courseMedia(x){
  const demo=exerciseMedia.markup(x)
  if(demo)return demo
  const mapped=drillMap(x)
  return mapped||courseIcon(x.fitness_subcategory||({2:'legs',3:'push',5:'core',0:'cardio'})[x.j]||'mob','Тематична іконка вправи')+'<p class="course-muted">Відеодемонстрацію ще не додано</p>'
 }
 // Shared FITNESS-only movement sheet. Its caller supplies the actual prescription
 // and return action. A catalogue orientation is never substituted for a plan or set.
 const detailSection=(heading,html)=>html?'<section class="course-tech-copy"><h3>'+heading+'</h3>'+html+'</section>':''
 const detailP=text=>text?'<p>'+esc(text)+'</p>':''
 function exerciseSheet(x,{back,loadTitle,load,footer,extra='',label=''}) {
  if(boxing()||!x)return
  const title=x.title_uk||x.name,steps=x.route?.length?x.route:[x.instructions_ru||x.hint].filter(Boolean)
  const check=[x.checkpoint,x.quality_and_errors_ru||(!x.id&&x.j!==undefined?mistakes[x.j]:'')].filter(Boolean).map(detailP).join('')
  const urls=(x.video_refs||[]).filter(v=>typeof v?.url==='string'&&/^https:\/\//i.test(v.url))
  const sources=(x.source_ids||[]).map(id=>boxingLibrary.sources.find(v=>v.id===id)).filter(v=>typeof v?.url==='string'&&/^https:\/\//i.test(v.url))
  const refs=urls.map(v=>'<p><a href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer">Відеоджерело ↗</a></p>').join('')+
   sources.map(v=>'<p><a href="'+esc(v.url)+'" target="_blank" rel="noopener noreferrer">'+esc(v.title||'Джерело')+' ↗</a></p>').join('')
  // Only inherit verified muscle IDs from an exact, pre-existing alias.
  const displayAliases={'fit-2-3':'bx_strength_006','fit-5-2':'bx_strength_007'}
  const anatomy=(x.primary_muscles?.length||x.secondary_muscles?.length)?x:lookup[aliases[x.key]||displayAliases[x.key]]||x
  const legacySeries=x.j===undefined?null:x.j===3?push:x.mode&&x.j===5?plank:fit[x.j], pos=legacySeries?.indexOf(x)??-1
  const recommendations=detailSection('Що потрібно вміти',(x.prerequisites_ru||[]).map(detailP).join(''))+
   detailSection('Як спростити',detailP(x.regression_ru||(pos>0?legacySeries[pos-1].hint:'')))+
   detailSection('Як ускладнити',detailP(x.progression_ru||(pos>=0&&pos<legacySeries.length-1?legacySeries[pos+1].hint:'')))
  courseShell(title,back,(label?'<p class="course-context">'+esc(label)+'</p>':'')+
   '<div class="course-tech-art" aria-label="Демонстрація вправи">'+courseMedia(x)+'</div>'+
   '<section class="course-muscles"><div class="course-muscle-head"><h3>Задіяні м’язи</h3><span class="course-chip">'+esc(level(x)||'Вправа')+'</span></div>'+courseAnatomy.render(anatomy)+'</section>'+
   detailSection(loadTitle,load+detailP(kit(x)))+detailSection('Мета',detailP(x.goal_ru))+
   detailSection('Як виконувати',detailP(x.setup)+(steps.length?'<ol>'+steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>':detailP('Інструкцію ще не додано.'))+detailP(x.repeat))+
   detailSection('Самоперевірка',check)+detailSection('Безпека',(x.requires_coach?detailP('Потрібен нагляд тренера.'):'')+detailP(x.safety_ru))+
   recommendations+(refs?'<details class="course-tech-copy"><summary>Джерела та перевірка</summary><p>Посилання на матеріал, не перевірена демонстрація саме цього руху.</p>'+refs+'</details>':'')+
   extra+footer,'course-exercise-page')
  if(x.route?.length>1)mountSteps(modal.querySelector('.course-exercise-page'),x)
 }
 const sheetDose=it=>detailP(summary(it)+' · '+it.rest+' с відпочинку')+detailP(it.note)
 const sheetFooter=(k,n,go,back,backText)=>'<footer class="course-footer"><button type="button" '+(k===0?'disabled':'onclick="athlete.'+go+'('+(k-1)+')"')+'>‹ Назад</button><span><strong>'+(k+1)+'</strong> / '+n+'</span>'+b(k+1===n?backText:'Далі ›',k+1===n?back:go+'('+(k+1)+')','course-cta')+'</footer>'
 const backFooter=(action,text)=>'<footer class="course-footer course-footer--start">'+b(text,action,'course-cta')+'</footer>'
 function courseExercise(k){
  const m=courseModel,d=m?.dayPlan;if(!d||!Number.isInteger(k)||!d.items[k])return
  const it=d.items[k],back='courseDay('+m.day+')'
  exerciseSheet(lookup[it.key],{back,loadTitle:'Навантаження на цей день',load:sheetDose(it),footer:sheetFooter(k,d.items.length,'courseExercise',back,'До дня')})
 }
 let planReturn=null
 function planExercise(k){
  if(boxing()||!Number.isInteger(k)||!plan?.items?.[k])return
  if(!modal.querySelector('.course-exercise-page'))planReturn={top:modal.scrollTop,k}
  const it=plan.items[k],back='backToPlan()'
  exerciseSheet(lookup[it.key],{back,label:plan.title,loadTitle:'Навантаження у тренуванні',load:sheetDose(it),footer:sheetFooter(k,plan.items.length,'planExercise',back,'До плану')})
 }
 function backToPlan(){
  const saved=planReturn;planReturn=null;edit()
  if(saved){modal.querySelector('[data-plan-index="'+saved.k+'"]')?.focus({preventScroll:true});modal.scrollTop=saved.top}
 }
 function liveExercise(){
  if(boxing()||!run||run.done||run.rest)return
  const it=current(),x=lookup[it.key];if(!x)return
  const active=run,at=run.at,wasRunning=!!run.since
  suspend();renderPage()
  const backgroundDemo=app.querySelector('.exercise-demo--player video')
  if(backgroundDemo){backgroundDemo.autoplay=false;backgroundDemo.pause()}
  const back='dismissSheet()',returnText=wasRunning?'Продовжити підхід':'До тренування'
  exerciseSheet(x,{back,label:wasRunning?'Таймер на паузі, поки відкрита картка. Повернись, щоб продовжити.':'Тренування залишається на паузі.',loadTitle:'Поточний підхід',load:detailP('Підхід '+(it.j+1)+' з '+it.sets+(it.side?' · бік '+it.side+'/2':''))+sheetDose(it),footer:backFooter(back,returnText)})
  // Esc/native close and the in-sheet return controls restore the same set.
  // Never automatically start a previously paused (or backgrounded) workout.
  let interrupted=false
  const guard=()=>{if(document.hidden)interrupted=true}
  document.addEventListener('visibilitychange',guard)
  modal.addEventListener('close',()=>{
   document.removeEventListener('visibilitychange',guard)
   if(run!==active||run.at!==at||run.done||run.rest||screen!=='live')return
   if(wasRunning&&!interrupted&&!document.hidden){run.since=Date.now();save()}
   renderPage()
  },{once:true})
 }
 const quickGroups=['Усе тіло','Прес','Ноги','Руки','Груди','Спина','Плечі','Схуднення']
 const quickIds=[[4,5,6,12,0],[3,3,3],[2,19,28,29],[18,27,26],[15,15,15],[16,16,16],[17,17,17],[30,5,0]]
 const quickNames=['Сила всього тіла','Витривалість','Тонус і баланс','Калістеніка','Усе тіло']
 let quickPlans=[]
 function quickList(g){
  quickPlans=[]
  const rows=quickIds[g].map((id,i)=>{
   const d=build(id,{...p,gear:[],time:i+1,goal:g===7?2:id===4?1:id===5?3:p.goal===6?6:0})
   if(!d.items.length||quickPlans.some(prev=>JSON.stringify(prev.items)===JSON.stringify(d.items)))return ''
   if(!g)d.title=quickNames[i]
   const n=d.items.length,index=quickPlans.push(d)-1
   return b(cover(4+i)+'<span><strong>'+d.title+'</strong><small>'+icon('M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2','')+period(d)+' · '+n+(n<5?' вправи':' вправ')+'</small></span><i aria-hidden="true">▶</i>','quickPreview('+index+')','ovWorkout')
  }).join('')
  return rows||none
 }
 function quickFilter(el,g){
  for(const button of el.parentElement.children)button.setAttribute('aria-pressed',button===el)
  $('#ovQuick').innerHTML=quickList(g)
 }
 function quickPreview(i){plan=structuredClone(quickPlans[i]);edit()}
 function fitnessOverview(){
  return collections.map((_,i)=>collection(i)).join('')+'<section class="ovShelf"><h2>Швидке тренування</h2><p>Власна вага</p><div class="ovFilters">'+quickGroups.map((t,i)=>'<button aria-pressed="'+(i===0)+'" onclick="athlete.quickFilter(this,'+i+')">'+t+'</button>').join('')+'</div><div id="ovQuick">'+quickList(0)+'</div></section>'
 }

 function overview(){
  if(screen==='catalog')return b('‹ До огляду','go(2)','ptLink')+(browseGear?'<h3>'+esc(equip[browseGear])+'</h3>':'')+catalogue()
  const first=pick(direction(0))
  const ids=[...new Set([first,...(boxing()?boxingPrograms:[0,5,12,2,4])])].filter(i=>build(i).items.length).slice(0,boxing()?3:4)
  const slides=ids.map(i=>{
   const plan=build(i),photo=boxing()?({7:0,8:1,9:2,20:2,21:2,22:0,23:0,24:1,25:1}[i]??0):[1,3,12].includes(i)?5:[2,4].includes(i)?4:3
   return '<button class="ovCard" onclick="athlete.preview('+i+')"><span class="ovPhoto" style="background-position:'+['0.2%','50%','99.8%'][photo%3]+' '+(photo<3?'0%':'97%')+'"></span><span class="ovInfo"><strong>'+plan.title+'</strong><small>'+grade[p.level]+' · '+plan.items.length+' вправ</small><span class="ovAction"><span>'+period(plan)+'</span><b>Почати →</b></span></span></button>'
  }).join('')
  const gear=gearOptions().filter(([k])=>catalog().some(x=>withGear(x,k)))
  const arrows=ids.length>1?'<div class="ovArrows">'+[-1,1].map(n=>'<button type="button" aria-label="'+(n<0?'Попереднє тренування':'Наступне тренування')+'" onclick="athlete.slide('+n+')">'+icon(n<0?'M15 6l-6 6 6 6':'M9 6l6 6-6 6','')+'</button>').join('')+'</div>':''
  return '<div class="ovHead"><h2>Для тебе</h2>'+arrows+'<p>'+goals[p.goal]+' · '+p.days.length+' дн. на тиждень</p></div>'+
   (slides?'<div class="ovTrack" onscroll="athlete.dots(this)">'+slides+'</div><div class="ovDots">'+ids.map((_,i)=>'<i></i>').join('')+'</div>':none)+
   '<h2>Інвентар</h2><div class="ovGear">'+gear.map(([k,t,g])=>b('<span>'+icon(gearPaths[g],t)+'</span>'+t,"browse('"+k+"')")).join('')+'</div>'+(boxing()?'':fitnessOverview())
 }
 function browse(k){
  filter={free:k===''};browseGear=k||'';screen='catalog';renderPage();scrollTo(0,0)
 }
 function slide(n,el=$('.ovTrack')){
  const step=el.children[1].offsetLeft-el.children[0].offsetLeft
  el.scrollTo({left:(Math.round(el.scrollLeft/step)+n)*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function dots(el){
  const i=Math.round(el.scrollLeft/(el.children[1]?.offsetLeft-el.children[0].offsetLeft||1))
  const controls=el.previousElementSibling.querySelector('.ovArrows')
  if(controls){
   controls.firstElementChild.disabled=i===0
   controls.lastElementChild.disabled=i===el.children.length-1
  }
  Array.from(el.nextElementSibling.children).forEach((d,j)=>d.classList.toggle('current',j===i))
 }
 function catalogue(){
  const list=[...new Set(catalog().map(x=>x.group))]
  return '<input type="search" aria-label="Пошук" placeholder="Назва або м’язи" value="'+esc(filter.q||'')+'" oninput="athlete.search(this.value)"><div class="ptGrid" onchange="athlete.filters(this)">'+select('cat',['Усі категорії',...list],filter.cat)+select('lv',['Усі рівні',...grade],filter.lv)+'</div>'+
  '<div class="ptGrid">'+b('★ Обрані',"toggle('fav')",filter.fav?'ptOn':'')+b('Мій рівень','toggle(\'mine\')',filter.mine?'ptOn':'')+'</div><div class="ptGrid">'+(browseGear?b('Увесь інвентар','browse()'):b('Без інвентарю',"toggle('free')",filter.free?'ptOn':''))+b('З відео',"toggle('video')",filter.video?'ptOn':'')+'</div><div id="ptResults"></div>'
 }
 function results(){
  const list=[...new Set(catalog().map(x=>x.group))]
  const found=catalog().filter(x=>(!browseGear||withGear(x,browseGear))&&(!filter.video||x.video_refs?.length||exerciseMedia.available(x))&&(!filter.free||freeGear(x))&&(!+filter.cat||x.group===list[filter.cat-1])&&(!+filter.lv||x.level_group===levels[filter.lv-1])&&(!filter.mine||matches(x))&&(!filter.fav||state.fav.includes(x.key))&&[x.name,x.alias,x.group,x.goal_ru,x.title_en,muscles[x.j],...(x.muscle_groups||[]).map(k=>boxingLibrary.muscle_catalog?.find(m=>m.id===k)?.title_ru||k),kit(x)].join(' ').toLowerCase().includes((filter.q||'').toLowerCase().trim()))
  $('#ptResults').innerHTML='<p>'+found.length+' вправ</p>'+found.map(x=>b('<small>'+esc(x.group)+' · '+level(x)+'</small><br>'+esc(x.name)+(state.fav.includes(x.key)?' ★':''),'card('+db.indexOf(x)+')','ptLink')).join('')
 }
 function card(i){
  const x=db[i];if(!x)return
  if(!boxing()){
   const q=p,ok=allowed(x,q)
   const choice=ok?athletePlanner.entry(x,q,last()?.effort,{sport:state.mode,history:logs(),mastered:masteredFor(q)}):null
   const load=choice?sheetDose({...choice,sets:choice.targetSets})+detailP('Стартовий орієнтир, не поточний підхід.') : detailP('Ця вправа не призначається автоматично за твоїх поточних налаштувань.')
   const extra=detailSection('Моя бібліотека','<div class="ptGrid">'+b(state.fav.includes(x.key)?'★ В обраних':'☆ До обраних',"mark("+i+",'fav')")+b(state.skills.includes(x.key)?'✓ Освоєно':'Вмію виконувати',"mark("+i+",'skills')")+'</div>')
   return exerciseSheet(x,{back:'dismissSheet()',loadTitle:'Орієнтир для тебе',load,extra,label:'Бібліотека вправ',footer:backFooter('dismissSheet()','Закрити картку')})
  }
  const f=x.j!==undefined
  const strengthMuscles=[2,3,4,5,5,2,5,6,6,7,2,2,4,6,6,3,5,6,3,2,3,4,2,5,3,2]
  const muscle=x.primary_muscles?.map(k=>boxingLibrary.muscle_catalog?.find(m=>m.id===k)?.title_ru||k).join(', ')||(x.key.startsWith('bx_strength_')?muscles[strengthMuscles[Number(x.key.slice(-3))-1]]:'')
  const pic='<div class="ptPic" role="img" aria-label="'+esc(x.group)+'">'+(f?icon(['M4 21l6-8 4 1 4 7M7 10l5-5 5 5 5-1M12 5v8','M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5','M4 20h7l-4-8h9l-3-8M6 7h14','M2 18h20M3 15l13-6 3 6M20 5a2 2 0 1 0 .1 0','M1 18h22M4 16l9-7 6 7','M4 19h16M5 15l5 2 4-8 6 1','M1 8h17l-1 9h-5M7 8v10','M4 20h16M4 16l9-3V3'][x.j],x.group):portrait(1))+'</div>'
  const doseForCard=()=>{if(boxing())return '';if(!allowed(x,p))return '<p class="muted">Поточні параметри не дозволяють автоматично призначити цю вправу. Перевір інвентар, навички та обмеження.</p>';const it=athletePlanner.entry(x,p,last()?.effort,{sport:state.mode,history:logs(),mastered:masteredFor(p)});return '<div class="ptTile"><strong>Орієнтир для тебе · '+grade[p.level]+'</strong><p>'+it.targetSets+' × '+it.value+' '+units[it.mode]+(x.default_dose?.per_side?' на бік':'')+' · '+it.rest+' с відпочинку'+(it.rir!==null&&it.rir!==undefined?' · запас '+it.rir+' повт.':'')+'</p><small>Залежить від цілі, техніки та самопочуття; можна змінити у плані.</small></div>'};
  const actions=b(state.fav.includes(x.key)?'★ В обраних':'☆ До обраних','mark('+i+',\'fav\')')+b(state.skills.includes(x.key)?'✓ Освоєно':'Вмію виконувати','mark('+i+',\'skills\')')
  if(!f){
   openDrills({mode:'all'})
   $('#libRows button[data-id="'+x.index+'"]').click()
   $('#libDetail .libBack').onclick=()=>modal.close()
   $('#libDetail h3').insertAdjacentHTML('afterend',(muscle?'<p>'+muscle+'</p>':'')+(!x.goal_ru?'<p>Мета · '+esc(x.group)+'</p>':'')+(!x.video_refs?.length&&!drillMap(x)&&!x.id?pic:'')+doseForCard()+'<div class="ptGrid">'+actions+'</div>')
   return
  }
  const series=x.j===3?push:x.mode&&x.j===5?plank:fit[x.j],pos=series.indexOf(x)
  show('<div class="row"><small>'+level(x)+'</small>'+closeBtn()+'</div><h2>'+x.name+'</h2>'+(exerciseMedia.available(x)?'<div class="exercise-demo">'+exerciseMedia.markup(x)+'</div>':pic)+'<div class="ptGrid">'+actions+'</div>'+doseForCard()+'<p>'+kit(x)+' · '+muscles[x.j]+'</p>'+tile('Мета', ['Ритм','Координація','Сила ніг','Сила рук','Стабільність таза','Контроль корпусу','Рівновага','Контроль опори'][x.j])+tile('Як виконувати',x.hint)+tile('Типова помилка',mistakes[x.j])+tile('Простіше',pos>0?series[pos-1].hint:'Зменш амплітуду. Зроби один повільний повтор і перевір рівновагу.')+tile('Складніше',pos>=0&&pos<series.length-1?series[pos+1].hint:'Додай паузу в кінці руху, зберігаючи контроль.'))
 }
 const none='<p>Немає сумісних вправ. Перевір рівень, навички, обмеження й інвентар у профілі.</p>'
 const summary=x=>x.sets+' × '+x.value+' '+units[x.mode]+(lookup[x.key]?.default_dose?.per_side?' на бік':'')+(x.rir!==null&&x.rir!==undefined&&x.mode==='reps'?' · запас '+x.rir+' повт.':'')
 function preview(id){plan=build(id);edit()}
 function generator(){
  const ids=programs.map((_,i)=>i).filter(i=>boxingPrograms.includes(i)===boxing())
  const focus=ids.map(i=>'<option value="'+i+'">'+esc(programs[i])+'</option>').join('')
  show('<div class="row"><h2>Скласти під ціль</h2>'+closeBtn()+'</div><form class="ptForm" onsubmit="event.preventDefault();athlete.generate(this)">'+
   '<label>Фокус<select name="program">'+focus+'</select></label>'+
   '<label>Ціль'+select('goal',goals,p.goal)+'</label><label>Рівень'+select('level',grade,p.level)+'</label>'+
   '<label>Час'+select('time',['10 хв','15 хв','20 хв','30 хв','35 хв','45 хв','60 хв'],p.time)+'</label>'+
   '<p>Інвентар та обмеження — з профілю. Можна змінити лише для цього плану.</p>'+
   '<details><summary>Інвентар</summary>'+checks('gear',Object.values(equip),p.gear.map(k=>kits.indexOf(k)))+'</details>'+
   '<details><summary>Обмеження</summary>'+checks('limits',limits,p.limits)+'</details>'+(boxing()?'':capacityForm(p))+
   '<button class="ptMain">Скласти тренування</button></form>')
 }
 function generate(form){
  const f=new FormData(form),q={...p,capacity:readCapacity(f,p.capacity),goal:+f.get('goal'),level:+f.get('level'),time:+f.get('time'),gear:f.getAll('gear').map(k=>kits[+k]).filter(Boolean),limits:f.getAll('limits').map(Number)}
  plan=build(+f.get('program'),q);edit()
 }

 function fitnessEditor(){
  const q=context(),used=plan.items.map(it=>lookup[it.key])
  const back='dismissSheet()', notes=(plan.notes||[]).map(detailP).join('')
  const equipment=kit({equipment:[...new Set(used.filter(Boolean).flatMap(x=>[...neededGear(x),...(x.equipment_any_of?.filter(k=>q.gear.includes(k)).slice(0,1)||[])]))]})
  const support=used.some(x=>x?.equipment?.includes('safe_wall')||x?.equipment_any_of?.includes('safe_wall'))?detailP('Для частини вправ потрібна стійка стіна або зазначена опора.'):''
  const heading='<section class="course-day-summary"><span class="course-chip">'+esc(grade[q.level])+'</span><h1>'+esc(plan.title)+'</h1><div class="course-meta">'+courseInfo(plan)+'</div>'+detailP(goals[q.goal]+' · '+equipment)+support+notes+'</section>'
  const list=plan.items.map((it,k)=>{
   const x=used[k];if(!x)return ''
   const item='<button type="button" class="course-exercise" data-plan-index="'+k+'" onclick="athlete.planExercise('+k+')">'+courseThumb(x)+'<span class="course-day-text"><small>'+esc(it.part||x.group||'Вправа')+'</small><strong>'+esc(x.title_uk||x.name)+'</strong><small>'+esc(summary(it))+'</small></span><span class="course-state" aria-hidden="true">'+courseIcon('arrow')+'</span></button>'
   const fields=Object.entries({sets:'Підходи',value:units[it.mode],rest:'Відпочинок, с'}).map(([key,v])=>'<label>'+v+'<input type="number" min="'+(key==='rest'?0:1)+'" max="'+(key==='sets'?10:600)+'" value="'+it[key]+'" onchange="athlete.change('+k+',this,\''+key+'\')"></label>').join('')
   const actions=(k?b('↑ Вище','move('+k+',-1)'):'')+(k<used.length-1?b('↓ Нижче','move('+k+',1)'):'')+b('Замінити','choose('+k+')')+b('Прибрати','remove('+k+')')
   return '<article class="fitness-plan-card">'+item+'<details class="fitness-dose"><summary>Налаштувати підходи</summary>'+detailP(it.note)+'<div class="fitness-dose-fields">'+fields+'</div><div class="ptGrid">'+actions+'</div></details></article>'
  }).join('')
  const tools='<div class="fitness-plan-tools">'+b(plan.circle?'Коловий порядок ✓':'За підходами','circle()')+b('＋ Додати вправу','choose(-1)')+(plan.items.length?b('Зберегти програму','preset()'):'')+'</div>'
  const empty=plan.title==='Моє тренування'?detailP('Додай першу вправу, щоб зібрати тренування.'):none
  courseShell('План тренування',back,heading+'<h2 class="course-section-title">Вправи</h2><p class="course-muted">Натисни на назву, щоб побачити техніку та задіяні м’язи.</p><div class="course-exercises">'+(list||empty)+'</div>'+tools+
   '<p class="course-muted">Орієнтовний план для здорових дорослих. Не виконуй рухи через біль; незнайому техніку спочатку перевір із тренером.</p>'+
   (plan.items.length?backFooter('start()',run?'Повернутися до активного заняття':'Почати тренування'):''),'fitness-plan-page')
 }
 function edit(){
  if(!boxing())return fitnessEditor()
  const used=plan.items.map(x=>lookup[x.key]),q=context()
  show('<div class="row"><h2>'+esc(plan.title)+'</h2>'+closeBtn()+'</div><p>'+grade[q.level]+' · '+goals[q.goal]+' · '+period(plan)+'</p><p>'+kit({equipment:[...new Set(used.flatMap(x=>[...neededGear(x),...(x.equipment_any_of?.filter(k=>q.gear.includes(k)).slice(0,1)||[])]))]})+'</p>'+
  (plan.notes?.map(n=>'<p class="muted">'+esc(n)+'</p>').join('')||'')+(used.some(x=>x.equipment.includes('safe_wall')||x.equipment_any_of?.includes('safe_wall'))?'<p class="muted">Для частини вправ потрібна стійка стіна або зазначена опора.</p>':'')+'<p class="muted">Орієнтовний план для здорових дорослих. Не виконуй рухи через біль; незнайому техніку спочатку перевір із тренером.</p>'+(plan.items.length?b(run?'Повернутися до активного заняття':'Почати тренування','start()','ptMain'):plan.title==='Моє тренування'?'<p>Додай першу вправу, потім обери кількість підходів та відпочинок.</p>':none)+
  b(plan.circle?'Коловий порядок ✓':'За підходами','circle()','ptLink')+
  plan.items.map((x,i)=>'<details class="ptTile"><summary>'+esc(used[i].name)+'<br><small>'+(x.part?x.part+' · ':'')+summary(x)+'</small></summary><p>'+esc(used[i].hint)+'</p>'+(x.note?'<p class="muted">'+esc(x.note)+'</p>':'')+
  '<div class="ptGrid">'+Object.entries({sets:'Підходи',value:units[x.mode],rest:'Відпочинок, с'}).map(([k,v])=>'<label>'+v+'<input type="number" min="'+(k==='rest'?0:1)+'" max="'+(k==='sets'?10:600)+'" value="'+x[k]+'" onchange="athlete.change('+i+',this,\''+k+'\')"></label>').join('')+'</div><div class="ptGrid">'+(i?b('↑ Вище','move('+i+',-1)'):'')+(i<used.length-1?b('↓ Нижче','move('+i+',1)'):'')+b('Замінити','choose('+i+')')+b('Прибрати','remove('+i+')')+'</div></details>').join('')+
  b('＋ Додати вправу','choose(-1)','ptLink')+(plan.items.length?b('Зберегти програму','preset()','ptLink'):''))
 }
 function choose(i,live=false){
  const original=live?run.list[run.at]:plan.items[i],x=original&&lookup[original.key]
  const q=live?run.context||p:context()
  const candidates=catalog().filter(y=>allowed(y,q)&&(!x||x!==y&&(x.j!==undefined?x.j===y.j:x.group===y.group)&&type(x)===type(y)&&(!live||!!x.default_dose?.per_side===!!y.default_dose?.per_side)))
  show('<div class="row"><h2>Вправи</h2>'+b('Назад',live?'resumeView()':'edit()')+'</div><input type="search" placeholder="Пошук" oninput="athlete.narrow(this)"><div id="ptOptions">'+(candidates.map(y=>b(esc(y.name)+' · '+level(y),'replace('+i+','+db.indexOf(y)+','+live+')','ptLink')).join('')||none)+'</div>')
 }

 const signal=action=>document.dispatchEvent(new CustomEvent('personalClock',{detail:action}))
 const elapsed=()=>run.ms+(run.since?Math.max(0,Date.now()-run.since):0)
 const current=()=>run.list[run.at]
 function start(){
  if(run)return resumeView()
  if(plan.course){const c=courseProgress.parseId(plan.course.id);if(!c||boxing()||!courseProgress.status(state.history,plan.course.id,c.count).days.some(d=>d.day===plan.course.day))return warn('Невідомий день курсу. Обери тренування з курсу.')}
  if(!plan.items.length||plan.items.some(x=>!allowed(lookup[x.key],context())))return plan.course?warn('План більше не сумісний із поточними параметрами.'):undefined
  modal.close()
  run={title:plan.title,list:tasks(plan),context:context(),mode:state.mode,at:0,records:[],skipped:[],ms:0,total:0,since:Date.now(),rest:0,...(plan.course?{course:structuredClone(plan.course)}:{})}
  if(!p.mute)signal('enable')
  save();resumeView()
 }
 function togglePause(){
  run.ms=elapsed()
  run.since=run.since?null:Date.now()
  if(run.since&&!p.mute)signal('enable')
  save();renderPage()
 }
 function finish(skip=false,auto=false){
  if(run.done)return
  const x=current(),ms=elapsed(),time=run.rest||x.value
  const spent=auto?time*1000:ms
  run.total+=spent
  if(run.rest)run.rest=0
  else{
   const reps=x.mode==='reps'?Number($('#ptReps')?.value):0
   if(!skip&&x.mode==='reps'&&(!Number.isInteger(reps)||reps<1||reps>999)){run.total-=spent;warn('Вкажи кількість від 1 до 999.');return}
   if(!skip){const record={...x,reps,seconds:Math.floor(spent/1000)};delete record.rir;if(x.actualRir===undefined)delete record.actualRir;run.records.push(record)}
   else (run.skipped??=[]).push({key:x.key,mode:x.mode,i:x.i,j:x.j,side:x.side||null})
   run.at++
   if(run.at===run.list.length){run.done=true;run.since=null}
   else if(!skip)run.rest=x.rest
  }
  run.ms=0
  if(run.since)run.since=Date.now()
  if(!p.mute)signal('bell')
  save();renderPage()
 }
 function tick(){
  if(!run||run.done||!$('#ptClock'))return
  const x=current(),timed=run.rest||x.mode!=='reps',left=(run.rest||x.value)-elapsed()/1000
  if(timed&&run.since&&left<=0)return finish(false,true)
  $('#ptClock').textContent=format(timed?Math.ceil(Math.max(0,left)):Math.floor(elapsed()/1000))
 }
 function player(){
  const x=current(),a=lookup[x.key],next=run.rest?x:run.list[run.at+1],reps=x.mode==='reps'&&!run.rest
  return '<div class="ptPlayer">'+row(run.rest?'Відпочинок':x.mode==='round'?'Раунд '+run.list.slice(0,run.at+1).filter(it=>it.mode==='round').length:'Підхід '+(x.j+1)+' / '+x.sets,(run.at+1)+' / '+run.list.length)+
  '<progress value="'+run.at+'" max="'+run.list.length+'"></progress><h2>'+esc(run.rest?'Віднови дихання':a.name+(x.side?' · бік '+x.side+'/2':''))+'</h2><output id="ptClock"></output>'+
  (!run.rest&&exerciseMedia.available(a)?'<div class="exercise-demo exercise-demo--player">'+exerciseMedia.markup(a)+'</div>':'')+
  (reps?'<label>Виконано повторів · ціль '+x.value+(a.default_dose?.per_side?' на бік · разом':'')+'<input id="ptReps" type="number" inputmode="numeric" min="1" max="999" value="'+esc(x.actual??x.value*(a.default_dose?.per_side?2:1))+'" oninput="athlete.reps(this.value)"></label>':'')+
  (reps&&!boxing()&&x.rir!==null&&x.rir!==undefined?'<label>Скільки ще чистих повторів залишилось?<select aria-label="Запас повторень" onchange="athlete.recordRir(this.value)"><option value="" '+(x.actualRir===undefined?'selected':'')+'>Не знаю</option>'+[0,1,2,3,4].map(n=>'<option value="'+n+'" '+(x.actualRir===n?'selected':'')+'>'+(n===4?'4+':n)+'</option>').join('')+'</select></label>'+(x.rir!==undefined&&x.rir!==null?'<small>Ціль: залишити '+x.rir+' повтори в запасі. Не тренуйся через біль.</small>':''):'')+
  '<p>'+esc(run.rest?'Підготуйся до наступного підходу.':a.hint)+'</p>'+
  (!boxing()&&!run.rest?b('Техніка та м’язи · пауза','liveExercise()','ptLink'):'')+
  (next?row('Далі',esc(lookup[next.key].name)):'<small>Останній підхід</small>')+
  '<div class="ptControls">'+b(run.since?'Пауза':'Продовжити','pause()')+b(run.rest?'Далі':'Готово','finish()','ptMain')+
  (!run.rest?b('Пропустити','finish(true)')+b('Замінити','swap()'):'')+'</div>'+b('Завершити заняття','end()','ptLink')+'</div>'
 }
 function report(h){
  const sum=k=>h.records.reduce((n,x)=>n+x[k],0)
  return tile('',row('Загальний час',format(h.total/1000))+row('Підходи',h.records.length)+(h.skipped?.length?row('Пропущено',h.skipped.length):'')+row('Раунди',h.records.filter(x=>x.mode==='round').length)+row('Повтори',sum('reps'))+
   h.records.map(x=>row(esc(lookup[x.key]?.name||x.key),x.reps?x.reps+' повт.'+(Number.isInteger(x.actualRir)?' · запас '+(x.actualRir===4?'4+':x.actualRir):''):format(x.seconds)+(x.side?' · бік '+x.side:''))).join(''))
 }
 const efforts=['Легко','Нормально','Важко']
 function complete(effort){
  if(!run?.done)return
  if(run.records.length)state.history.push({mode:state.mode,day:today(),title:run.title,total:run.total,records:run.records,skipped:run.skipped||[],effort,...(run.course?{course:run.course,courseComplete:courseProgress.completedRun(run)}:{})})
  const backup=run;run=null
  if(!save()){run=backup;if(backup.records.length)state.history.pop();return}
  signal('stop');if(backup.course){const parsed=courseProgress.parseId(backup.course.id);if(parsed){const g=parsed.group==='band'?1:0,ci=courses.findIndex(([l,n])=>courseProgress.courseId(g,l,n)===backup.course.id);if(ci>=0){go(2);course(g,ci);if(!courseProgress.completedRun(backup))warn('Результат збережено, але день не зараховано до прогресу: виконай усі підходи, щоб зарахувати цей день.');return}}}go(3)
 }
 function stats(){
  const h=history(),first=month+'-01',reps={}
  for(const v of logs())for(const x of v.records)if(x.reps||x.mode==='hold'){
   const k=x.key
   ;(reps[k]??=[]).push(x.reps||x.seconds)
  }
  return '<div class="ptGrid">'+tile('Заняття',h.length)+tile('Час',format(logs().reduce((n,v)=>n+v.total,0)/1000))+'</div><small>Час лише з виміряних занять</small>'+
   tile('', '<div class="ptRow">'+b('‹','month(-1)')+fmt(first,{month:'long',year:'numeric'})+b('›','month(1)')+'</div><div class="ptWeek">'+days.join(' ').split(' ').map(d=>'<small>'+d+'</small>').join('')+'<i style="display:none"></i>'+Array.from({length:new Date(date(first).getFullYear(),date(first).getMonth()+1,0).getDate()},(_,i)=>'<strong style="'+(i?'':'grid-column:'+(weekday(first)+1))+'" class="'+(h.some(v=>v.day===add(first,i))?'hit':'')+'">'+(i+1)+'</strong>').join('')+'</div>')+
   tile('Особисті досягнення',row('Освоєно',badges().length)+badges().map(k=>'<p>'+esc(lookup[k]?.name)+'</p>').join('')+Object.entries(reps).map(([k,v])=>row(esc(lookup[k].name),v[0]+' → '+v.at(-1)+' · рекорд '+Math.max(...v)+(type(lookup[k])==='hold'?' с':' повт.'))).join(''))+
   '<h3>Історія</h3>'+ (h.reverse().map(v=>'<details class="ptTile"><summary>'+esc(v.title)+' · '+esc(v.day)+'</summary>'+(v.records?efforts[v.effort]+report(v):'Попередня версія · без виміру часу')+'</details>').join('')||'<p>Тут з’являться завершені заняття.</p>')
 }
 const tabs=['Головна','Тренування','Огляд','Прогрес','Профіль']
 const icons=[boxerPaths[0],boxerPaths[1],'M12 2a10 10 0 1 0 .01 0M16 8l-2.5 5.5L8 16l2.5-5.5z','M4 20v-6m8 6V9m8 11V3',boxerPaths[2]]
 function renderPage(){
  if(!athleteMode)return
  clearInterval(interval)
  const logo=app.querySelector('header .tag').outerHTML
  const live=run&&screen==='live'
  const body=live?(run.done?'<h1>Результат</h1>'+report(run)+(run.records.length?'<h3>Як було? Збережи результат</h3>'+efforts.map((t,i)=>b(t,'complete('+i+')','ptLink')).join(''):b('Закрити','complete(1)','ptMain')):player()):
  screen==='setup'&&tab===4?setup():(tab?'<h1>'+tabs[tab]+'</h1>':'')+[home,training,overview,stats,()=>modePicker()+tile(esc(boxer.name||'Спортсмен'),row(goals[p.goal],grade[p.level])+row('Тренувань на тиждень',p.days.length)+b('План і налаштування','setup()','ptMain')+b('Дані спортсмена','profile()','ptLink'))][tab]()
  app.innerHTML='<header>'+logo+(live?b('Згорнути','minimize()'):b('До тренера','coach()','coachReturn'))+'</header><div class="pt">'+(run&&!live?b(run.done?'Зберегти результат':'Продовжити заняття','resumeView()','ptMain'):'')+body+'</div>'+
  (p&&!live?'<nav class="bxNav ptNav">'+tabs.map((t,i)=>'<button '+(tab===i?'aria-current="page"':'')+' onclick="athlete.go('+i+')">'+icon(icons[i],t)+t+'</button>').join('')+'</nav>':'')
  if($('#ptResults'))results();if($('.ovTrack'))dots($('.ovTrack'))
  signal(live&&run.since?'active':'idle')
  if(live&&!run.done){interval=setInterval(tick,200);tick()}
 }
 function go(i){screen='';tab=i;renderPage();scrollTo(0,0)}
 function resumeView(){modal.close();screen='live';renderPage();scrollTo(0,0)}
 function suspend(){if(run?.since){run.ms=elapsed();run.since=null;save()}}
 window.addEventListener('pagehide',suspend)
 // Persist elapsed time without crediting time spent away after process eviction.
 setInterval(()=>{if(run?.since){run.ms=elapsed();run.since=Date.now();save()}},5000)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){suspend();if(athleteMode&&run)renderPage()}})
 window.addEventListener('DOMContentLoaded',()=>{if(run){if(run.since){run.since=null;save()}screen='live';switchRole(true)}})
 return {browse,dots,slide,renderPage,planExercise,backToPlan,liveExercise,dismissSheet(){modal.close()},expandShelf,course,courseDay,courseExercise,courseStart,closeCourse,courseProfile,quickPreview,quickFilter,go,configure,generator,generate,coach(){screen='';tab=0;switchRole(false)},preview,edit,card,choose,start,finish,complete,resumeView,pause:togglePause,
 clearGear(){document.querySelectorAll('[name=gear]').forEach(e=>e.checked=false)},
 setup(){if(run)return resumeView();screen='setup';renderPage()},switchMode,profile(){editBoxer();if(!boxing())for(const k of ['stance','focus'])modal.querySelector('[name='+k+']').closest('label').hidden=true},
 search(q){filter.q=q;results()},filters(el){filter.cat=el.children[0].value;filter.lv=el.children[1].value;results()},
 toggle(k){filter[k]=!filter[k];renderPage()},
 mark(i,k){const v=db[i].key;state[k]=state[k].includes(v)?state[k].filter(x=>x!==v):state[k].concat(v);save();if(boxing())modal.close();renderPage();card(i)},
 custom(){plan={title:'Моє тренування',items:[],circle:false,mode:state.mode,context:structuredClone(p)};edit()},
 load(i){plan=structuredClone(state.saved[i]);if(plan.items.some(x=>!allowed(lookup[x.key],context())))return show(none+closeBtn());edit()},
 preset(){const t=prompt('Назва програми',plan.title)?.trim();if(!t)return;plan.title=t;plan.mode=state.mode;state.saved.push(structuredClone(plan));save();modal.close();go(1)},
 change(i,input,k){if(!input.checkValidity()||!input.value){input.value=plan.items[i][k];return}if(!boxing()&&plan.items[i][k]===+input.value)return;plan.items[i][k]=+input.value;const top=modal.scrollTop;edit();modal.querySelectorAll('details')[i].open=true;modal.scrollTop=top},
 move(i,n){const a=plan.items;a.splice(i+n,0,a.splice(i,1)[0]);edit()},circle(){plan.circle=!plan.circle;edit()},remove(i){plan.items.splice(i,1);edit()},
 narrow(el){for(const e of $('#ptOptions').children)e.hidden=!e.innerText.toLowerCase().includes(el.value.toLowerCase())},
 replace(i,j,live){const x=db[j];if(!allowed(x,live?run.context||p:context()))return;if(live){run.total+=run.ms;delete current().actual;delete current().actualRir;const next=entry(x,run.context||p);current().key=x.key;current().value=Math.min(current().value,next.value);current().rir=next.rir;current().repRange=next.repRange;current().rest=current().side===1?0:Math.max(current().rest,next.rest);run.ms=0;save();resumeView()}else{if(i<0)plan.items.push(entry(x));else plan.items[i]={...entry(x),part:plan.items[i].part};edit()}},
 swap(){suspend();renderPage();choose(0,true)},reps(v){current().actual=v;save()},recordRir(v){if(v==='')delete current().actualRir;else current().actualRir=Math.max(0,Math.min(4,Number(v)));save()},
 end(){suspend();run.total+=run.ms;run.done=true;save();renderPage()},minimize(){suspend();go(0)},
 month(n){const d=date(month+'-01');d.setMonth(d.getMonth()+n);month=iso(d).slice(0,7);renderPage()}
 }
})()
