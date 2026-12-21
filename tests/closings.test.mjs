import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ui.js laadt bij het starten de iconen met fetch; in Node lezen we het bestand zelf.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,saldo,monthChanges,viewFor,fileClosing}=await import('../v2/model.js');
const {exportData,monthPage}=await import('../v2/month.js');

const at=(t,iso)=>t.mock.timers.enable({apis:['Date'],now:new Date(iso)});
const person=(db,id)=>db.people.find(p=>p.id===id);
const rowOf=(sheet,first)=>sheet.rows.find(r=>r[0]===first);
// 1 december: Eva keurt de uren van Elise van 16 november goed en sluit november af.
function closed(t){
 at(t,'2026-12-01T09:00:00+01:00');
 const db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 return apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
}
const version=(db,n)=>db.monthVersions.find(v=>v.month==='2026-11'&&v.version===n);

test('Eva sluit november af: de app legt versie 1 vast met wie, wanneer, saldi en vakantiedagen',t=>{
 const db=closed(t),v1=version(db,1);
 assert.deepEqual([v1.by,v1.at.slice(0,10),v1.reason],['eva','2026-12-01','']);
 assert.equal(db.closedMonths[0].version,1);
 const elise=v1.rows.find(r=>r.user==='elise');
 assert.deepEqual([elise.staffNumber,elise.lastName,elise.contract,elise.saldoStart],['1004','Bakker','vast',0]);
 assert.equal(elise.saldoEnd,elise.diff,'saldo einde november = begin + verschil');
 assert.deepEqual([elise.vacationStart,elise.vacationEnd],[16,16]);
 assert.ok(v1.shifts.some(s=>s.date==='2026-11-16'&&s.user==='elise'&&s.net===540));
 assert.ok(v1.skipped.some(s=>s.user==='sylvia'&&s.date==='2026-11-17'),'bewust niet meegeteld');
});

test('Na afsluiten wijzigt Eva personeelsnummer en achternaam van Elise: de export van november blijft gelijk',t=>{
 const db=closed(t),before=exportData(db,'2026-11');
 const after=apply(db,'eva','savePerson',{...person(db,'elise'),staffNumber:'2001',lastName:'de Boer'});
 assert.deepEqual(exportData(after,'2026-11'),before);
 assert.deepEqual(rowOf(before.pay.sheets[0],'1004').slice(0,3),['1004','Bakker, E.','Elise']);
 assert.deepEqual(before.pay.metadata,{revision:1,closed:true,closedBy:'Eva G.',closedAt:'1 december 2026 09:00',
  reason:''},'het Excel-bestand vermeldt de versie en wie wanneer afsloot');
});

test('Verandert later een berekening, dan blijven export en saldo van een afgesloten maand gelijk',t=>{
 const db=closed(t),before=exportData(db,'2026-11'),own=saldo(db,'elise');
 db.hours['elise-2026-11-16'].end='12:00';
 assert.deepEqual(exportData(db,'2026-11'),before);
 assert.equal(saldo(db,'elise'),own);
});

test('Eva heropent november en sluit opnieuw af: V1 blijft bewaard, V2 toont het verschil',t=>{
 let db=closed(t);
 const v1=structuredClone(version(db,1));
 db=apply(db,'eva','reopenMonth',{month:'2026-11',reason:'Uren van Sylvia vergeten'});
 db=apply(db,'eva','hours',{id:'sylvia-2026-11-17',start:'08:30',end:'18:00',pause:30});
 db=apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
 assert.deepEqual(version(db,1),v1,'versie 1 is niet veranderd');
 assert.deepEqual([version(db,2).reason,db.closedMonths[0].version],['Uren van Sylvia vergeten',2]);
 assert.deepEqual(monthChanges(db,'2026-11').filter(c=>c.user==='sylvia').map(c=>[c.field,c.was,c.now]),
  [['approved',0,540],['days',0,1],['diff',-8320,-7780],['saldoEnd',-8320,-7780]],
  'Sylvia heeft een vast contract: ook het verschil en het saldo');
 const {pay,full}=exportData(db,'2026-11');
 assert.deepEqual([pay.metadata.revision,pay.metadata.reason],[2,'Uren van Sylvia vergeten']);
 const diff=full.sheets.find(s=>s.name==='Verschil met V1');
 assert.deepEqual(diff.head,['Personeelsnummer','Naam','Wat','Was','Nu']);
 assert.deepEqual(diff.rows.find(r=>r[2]==='Gewerkt'),['1003','Sylvia','Gewerkt',{hours:0},{hours:540}]);
 const html=monthPage(db,person(db,'eva'),{month:'2026-11'});
 assert.match(html,/Versie 2 · gecorrigeerd: Uren van Sylvia vergeten/);
});

test('In de gedeelde versie krijgt Elise alleen haar eigen regels van een afsluitversie',t=>{
 const db=closed(t),v=viewFor(db,person(db,'elise')).monthVersions[0];
 assert.deepEqual([...new Set([...v.rows,...v.shifts,...v.skipped].map(r=>r.user))],['elise']);
 assert.equal(saldo(viewFor(db,person(db,'elise')),'elise'),saldo(db,'elise'));
});

test('Oudere gegevens met een afgesloten maand zonder versie krijgen er bij het laden een',t=>{
 at(t,'2026-12-01T09:00:00+01:00');
 const db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 db.closedMonths.push({month:'2026-11',staff:['elise'],by:'eva',at:'2026-12-01T08:00:00.000Z'});
 fileClosing(db,db.closedMonths[0]);
 assert.deepEqual([version(db,1).by,version(db,1).rows.map(r=>r.user)],['eva',['elise']]);
});

test('Het maandoverzicht van een afgesloten maand toont de cijfers uit de afsluitversie',t=>{
 const db=closed(t);
 db.hours['elise-2026-11-16'].end='12:00';
 db.people.find(p=>p.id==='elise').name='Elise Nieuw';
 const html=monthPage(db,person(db,'eva'),{month:'2026-11'});
 assert.match(html,/<td>Elise B<\/td><td>9u<\/td>/,'naam en uren zoals bij afsluiten');
 assert.doesNotMatch(html,/Elise Nieuw/);
 assert.match(html,/Niet meegeteld \(\d+\)/);
 assert.doesNotMatch(html,/Nog open|data-act="entry"/,'na afsluiten geen knoppen om uren in te vullen');
});

test('Een open maand zonder versie: het Excel-bestand zegt voorlopig, zonder afsluiter',t=>{
 at(t,'2026-11-26T12:00:00+01:00');
 assert.deepEqual(exportData(pilotRoster(),'2026-11').pay.metadata,
  {revision:0,closed:false,closedBy:'',closedAt:'',reason:''});
});
