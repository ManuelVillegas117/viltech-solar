import {fresh,panels,inverters,batteries,scenes} from './data.js';
export const num = (v, min=0, max=1e8, fallback=min) => v !== '' && v !== null && Number.isFinite(Number(v)) ? Math.min(max,Math.max(min,Number(v))) : fallback;
const lookup = (arr,i) => arr[i] || arr[0];
const limits = {
 length:[0,100],width:[0,100],height:[0,100],roof:[0,1e5],startHour:[0,23,1],daysM:[0,31,1],daysY:[0,366,1],genM:[0,31,1],genY:[0,366,1],
 hsp:[0,24],pr:[0,1],occupancy:[1,10],panel:[0,panels.length-1,1],inv:[0,inverters.length-1,1],bat:[0,batteries.length-1,1],
 ns:[1,100,1],mp1:[0,10,1],mp2:[0,10,1],mp3:[0,10,1],cold:[-80,100],hot:[-80,120],iscFactor:[1,2],
 bn:[0,100,1],autonomy:[0,1000],critical:[0,1e5],dod:[0,1],eff:[0,1],soc:[0,100],tariff:[0,1e4],exportRate:[0,1e4],selfPct:[0,100],
 om:[0,1e8],degrade:[0,100],structure:[0,1e8],protection:[0,1e8],labor:[0,1e8],shipping:[0,1e8],margin:[0,100],cont:[0,100],validity:[0,365,1]
};
export const specFields = {
 pvSpec:{w:['Potencia STC','W'],voc:['Voc','V'],vmp:['Vmp','V'],isc:['Isc','A'],imp:['Imp','A'],bv:['Coef. Voc','%/°C'],bm:['Coef. Vmp','%/°C'],length:['Largo','m'],width:['Ancho','m'],ev:['Eficiencia','%'],weight:['Masa','kg'],price:['Precio de pallet sin IVA','MXN'],individual:['Precio individual de referencia sin IVA','MXN'],pack:['Unidades por pallet','']},
 invSpec:{ac:['Potencia AC','kW'],dc:['Entrada FV','kWp'],maxV:['Voltaje máximo','V'],minM:['MPPT mínimo','V'],maxM:['MPPT máximo','V'],start:['Voltaje de arranque','V'],maxI:['Corriente operativa por MPPT','A'],maxSC:['Isc límite por MPPT','A'],per:['Potencia límite por MPPT','kWp'],mppt:['MPPT independientes',''],inputs:['Entradas por MPPT',''],bMin:['Voltaje mínimo batería','V'],bMax:['Voltaje máximo batería','V'],bAmps:['Corriente límite batería','A'],eff:['Eficiencia máxima','%'],price:['Precio unitario con IVA','MXN']},
 batSpec:{v:['Voltaje nominal','V'],ah:['Capacidad','Ah'],current:['Corriente continua por unidad','A'],parallel:['Máximo en paralelo',''],price:['Precio unitario con IVA','MXN']}
};
export function clean(raw={}) {
 const defaults=fresh(), input=raw && typeof raw==='object' ? raw : {}, s={...defaults};
 for (const [key,[min,max,integer]] of Object.entries(limits)) {
   const value=num(input[key],min,max,defaults[key]);
   s[key]=integer ? Math.trunc(value) : value;
 }
 for(const k of ['comp','pallet']) s[k]=input[k]===true;
 for(const [k,choices] of Object.entries({backup:['critical','all'],selfMode:['profile','percent'],scene:Object.keys(scenes)})) if(choices.includes(input[k])) s[k]=input[k];
 if(Array.isArray(input.inventory)) s.inventory=input.inventory.slice(0,150).map(item => {
   const row=item || {};
   return {name:String(row.name || 'Equipo').slice(0,90),q:Math.trunc(num(row.q)),w:num(row.w),h:num(row.h,0,24),u:num(row.u,0,1,1),s:num(row.s,0,1,1)};
 });
 for(const [k,fields] of Object.entries(specFields)) {
   for(const field of Object.keys(fields)) {
     const source=input[k]?.[field], min=['bv','bm'].includes(field) ? -10 : 0;
     if(source!=='' && source!=null && Number.isFinite(Number(source))) {
       const value=num(source,min);
       s[k][field]=['mppt','inputs','parallel','pack'].includes(field) ? Math.trunc(value) : value;
     }
   }
 }
 return s;
}
export const sum = list => list.reduce((a,b)=>a+b,0);
const product = (...args) => args.every(a=>a!=null) ? args.reduce((a,b)=>a*b,1) : null;
export function electrical(s,p,v,strings=[s.mp1,s.mp2,s.mp3],ns=s.ns) {
 const vol=p.voc==null?null:p.voc*ns, vmp=p.vmp==null?null:p.vmp*ns;
 const cold=product(vol,p.bv==null?null:1+p.bv/100*(s.cold-25));
 const hot=product(vmp,p.bm==null?null:1+p.bm/100*(s.hot-25));
 const coldMpp=product(vmp,p.bm==null?null:1+p.bm/100*(s.cold-25));
 // At the modeled irradiance, Imp cannot exceed Isc and Vmp cannot exceed Voc.
 const hotIsc=product(p.isc,p.bi==null?null:1+p.bi/100*(s.hot-25));
 const hotPower=product(ns,p.w,p.bp==null?null:1+p.bp/100*(s.hot-25));
 const hotFloor=s.hot>=25&&hotPower>0&&hotIsc>0?hotPower/hotIsc:null;
 const coldCeiling=s.cold<=25&&cold>0?cold:null;
 const count=sum(strings)*ns, power=count*p.w/1000, checks=[];
 const add=(label,a,b,pass)=>checks.push([label,a==null||b==null?'Pendiente de verificar':pass(a,b)?'Compatible':'Incompatible',a,b]);
 add('Temperatura mínima ≤ máxima',s.cold,s.hot,(a,b)=>a<=b);
 add('Cadenas instaladas',sum(strings),1,(a,b)=>a>=b);
 add('Potencia FV total',power,v.dc,(a,b)=>a<=b);
 add('Voc en frío < límite absoluto',cold,v.maxV,(a,b)=>a>0&&a<b);
 add('Voc STC ≥ voltaje de arranque',vol,v.start,(a,b)=>a>=b);
 add('Vmp STC ≥ mínimo MPPT',vmp,v.minM,(a,b)=>a>=b);
 add('Vmp STC ≤ máximo MPPT',vmp,v.maxM,(a,b)=>a<=b);
 if(hot!=null)add('Vmp en caliente ≥ mínimo MPPT',hot,v.minM,(a,b)=>a>=b);
 else add('Cota inferior de Vmp en caliente',hotFloor>=v.minM?hotFloor:null,v.minM,(a,b)=>a>=b);
 if(coldMpp!=null)add('Vmp en frío ≤ máximo MPPT',coldMpp,v.maxM,(a,b)=>a<=b);
 else add('Cota superior de Vmp en frío',coldCeiling<=v.maxM?coldCeiling:null,v.maxM,(a,b)=>a<=b);
 for(const [i,n] of strings.entries()) if(n) {
   const prefix=`MPPT ${i+1}`;
   add(prefix+' disponible',i+1,v.mppt,(a,b)=>a<=b);
   add(prefix+' entradas usadas',n,v.inputs,(a,b)=>a<=b);
   add(prefix+' corriente operativa',product(n,p.imp),v.maxI,(a,b)=>a<=b);
   add(prefix+' Isc de diseño',product(n,p.isc,s.iscFactor),v.maxSC,(a,b)=>a<=b);
   add(prefix+' potencia FV',ns*n*p.w/1000,v.per,(a,b)=>a<=b);
 }
 const status=checks.some(c=>c[1]==='Incompatible')?'Incompatible':checks.some(c=>c[1]==='Pendiente de verificar')?'Pendiente de verificar':'Compatible';
 return {vol,vmp,cold,hot,coldMpp,hotFloor,coldCeiling,count,power,checks,status,strings,ns,ratio:v.ac?power/v.ac:null,imp:product(sum(strings),p.imp),isc:product(sum(strings),p.isc)};
}
export function calculate(s) {
 const p={...lookup(panels,s.panel),...s.pvSpec}, v={...lookup(inverters,s.inv),...s.invSpec}, b={...lookup(batteries,s.bat),...s.batSpec};
 const [scene,sun,load]=scenes[s.scene];
 const rows=s.inventory.map(x=>({...x,p:x.q*x.w,e:x.q*x.w*x.h*x.u*load/1000,d:x.q*x.w*x.s*load}));
 const connected=sum(rows.map(x=>x.p)), demand=sum(rows.map(x=>x.d))/1000, day=sum(rows.map(x=>x.e)), month=day*s.daysM, year=day*s.daysY;
 const e=electrical(s,p,v);
 const required=s.hsp*s.pr?day/(s.hsp*s.pr):null, minimum=required==null||!p.w?null:Math.ceil(required*1000/p.w-1e-10);
 const baseGen=e.power*s.hsp*s.pr, gen=baseGen*sun, area=product(p.length,p.width,e.count), needed=product(area,s.occupancy);
 const nominal=b.v*b.ah*s.bn/1000, usable=nominal*s.dod*s.eff, critical=s.backup==='all'?demand:s.critical;
 const autonomy=critical?usable/critical:null, amps=b.v*s.eff?critical*1000/(b.v*s.eff):null;
 const batLimit=b.current==null?null:b.current*s.bn;
 const batteryChecks=[
 ['Voltaje nominal en rango',v.bMin==null||v.bMax==null?'Pendiente de verificar':b.v>=v.bMin&&b.v<=v.bMax?'Compatible':'Incompatible'],
 ['Unidades en paralelo sin barras',b.parallel==null?'Pendiente de verificar':s.bn<=b.parallel&&s.bn>0?'Compatible':'Incompatible'],
 ['Corriente continua del banco',s.bn===0||amps==null||batLimit==null?'Pendiente de verificar':amps<=batLimit?'Compatible':'Incompatible'],
 ['Límite de batería del inversor',amps==null||v.bAmps==null?'Pendiente de verificar':amps<=v.bAmps?'Compatible':'Incompatible'],
 ['Autonomía objetivo',autonomy==null?'Pendiente de verificar':autonomy>=s.autonomy?'Compatible':'Advertencia'],
 ['Compatibilidad CAN documentada · Sol-Ark 15K + Pytes V5',v.model==='15K2P'&&b.model==='V5BATTERY'?'Compatible':'Pendiente de verificar'],
 ['Puesta en marcha y comunicación BMS en sitio','Pendiente de verificar']
 ];
 const solarShape=Array.from({length:24},(_,h)=>h>=6&&h<18?Math.sin(Math.PI*(h-5.5)/12):0);
 const shapeTotal=sum(solarShape);
 const hours=solarShape.map((solar,h)=>({
   h,
   solar:solar/shapeTotal*gen,
   load:sum(rows.map(x=> Math.min(1,Math.max(0,x.h-(h-s.startHour+24)%24))*x.p*x.u*load/1000))
 }));
 const financial=(days,gDays,yearIndex=0,maintenance=s.om)=>{
   const factor=(1-s.degrade/100)**yearIndex, total=gen*gDays*factor, consumption=day*days, overlapDays=Math.min(days,gDays);
   const overlap=sum(hours.map(h=>Math.min(h.load,h.solar*factor)))*overlapDays;
   const self=s.selfMode==='percent'?Math.min(day*overlapDays,gen*overlapDays*factor*s.selfPct/100):overlap;
   const surplus=Math.max(0,total-self), gross=self*s.tariff, exportIncome=s.comp?surplus*s.exportRate:0;
   return {total,consumption,self,surplus,gross,exportIncome,net:gross+exportIncome-maintenance};
 };
 const fYear=financial(s.daysY,s.genY), fMonth=financial(s.daysM,s.genM,0,s.om/12);
 const perPanel=p.pack?product(p.price,1/p.pack):null, billed=s.pallet&&p.pack?Math.ceil(e.count/p.pack):e.count;
 const costs=[
 [p.model,billed, s.pallet?(p.pack?p.price:null):(p.individual??perPanel),s.pallet?(s.pvSpec.price!=null?'Captura manual':'Pallet · referencia histórica'):s.pvSpec.individual!=null?'Captura manual':p.priceSource?'Precio público por pieza':'Unidad o prorrateo', !s.pallet&&s.pvSpec.individual==null?p.priceSource:null],
 [v.model,1,product(v.price,1/1.16),s.invSpec.price!=null?'Captura manual':'Precio público por pieza',s.invSpec.price==null?v.priceSource:null],
 [b.model,s.bn,product(b.price,1/1.16),s.batSpec.price!=null?'Captura manual':'Precio público por pieza',s.batSpec.price==null?b.priceSource:null],
 ['Estructuras',1,s.structure,'Estimación'],['Cableado y protecciones',1,s.protection,'Estimación'],
 ['Instalación',1,s.labor,'Estimación'],['Transporte',1,s.shipping,'Estimación']
 ].map(([name,q,unit,origin,source])=>({name,q,unit,origin,source,total:q?product(q,unit):0}));
 const direct=sum(costs.map(c=>c.total??0)), conting=direct*s.cont/100, margin=(direct+conting)*s.margin/100;
 const subtotal=direct+conting+margin, tax=subtotal*.16, total=subtotal+tax, complete=costs.every(x=>x.total!=null);
 const payback=complete&&fYear.net>0?total/fYear.net:null;
 let accumulated=-total;
 const cash=[accumulated,...Array.from({length:25},(_,i)=>accumulated+=financial(s.daysY,s.genY,i).net)];
 const maxLoad=Math.max(0,...hours.map(x=>x.load)), maxSolar=Math.max(0,...hours.map(x=>x.solar));
 return {p,v,b,scene,rows,connected,demand,day,month,year,e,required,minimum,baseGen,gen,area,needed,nominal,usable,critical,autonomy,amps,batLimit,batteryChecks,hours,fYear,fMonth,costs,perPanel,direct,conting,margin,subtotal,tax,total,complete,payback,cash,maxLoad,maxSolar};
}
export function optimize(s,r){
 if(!r.minimum) return [];
 const candidates=[], {p,v}=r;
 const available=Math.min(v.mppt||0,3), perInput=Math.min(4,v.inputs??1);
 const layouts=[];
 for(let a=1;a<=perInput;a++) {
   for(let b=0;b<=(available>=2?perInput:0);b++) {
     for(let c=0;c<=(available>=3?perInput:0);c++) {
       if(b>a||c>b)continue;
       layouts.push([a,b,c]);
     }
   }
 }
 if(!available)return [];
 const maxSeries=p.voc&&v.maxV?Math.floor(v.maxV/p.voc):32;
 for(let ns=1;ns<=Math.min(100,maxSeries);ns++) {
   for(const strings of layouts) {
     const count=ns*sum(strings);
     if(count<r.minimum)continue;
     if(p.length!=null&&p.width!=null&&count*p.length*p.width*s.occupancy>s.roof)continue;
     const config=electrical(s,p,v,strings,ns);
     if(config.status!=='Incompatible')candidates.push(config);
   }
 }
 return candidates.sort((a,b)=>Number(b.status==='Compatible')-Number(a.status==='Compatible')||a.count-b.count||a.ns-b.ns);
}
