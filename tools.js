function mountCoachTools(nav){
 const logo=document.querySelector('header .tag svg').cloneNode(true)
 const gradient=logo.querySelector('linearGradient')
 gradient.id='toolSilver'
 gradient.querySelector('animateTransform')?.remove()
 logo.querySelector('rect')?.remove()
 const mark=logo.querySelector('path')
 mark.style.fill='url(#toolSilver)'
 mark.setAttribute('shape-rendering','geometricPrecision')
 const trigger=document.createElement('button')
 trigger.id='coachTools'
 trigger.setAttribute('aria-controls','coachMenu')
 trigger.setAttribute('aria-label','Інструменти')
 trigger.setAttribute('aria-expanded','false')
 trigger.append(logo)
 trigger.insertAdjacentHTML('beforeend',icon('M6 6l12 12M18 6L6 18','Закрити'))
 nav.insertBefore(trigger,nav.children[2])
 const menu=document.createElement('div')
 menu.id='coachMenu'
 menu.hidden=true
 const titles=['Таймер раундів','Секундомір']
 const paths=['M12 7v5l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0','M9 2h6M12 2v3m6 2 2-2M12 9v5M21 14a9 9 0 1 1-18 0 9 9 0 0 1 18 0']
 menu.innerHTML='<div class="coachPanel"><h2>Інструменти</h2>'+titles.map((title,i)=>'<button><span>'+icon(paths[i],title)+'</span>'+title+icon('M9 6l6 6-6 6','Відкрити')+'</button>').join('')+'</div>'
 document.body.append(menu)
 function toggle(open){
  menu.hidden=!open
  trigger.setAttribute('aria-expanded',String(open))
  trigger.setAttribute('aria-label',open?'Закрити інструменти':'Інструменти')
  if(open)menu.querySelector('button').focus({preventScroll:true})
  else trigger.focus({preventScroll:true})
 }
 trigger.onclick=()=>toggle(menu.hidden)
 menu.onclick=e=>{if(e.target===menu)toggle(false)}
 nav.addEventListener('click',e=>{if(!menu.hidden&&!trigger.contains(e.target))toggle(false)},true)
 document.addEventListener('keydown',e=>{if(!menu.hidden&&e.key==='Escape')toggle(false)})
 document.addEventListener('focusin',e=>{
  if(!menu.hidden&&!menu.contains(e.target)&&!nav.contains(e.target))toggle(false)
 })
 menu.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{toggle(false);open(i)})
 const clock=()=>({elapsed:0,start:null})
 const timer=clock(),watch=clock()
 // Both clocks share a single screen lock, including in mini mode.
 let screenLock=null,requestingLock=false
 let personalRunning=false
 document.addEventListener('personalClock',({detail})=>{
  if(detail==='enable'){enableAudio();if(useMedia)sound(['count'])}
  if(detail==='bell')sound(['bell'])
  if(detail==='active'||detail==='idle'||detail==='stop'){
   personalRunning=detail==='active'
   syncScreen()
   if(detail==='stop'&&timer.start===null)releaseAudio()
  }
 })
 const needsScreen=()=>!document.hidden&&(timer.start!==null||watch.start!==null||personalRunning)
 async function syncScreen(){
  if(!navigator.wakeLock)return
  if(!needsScreen()){
   const previous=screenLock
   screenLock=null
   if(previous)await previous.release().catch(()=>{})
   return
  }
  if(requestingLock||screenLock&&!screenLock.released)return
  requestingLock=true
  try{
   const lock=await navigator.wakeLock.request('screen')
   if(!needsScreen()){await lock.release();return}
   screenLock=lock
   lock.addEventListener('release',()=>{
    if(screenLock===lock)screenLock=null
   },{once:true})
  }catch{
   // iOS may deny a request, for example in power saving mode.
  }finally{
   requestingLock=false
   if(needsScreen()&&screenLock?.released)screenLock=null
  }
 }
 document.addEventListener('visibilitychange',syncScreen)
 document.addEventListener('click',()=>{if(needsScreen()&&!screenLock)syncScreen()})

 let settings=[4,30,15,5,30],audio,loop,phase=''
 const elapsed=c=>c.elapsed+(c.start===null?0:performance.now()-c.start)
 const fmtTime=n=>[Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
 function bellSamples(rate){
  const out=new Float32Array(Math.ceil(rate*2.1))
  const modes=[[425,.19,.46],[429,.085,.39],[685,.105,.31],[914,.074,.22],[1208,.06,.18],[1520,.048,.12],[2020,.044,.08],[2780,.04,.051],[3770,.025,.032]]
  for(const [hz,amp,decay] of modes){
   let angle=0
   for(let n=0;n<out.length;n++){
    const t=n/rate
    angle+=2*Math.PI*hz/rate*(1+.014*Math.exp(-t*50))
    out[n]+=amp*Math.sin(angle)*Math.exp(-t/decay)
   }
  }
  for(let n=0;n<out.length;n++){
   const t=n/rate
   out[n]=(out[n]+(Math.random()-.5)*.19*Math.exp(-t*145))*Math.min(1,t*900,(2.1-t)*30)
  }
  return out
 }
 let bell,lastCue=''
 const voices=new Set()
 function silence(){
  playId++;player?.pause()
  for(const node of voices){try{node.stop()}catch{}}
  voices.clear()
 }
 function gloveSamples(rate){
  const out=new Float32Array(Math.ceil(rate*.38))
  let seed=12341,lo=0,mid=0,hi=0
  const filter=hz=>1-Math.exp(-2*Math.PI*hz/rate)
  const low=filter(340),body=filter(1500),top=filter(5900)
  for(let i=0;i<out.length;i++){
   const t=i/rate
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const noise=seed/2147483648-1
   lo+=low*(noise-lo);mid+=body*(noise-mid);hi+=top*(noise-hi)
   const thud=Math.sin(6.283185*(113*t+1.23*(1-Math.exp(-t*110))))*.47*Math.exp(-t*43)
   const pad=(lo*2.7+(mid-lo)*1.35)*Math.exp(-t*36)
   const slap=(hi-mid)*(1.55*Math.exp(-t*116)+.6*Math.exp(-Math.abs(t-.008)*340))
   out[i]=Math.tanh(1.65*(thud+pad+slap))*Math.min(1,t*1800)
  }
  for(const [time,level] of [[.017,.16],[.029,.12],[.053,.08],[.078,.05]]){
   const offset=Math.round(time*rate)
   for(let i=offset;i<out.length;i++)out[i]+=level*out[i-offset]
  }
  let peak=.01
  for(const v of out)peak=Math.max(peak,Math.abs(v))
  for(let i=0;i<out.length;i++)out[i]*=.91/peak
  return out
 }
 let glove
 let priorMode=null,releaseJob
 function releaseAudio(){
  clearTimeout(releaseJob)
  try{
   if(priorMode!==null&&navigator.audioSession?.type==='playback')navigator.audioSession.type=priorMode
  }catch{}
  priorMode=null
 }
 function enableAudio(forceContext=false){
  clearTimeout(releaseJob)
  try{
   const session=navigator.audioSession
   if(session&&session.type!=='playback'){
    priorMode??=session.type
    session.type='playback'
   }
  }catch{}
  try{
   if(useMedia&&!forceContext)return
   if(!audio||audio.state==='closed'){
    audio=new (window.AudioContext||window.webkitAudioContext)()
    bell=glove=null
   }
   if(audio.state!=='running')audio.resume().catch(()=>{})
  }catch{}
 }
 function restoreSound(){
  if(!useMedia&&timer.start!==null&&!document.hidden&&audio?.state!=='running')enableAudio()
 }
 document.addEventListener('visibilitychange',restoreSound)
 document.addEventListener('click',restoreSound,true)
 function signal(kind,delay=0){
  if(audio?.state!=='running')enableAudio(true)
  if(!audio||audio.state==='closed')return
  try{
   const at=audio.currentTime+delay
   const node=(kind==='bell'||kind==='warn')?audio.createBufferSource():audio.createOscillator()
   const gain=audio.createGain()
   let length=.14
   if(kind==='bell'){
    if(!bell){
     const samples=bellSamples(audio.sampleRate)
     bell=audio.createBuffer(1,samples.length,audio.sampleRate)
     bell.getChannelData(0).set(samples)
    }
    node.buffer=bell
    gain.gain.value=.78
    length=bell.duration
   }else if(kind==='warn'){
    if(!glove){
     const samples=gloveSamples(audio.sampleRate)
     glove=audio.createBuffer(1,samples.length,audio.sampleRate)
     glove.getChannelData(0).set(samples)
    }
    node.buffer=glove
    gain.gain.value=.94
    length=glove.duration
   }else{
    node.frequency.value=kind==='rest'?530:820
    length=kind==='rest'?.36:.13
    gain.gain.setValueAtTime(0,at)
    gain.gain.linearRampToValueAtTime(.14,at+.006)
    gain.gain.exponentialRampToValueAtTime(.0001,at+length)
   }
   node.connect(gain).connect(audio.destination)
   node.onended=()=>voices.delete(node)
   node.start(at);node.stop(at+length)
   voices.add(node)
  }catch{}
 }
 // Use one HTML media player for iOS. Mix delayed hits into the same clip.
 const useMedia=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1)
 const clips=new Map()
 let player,playId=0
 function clipURL(parts){
  const key=JSON.stringify(parts)
  if(clips.has(key))return clips.get(key)
  const rate=44100
  const tracks=parts.map(([kind,delay=0])=>{
   let samples,volume=1
   if(kind==='bell'){samples=bellSamples(rate);volume=.78}
   else if(kind==='warn'){samples=gloveSamples(rate);volume=.94}
   else{
    const hz=kind==='rest'?530:820,len=kind==='rest'?.36:.13
    samples=new Float32Array(Math.ceil(rate*len))
    for(let i=0;i<samples.length;i++){
     const t=i/rate
     samples[i]=Math.sin(2*Math.PI*hz*t)*.24*Math.min(1,t/.006)*Math.exp(-4*t/len)
    }
   }
   return {samples,volume,start:Math.round(delay*rate)}
  })
  const pcm=new Float32Array(Math.max(...tracks.map(t=>t.start+t.samples.length)))
  for(const {samples,volume,start} of tracks)
   for(let i=0;i<samples.length;i++)pcm[start+i]+=samples[i]*volume
  const buffer=new ArrayBuffer(44+pcm.length*2),v=new DataView(buffer)
  function tag(pos,str){for(let i=0;i<str.length;i++)v.setUint8(pos+i,str.charCodeAt(i))}
  tag(0,'RIFF');v.setUint32(4,buffer.byteLength-8,true);tag(8,'WAVEfmt ')
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true)
  v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true)
  tag(36,'data');v.setUint32(40,pcm.length*2,true)
  for(let i=0;i<pcm.length;i++)v.setInt16(44+i*2,32767*Math.max(-1,Math.min(1,pcm[i])),true)
  const url=URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}))
  clips.set(key,url)
  return url
 }
 function sound(...parts){
  const fallback=()=>parts.forEach(args=>signal(...args))
  if(!useMedia)return fallback()
  const id=++playId
  try{
   player??=new Audio()
   player.src=clipURL(parts)
   player.play().catch(()=>{if(playId===id)fallback()})
  }catch{fallback()}
 }
 function cue(label,left){
  const key=label+'|'+left
  if(key===lastCue)return
  lastCue=key
  if(label==='Завершено'){
   sound(['bell'],['bell',.4],['bell',.8])
  }else if(label==='Підготовка'){
   if(left<=3)sound(['count'])
  }else if(label.startsWith('Раунд')){
   if(label!==phase)sound(['bell'])
   else if(left===10&&settings[1]>10)sound(['warn'],['warn',.36],['warn',.72])
  }else if(label!==phase){
   if(label.startsWith('Відпочинок')&&left>1)sound(['bell'],['rest',.35])
   else sound(['bell'])
  }
 }
 function stage(ms=elapsed(timer)){
  const [rounds,work,rest,prep,cool]=settings
  let sec=Math.floor(ms/1000)-prep
  if(sec<0)return ['Підготовка',-sec,prep]
  const cycle=work+rest,end=rounds*cycle-rest
  if(sec>=end)return sec<end+cool?['Заминка',end+cool-sec,cool]:['Завершено',0,1]
  const r=Math.floor(sec/cycle)+1,pos=sec%cycle
  return pos<work?['Раунд '+r+' / '+rounds,work-pos,work]:['Відпочинок · '+r+' / '+rounds,cycle-pos,rest]
 }
 let timerName='Мої раунди'
 function setupRounds(){
  const draft=settings.slice()
  const rows=[
   [3,'Підготовка','Відлік перед стартом','#f7d64b','M12 7v6m0 3v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0'],
   [1,'Робота','Тривалість раунду','#54c678'],
   [2,'Відпочинок','Перерва між раундами','#f35c57'],
   [0,'Раунди','Кількість повторень','#5faef5','M9 2l-4 4 4 4M5 6a9 9 0 1 1-2 9'],
   [4,'Заминка','Після останнього раунду','#59b9ef','M12 2v20M3 7l18 10M3 17L21 7M9 4l3 3 3-3M9 20l3-3 3 3']
  ]
  const sheet=document.createElement('dialog')
  sheet.className='roundSetup'
  sheet.setAttribute('aria-labelledby','roundTitle')
  const header=title=>'<div class="rsTop"><button aria-label="Скасувати">'+icon('M5 5l14 14M19 5L5 19','Скасувати')+'</button><h2 id="roundTitle">'+title+'</h2><button class="rsOK" aria-label="Зберегти">'+icon('M4 12l6 6L20 5','Зберегти')+'</button></div>'
  sheet.innerHTML=header('Раунди')+'<div class="rsList"><label>Назва<input maxlength="42" placeholder="Мої раунди"></label>'+rows.map(([key,title,desc,color,path])=>
  '<button class="rsItem"><span><strong style="--dot:'+color+'">'+(path?icon(path,title):'<i></i>')+title+'</strong><small>'+desc+'</small></span><b></b>'+icon('M9 5l7 7-7 7','Вибрати')+'</button>').join('')+'</div>'
  document.body.append(sheet)
  sheet.onclose=()=>sheet.remove()
  sheet.showModal()
  const name=sheet.querySelector('input')
  name.value=timerName
  sheet.querySelector('button').onclick=()=>sheet.close()
  sheet.querySelector('.rsOK').onclick=()=>{
   settings=draft
   timerName=name.value.trim()||'Мої раунди'
   phase=''
   sheet.close()
   tick()
  }
  sheet.querySelectorAll('.rsItem').forEach((button,i)=>{
   const [k,title]=rows[i]
   const refresh=()=>button.querySelector('b').textContent=k?fmtTime(draft[k]):draft[k]
   refresh()
   button.onclick=()=>{
    const page=document.createElement('dialog')
    page.className='roundSetup'
    page.setAttribute('aria-label',title)
    page.innerHTML=header(title).replace('id="roundTitle"','')+'<div class="rsPicker"></div><p class="rsHint"></p>'
    document.body.append(page)
    page.onclose=()=>page.remove()
    page.showModal()
    page.querySelector('button').onclick=()=>page.close()
    const ok=page.querySelector('.rsOK'),hint=page.querySelector('p')
    let value=draft[k]
    function wheel(unit,min,max,initial){
     const group=document.createElement('div')
     group.className='rsGroup'
     const track=document.createElement('div')
     track.className='rsWheel'
     track.tabIndex=0
     track.setAttribute('role','spinbutton')
     track.setAttribute('aria-label',unit==='хв'?'Хвилини':unit==='с'?'Секунди':'Раунди')
     track.setAttribute('aria-valuemin',min)
     track.setAttribute('aria-valuemax',max)
     group.append(track)
     if(unit)group.insertAdjacentHTML('beforeend','<b>'+unit+'</b>')
     page.querySelector('.rsPicker').append(group)
     for(let n=min;n<=max;n++){
      const el=document.createElement('span')
      el.textContent=String(n).padStart(2,'0')
      el.onclick=()=>move(n)
      track.append(el)
     }
     const step=parseFloat(getComputedStyle(track.firstElementChild).height)
     const read=()=>Math.min(max,Math.max(min,Math.round(track.scrollTop/step)+min))
     let frame=0,last=-1
     function draw(){
      frame=0
      const pos=track.scrollTop/step
      const center=Math.max(0,Math.min(max-min,Math.round(pos)))
      if(center!==last){
       last=center
       track.setAttribute('aria-valuenow',center+min)
      }
      for(let i=Math.max(0,center-3);i<=Math.min(max-min,center+3);i++){
       const el=track.children[i]
       const dist=Math.min(3,Math.abs(i-pos))
       el.style.opacity=Math.max(.16,1-dist*.35)
       el.style.transform='scaleY('+(1-dist*.18)+')'
      }
     }
     function move(n){
      const top=(Math.min(max,Math.max(min,n))-min)*step
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
       track.scrollTo({top,behavior:'smooth'})
      }else{
       track.scrollTop=top
       draw();update()
      }
     }
     track.onkeydown=e=>{
      const delta={ArrowUp:1,ArrowDown:-1,PageUp:5,PageDown:-5,Home:min-read(),End:max-read()}[e.key]
      if(delta!==undefined){e.preventDefault();move(read()+delta)}
     }
     track.scrollTop=(initial-min)*step
     draw()
     track.onscroll=()=>{
      if(!frame)frame=requestAnimationFrame(()=>{
       if(!page.open)return
       const previous=last
       draw()
       if(last!==previous)update()
      })
     }
     return read
    }
    const first=k?wheel('хв',0,60,Math.floor(value/60)):wheel('',1,99,value)
    const second=k?wheel('с',0,59,value%60):null
    function update(){
     value=k?first()*60+second():first()
     const warning=k===1&&!value?'Мінімум 1 секунда':k&&value>3600?'Максимум 60 хвилин':''
     if(hint.textContent!==warning)hint.textContent=warning
     if(ok.disabled!==!!warning)ok.disabled=!!warning
    }
    ok.onclick=()=>{update();if(!ok.disabled){draft[k]=value;refresh();page.close()}}
    update()
   }
  })
 }
 const mini=document.createElement('div')
 mini.id='roundMini'
 mini.hidden=true
 mini.innerHTML='<button class="rtExpand" aria-label="Розгорнути таймер">'+icon('M6 15l6-6 6 6','Розгорнути')+'<span></span><b></b></button><button class="rtPause"></button>'
 document.body.append(mini)
 const pause=mini.querySelector('.rtPause')
 mini.querySelector('.rtExpand').onclick=()=>open(0)
 const playIcon=icon('M7 4l12 8-12 8Z','Старт')
 const pauseIcon=icon('M8 5v14M16 5v14','Пауза')
 let timerPanel=null,ringFrame=null,dial=null
 function stopRing(){
  if(ringFrame!==null)cancelAnimationFrame(ringFrame)
  ringFrame=null
 }
 function drawRing(){
  ringFrame=null
  if(!timerPanel||!modal.open)return
  const ms=elapsed(timer)
  const [name,left,duration]=stage(ms)
  if(timer.start!==null&&name!==phase){tick();return}
  const remaining=phase==='Завершено'?0:left-ms%1000/1000
  dial.style.setProperty('--progress',360*Math.max(0,remaining)/duration+'deg')
  if(timer.start!==null)ringFrame=requestAnimationFrame(drawRing)
 }
 function paintRound(label,left){
  const done=phase==='Завершено',running=timer.start!==null
  const time=fmtTime(done?0:left),status=done?phase:label
  const action=running?'Пауза':timer.elapsed?'Продовжити':done?'Повторити':'Старт'
  const rest=status.startsWith('Відпочинок')
  const put=(node,text)=>{if(node.textContent!==text)node.textContent=text}
  if(!mini.hidden){
   put(mini.querySelector('span'),!running&&timer.elapsed?'На паузі':status)
   put(mini.querySelector('b'),time)
   mini.classList.toggle('resting',rest)
   if(pause.getAttribute('aria-label')!==action){
    pause.setAttribute('aria-label',action)
    pause.innerHTML=running?pauseIcon:playIcon
   }
  }
  if(!timerPanel||!modal.open)return
  const p=timerPanel
  put(p.querySelector('small'),guided?.fitness?status.replace('Раунд','Вправа'):status)
  put(p.querySelector('output'),time)
  put(p.querySelector('.primary'),action)
  p.classList.toggle('resting',rest)
  if(!running)stopRing()
  if(ringFrame===null)drawRing()
  const setup=p.querySelector('.rtSetup')
  setup.disabled=sessionId!==null||running||!!timer.elapsed
  if(guided){
   const index=Number(status.match(/\d+/)?.[0]||1)-1
   const item=done?'Готово|Тренування збережено в історії.':status==='Підготовка'?guided.warm||warm:status==='Заминка'?guided.cool||cool:guided.rounds[index+Number(rest)]
   const [title,hint]=item.split('|')
   put(setup.querySelector('strong'),(rest?'Далі · ':'')+title)
   put(setup.querySelector('small'),hint)
   return
  }
  put(setup.querySelector('strong'),timerName)
  put(setup.querySelector('small'),settings[0]+' × '+fmtTime(settings[1])+' · Відпочинок '+fmtTime(settings[2]))
 }
 function toggleRound(){
  if(timer.start!==null){
   timer.elapsed=elapsed(timer);timer.start=null;clearInterval(loop);silence();releaseAudio()
  }else{
   enableAudio()
   if(!timer.elapsed){silence();lastCue='';phase='';if(settings[3]>3)sound(['count'])}
   else{phase=stage()[0];if(useMedia)sound(['count'])}
   timer.start=performance.now()
   loop=setInterval(tick,100)
  }
  syncScreen();tick()
 }
 pause.onclick=toggleRound
 let previousRound=null
 let sessionId=null,guided=null
 document.addEventListener('boxingTimer',event=>{
  if(timer.start!==null||timer.elapsed){
   if(sessionId!==event.detail.id){alert('Спочатку заверши або зупини поточний таймер.');return}
  }
  if(timer.start===null&&!timer.elapsed){
   if(!previousRound)previousRound={settings,timerName,phase}
   guided=event.detail.rounds?event.detail:null;settings=guided?.settings||(guided?[guided.rounds.length,120,60,300,180]:[3,120,60,5,0])
   sessionId=event.detail.id;timerName=event.detail.title
   phase=''
  }
  openRound()
 })
 function openRound(){
  mini.hidden=true
  show('<div class="roundScreen"><div class="rtHeader"><button class="rtMin" aria-label="Згорнути таймер">'+icon('M6 9l6 6 6-6','Згорнути')+'</button><h2>Таймер раундів</h2><button class="rtClose" aria-label="Закрити таймер">'+icon('M6 6l12 12M18 6L6 18','Закрити')+'</button></div><div class="rtDial"><small></small><output aria-live="off"></output></div><button class="rtSetup"><span><strong></strong><small></small></span>'+icon('M9 5l7 7-7 7','Налаштувати')+'</button><div class="rtControls"><button class="resetClock">Скинути</button><button class="primary">Старт</button></div></div>')
  const p=timerPanel=modal.querySelector('.roundScreen')
  if(guided){
   if(guided.fitness)p.querySelector('h2').textContent='Фітнес'
   const box=p.querySelector('.rtSetup')
   box.style.cssText='opacity:1;white-space:normal;line-height:1.4'
   box.querySelector('svg')?.remove()
   box.querySelector('strong').style.whiteSpace='normal'
   box.querySelector('small').style.cssText='white-space:normal;display:block;font-size:14px'
  }
  dial=p.querySelector('.rtDial')
  p.querySelector('.rtSetup').onclick=()=>setupRounds()
  function minimize(){
   stopRing()
   timerPanel=null
   modal.close()
   mini.hidden=false
   tick()
  }
  function cancel(e){e.preventDefault();minimize()}
  modal.addEventListener('cancel',cancel)
  modal.addEventListener('close',()=>modal.removeEventListener('cancel',cancel),{once:true})
  p.querySelector('.rtMin').onclick=minimize
  function reset(){
   silence();releaseAudio();lastCue='';clearInterval(loop);Object.assign(timer,clock());phase='';syncScreen();tick()
  }
  p.querySelector('.rtClose').onclick=()=>{
   if((timer.start!==null||timer.elapsed)&&!confirm('Зупинити й закрити таймер?'))return
   reset();timerPanel=null;modal.close()
   if(previousRound){
    ;({settings,timerName,phase}=previousRound)
    previousRound=null;sessionId=null;guided=null
   }
  }
  p.querySelector('.resetClock').onclick=reset
  p.querySelector('.primary').onclick=toggleRound
  tick()
 }
 function tick(){
  const [label,left]=stage()
  if(timer.start!==null){
   cue(label,left)
   phase=label
   if(!left){if(sessionId!==null)boxerFinished(sessionId,guided);timer.start=null;timer.elapsed=0;syncScreen();clearInterval(loop);releaseJob=setTimeout(releaseAudio,3100)}
  }
  trigger.classList.toggle('timing',timer.start!==null)
  paintRound(label,left)
 }
 function open(i){
  if(!i)return openRound()
  show('<div class="coachTool" data-tool="1"><div class="row"><h2>'+titles[1]+'</h2>'+btn(icon('M6 6l12 12M18 6L6 18','Закрити'),'modal.close()')+'</div><small>Минуло часу</small><output></output><div class="actions"><button class="resetClock">Скинути</button><button class="primary">Старт</button></div></div>')
  const p=modal.querySelector('.coachTool'),start=p.querySelector('.primary')
  function paint(){
   const ms=elapsed(watch)
   p.querySelector('output').textContent=fmtTime(Math.floor(ms/1000))+'.'+Math.floor(ms%1000/100)
   start.textContent=watch.start!==null?'Пауза':watch.elapsed?'Продовжити':'Старт'
  }
  p.querySelector('.resetClock').onclick=()=>{Object.assign(watch,clock());syncScreen();paint()}
  start.onclick=()=>{
   if(watch.start===null)watch.start=performance.now()
   else{watch.elapsed=elapsed(watch);watch.start=null}
   syncScreen();paint()
  }
  paint()
  const refresh=setInterval(paint,100)
  modal.addEventListener('close',()=>clearInterval(refresh),{once:true})
 }
}

