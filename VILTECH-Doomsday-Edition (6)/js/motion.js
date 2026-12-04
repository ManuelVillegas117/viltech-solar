const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export const motionState={performance:false,paused:false,sound:false,intensity:.68};
const video=document.querySelector('#hero-video'), intro=document.querySelector('#intro');
const techCanvas=document.querySelector('#core'), introCanvas=document.querySelector('#intro-core');
const currentSound=window.AudioContext||window.webkitAudioContext;
let audio, introTimer, videoVisible=false, coreVisible=false, raf=0;
let start=0;
function playVideo() {
 const enabled=videoVisible&&!document.hidden&&!reduced.matches&&!motionState.performance&&!motionState.paused&&!intro.open;
 if(enabled){
   if(!video.getAttribute('src')) video.src=video.dataset.src;
   video.play().catch(()=>{});
 } else video.pause();
}
const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
   if(entry.target===video.closest('section')) videoVisible=entry.isIntersecting;
   if(entry.target===techCanvas) coreVisible=entry.isIntersecting;
   entry.target.classList.toggle('offscreen',!entry.isIntersecting);
   if(entry.target.matches('.film')&&!entry.isIntersecting)entry.target.querySelector('video').pause();
 }
 playVideo();queue();
},{threshold:.04});
observer.observe(video.closest('section'));observer.observe(techCanvas);
document.querySelectorAll('.film').forEach(el=>observer.observe(el));
export const observeModule = el => observer.observe(el);
export const zoomIntensity=n=>{motionState.intensity=Math.min(1,Math.max(.08,n/75));if(!coreVisible||motionState.performance||reduced.matches) draw(techCanvas,0,motionState.intensity);};
export function beep(kind='click'){
 if(!motionState.sound||!currentSound)return;
 audio??=new currentSound();
 if(audio.state==='suspended') audio.resume().catch(()=>{});
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime;
 osc.type='sine';osc.frequency.setValueAtTime(kind==='core'?110:320,now);osc.frequency.exponentialRampToValueAtTime(kind==='core'?250:490,now+.16);
 gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.045);gain.gain.exponentialRampToValueAtTime(.0001,now+.24);
 osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+.25);
}
export function toggleMedia(key){
 motionState[key]=!motionState[key];
 if(key==='sound') beep('core');
 document.body.classList.toggle('performance',motionState.performance);
 if(motionState.performance)document.querySelectorAll('.film video').forEach(el=>el.pause());
 playVideo();queue();
}
export function filmPlay(button){
 const card=button.closest('.film'), player=card.querySelector('video');
 if(motionState.performance)return false;
 for(const sibling of document.querySelectorAll('.film video'))if(sibling!==player)sibling.pause();
 player.src='assets/'+card.dataset.film+'.mp4';
 player.hidden=false;button.hidden=true;player.focus();
 player.addEventListener('error',()=>{player.hidden=true;button.hidden=false;},{once:true});
 player.play().catch(()=>{});
 return true;
}
function draw(canvas,t,intensity,phase=1){
 const ctx=canvas.getContext('2d'),{width:w,height:h}=canvas,scale=Math.min(w,h)*.29,cx=w*.5,cy=h*.52;
 ctx.clearRect(0,0,w,h);
 const project=(x,y,z)=>{const q=3.6/(3.6+z);return [cx+x*scale*q,cy+y*scale*q,z];};
 const rotate=(x,y,z,ax,ay,az)=>{
   const y1=y*Math.cos(ax)-z*Math.sin(ax), z1=y*Math.sin(ax)+z*Math.cos(ax);
   const x1=x*Math.cos(ay)+z1*Math.sin(ay), z2=z1*Math.cos(ay)-x*Math.sin(ay);
   return project(x1*Math.cos(az)-y1*Math.sin(az),x1*Math.sin(az)+y1*Math.cos(az),z2);
 };
 const rings=[];
 for(let ring=0;ring<4;ring++){
   const radius=[1.18,1,.8,.59][ring], ax=[.25,1,.8,1.14][ring], ay=[-.53,.16,.97,-.4][ring], rate=[.16,-.31,.41,-.54][ring];
   for(let i=0;i<36;i++){
     const a=i*Math.PI/18+t*rate, b=a+.115, thickness=ring===0?.085:.05;
     const shape=[[a,radius],[b,radius],[b,radius-thickness],[a,radius-thickness]].map(([theta,r])=>rotate(Math.cos(theta)*r,Math.sin(theta)*r,0,ax,ay,t*rate*.38));
     rings.push({shape,z:shape[0][2],lit:i%(ring===0?4:3)!==0,ring});
   }
 }
 const sparkCount=innerWidth<720?26:70;
 for(let i=0;i<sparkCount;i++){
   const a=i*2.399+t*.13, radius=.4+(i%11)*.137, p=rotate(Math.sin(a)*radius,Math.cos(a)*radius,(i%9-4)*.16,.45,.5,.15);
   ctx.fillStyle=`rgba(110,255,176,${(.22+intensity*.36)*(i%5)/5})`;ctx.beginPath();ctx.arc(p[0],p[1],1+(i%3)*.4,0,7);ctx.fill();
 }
 if(phase<.20)return;
 const light=ctx.createRadialGradient(cx,cy,0,cx,cy,scale*1.3);
 light.addColorStop(0,`rgba(140,255,188,${.37+intensity*.31})`);light.addColorStop(.23,`rgba(26,255,135,${.25+intensity*.28})`);light.addColorStop(1,'transparent');
 ctx.fillStyle=light;ctx.fillRect(cx-scale*1.5,cy-scale*1.5,scale*3,scale*3);
 const sphere=ctx.createRadialGradient(cx-7,cy-8,1,cx,cy,scale*.34);
 sphere.addColorStop(0,'#ecffef');sphere.addColorStop(.35,'#61ffad');sphere.addColorStop(.73,'#08a660');sphere.addColorStop(1,'#0d412b');
 const pulse=1+Math.sin(t*3)*.035*intensity;
 rings.sort((a,b)=>b.z-a.z);
 const drawRing=({shape,z,lit,ring})=>{
   const shade=Math.max(.25,Math.min(1,.72-z*.30));
   ctx.beginPath();shape.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
   ctx.fillStyle=lit&&ring%2?`rgba(85,255,164,${shade*intensity+.18})`:`rgba(184,213,199,${shade*.78})`;
   ctx.strokeStyle=lit?'#53786a':'#244034';ctx.lineWidth=1.25;ctx.fill();ctx.stroke();
 };
 rings.filter(r=>r.z>=0).forEach(drawRing);
 ctx.beginPath();ctx.arc(cx,cy,scale*.325*pulse,0,7);ctx.fillStyle=sphere;ctx.fill();
 rings.filter(r=>r.z<0).forEach(drawRing);
}
function frame(now){
 raf=0;
 if(intro.open&&!intro.classList.contains('still'))draw(introCanvas,now/1000,motionState.intensity,(now-start)/6300);
 if(coreVisible&&!motionState.performance&&!reduced.matches)draw(techCanvas,now/1000,motionState.intensity);
 queue();
}
function queue(){if(!raf&&!document.hidden&&((intro.open&&!intro.classList.contains('still'))||(coreVisible&&!motionState.performance&&!reduced.matches)))raf=requestAnimationFrame(frame);}
export function showIntro(force=false){
 if(intro.open)return;
 if(!force&&(reduced.matches||motionState.performance))return;
 if(reduced.matches||motionState.performance){
   intro.classList.add('still');draw(introCanvas,0,motionState.intensity);
 } else intro.classList.remove('still');
 start=performance.now();
 intro.showModal();playVideo();queue();beep('core');
 try{sessionStorage.setItem('viltech.intro','seen');}catch{}
 introTimer=setTimeout(()=>intro.close(),6300);
}
export function closeIntro(){if(intro.open)intro.close();}
intro.addEventListener('close',()=>{clearTimeout(introTimer);playVideo();queue();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)document.querySelectorAll('.film video').forEach(el=>el.pause());playVideo();queue();});
reduced.addEventListener('change',()=>{playVideo();queue();});
export function firstIntro(){
 try{if(sessionStorage.getItem('viltech.intro'))return;}catch{}
 showIntro();
}
