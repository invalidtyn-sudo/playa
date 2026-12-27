const cacheName='tatami-'+self.registration.scope+'-54r1'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./tatami-v2.png','./apple-touch-icon.png','./motion.js','./style.css','./Inter.ttf','./RussoOne.ttf','./core.js','./storage.js','./portraits.js','./plans.js','./calendar.js','./schedule.js','./projects.js','./forms.js','./tools.js','./library.js?v=54r1','./library-import.js','./fitness-expansion.js','./exercise-media.js?v=54r1','./media/pushup-v6-loop.mp4','./media/pushup-v6-poster.jpg','./app.js','./fitness-dose.js','./athlete-planner.js','./client.js?v=54r1','./client.css','./course.css?v=54r1','./course-progress.js?v=54r1','./course-anatomy.js?v=54r1','./overview.png','./overview-fitness.png','./titanium-calendar.png','./titanium-projects.png','./titanium-timer.png','./titanium-plans.png'].map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())

// Local demo media is cached once (not a catalogue of large videos).
// iOS/Safari sends byte-range requests, including during offline playback.
async function demoResponse(request){
 const cache=await caches.open(cacheName)
 const stored=await cache.match(request.url)
 if(!stored){
  try{return await fetch(request)}catch{return new Response('Media unavailable',{status:503})}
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
