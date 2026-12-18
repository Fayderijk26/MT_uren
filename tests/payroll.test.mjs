import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ui.js laadt bij het starten de iconen met fetch; in Node lezen we het bestand zelf.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {pilotRoster}=await import('../v2/pilot.js');
const {apply}=await import('../v2/model.js');
const {exportData}=await import('../v2/month.js');

const at=(t,iso)=>t.mock.timers.enable({apis:['Date'],now:new Date(iso)});
const rowOf=(sheet,first)=>sheet.rows.find(r=>r[0]===first);
const close=db=>apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
const person=(db,id)=>db.people.find(p=>p.id===id);
// Persoonsgegevens van Elise zoals Eva ze opslaat, met een ander personeelsnummer.
const elise=(db,staffNumber)=>({...person(db,'elise'),staffNumber});

// November: Elise heeft 16 november 9 uur gewerkt (goedgekeurd) en is 19 november ziek; Eva kiest Wachtdag.
function november(t){
 at(t,'2026-11-26T12:00:00+01:00');
 let db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 db=apply(db,'eva','sick',{id:'elise-2026-11-19'});
 return apply(db,'eva','sickDecide',{id:'elise-2026-11-19',paid:false});
}
// December: Elise krijgt betaald bijzonder verlof op do 10 december; do 17 december is het park dicht en
// wordt doorbetaald. Beide zijn vaste werkdagen van Elise.
function december(t){
 at(t,'2026-11-23T12:00:00+01:00');
 let db=apply(pilotRoster(),'elise','leave',{date:'2026-12-10',type:'bijzonder',special:'rouwverlof'});
 db=apply(db,'eva','decide',{id:db.requests.at(-1).id,accept:true,choices:{},type:'bijzonder',
  special:'rouwverlof',paid:'ja'});
 return apply(db,'eva','setDay',{date:'2026-12-17',status:'closed',paid:'ja'});
}

test('Loonexport: wachtdagen, betaald bijzonder verlof en doorbetaalde dichte dagen in eigen kolommen',t=>{
 const {pay}=exportData(november(t),'2026-11');
 assert.deepEqual(pay.sheets[0].head,['Personeelsnummer','Achternaam en voorletters','Voornaam','Vast of oproep',
  'Percentage','Uren gewerkt','Dagen gewerkt','Ziek doorbetaald (uren)','Wachtdagen','Verlof (uren)',
  'Bijzonder verlof betaald (uren)','Dicht doorbetaald (uren)']);
 assert.deepEqual(rowOf(pay.sheets[0],'1004').slice(5),[{hours:540},1,{hours:0},1,{hours:0},{hours:0},{hours:0}],
  'de wachtdag telt niet als ziek doorbetaald');
});

test('Loonexport december: Elise krijgt 8 uur betaald bijzonder verlof en 8 uur voor de dichte dag',t=>{
 const {pay}=exportData(december(t),'2026-12');
 assert.deepEqual(rowOf(pay.sheets[0],'1004').slice(9),[{hours:0},{hours:480},{hours:480}]);
});

test('Uitgebreide export: ook wachtdagen en doorbetaalde dichte dagen, en het totaal klopt met de kolommen',t=>{
 const {full}=exportData(december(t),'2026-12');
 assert.deepEqual(full.sheets[0].head,['Personeelsnummer','Naam','Contract','Gewerkt','Ziek doorbetaald',
  'Wachtdagen','Verlof','Bijzonder verlof betaald','Dicht doorbetaald','Onbetaald vrij','Overuren ingezet',
  'Totaal','Norm','Verschil','Saldo']);
 const row=rowOf(full.sheets[0],'1004');
 assert.deepEqual(row.slice(5,12),[0,{hours:0},{hours:480},{hours:480},{hours:0},{hours:0},{hours:960}]);
});

test('Afsluiten kan niet zolang een personeelsnummer ontbreekt',t=>{
 let db=november(t);
 db=apply(db,'eva','savePerson',elise(db,' '));
 t.mock.timers.setTime(Date.parse('2026-12-01T09:00:00+01:00'));
 assert.throws(()=>close(db),/Het personeelsnummer ontbreekt bij: Elise B\. Vul het eerst in bij Medewerkers\./);
});

test('Afsluiten kan niet als twee medewerkers hetzelfde personeelsnummer hebben',t=>{
 let db=november(t);
 db=apply(db,'eva','savePerson',elise(db,'1005'));
 t.mock.timers.setTime(Date.parse('2026-12-01T09:00:00+01:00'));
 assert.throws(()=>close(db),/Hetzelfde personeelsnummer \(1005\) bij: Elise B, Isis N\. Pas het eerst aan/);
});

// Een geplande dienst 18:00–20:00 past na de dienst tot 18:00, maar de ingevulde uren beginnen om 17:00.
test('Afsluiten kan niet als goedgekeurde uren van dezelfde persoon overlappen: niets wordt dubbel betaald',t=>{
 const db=november(t);
 db.shifts.push({id:'elise-2026-11-16-avond',date:'2026-11-16',user:'elise',start:'18:00',end:'20:00',area:'Keuken'});
 db.hours['elise-2026-11-16-avond']={start:'17:00',end:'20:00',pause:0,status:'approved',approvedBy:'eva'};
 t.mock.timers.setTime(Date.parse('2026-12-01T09:00:00+01:00'));
 assert.throws(()=>close(db),/Uren overlappen bij: Elise B op 16 november\. Pas ze eerst aan/);
 db.hours['elise-2026-11-16-avond'].start='18:00';
 assert.ok(close(db),'aansluitend of later op dezelfde dag mag wel');
});
