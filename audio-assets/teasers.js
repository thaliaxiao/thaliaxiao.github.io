// One audio owner across the reel and its nested project pages.
(() => {
  let studio, reel;
  for(let w=window;;w=w.parent){
    try {
      if(w.studioAudio?.takeFilm)studio=w.studioAudio;
      if(w.document.getElementById('studio-bgm'))reel=w;
      if(studio||w.parent===w)break;
    } catch { break; }
  }
  const owner=studio||reel?.filmMix;
  let active, resume=false, timer;
  const music=()=>document.getElementById('studio-bgm');
  window.filmMix=owner||{
    takeFilm(v){
      clearTimeout(timer);
      if(active && active!==v)active.pause();
      active=v;
      const track=music();
      if(track&&!track.paused){resume=true;track.pause()}
    },
    releaseFilm(v){
      if(active!==v)return;
      active=null;
      timer=setTimeout(()=>{if(resume&&!active){resume=false;music()?.play().catch(()=>{})}},240);
    },
    filmMuted:()=>false,
    hasFilm:()=>active
  };
  const mix=window.filmMix;
  let current=null, ticket=0;
  function stop(v){
    if(!v)return;
    if(current===v){current=null;ticket++}
    v.pause();
    mix.releaseFilm(v);
    v.parentElement?.querySelector('.enable-teaser')?.remove();
  }
  function offerSound(v){
    if(!v.controls || !v.parentElement || v.parentElement.querySelector('.enable-teaser'))return;
    const btn=document.createElement('button');
    btn.type='button';btn.className='enable-teaser';btn.textContent='♪  Tap for sound';
    btn.onclick=()=>{
      v.muted=false;
      v.play().then(()=>btn.remove()).catch(()=>{btn.textContent='Play teaser'});
    };
    v.parentElement.append(btn);
    v.addEventListener('volumechange',function changed(){
      if(!v.muted){btn.remove();v.removeEventListener('volumechange',changed)}
    });
  }
  async function start(v){
    if(current&&current!==v)stop(current);
    const seq=++ticket;
    current=v;
    mix.takeFilm(v);
    v.muted=!!mix.filmMuted();
    v.currentTime=0;
    try{await v.play()}
    catch(error){
      if(seq!==ticket||error.name==='AbortError')return false;
      if(error.name!=='NotAllowedError'){stop(v);return false}
      v.muted=true;
      try{await v.play()}catch{if(seq!==ticket)return false}
      if(seq===ticket)offerSound(v);
    }
    return current===v&&!v.paused;
  }
  window.teaserPlayer={start,stop};
  window.addEventListener('pagehide',()=>stop(current));
  const v=document.querySelector('video[data-project-teaser]');
  if(!v)return;
  start(v);
  let suspended=false;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){suspended=!v.paused;v.pause()}
    else if(suspended&&current===v){suspended=false;v.play().catch(()=>offerSound(v))}
  });
  document.querySelectorAll('a[target="_blank"]').forEach(a=>a.addEventListener('click',()=>v.pause()));
  if('IntersectionObserver' in window){
    let seen=false;
    new IntersectionObserver(([e])=>{
      if(e.isIntersecting)seen=true;
      else if(seen&&!document.hidden)v.pause();
    }).observe(v);
  }
})();
