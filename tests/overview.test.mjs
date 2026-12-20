import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ui.js laadt bij het starten de iconen met fetch; in Node lezen we het bestand zelf.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,weekOverview,monthCheck,net}=await import('../v2/model.js');
const {todayPage}=await import('../v2/today.js');
const {monthPage}=await import('../v2/month.js');

const at=(t,iso)=>t.mock.timers.enable({apis:['Date'],now:new Date(iso)});
const person=(db,id)=>db.people.find(p=>p.id===id);
// Maandag 23 november 09:00. Het overzicht gaat over de week van maandag 16 tot en met zondag 22 november (week 47).
const week='2026-11-16';
const monday=t=>at(t,'2026-11-23T09:00:00+01:00');
// Een geplande dienst van Elise erbij, buiten haar andere diensten.
const extraShift=(db,id,date,sick)=>db.shifts.push({id,date,user:'elise',start:'08:30',end:'12:30',area:'Keuken',
 ...(sick?{sick:{by:'eva',at:date+'T08:00:00.000Z'}}:{})});

test('Weekoverzicht: goedkeuren telt bij gewerkt en goedgekeurd en gaat van Te beoordelen af',t=>{
 monday(t);
 const db=pilotRoster(),before=weekOverview(db,week);
 assert.equal(before.diff,before.approved-before.planned);
 const after=weekOverview(apply(db,'eva','approve',{id:'elise-2026-11-16'}),week);
 assert.equal(after.approved-before.approved,net(db.hours['elise-2026-11-16']));
 assert.equal(after.pending,before.pending-1);
 assert.equal(after.planned,before.planned,'ingepland verandert niet');
});

test('Weekoverzicht: ontbrekende uren, aanpassing gevraagd en open aanvragen tellen als actie',t=>{
 monday(t);
 let db=pilotRoster();
 const before=weekOverview(db,week);
 assert.ok(before.missing>=1,'Sylvia heeft 17 november nog niet ingevuld');
 db=apply(db,'sylvia','hours',{id:'sylvia-2026-11-17',start:'08:30',end:'18:00',pause:30});
 db=apply(db,'eva','return',{id:'elise-2026-11-16',reason:'Klopt de pauze?'});
 db=apply(db,'elise','leave',{date:'2026-12-10',type:'verlof'});
 const after=weekOverview(db,week);
 assert.deepEqual([after.missing,after.returned,after.requests],
  [before.missing-1,before.returned+1,before.requests+1]);
 assert.equal(after.todo,after.missing+after.pending+after.returned+after.requests);
});

// Elise vult haar uren van zaterdag 21 november (gepland 10:00–18:00) in tot een andere eindtijd; Eva keurt goed.
function worked(db,end){
 db=apply(db,'elise','hours',{id:'elise-2026-11-21',start:'10:00',end,pause:30});
 return apply(db,'eva','approve',{id:'elise-2026-11-21'});
}
test('Afwijkingen: meer dan 1 uur anders dan het rooster, niet ingepland gewerkt, vaker dan 2 keer ziek',t=>{
 monday(t);
 let db=pilotRoster();
 const before=weekOverview(db,week).deviations;
 db=worked(db,'19:15');
 db=apply(db,'isis','unplanned',{date:'2026-11-20',start:'09:00',end:'12:00',pause:0,area:'Vloer'});
 for(const d of ['2026-11-02','2026-11-03','2026-11-04'])extraShift(db,'elise-ziek-'+d,d,true);
 const after=weekOverview(db,week).deviations;
 assert.deepEqual([after.times-before.times,after.unplanned-before.unplanned,after.sickOften-before.sickOften],[1,1,1]);
 assert.equal(weekOverview(worked(pilotRoster(),'19:00'),week).deviations.times,before.times,
  'precies 1 uur later: telt niet');
});

test('Eva ziet op Vandaag het weekoverzicht van vorige week; Elise niet',t=>{
 monday(t);
 const db=pilotRoster();
 assert.match(todayPage(db,person(db,'eva')),/Weekoverzicht week 47[\s\S]*Actie nodig/);
 assert.doesNotMatch(todayPage(db,person(db,'elise')),/Weekoverzicht/);
});

test('Is er niets te doen, dan staat er dat alles in orde is',t=>{
 monday(t);
 const db=pilotRoster();
 db.shifts=db.shifts.filter(s=>s.date<week||s.date>'2026-11-22');db.requests=[];db.extra=[];
 assert.equal(weekOverview(db,week).todo,0);
 assert.match(todayPage(db,person(db,'eva')),/Alles in orde, je hoeft niets te doen\./);
});

test('Maandcheck: Eva ziet wat het afsluiten nog tegenhoudt, ook een ontbrekend personeelsnummer',t=>{
 at(t,'2026-12-01T09:00:00+01:00');
 let db=pilotRoster();
 const before=monthCheck(db,'2026-11');
 assert.ok(before.pending>=1&&before.missing>=1);
 db=apply(db,'eva','savePerson',{...person(db,'elise'),staffNumber:''});
 const after=monthCheck(db,'2026-11');
 assert.equal(after.problems.length,before.problems.length+1);
 assert.equal(after.todo,after.missing+after.pending+after.returned+after.sick+after.problems.length);
 const html=monthPage(db,person(db,'eva'),{month:'2026-11'});
 assert.match(html,/Maandcheck[\s\S]*Het personeelsnummer ontbreekt bij: Elise B/);
});

test('Staat er uit een eerdere week nog iets open, dan is het niet "alles in orde"',t=>{
 at(t,'2026-11-30T09:00:00+01:00');
 const db=pilotRoster();
 db.shifts=db.shifts.filter(s=>s.date<'2026-11-23'||s.date>'2026-11-29');db.requests=[];db.extra=[];
 const o=weekOverview(db,'2026-11-23');
 assert.ok(o.older>=1,'Sylvia heeft 17 november nog niet ingevuld');
 assert.equal(o.todo,o.older);
 assert.match(todayPage(db,person(db,'eva')),/Actie nodig[\s\S]*Nog open uit eerdere weken/);
});
