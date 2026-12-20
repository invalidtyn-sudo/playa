function choose(n){clientView=false;mode=n;render()}
function projectsView(k,sorted){
let html=""
let project=k==="places"
html+='<div class="switch">'+sports.map((t,i)=>btn(t,'choose('+i+')',mode===i?'chosen '+(i?'boxing':''):'')).join('')+'</div>'
if(!mode)html+='<div class="row"><h2>'+(project?'Заклади':'Клієнти джиу-джитсу')+'</h2>'+btn(project?'Клієнти':'Заклади','clientView=!clientView;render()')+'</div>'
if(mode)html+='<div class="row"><h2>Клієнти боксу</h2>'+btn('＋ Тренування',"edit('events')")+'</div>'
html+=data[k].filter(x=>project||x.sport===mode).map(x=>{
let history=sorted.filter(e=>project?e.pid===x.id:e.people.includes(x.id)).reverse()
return `<article><div class="avatar ${mode?'warm':''}">${esc(Array.from(x.name.trim())[0]?.toUpperCase()||"•")}</div><hgroup><small>${project?esc(x.type):esc(x.phone||'Клієнт')}</small><h2>${esc(x.name)}</h2></hgroup>${notes(x.address)}${notes(x.note)}<details><summary>Заняття · проведено ${history.filter(e=>e.status===1).length}</summary>${history.map(e=>btn(label(e.day)+' '+e.time+' · '+eventSports[e.sport]+' · '+statuses[e.status],`day='${e.day}';go(0)`,'wide')).join('')||'Поки немає записів'}</details><div class="actions">${btn('＋ Заняття',`edit('events','','${x.id}')`,'primary')}${project?route(x.address):x.phone?'<a href="tel:'+x.phone.replace(/[^0-9+]/g,'')+'">Подзвонити</a>':''}${editBtn(k,x.id)}</div></article>`}).join('')||empty(project?'Додайте дитсадок, школу або зал':'Додайте клієнта, щоб записати його на заняття')
return html
}