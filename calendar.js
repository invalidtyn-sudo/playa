function selectDay(s){day=s;render()}
function shift(n){let d=date(day);d.setDate(1);d.setMonth(d.getMonth()+n);selectDay(iso(d))}
function calendar(){
let first=date(day.slice(0,7)+'-01'),last=new Date(first.getFullYear(),first.getMonth()+1,0).getDate(),month=fmt(day,{month:'long',year:'numeric'})
let html='<section class="panel calendar"><div class="grid">'+['Пн','Вт','Ср','Чт','Пт','Сб','Нд'].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat((first.getDay()+6)%7)
for(let n=1;n<=last;n++){
let s=day.slice(0,8)+pad(n),ev=data.events.filter(e=>e.day===s&&e.status!==2)
html+='<button class="'+(s===day?'active ':'')+(s===today()?'today':'')+'" onclick="selectDay(\''+s+'\')">'+n+'<span class="dots">'+(ev.some(e=>!e.sport)?'<i></i>':'')+(ev.some(e=>e.sport===1)?'<i class="box"></i>':'')+(ev.some(e=>e.sport===2)?'<i class="thai"></i>':'')+'</span></button>'}
return html+'</div><div class="legend"><i></i>Джиу-джитсу <i class="box"></i>Бокс <i class="thai"></i>Муай-тай</div></section>'}
function artwork(){
return `<svg aria-hidden="true" viewBox="0 0 180 160"><defs><linearGradient id="mat"><stop stop-color="#b6fff0"/><stop offset="1" stop-color="#39d5ad"/></linearGradient></defs>
<g transform="rotate(-12 90 80)"><ellipse cx="94" cy="108" rx="68" ry="27" fill="#102c96" opacity=".38"/>
${[42,21,0].map((dy,i)=>`<g transform="translate(0 ${dy})"><path d="M20 54L92 26L164 54V65Q164 69 158 71L98 95Q92 97 86 95L26 71Q20 69 20 65Z" fill="${['#132d8a','#5085e4','#118e80'][i]}"/><path d="M24 49L86 24Q92 22 98 24L160 49Q168 53 160 57L98 82Q92 84 86 82L24 57Q16 53 24 49Z" fill="${['#4973dc','#b6d7ff','url(#mat)'][i]}"/></g>`).join('')}
<path d="M49 53L92 36L135 53L92 70Z" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/><path d="M79 48H108L103 53H95L84 61H76L87 53H74Z" fill="#124799"/></g></svg>`}

let expanded=false
function agenda(list){
let start=add(day,-((date(day).getDay()+6)%7)),done=list.filter(e=>e.status===1).length,total=list.filter(e=>e.status!==2).length
let strip=Array.from({length:7},(_,i)=>{
let d=add(start,i),ev=data.events.filter(e=>e.day===d&&e.status!==2)
return btn('<small>'+['Пн','Вт','Ср','Чт','Пт','Сб','Нд'][i]+'</small>'+Number(d.slice(-2))+'<span>'+(ev.some(e=>!e.sport)?'<i></i>':'')+(ev.some(e=>e.sport===1)?'<i class="box"></i>':'')+(ev.some(e=>e.sport===2)?'<i class="thai"></i>':'')+'</span>',"selectDay('"+d+"')",d===day?'picked':d===today()?'current':'')
}).join('')
let art=artwork()
return `<div class="row datebar">${btn(fmt(day,{month:'long'}).replace(/^./,c=>c.toUpperCase())+' '+day.slice(0,4)+(expanded?' ⌃':' ⌄'),'expanded=!expanded;render()')}${btn('Сьогодні','selectDay(today())')}${btn('‹',expanded?'shift(-1)':'selectDay(add(day,-7))')}${btn('›',expanded?'shift(1)':'selectDay(add(day,7))')}</div>${expanded?calendar():'<div class="strip">'+strip+'</div>'}
<section class="hero"><div class="aurora" aria-hidden="true"></div>${art}<strong>${day===today()?'Сьогодні':fmt(day,{weekday:'long'})}</strong><div>${fmt(day,{day:'numeric',month:'long'})}</div><footer><b>${done} / ${total}</b> проведено</footer></section>
<div class="row line"><h2>Заняття</h2><small>${list.length}</small></div>${list.map(e=>trainingRow(e)).join('')||'<div class="blank"><strong>День без занять</strong><p>Додайте тренування на обрану дату</p>'+btn('＋ Запланувати',"edit('events')")+'</div>'}`
}

