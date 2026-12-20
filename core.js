
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal'),key='tatami1',pad=n=>String(n).padStart(2,'0'),iso=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-'),today=()=>iso(new Date()),date=s=>new Date(s+'T12:00:00'),fmt=(s,opts)=>date(s).toLocaleDateString('uk-UA',opts),esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2)
let data,day=today(),tab=0
const titles=['Календар','Проєкти','Графік','Плани'],statuses=['Заплановано','Проведено','Скасовано'],types=['Дитсадок','Школа','Інше'],place=id=>data.places.find(p=>p.id===id)
function save(next){try{localStorage.setItem(key,JSON.stringify(next))}catch{warn('Не вдалося зберегти. Перевірте вільне місце й налаштування браузера.');return}data=next;modal.close();render();if(schedule.open)showMonth(monthDay,true)}
function go(n){if(n===tab)return;tab=n;render();window.scrollTo(0,0)}
function route(a){return a?'<a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(a)+'">↗ Маршрут</a>':''}
function notes(s){return s?'<p class="muted">'+esc(s)+'</p>':''}
const sports=['Джиу-джитсу','Бокс'],kinds=['places','clients','events'],by=(k,id)=>data[k].find(x=>x.id===id),label=d=>fmt(d,{weekday:'short',day:'numeric',month:'long'}),add=(s,n)=>{let d=date(s);d.setDate(d.getDate()+n);return iso(d)}
let mode=0
const disciplines=['Муай-тай','Бокс','Джиу-джитсу']
let discipline=0,clientView=false
const root=document.documentElement
const icon=(path,title)=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${title}"><path d="${path}"/></svg>`
function applyTheme(t){root.dataset.theme=t;document.querySelector('meta[name="theme-color"]').content=t==='dark'?'#0c101b':'#f3f5fa'}
function toggleTheme(){applyTheme(root.dataset.theme==='dark'?'light':'dark');render();try{localStorage.setItem('tatami-theme',root.dataset.theme)}catch{warn('Не вдалося зберегти тему')}}
function warn(text){let box=document.createElement('div');box.className='error';box.role='alert';box.textContent=text;let host=modal.open?modal:app;host.querySelector('.error')?.remove();host.prepend(box);box.scrollIntoView({block:'nearest'})}
function boot(){
try{
applyTheme(localStorage.getItem('tatami-theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))
data=migrate(JSON.parse(localStorage.getItem(key)||'{"places":[],"events":[]}'))
render()
}catch{app.innerHTML='<h2>Не вдалося завантажити дані</h2><p class="error" role="alert">Перевірте доступ до сховища браузера. Записи не змінено.</p><button onclick="location.reload()">Повторити</button>';$('#nav').innerHTML=''}
}

const btn=(txt,fn,c='')=>`<button type="button" class="${c}" onclick="${fn}">${txt==='‹'?icon('M15 6l-6 6 6 6','Назад'):txt==='›'?icon('M9 6l6 6-6 6','Далі'):txt}</button>`,editBtn=(k,id)=>btn('Змінити',`edit('${k}','${id}')`),empty=t=>'<div class="panel empty muted"><svg viewBox="0 0 80 64" aria-hidden="true"><rect x="14" y="10" width="49" height="44" rx="10" fill="#dbe3ff" transform="rotate(-12 39 32)"/><g transform="rotate(7 40 32)" stroke="#274eee" stroke-width="2.5" stroke-linecap="round"><rect x="20" y="11" width="46" height="44" rx="10" fill="#f6f8ff"/><path d="M21 25H65M32 7V16M54 7V16M33 35H52M33 42H43"/></g><circle cx="63" cy="49" r="9" fill="#ff7745"/><path stroke="white" stroke-width="2" d="M63 44V54M58 49H68"/></svg>'+t+'</div>'
function show(html){modal.innerHTML=html;if(!modal.open)modal.showModal();modal.scrollTop=0}
const closeBtn=()=>btn('Закрити','modal.close()')
