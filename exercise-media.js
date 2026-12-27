// Local exercise-specific illustrations. Never assign a standard push-up clip
// to knee, incline, narrow, explosive or other distinct push-up variations.
const exerciseMedia=(()=>{
 const push=Object.freeze({url:'media/pushup-v6-loop.mp4',poster:'media/pushup-v6-poster.jpg'})
 const registry=Object.freeze({'bx_strength_016':push,'fit-3-2':push})
 const localVideo=/^media\/[a-z0-9/_-]+\.(mp4|webm|gif)$/i
 const localPoster=/^media\/[a-z0-9/_-]+\.(jpg|jpeg|png|webp)$/i
 const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 function asset(x){
  if(!x)return null
  const known=registry[x.id||x.key]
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
  return '<video class="exercise-demo-video" controls muted loop playsinline '+(autoplay&&!reduce?'autoplay ':'')+'preload="metadata" aria-label="'+label+'" '+(a.poster?'poster="'+safe(a.poster)+'" ':'')+'src="'+safe(a.url)+'"'+failure+'></video>'+fallback
 }
 return Object.freeze({asset,available:x=>!!asset(x),markup})
})()
