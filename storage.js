function migrate(d){
d.plans??=[]
for(const p of d.plans)p.template=true
d.clients??=[]
for(let p of d.places)p.type=({'Детский сад':'Дитсадок','Другое':'Інше'})[p.type]||p.type
for(let e of d.events){e.sport??=e.pid?0:1;e.people??=[]}
for(let c of [...d.clients]){
let linked=d.events.filter(e=>e.people.includes(c.id))
let boxing=linked.filter(e=>e.sport===1)
if(boxing.length&&boxing.length<linked.length){
let copy={...c,id:uid(),sport:1}
d.clients.push(copy)
for(let e of boxing)e.people=e.people.map(i=>i===c.id?copy.id:i)
c.sport=0
}else c.sport=linked.length?linked[0].sport:(c.sport===1?1:0)
}
for(let e of d.events)if(e.sport===1&&e.pid){
let p=d.places.find(x=>x.id===e.pid)
if(p){e.address=p.address||e.address;e.note=[p.name,p.note,e.note].filter(Boolean).join('\n');e.pid=''}
}
return d}
function backup(){
show('<div class="row"><h2>Мої дані</h2><button onclick="modal.close()">Закрити</button></div><p>Записи зберігаються лише на цьому пристрої. Збережіть копію перед перенесенням або очищенням даних.</p><a id="export" class="primary wide" download="tatami-'+today()+'.json">Завантажити копію</a><p>Відновити з файлу</p><input type="file" id="restore" accept=".json">')
$('#export').href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(data))
$('#restore').onchange=async ev=>{try{
let d=migrate(JSON.parse(await ev.target.files[0].text())),ids=new Set(),valid=x=>{if(typeof x.id!=='string'||!(/^[a-z0-9]+$/).test(x.id)||ids.has(x.id))return false;ids.add(x.id);return typeof x.address==='string'&&typeof x.note==='string'}
if(!Array.isArray(d.plans)||!d.plans.every(p=>valid({...p,address:""})&&[0,1,2].includes(p.kind)&&typeof p.title==="string"&&typeof p.steps==="string"&&(p.template===undefined||typeof p.template==="boolean"))||!d.clients.every(c=>valid({...c,address:""})&&typeof c.name==="string"&&typeof c.phone==="string")||!d.places.every(p=>valid(p)&&types.includes(p.type)&&typeof p.name==='string')||!d.events.every(e=>valid(e)&&[0,1,2].includes(e.sport)&&(e.workout===undefined||typeof e.workout==="string")&&Array.isArray(e.people)&&e.people.every(id=>d.clients.some(c=>c.id===id))&&typeof e.day==='string'&&/^\d{4}-\d\d-\d\d$/.test(e.day)&&iso(date(e.day))===e.day&&typeof e.time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)&&[0,1,2].includes(e.status)&&(e.pid===''||d.places.some(p=>p.id===e.pid))))throw Error()
if(confirm('Замінити поточні записи? Проєктів у копії — '+d.places.length+', занять — '+d.events.length+', планів і заготовок — '+d.plans.length))save(d)
}catch{warn('Не вдалося прочитати копію')}}}
