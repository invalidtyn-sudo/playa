// Athlete workspace. Retain the coach data and the original training library.
const athlete=(()=>{
 const key='tatami.personal.1', levels=['foundation','beginner','intermediate','advanced'],grade=['База','Початковий','Середній','Високий']
 const sports=['Бокс','Власна вага','Калістеніка','Функціональний','Кардіо','Мобільність','Відновлення']
 const goals=['Загальна форма','Сила','Схуднення','Витривалість','Техніка','Відновлення']
 const programs=['Усе тіло','Верх тіла','Ноги','Прес','Сила','Витривалість','Координація','Техніка боксу','Робота ніг','Швидкість','Розминка','Заминка','Калістеніка','Мобільність','Відновлення']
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
  const x={key:'fit-'+j+'-'+i,name,hint,group:groups[j],j,i,level_group:levels[lv],eligible_levels:levels.slice(Math.max(1,lv)),equipment:j===3&&i<2?['safe_wall']:[],training_mode:'solo',contact_policy:'none',auto_plan_eligible:true}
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
  const x={key:'cal-'+n,name,hint,j,i,mode,group:'Калістеніка',level_group:levels[i],eligible_levels:levels.slice(Math.max(1,i)),equipment:n===5?['safe_wall']:[],training_mode:'solo',contact_policy:'none',auto_plan_eligible:true}
  db.push(x);return x
 })
 const lookup=Object.fromEntries(db.map(x=>[x.key,x]))
 const read=()=>{try{return JSON.parse(localStorage.getItem(key)||'{}')}catch{return {}}}
 let state={fav:[],saved:[],history:[],skills:[],...read()},p=state.profile||{dirs:[0],days:[0,2,4],level:1,gear:[],limits:[],goal:0,time:1},run=state.run,plan,tab=0,screen='',filter={},month=today().slice(0,7),interval
 state.mode??=p.dirs.includes(0)?'boxing':'fitness'
 const boxing=()=>state.mode==='boxing'
 const boxingPrograms=[7,8,9]
 const isBox=x=>!!x&&(x.key.startsWith('base-')||['basis','foot','tech','def','combo','speed','tactic','apparatus','partner'].includes(x.primary_category)||
 /^bx_(power_01[01]|warm_006|end_(002|006|007|008|010|011|015|016|017|019|020|021)|coord_(015|016|020|022|023|025|026))$/.test(x.key))
 const visible=x=>!!x&&isBox(x)===boxing()
 const catalog=()=>db.filter(visible)
 const directions=()=>boxing()?[0]:p.dirs.some(Boolean)?p.dirs.filter(Boolean):[3]
 const inMode=v=>v.mode?v.mode===state.mode:(v.records||v.items).some(x=>isBox(lookup[x.key]))===boxing()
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
 const kit=x=>x.equipment.map(k=>equip[k]||k).join(', ')||'Без інвентарю'
 const select=(name,list,v)=>'<select aria-label="'+esc(({goal:'Ціль',time:'Час',level:'Рівень',cat:'Категорія',lv:'Рівень вправи'})[name])+'" name="'+name+'">'+list.map((t,i)=>'<option value="'+i+'" '+(i==v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'
 const checks=(name,list,vs)=>'<div class="ptGrid">'+list.map((s,i)=>'<label><input type="checkbox" name="'+name+'" value="'+i+'" '+(vs.includes(i)?'checked':'')+'><span>'+esc(s)+'</span></label>').join('')+'</div>'
 const days=['Пн','Вт','Ср','Чт','Пт','Сб','Нд'], kits=Object.keys(equip)
 const limits=['Без стрибків','Без опори на руки','Без вправ на підлозі','Без присідань та випадів','Без ударів']
 function setup(){
  const q=p
  return '<h1>Твій план</h1><form class="ptForm" onsubmit="event.preventDefault();athlete.configure(this)">'+
  (boxing()?'':tile('Напрями',checks('dirs',sports.slice(1),directions().map(i=>i-1))))+
  tile('Параметри','<label>Ціль'+select('goal',goals,q.goal)+'</label><label>Рівень'+select('level',grade,q.level)+'</label><label>Час на заняття'+select('time',['10 хв','15 хв','20 хв','30 хв'],q.time)+'</label>')+
  tile('Дні тренувань','<p>Частота на тиждень дорівнює кількості вибраних днів.</p>'+checks('days',days,q.days))+
  tile('Інвентар','<details><summary>'+(q.gear.length?q.gear.length+' вибрано':'Без обладнання')+'</summary><p>Залиш порожнім для занять без обладнання.</p>'+b('Без обладнання','clearGear()')+checks('gear',Object.values(equip),q.gear.map(k=>kits.indexOf(k)))+'</details>')+
  tile('Обмеження',checks('limits',limits,q.limits)+'<label><input name="mute" type="checkbox" '+(q.mute?'checked':'')+'> Без звукових сигналів</label>')+
  '<button class="ptMain">Зберегти план</button></form>'
 }
 function configure(form){
  const f=new FormData(form),many=k=>f.getAll(k).map(Number)
  if(!boxing()&&!many('dirs').length||!many('days').length)return warn('Обери хоча б один напрям і день.')
  p={dirs:boxing()?p.dirs:many('dirs').map(i=>i+1),days:many('days'),gear:many('gear').map(i=>kits[i]),limits:many('limits'),level:+f.get('level'),goal:+f.get('goal'),time:+f.get('time'),mute:f.has('mute')}
  if(save())go(0)
 }
 const matches=x=>x.level_group==='foundation'||x.eligible_levels?.includes(levels[p.level])
 function allowed(x){
  if(!x||!matches(x)||!['solo','solo_equipment'].includes(x.training_mode)||x.requires_coach||!x.auto_plan_eligible||!['none','equipment_only'].includes(x.contact_policy)||!x.equipment.every(k=>p.gear.includes(k)))return false
  // Only reviewed movement families are suggested when restrictions are selected.
  if(!p.limits.length)return true
  if(x.mode&&x.j!==2&&(p.limits.includes(1)||p.limits.includes(2)))return false
  if(x.j!==undefined)return !p.limits.some(i=>[[],[3,6],[4,5,6],[2,7],[]][i].includes(x.j))
  if(['bx_warm_002','bx_warm_003','bx_warm_004','bx_warm_005','bx_rec_004','bx_coord_003'].includes(x.key))return true
  return x.key.startsWith('base-')&&!p.limits.includes(4)&&!p.limits.includes(3)&&(!p.limits.includes(0)||['basis','tech','combo','def'].includes(x.primary_category))
 }
 const box=(start,count)=>extra.slice(start,start+count).map(x=>lookup['base-'+x.title_ru])
 const named=(...keys)=>keys.map(k=>lookup['bx_'+k])
 const mobility=named('warm_002','warm_003','warm_004','warm_005'),recovery=named('rec_004')
 const skills=[box(0,2),box(2,6),box(8,8),box(16,8),box(24,8),box(32,8)]
 skills[2].unshift(...named('foot_010','foot_011','foot_004'))
 skills[4].unshift(...named('apparatus_001','apparatus_003','combo_004'))
 skills[3].unshift(...named('def_006','def_007'))
 const speed=named('speed_001','speed_002','tech_018')
 const balance=named('coord_003','coord_021','coord_022','coord_033')
 const [walk,side,legs,press,hips,core,back,rise]=fit
 const push=[press[0],press[1],cal[0],press[2],press[3],cal[4]]
 const plank=[cal[1],cal[2],cal[3]]
 const pull=named('strength_009','strength_014','strength_015')
 const hold=[...named('strength_004','strength_005'),...plank]
 const sections=[
 [legs,push,side,back,hips,core],[push,pull,back,push],[legs,rise,hips,[cal[5]]],[core,hold,back,core],
 [legs,push,pull,hips,core],[walk,side,rise,walk,legs,side],[balance,side,back],[skills[0],skills[1],skills[3],skills[4]],
 [skills[0],skills[2],skills[5]],[skills[1],speed,skills[5]],[walk,...mobility.map(x=>[x])],
 [walk,recovery],[push,pull,plank,core,back],mobility.map(x=>[x]),[walk,recovery,[mobility[0]]]]
 const type=x=>x.mode||(x.default_dose?.reps_per_set?'reps':hold.includes(x)?'hold':x.j!==undefined?[2,3,4,5,6,7].includes(x.j)?'reps':'time':['basis','foot','tech','def','combo','speed','end'].includes(x.primary_category)?'round':'time')
 const units={reps:'повт.',time:'с',hold:'с утримання',round:'с раунду'}
 const last=()=>logs().at(-1)
 function entry(x){
  const mode=type(x),effort=last()?.effort,step=effort===2?-1:effort===0?1:0
  const value=mode==='reps'?Math.min(Number.parseInt(x.default_dose?.reps_per_set)||12,5+p.level+step):mode==='round'?60+15*p.level+10*step:mode==='hold'?15+5*p.level+5*step:30+5*p.level+5*step
  return {key:x.key,mode,value,sets:1,rest:effort===2?45:30}
 }
 function tasks(d){
  let list=d.items.flatMap((it,i)=>Array.from({length:it.sets},(_,j)=>({...it,i,j})))
  if(d.circle)list.sort((a,b)=>Number(a.part==='Заминка')-Number(b.part==='Заминка')||a.j-b.j)
  return list
 }
 const duration=d=>tasks(d).reduce((n,x,i,arr)=>n+(x.mode==='reps'?0:x.value)+(i<arr.length-1?x.rest:0),0)
 const period=d=>d.items.some(x=>x.mode==='reps')?format(duration(d))+' + час на повтори':format(duration(d))
 const weekday=s=>(date(s).getDay()+6)%7
 function pick(dir){
  return [[7,9,8,7,7,8],[0,4,0,0,4,4],[12,12,12,12,12,12],[0,4,5,5,6,0],[5,5,5,5,6,5],[13,13,13,13,13,13],[14,14,14,14,14,14]][dir][p.goal]
 }
 function build(id){
  const d={title:programs[id],items:[],circle:[0,5,6].includes(id)}
  const prior=last()?.records.map(r=>r.key)||[]
  const main=[]
  for(const pool of sections[id]){
   const choices=pool.filter(visible).filter(allowed).sort((x,y)=>{
    const rank=x=>Number(main.includes(x))*20+Number(prior.includes(x.key))*2-Math.min(p.level,levels.indexOf(x.level_group))+Number(x===cal[0]&&p.gear.includes('safe_wall')&&p.level<2)*3
    return rank(x)-rank(y)
   })
   if(choices.length)main.push(choices[0])
  }
  if(id===2&&main.length&&main[0]===cal[5])main.length=0
  if(!main.length||([1,12].includes(id)&&!main.some(x=>push.includes(x)||pull.includes(x)))||([7,8,9].includes(id)&&!main.some(x=>type(x)==='round')))return d
  const budget=[600,900,1200,1800][p.time]
  const standalone=[10,11,13,14].includes(id)
  const warmup=standalone?[]:(boxing()?[mobility[0],mobility[1]]:[walk[0],mobility[0]]).filter(allowed).map(x=>({...entry(x),value:60,rest:10,part:'Розминка'}))
  const finish=standalone?[]:[recovery[0]].filter(allowed).map(x=>({...entry(x),value:40,part:'Заминка'}))
  const body=main.map(entry)
  if(id===7&&body.some(x=>x.mode==='round'))body.forEach(x=>{if(x.mode==='round')x.value=Math.min(120,x.value+15*p.time)})
  const estimate=()=>duration(d)+tasks(d).filter(x=>x.mode==='reps').length*60
  d.items=[...warmup,...body,...finish]
  while(estimate()>budget&&body.length>1){body.pop();d.items=[...warmup,...body,...finish]}
  for(let loop=1;loop<Math.min(5,p.time+2);loop++){
   body.forEach(x=>x.sets++)
   if(estimate()>budget||last()?.effort===2){body.forEach(x=>x.sets--);break}
  }
  if(!d.circle&&last()?.effort!==2)for(const it of body){if(it.sets>=4)continue;it.sets++;if(estimate()>budget)it.sets--}
  return d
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
  const rest=(i<0||last()?.day===today()||last()?.effort===2&&last()?.day===add(today(),-1))
  const d=build(id)
  return week()+'<section class="ptHero"><small>'+sports[dir]+' / '+grade[p.level]+'</small><h1>'+(rest?'Час відновитись':d.title)+'</h1><p>'+(rest?'Сьогодні можна відпочити.':d.items.length?period(d)+' · '+tasks(d).length+' підходів':'Немає сумісних вправ. Зміни напрям або параметри.')+'</p>'+
  b(rest&&!boxing()?'Легке відновлення':'Переглянути план','preview('+(rest&&!boxing()?14:id)+')','ptMain')+'</section>'+
  (rest&&!boxing()?b('Тренуватися · '+d.title,'preview('+id+')','ptLink'):'')+
  '<h3>Швидкий старт</h3><div class="ptGrid">'+(boxing()?boxingPrograms.map(i=>b(programs[i],'preview('+i+')')):sports.slice(1).map((t,i)=>b(t,'preview('+pick(i+1)+')'))).join('')+'</div>'
 }
 function training(){
  return b('＋ Своє тренування','custom()','ptMain')+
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
 const withGear=(x,k)=>k?x.equipment.includes(k):!x.equipment.length
 function overview(){
  if(screen==='catalog')return b('‹ До огляду','go(2)','ptLink')+(browseGear?'<h3>'+esc(equip[browseGear])+'</h3>':'')+catalogue()
  const first=pick(direction(0))
  const ids=[...new Set([first,...(boxing()?boxingPrograms:[0,5,12,2,4])])].filter(i=>build(i).items.length).slice(0,boxing()?3:4)
  const slides=ids.map(i=>{
   const plan=build(i),photo=boxing()?i-7:[1,3,12].includes(i)?5:[2,4].includes(i)?4:3
   return '<button class="ovCard" onclick="athlete.preview('+i+')"><span class="ovPhoto" style="background-position:'+['0.2%','50%','99.8%'][photo%3]+' '+(photo<3?'0%':'97%')+'"></span><span class="ovInfo"><strong>'+plan.title+'</strong><small>'+grade[p.level]+' · '+plan.items.length+' вправ</small><span class="ovAction"><span>'+period(plan)+'</span><b>Почати →</b></span></span></button>'
  }).join('')
  const gear=gearOptions().filter(([k])=>catalog().some(x=>withGear(x,k)))
  const arrows=ids.length>1?'<div class="ovArrows">'+[-1,1].map(n=>'<button type="button" aria-label="'+(n<0?'Попереднє тренування':'Наступне тренування')+'" onclick="athlete.slide('+n+')">'+icon(n<0?'M15 6l-6 6 6 6':'M9 6l6 6-6 6','')+'</button>').join('')+'</div>':''
  return '<div class="ovHead"><h2>Для тебе</h2>'+arrows+'<p>'+goals[p.goal]+' · '+p.days.length+' дн. на тиждень</p></div>'+
   (slides?'<div class="ovTrack" onscroll="athlete.dots(this)">'+slides+'</div><div class="ovDots">'+ids.map((_,i)=>'<i></i>').join('')+'</div>':none)+
   '<h2>Інвентар</h2><div class="ovGear">'+gear.map(([k,t,g])=>b('<span>'+icon(gearPaths[g],t)+'</span>'+t,"browse('"+k+"')")).join('')+'</div>'+
   b(row('Бібліотека вправ','Показати все ›'),'browse()','ptLink')+
   gear.map(([k,t])=>'<section class="ovSet">'+b(row(t,'Усі ›'),"browse('"+k+"')",'ptLink')+catalog().filter(x=>withGear(x,k)).slice(0,3).map(x=>b(esc(x.name)+'<small>'+level(x)+'</small>','card('+db.indexOf(x)+')','ptLink')).join('')+'</section>').join('')
 }
 function browse(k){
  filter={free:k===''};browseGear=k||'';screen='catalog';renderPage();scrollTo(0,0)
 }
 function slide(n){
  const el=$('.ovTrack')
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
  const found=catalog().filter(x=>(!browseGear||withGear(x,browseGear))&&(!filter.video||x.video_refs?.length)&&(!filter.free||!x.equipment.length)&&(!+filter.cat||x.group===list[filter.cat-1])&&(!+filter.lv||x.level_group===levels[filter.lv-1])&&(!filter.mine||matches(x))&&(!filter.fav||state.fav.includes(x.key))&&[x.name,x.alias,x.group,x.goal_ru,muscles[x.j],kit(x)].join(' ').toLowerCase().includes((filter.q||'').toLowerCase().trim()))
  $('#ptResults').innerHTML='<p>'+found.length+' вправ</p>'+found.map(x=>b('<small>'+esc(x.group)+' · '+level(x)+'</small><br>'+esc(x.name)+(state.fav.includes(x.key)?' ★':''),'card('+db.indexOf(x)+')','ptLink')).join('')
 }
 function card(i){
  const x=db[i],f=x.j!==undefined
  const strengthMuscles=[2,3,4,5,5,2,5,6,6,7,2,2,4,6,6,3,5,6,3,2,3,4,2,5,3,2]
  const muscle=x.primary_category==='strength'?muscles[strengthMuscles[Number(x.key.slice(-3))-1]]:''
  const pic='<div class="ptPic" role="img" aria-label="'+esc(x.group)+'">'+(f?icon(['M4 21l6-8 4 1 4 7M7 10l5-5 5 5 5-1M12 5v8','M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5','M4 20h7l-4-8h9l-3-8M6 7h14','M2 18h20M3 15l13-6 3 6M20 5a2 2 0 1 0 .1 0','M1 18h22M4 16l9-7 6 7','M4 19h16M5 15l5 2 4-8 6 1','M1 8h17l-1 9h-5M7 8v10','M4 20h16M4 16l9-3V3'][x.j],x.group):portrait(1))+'</div>'
  const actions=b(state.fav.includes(x.key)?'★ В обраних':'☆ До обраних','mark('+i+',\'fav\')')+b(state.skills.includes(x.key)?'✓ Освоєно':'Вмію виконувати','mark('+i+',\'skills\')')
  if(!f){
   openDrills()
   $('#libRows button[data-id="'+x.index+'"]').click()
   $('#libDetail .libBack').onclick=()=>modal.close()
   $('#libDetail h3').insertAdjacentHTML('afterend',(muscle?'<p>'+muscle+'</p>':'')+(!x.goal_ru?'<p>Мета · '+esc(x.group)+'</p>':'')+(!x.video_refs?.length&&!drillMap(x)?pic:'')+'<div class="ptGrid">'+actions+'</div>')
   return
  }
  const series=x.j===3?push:x.mode&&x.j===5?plank:fit[x.j],pos=series.indexOf(x)
  show('<div class="row"><small>'+level(x)+'</small>'+closeBtn()+'</div><h2>'+x.name+'</h2>'+pic+'<div class="ptGrid">'+actions+'</div><p>'+kit(x)+' · '+muscles[x.j]+'</p>'+tile('Мета', ['Ритм','Координація','Сила ніг','Сила рук','Стабільність таза','Контроль корпусу','Рівновага','Контроль опори'][x.j])+tile('Як виконувати',x.hint)+tile('Типова помилка',mistakes[x.j])+tile('Простіше',pos>0?series[pos-1].hint:'Зменш амплітуду. Зроби один повільний повтор і перевір рівновагу.')+tile('Складніше',pos>=0&&pos<series.length-1?series[pos+1].hint:'Додай паузу в кінці руху, зберігаючи контроль.'))
 }
 const none='<p>Немає сумісних вправ. Перевір рівень, обмеження й інвентар у профілі.</p>'
 const summary=x=>x.sets+' × '+x.value+' '+units[x.mode]+(lookup[x.key].default_dose?.per_side?' на бік':'')
 function preview(id){plan=build(id);edit()}
 function edit(){
  const used=plan.items.map(x=>lookup[x.key])
  show('<div class="row"><h2>'+esc(plan.title)+'</h2>'+closeBtn()+'</div><p>'+grade[p.level]+' · '+goals[p.goal]+' · '+period(plan)+'</p><p>'+kit({equipment:[...new Set(used.flatMap(x=>x.equipment))]})+'</p>'+
  (plan.items.length?b(run?'Повернутися до активного заняття':'Почати тренування','start()','ptMain'):plan.title==='Моє тренування'?'<p>Додай першу вправу, потім обери кількість підходів та відпочинок.</p>':none)+
  b(plan.circle?'Коловий порядок ✓':'За підходами','circle()','ptLink')+
  plan.items.map((x,i)=>'<details class="ptTile"><summary>'+esc(used[i].name)+'<br><small>'+(x.part?x.part+' · ':'')+summary(x)+'</small></summary><p>'+esc(used[i].hint)+'</p>'+
  '<div class="ptGrid">'+Object.entries({sets:'Підходи',value:units[x.mode],rest:'Відпочинок, с'}).map(([k,v])=>'<label>'+v+'<input type="number" min="'+(k==='rest'?0:1)+'" max="'+(k==='sets'?10:600)+'" value="'+x[k]+'" onchange="athlete.change('+i+',this,\''+k+'\')"></label>').join('')+'</div><div class="ptGrid">'+(i?b('↑ Вище','move('+i+',-1)'):'')+(i<used.length-1?b('↓ Нижче','move('+i+',1)'):'')+b('Замінити','choose('+i+')')+b('Прибрати','remove('+i+')')+'</div></details>').join('')+
  b('＋ Додати вправу','choose(-1)','ptLink')+(plan.items.length?b('Зберегти програму','preset()','ptLink'):''))
 }
 function choose(i,live=false){
  const original=live?run.list[run.at]:plan.items[i],x=original&&lookup[original.key]
  const candidates=catalog().filter(y=>allowed(y)&&(!x||x!==y&&(x.j!==undefined?x.j===y.j:x.group===y.group)&&type(x)===type(y)))
  show('<div class="row"><h2>Вправи</h2>'+b('Назад',live?'resumeView()':'edit()')+'</div><input type="search" placeholder="Пошук" oninput="athlete.narrow(this)"><div id="ptOptions">'+(candidates.map(y=>b(esc(y.name)+' · '+level(y),'replace('+i+','+db.indexOf(y)+','+live+')','ptLink')).join('')||none)+'</div>')
 }

 const signal=action=>document.dispatchEvent(new CustomEvent('personalClock',{detail:action}))
 const elapsed=()=>run.ms+(run.since?Math.max(0,Date.now()-run.since):0)
 const current=()=>run.list[run.at]
 function start(){
  if(run)return resumeView()
  if(!plan.items.length||plan.items.some(x=>!allowed(lookup[x.key])))return
  modal.close()
  run={title:plan.title,list:tasks(plan),at:0,records:[],ms:0,total:0,since:Date.now(),rest:0}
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
   if(!skip)run.records.push({...x,reps,seconds:Math.floor(spent/1000)})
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
  '<progress value="'+run.at+'" max="'+run.list.length+'"></progress><h2>'+esc(run.rest?'Віднови дихання':a.name)+'</h2><output id="ptClock"></output>'+
  (reps?'<label>Виконано повторів · ціль '+x.value+(a.default_dose?.per_side?' на бік · разом':'')+'<input id="ptReps" type="number" inputmode="numeric" min="1" max="999" value="'+esc(x.actual??x.value*(a.default_dose?.per_side?2:1))+'" oninput="athlete.reps(this.value)"></label>':'')+
  '<p>'+esc(run.rest?'Підготуйся до наступного підходу.':a.hint)+'</p>'+
  (next?row('Далі',esc(lookup[next.key].name)):'<small>Останній підхід</small>')+
  '<div class="ptControls">'+b(run.since?'Пауза':'Продовжити','pause()')+b(run.rest?'Далі':'Готово','finish()','ptMain')+
  (!run.rest?b('Пропустити','finish(true)')+b('Замінити','swap()'):'')+'</div>'+b('Завершити заняття','end()','ptLink')+'</div>'
 }
 function report(h){
  const sum=k=>h.records.reduce((n,x)=>n+x[k],0)
  return tile('',row('Загальний час',format(h.total/1000))+row('Підходи',h.records.length)+row('Раунди',h.records.filter(x=>x.mode==='round').length)+row('Повтори',sum('reps'))+
   h.records.map(x=>row(esc(lookup[x.key]?.name||x.key),x.reps?x.reps+' повт.':format(x.seconds))).join(''))
 }
 const efforts=['Легко','Нормально','Важко']
 function complete(effort){
  if(!run?.done)return
  if(run.records.length)state.history.push({mode:state.mode,day:today(),title:run.title,total:run.total,records:run.records,effort})
  const backup=run;run=null
  if(!save()){run=backup;if(backup.records.length)state.history.pop();return}
  signal('stop');go(3)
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
 return {browse,dots,slide,renderPage,go,configure,coach(){screen='';tab=0;switchRole(false)},preview,edit,card,choose,start,finish,complete,resumeView,pause:togglePause,
 clearGear(){document.querySelectorAll('[name=gear]').forEach(e=>e.checked=false)},
 setup(){if(run)return resumeView();screen='setup';renderPage()},switchMode,profile(){editBoxer();if(!boxing())for(const k of ['stance','focus'])modal.querySelector('[name='+k+']').closest('label').hidden=true},
 search(q){filter.q=q;results()},filters(el){filter.cat=el.children[0].value;filter.lv=el.children[1].value;results()},
 toggle(k){filter[k]=!filter[k];renderPage()},
 mark(i,k){const v=db[i].key;state[k]=state[k].includes(v)?state[k].filter(x=>x!==v):state[k].concat(v);save();modal.close();renderPage();card(i)},
 custom(){plan={title:'Моє тренування',items:[],circle:false};edit()},
 load(i){plan=structuredClone(state.saved[i]);if(plan.items.some(x=>!allowed(lookup[x.key])))return show(none+closeBtn());edit()},
 preset(){const t=prompt('Назва програми',plan.title)?.trim();if(!t)return;plan.title=t;plan.mode=state.mode;state.saved.push(structuredClone(plan));save();modal.close();go(1)},
 change(i,input,k){if(!input.checkValidity()||!input.value){input.value=plan.items[i][k];return}plan.items[i][k]=+input.value;const top=modal.scrollTop;edit();modal.querySelectorAll('details')[i].open=true;modal.scrollTop=top},
 move(i,n){const a=plan.items;a.splice(i+n,0,a.splice(i,1)[0]);edit()},circle(){plan.circle=!plan.circle;edit()},remove(i){plan.items.splice(i,1);edit()},
 narrow(el){for(const e of $('#ptOptions').children)e.hidden=!e.innerText.toLowerCase().includes(el.value.toLowerCase())},
 replace(i,j,live){const x=db[j];if(!allowed(x))return;if(live){run.total+=run.ms;delete current().actual;current().key=x.key;run.ms=0;save();resumeView()}else{if(i<0)plan.items.push(entry(x));else plan.items[i].key=x.key;edit()}},
 swap(){suspend();renderPage();choose(0,true)},reps(v){current().actual=v;save()},
 end(){suspend();run.total+=run.ms;run.done=true;save();renderPage()},minimize(){suspend();go(0)},
 month(n){const d=date(month+'-01');d.setMonth(d.getMonth()+n);month=iso(d).slice(0,7);renderPage()}
 }
})()
