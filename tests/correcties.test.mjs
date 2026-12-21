import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// Gevonden bij het nalopen van de afsluitversies, het weekoverzicht en de mails (21 december).
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,saldo,saldoGaps,monthChanges,viewFor,weekOverview,monthCheck}=await import('../v2/model.js');
const {monthPage,exportData}=await import('../v2/month.js');
const {weekMail,closingMail}=await import('../v2/mails.js');
const {todayPage}=await import('../v2/today.js');

const at=(t,iso)=>t.mock.timers.enable({apis:['Date'],now:new Date(iso)});
const person=(db,id)=>db.people.find(p=>p.id===id);
const url='https://uren.example.nl';
function novemberClosed(t){
 at(t,'2026-12-01T09:00:00+01:00');
 const db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 return apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
}
function corrected(db){
 db=apply(db,'eva','reopenMonth',{month:'2026-11',reason:'Uren van Sylvia vergeten'});
 db=apply(db,'eva','hours',{id:'sylvia-2026-11-17',start:'08:30',end:'18:00',pause:30});
 return apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
}
// November en december afgesloten; daarna wordt november gecorrigeerd met 9 vergeten uren van Sylvia.
function lateCorrection(t){
 const db=novemberClosed(t);
 t.mock.timers.setTime(new Date('2027-01-02T09:00:00+01:00').getTime());
 for(const id of Object.keys(db.hours))if(id.includes('-2026-12-')&&db.hours[id].status==='pending')
  db.hours[id].status='approved';
 return corrected(apply(db,'eva','closeMonth',{month:'2026-12',confirm:true}));
}

test('1. Correctie van november na het afsluiten van december: het verschil wordt zichtbaar gemeld',t=>{
 const db=lateCorrection(t),dec=db.monthVersions.find(v=>v.month==='2026-12');
 const kept=dec.rows.find(r=>r.user==='sylvia').saldoEnd;
 assert.equal(saldo(db,'sylvia')-kept,540,'het actuele saldo telt de 9 uur wel mee');
 assert.deepEqual(saldoGaps(db),{month:'2026-12',rows:[{user:'sylvia',name:'Sylvia',was:kept,now:kept+540}]});
 const eva=person(db,'eva');
 assert.match(monthPage(db,eva,{month:'2026-11'}),
  /Het saldo wijkt daardoor af van de afsluiting van december 2026 bij: Sylvia \(\+9u\)\./);
 assert.match(monthPage(db,eva,{month:'2027-01'}),/Sylvia \(\+9u\)\. Het verschil telt mee in het saldo/);
 assert.match(closingMail(db,'2026-11',url).text,
  /December 2026 was al afgesloten\. Door deze correctie wijkt het saldo bij 1 medewerker af/);
});

test('1. Zonder latere afgesloten maand is er geen saldoverschil te melden',t=>{
 const db=corrected(novemberClosed(t));
 assert.equal(saldoGaps(db),null);
 assert.doesNotMatch(closingMail(db,'2026-11',url).text,/was al afgesloten/);
});

test('2. Medewerkers krijgen de correctiereden en de afsluiter niet; de mail noemt de reden niet',t=>{
 const db=corrected(novemberClosed(t));
 for(const v of viewFor(db,person(db,'isis')).monthVersions){
  assert.equal(v.reason,undefined);
  assert.equal(v.by,undefined);
 }
 assert.equal(viewFor(db,person(db,'eva')).monthVersions[1].reason,'Uren van Sylvia vergeten');
 const m=closingMail(db,'2026-11',url);
 assert.doesNotMatch(m.subject+m.text+m.html,/Uren van Sylvia vergeten/);
 assert.match(m.text,/De reden van de correctie staat in de app\./);
});

test('3. Een ziekmelding die op een besluit wacht, telt mee in het weekoverzicht en de weekmail',t=>{
 at(t,'2026-11-30T09:00:00+01:00');
 const week='2026-11-23';
 let db=pilotRoster();
 db.shifts=db.shifts.filter(s=>s.date>='2026-11-23');db.requests=[];db.extra=[];
 for(const s of db.shifts.filter(s=>s.date<='2026-11-29'))db.hours[s.id]={start:s.start,end:s.end,pause:0,
  status:'approved'};
 assert.equal(weekOverview(db,week).todo,0);
 const id=db.shifts.find(s=>s.date<='2026-11-29'&&s.user==='isis').id;
 delete db.hours[id];
 db=apply(db,'eva','sick',{id});
 const o=weekOverview(db,week);
 assert.deepEqual([o.sick,o.todo],[1,1]);
 assert.equal(monthCheck(db,'2026-11').sick,1);
 const m=weekMail(db,week,url);
 assert.match(m.text,/^Actie nodig: 1 punt\./);
 assert.match(m.text,/Ziek, wacht op besluit: 1/);
 t.mock.timers.setTime(new Date('2026-11-30T09:00:00+01:00').getTime());
 assert.match(todayPage(db,person(db,'eva')),/Weekoverzicht week 48[\s\S]*Ziek, wacht op besluit/);
});

test('4. Alles bijgewerkt maar de maand is nog niet om: de maandcheck zegt vanaf wanneer',t=>{
 at(t,'2026-12-21T09:00:00+01:00');
 const db=pilotRoster();
 db.shifts=db.shifts.filter(s=>!s.date.startsWith('2026-12-'));
 const html=monthPage(db,person(db,'eva'),{month:'2026-12'});
 assert.match(html,/Alle registraties zijn bijgewerkt\. Je kunt deze maand vanaf 31 december afsluiten\./);
 assert.doesNotMatch(html,/de maand kan worden afgesloten/);
});

test('5. Alleen de achternaam gecorrigeerd: het correctieoverzicht toont die wijziging',t=>{
 let db=novemberClosed(t);
 db=apply(db,'eva','reopenMonth',{month:'2026-11',reason:'Achternaam'});
 db=apply(db,'eva','savePerson',{...person(db,'elise'),lastName:'de Boer'});
 db=apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
 assert.deepEqual(monthChanges(db,'2026-11').map(c=>[c.user,c.field,c.was,c.now]),
  [['elise','lastName','Bakker','de Boer']]);
 const sheet=exportData(db,'2026-11').full.sheets.find(s=>s.name==='Verschil met V1');
 assert.deepEqual(sheet.rows,[['1004','Elise B','Achternaam','Bakker','de Boer']]);
 assert.match(closingMail(db,'2026-11',url).text,/Gewijzigde medewerkers: 1/);
});

test('6. De twee downloadknoppen gaan naar de eigen export van die maand en versie',t=>{
 const db=corrected(novemberClosed(t)),links=[...closingMail(db,'2026-11',url).html.matchAll(/href="([^"]+)"/g)];
 assert.deepEqual(links.map(l=>l[1].replaceAll('&amp;','&')),
  [url+'/?maand=2026-11&versie=2&export=loon',url+'/?maand=2026-11&versie=2&export=uitgebreid']);
});
