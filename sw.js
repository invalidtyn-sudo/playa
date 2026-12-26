const cacheName='tatami-'+self.registration.scope+'-53'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./tatami-v2.png','./apple-touch-icon.png','./motion.js','./style.css','./Inter.ttf','./RussoOne.ttf','./core.js','./storage.js','./portraits.js','./plans.js','./calendar.js','./schedule.js','./projects.js','./forms.js','./tools.js','./library.js','./library-import.js','./fitness-expansion.js','./app.js','./fitness-dose.js','./athlete-planner.js','./client.js','./client.css','./overview.png','./overview-fitness.png','./titanium-calendar.png','./titanium-projects.png','./titanium-timer.png','./titanium-plans.png'])))
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request).catch(async()=>{let c=await caches.open(cacheName);return await c.match(e.request)||await c.match('./')}))}























