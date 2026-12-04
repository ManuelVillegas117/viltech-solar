import {fresh,modules} from './data.js';
import {calculate,clean,optimize} from './model.js';
import {esc,fmt,money,metrics,status,icon,flow} from './visuals.js';
import {views,heroMetrics,inlineMetrics,consumption,costTable,financialChart,report} from './views.js';
import {firstIntro,showIntro,closeIntro,filmPlay,beep,observeModule,toggleMedia,motionState,zoomIntensity} from './motion.js';

const section=document.querySelector('#module');
const nav=document.querySelector('#module-nav');
const printNode=document.querySelector('#print-report');
const presentation=document.querySelector('#presentation');
let s=fresh(), r=calculate(s), current='', reportOpen=false, slideIndex=0, toastTimer;
try {const saved=localStorage.getItem('viltech.sim');if(saved)s=clean(JSON.parse(saved));} catch {}
const ids=modules.map(([id])=>id);
nav.innerHTML=modules.map(([id,title,symbol])=>`<a href="${id==='atlas'?'atlas.html':'#'+id}" data-page="${id}">${icon(symbol)}${title}</a>`).join('');
observeModule(section);
const today=()=>new Intl.DateTimeFormat('es-MX',{dateStyle:'long',timeZone:'America/Mazatlan'}).format(new Date());

// Reconcile the current module in place so committing an input preserves focus
// and the target of a click in the same form.
function syncChildren(current,next){
 const desired=Array.from(next.childNodes);
 desired.forEach((node,index)=>{
   const existing=current.childNodes[index];
   if(!existing){current.append(node.cloneNode(true));return;}
   if(existing.nodeName!==node.nodeName){existing.replaceWith(node.cloneNode(true));return;}
   if(node.nodeType!==Node.ELEMENT_NODE){
     if(existing.nodeValue!==node.nodeValue)existing.nodeValue=node.nodeValue;
     return;
   }
   for(const attr of Array.from(existing.attributes)){
     if(!node.hasAttribute(attr.name))existing.removeAttribute(attr.name);
   }
   for(const attr of node.attributes){
     if(existing.getAttribute(attr.name)!==attr.value)existing.setAttribute(attr.name,attr.value);
   }
   syncChildren(existing,node);
   if(existing instanceof HTMLInputElement){
     if(existing.type==='checkbox')existing.checked=node.checked;
     else if(existing.value!==node.value)existing.value=node.value;
   }
   if(existing instanceof HTMLSelectElement&&existing.value!==node.value)existing.value=node.value;
 });
 while(current.childNodes.length>desired.length)current.lastChild.remove();
}
function displayModule(id, focusKey, samePage=false){
 if(samePage){
   const next=document.createElement('template');
   next.innerHTML=views[id](s,r);
   const open=Array.from(section.querySelectorAll('details'),d=>d.open);
   next.content.querySelectorAll('details').forEach((d,i)=>{d.open=Boolean(open[i]);});
   syncChildren(section,next.content);
 }else section.innerHTML=views[id](s,r);
 nav.querySelectorAll('[data-page]').forEach(a=>a.dataset.page===id?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(focusKey)section.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.focus({preventScroll:true});
}
function update({page,focusKey,scroll=false}={}){
 const last=r;
 r=calculate(s);
 const id=page||current||'control', before=current;
 current=id;
 displayModule(id,focusKey,id===before);
 const metricsNode=document.querySelector('#hero-metrics');
 metricsNode.innerHTML=metrics(heroMetrics(r));
 if(last&&last.e.count!==r.e.count||last?.day!==r.day||last?.gen!==r.gen||last?.nominal!==r.nominal||last?.fYear.self!==r.fYear.self){
   metricsNode.querySelectorAll('.metric').forEach(el=>el.classList.add('updated'));
 }
 document.querySelector('#core-readout').textContent=fmt(r.gen)+' kWh/día · SIMULADO';
 zoomIntensity(r.gen);
 if(presentation.open)renderSlide();
 if(reportOpen)prepareReport();
 if(scroll)requestAnimationFrame(()=>{section.focus({preventScroll:true});section.scrollIntoView({block:'start'});});
}
function route(scroll=true){
 const hash=location.hash.slice(1);
 if(ids.includes(hash)&&hash!=='atlas'){update({page:hash,scroll});return;}
 if(!current)update({page:'control'});
}
window.addEventListener('hashchange',()=>route());
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');if(!a)return;
 const id=a.getAttribute('href').slice(1);
 if(id===current&&location.hash==='#'+id){e.preventDefault();section.scrollIntoView({block:'start'});}
});
function alertUser(message){
 const box=document.querySelector('#toast');
 box.textContent=message;box.hidden=false;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{box.hidden=true;},3600);
}
function assign(data,path,val){
 const bits=path.split('.');
 let cursor=data;for(const part of bits.slice(0,-1))cursor=cursor[part];
 cursor[bits.at(-1)]=val;
}
section.addEventListener('change',event=>{
 const field=event.target, key=field.dataset.key;
 if(!key)return;
 const val=field.type==='checkbox'?field.checked:field.value;
 if(key==='panel')s.pvSpec={};
 if(key==='inv')s.invSpec={};
 if(key==='bat')s.batSpec={};
 assign(s,key,val);
 s=clean(s);
 update();
});
function download(){
 const url=URL.createObjectURL(new Blob([JSON.stringify(s,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='viltech-configuracion.json';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const file=document.querySelector('#import');
file.addEventListener('change',async()=>{
 const input=file.files[0];
 if(!input)return;
 try{
   if(input.size>1e6)throw new Error('Archivo demasiado grande');
   const raw=JSON.parse(await input.text());
   if(!raw||!Array.isArray(raw.inventory))throw new Error('Estructura inválida');
   s=clean(raw);update();alertUser('Configuración importada.');
 }catch{alertUser('Selecciona un archivo JSON de configuración VILTECH válido.');}
 file.value='';
});
function prepareReport(){printNode.innerHTML='<button class="button" data-action="close-report">Cerrar vista previa</button>'+report(s,r,today());}
function print(){
 prepareReport();
 if(presentation.open)closePresentation();
 window.print();
}
window.addEventListener('beforeprint',prepareReport);
const slideTitles=['Introducción cinematográfica','VILTECH Solar Engineering','Caso de estudio','Consumo energético','Dimensionamiento fotovoltaico','Componentes comerciales','Simulación del flujo energético','Presupuesto','Ahorro económico','Conclusión','Reporte técnico-comercial'];
function renderSlide(){
 const slides=[
   ()=>'<p class="eyebrow">POWER IS ENGINEERED.</p><h2>THE FUTURE IS POWERED<br> BY ENGINEERING.</h2><button class="button primary" data-action="intro">Reproducir introducción</button>',
   ()=>'<p>Ingeniería que convierte datos en energía. Análisis, dimensionamiento y evaluación económica para Photon Labs.</p><p>Manuel Villegas Ávalos · A01742669 · TE1020 · Grupo 2</p>',
   ()=>`<p>Tecnológico de Monterrey, Campus Sinaloa. Aula de ${fmt(s.length*s.width)} m² estimados y 25–30 alumnos. Confirmados por el alumno: nueve luminarias y un aire acondicionado.</p>`,
   ()=>consumption(r),
   ()=>inlineMetrics([['Potencia instalada',fmt(r.e.power),'kWp'],['Módulos',r.e.count,''],['Generación diaria',fmt(r.gen),'kWh'],['Área requerida',fmt(r.needed),'m²']]),
   ()=>`<p>${esc(r.p.model)} · ${esc(r.v.model)} · ${esc(r.b.model)}</p><p>Validación FV ${status(r.e.status)} · Acometida pendiente de confirmar</p>`,
   ()=>flow(r,s),
   ()=>`<p>Total ${r.complete?'':'parcial '}${money(r.total)} MXN con IVA.</p>${costTable(r)}`,
   ()=>`<p>Ahorro neto anual ${money(r.fYear.net)}. Recuperación simple ${r.payback==null?'sin cálculo':fmt(r.payback)+' años'}.</p>${r.complete?financialChart(r):''}`,
   ()=>`<p>El escenario ${esc(r.scene)} arroja ${fmt(r.gen)} kWh de generación y ${fmt(r.day)} kWh de consumo al día. El autoconsumo anual estimado es de ${fmt(r.fYear.self)} kWh.</p><p>Las especificaciones pendientes, la acometida y la disponibilidad de área requieren validación.</p>`,
   ()=>'<p>Genera la propuesta A4 con el escenario, las validaciones, el presupuesto y las referencias del simulador.</p><button class="button primary" data-action="print">Generar propuesta técnico-comercial PDF</button>'
 ];
 document.querySelector('#slide').innerHTML=`<p class="eyebrow">TE1020 · PHOTON LABS</p><h2>${slideTitles[slideIndex]}</h2>${slides[slideIndex]()}`;
 document.querySelector('#slide-status').textContent=`${slideIndex+1} / ${slides.length}`;
 presentation.querySelector('[data-action="prev"]').disabled=slideIndex===0;
 presentation.querySelector('[data-action="next"]').disabled=slideIndex===slides.length-1;
}
function startPresentation(){
 slideIndex=0;renderSlide();presentation.showModal();
 if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(()=>{});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!motionState.performance)showIntro();
}
function closePresentation(){if(presentation.open)presentation.close();}
presentation.addEventListener('close',()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});});
function moveSlide(change){
 slideIndex=Math.min(slideTitles.length-1,Math.max(0,slideIndex+change));
 renderSlide();beep();
}
presentation.addEventListener('keydown',e=>{
 const keys={ArrowRight:1,ArrowLeft:-1};
 if(!keys[e.key])return;
 e.preventDefault();moveSlide(keys[e.key]);
});
const actions={
 add:()=>{if(s.inventory.length>=150)return;const index=s.inventory.length;s.inventory.push({name:'Nuevo equipo',q:1,w:0,h:0,u:1,s:1});update({focusKey:`inventory.${index}.name`});},
 remove:el=>{s.inventory.splice(Number(el.dataset.index),1);update();},
 reset:()=>{s=fresh();update();alertUser('Caso de estudio restaurado.');},
 save:()=>{try{localStorage.setItem('viltech.sim',JSON.stringify(s));alertUser('Configuración guardada en este navegador.');}catch{alertUser('Almacenamiento local no disponible. Puedes exportar JSON.');}},
 export:download,import:()=>file.click(),print,
 film:el=>{if(!filmPlay(el))alertUser('Desactiva el modo rendimiento para reproducir el video.');},
 'preview-report':()=>{reportOpen=true;prepareReport();document.body.classList.add('report-preview');scrollTo(0,0);printNode.querySelector('button').focus();},
 'close-report':()=>{reportOpen=false;document.body.classList.remove('report-preview');printNode.innerHTML='';section.scrollIntoView();section.querySelector('[data-action="preview-report"]')?.focus();},
 candidate:el=>{const candidate=optimize(s,r)[Number(el.dataset.index)];if(!candidate)return;s.ns=candidate.ns;[s.mp1,s.mp2,s.mp3]=candidate.strings;location.hash='circuito';},
 product:el=>{const kind=el.dataset.kind;if(!['panel','inv','bat'].includes(kind))return;s[kind]=Number(el.dataset.index);s[{panel:'pvSpec',inv:'invSpec',bat:'batSpec'}[kind]]={};update();alertUser('Equipo seleccionado.');},
 intro:()=>showIntro(true),'skip-intro':closeIntro,
 presentation:startPresentation,'close-presentation':closePresentation,
 next:()=>moveSlide(1),prev:()=>moveSlide(-1),
 video:el=>{toggleMedia('paused');el.setAttribute('aria-pressed',String(motionState.paused));el.textContent=motionState.paused?'Reanudar fondo':'Pausar fondo';},
 performance:el=>{toggleMedia('performance');el.setAttribute('aria-pressed',String(motionState.performance));},
 sound:el=>{toggleMedia('sound');el.setAttribute('aria-pressed',String(motionState.sound));}
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');
 if(!el)return;
 e.preventDefault();
 const action=el.dataset.action;
 actions[action]?.(el);
 if(!['sound','next','prev','intro','presentation'].includes(action))beep();
});
route();
if(!location.hash||location.hash==='#inicio')firstIntro();
if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
