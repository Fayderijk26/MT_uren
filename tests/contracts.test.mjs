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
const newPerson={name:'Test',role:'employee',contract:'vast',contractHours:24,areas:['Vloer'],staffNumber:'2001'};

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

test('Een saldocorrectie in december verandert de export van november niet',t=>{
 const db=december(t);
 const reset=apply(db,'eva','saldoReset',{user:'elise',reason:'Uitbetaald'});
 assert.deepEqual(exportData(reset,'2026-11'),exportData(db,'2026-11'));
});

test('Een oproepcontract gaat pas op de afgesproken datum in, ook bij verlof en export',t=>{
 const db=december(t);
 const changed=edit(db,{contract:'uren',contractFrom:'2027-01-01'});
 assert.doesNotThrow(()=>apply(changed,'elise','leave',{date:'2026-12-24',type:'verlof'}));
 assert.throws(()=>apply(changed,'elise','leave',{date:'2027-01-04',type:'verlof'}),/vast contract/);
 t.mock.timers.setTime(Date.parse('2027-01-06T12:00Z'));
 assert.deepEqual(exportData(changed,'2026-11'),exportData(db,'2026-11'));
});

test('Eva kan geen uren verbergen die nog beoordeeld moeten worden',t=>{
 december(t);
 assert.throws(()=>edit(pilotRoster(),{tracksHours:false,contractFrom:'2026-11-01'}),/uren/);
});

test('Een latere deactivering haalt geen medewerker zonder diensten uit een afgesloten maand',t=>{
 const db=december(t);
 const closed=apply(db,'eva','closeMonth',{month:'2026-10',confirm:true});
 const next=apply(closed,'eva','setActive',{id:'elise',active:false});
 assert.deepEqual(row(next,'2026-10'),row(closed,'2026-10'));
});

test('Een doorbetaalde sluitingsdag telt ook in het totaal van de uitgebreide export',t=>{
 const db=apply(december(t),'eva','setDay',{date:'2026-12-24',status:'closed',paid:'ja'});
 const sheet=exportData(db,'2026-12').full.sheets[0];
 assert.deepEqual(sheet.rows.find(r=>r[0]==='1004')[sheet.head.indexOf('Totaal')],{hours:480});
});

test('Een wissel in maart verbergt de ingangsdatum van een wijziging in januari niet',async t=>{
 const db=edit(december(t),{contractHours:32,contractFrom:'2027-01-01'});
 const changed=edit(db,{contractHours:28,contractFrom:'2027-03-01'});
 const {peoplePage}=await import('../v2/people.js');
 assert.match(peoplePage(changed,changed.people[0]),/01-01-2027.*32 uur per week.*01-03-2027.*28 uur per week/);
});

test('Eva kan geen contractwijziging plannen na het einde van het dienstverband',t=>{
 const db=december(t);
 assert.throws(()=>edit(db,{employedThrough:'2026-12-30',contractFrom:'2027-01-01',contractHours:36}),
  /dienstverband/);
});

test('De norm tot vandaag rondt pas aan het eind af, ook bij een gebroken maand',t=>{
 const db=save(december(t),{...newPerson,employedFrom:'2026-12-02'});
 const id=db.people.at(-1).id;
 assert.equal(normSoFar(db,id,'2026-12','2026-12-30'),Math.round(6240*29/31));
 const changed=apply(db,'eva','setNorm',{user:id,month:'2026-12',minutes:3000,reason:'Correctie'});
 assert.equal(normSoFar(changed,id,'2026-12','2026-12-16'),1500);
});

test('In een schrikkeljaar telt 29 februari als laatste werkdag mee',t=>{
 const db=save(december(t),{...newPerson,employedFrom:'2028-02-29',employedThrough:'2028-02-29'});
 const id=db.people.at(-1).id;
 assert.equal(row(db,'2028-02',id).norm,Math.round(6240/29));
 assert.equal(normSoFar(db,id,'2028-02','2028-02-28'),0);
});

test('Een even lang dienstverband mag binnen een afgesloten maand niet verschuiven',t=>{
 const base=save(december(t),{...newPerson,employedFrom:'2026-12-05',employedThrough:'2026-12-12'});
 t.mock.timers.setTime(Date.parse('2027-01-03T12:00Z'));
 const db=apply(base,'eva','closeMonth',{month:'2026-12',confirm:true});
 assert.throws(()=>save(db,{...db.people.at(-1),employedFrom:'2026-12-06',employedThrough:'2026-12-13'}),
  /afgesloten/);
});

test('Een contractwijziging gaat standaard pas op de eerste van volgende maand in',t=>{
 const db=december(t);
 assert.match(dialogs.person(db,db.people[0],'elise').body,/name="contractFrom" type="date" value="2027-01-01"/);
 const changed=edit(db,{contractHours:32});
 assert.equal(row(changed,'2026-12').norm,6240);
 assert.equal(row(changed,'2027-01').norm,8320);
});

test('Alleen het telefoonnummer wijzigen: de vraag naar een ingangsdatum blijft verborgen',t=>{
 const db=december(t);
 const body=dialogs.person(db,db.people[0],'elise').body;
 const block=body.match(/<div id="contractdate" hidden>[\s\S]*?<\/div>/);
 assert.ok(block,'het blok met de ingangsdatum is verborgen');
 assert.doesNotMatch(block[0],/required/);
 const saved=edit(db,{phone:'0600000000'});
 assert.equal(saved.people.find(p=>p.id==='elise').contractFrom,undefined);
});

test('Na de overstap naar oproep blijft het opgebouwde saldo zichtbaar',t=>{
 const db=december(t);
 const before=saldo(db,'elise');
 assert.notEqual(before,null);
 const next=edit(db,{contract:'uren',contractFrom:'2027-01-01'});
 t.mock.timers.setTime(Date.parse('2027-01-10T12:00:00+01:00'));
 assert.equal(saldo(next,'elise'),before);
 assert.equal(saldo(next,'isis'),null);
});

test('Een concept op een dichte dag: de melding noemt de dag en de medewerker',t=>{
 const db=apply(december(t),'eva','draft',{user:'elise',date:'2026-12-28',start:'10:00',end:'14:00'});
 db.days.push({date:'2026-12-28',status:'closed'});
 assert.throws(()=>apply(db,'eva','publish',{date:'2026-12-28',weekly:'Fijne week.',confirm:true}),
  /dicht op 28 december\. Plan Elise B op een andere dag\./);
});
