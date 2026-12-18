'use strict';
const root=document.documentElement;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const nav=[...document.querySelectorAll('.story-nav a')];
const sections=nav.map(a=>document.querySelector(a.hash));
let frame=0;
function paint(){frame=0;let active=-1;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.3)active=i});nav.forEach((a,i)=>{if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});paint();
if(!reduced.matches){
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('shown');observer.unobserve(e.target)}})},{threshold:.08});
    root.classList.add('js-motion');document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  }
  if(matchMedia('(pointer:fine)').matches){
    let par=0;addEventListener('pointermove',e=>{if(par)cancelAnimationFrame(par);par=requestAnimationFrame(()=>{root.style.setProperty('--mx',((e.clientX/innerWidth-.5)*-10)+'px');root.style.setProperty('--my',((e.clientY/innerHeight-.5)*-7)+'px')})},{passive:true});
  }
}
const video=document.querySelector('#film-video');
if(video && 'IntersectionObserver' in window){
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&!video.paused)video.pause()},{threshold:0}).observe(video);
}

if (window.name === 'thalia-where-i-can-be' && parent !== window) {
 document.documentElement.classList.add('studio-integrated');
 const send = action => parent.postMessage('where-i-can-be:' + action, location.origin);
 document.querySelector('.back').addEventListener('click', e => {e.preventDefault(); send('back');});
 document.querySelectorAll('.brand,.home-icon').forEach(link => link.addEventListener('click', e => {e.preventDefault(); send('home');}));
 document.addEventListener('keydown', e => {if(e.key==='Escape'){e.preventDefault();send('back');}});
}
