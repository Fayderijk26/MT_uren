import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ui.js laadt bij het starten de iconen met fetch; in Node lezen we het bestand zelf.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,toiletList}=await import('../v2/model.js');
const {todayPage}=await import('../v2/today.js');

const person=(db,id)=>db.people.find(p=>p.id===id);
const at=(t,day)=>t.mock.timers.enable({apis:['Date'],now:new Date(day+'T12:00:00+01:00')});
const shift=(user,date,start,end,area='Vloer')=>({id:user+'-'+date,user,date,start,end,area});
const names=(db,list)=>list.map(r=>r.time+' '+(r.user?person(db,r.user).name:'-'));
// Zaterdag 28 en zondag 29 november. Elise staat in de keuken; Sylvia werkt zaterdag alleen tot 12:00.
function weekend(){
 const db=pilotRoster();
 db.shifts=[shift('eva','2026-11-28','08:30','18:00'),shift('iris','2026-11-28','08:30','18:00'),
  shift('sylvia','2026-11-28','08:30','12:00'),shift('isis','2026-11-28','10:00','18:00'),
  shift('elise','2026-11-28','08:30','18:00','Keuken')];
 for(const u of ['eva','iris','sylvia','isis'])db.shifts.push(shift(u,'2026-11-29','08:30','18:00'));
 db.shifts.push(shift('elise','2026-11-29','08:30','18:00','Keuken'));
 return db;
}

test('Zaterdag: drie toiletrondes (11, 13 en 15 uur), drie verschillende mensen die dan werken, niemand uit de keuken',t=>{
 at(t,'2026-11-28');
 const db=weekend();
 assert.deepEqual(names(db,toiletList(db,'2026-11-28')),['11:00 Eva G.','13:00 Iris Z','15:00 Isis N']);
});

test('Zondag: wie de afgelopen maand het minst op de lijst stond, is eerst aan de beurt',t=>{
 at(t,'2026-11-29');
 const db=weekend();
 assert.deepEqual(names(db,toiletList(db,'2026-11-29')),['11:00 Sylvia','13:00 Eva G.','15:00 Iris Z']);
});

test('Doordeweeks geen toiletlijst; in een vakantie wel. Werkt er niemand op de vloer, dan staat er niemand',t=>{
 at(t,'2026-11-23');
 let db=pilotRoster();
 assert.equal(toiletList(db,'2026-11-26'),null);
 db=apply(db,'eva','setPeriod',{kind:'vakantie',name:'Kerstvakantie',from:'2026-12-21',through:'2027-01-03'});
 db.shifts.push(shift('isis','2026-12-22','12:00','18:00'));
 assert.deepEqual(names(db,toiletList(db,'2026-12-22')),['11:00 -','13:00 Isis N','15:00 Isis N']);
});

test('Alleen de dagleiding (en de bedrijfsleider) ziet de toiletlijst op Vandaag',t=>{
 at(t,'2026-11-28');
 const db=weekend();
 const iris=todayPage(db,person(db,'iris'));
 assert.match(iris,/Toiletrondes/);
 assert.match(iris,/<b>11:00<\/b><small>Eva G\.<\/small>/);
 assert.match(todayPage(db,person(db,'eva')),/Toiletrondes/);
 assert.doesNotMatch(todayPage(db,person(db,'isis')),/Toiletrondes/);
});
