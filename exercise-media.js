// Local exercise-specific illustrations. Never assign a standard push-up clip
// to knee, incline, narrow, explosive or other distinct push-up variations.
const exerciseMedia=(()=>{
 const push=Object.freeze({url:'media/pushup-v6-loop.mp4',poster:'media/pushup-v6-poster.jpg'})
 const localLoop=stem=>Object.freeze({url:'media/'+stem+'-loop.mp4',poster:'media/'+stem+'-poster.jpg'})
 const squat=localLoop('bx_strength_001-v6')
 const lunge=localLoop('bx_strength_006-v2')
 const bridge=localLoop('bx_strength_003-v1')
 const jack=localLoop('ft_end_002-v3b')
 const deadBug=localLoop('bx_strength_007-v2')
 const registry=Object.freeze({
  bx_strength_016:push,'fit-3-2':push,
  bx_strength_001:squat,
  bx_strength_006:lunge,'fit-2-3':lunge,
  bx_strength_003:bridge,'fit-4-0':bridge,
  ft_end_002:jack,
  bx_strength_007:deadBug,'fit-5-2':deadBug
 })
 const localVideo=/^media\/[a-z0-9/_-]+\.(mp4|webm|gif)$/i
 const localPoster=/^media\/[a-z0-9/_-]+\.(jpg|jpeg|png|webp)$/i
 const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 function asset(x){
  if(!x)return null
  const k=x.id||x.key,known=Object.hasOwn(registry,k)?registry[k]:null
  if(known)return known
  return typeof x.demo_url==='string'&&localVideo.test(x.demo_url)?{url:x.demo_url,poster:typeof x.demo_poster==='string'&&localPoster.test(x.demo_poster)?x.demo_poster:''}:null
 }
 function markup(x,{autoplay=true}={}){
  const a=asset(x)
  if(!a)return ''
  const label=safe('3D-демонстрація: '+(x.title_uk||x.name||x.title_ru||'вправа'))
  const failure=' onerror="this.hidden=true;this.nextElementSibling.hidden=false"'
  const fallback='<p class="exercise-demo-fallback" hidden>Демонстрація недоступна. Скористайся описом техніки нижче.</p>'
  const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  if(/\.gif$/i.test(a.url))return '<img class="exercise-demo-img" src="'+safe(a.url)+'" alt="'+label+'" loading="lazy"'+failure+'>'+fallback
  // GIF-like surface: no native transport panel. The whole frame is a
  // keyboard-accessible play/pause button; reduced motion still starts paused.
  return '<button type="button" class="exercise-loop" data-demo-label="'+label+'" aria-label="Відтворити · '+label+'" onclick="exerciseMedia.toggle(this)">'+
   '<video class="exercise-demo-video" muted loop playsinline '+(autoplay&&!reduce?'autoplay ':'')+'preload="metadata" aria-hidden="true" '+(a.poster?'poster="'+safe(a.poster)+'" ':'')+'src="'+safe(a.url)+'" onplay="exerciseMedia.sync(this)" onpause="exerciseMedia.sync(this)" onerror="exerciseMedia.fail(this)"></video>'+
   '<span class="exercise-loop-icon" aria-hidden="true">▶</span></button>'+fallback
 }
 function sync(v){
  const btn=v.parentElement,playing=!v.paused&&!v.ended
  btn.classList.toggle('is-playing',playing)
  btn.setAttribute('aria-label',(playing?'Призупинити':'Відтворити')+' · '+btn.dataset.demoLabel)
  btn.querySelector('.exercise-loop-icon').textContent=playing?'Ⅱ':'▶'
 }
 function toggle(btn){
  const v=btn.querySelector('video')
  if(!v)return
  if(v.paused||v.ended){
   const promise=v.play()
   if(promise&&typeof promise.catch==='function')promise.catch(()=>sync(v))
  }else v.pause()
 }
 function fail(v){
  const btn=v.parentElement
  btn.hidden=true
  btn.nextElementSibling.hidden=false
 }
 return Object.freeze({asset,available:x=>!!asset(x),markup,sync,toggle,fail})
})()
