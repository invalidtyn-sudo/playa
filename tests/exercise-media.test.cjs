const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..')
const run=(file,ctx)=>vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx)
const c=vm.createContext({matchMedia:()=>({matches:false})})
run('exercise-media.js',c)
const m=vm.runInContext('exerciseMedia',c), url='media/pushup-v6-loop.mp4'
assert.equal(m.asset({id:'bx_strength_016'}).url,url)
assert.equal(m.asset({key:'fit-3-2'}).url,url)
for(const id of ['fit-2-0','fit-2-1','fit-2-2','fit-4-1','fit-4-2','fit-4-3','fit-5-0','fit-5-1','fit-5-3','constructor','toString','bx_strength_002','bx_strength_019','bx_strength_042','ft_strength_002','ft_strength_003','ft_strength_004','ft_strength_912','fit-3-0','fit-3-3'])assert.equal(m.markup({id}), '')
assert.equal(m.asset({demo_url:'https://evil.test/video.mp4'}),null)
assert.equal(m.asset({demo_url:'media/../secret.mp4'}),null)
const html=m.markup({id:'bx_strength_016',title_uk:'Віджимання'})
for(const attr of ['autoplay','loop','muted','playsinline','preload="metadata"','poster="media/pushup-v6-poster.jpg"'])assert(html.includes(attr),attr)
assert(!/\bcontrols\b/.test(html),'no native video panel');
assert(html.includes('class="exercise-loop"')&&html.includes('onclick="exerciseMedia.toggle(this)"'));
const icon={textContent:''},attrs={};const mockButton={dataset:{demoLabel:'Вправа'},classList:{toggle(k,v){this.playing=v}},setAttribute(k,v){attrs[k]=v},querySelector(q){return q==='video'?mockVideo:icon},nextElementSibling:{hidden:true}};const mockVideo={parentElement:mockButton,paused:true,ended:false,play(){this.paused=false;m.sync(this);return Promise.resolve()},pause(){this.paused=true;m.sync(this)}};
m.toggle(mockButton);assert.equal(mockVideo.paused,false);assert.equal(mockButton.classList.playing,true);assert.equal(attrs['aria-label'],'Призупинити · Вправа');
m.toggle(mockButton);assert.equal(mockVideo.paused,true);assert.equal(icon.textContent,'▶');
m.fail(mockVideo);assert.equal(mockButton.hidden,true);assert.equal(mockButton.nextElementSibling.hidden,false);
c.matchMedia=()=>({matches:true});assert(!m.markup({id:'bx_strength_016'}).includes('autoplay'))
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,url))).digest('hex'),'31cc2c68bb39ef4305954aaedb4c711e600b49a92eca3c360126e1219785f2b9')
const manifest=JSON.parse(fs.readFileSync(path.join(root,'media/catalog-media.json'),'utf8'));
const digest=file=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
assert.equal(manifest.items.length,6);
for(const meta of manifest.items){
 const a=m.asset({id:meta.exercise_id});
 assert.equal(a.url,meta.demo_url);assert.equal(a.poster,meta.demo_poster);
 assert.equal(digest(a.url),meta.sha256);assert.equal(digest(a.poster),meta.poster_sha256);
 assert.equal(fs.statSync(path.join(root,a.url)).size,meta.bytes);
 for(const key of meta.legacy_aliases)assert.equal(m.asset({key}).url,a.url,key)
}
const bytes=Uint8Array.from([0,1,2,3,4,5,6,7,8,9])
const lazy='https://example.test/playa/media/bx_strength_003-v1-loop.mp4'
let online=false,cached=new Map(),migrated=new Map(),networkCalls=0;
const full=()=>new Response(bytes,{headers:{'Content-Type':'video/mp4'}})
cached.set('https://example.test/playa/'+url,full())
const sw=vm.createContext({self:{registration:{scope:'https://example.test/playa/'}},Request,Response,
 fetch:async req=>{if(!online)throw Error('offline');networkCalls++;assert(!req.headers.has('Range'),'network fill must fetch whole MP4');assert.equal(req.url,lazy);return full()},
 caches:{match:async(key,options)=>{assert.equal(options.cacheName,"tatami-https://example.test/playa/-57r1");return migrated.get(key)?.clone()},open:async()=>({match:async key=>cached.get(key)?.clone(),put:async(key,r)=>{assert.equal(r.status,200);cached.set(key,r)}})}})
run('sw.js',sw)
const demo=vm.runInContext('demoResponse',sw)
const req=range=>new Request('https://example.test/playa/'+url,{headers:range?{Range:range}:{}})
;(async()=>{
 const whole=await demo(req()); assert.equal(whole.status,200);assert.deepEqual(new Uint8Array(await whole.arrayBuffer()),bytes)
 for(const [r,expected,h] of [['bytes=0-1',[0,1],'bytes 0-1/10'],['bytes=3-',[3,4,5,6,7,8,9],'bytes 3-9/10'],['bytes=-2',[8,9],'bytes 8-9/10'],['bytes=8-99',[8,9],'bytes 8-9/10']]){
  const res=await demo(req(r));assert.equal(res.status,206);assert.equal(res.headers.get('Content-Range'),h);assert.deepEqual(Array.from(new Uint8Array(await res.arrayBuffer())),expected)
 }
 for(const r of ['bytes=10-','bytes=8-2','bytes=0-1,3-4','bytes=-0'])assert.equal((await demo(req(r))).status,416)
 assert.equal((await demo(new Request('https://example.test/playa/media/absent.mp4'))).status,503)

 const earlier='https://example.test/playa/media/bx_strength_001-v6-loop.mp4'
 migrated.set(earlier,full())
 assert.equal((await demo(new Request(earlier,{headers:{Range:'bytes=0-1'}}))).status,206)
 assert.equal(networkCalls,0,'same revision can play immediately offline after shell upgrade')
 // Old lunge bytes and JSON must not masquerade as a new revision.
 migrated.set('https://example.test/playa/media/bx_strength_006-v2-loop.mp4',full())
 migrated.set('https://example.test/playa/media/catalog-media.json',full())
 for(const missing of ['bx_strength_006-v3-loop.mp4','catalog-media.json']){
  assert.equal((await demo(new Request('https://example.test/playa/media/'+missing))).status,503)
 }
 online=true;
 let first=await demo(new Request(lazy,{headers:{Range:'bytes=1-5'}}))
 assert.equal(first.status,206);assert.equal(first.headers.get('Content-Range'),'bytes 1-5/10')
 assert.equal(networkCalls,1);assert.equal(cached.get(lazy).status,200);
 online=false;
 let offline=await demo(new Request(lazy,{headers:{Range:'bytes=0-2'}}))
 assert.equal(offline.status,206);assert.deepEqual(Array.from(new Uint8Array(await offline.arrayBuffer())),[0,1,2]);assert.equal(networkCalls,1)
 console.log('All six exact media files, hashes, playback controls, lazy fill and offline byte ranges passed')
})().catch(e=>{console.error(e);process.exitCode=1})
