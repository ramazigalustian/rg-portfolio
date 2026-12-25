(()=>{
const $=s=>document.getElementById(s)
const plates=[...document.querySelectorAll('.plate')]
const body=document.body, story=$('story'), music=$('score'), dialog=$('contents')
const wind=new Audio('lake-pass.mp3')
wind.preload='auto'
const media=matchMedia('(prefers-reduced-motion: reduce)')
let de=false,sound=true,motion=!media.matches,scene=0,project=0,trip=null,clock=0,last=performance.now()
const languageKey='rg-portfolio-language'
try{de=localStorage.getItem(languageKey)==='de'}catch{}
const t=(a,b)=>de?b:a
const arrow='<svg aria-hidden="true" viewBox="0 0 34 18" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M1 9h31m-8-8 8 8-8 8"/></svg>'
const chapters=()=>de?['Start','Profil','Projekte','Kontakt']:['Welcome','Identity','Work','Contact']
// The last flight passes through the turbine without stopping there.
const cameraStops=[0,1,2,4]
const keys=$('keys')
const capable=!!window.Highlight&&!!window.CSS?.highlights
let typeEffect=true,keySound=true,typing=null
// Attack positions in the edited recording, in seconds.
const beats=[0,0.108,0.212,0.305,0.404,0.497,0.596,0.685,0.782,0.871,0.968,1.093,1.179,1.304,1.39,1.55,1.637,1.797,1.884,1.967,2.106,2.189,2.328,2.413,2.56,2.645,2.792,2.875,2.97,3.053,3.148,3.241,3.349,3.442,3.55,3.654,3.747,3.851,3.944,4.043,4.132,4.231,4.32,4.417,4.542,4.639,4.764,4.85,5.01,5.096,5.256,5.343]
function stopType(){
 if(!typing)return
 typing=null
 keys.pause()
 CSS.highlights.delete('untyped')
 CSS.highlights.delete('strike')
 story.classList.remove('typing','arrive')
}
function syncKeys(){
 // Resume without seeking. Local HTTP servers may not support byte ranges.
 if(!typing||document.hidden||dialog.open){
  keys.pause()
  return
 }
 keys.muted=!sound||!keySound
 keys.volume=.24
 if(typing.track&&keys.paused&&!keys.ended){
  const active=typing
  keys.play().catch(e=>{if(e.name!=='AbortError')active.track=false})
 }
}
function startType(){
 if(!motion||!typeEffect||!capable)return
 const heading=story.querySelector('h2'),copy=story.querySelector('p')
 if(!heading||!copy)return
 // Preserve native shaping, line breaks and a single screen-reader announcement.
 const letters=[]
 for(const el of [heading,copy]){
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
  for(let n=walker.nextNode();n;n=walker.nextNode()){
   let offset=0
   for(const char of n.data){
    if(char.trim())letters.push([n,offset])
    offset+=char.length
   }
  }
 }
 if(!letters.length)return
 const hidden=new Range(),strike=new Range()
 hidden.setStart(...letters[0])
 hidden.setEndAfter(copy)
 CSS.highlights.set('untyped',new Highlight(hidden))
 CSS.highlights.set('strike',new Highlight(strike))
 story.classList.add('typing')
 const titleLength=heading.textContent.replace(/\s/g,'').length
 keys.currentTime=0
 typing={letters,hidden,strike,titleLength,start:clock,last:-1,track:sound&&keySound}
 syncKeys()
 updateType()
}
function updateType(){
 if(!typing||dialog.open||document.hidden)return
 const {start,letters,hidden,strike,titleLength}=typing
 // Follow the recording during playback. A silent or blocked player uses the frame clock.
 const audible=typing.track&&!keys.paused&&keys.currentTime>0&&keys.readyState>=2
 const at=audible?keys.currentTime:clock-start
 if(audible)typing.start=clock-at
 if(at>=beats.at(-1)||(typing.track&&keys.ended)){stopType();return}
 const beat=Math.max(0,beats.findIndex(t=>t>at)-1)
 const progress=beat+(at-beats[beat])/(beats[beat+1]-beats[beat])
 // Linger on the name, then reveal a short group of letters per tap.
 const count=progress<10?titleLength*progress/10:titleLength+(letters.length-titleLength)*(progress-10)/(beats.length-11)
 const index=Math.min(letters.length-1,Math.floor(count))
 if(index<=typing.last)return
 typing.last=index
 const [node,offset]=letters[index]
 const end=offset+(node.data.codePointAt(offset)>65535?2:1)
 hidden.setStart(node,end)
 strike.setStart(node,offset)
 strike.setEnd(node,end)
}
const profile='https://github.com/ramazigalustian'
const linkedIn='https://www.linkedin.com/in/ramazi-galustian'
const email='ramazigalustian@gmail.com'
const link=(url,label)=>'<a class="external" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>'
const readMore=label=>'<button class="read" aria-haspopup="dialog" data-read>'+label+'</button>'
function openNotes(){
 const notes=[
  [t('How I work','Meine Arbeitsweise'),
   t('When I design a restaurant site, I imagine someone standing outside with a phone. They want to see the menu, find a price and decide whether to go in. That short sequence tells me what the first screen needs.','Bei einer Restaurantseite stelle ich mir einen Gast vor, der mit dem Handy vor der Tür steht. Er möchte die Karte lesen, einen Preis finden und entscheiden, ob er hineingeht. Daraus ergibt sich, was auf den ersten Bildschirm gehört.'),
   t('I build the interface in HTML, CSS and JavaScript. For my shop prototype, I followed the same journey beyond the screen, from a product in the browser to the stock record in SQLite.','Die Oberfläche baue ich mit HTML, CSS und JavaScript. Bei meinem Shop-Prototyp habe ich den Weg hinter der Oberfläche weiterverfolgt, vom Produkt im Browser bis zum Lagerbestand in SQLite.'),
   'JavaScript · Node.js · Express · SQLite',profile,'GitHub'],
  ['Curated Orbit',
   t('I designed both sides of the shop. Customers can review items in their cart before checkout. The admin interface lets the shop owner maintain product details and inventory.','Ich habe beide Seiten des Shops gestaltet. Kunden können vor dem Kauf ihren Warenkorb prüfen. Der Betreiber pflegt Produktdaten und Bestände im Verwaltungsbereich.'),
   t('An Express API connects the interface to SQLite. I used Stripe in test mode to explore checkout without real payments. The two images here show the storefront on desktop and mobile.','Eine Express-API verbindet die Oberfläche mit SQLite. Mit Stripe im Testmodus konnte ich den Bestellvorgang ohne echte Zahlungen erproben. Die beiden Bilder zeigen den Shop am Rechner und auf dem Smartphone.'),
   'Node.js · Express · SQLite · Stripe',profile+'/nova24-showcase','NOVA24'],
  ['Aegean Air',
   t('The menu has 112 dishes, 71 drinks and 30 wines. I split the 213 entries into 35 categories so a guest looking for a bottle of wine can go straight to the wine list.','Die Karte umfasst 112 Gerichte, 71 Getränke und 30 Weine. Ich habe die 213 Einträge in 35 Kategorien gegliedert. Wer einen Wein sucht, kommt direkt zur Weinkarte.'),
   t('In this independent redesign I used light backgrounds, generous spacing and photography to give the restaurant room on the opening screen. Deeper in the menu, names and prices take priority.','Für diesen eigenständigen Entwurf habe ich den Einstieg mit hellen Flächen, viel Freiraum und Fotos gestaltet. In der Karte stehen die Namen der Gerichte und die Preise im Vordergrund.'),
   'HTML · CSS · JavaScript',profile+'/akropolis-showcase','AKROPOLIS'],
  ['Mediterranean Lumière',
   t('A guest planning an evening might start with an event, check the menu and then look for a table. I linked those decisions across a four-page restaurant concept with an interactive reservation prototype.','Wer einen Abend plant, entdeckt vielleicht zuerst eine Veranstaltung, schaut in die Speisekarte und sucht dann einen Tisch. Diese Schritte verbinde ich auf vier Seiten mit einem interaktiven Reservierungsprototyp.'),
   t('The menu groups 92 dishes into 16 categories. I adapted navigation for phones and tablets, reduced the image files by 2.58 MiB in total and added a reduced-motion option.','Die Speisekarte ordnet 92 Gerichte in 16 Kategorien. Ich habe die Navigation für Smartphones und Tablets angepasst, die Bilddateien insgesamt um 2,58 MiB verkleinert und eine Ansicht mit weniger Bewegung ergänzt.'),
   'HTML · CSS · JavaScript · Vite',profile+'/viktoria-showcase','Taverna Viktoria']
 ]
 const [title,first,second,stack,url,label]=notes[scene===1?0:project+1]
 $('noteTitle').textContent=title
 $('noteBody').innerHTML='<p>'+first+'</p><p>'+second+'</p><p class="stack">'+stack+'</p>'+link(url,label)
 $('notes').showModal()
 $('notes').scrollTop=0
}
$('noteClose').onclick=()=>$('notes').close()
const works=[
 ['NOVA24','nova','I built a shop prototype for tech and home goods. Customers browse a collection and fill a cart. Behind the storefront, an admin can update products and stock.','Mein Shop-Prototyp für Technik und Wohnaccessoires verbindet Warenkorb und Bestellvorschau mit einer Verwaltung für Produkte und Lagerbestände.'],
 ['AKROPOLIS','akropolis','For this independent redesign of a Greek restaurant in Zehdenick, I organised 213 menu entries into 35 categories, with separate sections for food, drinks and wine.','Im Entwurf für das griechische Restaurant in Zehdenick habe ich 213 Einträge in 35 Kategorien gegliedert. Speisen, Getränke und Weine haben eigene Bereiche.'],
 ['Taverna Viktoria','viktoria','An evening by the Havel starts on the terrace. My restaurant concept brings together seasonal events, a menu of 92 dishes and a table reservation prototype.','Ein Abend an der Havel beginnt auf der Terrasse. Mein Konzept verbindet Veranstaltungen, eine Karte mit 92 Gerichten und einen Prototyp zur Tischreservierung.']
]
function controls(){
 for(const group of document.querySelectorAll('.legal')){
  group.firstElementChild.textContent=t('Legal','Impressum')
  group.lastElementChild.textContent=t('Privacy','Datenschutz')
 }
 document.documentElement.lang=de?'de':'en'
 $('lang').textContent=de?'EN':'DE'
 $('motion').innerHTML=motion?'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>':'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3l14 9-14 9z"/></svg>'
 for(const [id,label] of Object.entries({lang:de?'English':'Deutsch',sound:sound?t('Mute audio','Ton aus'):t('Enable audio','Ton an'),motion:motion?t('Reduce motion','Bewegung reduzieren'):t('Enable motion','Bewegung aktivieren'),full:t('Full screen','Vollbild'),menu:t('Chapters','Kapitel'),close:t('Close','Schließen'),home:t('Title screen','Titelbild')})){
 $(id).title=label;$(id).setAttribute('aria-label',label)
 }
 $('sound').setAttribute('aria-pressed',String(sound))
 $('motion').setAttribute('aria-pressed',String(motion))
 body.classList.toggle('still',!motion)
 $('back').innerHTML=arrow+'<span>'+t('Back','Zurück')+'</span>'
 $('back').setAttribute('aria-label',t('Back','Zurück'))
 $('skip').innerHTML=t('Skip','Überspringen')+arrow
 $('links').innerHTML=chapters().map((c,i)=>'<button data-go="'+i+'"><span class="number">0'+i+'</span>'+c+'</button>').join('')
 $('chapters').innerHTML=chapters().slice(1).map((c,i)=>'<button data-go="'+(i+1)+'" aria-label="'+c+'" '+(scene===i+1?'aria-current="step"':'')+'>0'+(i+1)+'</button>').join('')
 $('noteClose').setAttribute('aria-label',t('Close','Schließen'))
 for(const [id,title,on] of [['typeEffect',t('Typewriter','Schreibmaschine'),typeEffect],['keySound',t('Key sounds','Tastengeräusche'),keySound]]){
  $(id).disabled=!capable||!motion||(id==='keySound'&&!typeEffect)
  const enabled=on&&!$(id).disabled
  $(id).innerHTML=title+'<span>'+(enabled?t('On','An'):t('Off','Aus'))+'</span>'
  $(id).setAttribute('aria-pressed',String(enabled))
 }
 $('skip').hidden=!trip
 $('credit').hidden=!!scene||!!trip
 $('back').hidden=$('chapters').hidden=!scene||!!trip
 $('full').hidden=!!trip||!document.fullscreenEnabled
}
function show(animate=false){
 stopType()
 body.dataset.scene=scene
 plates.forEach((p,i)=>p.classList.toggle('visible',i===scene))
 const eyebrow='<div class="eyebrow">0'+scene+' &nbsp; / &nbsp; '+chapters()[scene]+'</div>'
 const next=(s,i=scene+1)=>'<button class="next" data-go="'+i+'">'+s+arrow+'</button>'
 const h=(a,b)=>'<h2>'+a+' <em>'+b+'</em></h2>'
 const desc=s=>'<p>'+s+'</p>'
 const w=works[project]
 const devices=['desktop','phone'].map(kind=>{
  const device=kind==='phone'?t('Mobile','Mobil'):'Desktop'
  const label=project?device+t(' · Preview withheld',' · Vorschau zurückgehalten'):device
  return '<button class="device '+kind+'" data-view="'+kind+'" aria-label="'+t('Enlarge','Vergrößern')+' '+w[0]+' · '+label+'"><img src="sites/'+w[1]+'-'+kind+'.jpg" alt="'+w[0]+' · '+label+'"></button>'
 }).join('')
 const pages=[
 '<div class="eyebrow">Ramazi Galustian</div><h1>'+t('First <em>Flight</em>','Erster <em>Flug</em>')+'</h1><button class="start" data-go="1"><span class="play"><svg viewBox="0 0 16 20" fill="currentColor"><path d="M0 0l16 10L0 20z"/></svg></span>'+t('Start','Starten')+'</button>',
 h('Ramazi','Galustian')+desc(t('I’m a web developer and digital designer based in Germany. I take a project from the first sketch to the database. My work includes a Greek restaurant menu and a shop with its own inventory system.','Ich lebe in Deutschland und verbinde Webentwicklung mit digitalem Design. Ich begleite Projekte von der ersten Skizze bis zur Datenbank. Dazu gehören eine griechische Speisekarte und ein Shop mit eigener Lagerverwaltung.'))+'<div class="actions">'+next(t('Explore my work','Projekte entdecken'))+readMore(t('How I work','Arbeitsweise'))+'</div>',
 '<div id="gallery">'+devices+'</div><h2>'+w[0]+'</h2>'+desc(w[de?3:2])+'<div class="projects">'+works.map((v,i)=>'<button data-project="'+i+'" aria-pressed="'+(project===i)+'">'+v[0]+'</button>').join('')+'</div><div class="actions">'+next(t('Get in touch','Kontakt aufnehmen'))+readMore(t('Case study','Projektdetails'))+'</div>',
 h(t('Get in','Kontakt'),t('touch','aufnehmen'))+desc(t('I’m based in Germany and open to roles in web development and digital design. Send me a brief introduction to your team and the project you have in mind.','Ich lebe in Deutschland und suche eine Position in der Webentwicklung oder im digitalen Design. Schreib mir gerne, woran dein Team arbeitet und welche Unterstützung ihr sucht.'))+'<div class="actions">'+link('mailto:'+email,t('Email me','E-Mail'))+link(linkedIn,'LinkedIn')+link(profile,'GitHub')+next(t('Watch again','Noch einmal'),0)+'</div>'
 ]
 $('gallery')?.remove()
 story.innerHTML=(scene?eyebrow:'')+pages[scene]

 story.classList.toggle('arrive',animate)
 controls()
 window.repaint=true
}
function play(){
 syncKeys()
 if(!sound||dialog.open||document.hidden||(!scene&&!trip)){
  wind.pause();music.pause();return
 }
 if(trip?.intro&&clock-trip.start<9.4){
  wind.volume=.58
  wind.play().catch(()=>{})
 }
 music.volume=trip?.intro ? .46 : .54
 music.play().catch(e=>{if(e.name!=='AbortError'){sound=false;controls();syncKeys()}})
}
function finish(reveal=true){
 if(!trip)return
 const write=reveal&&trip.to>trip.from
 scene=trip.to;trip=null
 wind.pause()
 music.volume=.54
 body.classList.remove('flying')
 $('plates').style.opacity=1
 $('light').style.opacity=0
 story.hidden=false;story.style.opacity='';story.inert=false
 show(write)
 if(write)startType()
 if(!scene){music.pause();music.currentTime=0;project=0}
 story.focus({preventScroll:true});scrollTo(0,0)
}
function go(to,instant=false){
 if(dialog.open)dialog.close()
 stopType()
 if(trip)finish(false)
 if(to===scene)return
 last=performance.now()
 trip={from:scene,to,start:clock}
 trip.intro=scene===0&&to===1&&motion&&!instant
 trip.duration=[0,9.4,8.8,16][to]
 body.classList.add('flying')
 if(!motion||instant||to===0){finish(false);play();return}
 if(trip.intro)wind.currentTime=0
 play()
 story.inert=true
 story.classList.remove('arrive')
 controls()
 scrollTo(0,0)
 $('skip').focus({preventScroll:true})
}
const smooth=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)}
function frame(now){
 const dt=Math.max(0,(now-last)/1000);last=now
 if(!document.hidden&&motion&&!dialog.open&&!$('notes').open)clock+=(trip||typing)?dt:Math.min(.08,dt)
 let p=trip?(clock-trip.start)/trip.duration:0

 if(trip&&p>=1){finish();p=0}
 updateType()
 if(trip){

 const exit=trip.intro?p*1.65:p
 story.style.opacity=1-smooth(0,.1,exit)
 story.hidden=exit>.11
 $('plates').style.opacity=body.classList.contains('world')?1:1-smooth(.02,.31,p)+smooth(.6,.99,p)
 if(p>.42&&body.dataset.scene!=trip.to){
 body.dataset.scene=trip.to
 plates.forEach((el,i)=>el.classList.toggle('visible',i===trip.to))
 }

  $('light').style.opacity=(body.classList.contains('world') ? .12 : .65)*(smooth(.47,.67,p)-smooth(.67,.98,p))
 }
 if(window.drawFlight&&(motion||window.repaint)){
 try{window.drawFlight(clock,cameraStops[scene],cameraStops[trip?.to??scene],p)}catch(e){console.warn(e);window.drawFlight=null;$('sky').hidden=true;if(body.classList.contains('world'))window.flightFallback()}
 window.repaint=false
 }
 requestAnimationFrame(frame)
}
function changeMotion(on){motion=on;if(!motion){stopType();finish(false)}window.repaint=true;controls()}
media.addEventListener('change',()=>changeMotion(!media.matches))
$('home').onclick=()=>go(0,true)
$('motion').onclick=()=>changeMotion(!motion)
$('sound').onclick=()=>{sound=!sound;controls();play()}
$('lang').onclick=()=>{de=!de;try{localStorage.setItem(languageKey,de?'de':'en')}catch{};trip?controls():show()}
$('back').onclick=()=>go(scene-1,true)
$('skip').onclick=()=>finish()
$('menu').onclick=()=>{dialog.showModal();play()}
dialog.onclose=()=>{last=performance.now();play()}
$('typeEffect').onclick=()=>{typeEffect=!typeEffect;if(!typeEffect)stopType();controls()}
$('keySound').onclick=()=>{keySound=!keySound;controls()}
$('close').onclick=()=>dialog.close()
$('full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}}
document.addEventListener('visibilitychange',()=>{last=performance.now();play()})
document.addEventListener('click',e=>{
 if(e.target.closest('#story h2,#story p,#story .read,#story .device,#story a'))stopType()
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-read')){openNotes();return}
 if(b.dataset.view){
  const shot=b.querySelector('img')
  $('detail').src=shot.src;$('detail').alt=shot.alt
  $('caption').textContent=shot.alt
  $('viewer').showModal()
 }
 if(b.hasAttribute('data-go'))go(+b.dataset.go,dialog.open)
 if(b.hasAttribute('data-project')){const changed=project!==+b.dataset.project;project=+b.dataset.project;show();if(changed)startType();document.querySelector('[data-project="'+project+'"]').focus({preventScroll:true})}
})
document.addEventListener('keydown',e=>{
 if($('notes').open||e.repeat||$('viewer').open||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(typing&&(e.key==='Escape'||(e.code==='Space'&&!e.target.closest('a,button')))){
  e.preventDefault();stopType();return
 }
 if(e.key==='ArrowRight')trip?finish():go((scene+1)%cameraStops.length)
 if(e.key==='ArrowLeft')trip?go(scene,true):go(Math.max(0,scene-1),true)
 if(e.key==='Escape'&&trip)finish()
})
$('viewer').onclick=()=>$('viewer').close()
if(location.hash==='#work')scene=2
show();requestAnimationFrame(frame)
})()
