import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ui.js laadt bij het starten de iconen met fetch; in Node lezen we het bestand zelf.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});

// Controles vóór livegang (plan livegang 7): jaarwisseling, uit dienst, schrikkeljaar, zomer- en wintertijd.
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,saldo,vacationLeft,monthSummary,monthVersion,today,dayOf,add,lastDay,weekNumber,fullMoment,
 mayCloseMonth}=await import('../v2/model.js');
const {exportData}=await import('../v2/month.js');

const at=(t,iso)=>t.mock.timers.enable({apis:['Date'],now:new Date(iso)});
const person=(db,id)=>db.people.find(p=>p.id===id);
const close=(db,month)=>apply(db,'eva','closeMonth',{month,confirm:true});
const newPerson={name:'Test',role:'employee',contract:'vast',contractHours:24,areas:['Vloer'],staffNumber:'2001'};
const rowOf=(db,month,user)=>monthSummary(db,month).find(r=>r.user===user);

test('Jaarwisseling: op 1 januari komen de vakantiedagen van het nieuwe jaar erbij',t=>{
 at(t,'2026-12-31T12:00:00+01:00');
 const before=vacationLeft(pilotRoster(),'elise');
 t.mock.timers.setTime(Date.parse('2027-01-01T00:05:00+01:00'));
 assert.equal(vacationLeft(pilotRoster(),'elise'),before+person(pilotRoster(),'elise').vacationDays);
});

test('Jaarwisseling: december afsluiten in januari legt de vakantiedagen van eind december vast',t=>{
 at(t,'2027-01-02T09:00:00+01:00');
 let db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 db=close(close(db,'2026-11'),'2026-12');
 const elise=monthVersion(db,'2026-12').rows.find(r=>r.user==='elise');
 assert.equal(elise.vacationEnd,vacationLeft(db,'elise','approved','2026-12-31'));
 assert.equal(vacationLeft(db,'elise')-elise.vacationEnd,person(db,'elise').vacationDays,'2027 komt er pas daarna bij');
});

test('Jaarwisseling: het saldo plus- en minuren gaat mee naar het nieuwe jaar',t=>{
 at(t,'2027-01-02T09:00:00+01:00');
 let db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 db=close(close(db,'2026-11'),'2026-12');
 const [nov,dec]=['2026-11','2026-12'].map(m=>monthVersion(db,m).rows.find(r=>r.user==='elise'));
 assert.equal(dec.saldoStart,nov.saldoEnd);
 assert.equal(saldo(db,'elise'),nov.diff+dec.diff);
});

test('Uit dienst halverwege de maand: norm naar verhouding, daarna niet meer in het overzicht',t=>{
 at(t,'2026-11-10T12:00:00+01:00');
 let db=apply(pilotRoster(),'eva','savePerson',{...newPerson,employedFrom:'2026-11-01',employedThrough:'2026-11-15'});
 const id=db.people.at(-1).id,full=apply(pilotRoster(),'eva','savePerson',{...newPerson,
  employedFrom:'2026-11-01'}),fullId=full.people.at(-1).id;
 assert.equal(rowOf(db,'2026-11',id).norm,Math.round(rowOf(full,'2026-11',fullId).norm*15/30));
 assert.equal(rowOf(db,'2026-12',id),undefined);
});

test('Uit dienst en op inactief: de afgesloten maand en het saldo blijven zoals ze waren',t=>{
 at(t,'2026-12-01T09:00:00+01:00');
 let db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 db=close(db,'2026-11');
 const before=exportData(db,'2026-11'),own=saldo(db,'elise');
 db=apply(db,'eva','savePerson',{...person(db,'elise'),active:false});
 assert.deepEqual(exportData(db,'2026-11'),before);
 assert.equal(saldo(db,'elise'),own);
});

test('Schrikkeljaar: februari 2028 heeft 29 dagen en kan pas op de 29e dicht',()=>{
 assert.deepEqual([lastDay('2027-02'),lastDay('2028-02'),lastDay('2100-02')],['2027-02-28','2028-02-29','2100-02-28']);
 const eva=pilotRoster().people.find(p=>p.id==='eva');
 assert.equal(mayCloseMonth(pilotRoster(),eva,'2028-02','2028-02-28'),false);
 assert.equal(mayCloseMonth(pilotRoster(),eva,'2028-02','2028-02-29'),true);
});

test('Zomertijd (28 maart 2027) en wintertijd (31 oktober 2027): datums en tijden blijven Nederlands',t=>{
 assert.deepEqual([add('2027-03-27',1),add('2027-03-28',1),add('2027-10-30',1),add('2027-10-31',1)],
  ['2027-03-28','2027-03-29','2027-10-31','2027-11-01']);
 assert.equal(dayOf('2027-03-28T22:30:00Z'),'2027-03-29','00:30 zomertijd is al de volgende dag');
 assert.equal(dayOf('2027-10-30T22:30:00Z'),'2027-10-31','00:30 zomertijd, de nacht van de klokwissel');
 assert.equal(dayOf('2027-10-31T22:30:00Z'),'2027-10-31','23:30 wintertijd is nog dezelfde dag');
 assert.equal(fullMoment('2027-03-28T01:30:00Z'),'28 maart 2027 03:30');
 assert.equal(fullMoment('2027-10-31T01:30:00Z'),'31 oktober 2027 02:30');
 assert.deepEqual([weekNumber('2027-03-29'),weekNumber('2027-11-01')],[13,44]);
 at(t,'2027-03-28T23:30:00Z');
 assert.equal(today(),'2027-03-29');
});
