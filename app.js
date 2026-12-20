function render(){
let sorted=[...data.events].sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time)),k=tab===1&&!mode&&!clientView?'places':tab===1?'clients':'events',html=`<header><span class="tag"><svg viewBox="0 0 36 36" aria-hidden="true"><defs><linearGradient id="silver" x1="0" y1="0" x2="1" y2=".35" spreadMethod="reflect"><stop stop-color="#7ef5df"/><stop offset=".28" stop-color="#fff"/><stop offset=".5" stop-color="#7b9bca"/><stop offset=".59" stop-color="#e6fbff"/><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#72eacc"/></linearGradient></defs><rect width="36" height="36" rx="11" fill="#0b152e"/><path fill="white" d="M6 10H30L27 15H20L13 27H7L14 15H6Z M23 17L29 27H22L19.5 23Z"/></svg>МОЄ ТАТАМІ</span><div class="tools">${btn(root.dataset.theme==='dark'?icon('M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19','Світла тема'):icon('M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z','Темна тема'),'toggleTheme()')}${btn(icon('M4 12h.5m7.5 0h.5m7.5 0h.5','Мої дані'),'backup()')}</div></header><div class="row"><h1>${titles[tab]}</h1>${btn(icon('M12 4v16M4 12h16','Додати'),tab===3?'templates?planForm():assignPlan()':`edit('${k}')`,'primary')}</div>`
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
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
let g=document.querySelector('#silver')
if(g){g.innerHTML+='<animateTransform attributeName="gradientTransform" type="translate" values="-1 0;1 0;-1 0" dur="6s" repeatCount="indefinite"/>'}
}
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


