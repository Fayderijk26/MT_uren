import test from 'node:test';
import assert from 'node:assert/strict';

// Gegevensversie (plan livegang 2.4): oudere gegevens, en straks een oude back-up, worden bij het laden omgezet.
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,migrate,SCHEMA}=await import('../v2/model.js');

const at=(t,iso)=>t.mock.timers.enable({apis:['Date'],now:new Date(iso)});
// Gegevens zoals een oudere versie van de app ze opsloeg: zonder nieuwe lijsten en zonder versie.
function old(){
 const db=pilotRoster();
 for(const k of ['monthVersions','monthReopens','saldoCorrections','parties','periods'])delete db[k];
 delete db.schemaVersion;
 return db;
}

test('Nieuwe gegevens hebben meteen de huidige gegevensversie',()=>{
 assert.equal(pilotRoster().schemaVersion,SCHEMA);
});

test('Oudere gegevens: ontbrekende lijsten komen erbij en de gegevensversie wordt gezet',()=>{
 const db=migrate(old());
 assert.deepEqual([db.monthVersions,db.monthReopens,db.saldoCorrections,db.parties,db.periods],[[],[],[],[],[]]);
 assert.equal(db.schemaVersion,SCHEMA);
});

test('Een afgesloten maand zonder afsluitversie krijgt bij het omzetten versie 1',t=>{
 at(t,'2026-12-01T09:00:00+01:00');
 const db=old();
 db.closedMonths.push({month:'2026-11',staff:['elise'],by:'eva',at:'2026-12-01T08:00:00.000Z'});
 const next=migrate(db);
 assert.deepEqual([next.closedMonths[0].version,next.monthVersions.length],[1,1]);
});

test('Twee keer omzetten verandert niets meer',t=>{
 at(t,'2026-12-01T09:00:00+01:00');
 const once=migrate(apply(old(),'eva','approve',{id:'elise-2026-11-16'}));
 assert.deepEqual(migrate(structuredClone(once)),once);
});

test('Gegevens van een nieuwere versie van de app worden niet gebruikt',()=>{
 const db=pilotRoster();
 db.schemaVersion=SCHEMA+1;
 assert.throws(()=>migrate(db),/nieuwere versie van de app\. Vernieuw de pagina\./);
});
