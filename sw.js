const cacheName='tatami-'+self.registration.scope+'-57r2'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./tatami-v2.png','./apple-touch-icon.png','./motion.js','./style.css','./Inter.ttf','./RussoOne.ttf','./core.js','./storage.js','./portraits.js','./plans.js','./calendar.js','./schedule.js','./projects.js','./forms.js','./tools.js','./library.js?v=54r1','./library-import.js','./fitness-expansion.js','./exercise-media.js?v=57r2','./media/pushup-v6-loop.mp4','./media/pushup-v6-poster.jpg','./app.js','./fitness-dose.js','./athlete-planner.js','./client.js?v=57r1','./client.css','./course.css?v=57','./course-progress.js?v=55','./course-anatomy.js?v=54r1','./overview.png','./overview-fitness.png','./titanium-calendar.png','./titanium-projects.png','./titanium-timer.png','./titanium-plans.png'].map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())

// The original push-up remains installed for offline use. New small demos load
// only when opened: store a complete 200 response even when the first request
// is a Safari byte range. Never cache a partial response.
// iOS/Safari sends byte-range requests, including during offline playback.
async function demoResponse(request){
 const cache=await caches.open(cacheName)
 let stored=await cache.match(request.url)
 // Keep already-downloaded v57r1 clips usable offline immediately after this
 // shell update. Only the five exact, unchanged clips/posters reuse old bytes.
 // Never look up V2 under V3 or reuse the unversioned catalog manifest.
 if(!stored && /^media\/(?:pushup-v6|bx_strength_001-v6|bx_strength_003-v1|ft_end_002-v3b|bx_strength_007-v2)-(?:loop\.mp4|poster\.jpg)$/.test(request.url.slice(self.registration.scope.length))){
  stored=await caches.match(request.url,{cacheName:'tatami-'+self.registration.scope+'-57r1'})
 }
 if(!stored){
  try{
   const full=await fetch(new Request(request.url,{credentials:'same-origin'}))
   if(full.status!==200)return await fetch(request)
   stored=full
   try{await cache.put(request.url,full.clone())}catch{/* storage quota does not block playback */}
  }catch{return new Response('Media unavailable',{status:503})}
 }
 const range=request.headers.get('Range')
 if(!range)return stored
 const bytes=await stored.arrayBuffer(),total=bytes.byteLength
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range.trim())
 const bad=()=>new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total,'Accept-Ranges':'bytes'}})
 if(!match||(!match[1]&&!match[2])||!total)return bad()
 let start,end
 if(!match[1]){
  const suffix=Number(match[2])
  if(!Number.isSafeInteger(suffix)||suffix<=0)return bad()
  start=Math.max(0,total-suffix);end=total-1
 }else{
  start=Number(match[1]);end=match[2]?Math.min(Number(match[2]),total-1):total-1
 }
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=total||end<start)return bad()
 return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':stored.headers.get('Content-Type')||'video/mp4','Content-Range':'bytes '+start+'-'+end+'/'+total,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}})
}
self.onfetch=e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 if(e.request.url.startsWith(self.registration.scope+'media/')){e.respondWith(demoResponse(e.request));return}
 e.respondWith(fetch(e.request).catch(async()=>{let c=await caches.open(cacheName);return await c.match(e.request)||await c.match('./')}))
}
