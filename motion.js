'use strict';
const selector = s => document.querySelector(s);
const selectAll = s => Array.from(document.querySelectorAll(s));
const motion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const root = document.documentElement;
const bar = document.createElement('div'); bar.className='motion-progress';bar.setAttribute('aria-hidden','true');document.body.append(bar);
const updateProgress = () => {const max=root.scrollHeight-innerHeight;bar.style.transform='scaleX('+Math.min(1,Math.max(0,max?scrollY/max:0))+')'};
addEventListener('scroll',updateProgress,{passive:true});addEventListener('resize',updateProgress);updateProgress();
if(!motion && 'IntersectionObserver' in window) {
 root.classList.add('js-motion');
 const objects=selectAll('.manifesto,.credential-strip,.motion-exhibit,.section-head,.project-card,.skill-detail,.about-intro,.about-details,.contact');
 const obs=new IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){e.target.classList.add('show');obs.unobserve(e.target)}}},{threshold:.08});
 objects.forEach(e=>{e.classList.add('scroll-reveal');obs.observe(e)});
}
const hero=selector('.hero-stage');
if(!motion&&finePointer){
 hero.addEventListener('pointermove',e=>{
  const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  hero.style.setProperty('--mouse-x',x*100+'%');hero.style.setProperty('--mouse-y',y*100+'%');
 });
 selectAll('[data-tilt]').forEach(el=>{
  el.addEventListener('pointermove',e=>{
   const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   el.style.setProperty('--rx',(-y*14)+'deg');el.style.setProperty('--ry',(x*18)+'deg');el.style.setProperty('--px',(x*9)+'px');el.style.setProperty('--py',(y*7)+'px');
  });
  el.addEventListener('pointerleave',()=>['--rx','--ry','--px','--py'].forEach(k=>el.style.removeProperty(k)));
 });
}
// Animated perspective particles, behind the original portrait and typography.
const particleCanvas=selector('#hero-particles'),pc=particleCanvas.getContext('2d');
let pw=0,ph=0,dpr=1;
const random=(n)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const particles=Array.from({length:82},(_,i)=>({x:random(i+1),y:random(i+101),z:random(i+221),phase:random(i+331)*6.28}));
let heroVisible=true;
function resizeParticles(){const box=particleCanvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);pw=box.width;ph=box.height;particleCanvas.width=Math.max(1,Math.round(pw*dpr));particleCanvas.height=Math.max(1,Math.round(ph*dpr));}
function paintParticles(t){
 if(!pc)return;pc.setTransform(dpr,0,0,dpr,0,0);pc.clearRect(0,0,pw,ph);
 for(const p of particles){
  const x=p.x*pw+Math.sin(t*.0004+p.phase)*22*p.z;const y=p.y*ph+Math.cos(t*.0003+p.phase)*15*p.z;
  pc.beginPath();pc.fillStyle='rgba(175,193,255,'+(.14+p.z*.55)+')';pc.arc(x,y,.45+p.z*1.7,0,Math.PI*2);pc.fill();
 }
}
resizeParticles();paintParticles(0);addEventListener('resize',()=>{resizeParticles();paintParticles(0)});
if('IntersectionObserver' in window)new IntersectionObserver(e=>{heroVisible=e[0].isIntersecting}).observe(hero);
// A real 3D torus using model-space vertices, rotations and perspective projection.
// Canvas fallback works even on systems without WebGL.
const canvas=selector('#tech-model'),ctx=canvas.getContext('2d');
const W=700,H=500,TAU=Math.PI*2;
let yaw=.35,pitch=-.28,paused=motion,drag=null,visible=true,last=0;
let tone=[112,151,255],targetTone=tone.slice();
const info={
 python:{title:'Python',text:'application logic, validation and data processing.',rgb:[125,162,255]},
 api:{title:'FastAPI',text:'REST endpoints, CRUD operations and request validation.',rgb:[42,238,192]},
 sql:{title:'MySQL',text:'relational storage, joins and parameterised SQL queries.',rgb:[105,187,255]},
 bi:{title:'Power BI',text:'data modelling, dashboard measures and operational insights.',rgb:[255,212,104]}
};
const nodes=[];
for(let u=0;u<64;u++)for(let v=0;v<18;v++){
 const a=u*TAU/64,b=v*TAU/18,R=1.48,r=.62;
 nodes.push([(R+r*Math.cos(b))*Math.cos(a),r*Math.sin(b),(R+r*Math.cos(b))*Math.sin(a)]);
}
function project(p){
 const [x,y,z]=p,c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const X=x*c-z*s,Z=x*s+z*c,Y=y*cp-Z*sp,D=y*sp+Z*cp;
 const k=110*6.8/(6.8-D);
 return [W/2+X*k,H/2-Y*k,D];
}
function paintModel(){
 if(!ctx)return;ctx.clearRect(0,0,W,H);
 const grad=ctx.createRadialGradient(W/2,H/2,10,W/2,H/2,295);
 grad.addColorStop(0,'rgba('+tone.join(',')+',.20)');grad.addColorStop(1,'rgba('+tone.join(',')+',0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // A wireframe grid gives the object a visible reference plane and depth.
 ctx.strokeStyle='rgba(139,167,255,.12)';ctx.lineWidth=1;
 for(let i=-6;i<=6;i++){
  const a=project([i*.44,-1.42,-2.65]),b=project([i*.44,-1.42,2.65]),c=project([-2.65,-1.42,i*.44]),d=project([2.65,-1.42,i*.44]);
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.moveTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.stroke();
 }
 const points=nodes.map(project); const edges=[];
 for(let u=0;u<64;u++)for(let v=0;v<18;v++){
  const i=u*18+v,j=((u+1)%64)*18+v,k=u*18+(v+1)%18;
  if(v%2===0)edges.push([points[i],points[j]]);
  if(u%3===0)edges.push([points[i],points[k]]);
 }
 edges.sort((a,b)=>(a[0][2]+a[1][2])-(b[0][2]+b[1][2]));
 for(const [a,b] of edges){
  const depth=(a[2]+b[2])/2,alpha=.12+Math.min(1,(depth+2.4)/4.8)*.58;
  ctx.strokeStyle='rgba('+tone.join(',')+','+alpha+')';ctx.lineWidth=.75+alpha;
  ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();
 }
 // Bright nodes are independently depth sorted, so front-facing geometry glows.
 points.filter((_,i)=>i%4===0).sort((a,b)=>a[2]-b[2]).forEach(p=>{
  const a=.16+Math.max(0,(p[2]+2.4)/4.8)*.72;
  ctx.fillStyle='rgba('+tone.join(',')+','+a+')';ctx.beginPath();ctx.arc(p[0],p[1],.6+a*1.9,0,TAU);ctx.fill();
 });
}
function loop(t){
 if(!motion&&heroVisible)paintParticles(t);
 if(visible){
  if(!paused&&!drag){const dt=Math.min(40,t-last||16);yaw+=dt*.00048;pitch+=dt*.00027;}
  tone=tone.map((c,i)=>Math.round(c+(targetTone[i]-c)*.09));
  if(tone.every((c,i)=>Math.abs(c-targetTone[i])<6))tone=targetTone.slice();
  paintModel();
 }
 last=t;requestAnimationFrame(loop);
}
paintModel();if(!motion)requestAnimationFrame(loop);
if('IntersectionObserver' in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(canvas);
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(drag){yaw+=(e.clientX-drag.x)*.012;pitch+=(e.clientY-drag.y)*.009;drag={x:e.clientX,y:e.clientY};paintModel()}});
const release=()=>{drag=null};canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
const pauseButton=selector('#motion-toggle');
function syncPause(){pauseButton.textContent=paused?'Resume rotation':'Pause rotation';pauseButton.setAttribute('aria-pressed',String(paused))}
syncPause();
pauseButton.addEventListener('click',()=>{if(motion){paused=true;return}paused=!paused;syncPause()});if(motion){pauseButton.textContent='Motion reduced';pauseButton.disabled=true}
selector('#rotate-left').addEventListener('click',()=>{yaw-=Math.PI/4;paintModel()});selector('#rotate-right').addEventListener('click',()=>{yaw+=Math.PI/4;paintModel()});
selectAll('.tech-option').forEach(b=>b.addEventListener('click',()=>{
 const choice=info[b.dataset.tech];targetTone=choice.rgb.slice();if(motion)tone=targetTone.slice();
 selectAll('.tech-option').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});
 const line=selector('#tech-detail');line.replaceChildren();const strong=document.createElement('strong');strong.textContent=choice.title;line.append(strong,document.createTextNode(' — '+choice.text));paintModel();
}));
