'use strict';
(() => {
 const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const narrow=matchMedia('(max-width:700px)').matches;
 // Navigation and subtle, continuous scroll depth on every content chapter.
 const sections=$$('#top,#projects,#skills,#about,#contact');
 const nav=$$('.header nav a');
 let scrollScheduled=false;
 function scrollEffects(){
  scrollScheduled=false;let active=sections[0];
  sections.forEach(sec=>{if(sec.getBoundingClientRect().top<innerHeight*.44)active=sec});
  nav.forEach(a=>{const on=a.hash==='#'+active.id;a.classList.toggle('current',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
  if(!reduced&&!narrow)$$('.manifesto,#projects,#skills,#about').forEach(el=>{
   const b=el.getBoundingClientRect();const depth=Math.max(-24,Math.min(24,(b.top+b.height*.5-innerHeight*.5)*.038));el.style.setProperty('--scene-y',depth+'px');
  });
 }
 function requestScrollEffect(){if(!scrollScheduled){scrollScheduled=true;requestAnimationFrame(scrollEffects)}}
 addEventListener('scroll',requestScrollEffect,{passive:true});addEventListener('resize',requestScrollEffect);scrollEffects();
 // Project 1: animated request path.
 const responses={GET:['200 OK','[{"id":1,"status":"Applied"}]'],POST:['201 Created','{"id":2,"status":"Applied"}'],PATCH:['200 OK','{"id":1,"status":"Interview"}'],DELETE:['200 OK','{"message":"Application deleted"}']};
 const apiResult=$('.api-result');
 $$('.api-row[data-operation]').forEach(b=>b.addEventListener('click',()=>{
  $$('.api-row[data-operation]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});
  const [status,body]=responses[b.dataset.operation];$('#api-demo-status').textContent=status;$('#api-demo-result').textContent=body;
  apiResult.classList.remove('burst');void apiResult.offsetHeight;apiResult.classList.add('burst');
 }));
 // Project 2: animated metrics, 3D chart reacts to the selected reporting lens.
 const dataLenses={
 fuel:{detail:'Monitor fuel sales and stock movements.',heights:[52,75,60,93,71,85]},
 profit:{detail:'Understand revenue and profitability through dashboard measures.',heights:[42,60,78,88,67,96]},
 shift:{detail:'Compare shift productivity and operational performance.',heights:[87,69,95,54,80,73]}
 };
 $$('.metric-tab[data-dashboard]').forEach(btn=>btn.addEventListener('click',()=>{
  const lens=dataLenses[btn.dataset.dashboard];
  $$('.metric-tab[data-dashboard]').forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn))});
  $('#dashboard-detail').textContent=lens.detail;$$('.data-bar').forEach((bar,i)=>bar.style.setProperty('--height',lens.heights[i]+'%'));
 }));
 if(!reduced&&'IntersectionObserver' in window){
  const metrics=$('.metrics');let counted=false;
  const observer=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting||counted)return;counted=true;observer.disconnect();
   const start=performance.now();const frame=now=>{
    const p=Math.min(1,(now-start)/1100),e=1-Math.pow(1-p,3);
    $('#sales-count').textContent=Math.round(11147*e).toLocaleString('en-IN')+(p===1?'+':'');
    $('#revenue-count').textContent='₹'+(1.99*e).toFixed(2)+' Cr';
    if(p<1)requestAnimationFrame(frame);
   };requestAnimationFrame(frame);
  },{threshold:.15});observer.observe(metrics);
 }
 // Project 3: illustrative document Q&A with source references.
 const aiAnswers={
  refund:['PAGE 2 · REFUND POLICY','Refunds are processed within 7 business days.'],
  dispatch:['PAGE 1 · SHIPPING POLICY','Orders are dispatched within two business days.'],
  unrelated:['NO MATCHING SOURCE','No relevant information found in the document.']
 };
 const aiResult=$('#ai-demo-result');
 $$('[data-ai-question]').forEach(btn=>btn.addEventListener('click',()=>{
  const answer=aiAnswers[btn.dataset.aiQuestion];
  $$('[data-ai-question]').forEach(x=>{x.classList.toggle('active',x===btn);x.setAttribute('aria-pressed',String(x===btn))});
  $('#ai-demo-source').textContent=answer[0];$('#ai-demo-answer').textContent=answer[1];
  aiResult.classList.remove('burst');void aiResult.offsetHeight;aiResult.classList.add('burst');
 }));
 // Skills: each accordion changes the 3D engine's focus and light.
 const skillNames={python:['PYTHON / BACKEND','#8ca5ff'],data:['SQL / ANALYTICS','#62ead4'],workflow:['GIT / DEVELOPMENT','#a8b9ff']};
 $$('.skill-detail[data-skill]').forEach(detail=>detail.addEventListener('toggle',()=>{
  if(!detail.open)return;
  const [label,color]=skillNames[detail.dataset.skill];
  $('#skill-orb-label').textContent=label;$('.skill-stage').style.setProperty('--skill-glow',color);
 }));
 // About: a timeline draws as it enters view, while cards retain responsive tilt.
 const timeline=$('.timeline-scene');if('IntersectionObserver' in window&&!reduced){
  const observer=new IntersectionObserver(entries=>{
   if(entries[0].isIntersecting){timeline.style.setProperty('--timeline','1');observer.disconnect()}
  },{threshold:.12});observer.observe(timeline);
 }else timeline.style.setProperty('--timeline','1');
 if(!reduced&&matchMedia('(pointer:fine)').matches)$$('.live-project').forEach(el=>{
  el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect();el.style.setProperty('--lx',(e.clientX-b.left)/b.width*100+'%');el.style.setProperty('--ly',(e.clientY-b.top)/b.height*100+'%')});
 });
 // Contact: a genuine 3D orbital field projected around a focal point; cursor shifts its camera.
 const canvas=$('#contact-orbit'),ctx=canvas.getContext('2d'),contact=$('#contact');
 if(!ctx)return;
 let w=1,h=1,dpr=1,view=false,px=0,py=0;
 function resize(){const b=canvas.getBoundingClientRect();w=b.width;h=b.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));paint(0)}
 const stars=Array.from({length:80},(_,i)=>{const z=1-2*(i+.5)/80,a=i*2.399963229728653,r=Math.sqrt(1-z*z);return [r*Math.cos(a),r*Math.sin(a),z]});
 function paint(t){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const radius=Math.min(h*.52,w*.27),ang=t*.00034,cs=Math.cos(ang),sn=Math.sin(ang);
  const ax=w*.73+px*30,ay=h*.53+py*20;
  const g=ctx.createRadialGradient(ax,ay,0,ax,ay,radius*1.6);g.addColorStop(0,'#899eff42');g.addColorStop(1,'#899eff00');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  for(let j=0;j<4;j++){
   ctx.beginPath();for(let i=0;i<=100;i++){
    const a=i*Math.PI*2/100;const X=Math.cos(a),Y=Math.sin(a)*Math.cos(j*.7+ang),Z=Math.sin(a)*Math.sin(j*.7+ang);const k=3.6/(3.6-Z),x=ax+(X*cs-Z*sn)*radius*k,y=ay+Y*radius*k;
    if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
   }ctx.strokeStyle='rgba(141,169,255,.26)';ctx.lineWidth=1.2;ctx.stroke();
  }
  const points=stars.map(([x,y,z])=>{const X=x*cs-z*sn,Z=x*sn+z*cs,k=3.7/(3.7-Z);return [ax+X*radius*k,ay+y*radius*k,Z]}).sort((a,b)=>a[2]-b[2]);
  for(const [x,y,z] of points){ctx.fillStyle='rgba(180,206,255,'+(.25+(z+1)*.26)+')';ctx.beginPath();ctx.arc(x,y,1.05+(z+1)*.85,0,Math.PI*2);ctx.fill();}
 }
 function frame(t){if(view)paint(t);requestAnimationFrame(frame)}
 resize();addEventListener('resize',resize);
 if(!reduced){if('IntersectionObserver' in window)new IntersectionObserver(entries=>{view=entries[0].isIntersecting}).observe(contact);else view=true;requestAnimationFrame(frame);
 contact.addEventListener('pointermove',e=>{const b=contact.getBoundingClientRect();px=(e.clientX-b.left)/b.width-.5;py=(e.clientY-b.top)/b.height-.5;});
 }
})();
