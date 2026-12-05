import test from 'node:test';
import assert from 'node:assert/strict';
import {fresh} from '../js/data.js';
import {calculate,clean,optimize,sum} from '../js/model.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} ≠ ${b}`);
test('Inventario, fotovoltaico y banco del caso inicial',()=>{
 const r=calculate(fresh());
 [3.6,35,1.5,9.75].forEach((e,i)=>near(r.rows[i].e,e));
 for(const [a,b] of [[r.connected,6110],[r.day,49.85],[r.month,1096.70],[r.year,13160.40],[r.minimum,16],[r.e.power,11.68],[r.gen,51.392],[r.nominal,15.36],[r.usable,11.0592],[r.e.cold,419.9],[sum(r.hours.map(h=>h.load)),49.85],[sum(r.hours.map(h=>h.solar)),51.392]])near(a,b);
 assert.equal(r.e.status,'Compatible');
 assert.ok(r.e.hotFloor>175&&r.e.coldCeiling<425);
 assert.equal(r.batteryChecks.at(-2)[1],'Compatible');
 assert.equal(r.batteryChecks.at(-1)[1],'Pendiente de verificar');
 assert.equal(calculate({...fresh(),cold:-10}).e.status,'Pendiente de verificar');
});
test('No aprueba cadenas fuera de límites ni datos pendientes',()=>{
 const s=fresh();
 assert.equal(calculate({...s,mp1:2,mp2:0}).e.status,'Incompatible');
 assert.equal(calculate({...s,ns:11}).e.status,'Incompatible');
 assert.equal(calculate({...s,cold:90,hot:20}).e.status,'Incompatible');
 assert.equal(calculate({...s,pvSpec:{bm:-.30},invSpec:{per:7}}).e.status,'Compatible');
 assert.ok(optimize(s,calculate(s)).length);
});
test('Presupuesto, autoconsumo, compensación y recuperación',()=>{
 const s=fresh(), r=calculate(s);
 const panel=3540.88*16;
 near(r.total,360492.40);
 assert.equal(r.costs[0].source.seller,'TODOSEG');
 assert.equal(calculate({...s,invSpec:{price:100}}).costs[1].source,null);
 near(r.fYear.gross,r.fYear.self*3);
 near(r.fYear.exportIncome,0);
 assert.ok(r.fYear.self<=r.year&&r.fYear.self<=r.fYear.total);
 const pallet=calculate({...s,pallet:true,comp:true,exportRate:1});
 near(pallet.total-r.total,80362.30*1.16-panel);
 near(pallet.fYear.exportIncome,pallet.fYear.surplus);
 assert.equal(calculate({...s,tariff:0}).payback,null);
 assert.equal(calculate({...s,inv:1}).complete,false);
 assert.equal(r.cash.length,26);
 near(calculate({...s,genY:0,om:1200}).fYear.net,-1200);
});
test('Casos límite y normalización de importaciones',()=>{
 const s=clean({...fresh(),hsp:-1,pr:'no',bn:-1,tariff:Infinity,inventory:[{q:-1,w:'abc',h:30,u:2,s:-1},null]});
 const r=calculate(s);
 assert.equal(s.hsp,0);assert.equal(s.pr,.8);assert.equal(s.inventory[0].h,24);
 assert.equal(r.day,0);assert.equal(r.gen,0);assert.equal(r.required,null);assert.equal(r.nominal,0);
 assert.equal(calculate({...fresh(),scene:'night'}).gen,0);
 assert.equal(calculate({...fresh(),scene:'backup',critical:100}).batteryChecks[2][1],'Incompatible');
});
