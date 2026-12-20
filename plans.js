function choosePlan(i){
if(discipline===i)return
discipline=i
app.querySelectorAll('.disciplines button').forEach((button,n)=>button.setAttribute('aria-pressed',String(n===discipline)))
refreshPlans()
}
function refreshPlans(){
app.querySelectorAll('.library button').forEach((button,n)=>button.classList.toggle('primary',Boolean(n)===templates))
app.querySelector('#planList').innerHTML=planItems()
}
let templates=false
const eventSports=[...sports,'Муай-тай']
function library(value){if(templates!==value){templates=value;refreshPlans()}}
function plansView(){
return '<div class="switch disciplines">'+disciplines.map((name,i)=>`<button type="button" title="${name}" aria-label="${name}" aria-pressed="${discipline===i}" onclick="choosePlan(${i})">${portrait(i)}<span>${name}</span></button>`).join('')+'</div><div class="row library">'+btn('Мої плани','library(false)',templates?'':'primary')+btn('Заготовки','library(true)',templates?'primary':'')+'</div>'+
'<div id="planList">'+planItems()+'</div>'
}
function upcoming(){
return data.events.filter(e=>e.status===0&&e.day>=today()&&eventSports[e.sport]===disciplines[discipline]).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time))
}
function eventInfo(e){
return '<strong>'+label(e.day)+' · '+esc(e.time)+'</strong>'+notes([place(e.pid)?.name||e.address,...e.people.map(id=>by('clients',id)?.name)].filter(Boolean).join(' · '))+notes(e.note)
}
function assignPlan(pid=''){
let free=upcoming().filter(e=>!e.workout?.trim())
let p=by('plans',pid)
show(`<div class="row"><h2>Виберіть заняття</h2>${closeBtn()}</div><p>${disciplines[discipline]}${p?' · '+esc(p.title):''}</p>`+
(free.map(e=>`<article>${eventInfo(e)}${btn(p?'Прив’язати до заняття':'Вибрати заготовку',p?`linkPlan('${e.id}','${pid}')`:`pickWorkout('${e.id}')`,'primary wide')}</article>`).join('')||
'<div class="blank">Немає запланованих занять без плану. Перевірте графік або додайте заняття.</div>'+btn('Перейти до графіка','modal.close();go(2)','wide')))
}
function linkPlan(id,pid){
if(!upcoming().some(e=>e.id===id&&!e.workout?.trim()))return warn('Заняття вже недоступне')
templates=false
applyWorkout(id,pid,false)
}
function detachPlan(id){
if(confirm('Прибрати план із заняття? Заняття й заготовка залишаться.'))save({...data,events:data.events.map(e=>e.id===id?{...e,workout:'',templateId:''}:e)})
}
function planItems(){
const items=data.plans.filter(p=>p.kind===discipline)
if(!templates){
const linked=upcoming().filter(e=>e.workout?.trim())
return btn('＋ Прив’язати заготовку','assignPlan()','wide')+(linked.map(e=>`<article>${eventInfo(e)}<h2>${esc(e.workout.split('\n')[0])}</h2><details><summary>План тренування</summary>${notes(e.workout)}</details><div class="actions">${btn('Змінити',`pickWorkout('${e.id}')`)}${btn('Відв’язати',`detachPlan('${e.id}')`,'danger')}</div></article>`).join('')||'<div class="blank">Немає планів на найближчі заняття.</div>')+
(!items.length?btn('Створити заготовку','planForm()','wide'):'')
}
return items.map(x=>`<article><h2>${esc(x.title)}</h2><details><summary>Вправи та нотатки</summary>${notes(x.steps)}${notes(x.note)}</details>
${btn('Прив’язати до заняття',`assignPlan('${x.id}')`,'primary wide')}<div class="actions">${btn('Нове заняття',`edit('events','','',day,'${x.id}')`)}${btn('Редагувати',`planForm('${x.id}')`)}${btn('Видалити',`removeItem('plans','${x.id}')`,'danger')}</div></article>`).join('')+btn('＋ Нова заготовка','planForm()','wide')
}
function workoutText(p){return [p.title,p.steps,p.note].filter(Boolean).join('\n\n')}
function setupWorkout(f,v){
const picker=f.querySelector('#picker'),box=f.elements.workout
let last,selected=""
function refreshPicker(){
let sport=+f.elements.sport.value
if(sport===last)return
last=sport
let items=data.plans.filter(p=>disciplines[p.kind]===eventSports[sport]&&p.template)
picker.replaceChildren(new Option(items.length?'Вибрати заготовку':'Немає заготовок для цього напряму',''))
items.forEach(p=>picker.add(new Option(p.title,p.id)))
picker.disabled=!items.length
selected=items.find(p=>p.id===v.templateId&&v.sport===sport)?.id??items.find(p=>workoutText(p)===box.value)?.id??''
picker.value=selected
}
picker.onchange=()=>{
let p=by('plans',picker.value)
if(p&&box.value.trim()&&box.value!==workoutText(p)&&!confirm('Замінити текст плану цього заняття?')){
picker.value=selected
return
}
if(p)box.value=workoutText(p)
selected=picker.value
}
f.elements.sport.addEventListener('change',refreshPicker)
refreshPicker()
}
function planForm(id=''){
library(true)
const x=data.plans.find(p=>p.id===id)||{title:'',steps:'',note:''}
show(`<form><div class="row"><h2>${templates?(id?'Редагувати заготовку':'Нова заготовка'):(id?'Редагувати план':'Новий план')}</h2>${closeBtn()}</div><label>Напрям<select name="kind">${disciplines.map((n,i)=>`<option value="${i}" ${discipline===i?'selected':''}>${n}</option>`).join('')}</select></label><label>Назва тренування<input required name="title" placeholder="Базова техніка" value="${esc(x.title)}"></label><label>Детальний план · вправи, раунди, відпочинок<textarea required name="steps" rows="9" placeholder="Розминка — 10 хв&#10;Робота в парах — 3 раунди по 2 хв&#10;Заминка — 5 хв">${esc(x.steps)}</textarea></label><label>Нотатки<textarea name="note" rows="2">${esc(x.note)}</textarea></label><button class="primary wide">${templates?'Зберегти заготовку':'Зберегти план'}</button></form>`)
modal.querySelector('form').onsubmit=e=>{
e.preventDefault()
let p=Object.fromEntries(new FormData(e.target))
p.title=p.title.trim();p.steps=p.steps.trim()
if(!p.title||!p.steps)return warn('Вкажіть назву та вправи.')
p.template=true;p.id=id||uid();discipline=p.kind=Number(p.kind)
save({...data,plans:[p,...data.plans.filter(y=>y.id!==id)]})
}
}

function pickWorkout(id){
const e=by('events',id),sport=eventSports[e.sport],existing=!!e.workout?.trim()
const choices=data.plans.filter(p=>p.template&&disciplines[p.kind]===sport)
show(`<div class="row"><h2>Заготовки</h2>${closeBtn()}</div><strong>${sport} · ${label(e.day)} · ${esc(e.time)}</strong>${notes(place(e.pid)?.name||e.address)}${notes(e.people.map(i=>by('clients',i)?.name).join(', '))}
${existing?'<details><summary>Поточний план</summary>'+notes(e.workout)+'</details>':''}
${choices.map(p=>`<section class="panel"><h2>${esc(p.title)}</h2><details><summary>Переглянути вправи</summary>${notes(p.steps)}${notes(p.note)}</details>
${btn(existing?'Додати в кінець':'Додати до заняття',`applyWorkout('${id}','${p.id}',false)`,'primary wide')}
${existing?btn('Замінити план',`applyWorkout('${id}','${p.id}',true)`,'wide'):''}</section>`).join('')||'<div class="blank">Для цього напряму ще немає заготовок.<p>Створіть першу в розділі «Плани» → «'+sport+'» → «Заготовки».</p></div>'}`)
}
function applyWorkout(id,pid,replace){
const e=by('events',id),p=by('plans',pid)
if(!e||!p?.template||disciplines[p.kind]!==eventSports[e.sport])return warn('Заготовка недоступна')
if(replace&&!confirm('Замінити поточний план цього заняття?'))return
const workout=[!replace&&e.workout?.trim(),workoutText(p)].filter(Boolean).join('\n\n')
save({...data,events:data.events.map(x=>x.id===id?{...x,workout,templateId:p.id}:x)})
}

