function edit(k,id='',ref='',d=day,sourceId=''){
let v=by(k,id)||{},field=(t,n,value='',type='text',required=false)=>`<label>${t}<input name="${n}" type="${type}" value="${esc(v[n]??value)}" ${required?'required':''}></label>`,select=(t,n,arr,val)=>`<label>${t}<select name="${n}">${arr.map(([a,b])=>`<option value="${a}" ${a===val?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`,address=field('Місто й адреса для Google Карт','address'),name=field('Назва','name','','text',true),body=''
if(k==='places')body=name+select('Тип','type',types.map(t=>[t,t]),v.type)+address
const sportOptions=sports.map((t,i)=>[i,t])
if(k==='clients')body=select('Вид спорту','sport',sportOptions,v.sport??mode)+field('Ім’я','name','','text',true)+field('Телефон','phone','','tel')
if(k==='events'){
let source=by('plans',sourceId)
if(source)v={sport:eventSports.indexOf(disciplines[source.kind]),workout:workoutText(source),templateId:source.template?source.id:""}
let initial=v.sport??by('clients',ref)?.sport??(place(ref)?0:mode)
body=select('Вид тренування','sport',eventSports.map((t,i)=>[i,t]),initial)+select('Проєкт','pid',[['','Без проєкту'],...data.places.map(p=>[p.id,p.name])],v.pid??ref)
body+=sports.map((t,i)=>{
let clients=data.clients.filter(c=>c.sport===i)
return `<fieldset data-mode="${i}"><strong>${i?'Клієнти боксу':'Клієнти джиу-джитсу'}</strong>${clients.map(c=>`<label class="check"><input type="checkbox" name="people" value="${c.id}" ${(v.people||[ref]).includes(c.id)?'checked':''}><span>${esc(c.name)} <small>${esc(c.phone)}</small></span></label>`).join('')}<details ${clients.length?'':'open'}><summary>＋ Новий клієнт</summary>${field('Ім’я','newName')}${field('Телефон','newPhone','','tel')}<small>Клієнта буде додано до списку й записано на заняття після збереження.</small></details></fieldset>`
}).join('')
body+=address+field('Дата','day',d,'date',true)+field('Час','time','16:00','time',true)+select('Статус','status',statuses.map((s,i)=>[i,s]),v.status??0)+`<label>Заготовка<select id="picker" name="templateId"></select></label><label>План заняття<textarea rows="5" name="workout" placeholder="Виберіть заготовку або напишіть план">${esc(v.workout||'')}</textarea></label>`
}
show(`<form><div class="row"><h2>${['Проєкт','Клієнт','Заняття'][kinds.indexOf(k)]}</h2>${closeBtn()}</div>${body}<label>Нотатки<textarea rows="3" name="note">${esc(v.note||'')}</textarea></label><button class="primary wide">Зберегти</button>${id?btn('Видалити',`removeItem('${k}','${id}')`,'danger wide'):''}</form>`)
let f=modal.querySelector('form')
if(k==='events'){
setupWorkout(f,v)
function refresh(){
let boxing=f.elements.sport.value!=='0'
for(let group of f.querySelectorAll('fieldset')){
group.hidden=group.disabled=group.dataset.mode!==f.elements.sport.value
let entry=group.querySelector('details')
entry.hidden=(!boxing&&!!f.elements.pid.value)||!!group.querySelector('input[name="people"]:checked')
for(let input of entry.querySelectorAll('input'))input.disabled=entry.hidden
}
f.elements.pid.parentElement.hidden=boxing
f.elements.address.parentElement.hidden=!boxing&&!!f.elements.pid.value
}
f.addEventListener('change',refresh)
refresh()
}
f.onsubmit=ev=>{ev.preventDefault();let fd=new FormData(f),x=Object.fromEntries(fd);x.id=id||uid()
let next={...data}
if(k==='events'){
x.people=fd.getAll('people')
if(x.sport!=='0')x.pid=''
if(x.newName?.trim()){
let client={id:uid(),name:x.newName.trim(),phone:x.newPhone.trim(),sport:+x.sport,note:''}
next.clients=[...data.clients,client]
x.people.push(client.id)
}else if(x.newPhone?.trim())return warn('Вкажіть ім’я нового клієнта')
delete x.newName;delete x.newPhone;x.sport=+x.sport;x.status=+x.status;if(!schedule.open)day=x.day;if(tab!==2)tab=0}
else if(!(x.name=x.name.trim()))return warn('Заповніть перше поле')
if(k==='clients'){
x.sport=+x.sport
if(id&&v.sport!==x.sport&&data.events.some(e=>e.people.includes(id)))return warn('Клієнт має заняття. Для іншого виду спорту створіть окрему картку.')
mode=x.sport
}
save({...next,[k]:[...data[k].filter(y=>y.id!==id),x]})}}
function removeItem(k,id){if(data.events.some(e=>e.pid===id||e.people.includes(id)))return warn('Спочатку від’єднайте запис від занять.');if(confirm('Видалити запис?'))save({...data,[k]:data[k].filter(x=>x.id!==id)})}
