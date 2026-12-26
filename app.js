let athleteMode=false
function switchRole(value){
 modal.close()
 boxerTab=0;athleteMode=value
 render()
 window.scrollTo(0,0)
}
function roleMenu(){
 show('<div class="row"><h2>Меню</h2>'+closeBtn()+'</div>'+btn('Для спортсмена','switchRole(true)','wide primary')+btn('Мої дані','backup()','wide'))
}
function render(){
 document.body.classList.toggle('athleteMode',athleteMode)
 if(athleteMode)return boxingHome()
let sorted=[...data.events].sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time)),k=tab===1&&!mode&&!clientView?'places':tab===1?'clients':'events',html=`<header><span class="tag"><svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="silver" x1="0" y1="0" x2="1" y2=".35" spreadMethod="reflect"><stop stop-color="#7ef5df"/><stop offset=".28" stop-color="#fff"/><stop offset=".5" stop-color="#7b9bca"/><stop offset=".59" stop-color="#e6fbff"/><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#72eacc"/></linearGradient></defs><rect width="36" height="36" rx="11" fill="#0b152e"/><path fill="white" d="M6 10H30L27 15H20L13 27H7L14 15H6Z M23 17L29 27H22L19.5 23Z"/></svg>МОЄ ТАТАМІ</span><div class="tools">${btn(root.dataset.theme==='dark'?icon('M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19','Світла тема'):icon('M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z','Темна тема'),'toggleTheme()')}${btn(icon('M4 12h.5m7.5 0h.5m7.5 0h.5','Меню'),'roleMenu()')}</div></header><div class="row"><h1>${titles[tab]}</h1>${btn(icon('M12 4v16M4 12h16','Додати'),tab===3?'templates?planForm():assignPlan()':`edit('${k}')`,'primary')}</div>`
if(tab===0){
let list=sorted.filter(e=>e.day===day)
html+=agenda(list)
}else if(tab===2){
html+='<div class="switch scheduleTabs '+(journalMode?'journalOn':'')+'">'+btn('Тиждень','switchSchedule(false)',journalMode?'':'chosen')+btn('Усі тренування','switchSchedule(true)',journalMode?'chosen':'')+'</div>'
html+='<div id="scheduleBody">'+(journalMode?journalView(sorted):scheduleView(day,false,sorted))+'</div>'
}else{
if(tab===3){html+=plansView()}else{
html+=projectsView(k,sorted)
}
}
app.innerHTML=html;if(tab===2)syncScheduleTabs()
window.effects?.(tab===3?-1:tab,discipline)
const icons=["titanium-calendar.png","titanium-projects.png","titanium-timer.png","titanium-plans.png"],nav=$('#nav')
if(!nav.children.length){
nav.innerHTML=titles.map((t,n)=>btn('<img alt="" draggable="false" width="39" height="39" src="'+icons[n]+'">'+t,'go('+n+')')).join('')
mountCoachTools(nav)
}
const index=tab<2?tab:tab+1
nav.style.setProperty('--slide',index*100+'%')
Array.from(nav.children).forEach((el,n)=>{
el.classList.toggle('on',n===index)
if(n===index)el.setAttribute('aria-current','page')
else el.removeAttribute('aria-current')
})
}
window.addEventListener('DOMContentLoaded',boot,{once:true})
if(location.protocol==='https:'&&'serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')



let boxerTab=0
const boxerKey='tatami.boxer.v1'
let boxer={name:'',focus:0,stance:'Не вказано',log:[]}
try{const saved=JSON.parse(localStorage.getItem(boxerKey));if(Array.isArray(saved?.log))Object.assign(boxer,saved)}catch{}
const boxingSessions=[
 ['Основи боксу','Базова техніка','Знайди зручну стійку, додай рух і спробуй першу серію прямих ударів.','#ff985c','M5 19l4-4m6-6 4-4M3 14l7 7M14 3l7 7M9 9l6 6M6 6l12 12',
 'Стійка · Злегка зігни коліна, тримай руки біля підборіддя.',
 'Джеб · Повільно випрямляй передню руку й повертай у захист.',
 'Два прямих · Поєднай джеб і прямий задньою рукою. Після серії зроби крок назад.'],
 ['Рух у стійці','Робота ніг','Попрацюй над рівновагою та зміною дистанції без ударів.','#b7d866','M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
 'Кроки вперед і назад · Починай рух ближньою до напрямку ногою.',
 'Бічні кроки · Не схрещуй ноги. Зберігай ширину стійки.',
 'Зміна напрямку · Чергуй короткі кроки з паузами у стійці.'],
 ['Захист після удару','Захист','Відпрацюй повернення рук у захист після кожної атаки.','#aa97ff','M12 3l8 3v6q0 6-8 10-8-4-8-10V6Z',
 'Захист · Підборіддя трохи вниз, лікті ближче до корпуса.',
 'Ухили · Плавно зміщуй голову вбік, зберігай рівновагу.',
 'Джеб і вихід · Поверни руку до обличчя та зроби крок убік.'],
 ['Бій з тінню','Комбінації','З’єднай рух, джеб і прямий удар у короткі серії.','#61c9c7','M2 8l10-5 10 5-10 5Z M2 12l10 5 10-5M2 16l10 5 10-5',
 'Рух · Пересувайся легкими кроками в стійці.',
 'Подвійний джеб · Між серіями змінюй дистанцію.',
 'Вільні серії · Чергуй один і два прямих, завершуй кроком убік.'],
 ['Темп і витривалість','Фізпідготовка','Працюй у рівному темпі й чергуй рух із короткими серіями.','#ed8eb9','M2 12h5l3-8 4 16 3-8h5',
 'Легка хода · Рухайся на місці в комфортному темпі.',
 'Крок і джеб · Після кожного джеба зроби два короткі кроки.',
 'Зміна темпу · Чергуй короткі серії з легкою ходою.']
]
const boxerTabs=['Сьогодні','Тренування','Профіль']
const boxerPaths=['M3 10l9-7 9 7v11h-7v-7h-4v7H3Z','M2 12h20M5 5v14M8 7v10M16 7v10M19 5v14','M12 3a4 4 0 1 0 .01 0M4 21a8 7 0 0 1 16 0']
function boxerGo(i){boxerTab=i;boxingHome();window.scrollTo(0,0)}
function storeBoxer(){
 try{localStorage.setItem(boxerKey,JSON.stringify(boxer))}catch{alert('Не вдалося зберегти дані спортсмена.')}
}
function boxingHome(){return athlete.renderPage()}
function previousBoxingHome(){
 const logo=app.querySelector('header .tag').outerHTML
 const {log,focus}=boxer
 const count=log.length
 const badge=i=>'<em style="--tone:'+boxingSessions[i][3]+'">'+icon(boxingSessions[i][4],boxingSessions[i][1])+'</em>'
 const arrow=icon('M9 5l7 7-7 7','Переглянути')
 let content=''
 if(boxerTab<2&&fitnessMode)content=boxerTab?fitnessLibrary():fitnessForm()
 else if(boxerTab===0)content=boxerHomeForm()
 else if(boxerTab===1)content=btn('Скласти тренування','genSetup()','primary bxStart')+btn('Бібліотека вправ','openDrills()','bxAlt')+'<p>Бокс · Без інвентарю</p><section class="bxCard bxList">'+boxingSessions.map((w,i)=>btn(badge(i)+'<span><strong>'+w[0]+'</strong><small>3 раунди · 8 хв</small></span>'+arrow,'boxerOpen('+i+')')).join('')+'</section>'
 if(boxerTab===2)content=`<section class="bxCard bxList">${btn(portrait(1)+'<span><strong>'+esc(boxer.name||'Спортсмен')+'</strong></span>'+icon('M4 16L17 3l4 4L8 20l-5 1Z M14 6l4 4','Редагувати'),'editBoxer()')}</section>
 <small>ТВОЇ НАЛАШТУВАННЯ</small><section class="bxCard bxList">${[['Напрям',focus?boxingSessions[focus][1]:'Усі напрями'],['Стійка',esc(boxer.stance)],['Зріст, вага, розмах рук',boxer.height||boxer.weight||boxer.reach?'Змінити':'Додати']].map(([t,v])=>btn('<span>'+t+'</span><small>'+v+'</small>'+arrow,'editBoxer()')).join('')}</section>
 <section class="bxCard"><details><summary>Історія тренувань · ${count}</summary>${log.slice().reverse().map(x=>'<p>'+label(x.day)+' · '+(x.fitness?'Фітнес · '+esc(fitGoals[x.goal][0])+' · '+x.minutes+' хв':x.rounds?esc(genGoals[x.goal]):boxingSessions[x.id][0])+'</p>').join('')||'<p>Завершені тренування з’являться тут.</p>'}</details></section><p>Профіль та історія зберігаються на цьому пристрої.</p>`
 if(boxerTab<2)content=sportChoice()+content
 app.innerHTML='<header>'+logo+btn('До тренера','switchRole(false)','coachReturn')+'</header><div class="bxPage">'+(boxerTab?'<h1>'+boxerTabs[boxerTab]+'</h1>':'')+content+'</div><nav class="bxNav" aria-label="Спортсмен">'+boxerTabs.map((t,i)=>'<button '+(i===boxerTab?'aria-current="page"':'')+' onclick="boxerGo('+i+')">'+icon(boxerPaths[i],t)+t+'</button>').join('')+'</nav>'
}
function editBoxer(){
 const select=(name,title,items,value)=>'<label>'+title+'<select name="'+name+'">'+items.map(([v,t])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'
 show('<form><div class="row"><h2>Профіль</h2>'+closeBtn()+'</div><label>Ім’я<input maxlength="32" name="name" value="'+esc(boxer.name)+'"></label>'+
 select('focus','Напрям',boxingSessions.map((w,i)=>[i,i?w[1]:'Усі напрями']),boxer.focus)+select('stance','Стійка',['Не вказано','Лівостороння','Правостороння'].map(s=>[s,s]),boxer.stance)+
 [['height','Зріст, см'],['weight','Вага, кг'],['reach','Розмах рук, см']].map(([k,t])=>'<label>'+t+'<input type="number" min="1" step="0.1" name="'+k+'" value="'+esc(boxer[k]||'')+'"></label>').join('')+'<button class="primary bxStart">Зберегти</button></form>')
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.target));Object.assign(boxer,values,{focus:+values.focus});storeBoxer();modal.close();boxingHome()}
}
function boxerOpen(id){
 const w=boxingSessions[id]
 show('<div class="row"><h2>'+w[0]+'</h2>'+closeBtn()+'</div><p>Після розминки · 3 раунди по 2 хв · 1 хв між раундами</p>'+w.slice(5).map((tip,i)=>'<p><strong>Раунд '+(i+1)+'</strong><br>'+tip+'</p>').join('')+btn('Почати раунди','boxerStart('+id+')','primary bxStart'))
}
function boxerStart(id){document.dispatchEvent(new CustomEvent('boxingTimer',{detail:{id,title:boxingSessions[id][0]}}))}
function boxerFinished(id,plan){
 boxer.log.push(plan?.fitness?{fitness:true,goal:plan.goal,minutes:plan.minutes,variant:plan.variant,day:today()}:plan?{goal:plan.goal,rounds:plan.rounds,day:today()}:{id,day:today()});storeBoxer()
 if(athleteMode)boxingHome()
}

const drillGroups=[
[
'Стійка|Постав одну ногу трохи попереду, коліна м’які. Руки біля щік. Перенось вагу плавно, не зводь стопи.',
'Рівновага|Зроби короткий крок і завмри на мить. Перевір, чи можеш рушити назад без зайвого кроку.',
'Джеб|Веди передній кулак прямо від щоки й одразу повертай. Задня рука біля обличчя. Не випрямляй лікоть до упору.',
'Задній прямий|М’яко поверни таз і задню стопу разом з ударом. Передня рука біля щоки. Повернись у стійку.',
'Джеб з кроком|Зроби короткий крок передньою ногою з джебом. Підтягни задню ногу. Не тягнися головою вперед.',
'Стоп після серії|Після двох прямих затримайся у стійці. Перевір баланс і повернення рук, потім зміни напрям.',
'Хибний старт|Познач рух переднім плечем, витримай паузу й дай джеб. Наступного разу після фінту відійди.',
'Зміна дистанції|Перший джеб виконай з місця, другий з підходом. Задній прямий додавай лише зі стійкого положення.'
],[
'Крок уперед|Передня нога починає рух, задня проходить таку саму відстань. Зберігай ширину стійки.',
'Крок назад|Відведи задню стопу, потім передню. Залишай корпус над ногами, не відхиляйся назад.',
'Бічний крок|Рушай ногою з боку руху. Другу підтягни без схрещування. Чергуй лівий та правий бік.',
'Квадрат|Один крок уперед, убік, назад і в інший бік. Після кожного кроку відновлюй стійку.',
'Вхід і вихід|Підійди на короткий крок, зупинись і відійди. Змінюй довжину паузи, не підстрибуй.',
'Вихід під кутом|Після джеба зроби короткий діагональний крок убік. Доверни стопи й корпус до уявного суперника.',
'Перекрий шлях|Уяви рух суперника вздовж канатів. Зріж його шлях кроком по діагоналі, не наздоганяй по прямій.',
'Зміна напрямку|Два кроки вбік, фінт плечем, один крок у зворотний бік. Не звужуй стійку на розвороті.'
],[
'Закритий захист|Підніми рукавички до скронь, лікті ближче до ребер. Дивись перед собою. Повернись у звичну стійку.',
'Захист після джеба|Виконай повільний джеб. Поверни кулак тією ж лінією до щоки й на мить закрийся.',
'Розрив дистанції|Уяви прямий удар і зроби короткий крок назад. Зупинися в рівновазі, руки тримай біля обличчя.',
'Малий ухил|Трохи зігни коліна й поверни корпус, змісти голову з лінії удару. Не згинай шию. Чергуй боки.',
'Захист і крок|Закрийся від уявної серії, зроби крок убік і знову повернись обличчям до цілі.',
'Ухил і відповідь|Змісти голову за лінію уявного джеба. Зі стійкого положення дай прямий і вийди вбік.',
'Друга атака|Відійди від першого удару, закрийся від другого. Лише потім відповідай джебом і зміни кут.',
'Вибір захисту|На уявний прямий зроби ухил, на серію закрийся і вийди вбік. Чергуй сценарії без фіксованого ритму.'
],[
'Два джеби|Два повільні удари передньою рукою. Між ними повністю повертай кулак до щоки.',
'Два прямих|Передній прямий, потім задній. Поверни передню руку до обличчя під час другого удару.',
'Джеб і пауза|Зроби джеб, витримай коротку паузу, повтори джеб. Тримай плечі розслабленими.',
'Серія і відхід|Дай два прямих з місця. Поверни руки в захист і зроби крок назад із задньої ноги.',
'Подвійний вхід|Два джеби з місця, потім задній прямий. Зупинись і перевір баланс перед повтором.',
'Повторна атака|Дай два прямих, відійди на пів кроку. Повернись із подвійним джебом і вийди вбік.',
'Оманлива пауза|Покажи джеб, затримайся, потім виконай два прямих. Змінюй тривалість паузи між серіями.',
'Зміна лінії|Два прямих, малий ухил і повторний прямий зі стійки. Завершуй серію бічним виходом.'
],[
'Рівний рух|Рухайся дрібними кроками у стійці в комфортному темпі. Дихай вільно, не затримуй видих.',
'Ритм кроків|Чотири легкі кроки у стійці, потім чотири на місці. Повторюй без стрибків.',
'Рух із джебом|Після кожних трьох кроків зупиняйся для легкого джеба. Не прискорюйся, якщо втрачаєш баланс.',
'Активна пауза|Чергуй два короткі бічні кроки з ходьбою на місці. Розслабляй плечі між підходами.',
'Серія в русі|Виконай два прямих і чотири кроки у стійці. Повторюй у темпі, за якого можеш говорити.',
'Хвилі темпу|Чергуй дві короткі серії прямих із повільним рухом по колу. Віднови дихання перед прискоренням.',
'Рух після захисту|Два прямих, закритий захист, чотири бічні кроки. Змінюй напрямок після кожної серії.',
'Контроль темпу|Чергуй одну швидшу серію з двома повільними. Під час пауз легко рухайся і стеж за точністю.'
]]
const genGoals=['Повне тренування','Базова техніка','Робота ніг','Захист','Комбінації','Витривалість']
const warm='Розминка|Почни з ходьби на місці, додай м’які рухи плечима. Поступово переходь до легких кроків у стійці.'
const cool='Заминка|Перейди на повільну ходьбу. Розслаб руки й плечі, поступово сповільнюй дихання.'
// Each pair indexes drillGroups[group][exercise]. Preserve prerequisites when regenerating.
// Boxing Canada Instruction Beginners ch. 5, AIBA Coaches Manual §2.5.3,
// England Boxing shadow boxing drills weeks 2 and 8. Sequences are app-specific.
for(const [,group,tip] of importedRounds.slice(3))drillGroups[group].push(tip)
const beginnerRoutes=[
 ['00 10 02 21 03 31','00 01 02 30 11 22'],
 ['00 02 03 31 10 04','00 02 10 04 03 31'],
 ['00 10 11 12 14 13','00 10 12 11 13 14'],
 ['00 20 02 21 11 22','00 20 11 22 12 24'],
 ['00 02 30 32 03 31','00 02 32 30 03 31'],
 ['00 40 41 43 02 42','00 40 43 41 10 14']
]
function buildPlan(goal,advanced,n,last=[]){
 const pick=a=>a[Math.floor(Math.random()*a.length)]
 if(!advanced){
  const routes=beginnerRoutes[goal].map(row=>row.split(' ').slice(0,n).map(([g,k])=>drillGroups[g][k]))
  const extra=[0,0,null,1,0,2][goal]
  if(extra!==null){
   const variant=routes[0].slice()
   variant[n-1]=importedRounds[extra][2]
   routes.push(variant)
  }
  const fresh=routes.filter(row=>row.some((x,i)=>x!==last[i]))
  return pick(fresh.length?fresh:routes)
 }
 const focus=goal-1
 const order=goal?[focus,focus,...(n===6?[focus,focus]:[]),focus,focus]:[0,1,2,3,...(n===6?[pick([1,2,3]),4]:[])]
 const rounds=[]
 for(const [i,g] of order.entries()){
  const block=i===0||goal&&i<n-3?drillGroups[g].slice(0,5):drillGroups[g].slice(5)
  const available=block.filter(x=>!rounds.includes(x))
  const fresh=available.filter(x=>!last.includes(x))
  const changed=available.filter(x=>x!==last[i])
  rounds.push(pick(fresh.length?fresh:changed.length?changed:available))
 }
 return rounds
}

let draftPlan,genSerial=0
function genSetup(){
 const field=(label,name,options,value)=>'<label>'+label+'<select name="'+name+'">'+options.map((x,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
 const pref=boxer.generator||{goal:boxer.focus?boxer.focus+1:0}
 show('<form><div class="row"><h2>Конструктор</h2>'+closeBtn()+'</div><p>Бокс без контакту · Без інвентарю</p>'+field('Мета','goal',genGoals,pref.goal)+field('Досвід','exp',['Початківець','Досвідчений'],pref.exp)+field('Тривалість','time',['19 хв · 4 раунди','25 хв · 6 раундів'],pref.time)+'<button class="primary bxStart">Скласти тренування</button></form>')
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const f=e.target.elements
  submitBoxerPlan(f)
 }
}
function genPreview(){
 const {goal,exp,time}=boxer.generator,n=time?6:4
 const last=draftPlan?.rounds||boxer.log.slice().reverse().find(x=>!x.fitness)?.rounds||[]
 const rounds=buildPlan(goal,exp,n,last)
 draftPlan={id:'generated'+(++genSerial),goal,title:genGoals[goal],rounds}
 const row=(x,label)=>{const [name,tip]=x.split('|');return '<details><summary>'+label+' · '+name+'</summary><p>'+tip+'</p></details>'}
 show('<div class="row"><h2>'+draftPlan.title+'</h2>'+closeBtn()+'</div><p>'+(time?25:19)+' хв · '+n+(time?' раундів':' раунди')+' по 2 хв · 1 хв між раундами</p><p>Працюй без контакту, у комфортному темпі. Якщо відчуваєш біль або запаморочення, зупинись.</p><div class="bxList">'+row(warm,'5 хв')+rounds.map((x,i)=>row(x,i+1)).join('')+row(cool,'3 хв')+'</div>'+btn('Почати тренування','startGenerated()','primary bxStart')+btn('Інший варіант','genPreview()','bxAlt')+btn('Змінити параметри','genSetup()','bxAlt'))
 modal.scrollTop=0
}
function startGenerated(){document.dispatchEvent(new CustomEvent('boxingTimer',{detail:draftPlan}))}


function boxerHomeForm(){
 const pref=boxer.generator||{goal:boxer.focus?boxer.focus+1:0,exp:0,time:0}
 const group=(name,title,items)=>'<fieldset><legend>'+title+'</legend>'+items.map((item,i)=>'<label><input type="radio" name="'+name+'" value="'+i+'" '+(pref[name]===i?'checked':'')+' required><span>'+item+'</span></label>').join('')+'</fieldset>'
 return '<form class="bxBuilder" onsubmit="event.preventDefault();submitBoxerPlan(this.elements)">'+
 '<div class="boxingHero"><div><small>БОКС · БЕЗ ІНВЕНТАРЮ</small><h2>Що тренуємо<br>сьогодні?</h2></div>'+portrait(1)+'</div>'+
 group('goal','Обери ціль',genGoals)+group('exp','Твій досвід',['Початківець','Досвідчений'])+
 group('time','Скільки маєш часу?',['19 хв · 4 раунди','25 хв · 6 раундів'])+
 '<button class="primary bxStart">Показати план</button><p>Розминка, раунди й заминка. Таймер запустиш окремо.</p></form>'+
 btn('Готові тренування на 8 хв','boxerGo(1)','bxAlt')
}
function submitBoxerPlan(f){
 boxer.generator={goal:+f.goal.value,exp:+f.exp.value,time:+f.time.value}
 storeBoxer()
 if(athleteMode&&boxerTab===0)boxingHome()
 genPreview()
}


// Bodyweight sessions. Each row contains two entry-level and two advanced choices.
const fitMoves={
 walk:[
 'Хода на місці|Крокуй м’яко, рухай протилежною рукою в такт коліну. Дихай рівно.',
 'Кроки з торканням п’ятою|Почергово став п’яту перед собою й повертай стопу під таз. Додай рух рук.',
 'Швидка хода з коліном|Бадьоро піднімай коліна до зручної висоти. Тримай корпус вертикально, без підскоків.',
 'Коліно до долоні|По черзі піднімай коліно до протилежної долоні. Поверни стопу на підлогу перед зміною ноги.'],
 side:[
 'Приставні кроки|Крок праворуч, пристав ліву стопу. Повтори вліво. Тримай коліна м’якими.',
 'Крок убік з руками|Крокуй убік і розводь руки до рівня плечей. Зводь руки, коли приставляєш ногу. Змінюй бік.',
 'Ковзаняр без стрибка|Широко ступи вбік, трохи зігни опорну ногу. Торкнися підлоги носком іншої ноги позаду. Зміни бік.',
 'Два кроки й підйом коліна|Два швидкі приставні кроки вправо, підніми ліве коліно. Повернись так само вліво.'],
 legs:[
 'Неглибокі присідання|Стопи на ширині плечей. Відведи таз назад і трохи вниз. Підведись, спираючись на всю стопу.',
 'Присідання з паузою|Злегка присядь, затримайся на один рахунок і плавно встань. Коліна рухаються в напрямку носків.',
 'Повільні присідання|Опускайся три рахунки, затримайся на один і встань. П’яти залишай на підлозі.',
 'Випади назад|Відступи однією ногою назад, зігни обидва коліна. Відштовхнися передньою стопою й повернися. Чергуй ноги.'],
 push:[
 'Віджимання від стіни|Долоні на стіні на рівні грудей. Відступи на крок. Наблизь груди до стіни й відтиснись, тримай тіло прямим.',
 'Повільне віджимання від стіни|Долоні трохи ширше плечей. За три рахунки наблизь груди до стіни, потім плавно відштовхнись.',
 'Віджимання|Долоні трохи ширше плечей. Опускай груди й таз одночасно, лікті спрямовуй навскіс назад. За потреби опусти коліна.',
 'Віджимання з паузою|Тримай плечі й таз на одній лінії з п’ятами. Зігни лікті, завмри на мить і відтиснись. Можна з колін.'],
 hips:[
 'Сідничний місток|Ляж на спину, зігни коліна. Натисни стопами в підлогу й підніми таз до лінії плечі — коліна. Повільно опусти.',
 'Місток з утриманням|Лежачи на спині зі зігнутими ногами, підніми таз. Утримуй дві секунди без прогину в попереку. Опусти.',
 'Місток із маршем|Зі спини підніми таз, коліна зігнуті. По черзі трохи відривай стопи від підлоги. Тримай таз рівно.',
 'Місток у повільному темпі|Зі спини підніми таз, спираючись на стопи й плечі. За три секунди плавно опусти таз. Повтори.'],
 core:[
 'Ковзання п’ятою|Ляж на спину, зігни ноги. Повільно відсувай одну п’яту по підлозі й повертай назад. Чергуй ноги, таз нерухомий.',
 'Марш лежачи|На спині зі зігнутими колінами по черзі піднімай одну стопу на кілька сантиметрів. Зберігай положення попереку.',
 'Протилежна рука й нога|Лежачи на спині, підніми руки й зігнуті ноги. Витягни праву руку за голову, ліву ногу вперед. Повернись і зміни бік.',
 'Торкання п’ятою|Ляж на спину, підніми зігнуті ноги, гомілки паралельно підлозі. По черзі торкайся п’ятою підлоги без прогину в попереку.'],
 back:[
 'Рука вперед навкарачки|Долоні під плечима, коліна під тазом. По черзі витягуй руку вперед. Стеж, щоб плечі не розверталися.',
 'Ковзання ногою навкарачки|Долоні під плечима. Ковзай носком назад до випрямлення ноги, потім поверни коліно під таз. Чергуй ноги.',
 'Баланс навкарачки|Витягни праву руку вперед і ліву ногу назад. Затримайся на два рахунки, зберігаючи рівний таз. Зміни бік.',
 'Баланс із підтягуванням|Навкарачки витягни протилежні руку й ногу. Підведи лікоть до коліна під корпусом, випрямись і зміни бік.'],
 rise:[
 'Підйоми на носки|Стопи паралельно. Підніми п’яти й плавно опусти їх. Для рівноваги можна торкатися стіни.',
 'Перенесення ваги|Стопи ширше таза. По черзі м’яко згинай одне коліно й перенось вагу в його бік. Обидві стопи на підлозі.',
 'Присідання з підйомом на носки|Присядь, повністю встань і підніми п’яти. Опусти їх перед наступним присіданням.',
 'Бічні випади|Широко ступи вбік, відведи таз назад і зігни опорну ногу. Відштовхнися всією стопою, повернись у центр. Зміни бік.']
}
const fitGoals=[
 ['Схуднення','Кроки й силові вправи чергуються. Обери темп, у якому можеш говорити.','walk legs side rise walk side'],
 ['Сила','Рухайся повільно. Зупини підхід, щойно втрачаєш контроль над рухом.','legs push rise back hips core'],
 ['Загальна форма','Поєднай рух на ногах, вправи для рук і стабілізацію корпусу.','walk legs push side back hips'],
 ['Витривалість','Підтримуй рівний ритм від першого до останнього інтервалу.','side walk rise side legs walk']
]
const fitLevels=['Початківець','Досвідчений']
let fitnessMode=false,fitnessPlan
function chooseSport(value){
 fitnessMode=value
 boxingHome()
 app.querySelector('.sportChoice [aria-pressed="true"]').focus({preventScroll:true})
}
function sportChoice(){
 return '<div style="margin:0" class="switch scheduleTabs sportChoice '+(fitnessMode?'journalOn':'')+'" role="group" aria-label="Вид тренування">'+['Бокс','Фітнес'].map((name,i)=>'<button aria-pressed="'+(fitnessMode===!!i)+'" class="'+(fitnessMode===!!i?'chosen':'')+'" onclick="chooseSport('+!!i+')">'+name+'</button>').join('')+'</div>'
}
function fitnessForm(){
 const pref=boxer.fitness||{goal:2,exp:0,time:0}
 const group=(key,title,choices)=>'<fieldset><legend>'+title+'</legend>'+choices.map((v,i)=>'<label><input type="radio" required name="'+key+'" value="'+i+'" '+(pref[key]===i?'checked':'')+'><span>'+v+'</span></label>').join('')+'</fieldset>'
 return '<form class="bxBuilder" onchange="saveFitness(this.elements)" onsubmit="event.preventDefault();prepareFitness(this.elements)">'+
 '<div class="boxingHero"><div><small>ФІТНЕС · ВЛАСНА ВАГА</small><h2>Тренування<br>без інвентарю</h2></div><svg aria-hidden="true" viewBox="0 0 100 100" width="30%" fill="none" stroke-width="9" stroke-linecap="round" transform="rotate(-90)"><circle cx="50" cy="50" r="42" stroke="#79f1da" stroke-dasharray="205 270"/><circle cx="50" cy="50" r="29" stroke="#9fbaff" stroke-dasharray="126 185"/><circle cx="50" cy="50" r="16" stroke="white" stroke-dasharray="58 105"/></svg></div>'+
 group('goal','Твоя ціль',fitGoals.map(x=>x[0]))+group('exp','Твій досвід',fitLevels)+group('time','Тривалість',['15 хв · 1 коло','21 хв · 2 кола'])+
 '<button class="primary bxStart">Показати план</button><p>6 вправ у колі · Без стрибків<br>Розминка й заминка входять у час.</p></form>'
}
function buildFitness({goal,exp,time},variant){
 const [name,description,sequence]=fitGoals[goal]
 const work=exp&&goal!==1?40:30,rest=60-work
 const used={}
 const circuit=sequence.split(' ').map(key=>{
  used[key]=(used[key]||0)+1
  return fitMoves[key][2*exp+(used[key]-1+variant)%2]
 })
 const rounds=time?circuit.concat(circuit):circuit
 return {fitness:true,goal,title:'Фітнес · '+name,description,variant,rounds,minutes:time?21:15,
 settings:[rounds.length,work,rest,360,180+rest],
 warm:'Розминка|2 хв ходи на місці, 2 хв кроків убік з рухами плечей, 2 хв легких підйомів колін і неглибоких присідань.',
 cool:'Заминка|Поступово перейди до повільної ходи. Опусти плечі, розслаб руки й віднови спокійне дихання.'}
}
function saveFitness(f){
 boxer.fitness={goal:+f.goal.value,exp:+f.exp.value,time:+f.time.value}
 storeBoxer()
}
function prepareFitness(f){
 saveFitness(f)
 fitnessPreview((boxer.log.slice().reverse().find(x=>x.fitness&&x.goal===boxer.fitness.goal)?.variant+1||0)%2)
}
function fitnessPreview(variant){
 const p=fitnessPlan=buildFitness(boxer.fitness,variant)
 p.id='fitness'+(++genSerial)
 const [,work,rest,,finish]=p.settings
 const row=(label,item)=>{
  const [title,hint]=item.split('|')
  return '<details><summary>'+label+' · '+title+'</summary><p>'+hint+'</p></details>'
 }
 show('<div class="row"><h2>'+fitGoals[p.goal][0]+'</h2>'+closeBtn()+'</div><p>'+p.minutes+' хв · '+fitLevels[boxer.fitness.exp]+' · '+(p.rounds.length===6?'1 коло':'2 однакові кола')+'</p><p>'+p.description+'</p>'+
 (p.rounds.some(x=>x.includes('стіни'))?'<p>Для віджимань потрібна вільна стіна.</p>':'')+
 '<div class="bxList">'+row('6 хв',p.warm)+'<p>Кожна вправа — '+work+' с. Між вправами — '+rest+' с відпочинку.</p>'+
 p.rounds.slice(0,6).map((x,i)=>row(i+1,x)).join('')+row('3 хв '+(finish-180)+' с',p.cool)+'</div>'+
 '<p>Якщо відчуваєш біль або запаморочення, зупинись.</p>'+
 btn('Відкрити таймер','startFitness()','primary bxStart')+btn('Інший варіант','fitnessPreview('+(1-variant)+')','bxAlt')+btn('Змінити параметри','modal.close()','bxAlt'))
}
function startFitness(){
 document.dispatchEvent(new CustomEvent('boxingTimer',{detail:fitnessPlan}))
}
function fitnessLibrary(){
 const categories=['Хода','Рух убік','Ноги','Віджимання','Сідниці','Корпус','Баланс','Опора й ноги']
 return btn('Скласти тренування','boxerGo(0)','primary bxStart')+
 '<p>32 вправи · Власна вага</p>'+Object.values(fitMoves).map((set,k)=>'<section class="bxCard"><strong>'+categories[k]+'</strong>'+set.map((item,i)=>{
 const [title,hint]=item.split('|')
 return (i%2===0?'<p>'+fitLevels[i/2]+'</p>':'')+'<details><summary>'+title+'</summary><p>'+hint+'</p></details>'
 }).join('')+'</section>').join('')
}
