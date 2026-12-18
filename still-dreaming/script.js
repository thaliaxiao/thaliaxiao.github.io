'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const video=document.getElementById('teaser');
const sound=document.getElementById('sound');
function syncSound(){
 const playing=!video.muted&&video.volume>0;
 sound.setAttribute('aria-pressed',String(playing));
 sound.setAttribute('aria-label',playing?'Mute teaser':'Unmute teaser');
 sound.title=playing?'Mute teaser':'Unmute teaser';
}
sound.addEventListener('click',()=>{video.muted=!video.muted;if(!video.muted&&video.volume===0)video.volume=.8;if(!video.muted)video.play().catch(()=>{});syncSound()});
video.addEventListener('volumechange',syncSound);syncSound();
const scene=document.getElementById('dream-dust');
for(let i=0;i<36;i++){const star=document.createElement('span');star.style.left=((i*73+19)%100)+'%';star.style.top=((i*47+7)%100)+'%';star.style.setProperty('--duration',(3+i%6)+'s');star.style.setProperty('--delay',-(i%7)+'s');scene.append(star)}
if(!reduced.matches&&matchMedia('(pointer:fine)').matches){let frame=0;
 window.addEventListener('pointermove',e=>{if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{root.style.setProperty('--mx',((e.clientX/innerWidth-.5)*-20)+'px');root.style.setProperty('--my',((e.clientY/innerHeight-.5)*-13)+'px');root.style.setProperty('--lx',(e.clientX/innerWidth*100)+'%');root.style.setProperty('--ly',(e.clientY/innerHeight*100)+'%')})},{passive:true})}
const moods=[
 {key:'beauty',name:'Beauty',copy:'I begin with a sense of wonder, freedom and comfort. The gentle rhythm and dreamlike imagery invite the viewer to stay in this beautiful world.',colours:['#f4bfd4','#fce3ea','#633c5d'],alts:['Two children by the sea','A sunlit street with colourful spheres','A fountain in a dreamlike garden','A garden filled with flowers','Figures in a golden field','A person drifting through blue water']},
 {key:'nostalgia',name:'Nostalgia',copy:'Familiar places give way to a sense of longing. Drawing on Chinese dreamcore imagery, I evoke the feeling of remembering a place that is both deeply familiar and somehow unreachable.',colours:['#f1c7aa','#fce3d5','#694b48'],alts:['A hazy path leading to a glowing doorway','Sunlight entering a quiet, familiar bedroom']},
 {key:'unease',name:'Unease',copy:'The familiar begins to feel strange. Empty spaces, distorted imagery and repeated words introduce doubt and anxiety, unsettling the viewer without relying on overt horror.',colours:['#c7b0d6','#ead4e9','#60436c'],alts:['An empty supermarket in dim light','Repeated words over a blurred image','People looking towards the camera at night','A grainy, distorted interior']},
 {key:'escape',name:'Escape',copy:'The dream becomes a place of entrapment. Repeating corridors, increasingly urgent movement and the sensation of falling express a desire to break free and return to reality.',colours:['#8c779e','#b69dc3','#30203c'],alts:['An angled corridor receding into darkness','Repeated words over an enclosed passage','A figure caught in a distorted architectural space','A staircase seen at a disorienting angle','A layered image of a figure falling']},
 {key:'awakening',name:'Awakening',copy:'The spinning top leaves the ending unresolved. A moment of apparent awakening invites the viewer to question whether they have returned to reality or entered another dream.',colours:['#a5ced9','#d9e7ef','#405c74'],alts:['A spinning top on a table beneath the question of whether we are really awake']}
];
const tabs=[...document.querySelectorAll('.mood')],timeline=document.getElementById('dream-timeline'),panel=document.getElementById('mood-panel'),title=document.getElementById('mood-title'),description=document.getElementById('mood-description'),moodImage=document.getElementById('mood-image'),thumbs=document.getElementById('mood-thumbs');
let current=-1;
function imagePath(mood,index){return 'assets/journey/'+mood.key+'-'+(index+1)+'.webp'}
function showStill(index){const mood=moods[current];moodImage.src=imagePath(mood,index);moodImage.alt=mood.alts[index];thumbs.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))}
function selectMood(index){
 if(index===current)return;
 current=index;const mood=moods[index];
 tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1});
 title.textContent=mood.name;description.textContent=mood.copy;panel.setAttribute('aria-labelledby','tab-'+index);
 timeline.style.setProperty('--stage',mood.colours[0]);timeline.style.setProperty('--stage2',mood.colours[1]);timeline.style.setProperty('--stageink',mood.colours[2]);
 thumbs.replaceChildren();thumbs.setAttribute('aria-label',mood.name+' film stills');thumbs.hidden=mood.alts.length===1;
 mood.alts.forEach((alt,i)=>{if(mood.alts.length===1)return;const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','View '+alt.toLowerCase());btn.setAttribute('aria-pressed','false');const img=document.createElement('img');img.src=imagePath(mood,i);img.alt='';img.width=160;img.height=90;img.decoding='async';btn.append(img);btn.addEventListener('click',()=>showStill(i));thumbs.append(btn)});
 showStill(0);
 const visual=panel.querySelector('.mood-content');visual.classList.remove('enter');void visual.offsetWidth;visual.classList.add('enter');
}
tabs.forEach((t,i)=>{t.tabIndex=i===0?0:-1;t.addEventListener('click',()=>selectMood(i));t.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight')n=(i+1)%tabs.length;else if(e.key==='ArrowLeft')n=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=tabs.length-1;else return;e.preventDefault();selectMood(n);tabs[n].focus()})});
selectMood(0);
document.querySelectorAll('.film-watch, .sound-design .listen').forEach(link=>link.addEventListener('click',()=>video.pause()));
const nav=[...document.querySelectorAll('.story-nav a')];
const sections=nav.map(a=>document.querySelector(a.getAttribute('href')));
let scrollFrame=0;
function updateNavigation(){scrollFrame=0;let active=0;for(let i=0;i<sections.length;i++){if(sections[i].getBoundingClientRect().top<=150)active=i}nav.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});}
window.addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateNavigation)},{passive:true});
if('IntersectionObserver' in window&&!reduced.matches){const end=document.querySelector('.awakening h2');end.classList.add('reveal-pending');const observer=new IntersectionObserver(es=>{if(es[0].isIntersecting){end.classList.remove('reveal-pending');observer.disconnect()}},{threshold:.45});observer.observe(end)}

// Colour grade the *same* dreamscape as the viewer moves through the film's emotional arc.
(() => {
 const grades = [
  {p:0,    bright:1,   sat:.94, sepia:0,   hue:0,    vignette:0,   cast:[54,33,63,0],    base:[237,185,217],glow:.32},
  {p:.23,  bright:.88, sat:.68, sepia:.19,hue:-5,    vignette:.09, cast:[76,52,62,.07], base:[196,163,159],glow:.25},
  {p:.49,  bright:.68, sat:.19, sepia:.05,hue:-24,   vignette:.23, cast:[49,43,72,.27], base:[109,104,125],glow:.13},
  {p:.76,  bright:.48, sat:.24, sepia:0,   hue:-55,   vignette:.40, cast:[27,28,54,.42], base:[57,54,75],glow:.09},
  {p:1,    bright:.43, sat:.63, sepia:.05,hue:-106,  vignette:.36, cast:[15,36,60,.35], base:[29,43,64],glow:.13}
 ];
 let frame=0;
 const lerp=(a,b,t)=>a+(b-a)*t;
 function paintGrade(){
  frame=0;
  const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  const p=Math.max(0,Math.min(1,window.scrollY/max));
  let index=0;
  while(index<grades.length-2&&p>grades[index+1].p)index++;
  const a=grades[index],b=grades[index+1],x=(p-a.p)/(b.p-a.p),t=x*x*(3-2*x);
  const v=k=>lerp(a[k],b[k],t);
  const rgb=(key,count)=>a[key].map((n,i)=>i<count?Math.round(lerp(n,b[key][i],t)):lerp(n,b[key][i],t).toFixed(3));
  root.style.setProperty('--dream-bright',v('bright').toFixed(3));
  root.style.setProperty('--dream-sat',v('sat').toFixed(3));
  root.style.setProperty('--dream-sepia',v('sepia').toFixed(3));
  root.style.setProperty('--dream-hue',v('hue').toFixed(2)+'deg');
  root.style.setProperty('--dream-vignette',v('vignette').toFixed(3));
  root.style.setProperty('--dream-cast','rgba('+rgb('cast',3).join(',')+')');
  root.style.setProperty('--dream-base','rgb('+rgb('base',3).join(',')+')');
  root.style.setProperty('--dream-glow',v('glow').toFixed(3));
  root.toggleAttribute('data-dream-night',p>=.50);
 }
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(paintGrade)};
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('load',schedule,{once:true});
 paintGrade();
})();

// In the studio the existing shared music/home buttons remain above the film.
// Return to the carousel without navigating away or resetting its selection.
if (window.name === 'thalia-still-dreaming' && parent !== window) {
 document.documentElement.classList.add('studio-integrated');
 const send = action => parent.postMessage('still-dreaming:' + action, location.origin);
 document.querySelector('.back').addEventListener('click', e => { e.preventDefault(); send('back'); });
 document.querySelectorAll('.brand,.home').forEach(link => link.addEventListener('click', e => { e.preventDefault(); send('home'); }));
 document.addEventListener('keydown', e => {
   if (e.key === 'Escape') { e.preventDefault(); send('back'); }
 });
}
