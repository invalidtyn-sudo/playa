function card(e){
let p=place(e.pid),a=p?.address||e.address
return `<article class="event ${e.sport?"punch":""}"><div class="row"><span class="time">${esc(e.time)}</span><span class="badge ${e.sport?'orange':''}">${eventSports[e.sport]}</span><small class="${e.status===1?'done':''}">${statuses[e.status]}</small></div><h2>${esc(p?.name||a||'Індивідуальне заняття')}</h2>${notes(p?.address)}${notes(p?.note)}${notes(e.people.map(id=>by('clients',id)?.name).join(', '))}${e.workout?'<details><summary>План тренування</summary>'+notes(e.workout)+'</details>':''}${notes(e.note)}${(tab===2||(e.status===0&&e.day>=today()))?(e.workout?.trim()?'<div class="actions">'+btn('Плани заняття',`editWorkout('${e.id}')`)+'</div>':btn('Прив’язати заготовку',`pickWorkout('${e.id}')`,'wide')):''}<div class="actions">${btn(e.status===1?'Скасувати відмітку':'✓ Проведено',`mark('${e.id}')`,'primary')}${route(a)}${editBtn('events',e.id)}</div></article>`}
function mark(id){save({...data,events:data.events.map(e=>e.id===id?{...e,status:e.status===1?0:1}:e)})}
const schedule=document.querySelector('#schedule')
let monthDay
const openDays=new Set()
function toggleDay(button){
const key=button.getAttribute('aria-controls'),expanded=openDays.has(key)
if(expanded)openDays.delete(key);else openDays.add(key)
button.setAttribute('aria-expanded',String(!expanded))
document.getElementById(key).hidden=expanded
}
function scheduleView(day,fullSchedule,sorted){
let html=''
let start=fullSchedule?day.slice(0,7)+'-01':add(day,-((date(day).getDay()+6)%7))
let count=fullSchedule?new Date(date(start).getFullYear(),date(start).getMonth()+1,0).getDate():7
let end=add(start,count-1),week=sorted.filter(e=>e.day>=start&&e.day<=end),short=s=>fmt(s,{day:'numeric',month:'short'})
html+=`<section class="panel calendar week"><div class="row">${btn('‹',fullSchedule?'moveMonth(-1)':'selectDay(add(day,-7))')}<h2>${fullSchedule?fmt(day,{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase()):short(start)+' — '+short(end)}</h2>${btn('›',fullSchedule?'moveMonth(1)':'selectDay(add(day,7))')}</div><div class="row"><span>Проведено ${week.filter(e=>e.status===1).length} із ${week.filter(e=>e.status!==2).length}</span>${btn('Сьогодні',fullSchedule?'showMonth(today())':'selectDay(today())')}</div></section>`
if(!fullSchedule)html+=btn('Відкрити весь графік','showMonth(day)','primary wide')
for(let i=0;i<count;i++){let d=add(start,i),list=week.filter(e=>e.day===d)
const title=label(d)+(d===today()?' · сьогодні':''),plus=btn('＋',`edit('events','','','${d}')`)
if(!list.length){html+=`<div class="row section"><h2>${title}</h2>${plus}</div><small>Вільний день</small>`;continue}
const key=(fullSchedule?'month-':'week-')+d,opened=openDays.has(key)
const hint='Занять: '+list.length+' · '+list.slice(0,3).map(e=>e.time).join(', ')+(list.length>3?'…':'')
html+=`<div class="row section"><button class="dayToggle" aria-expanded="${opened}" aria-controls="${key}" onclick="toggleDay(this)"><span><strong style="display:block;font-weight:700">${title}</strong><small>${esc(hint)}</small></span><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>${plus}</div><div id="${key}" ${opened?'':'hidden'}>${list.map(card).join('')}</div>`
}

return html
}
function showMonth(d,keep=false){
monthDay=d
let panel=document.querySelector('#monthContent'),y=keep?schedule.scrollTop:0
panel.innerHTML=scheduleView(d,true,[...data.events].sort((a,b)=>a.time.localeCompare(b.time)))
if(!schedule.open)schedule.showModal()
schedule.scrollTop=y
}
function moveMonth(n){let d=date(monthDay);d.setDate(1);d.setMonth(d.getMonth()+n);showMonth(iso(d))}
let journalMode=false
const journalFilters={status:'',sport:'',pid:'',client:''}
function switchSchedule(value){
 if(journalMode===value)return
 journalMode=value
 syncScheduleTabs()
 const sorted=[...data.events].sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))
 $('#scheduleBody').innerHTML=value?journalView(sorted):scheduleView(day,false,sorted)
}
function syncScheduleTabs(){
 const tabs=$('.scheduleTabs')
 tabs.classList.toggle('journalOn',journalMode)
 Array.from(tabs.children).forEach((el,i)=>{
  const active=Boolean(i)===journalMode
  el.classList.toggle('chosen',active)
  el.setAttribute('aria-pressed',String(active))
 })
}
function journalSelect(key,label,items){
 const value=journalFilters[key]
 if(!items.some(([id])=>String(id)===value))journalFilters[key]=''
 return `<label>${label}<select name="${key}" onchange="journalFilters[this.name]=this.value;updateJournal()"><option value="">Усі</option>${items.map(([id,name])=>`<option value="${esc(id)}" ${String(id)===value?'selected':''}>${esc(name)}</option>`).join('')}</select></label>`
}
function journalView(sorted){
 const choices=list=>list.map(p=>[p.id,p.name])
 const fields=journalSelect('status','Статус',[[0,'Майбутні'],[1,'Проведені'],[2,'Скасовані']])+journalSelect('sport','Вид спорту',eventSports.map((v,i)=>[i,v]))+journalSelect('pid','Проєкт',choices(data.places))+journalSelect('client','Клієнт',choices(data.clients))
 return `<details class="journalFilters" ${Object.values(journalFilters).some(Boolean)?'open':''}><summary>Фільтри</summary><div>${fields}</div>${btn('Скинути фільтри','resetJournal()','wide')}</details><div id="journalRows">${journalRows(sorted)}</div>`
}
function resetJournal(){
 for(const key in journalFilters)journalFilters[key]=''
 render()
}
function updateJournal(){
 $('#journalRows').innerHTML=journalRows([...data.events].sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time)))
}
function journalRows(sorted){
 const f=journalFilters,now=new Date(),stamp=today()+pad(now.getHours())+':'+pad(now.getMinutes())
 const rows=sorted.filter(e=>(!f.status||(String(e.status)===f.status&&(f.status!=='0'||e.day+e.time>=stamp)))&&(!f.sport||String(e.sport)===f.sport)&&(!f.pid||f.pid===e.pid)&&(!f.client||e.people.includes(f.client)))
 if(!rows.length)return empty(data.events.length?'За цими фільтрами занять немає':'Тренувань поки немає')
 let prev='',html='<small>Усього занять: '+rows.length+'</small>'
 for(const e of rows){
 if(e.day!==prev){html+='<h2 class="journalDay">'+fmt(e.day,{weekday:'short',day:'numeric',month:'long',year:'numeric'})+'</h2>';prev=e.day}
 const persons=e.people.map(id=>by('clients',id)?.name).filter(Boolean).join(', ')
 html+=trainingRow(e,persons)
 }
 return html
}

function trainingRow(e,persons){
 const project=place(e.pid),address=project?.address||e.address
 const title=project?.name||persons||address||'Індивідуальне заняття'
 const plan=e.workout?.trim(),sport=eventSports[e.sport]
 const arrow=icon('M6 9l6 6 6-6','Розгорнути')
 const clipboard=icon('M9 5H5v16h14V5h-4M9 3h6v4H9ZM9 12h6M9 16h4','План')
 return `<div class="trainingRow" data-sport="${e.sport}">
 <details class="trainingFold"><summary>
 <span class="trainingTop"><b>${esc(e.time)}</b><span>${esc(sport)}</span></span>
 <span class="trainingTitle">${esc(title)}</span>
 ${e.status?'<small class="'+(e.status===1?'done':'muted')+'">'+statuses[e.status]+'</small>':''}
 ${arrow}</summary>
 <div class="trainingBody">
 ${persons!==title?notes(persons):''}${address!==title?notes(address):''}${notes(project?.note)}${notes(e.note)}
 ${plan?'<details class="trainingPlan"><summary>'+clipboard+'План тренування'+arrow+'</summary>'+notes(plan)+'</details>':btn('Прив’язати заготовку',"pickWorkout('"+e.id+"')",'trainingLink')}
 <div class="trainingActions">${btn(e.status===1?'Скасувати відмітку':'✓ Проведено',"mark('"+e.id+"')",'trainingMark')}${route(address)}</div>
 </div></details>
 <button type="button" class="trainingMore" aria-label="Дії заняття о ${esc(e.time)}" aria-haspopup="dialog" onclick="trainingOptions('${e.id}')">${icon('M4 12h.5m7.5 0h.5m7.5 0h.5','Дії')}</button></div>`
}
function trainingOptions(id){
 const e=by('events',id)
 if(!e)return
 show('<div class="row"><h2>'+esc(e.time)+' · '+esc(eventSports[e.sport])+'</h2>'+closeBtn()+'</div>'+
 btn(icon('M4 16L17 3l4 4L8 20l-5 1Z M14 6l4 4','Змінити')+'Редагувати',"edit('events','"+id+"')",'wide')+
 (e.workout?.trim()?btn('Плани заняття',"editWorkout('"+id+"')",'wide'):''))
}
