(()=>{
'use strict';
const dialog=document.getElementById('underwaterContact');
const root=document.getElementById('contactViewport').attachShadow({mode:'open'});
root.append(document.getElementById('contactLayout').content.cloneNode(true));
let backHandler=null,raf=0;
const $=id=>root.getElementById(id), sea=$('sea'), world=$('world'), effects=$('effects');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), mobile=matchMedia('(max-width:760px)');
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b)), random=(a,b)=>a+Math.random()*(b-a);

const messages=[
 'What’s the next story your team wants to tell? I’d love to be part of it.',
 'This message has travelled quite a way. Perhaps your reply is where my next adventure begins.',
 'You’ve already explored my website. Shall we make the interview the next chapter?',
 'Thanks for spending a little time in my world.',
 'Thank you for taking the time to explore my work. I’d love the chance to tell you a little more about myself.',
 'I’d love the chance to show you what I can bring to your team.',
 'If you take a chance on me, I’ll make it count.',
 'I love learning on the job. What’s the first thing you’d put me to work on?',
 'I’m curious about what happens behind the scenes on your team. Could we talk about it over coffee?'
];
let bag=[],previous=-1;
try{previous=Number(sessionStorage.getItem('thalia.prev.note')??-1)}catch{}
function nextMessage(){
 if(!bag.length){
  bag=messages.map((_,i)=>i);
  for(let i=bag.length-1;i>0;i--){const j=Math.floor(random(0,i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  if(bag[bag.length-1]===previous)bag.push(bag.shift());
 }
 previous=bag.pop();
 try{sessionStorage.setItem('thalia.prev.note',previous)}catch{}
 return messages[previous];
}
let noticeTimer;
function announce(s){clearTimeout(noticeTimer);$('announce').textContent=s;$('announce').classList.add('show');noticeTimer=setTimeout(()=>$('announce').classList.remove('show'),1650)}
$('copy').onclick=async()=>{
 const email=root.querySelector('.mail small');
 try{await navigator.clipboard.writeText(email.textContent);announce('Email copied')}
 catch{
  const r=document.createRange();r.selectNodeContents(email);const selection=getSelection();selection.removeAllRanges();selection.addRange(r);
  try{if(document.execCommand('copy')){selection.removeAllRanges();announce('Email copied');return}}catch{}
  announce('Email selected · Copy to clipboard');
 }
};
// Keep a single soundtrack and preference across the studio and the water.
function bindSpeaker(){
 const shared=document.getElementById('studioAudio');
 if(!shared)return;
 const sync=()=>{
  const label=shared.getAttribute('aria-label');
  $('sound').setAttribute('aria-pressed',shared.getAttribute('aria-pressed')!=='true');
  $('sound').setAttribute('aria-label',label);
  $('sound').title=label;
 };
 $('sound').onclick=()=>shared.click();
 new MutationObserver(sync).observe(shared,{attributes:true,attributeFilter:['aria-pressed','aria-label']});
 sync();
}
document.addEventListener('DOMContentLoaded',bindSpeaker,{once:true});
function fx(type,x,y,w){
 const e=document.createElement('i');e.className=type;
 e.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px';effects.append(e);return e
}
function move(el,steps,duration,delay=0,easing='linear'){
 const a=el.animate(steps,{duration,delay,easing,fill:'both'});
 a.onfinish=a.oncancel=()=>el.remove();return a
}
function bubble(x,y,d=100,delay=0){
 if(reduced.matches)return;
 const e=fx('bubble',x,y,random(3,10));
 move(e,[{opacity:0,transform:'translate(-50%,0) scale(.35)'},{opacity:.92,offset:.18},{opacity:.56,offset:.66,transform:'translate(6px,'+(-d*.61)+'px)'},{opacity:0,transform:'translate('+random(-22,22)+'px,'+(-d)+'px) scale(1.18)'}],d*8+random(450,950),delay);
}
function sparkle(x,y){
 if(reduced.matches)return;
 const el=fx('glint',x,y,15);el.textContent='✦';
 move(el,[{opacity:0,transform:'scale(.15)'},{opacity:.98,offset:.42,transform:'scale(1)'},{opacity:0,transform:'translateY(-12px) scale(.15)'}],random(1000,2000))
}
function hearts(x,y){
 const n=reduced.matches?1:6;
 for(let i=0;i<n;i++){
  const size=random(16,28),dx=random(-39,38),dy=random(58,114);
  const h=fx('heart',x-size/2,y-size/2,size);
  h.innerHTML='<svg style="width:100%;height:auto" viewBox="0 0 32 31"><path d="M16 28C10 23 1 17 1 9C1 1 11-2 16 6C21-2 31 1 31 9C31 17 22 23 16 28Z" fill="#ff91bb" fill-opacity=".8" stroke="white" stroke-width="1.2"/><path d="M5 10Q5 5 10 5" stroke="#fff" stroke-width="2.8"/><path d="M18 24L24 18" stroke="#ffdbef" stroke-width="1.4"/></svg>';
  move(h,reduced.matches?[{opacity:1},{opacity:0}]:[{opacity:0,transform:'scale(.3)'},{opacity:1,offset:.18},{opacity:1,transform:'translate('+dx*.6+'px,'+(-dy*.62)+'px) scale(1.06)',offset:.58},{opacity:0,transform:'translate('+dx+'px,'+(-dy)+'px) scale(.68) rotate('+dx/2+'deg)'}],reduced.matches?600:random(1250,1810),i*114,'ease-out');
 }
}
function bounds(el){const b=el.getBoundingClientRect(),r=world.getBoundingClientRect();return{x:b.x-r.x+b.width/2,y:b.y-r.y+b.height/2,w:b.width,h:b.height}}
const note=$('notespace'),paper=$('paper'),bottle=$('uncork'),hint=$('hint');
let opening=0,flight=null,reveal=null;
function setNote(on){
 note.inert=!on;note.setAttribute('aria-hidden',!on);bottle.setAttribute('aria-expanded',on);
 bottle.setAttribute('aria-label',on?'Read another note':'Open the message in the bottle');
 hint.firstChild.textContent=on?'Another note':'Tap to open';
}
function cancelFlight(){
 opening++;
 if(flight){flight.cancel();flight=null}
 if(reveal){reveal.cancel();reveal=null}
}
function showNote(){
 cancelFlight();const seq=opening,first=!world.classList.contains('opened');
 world.classList.remove('present');
 $('message').textContent=nextMessage();
 $('message').classList.toggle('long',$('message').textContent.length>78);
 world.classList.add('opened');
 setNote(true);
 const begin=bounds($('mouth'));
 function arrive(){
  if(seq!==opening)return;
  world.classList.add('present');
  if(!reduced.matches){
   reveal=paper.animate([
    {transform:'scale(.058,.74)',opacity:.88},
    {transform:'scale(.44,.95)',opacity:1,offset:.29},
    {transform:'scale(1.025,1.009)',offset:.83},
    {transform:'scale(1)',opacity:1}
   ],{duration:455,easing:'cubic-bezier(.22,.62,.32,1)'});
   const a=bounds(note);sparkle(a.x+a.w*.38,a.y-a.h*.28);sparkle(a.x-a.w*.37,a.y+a.h*.39);
  }
 }
 if(reduced.matches){arrive();return}
 if(first){
  const cork=$('fullBottle').cloneNode();
  cork.removeAttribute('id');
  cork.style.cssText='position:absolute;inset:0;width:100%;height:100%;clip-path:polygon(37.8% 0%,65.5% 0%,65.2% 5%,62.4% 9.5%,41% 9.5%,38.2% 5%);transform-origin:50% 5%;';
  $('vial').append(cork);
  move(cork,[{opacity:1,transform:'translateY(0)'},{opacity:.95,offset:.46},{opacity:0,transform:'translate(18%,-41%) rotate(76deg)'}],670,0,'ease-out')
 }
 for(let i=0;i<10;i++)bubble(begin.x+random(-7,7),begin.y,random(42,153),i*52);
 const dest=bounds(note),dx=dest.x-begin.x,dy=dest.y-begin.y;
 const w=Math.min(25,dest.w*.059),h=dest.h*.74;
 const roll=fx('flying',begin.x-w*.5,begin.y-h*.5,w);
 roll.style.height=h+'px';world.append(roll);
 const pose=(u,v,angle,scale)=>'translate('+dx*u+'px,'+dy*v+'px) rotate('+angle+'deg) scale('+scale+')';
 flight=move(roll,[
  {transform:pose(0,0,21,.12),opacity:0},
  {transform:pose(.09,.29,17,.44),opacity:1,offset:.32},
  {transform:pose(.51,.84,8,.84),opacity:1,offset:.69},
  {transform:pose(1,1,0,1),opacity:1}
 ],first?505:365,first?74:0,'cubic-bezier(.22,.54,.3,1)');
 flight.finished.then(arrive,()=>{});
}
function hideNote(){
 cancelFlight();world.classList.remove('opened','present');setNote(false);
 bottle.focus({preventScroll:true});
 if(mobile.matches&&sea.getBoundingClientRect().top<0)world.scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
}
hint.onclick=bottle.onclick=showNote;$('closeNote').onclick=hideNote;
const canvas=$('water'),background=$('blue'),pulseList=[],frameStart=performance.now();
let gl,program,uniforms,tex,imgReady=false;
function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s}
  try{
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,desynchronized:true});
    if(!gl)throw new Error('WebGL unavailable');
    const vs=shader(gl.VERTEX_SHADER,`attribute vec2 pos; varying vec2 uv;void main(){uv=(pos+1.0)*.5;gl_Position=vec4(pos,0.,1.);}`);
    const fs=shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 uv;uniform sampler2D scene;uniform float tm;uniform float aspect;uniform vec2 crop;uniform vec3 pulse[5];uniform float motion;
    void main(){
      vec2 p=vec2(uv.x,1.-uv.y);vec2 d=vec2(0.0);float lit=0.0;
      float y=p.y; float s=sin(p.x*17.0+y*27.0+tm*.71);float w=sin(p.x*31.0-y*21.0+tm*.44+s*.75);
      float sway=(.0009+.0015*pow(y,1.5))*motion;
      d+=vec2(s+w*.5,sin(y*38.0+p.x*9.0-tm*.75)+w*.2)*sway;
      for(int j=0;j<5;j++){
        vec3 a=pulse[j];float age=a.z;
        if(age>=0.0&&age<1.25){
          vec2 q=(p-a.xy)*vec2(aspect,1.);float r=length(q);float wave=r-(age*.37+.012);float env=exp(-abs(wave)*28.)*(1.-age/1.25);
          float k=sin(wave*115.)*env*.0037;
          d+=q/max(r,.002)*vec2(1./aspect,1.)*k;
          lit+=sin(wave*115.)*env*.033;
        }
      }
      vec2 at=.5+((p+d)-.5)*crop;
      vec3 col=texture2D(scene,clamp(at,.001,.999)).rgb;
      float caustic=(sin(p.x*25.0+p.y*32.0+tm*.65+s*1.6)+sin(p.x*13.0-p.y*43.0-tm*.52+w*1.3))*.5;
      col += vec3(.032,.045,.052)*pow(max(caustic,0.),4.)*motion + vec3(lit);
      gl_FragColor=vec4(col,1.);
    }`);
    program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    uniforms={};for(const name of ['scene','tm','aspect','crop','pulse[0]','motion'])uniforms[name]=gl.getUniformLocation(program,name);
    tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    canvas.style.visibility='hidden';
    const upload=()=>{if(!gl||!background.complete||!background.naturalWidth)return;gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,background);imgReady=true;canvas.style.visibility=(!mobile.matches&&!reduced.matches)?'visible':'hidden'};
    background.addEventListener('load',upload);if(background.complete)upload();
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();imgReady=false;canvas.style.visibility='hidden'});
  }catch(e){gl=null;canvas.style.visibility='hidden'}

let lastSurface=-100,worldWidth=world.clientWidth,worldHeight=world.clientHeight;
new ResizeObserver(()=>{worldWidth=world.clientWidth;worldHeight=world.clientHeight}).observe(world);
function surface(now){
 if(!gl||!imgReady||reduced.matches||mobile.matches||now-lastSurface<48)return;
 lastSurface=now;
 if(gl&&imgReady){
      let w=Math.min(1360,Math.round(worldWidth));let h=Math.max(1,Math.round(w*worldHeight/worldWidth));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
      const a=w/h,im=background.naturalWidth/background.naturalHeight, crop=a<im?[a/im,1]:[1,im/a];
      const data=new Float32Array(15);for(let j=0;j<5;j++){let item=pulseList[j];data[j*3]=item?.x||0;data[j*3+1]=item?.y||0;data[j*3+2]=item?(now-item.t)/1000:9}
      gl.useProgram(program);gl.uniform1f(uniforms.tm,reduced.matches?0:(now-frameStart)*.001);gl.uniform1f(uniforms.aspect,a);gl.uniform2fv(uniforms.crop,crop);gl.uniform3fv(uniforms['pulse[0]'],data);gl.uniform1f(uniforms.motion,reduced.matches?0:1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)
    }

}
function ripple(x,y,large){
 if(reduced.matches)return;
 const w=worldWidth,h=worldHeight;
 pulseList.unshift({x:x/w,y:y/h,t:performance.now()});if(pulseList.length>5)pulseList.pop();
 const size=large?Math.min(w*.29,230):68;
 for(let i=0;i<(large?3:1);i++){
  const e=fx('ripple',x-size/2,y-size*.31,size);e.style.height=size*.62+'px';
  move(e,[{opacity:large?.9:.42,transform:'scale(.06)'},{opacity:0,transform:'scale(1)'}],large?1220:750,i*140,'ease-out');
 }
}
// A single school in open water. Positions are in CSS pixels, with spring-like steering.
const sprite=new Image();sprite.src='contact-assets/pearl-fish.webp';
let W,H,isSmall,selected=null,followPoint=null,curious=null,lastWave=0,prev=0,lastAmbient=0,t=0;
$('fishTip').textContent=matchMedia('(hover:none)').matches?'Tap a fish to guide it':'Click a fish to guide it';
const fishList=[],cursor={x:0,y:0,inside:false},lure={x:0,y:0,until:0};
const layout=[[.30,.27,.083,.05],[.71,.40,.096,1.6],[.61,.79,.074,3.5],[.89,.61,.06,4.3],[.10,.48,.057,2.9]];
for(const [index,[x,y,width,phase]] of layout.entries()){
 const el=document.createElement('button');el.className='fish';el.setAttribute('aria-pressed','false');
 el.setAttribute('aria-label','Guide fish '+(index+1));
 const fin=document.createElement('canvas');el.append(fin);sea.append(el);
 const f={el,fin,ctx:fin.getContext('2d'),x:0,y:0,ox:x,oy:y,width,phase,dir:index%2?-1:1,turn:index%2?-1:1,vx:0,vy:0,lastTail:0,held:false,angle:0,index,rest:0};
 fishList.push(f);
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);f.held=true};
 el.onlostpointercapture=()=>{f.held=false};
 el.onpointercancel=()=>{f.held=false};
 el.onclick=e=>{
  f.held=false;
  if(selected===f){freeFish();return}
  freeFish();selected=f;followPoint={x:f.x,y:f.y};curious=null;
  el.setAttribute('aria-pressed','true');el.setAttribute('aria-label','Release fish '+(index+1));
  hearts(f.x+f.dir*f.w*.34,f.y);ripple(f.x,f.y,false)
 };
}
function freeFish(){
 if(!selected)return;
 const f=selected;selected=null;followPoint=null;
 f.el.setAttribute('aria-pressed','false');f.el.setAttribute('aria-label','Guide fish '+(f.index+1));
 f.rest=performance.now()+2000;f.vx=-f.dir*50;f.vy=-23;curious=null;lure.until=0
}
root.addEventListener('keydown',e=>{

 if(!selected||!e.key.startsWith('Arrow'))return;
 e.preventDefault();const d=30;
 followPoint.x=clamp(followPoint.x+(e.key==='ArrowLeft'?-d:e.key==='ArrowRight'?d:0),0,W);
 followPoint.y=clamp(followPoint.y+(e.key==='ArrowUp'?-d:e.key==='ArrowDown'?d:0),0,H);
});
function layoutSea(){
 if(!dialog.open||!sea.clientWidth)return;
 const oldW=W,oldH=H;W=sea.clientWidth;H=sea.clientHeight;isSmall=mobile.matches;
 const small=[[.48,.37],[.77,.58],[.52,.83],[.88,.35],[.1,.53]];
 for(const f of fishList){
  const [u,v]=isSmall?small[f.index]:[f.ox,f.oy];f.cx=u;f.cy=v;
  f.el.hidden=isSmall&&f.index===4;f.el.style.display=f.el.hidden?'none':'grid';
  if(f.el.hidden&&selected===f)freeFish();
  f.x=oldW?f.x*W/oldW:u*W;f.y=oldH?f.y*H/oldH:v*H;
  f.w=clamp((isSmall?W*1.72:Math.min(innerWidth,W*1.8))*f.width,52,isSmall?82:146);
  f.el.style.width=f.w+'px';f.fin.width=Math.ceil(f.w*2);f.fin.height=Math.ceil(f.w*1.38);
  f.lastTail=0;
 }
 if(followPoint){followPoint.x=selected.x;followPoint.y=selected.y}
 canvas.style.visibility=imgReady&&!isSmall&&!reduced.matches?'visible':'hidden'
}
new ResizeObserver(layoutSea).observe(sea);layoutSea();
reduced.addEventListener('change',layoutSea);
function pointer(e){
 const r=sea.getBoundingClientRect();cursor.x=e.clientX-r.left;cursor.y=e.clientY-r.top;cursor.inside=true;
 if(selected&&!selected.held)followPoint={x:cursor.x,y:cursor.y};
}
sea.onpointermove=e=>{
 if(note.contains(e.target)){cursor.inside=false;curious=null;return}
 pointer(e);const n=performance.now();
 if(!e.target.closest('button')&&n-lastWave>310){lastWave=n;ripple(cursor.x,cursor.y,false)}
};
sea.onpointerleave=()=>{cursor.inside=false;curious=null};
sea.onclick=e=>{
 if(note.contains(e.target))return;
 if(e.target.closest('button'))return;
 pointer(e);lure.x=cursor.x;lure.y=cursor.y;lure.until=performance.now()+2650;
 ripple(lure.x,lure.y,true);curious=null;
 if(e.pointerType==='touch')cursor.inside=false;
};
function drawTail(f,now){
 if(!sprite.complete||!sprite.naturalWidth||now-f.lastTail<42||reduced.matches&&f.lastTail)return;
 f.lastTail=now;
 const {ctx,fin}=f,w=fin.width,h=fin.height;
 ctx.clearRect(0,0,w,h);
 const beat=t*(5.3+Math.min(6,Math.abs(f.vx)/25))+f.phase,step=4;
 for(let i=0;i<w;i+=step){
  const u=i/w, bend=Math.pow(1-u,3),wave=Math.sin(beat+u*5.7);
  const d=h*(1-bend*(.13+.115*wave)),dy=(h-d)*.5+bend*Math.cos(beat+u*5)*h*.041;
  ctx.drawImage(sprite,u*500,0,step*500/w,333,i,dy,step,d);
 }
}
function tick(now){
 if(!dialog.open)return;
 const dt=prev?Math.min(.045,(now-prev)/1000):.016;prev=now;
 if(!reduced.matches)t+=dt;
 if(now-lastAmbient>680&&!reduced.matches){
  lastAmbient=now;const f=fishList[Math.floor(random(0,isSmall?4:5))];
  bubble(f.x+f.dir*f.w*.37,f.y,random(32,115));
  bubble(random(.04,.94)*W,H*random(.4,1),random(70,220));
  if(Math.random()<.32)sparkle(random(.03,.92)*W,H*random(.3,.95));
 }
 if(!selected&&cursor.inside){
  const dist=f=>Math.hypot(f.x-cursor.x,f.y-cursor.y);
  const within=isSmall?85:Math.min(211,W*.28);
  if(!curious||dist(curious)>within*1.3){
   curious=null;let min=within;
   for(const f of fishList)if(!f.el.hidden&&now>f.rest&&dist(f)<min){curious=f;min=dist(f)}
  }
 }
 for(const f of fishList){
  if(f.el.hidden)continue;
  const q=f.phase+t*(.36+f.index*.04),chase=selected===f,interested=!selected&&curious===f&&cursor.inside&&now>f.rest;
  const drawn=now<lure.until&&now>f.rest&&!chase;
  let x=W*(f.cx+Math.sin(q)*(isSmall?.083:.115)),y=H*(f.cy+Math.cos(q*.95+f.phase)*.069);
  if(world.classList.contains('opened')&&!drawn&&!chase&&!interested){
   if(isSmall) {x=W*(.5+f.index*.128+Math.sin(q)*.06);y=H*(.685+.16*(f.index%2)+Math.cos(q)*.036)}
   else if(f.index===0||f.index===1){x=W*(.83+f.index*.045+Math.sin(q)*.05);y=H*(.61-f.index*.24+Math.cos(q)*.06)}
  }
  if(drawn){
   const angle=f.index*1.257+t*.34;
   x=lure.x+Math.cos(angle)*f.w*.84;y=lure.y+Math.sin(angle)*f.w*.63;
  }else if(chase||interested){
   const p=chase?followPoint:cursor;x=p.x;y=p.y;
   const d=Math.hypot(x-f.x,y-f.y),gap=chase?5:f.w*.24;
   if(d<gap){x=f.x;y=f.y}else if(d>0){x-=(x-f.x)*gap/d;y-=(y-f.y)*gap/d}
  }
  const gapX=f.w*.53,gapY=Math.max(f.w*.35,24);
  x=clamp(x,gapX,W-gapX);y=clamp(y,(isSmall?59:72)+gapY,H-gapY-2);
  let dx=x-f.x,dy=y-f.y;
  if(!chase&&!interested){
   // Keep freely swimming fish clear of the bottle and its hint.
   const bx=W*(isSmall?.29:.39),by=H*(isSmall?.79:.64);
   const rw=clamp(W*(isSmall?.15:.14),58,143),rh=H*(isSmall?.27:.23);
   if(Math.abs(f.x-bx)<rw&&Math.abs(f.y-by)<rh)dx+=(f.x>bx?1:-1)*(rw-Math.abs(f.x-bx))*2.3;
   for(const other of fishList){
    if(other===f||other.el.hidden)continue;
    const sx=f.x-other.x,sy=f.y-other.y,d=Math.hypot(sx,sy),min=(f.w+other.w)*.46;
    if(d<min&&d>.01){dx+=sx*(min-d)/d;dy+=sy*(min-d)/d*1.4}
   }
  }
  const speed=chase?6.5:interested?4.2:drawn?2.15:1.12,limit=(isSmall?.75:1)*(chase?420:interested?215:drawn?212:73);
  const factor=Math.min(speed,limit/(Math.hypot(dx,dy)||1)),k=1-Math.exp(-dt*(chase||interested?12:5.9));
  f.vx+=(dx*factor-f.vx)*k;f.vy+=(dy*factor-f.vy)*k;
  if(!f.held&&(chase||!f.el.matches(':focus-visible'))){
   if(!reduced.matches){f.x+=f.vx*dt;f.y+=f.vy*dt}
   else if(chase||drawn){f.x=x;f.y=y}
   f.x=clamp(f.x,gapX,W-gapX);f.y=clamp(f.y,(isSmall?59:72)+gapY,H-gapY-2);
  }
  if(Math.abs(f.vx)>9)f.dir=Math.sign(f.vx);
  f.turn+=(f.dir-f.turn)*(1-Math.exp(-dt*9));
  f.angle+=(clamp(f.vy*.0025,-.31,.31)*f.dir-f.angle)*(1-Math.exp(-dt*5));
  f.el.style.transform='translate3d('+f.x.toFixed(2)+'px,'+f.y.toFixed(2)+'px,0) translate(-50%,-50%)';
  const flip=Math.sign(f.turn)*(.24+.76*Math.abs(f.turn));
  f.fin.style.transform='rotate('+f.angle.toFixed(3)+'rad) scaleX('+flip.toFixed(3)+')';
  drawTail(f,now)
 }
 surface(now);raf=requestAnimationFrame(tick)
}

function resetVisit(){
 cancelFlight();freeFish();setNote(false);
 world.classList.remove('opened','present');
 effects.replaceChildren();pulseList.length=0;cursor.inside=false;curious=null;lure.until=0;
 for(const f of fishList)f.held=false;
}
function requestBack(){
 if(!dialog.classList.contains('moving')&&backHandler)backHandler();
}
$('home').onclick=requestBack;
dialog.addEventListener('cancel',e=>{
 e.preventDefault();
 if(selected)freeFish();
 else if(world.classList.contains('opened'))hideNote();
 else requestBack();
});
sea.addEventListener('pointerdown',()=>window.studioAudio?.effect('underwaterTap'));
function progress(p){
 const a=clamp((p-.60)/.38,0,1);
 dialog.style.setProperty('--arrival',a*a*(3-2*a));
 dialog.style.setProperty('--scene-alpha',clamp((p-.72)/.28,0,1));
}
window.underwaterContact={
 background,progress,
 begin(back){
  resetVisit();backHandler=back;progress(0);
  dialog.classList.add('moving');dialog.showModal();dialog.scrollTop=0;
  worldWidth=world.clientWidth;worldHeight=world.clientHeight;
  layoutSea();prev=0;raf=requestAnimationFrame(tick);
 },
 settle(){
  progress(1);dialog.classList.remove('moving');
  $('home').focus({preventScroll:true});
 },
 retreat(){dialog.classList.add('moving');resetVisit();dialog.scrollTop=0},
 end(){
  cancelAnimationFrame(raf);raf=0;backHandler=null;
  progress(0);dialog.close();dialog.classList.remove('moving');
 }
};
})();
