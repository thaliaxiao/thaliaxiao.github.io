// Keep the copy in one place for the page, its accessible description and the opening transition.
const studioIntro = [
  ['I’m originally from China', 'and now based in London.'],
  ['I’m currently exploring the world of', 'filmmaking, content creation, live events', 'and broadcasting. I love discovering how', 'things come together behind the scenes.'],
  ['I’m a quick learner, always curious and', 'currently looking for an internship where I', 'can learn, contribute and try something new.'],
  ['Want to know a little more about me?', 'Take a peek at my CV!']
];

function createStudioJournal(){
 const book=document.getElementById('journal'),screen=book.querySelector('canvas'),ctx=screen.getContext('2d');
 const back=book.querySelector('#jbBack'), visit=book.querySelector('#viewCV'),download=book.querySelector('#download'),zoom=book.querySelector('.zoom');
 const pages=[...viewer.querySelectorAll('img')],mobile=matchMedia('(max-aspect-ratio:1/1)');
 const W=1672,H=941,M=836;
 const assets=['blank.png','design.png','resume.png','photo.webp'].map(file=>{const image=new Image();image.src='about-assets/'+file;return image});
 const [blank,design,resume,photo]=assets;
 const face='StudioTitle, Georgia, serif',bodyFont='StudioCopy, Arial, sans-serif',hand='StudioInk, cursive';
 const fonts=[face,bodyFont,hand].map(name=>document.fonts.load('26px '+name).catch(()=>[]));
 const aboutAlt='About Me. Hi, I’m Thalia. '+studioIntro.map(p=>p.join(' ')).join(' ')+' Drag the stickers to rearrange them. Click the right page to view the CV.';
 function surface(){const c=document.createElement('canvas');c.width=W;c.height=H;return c}
 const main=surface(),cv=surface(),frame=surface(),out=frame.getContext('2d');
 let ready=false,onCV=false,busy=false,held=null,hover=null,high=false;
 const burgundy='#761035';
 const star='M870 529L899 522Q904 521 904 511L907 491Q910 486 914 492L926 513L957 510Q966 510 960 517L941 537L955 565Q957 573 950 570L922 556L898 579Q891 582 893 574L898 548L869 534Q865 531 870 529Z';
 const cherries='M1407 197Q1422 184 1417 157Q1415 130 1449 114Q1410 97 1434 72Q1452 33 1500 91Q1525 58 1551 79Q1571 100 1552 114Q1577 124 1587 164L1570 170Q1598 226 1554 236Q1542 236 1548 211L1540 187Q1521 219 1485 188L1449 184Q1448 220 1425 205Z';
 const cat='M1380 768L1391 738L1410 732L1426 696L1451 700L1460 718L1489 725L1501 716L1526 725L1512 762L1526 778L1512 804L1471 817L1408 796Z';
 const flowers='M117 685L131 676L135 653L151 658Q171 619 190 648Q212 634 224 664L242 658L236 680Q257 673 249 705L230 753Q266 782 241 816L198 834L176 804L141 791L158 754L120 725L132 714Z';
 const ticket='M905 641L918 634L919 610L946 612L970 589Q980 580 986 585L1005 603L1001 608L1300 580Q1304 597 1321 597L1325 630Q1294 649 1326 667L1325 687L1297 695L1276 715L938 751L931 740L919 737L914 701Q942 681 909 671Z';
 const downloadTicket='M1229 58L1239 42L1229 35L1240 19L1266 22L1282 9L1292 19L1506 19Q1506 32 1524 38L1524 83L1510 87L1505 98L1257 98L1243 86L1242 66Z';

 // Register each cutout once. Its drawn position and drag target share the same transform.
 function sticker(path,sx,sy,x,y,scale=1){
  return {path:new Path2D(path),sx,sy,x,y,scale,dx:0,dy:0}
 }
 const silverStar=sticker(star,914,535,905,625,1.1);
 const kitten=sticker(cat,1454,756,1007,764,.91);
 const stickers=[sticker(cherries,1494,145,1439,145,.8),sticker(flowers,183,736,183,736),silverStar,kitten];
 const activeSet=()=>onCV?[]:stickers;
 const visitArt=sticker(ticket,1115,666,1330,737,.94);
 const downloadArt=sticker(downloadTicket,1376,54,1381,795,1);
 function patch(d,src,path,shadow=0){
  d.save();
  if(shadow){
   d.shadowColor='#6327384c';d.shadowOffsetY=shadow*.64;d.shadowBlur=shadow;
   d.fillStyle='#fff6ec';d.fill(path);d.shadowColor='transparent'
  }
  d.clip(path);d.drawImage(src,0,0,W,H);d.restore()
 }
 function stamp(d,item,src,lift){
  const {path,sx,sy,x,y,scale,dx,dy}=item;
  const k=scale*(lift?1.055:1);
  d.save();d.translate(x+dx,y+dy);d.rotate(lift?-.035:0);d.scale(k,k);d.translate(-sx,-sy);
  patch(d,src,path,lift?16:7);d.restore()
 }
 function text(d,words,x,y,maxWidth){
  d.fillText(words,x,y,maxWidth)
 }
 function headings(d){
  d.save();d.fillStyle=burgundy;d.strokeStyle=burgundy;d.lineWidth=2.1;d.lineCap='round';
  d.textAlign='center';d.font='113px '+face;
  text(d,'About Me',475,173,416);
  d.beginPath();
  d.moveTo(277,147);d.bezierCurveTo(123,221,354,220,511,177);d.stroke();
  d.beginPath();d.moveTo(425,104);d.bezierCurveTo(715,18,795,102,670,146);d.stroke();
  d.save();d.translate(603,68);d.rotate(.12);
  d.fill(new Path2D('M0 -23L3 -5L15 -12L6 -2L21 0L5 3L12 14L2 6L0 24L-3 6L-15 13L-6 2L-20 0L-6 -3L-13 -14L-3 -6Z'));
  d.restore();
  d.font='84px '+face;
  text(d,'Hi, I’m Thalia.',1123,158,457);d.restore()
 }
 function portrait(d){
  // Preserve the signed border and its decorations. The entire photo opening has one source.
  const framePath=new Path2D('M240 260L694 229L740 764L718 766Q720 779 709 779L276 815Q266 816 265 803L221 291Q219 281 231 281L242 280Z');
  patch(d,design,framePath,12);
  d.save();d.translate(263,286);d.rotate(-.071);
  d.fillStyle='#f6f3ed';d.fillRect(-2,-3,419,409);
  d.drawImage(photo,0,90,1080,1048,0,0,414,402);
  d.restore();
  const topStars=new Path2D('M246 263Q246 258 253 258L291 255L302 225Q306 219 311 225L324 255L361 261Q370 262 365 269L339 285L349 319Q350 329 342 325L309 310L277 328Q267 330 270 319L277 290Q246 273 246 263Z M358 240L388 239L399 213Q404 205 407 213L416 237L443 237Q451 237 446 244L425 260L433 287Q434 296 426 291L403 279L377 294Q368 297 372 287L379 261L356 246Q352 241 358 240Z');
  patch(d,design,topStars,6);
  patch(d,design,new Path2D('M593 691L598 663L608 658Q629 632 657 682L673 685Q698 636 721 664L730 683L732 715L720 718L690 711L700 764L673 779L662 709L622 772L603 745L634 703Q593 706 593 691Z'),4)
 }
 function paperclip(d){
  d.save();d.translate(882,192);d.rotate(-.39);d.scale(.87,.91);d.lineCap='round';
  const pin=new Path2D('M5 20V-1C5 -23 36 -23 36 -1V76C36 97 11 97 11 76V23');
  d.strokeStyle='#93687550';d.lineWidth=5;d.translate(1,3);d.stroke(pin);
  d.translate(-1,-3);d.strokeStyle='#857671';d.lineWidth=4;d.stroke(pin);
  d.translate(-.7,-.5);d.strokeStyle='#fffbfa';d.lineWidth=2.25;d.stroke(pin);d.restore()
 }
 function note(d){
  d.save();
  function paper(x,y,w,h,r,fill){
   d.save();d.shadowColor='#9a385744';d.shadowBlur=11;d.shadowOffsetY=7;
   d.beginPath();d.roundRect(x,y,w,h,r);d.fillStyle=fill;d.fill();
   d.shadowColor='transparent';d.lineWidth=1.5;d.strokeStyle='#ffffffcc';d.stroke();d.restore()
  }
  d.save();d.translate(1200,435);d.rotate(.014);
  paper(-322,-207,644,422,9,'#ffd4de');
  d.fillStyle='#f67ca1';
  for(let y=-196;y<211;y+=32)for(let x=-309;x<320;x+=32){
   d.beginPath();d.arc(x,y,3.7,0,Math.PI*2);d.fill()
  }
  d.restore();
  const paperTone=d.createLinearGradient(890,204,1530,632);
  paperTone.addColorStop(0,'#fff5f0');paperTone.addColorStop(.45,'#fffafa');paperTone.addColorStop(1,'#ffeae9');
  d.translate(1201,413);d.rotate(-.009);d.translate(-1201,-413);
  paper(899,201,605,426,9,paperTone);
  const narrow=mobile.matches;
  const positions=narrow?[243,320,464,573]:[250,325,464,571];
  d.lineWidth=1;d.fillStyle='#572037';
  studioIntro.forEach((lines,p)=>{
   d.font=p===3?(narrow?'34px ':'31px ')+face:(narrow?'32px ':'26px ')+bodyFont;
   if(p===3)d.fillStyle=burgundy;
   lines.forEach((line,n)=>{
    const y=positions[p]+n*(narrow?34:32);
    d.strokeStyle=p===3?'#e5a1b454':'#a59ab555';
    d.beginPath();d.moveTo(900,y+7.5);d.lineTo(1503,y+7.5);d.stroke();
    text(d,line,p===3?976:944,y,p===3?504:536)
   })
  });
  d.restore();paperclip(d);
 }
 function dragHint(d){
  if(silverStar.dx||silverStar.dy||kitten.dx||kitten.dy)return;
  d.save();d.strokeStyle=d.fillStyle=burgundy;d.font='34px '+hand;d.lineWidth=2;d.lineCap='round';
  d.translate(970,695);d.rotate(-.09);d.fillText('drag me',0,0);
  d.stroke(new Path2D('M-11 -6Q-43 2 -51 -24M-58 -13L-51 -24L-40 -17'));
  d.restore()
 }
 function build(){
  if(![...assets,...pages].every(v=>v.naturalWidth))return;
  const d=main.getContext('2d');
  d.drawImage(blank,0,0,W,H);
  headings(d);portrait(d);note(d);
  const c=cv.getContext('2d');c.drawImage(blank,0,0,W,H);
  c.fillStyle='#752344';c.textAlign='center';c.font='bold 42px Georgia';c.fillText('THALIA XIAO',485,121);
  c.font='18px Arial';c.fillText('London, UK',485,148);
  c.globalCompositeOperation='multiply';
  pages.forEach((p,i)=>{const start=i?24:108;c.drawImage(p,p.width*34/595,p.height*start/842,p.width*530/595,p.height*(833-start)/842,i?882:204,i?118:161,i?588:562,i?714:676)});
  c.globalCompositeOperation='source-over';
  ready=true;paint()
 }
 function compose(isCV){
  out.drawImage(isCV?cv:main,0,0);
  if(isCV){stamp(out,downloadArt,resume,high);return}
  stamp(out,visitArt,design,high);dragHint(out);
  for(const item of stickers)stamp(out,item,design,held?.item===item||hover===item)
 }
 function show(src){
 if(mobile.matches){for(let k=0;k<2;k++)ctx.drawImage(src,M*k,0,M,H,0,k*H,M,H)}
 else ctx.drawImage(src,0,0)
 }
 let lift=0,goal=0,raf=0,press=null;
 const rightPage=(x,y)=>(onCV?x<M&&x>92:x>M&&x<1580)&&y>44&&y<868;
 const reverseSheet=surface(),reverseCtx=reverseSheet.getContext('2d');
 const mirror=d=>{d.translate(W,0);d.scale(-1,1)};
 const leftCut=new Path2D('M836 66 C780 -20 210 18 128 49 Q107 57 107 86 L98 840 Q97 863 122 865 C360 877 710 818 836 879Z');
 function cutLeft(src){reverseCtx.clearRect(0,0,W,H);reverseCtx.save();reverseCtx.clip(leftCut);reverseCtx.drawImage(src,0,0);reverseCtx.restore()}
 const paper=surface(),paperCtx=paper.getContext('2d'),raised=surface(),rd=raised.getContext('2d');
 // Capture the physical sheet only, leaving the binding, page stack and cover stationary.
 const contour=new Path2D('M836 66 C918 -24 1435 23 1544 47 Q1564 50 1565 80 L1574 839 Q1575 863 1556 865 C1310 877 965 818 836 879 Z');
 function cutPage(source){
  paperCtx.clearRect(0,0,W,H);paperCtx.save();paperCtx.clip(contour);paperCtx.drawImage(source,0,0);paperCtx.restore()
 }
 function floatPage(amount){
  if(onCV)cutLeft(frame);else cutPage(frame);
  rd.drawImage(frame,0,0);
  rd.save();
  if(onCV){rd.drawImage(blank,0,0,M,H,0,0,M,H);mirror(rd)}
  else rd.drawImage(blank,M,0,M,H,M,0,M,H);
  const end=1574-24*amount;
  const shade=rd.createLinearGradient(end-18,0,1581,0);
  shade.addColorStop(0,'rgba(91,42,43,0)');shade.addColorStop(.43,'rgba(91,42,43,'+.39*amount+')');shade.addColorStop(1,'rgba(91,42,43,0)');
  rd.fillStyle=shade;rd.fillRect(end-18,69,1599-end,793);
  rd.save();rd.translate(0,6*amount);rd.globalAlpha=.22*amount;rd.fillStyle='#934e49';rd.fill(contour);rd.restore();
  // Interpolate height, curvature and foreshortening across the width.
  for(let j=0;j<740;j+=5){
   const u=j/740,x=M+j-24*amount*u*u,w=5-24*amount*(2*j+5)*5/(740*740);
   const z=amount*(18*u+6*Math.sin(Math.PI*u));
   if(onCV){rd.save();mirror(rd);rd.drawImage(reverseSheet,M-j-5,0,5,H,W-x-w,-z,w+.38,H+z*1.51);rd.restore()}else rd.drawImage(paper,M+j,0,5,H,x,-z,w+.38,H+z*1.51);
  }
  rd.save();rd.clip(contour);
  const light=rd.createLinearGradient(M,0,end,0);
  light.addColorStop(0,'rgba(90,34,36,0)');light.addColorStop(.24,'rgba(90,34,36,'+.042*amount+')');
  light.addColorStop(.8,'rgba(255,251,230,'+.095*amount+')');light.addColorStop(1,'rgba(255,255,255,0)');
  rd.fillStyle=light;rd.fillRect(M,0,740,H);rd.restore();
  rd.restore();show(raised)
 }
 function aim(value){
  goal=reduce.matches||mobile.matches?0:value;
  if(raf||Math.abs(goal-lift)<.002)return;
  let last=performance.now();
  function easing(now){
   raf=0;if(busy||!book.open){goal=lift=0;return}
   lift+=(goal-lift)*(1-Math.exp(-Math.max(1,now-last)/92));last=now;
   if(Math.abs(goal-lift)<.005)lift=goal;else raf=requestAnimationFrame(easing);
   paint()
  }
  raf=requestAnimationFrame(easing)
 }
 function paint(){if(ready&&!busy){compose(onCV);if(lift>.002)floatPage(lift);else show(frame)}}
 function layout(){
 screen.setAttribute("aria-label",onCV?"Click the left page to return to About Me. Use Zoom to read the full CV.":aboutAlt);
 const stacked=mobile.matches;screen.width=stacked?M:W;screen.height=stacked?2*H:H;
 function box(el,x,y,w,h){if(stacked&&x>=M){x-=M;y+=H}
 Object.assign(el.style,{left:100*x/screen.width+'%',top:100*y/screen.height+'%',width:100*w/screen.width+'%',height:100*h/screen.height+'%'})}
 box(back,133,51,216,44);
 box(visit,1126,651,411,170);
 box(download,1226,746,315,104);
 box(zoom,1004,753,194,88);
 visit.hidden=onCV;download.hidden=zoom.hidden=!onCV;
 book.setAttribute('aria-label',onCV?'Curriculum vitae':'About Thalia Xiao');paint()
 }
 function turn(to){
 if(busy||onCV===to)return;
 window.studioAudio?.effect('pageTurn');
 const startLift=lift;goal=lift=0;press=null;cancelAnimationFrame(raf);raf=0;
 screen.style.cursor='default';high=false;hover=held=null;busy=true;book.querySelector('.spread').inert=true;
 const from=surface(),dest=surface(),anim=surface(),d=anim.getContext('2d');
 compose(false);from.getContext('2d').drawImage(frame,0,0);compose(true);dest.getContext('2d').drawImage(frame,0,0);
 cutPage(from);cutLeft(dest);const start=performance.now();
 function tick(time){
 let t=reduce.matches?1:Math.min(1,(time-start)/(mobile.matches?300:820)),p=(1-Math.cos(Math.PI*t))/2;if(!to)p=1-p;
 if(mobile.matches){d.drawImage(from,0,0);d.globalAlpha=p;d.drawImage(dest,0,0);d.globalAlpha=1}
 else{
 d.drawImage(from,0,0,836,H,0,0,836,H);d.drawImage(dest,836,0,M,H,836,0,M,H);
 const side=p<.5?1:-1,angle=Math.PI*p,bend=Math.sin(angle),wide=Math.abs(Math.cos(angle)),carry=startLift*(1-smooth(t/.48)),edge=M+side*wide*(740-24*carry);
 d.save();d.translate(edge,0);d.scale(side,1);let shade=d.createLinearGradient(0,0,130,0);shade.addColorStop(0,'rgba(72,18,37,'+bend*.32+')');shade.addColorStop(1,'transparent');d.fillStyle=shade;d.fillRect(0,60,130,800);d.restore();
 for(let j=0;j<740;j+=4){
 const u=j/740,lift=bend*(Math.sin(u*Math.PI)*38+u*12),x=M+(side>0?j:-j-4)*wide,sx=M+(side>0?j:-j-4);
 if(side>0){
 const z=carry*(18*u+6*Math.sin(Math.PI*u)),xx=x-24*wide*carry*u*u;
 const ww=wide*(4-24*carry*(2*j+4)*4/(740*740));
 d.drawImage(paper,sx,0,4,H,xx,-z-lift,ww+.36,H+z*1.51+lift*1.6)
  }else{
 const z=carry*(18*u+6*Math.sin(Math.PI*u)),ww=wide*(4-24*carry*(2*j+4)*4/(740*740));
 d.drawImage(reverseSheet,sx,0,4,H,x+24*wide*carry*((j+4)/740)**2,-z-lift,ww+.36,H+z*1.51+lift*1.6)
 }
 d.fillStyle='rgba(88,19,47,'+(bend*(.12+.1*Math.cos(6*u)))+')';d.fillRect(x,42-lift,4*wide,820+lift*1.6)
 }}
 show(anim);if(t<1)return requestAnimationFrame(tick);
 busy=false;onCV=to;book.querySelector('.spread').inert=false;layout();book.scrollTop=0;back.focus({preventScroll:true})
 }
 requestAnimationFrame(tick)
 }
 function point(e){const r=screen.getBoundingClientRect(),x=(e.clientX-r.left)*screen.width/r.width,y=(e.clientY-r.top)*screen.height/r.height;return [x+(mobile.matches&&y>=H?M:0),y%H]}
 function pick(x,y){
  if(lift>0&&rightPage(x,y)){
   const u=Math.min(1,Math.abs(x-M)/740);x+=(onCV?-1:1)*24*lift*u*u;
   const z=lift*(18*u+6*Math.sin(Math.PI*u));y=(y+z)/(1+1.51*z/H)
  }
  return [...activeSet()].reverse().find(a=>out.isPointInPath(a.path,a.sx+(x-a.x-a.dx)/a.scale,a.sy+(y-a.y-a.dy)/a.scale))
 }
 screen.onpointerdown=e=>{
 if(busy||held)return;
 const [x,y]=point(e),item=pick(x,y);press=!item&&rightPage(x,y)&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
 if(!item){if(mobile.matches&&e.pointerType==='touch')held={scroll:true,y:e.clientY,top:book.scrollTop,id:e.pointerId};return;}
 window.studioAudio?.effect('stickerLift');aim(0);screen.setPointerCapture(e.pointerId);held={item,x:x-item.dx,y:y-item.dy,id:e.pointerId};const set=activeSet();set.splice(set.indexOf(item),1);set.push(item);screen.style.cursor='grabbing';paint()
 };
 screen.onpointermove=e=>{
 if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)press=null;
 if(held?.scroll){book.scrollTop=held.top+held.y-e.clientY;return}if(busy)return;
 const [x,y]=point(e);
 if(held&&held.id===e.pointerId){let a=held.item;a.dx=Math.max(177-a.x,Math.min(1494-a.x,x-held.x));a.dy=Math.max(126-a.y,Math.min(774-a.y,y-held.y));paint();return}
 const next=pick(x,y),over=!next&&rightPage(x,y);
 screen.style.cursor=next?'grab':over?'pointer':'default';
 const distance=onCV?x-98:1574-x;
 const nextLift=over&&e.pointerType!=='touch'&&distance<112 ? .9*smooth((112-distance)/99) : 0;
 if(nextLift>.25&&goal<=.25)window.studioAudio?.effect('pageEdge');
 aim(nextLift);
 if(next!==hover){hover=next;paint()}
 };
 function resetPointer(){press=null;held=hover=null;screen.style.cursor='default';aim(0);paint()}
 screen.onpointerup=e=>{
  if(held?.item)window.studioAudio?.effect('stickerDrop');
  const [x,y]=point(e);
  const flip=press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<9&&rightPage(x,y)&&!pick(x,y);
  if(flip)turn(!onCV);else resetPointer()
 };
 screen.onpointercancel=screen.onlostpointercapture=resetPointer;
 screen.onpointerleave=e=>{if(!held?.item)resetPointer()};
 book.onpointerleave=()=>aim(0);
 screen.style.touchAction='pinch-zoom';
 for(let el of [visit,download]){el.onpointerenter=()=>{high=true;aim(0);paint()};el.onpointerleave=()=>{high=false;paint()}}
 visit.onclick=()=>turn(true);
 back.onclick=()=>{if(!busy)book.close()};
 book.oncancel=e=>{e.preventDefault();if(onCV)turn(false);else back.click()};
 book.onkeydown=e=>{if(e.key==='ArrowRight')turn(true);if(e.key==='ArrowLeft')turn(false)};
 book.onclose=()=>{press=null;goal=lift=0;high=false;hover=held=null;compose(onCV);feed.getContext('2d').drawImage(frame,0,0,1200,675);tuning=false;tune(0,true)};
 let outside=null;
 viewer.addEventListener('pointerdown',e=>{outside=e.target===viewer?[e.clientX,e.clientY]:null});
 viewer.addEventListener('click',e=>{
  if(e.target===viewer&&outside&&Math.hypot(e.clientX-outside[0],e.clientY-outside[1])<9)viewer.close();
  outside=null
 });
 zoom.onclick=()=>{outside=null;viewer.showModal();viewer.scrollTop=0};
 mobile.addEventListener('change',()=>{layout();if(ready)build()});layout();
 Promise.allSettled([...fonts,...[...assets,...pages].map(i=>i.decode())]).then(build);
 return {preview(d){if(!ready)build();if(ready){compose(false);d.drawImage(frame,0,0,1200,675)}},open(){onCV=false;layout();book.showModal();book.scrollTop=0}}
}
