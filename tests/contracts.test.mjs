import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pilotRoster} from '../v2/pilot.js';
import {apply,monthSummary,normSoFar,saldo} from '../v2/model.js';
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {dialogs}=await import('../v2/dialogs.js');
const {exportData}=await import('../v2/month.js');

function december(t){
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-18T12:00:00+01:00')});
 const db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 return apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
}
const row=(db,month,user='elise')=>monthSummary(db,month).find(r=>r.user===user);
const save=(db,data)=>apply(db,'eva','savePerson',data);
const edit=(db,data)=>save(db,{...db.people.find(p=>p.id==='elise'),...data});
const newPerson={name:'Test',role:'employee',contract:'vast',contractHours:24,areas:['Vloer']};

test('Nieuwe collega begint zonder oude minuren en krijgt alleen een norm voor de dagen in dienst',t=>{
 const db=save(december(t),{...newPerson,employedFrom:'2026-12-16',employedThrough:'2026-12-25'});
 const id=db.people.at(-1).id;
 assert.equal(row(db,'2026-11',id),undefined);
 assert.equal(saldo(db,id),0);
 assert.equal(row(db,'2026-12',id).norm,Math.round(6240*10/31));
 assert.equal(normSoFar(db,id,'2026-12'),Math.round(6240*3/31));
 assert.equal(row(db,'2027-01',id),undefined);
 assert.throws(()=>apply(db,'eva','draft',{user:id,date:'2026-12-26',start:'10:00',end:'13:00'}),/dienstverband/);
});

test('Eva ziet de waarschuwing en kan het contract alleen per eerste van een open maand wijzigen',t=>{
 const db=december(t);
 assert.match(dialogs.person(db,db.people[0],'elise').body,/Let op.*eerste dag/);
 assert.throws(()=>edit(db,{contractHours:32,contractFrom:'2026-12-02'}),/eerste dag/);
 assert.throws(()=>edit(db,{contractHours:32,contractFrom:'2026-11-01'}),/afgesloten/);
 assert.throws(()=>edit(db,{employedThrough:'2026-11-25'}),/afgesloten/);
 assert.throws(()=>save(db,{...newPerson,employedFrom:'2026-02-31'}),/datum/);
});

test('Ander contract en stoppen met uren bijhouden laten oude saldi en beide exports intact',t=>{
 const db=december(t);
 const changed=edit(db,{contractHours:32,contractFrom:'2027-01-01'});
 assert.equal(row(changed,'2026-12').norm,6240);
 assert.equal(row(changed,'2027-01').norm,8320);
 const next=edit(changed,{contract:'uren',contractFrom:'2027-02-01'});
 assert.equal(row(next,'2027-02').norm,null);
 const off=edit(next,{tracksHours:false,contractFrom:'2027-03-01'});
 assert.equal(row(off,'2027-03'),undefined);
 assert.equal(row(off,'2027-01').norm,8320);
 assert.equal(saldo(off,'elise'),saldo(db,'elise'));
 assert.deepEqual(exportData(off,'2026-11'),exportData(db,'2026-11'));
});
