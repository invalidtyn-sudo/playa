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
let sessions=upcoming()
let p=by('plans',pid)
show(`<div class="row"><h2>Виберіть заняття</h2>${closeBtn()}</div><p>${disciplines[discipline]}${p?' · '+esc(p.title):''}</p>`+
(sessions.map(e=>`<article>${eventInfo(e)}${e.workout?.trim()?notes("Є план · "+e.workout.split("\n")[0]):""}${btn(p?'Прив’язати до заняття':'Вибрати заготовку',p?`linkPlan('${e.id}','${pid}')`:`pickWorkout('${e.id}')`,'primary wide')}</article>`).join('')||
'<div class="blank">Немає запланованих занять. Перевірте графік або додайте заняття.</div>'+btn('Перейти до графіка','modal.close();go(2)','wide')))
}
function linkPlan(id,pid){
if(!upcoming().some(e=>e.id===id))return warn('Заняття вже недоступне')
applyWorkout(id,pid,true)
}
function detachPlan(id){
if(confirm('Видалити весь план із заняття? Заняття й заготовка залишаться.'))save({...data,events:data.events.map(e=>e.id===id?{...e,workout:'',templateId:''}:e)})
}
function planItems(){
const items=data.plans.filter(p=>p.kind===discipline)
if(!templates){
const linked=upcoming().filter(e=>e.workout?.trim())
return (!items.length?btn('Створити заготовку','planForm()','wide'):'')+
(linked.map(e=>`<article>${eventInfo(e)}<h2>${esc(e.workout.split('\n')[0])}</h2><details><summary>План тренування</summary>${notes(e.workout)}</details><div class="actions">${btn('Плани заняття',`editWorkout('${e.id}')`)}</div></article>`).join('')||'<div class="blank">Немає планів на найближчі заняття.</div>')
}
return items.map(x=>`<article><h2>${esc(x.title)}</h2><details><summary>Вправи та нотатки</summary>${notes(x.steps)}${notes(x.note)}</details>
${btn('Прив’язати до заняття',`assignPlan('${x.id}')`,'primary wide')}<div class="actions">${btn('Редагувати',`planForm('${x.id}')`)}${btn('Видалити',`removeItem('plans','${x.id}')`,'danger')}</div></article>`).join('')+btn('＋ Нова заготовка','planForm()','wide')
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
if(p&&box.value.trim()){
picker.value=selected
return confirmWorkout(box.value,p,()=>{selected=picker.value=p.id;box.value=workoutText(p)})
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
${btn(existing?'Замінити план':'Додати до заняття',`applyWorkout('${id}','${p.id}')`,'primary wide')}</section>`).join('')||'<div class="blank">Для цього напряму ще немає заготовок.<p>Створіть першу в розділі «Плани» → «'+sport+'» → «Заготовки».</p></div>'}`)
}
function applyWorkout(id,pid,fromLibrary=false){
const e=by('events',id),p=by('plans',pid)
if(!e||!p?.template||disciplines[p.kind]!==eventSports[e.sport])return warn('Заготовка недоступна')
const commit=()=>{
if(fromLibrary)templates=false
save({...data,events:data.events.map(x=>x.id===id?{...x,workout:workoutText(p),templateId:p.id}:x)})
}
if(e.workout?.trim())return confirmWorkout(e.workout,p,commit)
commit()
}


function workoutParts(e){
const library=data.plans.filter(p=>p.template&&disciplines[p.kind]===eventSports[e.sport])
const parts=[]
let rest=e.workout
while(rest){
const match=library.find(p=>workoutText(p)===rest)||library.find(p=>rest.startsWith(workoutText(p)+'\n\n'))
if(!match)return [{text:e.workout,id:e.templateId||''}]
const text=workoutText(match)
parts.push({text,id:match.id})
rest=rest.slice(text.length+2)
}
return parts
}
function editWorkout(id){
const e=by('events',id)
if(!e)return
const parts=workoutParts(e)
const action=(name,path,cls)=>'<button type="button" class="'+cls+'" title="'+name+'" aria-label="'+name+'">'+icon(path,name)+'</button>'
const meta=[place(e.pid)?.name||e.address,...e.people.map(id=>by('clients',id)?.name)].filter(Boolean).join(' · ')
show('<div class="planEditor"><div class="peHead"><div><h2>План тренування</h2><div class="peDate">'+esc(eventSports[e.sport])+' · '+esc(label(e.day))+' · '+esc(e.time)+'</div></div>'+
action('Закрити','M6 6l12 12M6 18L18 6','peClose')+'</div><div class="peBody">'+
(meta?'<div class="peMeta">'+esc(meta)+'</div>':'')+notes(e.note)+

parts.map((part,i)=>'<div class="peLine"><details><summary>'+esc(part.text.split('\n')[0]||'План '+(i+1))+'</summary>'+notes(part.text.split('\n').slice(1).join('\n').trim())+'</details>'+
action('Видалити план '+(i+1),'M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6','peDelete')+'</div>').join('')+'</div></div>')
modal.querySelector('.peClose').onclick=()=>modal.close()
modal.querySelectorAll('.peDelete').forEach((button,i)=>button.onclick=()=>{
const remaining=parts.filter((_,n)=>n!==i)
planNotice('Видалити план?', '«'+parts[i].text.split('\n')[0]+'» буде прибрано лише з цього заняття. Заготовка залишиться.', 'Видалити',()=>{
const workout=remaining.map(part=>part.text).join('\n\n')
const templateId=remaining.length===1?remaining[0].id:''
save({...data,events:data.events.map(x=>x.id===id?{...x,workout,templateId}:x)})
},true)
})
}
function confirmWorkout(text,p,commit){
if(text.trim()===workoutText(p).trim())return planNotice('План уже додано','Ця заготовка вже є в занятті. Повторно її не додано.')
planNotice('Заняття вже має план','Замінити весь поточний план на «'+p.title+'»? Попередній текст буде замінено.', 'Замінити',commit)
}
function planNotice(title,message,ok,commit,danger=false){
const dialog=document.createElement('dialog')
dialog.className='planNotice'
dialog.setAttribute('aria-labelledby','planNoticeTitle')
dialog.innerHTML='<h2 id="planNoticeTitle">'+esc(title)+'</h2><p>'+esc(message)+'</p><div><button autofocus>'+(ok?'Скасувати':'Зрозуміло')+'</button>'+(ok?'<button class="'+(danger?'danger':'primary')+'">'+ok+'</button>':'')+'</div>'
document.body.append(dialog)
dialog.onclose=()=>dialog.remove()
dialog.querySelector('button').onclick=()=>dialog.close()
if(ok)dialog.querySelector('button:last-child').onclick=()=>{dialog.close();commit()}
dialog.showModal()
}
