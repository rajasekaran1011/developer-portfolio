'use strict';
(() => {
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const coarse=matchMedia('(pointer: coarse)').matches;
 const glCanvas=$('#cinema-gl'),fallback=$('#cinema-fallback');
 const chapters=$$('.cine-chapter[data-scene]');
 const names=[['INTRO','PARTICLE SPHERE'],['INTRODUCTION','FLOW FIELD'],['TECHNOLOGY','TORUS'],['PROJECTS','DATA ARCHITECTURE'],['SKILLS','ROTATING CUBE'],['ABOUT','HELIX'],['CONTACT','ORBIT']];
 const palettes=[[.38,.51,1],[.48,.50,.94],[.48,.67,1],[.29,.72,1],[.49,.79,.92],[.64,.51,1],[.59,.70,1]];
 const N=coarse?1350:2600;
 const seed=(i)=>{const t=Math.sin(i*12.9898+78.233)*43758.5453;return t-Math.floor(t)};
 const shapes=Array.from({length:7},()=>new Float32Array(N*3));
 const TAU=Math.PI*2;
 for(let i=0;i<N;i++){
  const u=(i+.5)/N, a=i*2.399963229728653,b=TAU*seed(i+37),z=1-2*u,r=Math.sqrt(1-z*z);
  const j=i*3;let x,y,d;
  // Fibonacci sphere with layered density.
  {const k=1.12+(seed(i+49)-.5)*.20;shapes[0].set([r*Math.cos(a)*k,z*k,r*Math.sin(a)*k],j)}
  // Undulating sampled plane.
  {x=(seed(i+120)-.5)*3.0;d=(seed(i+250)-.5)*2.7;y=.34*Math.sin(x*3.2)+.28*Math.cos(d*3.0);shapes[1].set([x,y,d],j)}
  // A dense toroidal surface.
  {const theta=TAU*u;const phi=b;const R=1.0,t=.38;shapes[2].set([(R+t*Math.cos(phi))*Math.cos(theta),t*Math.sin(phi),(R+t*Math.cos(phi))*Math.sin(theta)],j)}
  // 3-layer architecture: a stack of rectilinear data blocks.
  {const level=i%3;const side=Math.floor(seed(i+9)*6);const v=(seed(i+39)-.5)*2,w=(seed(i+55)-.5)*2;const size=.76;
   if(side===0||side===1){x=(side===0?1:-1)*size;y=level*.74-.74+v*.27;d=w*size}
   else if(side===2||side===3){x=v*size;y=level*.74-.74+(side===2?1:-1)*.27;d=w*size}
   else{x=v*size;y=level*.74-.74+w*.27;d=(side===4?1:-1)*size}
   shapes[3].set([x,y,d],j)}
  // Particle cube, sampled on all six faces.
  {const f=i%6;const v=(seed(i+85)-.5)*2,w=(seed(i+98)-.5)*2;const s=.93;
   const pts=f<2?[(f===0?1:-1)*s,v*s,w*s]:f<4?[v*s,(f===2?1:-1)*s,w*s]:[v*s,w*s,(f===4?1:-1)*s];
   shapes[4].set(pts,j)}
  // Double helix, its two streams meet along fine cross-bridges.
  {const theta=u*TAU*3.1;const branch=i%2===0?0:Math.PI;const rr=i%9===0?.22+.7*seed(i+27):.68+(seed(i+70)-.5)*.07;shapes[5].set([Math.cos(theta+branch)*rr,(u-.5)*2.5,Math.sin(theta+branch)*rr],j)}
  // A sphere of concentric rings.
  {const ring=i%5;const ang=u*TAU*5;const t=.48+ring*.22;shapes[6].set([Math.cos(ang)*t,Math.sin(ang)*t*Math.cos(ring*.66),Math.sin(ang)*t*Math.sin(ring*.66)],j)}
 }
 let width=1,height=1,dpr=1,mouseX=0,mouseY=0,smX=0,smY=0,scrollPos=0,spin=0,current=0,target=0,mix=1,from=shapes[0].slice(),to=shapes[0],fromColor=palettes[0].slice(),toColor=palettes[0],last=0,on=true;
 let lastDraw=0;
 let backend='canvas', gl=null, program=null, uniforms={}, attrs={}, buffers={};
 let ctx=null;
 function shader(gl,type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null}return sh}
 function initGL(){
  try{
   gl=glCanvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power',preserveDrawingBuffer:false});
   if(!gl)return false;
   const vs=shader(gl,gl.VERTEX_SHADER,`
    precision highp float; attribute vec3 a_from,a_to; attribute float a_seed;
    uniform float u_mix,u_time,u_aspect,u_scroll,u_size; uniform vec2 u_pointer; uniform vec3 u_color;
    varying vec3 v_color; varying float v_alpha;
    void main(){
      vec3 p=mix(a_from,a_to,u_mix);
      float phase=u_time*.16+u_scroll*1.7;
      p += normalize(p+vec3(.01))*sin(a_seed*29.0+u_time*.72)*.025;
      float cx=cos(phase+u_pointer.x*.38),sx=sin(phase+u_pointer.x*.38);
      p=vec3(cx*p.x-sx*p.z,p.y,sx*p.x+cx*p.z);
      float pitch=.22+sin(u_time*.11)*.18+u_pointer.y*.3;
      float cp=cos(pitch),sp=sin(pitch);
      p=vec3(p.x,cp*p.y-sp*p.z,sp*p.y+cp*p.z);
      float depth=3.9-p.z; float persp=3.65/depth;
      vec2 q=vec2(p.x/u_aspect,p.y)*persp*u_size;
      q+=vec2(.37+u_pointer.x*.06, .02+u_pointer.y*.04);
      gl_Position=vec4(q,p.z*.1,1.0);
      gl_PointSize=clamp((1.0+a_seed*2.2)*persp,1.0,4.8);
      v_alpha=(.30+max(0.0,(p.z+1.3)/2.6)*.65)*(.60+a_seed*.40);
      v_color=mix(u_color,vec3(.91,.95,1.0),a_seed*.36);
    }`);
   const fs=shader(gl,gl.FRAGMENT_SHADER,`
    precision mediump float; varying vec3 v_color; varying float v_alpha;
    void main(){float d=length(gl_PointCoord-vec2(.5));float a=(1.0-smoothstep(.12,.50,d))*v_alpha;gl_FragColor=vec4(v_color,a);}`);
   if(!vs||!fs)return false;
   program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
   gl.useProgram(program);for(const n of ['u_mix','u_time','u_aspect','u_scroll','u_size','u_pointer','u_color'])uniforms[n]=gl.getUniformLocation(program,n);
   ['a_from','a_to','a_seed'].forEach(n=>attrs[n]=gl.getAttribLocation(program,n));
   const seeds=new Float32Array(N);for(let i=0;i<N;i++)seeds[i]=seed(i+600);
   const newBuffer=(arr,attr,dim)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,dim,gl.FLOAT,false,0,0);return b};
   buffers.from=newBuffer(from,attrs.a_from,3);buffers.to=newBuffer(to,attrs.a_to,3);buffers.seed=newBuffer(seeds,attrs.a_seed,1);
   gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);backend='webgl';return true;
  } catch(e){return false}
 }
 function initFallback(){backend='canvas';glCanvas.style.display='none';fallback.style.display='block';ctx=fallback.getContext('2d')}
 if(!initGL())initFallback();
 glCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(backend==='webgl'){initFallback();resize()}});
 function resize(){width=innerWidth;height=innerHeight;dpr=Math.min(devicePixelRatio||1,1.75);const c=backend==='webgl'?glCanvas:fallback;c.width=Math.round(width*dpr);c.height=Math.round(height*dpr);if(gl&&backend==='webgl')gl.viewport(0,0,c.width,c.height);draw(last)}
 function ease(v){return v*v*(3-2*v)}
 function changeScene(n){
  if(n===target)return;
  const e=ease(mix);for(let i=0;i<from.length;i++)from[i]=from[i]*(1-e)+to[i]*e;
  fromColor=fromColor.map((c,i)=>c*(1-e)+toColor[i]*e);
  target=n;to=shapes[n];toColor=palettes[n];mix=reduced?1:0;
  $('#cinema-chapter').textContent=names[n][0];$('#cinema-object').textContent=names[n][1];
  if(backend==='webgl'){gl.bindBuffer(gl.ARRAY_BUFFER,buffers.from);gl.bufferData(gl.ARRAY_BUFFER,from,gl.STATIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,buffers.to);gl.bufferData(gl.ARRAY_BUFFER,to,gl.STATIC_DRAW)}
 }
 let framePending=false;
 function position(){
  framePending=false;
  const vh=innerHeight,anchor=vh*.48;
  let v=0;
  for(const chapter of chapters){if(chapter.getBoundingClientRect().top<anchor)v=Number(chapter.dataset.scene)}
  changeScene(v);
  scrollPos=scrollY/Math.max(1,document.documentElement.scrollHeight-vh);
  if(!reduced){
   for(const chapter of chapters){
    const b=chapter.getBoundingClientRect(),progress=(vh-b.top)/(vh+b.height);
    if(progress<-.15||progress>1.15)continue;
    const p=Math.max(0,Math.min(1,progress));
    chapter.style.setProperty('--depth-shift',Math.max(-32,Math.min(32,(p-.5)*65))+'px');
    chapter.style.setProperty('--sweep-x',(-120+p*240)+'%');
    chapter.style.setProperty('--sweep-opacity',Math.max(0,1-Math.abs(p-.48)*4)*.7);
   }
  }
 }
 function draw(ms){
  if(!on)return;
  const e=ease(mix),color=fromColor.map((c,i)=>c*(1-e)+toColor[i]*e);
  if(backend==='webgl'){
   gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(program);
   gl.uniform1f(uniforms.u_mix,e);gl.uniform1f(uniforms.u_time,spin);gl.uniform1f(uniforms.u_aspect,width/height);
   gl.uniform1f(uniforms.u_scroll,scrollPos);gl.uniform1f(uniforms.u_size,width<700?.52:.85);
   gl.uniform2f(uniforms.u_pointer,smX,smY);gl.uniform3fv(uniforms.u_color,color);gl.drawArrays(gl.POINTS,0,N);
   return;
  }
  if(!ctx)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
  const R=Math.min(height*.43,width*.34),cx=width*.69+smX*24,cy=height*.49+smY*20,angle=spin*.16+scrollPos*1.7+smX*.38,cos=Math.cos(angle),sin=Math.sin(angle),pitch=.22+Math.sin(spin*.11)*.18+smY*.30,cp=Math.cos(pitch),sp=Math.sin(pitch);
  const pts=[];for(let i=0;i<N;i+=coarse?2:1){const j=i*3;let x=from[j]*(1-e)+to[j]*e,y=from[j+1]*(1-e)+to[j+1]*e,z=from[j+2]*(1-e)+to[j+2]*e;const X=x*cos-z*sin,Z=x*sin+z*cos,Y=y*cp-Z*sp,D=y*sp+Z*cp,k=3.65/(3.9-D);pts.push([cx+X*k*R,cy+Y*k*R,D,k,i])}
  pts.sort((a,b)=>a[2]-b[2]);
  const rgb=color.map(c=>Math.round(c*255)).join(',');
  for(const [x,y,z,k,i] of pts){ctx.beginPath();ctx.fillStyle='rgba('+rgb+','+(.18+Math.max(0,(z+1.3)/2.6)*.6)+')';ctx.arc(x,y,Math.max(.65,(.6+seed(i+600)*1.4)*k),0,TAU);ctx.fill()}
 }
 function loop(t){
  const dt=Math.min(60,t-last||16);last=t;
  if(on){if(!reduced){mix=Math.min(1,mix+dt/1000);spin+=dt*.001;smX+=(mouseX-smX)*.065;smY+=(mouseY-smY)*.065}if(backend==='webgl'||t-lastDraw>=30){draw(t);lastDraw=t}}
  requestAnimationFrame(loop);
 }
 function scroll(){if(!framePending){framePending=true;requestAnimationFrame(()=>{position();if(reduced)draw(last)})}}
 addEventListener('scroll',scroll,{passive:true});addEventListener('resize',()=>{resize();position()});addEventListener('pointermove',e=>{mouseX=e.clientX/Math.max(1,width)*2-1;mouseY=1-e.clientY/Math.max(1,height)*2},{passive:true});
 resize();position();if(!reduced)requestAnimationFrame(loop);
 const toggle=$('#cinema-switch');
 toggle.addEventListener('click',()=>{on=!on;document.body.classList.toggle('cinema-off',!on);toggle.textContent=on?'3D ON':'3D OFF';toggle.setAttribute('aria-pressed',String(on));if(on)draw(last)});
 // Cinematic text: preserve accessible original heading text, visually animate
 // word-by-word inside ordinary section headings, never split a word on mobile.
 if(!reduced&&'IntersectionObserver' in window){
  const targets=$$('.section-head h2,.motion-copy h2,.skills-section h2,.about-intro h2,.contact h2');
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('arrived');observer.unobserve(e.target)}}),{threshold:.12});
  targets.forEach(el=>{
   const label=el.innerText.replace(/\s+/g,' ').trim();el.setAttribute('aria-label',label);const fragments=Array.from(el.childNodes);let index=0;
   for(const node of fragments){if(node.nodeType!==3)continue;const frag=document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach(word=>{if(!word)return;if(/^\s+$/.test(word)){frag.append(document.createTextNode(word));return}const unit=document.createElement('span');unit.className='word-unit';unit.setAttribute('aria-hidden','true');
     [...word].forEach(ch=>{const span=document.createElement('span');span.className='char';span.style.setProperty('--char-index',index++);span.textContent=ch;unit.append(span)});frag.append(unit)});node.replaceWith(frag)
   }el.classList.add('cine-titles','preflight');observer.observe(el)
  });
  $$('.section-head,.about-intro,.motion-copy').forEach(el=>el.classList.add('cinema-parallax'));
  $$('.hero-portrait,.motion-object,.project-visual,.timeline-card').forEach(el=>el.classList.add('cinema-sweep'));
 }
 if(!reduced&&!coarse)$$('.magnetic').forEach(b=>{
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)*.10,dy=(e.clientY-r.top-r.height/2)*.15;b.style.setProperty('--mag-x',dx+'px');b.style.setProperty('--mag-y',dy+'px')});
  b.addEventListener('pointerleave',()=>{b.style.removeProperty('--mag-x');b.style.removeProperty('--mag-y')});
 });
 document.documentElement.dataset.cinemaRenderer=backend;
})();
