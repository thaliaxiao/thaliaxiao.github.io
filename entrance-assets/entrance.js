(() => {
  "use strict";
  const root = document.getElementById("studio-entrance");
  if (!root) return;
  const title = root.querySelector(".entrance-title");
  const orb = root.querySelector(".entrance-star");
  const pointerGlow = root.querySelector(".entrance-pointer");
  const stageFx = root.querySelector(".entrance-particles");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Actual milestones from the opening studio, not an estimated elapsed-time counter.
  const weights = { shell:1, background:1, cover:2, day:2, sky:2, phones:1, decor:2, bed:1, document:2, studio:2 };
  const marks = new Set(), observed = new Set(), critical = ["day","sky","phones","decor","bed"];
  const letters = [];
  let displayed = 0, lastStep = 0, renderStudio = null, scenePreparing = false, finished = false, leaving = false;
  let raf = 0, endTimer = 0, revealTimer = 0, watchdog = 0, lastPointerFx = 0, hover = null, pointer = null, starPosition = null;
  let completeAt = null;
  const timing = reduce
    ? { settle:0, hold:150, revealDelay:0, cleanup:170 }
    : { settle:370, hold:1000, revealDelay:420, cleanup:2090 };
  const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
  // Keep line breaks intentional on every screen; letter order still drives loading.
  for (const words of [["Welcome","to"],["my","space"]]) {
    const line = document.createElement("div");
    line.className = "entrance-line";
    line.setAttribute("aria-hidden","true");
    for (const word of words) {
      const w = document.createElement("div");
      w.className = "entrance-word";
      for (const char of word) {
        const l = document.createElement("i");
        l.className = "entrance-letter";
        l.textContent = char;
        l.dataset.char = char;
        w.append(l);
        letters.push(l);
      }
      line.append(w);
    }
    title.append(line);
  }
  function target() {
    return Math.min(letters.length, Array.from(marks).reduce((n,k)=>n+(weights[k]||0),0));
  }
  function mark(key) {
    if (!Object.hasOwn(weights,key) || marks.has(key) || finished) return;
    marks.add(key);
    maybeReady();
  }
  function watch(key,img) {
    if (observed.has(key) || finished) return;
    observed.add(key);
    if (!img) { mark(key); return; }
    // decode() is tied to the real image resource. Errors settle instead of trapping visitors.
    let settled=false;
    const done=()=>{if(settled)return;settled=true;mark(key)};
    img.addEventListener("error",done,{once:true});
    if (typeof img.decode==="function") img.decode().then(done,()=>{
      if (img.complete) done();
      else img.addEventListener("load",done,{once:true});
    });
    else if(img.complete)done();
    else img.addEventListener("load",done,{once:true});
  }
  function maybeReady() {
    if (finished || scenePreparing || !renderStudio || !marks.has("document") || !critical.every(k=>marks.has(k))) return;
    scenePreparing = true;
    // Paint one final fully decoded studio frame, then allow the overlay to depart.
    requestAnimationFrame(()=>{
      try { renderStudio(); } catch (error) { console.warn("Studio entrance: initial render will recover in the scene.",error); }
      requestAnimationFrame(()=>mark("studio"));
    });
  }
  function sceneReady(fn) { renderStudio = fn; maybeReady(); }
  function center(l) {
    const b=l.getBoundingClientRect();
    return { x:(b.left+b.right)/2, y:(b.top+b.bottom)/2 };
  }
  function position(el,p) { el.style.left=p.x+"px";el.style.top=p.y+"px"; }
  const rand=(a,b)=>a+Math.random()*(b-a);
  function spark(x,y,amount,travel=false) {
    if(reduce||finished)return;
    for(let i=0;i<amount;i++){
      const d=document.createElement("b");
      d.className="entrance-spark"+(travel?" to-studio":"");
      d.style.left=x+"px";d.style.top=y+"px";
      d.style.setProperty("--dx",travel?(innerWidth*.5-x+rand(-32,32))+"px":rand(-36,36)+"px");
      d.style.setProperty("--dy",travel?(innerHeight*.69-y+rand(-31,31))+"px":rand(-36,22)+"px");
      d.style.setProperty("--delay",rand(0,180)+"ms");d.style.setProperty("--duration",travel?rand(920,1460)+"ms":rand(460,950)+"ms");
      d.style.setProperty("--size",rand(1,3.3)+"px");
      stageFx.append(d);
      d.addEventListener("animationend",()=>d.remove(),{once:true});
      setTimeout(()=>d.remove(),1800);
    }
    while(stageFx.children.length>160)stageFx.firstElementChild.remove();
  }
  function clearHover() { if(hover)hover.classList.remove("near"); hover=null;pointer=null;pointerGlow.classList.remove("shown"); }
  function onPointer(e){
    if(leaving||finished)return;
    const p={x:e.clientX,y:e.clientY}, r=title.getBoundingClientRect();
    const near=p.x>=r.left-26&&p.x<=r.right+26&&p.y>=r.top-42&&p.y<=r.bottom+42;
    if(!near){clearHover();return}
    position(pointerGlow,p);pointerGlow.classList.add("shown");pointer=p;
    let best=null,distance=Infinity;
    for(const l of letters){let c=center(l),b=l.getBoundingClientRect();if(p.x>=b.left-12&&p.x<=b.right+12&&p.y>=b.top-14&&p.y<=b.bottom+14){let d=Math.hypot(c.x-p.x,c.y-p.y);if(d<distance){best=l;distance=d}}}
    if(best!==hover){if(hover)hover.classList.remove("near");hover=best;if(best){best.classList.add("near");let c=center(best);spark(c.x,c.y,7)}}
    if(best&&performance.now()-lastPointerFx>80){spark(p.x,p.y,1);lastPointerFx=performance.now()}
  }
  root.addEventListener("pointermove",onPointer);
  root.addEventListener("pointerdown",onPointer);
  root.addEventListener("pointerleave",clearHover);
  function depart(){
    if(leaving||finished)return;
    leaving=true;clearHover();
    // First let the complete sentence dissolve into starlight while the sky stays visible.
    letters.forEach(l=>{const c=center(l);spark(c.x,c.y,5,true)});
    root.classList.add("departing");
    position(orb,{x:innerWidth*.5,y:innerHeight*.69});
    // Then gently clear the clouds from the centre outwards, revealing the unchanged studio.
    revealTimer=setTimeout(()=>root.classList.add("revealing"),timing.revealDelay);
    endTimer=setTimeout(cleanup,timing.cleanup);
  }
  function cleanup(){
    if(finished)return;
    finished=true;
    clearTimeout(endTimer);clearTimeout(revealTimer);clearTimeout(watchdog);cancelAnimationFrame(raf);
    root.remove();
  }
  function tick(now){
    if(finished)return;
    const next=target();
    const ready=marks.has("studio");
    // Gradual letter reveal only as real milestones arrive. Fast loads never wait long.
    const interval=ready?38:100;
    if(displayed<next && now-lastStep>=interval){
      const l=letters[displayed++],p=center(l);
      position(orb,p);starPosition=p;orb.classList.add("shown");
      l.classList.add("lit");spark(p.x,p.y,3);
      lastStep=now;
    }
    if(ready&&displayed===letters.length){
      if(completeAt===null){
        completeAt=now;
        root.classList.add("complete");
      }
      if(now-completeAt>=timing.settle+timing.hold)depart();
    }
    raf=requestAnimationFrame(tick);
  }
  window.studioEntrance={ mark, watch, sceneReady };
  const skyPreview=new Image();
  skyPreview.src="entrance-assets/studio-day-sky.webp";
  watch("background",skyPreview);
  mark("shell");
  // The shell is mounted before the large embedded portfolio content can be parsed.
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",onDocumentReady,{once:true});
  else onDocumentReady();
  function onDocumentReady(){
    mark("document");
    // Recover gracefully from an individual asset or earlier script failure; never trap the visitor.
    watchdog=setTimeout(()=>{
      if(finished||marks.has("studio"))return;
      for(const key of Object.keys(weights))mark(key);
    },12000);
  }
  window.addEventListener("pageshow",e=>{if(e.persisted)cleanup()},{once:true});
  requestAnimationFrame(()=>root.classList.add("mounted"));
  raf=requestAnimationFrame(tick);
})();
