(()=>{
  'use strict';
  const bg=new Audio(new URL('moonlit-waltz.mp3',document.currentScript.src).href);
  bg.id='studioBackgroundMusic';bg.loop=true;bg.preload='auto';bg.volume=0;bg.setAttribute('aria-hidden','true');
  document.body.append(bg);
  const sound=document.createElement('button');sound.type='button';sound.className='studio-audio';sound.id='studioAudio';
  const home=document.createElement('button');home.type='button';home.className='studio-home';home.id='studioHome';home.title='Back to Studio';home.setAttribute('aria-label','Back to Studio');
  home.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"/></svg>';
  const glyph='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9v6h4l5 4V5L7 9Z"/>';
  let muted=false, effectsOn=true;
  const fx=document.createElement('button');
  fx.type='button';fx.className='studio-audio';fx.id='studioEffects';
  fx.style.setProperty('translate','calc(-100% - 10px) 0','important');
  const hint=document.createElement('span');
  hint.textContent='Tap anywhere for sound';
  hint.style.cssText='position:fixed;top:72px;right:16px;pointer-events:none;z-index:2147482999;background:#fff3f9eb;color:#714765;border-radius:24px;padding:7px 13px;font:italic 14px Georgia';
  const style=document.createElement('style');
  style.textContent='html body:has(#studio-entrance) #studioEffects{opacity:0!important;pointer-events:none!important}';
  document.head.append(style);
  function updateFX(){
    fx.title=effectsOn?'Mute sound effects':'Enable sound effects';
    fx.setAttribute('aria-label',fx.title);fx.setAttribute('aria-pressed',String(effectsOn));
    fx.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>'+(effectsOn?'':'<path d="M3 3l18 18"/>')+'</svg>';
    if(output)output.gain.value=effectsOn ? .46 : 0;
  }
  fx.onclick=e=>{e.stopPropagation();effectsOn=!effectsOn;unlock();updateFX();if(effectsOn)effect('tap')};
  let activated=false,ctx,output,noise,playing=false;
  let film=null, resumeTimer=0, held=false, filmQuiet=false;
  function takeFilm(video){
    clearTimeout(resumeTimer);
    if(film!==video){
      if(film){film.removeEventListener('volumechange',refresh);film.pause()}
      film=video;
      film.addEventListener('volumechange',refresh);
    }
    held=true;bg.pause();refresh();
  }
  function releaseFilm(video){
    if(!film||video!==film)return;
    film.removeEventListener('volumechange',refresh);
    film=null;refresh();
    resumeTimer=setTimeout(()=>{held=false;sync()},240);
  }
  document.getElementById('films')?.addEventListener('close',()=>releaseFilm(film));
  const musicOn=()=>!muted&&playing&&!bg.paused;
  function refresh(){
    if(playing||held||muted||activated)hint.remove();
    const quiet=film?(film.muted||film.volume===0):!musicOn();
    sound.innerHTML=glyph+(quiet?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M16 9a4.4 4.4 0 0 1 0 6m2.8-8.5a8.1 8.1 0 0 1 0 11"/>')+'</svg>';
    const label=film?(quiet?'Unmute teaser':'Mute teaser'):(quiet?'Play background music':'Mute background music');
    sound.setAttribute('aria-label',label);sound.setAttribute('aria-pressed',String(quiet));sound.title=label;
  }
  const entering=()=>!!document.getElementById('studio-entrance');
  let fade=0;
  function fadeIn(){
    cancelAnimationFrame(fade);
    const start=performance.now();
    function step(now){
      const t=Math.min(1,Math.max(0,(now-start)/1700));
      bg.volume=.07*t*t*(3-2*t);
      if(t<1&&!bg.paused)fade=requestAnimationFrame(step);
    }
    fade=requestAnimationFrame(step);
  }
  window.addEventListener('studio-entered',sync,{once:true});
  function sync(){
    if(entering())return;
    if(held||muted||document.hidden){bg.pause();playing=false;refresh();return}
    if(bg.paused){
      // Try autoplay when permitted; retry on the next genuine gesture if the browser blocks it.
      try{const pending=bg.play();pending?.then(()=>{if(!bg.paused&&!muted){playing=true;refresh()}}).catch(err=>{if(err.name==='NotAllowedError'&&!activated&&!muted&&!held&&!document.hidden)document.body.append(hint);if(bg.paused){playing=false;refresh()}})}catch{playing=false;refresh()}
    }
  }
  function unlock(){
    activated=true;hint.remove();
    if(!ctx){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(Context){try{ctx=window.studioEntrance?.audio||new Context();output=ctx.createGain();output.gain.value=effectsOn ? .46 : 0;output.connect(ctx.destination);
        noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*2.4),ctx.sampleRate);let data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }catch{}}
    }
    if(ctx && ['suspended','interrupted'].includes(ctx.state))ctx.resume().catch(()=>{});
    sync();
  }
  sound.addEventListener('click',e=>{
    e.stopPropagation();
    if(film){
      film.muted=filmQuiet=!(film.muted||film.volume===0);
      if(!filmQuiet){if(!film.volume)film.volume=1;film.play().catch(()=>{})}
      refresh();return;
    }
    // When autoplay was blocked, the first speaker click STARTS music, not an unnecessary mute.
    muted=musicOn();
    unlock();refresh();
  });
  home.addEventListener('click',e=>{
    e.stopPropagation();unlock();
    const d=home.parentElement;
    if(d.id==='pathTV'){d.querySelector('header button:last-child').click();return}
    if(d.id==='journal'){if(!d.querySelector('.spread').inert)d.close();return}
    if(d.id==='viewer'){d.close();document.querySelector('#journal[open]')?.close();return}
    if(d.id==='films'||d.id==='broadcast'){d.close();return}
    if(d.id==='underwaterContact')d.querySelector('.contact-home').click();
  });
  function mount(){
    const dialogs=[...document.querySelectorAll('dialog[open]')];
    const dest=dialogs.find(d=>d.id==='viewer')||dialogs.at(-1)||document.body;
    const water=dest.id==='underwaterContact';
    const tools=water&&document.getElementById('contactViewport')?.shadowRoot?.querySelector('.tools');
    if(tools){
      fx.className='';fx.style.removeProperty('translate');
      if(fx.parentNode!==tools)tools.prepend(fx);
    }else{
      fx.className='studio-audio';fx.style.setProperty('translate','calc(-100% - 10px) 0','important');
      if(fx.parentNode!==dest)dest.append(fx);
    }
    if(sound.parentNode!==dest)dest.append(sound);
    if(dest===document.body||dest.id==='underwaterContact'){home.remove();}else if(home.parentNode!==dest)dest.append(home);
  }
  new MutationObserver(mount).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  updateFX();refresh();mount();
  bg.addEventListener('playing',()=>{fadeIn();playing=true;refresh()});
  bg.addEventListener('pause',()=>{cancelAnimationFrame(fade);bg.volume=0;playing=false;refresh()});
  bg.addEventListener('ended',()=>{playing=false;refresh()});
  bg.addEventListener('error',()=>{playing=false;refresh()});
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
  function tone(f,start,duration,amp=.08,end=f,type='sine'){
    if(!ctx||!output)return;const t=ctx.currentTime+start,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(25,end),t+duration);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+Math.min(.021,duration*.2));g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g).connect(output);o.start(t);o.stop(t+duration+.02);
  }
  function wash(start,duration,amp,freq,end=freq,q=.9){
    if(!ctx||!noise)return;const t=ctx.currentTime+start,s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();
    s.buffer=noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(freq,t);b.frequency.exponentialRampToValueAtTime(Math.max(30,end),t+duration);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+Math.min(.08,duration*.26));g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(b).connect(g).connect(output);s.start(t,0,duration);
  }
  const lastEffect=new Map(),cooldown={bookSlide:470,reelSpin:650,cat:4100,waterRipple:460,underwaterRipple:560,waterTap:210,underwaterTap:220,reelTick:95,tvHover:105,folderHover:180,bookHover:220,pageEdge:400,stickerLift:120,stickerDrop:120};
  // A short formant glide gives the kitten a soft, recognisable mew rather than a UI beep.
  function mew(){
    const t=ctx.currentTime,o=ctx.createOscillator(),amp=ctx.createGain(),dry=ctx.createGain();
    o.type='sawtooth';o.frequency.setValueAtTime(330,t);o.frequency.exponentialRampToValueAtTime(560,t+.11);o.frequency.exponentialRampToValueAtTime(465,t+.28);o.frequency.exponentialRampToValueAtTime(295,t+.49);
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.062,t+.08);amp.gain.exponentialRampToValueAtTime(.036,t+.31);amp.gain.exponentialRampToValueAtTime(.0001,t+.56);
    o.connect(amp);dry.gain.value=.19;amp.connect(dry).connect(output);
    for(const [f,q,v] of [[740,3.1,.78],[1250,4,.6],[2450,5,.17]]){const b=ctx.createBiquadFilter(),g=ctx.createGain();b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(f*.67,t+.55);g.gain.value=v;amp.connect(b).connect(g).connect(output)}
    o.start(t);o.stop(t+.58);
  }
  function effect(name){
    if(entering()||!effectsOn||held||!activated||!ctx||document.hidden)return;
    const now=performance.now();if(now-(lastEffect.get(name)??-Infinity)<(cooldown[name]??120))return;lastEffect.set(name,now);
    switch(name){
      case 'night':tone(660,0,.35,.10);tone(440,.13,.48,.075);break;
      case 'day':tone(440,0,.30,.09);tone(660,.12,.42,.085);tone(880,.26,.37,.042);break;
      case 'lampOff':case 'lampOn':wash(0,.066,.20,2300,750,1.6);tone(name==='lampOn'?700:420,.025,.21,.075);break;
      case 'camera':wash(0,.07,.21,2150,900);wash(.11,.09,.17,1400,450);tone(523,.24,.4,.036);break;
      case 'paper':case 'pageTurn':wash(0,.22,.10,3200,1700,.65);wash(.13,.46,.13,1450,390,.8);wash(.48,.17,.09,2600,800,.8);break;
      case 'pageEdge':wash(0,.15,.035,2500,1400,.7);break;
      case 'bookSlide':
        wash(0,.23,.065,2450,1050,.68);
        wash(.066,.24,.044,920,510,.94);
        tone(205,.215,.07,.018,135,'triangle');break;
      case 'reelSpin':
        wash(0,.39,.037,320,920,1.9);
        [0,.093,.164,.22,.267,.309].forEach((t,i)=>{
          wash(t,.033,.065-i*.008,1700+i*105,840,1.4);
          tone(260+14*i,t,.03,.024-i*.003,150,'triangle');
        });break;
      case 'bookHover':wash(0,.12,.035,2300,1350,.9);tone(810,.025,.12,.023,650);break;
      case 'bookOpen':wash(0,.64,.12,1100,370,.8);tone(440,.19,.37,.050,640);break;
      case 'bookClose':wash(0,.33,.09,1300,680,.8);tone(125,.29,.20,.08,85);wash(.27,.08,.12,930,350);break;
      case 'stickerLift':wash(0,.12,.11,4300,1800,1.6);tone(880,.03,.19,.056,1080);break;
      case 'stickerDrop':wash(0,.055,.10,900,280);tone(430,0,.12,.029,300);break;
      case 'tvHover':tone(1060+Math.random()*90,0,.058,.049,840,'square');break;
      case 'tvEnter':wash(0,.30,.085,2500,650,1.4);tone(196,.045,.14,.045,260,'square');tone(523,.18,.13,.04,784,'triangle');tone(880,.31,.20,.043,880);break;
      case 'tvClose':tone(830,0,.17,.055,110,'square');wash(.025,.19,.12,2400,270,1.3);tone(78,.15,.25,.05,49);break;
      case 'tvClick':tone(720,0,.06,.062,540,'square');tone(980,.044,.09,.023,930);break;
      case 'folderHover':wash(0,.11,.055,3000,1450,.7);tone(670,.022,.16,.027,900);break;
      case 'folderOpen':wash(0,.38,.10,1900,430,.8);tone(330,.03,.26,.045,510);tone(760,.24,.20,.05,900);break;
      case 'reelStart':wash(0,.7,.11,680,1700,1.5);tone(155,0,.55,.045,230,'triangle');break;
      case 'reelTick':wash(0,.038,.105,1900+Math.random()*500,850,1.6);tone(230,0,.035,.040,130,'triangle');break;
      case 'reelSelect':wash(0,.085,.07,1900,700);tone(587,.07,.25,.05,784);break;
      case 'waterRipple':tone(440+Math.random()*165,0,.22,.035,800+Math.random()*270);wash(.02,.16,.042,1250,480,.7);break;
      case 'waterTap':tone(225,0,.23,.1,785);wash(0,.28,.14,1800,450,.65);break;
      case 'underwaterRipple':tone(210+Math.random()*85,0,.28,.039,430);wash(.02,.24,.035,420,240,.65);break;
      case 'underwaterTap':tone(165,0,.24,.075,310);tone(280,.12,.22,.052,560);wash(0,.22,.065,650,220,.6);break;
      case 'dive':wash(0,.40,.22,2700,900,.62);wash(.17,1.65,.25,1050,118,.65);tone(125,.11,1.35,.11,55);[0,.10,.24,.43,.61,.85,1.04].forEach((n,i)=>tone(290+i*65,.38+n,.23,.068,590+i*92));break;
      case 'surface':wash(0,1.02,.14,240,1700);tone(252,.19,.64,.072,430);break;
      case 'cork':tone(152,.23,.12,.22,73);wash(.23,.13,.26,1450,340);[0,.10,.19,.35].forEach((n,i)=>tone(500+i*160,.34+n,.16,.085,850+i*100));wash(1.16,.45,.11,2100,820);break;
      case 'fish':tone(690,0,.15,.09,1180);tone(860,.12,.19,.05,620);break;
      case 'paw':tone(215+Math.random()*45,0,.074,.034,115,'triangle');wash(0,.055,.045,1050,480);break;
      case 'cat':mew();break;
      case 'return':tone(420,0,.20,.063);tone(330,.11,.30,.055);break;
      case 'link':tone(740,0,.23,.08);tone(988,.065,.27,.045);break;
      default:tone(710,0,.13,.057,590);break;
    }
  }
  window.studioAudio={effect,attach:bind,takeFilm,releaseFilm,filmMuted:()=>filmQuiet,hasFilm:()=>film};
  const bound=new WeakSet();
  function bind(doc){
    if(bound.has(doc))return;bound.add(doc);
    // Touch browsers grant activation on pointerup/touchend, desktop normally on pointerdown.
    const gesture=e=>{if(e.isTrusted&&!e.composedPath().some(n=>n===fx||n===sound||n.id==='sound'))unlock()};
    for(const type of ['pointerdown','pointerup','touchend','click'])doc.addEventListener(type,gesture,{capture:true,passive:true});
    doc.addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.altKey)gesture(e)},{capture:true,passive:true});
    doc.addEventListener('click',e=>{
      if(!e.isTrusted||e.composedPath().includes(fx))return;const el=e.target.closest?.('button,a,summary,[role="button"]');
      if(!el||el.closest('[data-silent]')||el.matches('.studio-audio,.studio-home,[disabled]'))return;unlock();
      if(doc!==document){
        const title=doc.title;
        if(el.matches('nav button')&&title.includes('My Projects'))effect('folderOpen');
        else if(title.includes('Film & Editing')){if(el.matches('#back,#studio'))effect('return');else if(!el.matches('#prev,#next,.cell'))effect('reelSelect')}
        else if(el.matches('a'))effect('link');else effect('tap');return;
      }
      if(el.matches('#cycle'))effect(el.getAttribute('aria-pressed')==='true'?'day':'night');
      else if(el.matches('.bottle-control'))effect('cork');
      else if(el.matches('.swim-fish'))effect('fish');
      else if(el.matches('.message-close'))effect('paper');
      else if(el.matches('#pet'))return;
      else if(el.matches('#cine,#shelf,#channels button,#waterConnect,#deskLight,#shelfLight,#viewCV,#jbBack,.contact-home,#pathTV header button:last-child'))return;
      else if(el.closest('#pathTV'))effect('tvClick');
      else if(el.matches('a'))effect('link');
      else effect('tap');
    },true);
    // Hover feedback on semantic hotspots. The browser requires a first gesture before sounds are permitted.
    function hover(e){
      if(e.pointerType==='touch')return;
      const el=e.target.closest?.('button,a,summary');if(!el||el.contains(e.relatedTarget))return;
      if(doc===document){
        if(el.matches('#shelf'))effect('bookSlide');
        else if(el.matches('#cine'))effect('reelSpin');
        else if(el.matches('#channels button'))effect('tvHover');
        else if(el.matches('#jbBack,#viewCV,#download,#journal .zoom'))effect('bookHover');
        else if(el.closest('#pathTV')&&el.matches('button,summary'))effect('tvHover');
      }else if(doc.title.includes('My Projects')){
        if(el.matches('nav button'))effect('folderHover');
      }
    }
    doc.addEventListener('pointerover',hover,{capture:true,passive:true});
    doc.addEventListener('focusin',e=>{if(e.target.matches?.(':focus-visible'))hover(e)},true);
    // Attach navigation feedback to local project frames.
    function frameLoad(frame){try{if(frame.contentDocument)bind(frame.contentDocument)}catch{}}
    doc.addEventListener('load',e=>{if(e.target.tagName==='IFRAME')frameLoad(e.target)},true);
    doc.querySelectorAll('iframe').forEach(frameLoad);
  }
  bg.addEventListener("playing",()=>{if(!ctx)unlock()});
  bind(document);
  if(window.studioEntrance?.unlocked)unlock();
  sync();
})();
