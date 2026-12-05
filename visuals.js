export const esc = v => String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const formatter=new Intl.NumberFormat('es-MX',{maximumFractionDigits:2});
export const fmt = n => n==null?'—':formatter.format(n);
export const money = n => n==null?'—':new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN'}).format(n);
export const status = s => `<span class="status ${s==='Incompatible'?'bad':s==='Advertencia'?'warning':s==='Pendiente de verificar'?'pending':''}">${esc(s)}</span>`;
export const metrics = rows => rows.map(([l,n,u])=>`<div class="metric"><small>${esc(l)}</small><span>${esc(n)} ${u?`<i>${esc(u)}</i>`:''}</span></div>`).join('');
const paths={
 activity:'M2 12h4l3-7 4 14 3-7h6',box:'m3 7 9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10',list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',chart:'M3 3v18h18M7 16v-4m5 4V8m5 8V5',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',zap:'m13 2-9 12h7l-1 8 10-12h-7z',cpu:'M6 6h12v12H6zm3 3h6v6H9zm-6 0h3m-3 6h3m12-6h3m-3 6h3M9 3v3m6-3v3m-6 12v3m6-3v3',battery:'M2 7h17v10H2zm17 3h3v4h-3m-14-3h7',grid:'M3 3h7v7H3zm11 0h7v7h-7zm0 11h7v7h-7zM3 14h7v7H3z',receipt:'M5 3h14v18l-3-2-4 2-4-2-3 2zm3 5h8m-8 4h8',trend:'m3 17 6-6 4 4 7-9m-6 0h6v6',file:'M5 3h9l5 5v13H5zm9 0v5h5M8 12h8m-8 4h8',map:'m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3zm6-3v17m6-14v17',book:'M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3zm9 2v15'
};
export const icon = key => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[key]||paths.zap}"/></svg>`;
const palette=['#43e993','#95b9ff','#f5b968','#9f97f3','#f286a1','#71d2d4'];
export function lineChart(series,labels,title){
 const flat=series.flatMap(s=>s.data).filter(Number.isFinite), high=Math.max(...flat,1), low=Math.min(...flat,0);
 const xmax=Math.max(1,labels.length-1), x=i=>58+i/xmax*506, y=v=>19+(high-v)/(high-low)*143;
 const grid=Array.from({length:5},(_,i)=>{const v=low+(high-low)*i/4;return `<line x1="58" x2="565" y1="${y(v)}" y2="${y(v)}" stroke="#3e5a4b" opacity=".55"/><text x="51" y="${y(v)+3}" text-anchor="end">${fmt(v)}</text>`;}).join('');
 const ticks=labels.map((l,i)=>i%Math.max(1,Math.ceil(labels.length/9))===0||i===labels.length-1?`<text x="${x(i)}" y="182" text-anchor="middle">${esc(l)}</text>`:'').join('');
 return `<svg class="chart" viewBox="0 0 580 190" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title>${grid}${ticks}${series.map(({data,label},j)=>`<path d="${data.map((v,i)=>`${i?'L':'M'}${x(i)},${y(v)}`).join(' ')}" fill="none" stroke="${palette[j]}" stroke-width="2"/>${data.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="2.6" fill="${palette[j]}"><title>${esc(label)} · ${esc(labels[i])} · ${fmt(v)}</title></circle>`).join('')}`).join('')}</svg>${legend(series.map(s=>s.label))}`;
}
const legend=labels=>`<div class="legend">${labels.map((s,i)=>`<span><i style="background:${palette[i%palette.length]}"></i>${esc(s)}</span>`).join('')}</div>`;
export function bars(rows,title) {
 const max=Math.max(1,...rows.map(x=>x[1]||0));
 return `<div role="group" aria-label="${esc(title)}">${rows.map(([label,value],i)=>`<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;gap:10px;font-size:12px"><span>${esc(label)}</span><span>${fmt(value)}</span></div><svg class="chart" viewBox="0 0 500 7" preserveAspectRatio="none" aria-hidden="true"><rect width="500" height="7" fill="#263a30"/><rect width="${Math.max(0,(value||0)/max*500)}" height="7" fill="${palette[i%palette.length]}"/></svg></div>`).join('')}</div>`;
}
export function donut(rows, total) {
 let used=0;
 const arcs=rows.map((r,i)=>{const len=total?r.e/total*100:0, start=used;used+=len;return `<circle cx="80" cy="65" r="49" fill="none" stroke="${palette[i%palette.length]}" stroke-width="16" pathLength="100" stroke-dasharray="${len} ${100-len}" stroke-dashoffset="${-start}" transform="rotate(-90 80 65)"><title>${esc(r.name)} · ${fmt(len)}%</title></circle>`;});
 return `<svg class="chart" viewBox="0 0 160 132" style="max-height:180px" role="img" aria-label="Distribución porcentual del consumo"><circle cx="80" cy="65" r="49" fill="none" stroke="#253d31" stroke-width="16"/>${arcs.join('')}<text x="80" y="68" text-anchor="middle">${fmt(total)} kWh</text></svg>${legend(rows.map(r=>`${r.name} ${fmt(total?r.e/total*100:0)}%`))}`;
}
export function flow(r,s,animated=true) {
 const peak=r.hours.reduce((a,b)=>a.load>b.load?a:b), arriving=Math.min(peak.load,peak.solar,r.v.ac);
 const storageLimit=Math.min(r.batLimit??0,r.v.bAmps??0)*r.b.v*s.eff/1000;
 const battery=s.scene==='backup'?Math.min(peak.load,r.critical,r.usable*s.soc/100,storageLimit,r.v.ac):0;
 const charge=s.scene==='backup'?0:Math.min(Math.max(0,peak.solar-arriving),r.usable*(1-s.soc/100),storageLimit);
 const grid=s.scene==='backup'?0:Math.max(0,peak.load-arriving);
 const unmet=s.scene==='backup'?Math.max(0,peak.load-battery):0;
 const nodes=[[66,64,'Sol',r.gen?'Irradiación':'Sin irradiación'],[202,64,'Paneles',fmt(r.e.power)+' kWp'],[357,64,'Inversor',r.v.model],[551,64,'Aula',unmet>0?fmt(unmet)+' kW sin respaldo':fmt(peak.load)+' kW demanda'],[357,158,'Baterías',battery?fmt(battery)+' kW respaldo':charge?fmt(charge)+' kW carga':fmt(r.nominal)+' kWh'],[551,158,'Red',s.scene==='backup'?'Aislada':fmt(grid)+' kW apoyo']];
 const edges=[['M121 64H147',r.gen],['M257 64H302',r.gen],['M412 64H496',arriving||battery||grid],[charge?'M357 88V136':'M357 136V88',charge||battery],['M551 136V88',grid]];
 return `<svg class="flow" viewBox="0 0 620 193" role="img" aria-label="Flujo energético simulado"><title>Flujo energético del escenario ${esc(r.scene)}</title>${edges.map(([d,on])=>`<path d="${d}" fill="none" stroke="${on?'#27bc6d':'#3c5649'}" stroke-width="2"/>${animated&&on?`<path class="pulse" d="${d}" fill="none" stroke="#adffd0" stroke-width="2.6"/>`:''}`).join('')}${nodes.map(([x,y,name,reading])=>`<g><rect x="${x-54}" y="${y-23}" width="108" height="46" rx="3" fill="#10291c" stroke="#3b6d51"/><text x="${x}" y="${y-3}" text-anchor="middle">${name}</text><text x="${x}" y="${y+13}" text-anchor="middle" font-size="9">${esc(reading)}</text></g>`).join('')}</svg>`;
}
export function circuit(r) {
 const active=r.e.strings.map((n,i)=>[n,i]).filter(([n])=>n);
 return `<svg class="flow" viewBox="0 0 620 ${Math.max(150,64+active.length*44)}" role="img" aria-label="Diagrama unifilar conceptual"><title>Diagrama unifilar fotovoltaico</title><rect x="452" y="18" width="150" height="${Math.max(100,32+active.length*44)}" fill="#122b21" stroke="#427b60"/><text x="526" y="36" text-anchor="middle">${esc(r.v.model)}</text>${active.map(([n,i],j)=>{const y=63+j*44;return `<rect x="20" y="${y-16}" width="170" height="30" fill="#193a30" stroke="#5dcc95"/><text x="105" y="${y+4}" text-anchor="middle">${n} × cadena de ${r.e.ns}</text><path d="M190 ${y-5}H452m-262 10H452" stroke="#5de29b" fill="none"/><text x="344" y="${y-10}" text-anchor="middle">${fmt(r.e.vmp)} Vmp STC</text><text x="526" y="${y+4}" text-anchor="middle">MPPT ${i+1}</text>`;}).join('')}${active.length?'':'<text x="18" y="65">Sin cadenas conectadas</text>'}</svg>`;
}
export function classroom(r) {
 const pt=(x,y,z=0)=>[235+x*20-y*16,112+x*8+y*9-z*29].join(',');
 const face=(pts,fill,stroke='#335749')=>`<polygon points="${pts.map(p=>pt(...p)).join(' ')}" fill="${fill}" stroke="${stroke}"/>`;
 const cuboid=(x,y,z,w,d,h,top,side)=>face([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],side)+face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],side)+face([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],top);
 const seats=Array.from({length:30},(_,i)=>[2.1+i%6*1.18,2.1+Math.floor(i/6)*1.04]).sort((a,b)=>a[0]+a[1]-b[0]-b[1]).map(([x,y])=>cuboid(x,y,0,.65,.48,.54,'#557a67','#29483b')+cuboid(x,y+.56,0,.39,.32,.35,'#257553','#14392c')).join('');
 const lights=Array.from({length:9},(_,i)=>{const x=2+i%3*3.1,y=1.5+Math.floor(i/3)*2.4;return face([[x,y,3],[x+1.4,y,3],[x+1.4,y+.23,3],[x,y+.23,3]],'#b7ffda','#66eeb1');}).join('');
 const pv=Array.from({length:8},(_,i)=>{const x=12+i%4*1.37,y=.3+Math.floor(i/4)*1.35;return face([[x,y,.65],[x+1.2,y,.65],[x+1.2,y+.95,.4],[x,y+.95,.4]],'#164b55','#69c9bb');}).join('');
 return `<svg class="room" viewBox="90 5 520 295" role="img" aria-label="Modelo isométrico estimado del aula con treinta lugares, nueve luminarias, aire acondicionado y proyector"><title>Aula e instalación conceptual independiente</title>${face([[0,0],[10,0],[10,8],[0,8]],'#172d25')}${face([[0,0],[10,0],[10,0,3],[0,0,3]],'#163b2d')}${face([[0,0],[0,8],[0,8,3],[0,0,3]],'#1b4a37')}${face([[1,0,1],[4,0,1],[4,0,2.5],[1,0,2.5]],'#86adb0')}${seats}${lights}${cuboid(5,1,2.45,1.4,1.04,.22,'#b1cbbd','#729481')}${cuboid(3.9,4,2.44,.63,.5,.18,'#d3e9db','#597b68')}${face([[11,0],[18,0],[18,4],[11,4]],'#193a33')}${pv}${cuboid(12,4.65,0,1.2,.8,1.18,'#8aada9','#33594f')}${cuboid(14,5,0,1.65,.8,.8,'#3b926d','#1a513e')}<path d="M${pt(14,2,.55)} L${pt(12.6,5,.5)} L${pt(14.6,5,.32)} M${pt(12.6,5,.5)} L${pt(10,5,.2)} L${pt(6,5,.55)}" fill="none" stroke="${r.gen?'#5effaa':'#75a891'}" stroke-width="2.5" class="${r.gen?'flowline':''}"/><g fill="#d5ffea" font-size="10" font-family="monospace"><text x="112" y="264">30 LUGARES · 9 LUMINARIAS</text><text x="468" y="257">FV · INVERSOR</text><text x="468" y="272">BANCO LiFePO₄</text></g></svg>`;
}
export function equipment(kind) {
 const content=kind==='panel'?'<path d="M36 26h104l27 59H63zM50 26l28 59m10-59 28 59m8-59 28 59M43 42h104m-96 15h104m-97 14h105"/>':kind==='inv'?'<rect x="66" y="17" width="72" height="76" rx="8"/><rect x="83" y="31" width="38" height="20" rx="2"/><path d="M79 65h45M79 72h45M79 79h45M81 93v8m15-8v8m15-8v8m15-8v8"/>':'<path d="m44 42 26-20h91l-17 20zm0 0v39h100V42m0 39 17-18V22M56 55h18m-9-5v10m20-5h14m13 0h17m-17 10h17"/>';
 return `<svg viewBox="0 0 200 110" role="img" aria-label="Representación conceptual de la categoría"><g fill="#143527" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">${content}</g></svg>`;
}

export function gauge(power, capacity) {
 const ratio=capacity?Math.min(1,power/capacity):0;
 return `<svg class="chart power-gauge" viewBox="0 0 188 115" role="img" aria-label="Demanda simultánea ${fmt(power)} kilovatios, ${fmt(ratio*100)} por ciento del inversor"><path d="M25 93a69 69 0 0 1 138 0" stroke="#275641" stroke-width="9" fill="none"/><path d="M25 93a69 69 0 0 1 138 0" pathLength="100" stroke-dasharray="${ratio*100} 100" stroke="#5effaa" stroke-width="9" fill="none"/><text x="94" y="84" text-anchor="middle" style="font-size:24px">${fmt(power)} kW</text><text x="94" y="103" text-anchor="middle">CA NOMINAL ${fmt(capacity)} kW</text></svg>`;
}
