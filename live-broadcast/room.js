const $=id=>document.getElementById(id), motion=matchMedia('(prefers-reduced-motion: reduce)');
const modal=$('detail'),focusView=$('focusView'),story=$('story');
const visuals={
 studio:'The On Air set',
 audio:'Mixing desk and level meters in the control room',
 camera:'A studio camera framing the set',
 plan:'Studio lighting and power plans',
 gala:'New Year gala from the sound desk',
 event:'The control room and the closing ceremony',
 graphics:'English and Chinese title slides for the opening ceremony',
 fair:'The outdoor sound desk at the careers fair',
 letters:'Stage Technology Department · Appointment letters'
};
const stories=[
 {title:'On Air',role:'Sound Operator & Pre-production',where:'University of Westminster',date:'October 2026',
 parts:[
 {title:'Pre-production',label:'Presenter script',body:'I helped write the presenters’ script for the 24-hour broadcast. Here’s a short exchange I wrote to introduce the pub quiz.',art:'paper',action:'Read the original script',target:'script'},
 {title:'Studio set-up',label:'Before the broadcast',body:'I helped dress the set, position the cameras and test the framing for each shot. I also adjusted the lighting and ran cables across the studio floor.',art:'setup',items:['studio','camera','plan']},
 {title:'Live sound',label:'On the day',body:'Before we went live, I tested each microphone and checked the audio inputs and outputs. I grouped the mics by programme so I could switch between them at each handover. During the broadcast, I monitored the levels and adjusted them as needed.',art:'sound',items:['audio']}]},
 {title:'Stage & Event Production',role:'Stage Technical Lead',where:'Northwest A&F University',date:'2022–2026',
 parts:[
 {title:'Leading the team',label:'Stage technology',body:'I joined the university’s Stage Technology Department in 2022 to learn how to operate the lighting, sound and LED screens. I began leading the team on South Campus in 2024 and became department head in 2025. I trained new members and coordinated each event with organisers, lecturers and fellow students.',stats:[['30+','Team members'],['20+','Events a year'],['1,000+','Largest audience']],art:'pair',items:['gala','event'],action:'View appointment letters',target:'letters'},
 {title:'From idea to stage',label:'College events',body:'I organised several events for my college from start to finish. I discussed the initial ideas with lecturers, designed the visuals for the big screen and coordinated the crew as we set up the venue on the day.',art:'wide',items:['stage','graphics']},
 {title:'Outdoor events',label:'Careers fairs',body:'We also ran sound for outdoor events like this campus careers fair. I connected the microphones to the mixer, tested the equipment and checked the sound levels. Throughout the day, I kept in touch with the organisers about when they needed the microphones.',art:'outdoor',items:['fair']}
 ]}
];
const wave='<span aria-hidden="true" class="soundline">'+[3,6,12,6,16,26,12,32,19,10,16,6,4].map((h,i)=>'<i style="--h:'+h+'px;--d:-'+i*.21+'s"></i>').join('')+'</span>';
const enlarge='<span class="zoom" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg></span>';
const doc='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h5"/></svg>';
function photo(id){
 if(id==='stage')return '<div class="shot clip"><video aria-label="Screen artwork at the cultural exchange event" preload="auto" playsinline loop muted controls src="media/stage.mp4"></video></div>';
 return '<button class="shot shot-'+id+'" data-open="'+id+'" aria-haspopup="dialog"><img src="media/'+id+'.webp" alt="'+visuals[id]+'">'+enlarge+'</button>';
}
function paper(){
 return '<button class="sample" aria-haspopup="dialog" data-open="script" aria-label="Read the original presenter script"><span class="leaf"><span class="folio"><b>ON AIR</b><span>NEWS SET &nbsp; / &nbsp; 1:30</span></span><span class="dialogue"><b>TJ</b>\n'+excerpt.replace(/\n\s*\n/g,'\n\n').replace(/(TJ|MIKHAIL):\s*/g,'<b>$1</b>\n')+'</span></span></button>';
}
function part(p){
 const art=p.art==='paper'?paper():p.items.map(photo).join('');
 const stats=p.stats?'<dl class="stats">'+p.stats.map(([num,label])=>'<div><dt>'+label+'</dt><dd>'+num+'</dd></div>').join('')+'</dl>':'';
 const action=p.action?'<button class="read" data-open="'+p.target+'" aria-haspopup="dialog">'+doc+p.action+'</button>':'';
 return '<section class="part"><div class="collection '+p.art+'">'+art+'</div><div class="words"><div class="category">'+p.label+'</div><h3>'+p.title+'</h3><p>'+p.body+'</p>' +stats+action+'</div></section>';
}
let observer,sheet=0;
function openStory(c,screen){
 observer?.disconnect();
 const project=stories[c],box=screen.getBoundingClientRect();
 modal.style.setProperty('--ox',box.x+box.width/2+'px');
 modal.style.setProperty('--oy',box.y+box.height/2+'px');
 story.innerHTML='<div class="intro"><h2 id="detailTitle">'+wave+'<span>'+project.title+'</span>'+wave+'</h2><div class="credit">'+project.role+'</div><div class="line">'+project.where+' <b>✧</b> '+project.date+'</div></div>'+project.parts.map(part).join('');
 prepareStory(c);
 if(!modal.open){
  modal.showModal();document.body.style.overflow='hidden';
  $('close').focus({preventScroll:true});
 }
 modal.scrollTop=0;updateProgress();
 observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  const video=target.querySelector('video');
  if(isIntersecting)target.classList.add('inView');
  if(video&&!motion.matches){if(isIntersecting&&!focusView.open)video.play().catch(()=>{});else video.pause()}
 }),{root:modal,threshold:.09});
 story.querySelectorAll('.part').forEach(el=>observer.observe(el));
}
function updateProgress(){
 const distance=modal.scrollHeight-modal.clientHeight;
 $('reading').style.transform='scaleX('+(distance>0?modal.scrollTop/distance:0)+')';
 modal.classList.toggle('scrolled',modal.scrollTop>36);
}
modal.onscroll=updateProgress;
$('top').onclick=()=>{modal.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});$('close').focus({preventScroll:true})};
$('return').onclick=$('close').onclick=()=>modal.close();
modal.onclose=()=>{observer?.disconnect();document.body.style.overflow='';story.replaceChildren();modal.classList.remove('scrolled')};
const pageSelect=$('pageNumber');
scriptPages.forEach((_,i)=>pageSelect.add(new Option((i+1)+' / '+scriptPages.length,i)));
function readPage(n){
 sheet=Math.max(0,Math.min(n,scriptPages.length-1));
 pageSelect.selectedIndex=sheet;
 $('prevPage').disabled=sheet===0;
 $('nextPage').disabled=sheet===scriptPages.length-1;
 const body=$('focusBody'), page=document.createElement('button'),pic=new Image();
 page.className='scriptPage'; page.setAttribute('aria-label','Zoom script page '+(sheet+1));page.setAttribute('aria-pressed','false');
 pic.src='media/script/'+(sheet+1)+'.webp';pic.alt='';
 const transcript=document.createElement('div');
 transcript.className='transcript';transcript.textContent=scriptPages[sheet];
 page.append(pic);body.replaceChildren(page,transcript);
 body.scrollTo(0,0);
 page.onclick=e=>{
   const rect=page.getBoundingClientRect(),zoom=page.getAttribute('aria-pressed')!=='true';
   const x=e.detail?e.clientX-rect.left:rect.width/2,y=e.detail?e.clientY-rect.top:0;
   page.setAttribute('aria-pressed',zoom);
   body.scrollTo(zoom?x*page.offsetWidth/rect.width-body.clientWidth/2:0,zoom?y*page.offsetHeight/rect.height-body.clientHeight/2:0)
 };
}
pageSelect.onchange=()=>readPage(pageSelect.selectedIndex);
$('prevPage').onclick=()=>readPage(sheet-1);
$('nextPage').onclick=()=>readPage(sheet+1);
let resumeClip=false;
let group=[],which=0;
function gallery(id){
 which=group.indexOf(id);
 $('focusTitle').textContent=visuals[id];
 $('focusBody').innerHTML='<img class="galleryPic" src="media/'+id+'.webp" alt="'+visuals[id]+'">';
 const bar=$('galleryBar');bar.hidden=group.length<2;
 if(!bar.hidden){
   bar.innerHTML='<button aria-label="Previous photo" data-n="-1">‹</button><span>'+(which+1)+' / '+group.length+'</span><button aria-label="Next photo" data-n="1">›</button>'
 }
}
function nextPic(n){gallery(group[(which+n+group.length)%group.length])}
$('galleryBar').onclick=e=>{if(e.target.dataset.n){const n=e.target.dataset.n;nextPic(Number(n));$('galleryBar').querySelector('[data-n="'+n+'"]').focus({preventScroll:true})}};
let swipeStart;
$('focusBody').addEventListener('touchstart',e=>{swipeStart=e.touches[0].clientX},{passive:true});
$('focusBody').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-swipeStart;
 if(!$('galleryBar').hidden&&Math.abs(dx)>55)nextPic(dx<0?1:-1)
},{passive:true});

story.onclick=e=>{
 const source=e.target.closest('button[data-open]');if(!source)return;
 const key=source.dataset.open,pages=key==='script',video=story.querySelector('video');
 resumeClip=video&&!video.paused;if(resumeClip)video.pause();
 $('focusTitle').textContent=pages?'On Air · Presenter script':visuals[key];
 $('pages').hidden=!pages;focusView.classList.toggle('book',pages);
 $('galleryBar').hidden=true;focusView.classList.toggle('letters',key==='letters');
 if(pages)readPage(0);
 else if(key==='letters')letters();
 else {group=Array.from(source.closest('.collection').querySelectorAll('[data-open]'),x=>x.dataset.open);gallery(key)}
 $('focusBody').scrollTop=0;
 focusView.showModal();$('dismiss').focus({preventScroll:true})
};
$('dismiss').onclick=()=>focusView.close();
focusView.onclick=e=>{if(e.target===focusView||e.target===$('focusBody'))focusView.close()};
focusView.onclose=()=>{$('focusBody').replaceChildren();if(resumeClip&&modal.open)story.querySelector('video')?.play().catch(()=>{})};
const monitors=[...document.querySelectorAll('.monitor')];
const reels=[[['studio',53],['audio',60],['camera',22]],[['gala',27],['fair',50],['graphics',65]]];
const stopAll=[];
monitors.forEach((screen,c)=>{
 const track=screen.querySelector('.photos'),frames=[track.firstElementChild];
 let pos=0,timer;
 function frame(n){
   if(!frames[n]){
     const [file,y]=reels[c][n],img=new Image();
     img.alt='';img.style.cssText='opacity:0;object-position:50% '+y+'%';img.src='media/'+file+'.webp';
     track.append(img);frames[n]=img;
   }
   return frames[n];
 }
 function swap(n){
   if(n===pos)return;
   frames[pos].style.opacity='0';frame(n).style.opacity='1';pos=n;
 }
 function stop(){clearInterval(timer);timer=null;swap(0)}
 stopAll.push(stop);
 screen.onpointerenter=e=>{
   if(motion.matches||e.pointerType!=='mouse'||modal.open||timer)return;
   reels[c].forEach((_,i)=>frame(i));
   timer=setInterval(()=>swap((pos+1)%frames.length),2100);
 };
 screen.onpointerleave=stop;
 screen.onclick=()=>{
   stopAll.forEach(f=>f());
   openStory(c,screen);
 };
});
const inStudio=parent!==window&&window.name==='thalia-live';
if(inStudio){
 document.documentElement.classList.add('studio-embedded');
 $('back').onclick=e=>{e.preventDefault();parent.postMessage('projects',location.origin)};
}
window.addEventListener('message',e=>{
 if(!inStudio||e.source!==parent||e.origin!==location.origin)return;
 if(e.data==='leave'||e.data==='arrive'){
   const visible=e.data==='arrive';
   if(visible)window.scrollTo({top:0,behavior:'instant'});
   else{if(focusView.open)focusView.close();if(modal.open)modal.close();stopAll.forEach(f=>f());}
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAll.forEach(f=>f());document.querySelectorAll('video').forEach(v=>v.pause())}});
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||['VIDEO','SELECT'].includes(e.target.tagName))return;
 if(e.key==='Escape'&&!modal.open){e.preventDefault();$('back').click()}
 if(focusView.open&&['ArrowLeft','ArrowRight'].includes(e.key)&&!$('galleryBar').hidden){e.preventDefault();nextPic(e.key==='ArrowLeft'?-1:1)}
 if(focusView.open && !$('pages').hidden && ['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();readPage(sheet+(e.key==='ArrowLeft'?-1:1))}
});
[[11.7,19.1],[33.7,68],[45.6,21],[53.8,66.1],[87.4,19.2],[18.5,91.5],[79.8,74.6],[62.4,9.6]].forEach(([x,y],i)=>{
 const star=document.createElement('i');star.style.cssText='left:'+x+'%;top:'+y+'%;animation-delay:-'+i*.79+'s';$('stars').append(star)
});

const switches=[...$('chapterNav').children];
switches.forEach((button,c)=>{
 button.onclick=()=>{
  if(button.getAttribute('aria-pressed')!=='true')openStory(c,button);
  else modal.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'});
 }
});
function prepareStory(c){
 switches.forEach((button,i)=>button.setAttribute('aria-pressed',String(c===i)));
 for(const shot of story.querySelectorAll('.pair .shot, .setup .shot,.shot-graphics')){
  const tag=document.createElement('span');tag.className='tag';tag.setAttribute('aria-hidden','true');
  tag.textContent=({studio:'Studio set',camera:'Camera view',plan:'Studio plan',gala:'New Year gala',event:'Closing ceremony',graphics:'Bilingual titles'})[shot.dataset.open];shot.append(tag)
 }
}
modal.addEventListener('pointermove',e=>{
 if(motion.matches||e.pointerType!=='mouse')return;
 const glow=modal.querySelector('.gleam');
 glow.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
 const tile=e.target.closest('.shot:not(.clip)');
 if(tile){
  const r=tile.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5;
  tile.style.setProperty('--pan',u*4+'deg');tile.style.setProperty('--tilt',v*-4+'deg');
  tile.style.setProperty('--sx',100*(u+.5)+'%');tile.style.setProperty('--sy',100*(v+.5)+'%')
 }
});
const records=[
 {year:'2025',title:'Head of the Stage Technology Department',text:'This is to certify that Yihan Xiao has been appointed Head of the Stage Technology Department of the Communist Youth League Committee at Northwest A&F University, for the term from January to December 2025.',issuer:'Communist Youth League Committee<br>Northwest A&F University',date:'January 2025',ref:'Certificate No. TWPS-2025346'},
 {year:'2024',title:'South Campus Lead',text:'Dear Yihan Xiao,<br><br>You are hereby appointed South Campus Lead for the Stage Technology Department, General Affairs Centre of the Communist Youth League Committee at Northwest A&F University, for a term of one year.',issuer:'General Affairs Centre<br>Communist Youth League Committee<br>Northwest A&F University',date:'3 October 2024',ref:''}
];
function letters(){
 const body=$('focusBody');
 body.innerHTML='<div class="reader"><div id="dates" role="group" aria-label="Select appointment"></div><div id="spread"></div></div>';
 function showRecord(n){
  const r=records[n];
  $('spread').innerHTML='<section class="original"><div class="paperTitle">Chinese original</div><button aria-label="Zoom original" aria-pressed="false" class="certPhoto cert'+n+'"><img src="media/letters.webp" alt="Original Chinese letter of appointment, '+r.year+'">'+enlarge+'</button></section><section class="translation"><div class="paperTitle">English translation</div><div class="translationBody"><div class="uni">Northwest A&amp;F University</div><h3>Letter of Appointment</h3><p>'+r.text+'</p><div class="issued">'+r.issuer+'<br>'+r.date+'</div><small>'+r.ref+'</small></div></section>';
  [...$('dates').children].forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
  const image=body.querySelector('.certPhoto');
  function at(e){
   if(e.clientX===0&&e.clientY===0)return;
   const rect=image.getBoundingClientRect();
   const x=Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(e.clientY-rect.top)/rect.height));
   image.style.setProperty('--zx',37.5*(n-x)+'%');image.style.setProperty('--zy',-75*y+'%')
  }
  image.onpointermove=at;
  image.onclick=e=>{at(e);image.setAttribute('aria-pressed',image.getAttribute('aria-pressed')!=='true')};
  body.scrollTop=0
 }
 records.forEach((r,i)=>{
  const b=document.createElement('button');b.textContent=r.year+' · '+(i===0?'Department Head':'South Campus Lead');b.onclick=()=>showRecord(i);$('dates').append(b)
 });
 showRecord(0)
}
