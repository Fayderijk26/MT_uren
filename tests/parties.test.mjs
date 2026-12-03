import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ui.js laadt bij het starten de iconen met fetch; in Node lezen we het bestand zelf.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,partyStaff}=await import('../v2/model.js');
const {dialogs}=await import('../v2/dialogs.js');
const {weekPage}=await import('../v2/week.js');
const {calendarPage}=await import('../v2/calendar.js');
const {todayPage}=await import('../v2/today.js');

const person=(db,id)=>db.people.find(p=>p.id===id);
const at=(t,day='2026-11-23')=>t.mock.timers.enable({apis:['Date'],now:new Date(day+'T12:00:00+01:00')});
// Eva vinkt Kan feestjes doen aan bij een paar mensen.
function canParty(db,...ids){
 for(const id of ids)db=apply(db,'eva','savePerson',{...person(db,id),parties:true});
 return db;
}
const saturday='2026-12-12';
const draft=(db,user,area)=>apply(db,'eva','draft',{user,date:saturday,start:'10:00',end:'17:30',area});

test('Eva vinkt bij een medewerker Kan feestjes doen aan',t=>{
 at(t);
 let db=pilotRoster();
 assert.match(dialogs.person(db,person(db,'eva'),'isis').body,/<input type="checkbox" name="parties" value="ja"> Kan feestjes doen/);
 db=canParty(db,'isis');
 assert.equal(person(db,'isis').parties,true);
 assert.match(dialogs.person(db,person(db,'eva'),'isis').body,/name="parties" value="ja" checked/);
 db=apply(db,'eva','savePerson',{...person(db,'isis'),parties:false});
 assert.equal(person(db,'isis').parties,false);
});

test('Iris (leiding) zet 8 feestjes en de lounge op zaterdag; een medewerker kan dat niet',t=>{
 at(t);
 const db=apply(pilotRoster(),'iris','setParties',{date:saturday,count:'8',lounge:'ja'});
 assert.deepEqual(db.parties.map(x=>[x.date,x.count,x.lounge,x.by]),[[saturday,8,true,'iris']]);
 assert.throws(()=>apply(db,'isis','setParties',{date:saturday,count:'3'}),/Alleen de leiding kan feestjes invullen\./);
 assert.throws(()=>apply(db,'eva','setParties',{date:saturday,count:'-1'}),/Vul het aantal feestjes in \(0 of meer\)\./);
 const cleared=apply(db,'eva','setParties',{date:saturday,count:'0'});
 assert.deepEqual(cleared.parties,[]);
 assert.match(dialogs.parties(db,person(db,'iris'),saturday).body,/name="count" type="number" value="8"/);
});

test('Iedereen ziet het aantal feestjes klein onder de datum, zonder "druk"',t=>{
 at(t);
 const db=apply(pilotRoster(),'eva','setParties',{date:saturday,count:'8',lounge:'ja'});
 assert.match(weekPage(db,{day:saturday},true,person(db,'iris')),
  /data-act="parties" data-id="2026-12-12">8 feestjes \+ lounge</);
 const cal=calendarPage(db,person(db,'isis'),{calendarDate:saturday});
 assert.match(cal,/<span class="cal-party">8 feestjes \+ lounge<\/span>/);
 assert.doesNotMatch(cal,/[Dd]ruk/);
 const one=apply(pilotRoster(),'eva','setParties',{date:saturday,count:'1'});
 assert.match(calendarPage(one,person(one,'isis'),{calendarDate:saturday}),/>1 feestje</);
});

test('10 feestjes: minstens 2 feestjesmensen; de leiding telt niet mee. Alleen een waarschuwing',t=>{
 at(t);
 let db=canParty(apply(pilotRoster(),'eva','setParties',{date:saturday,count:'10'}),'isis','elise','sylvia');
 db=draft(draft(db,'isis','Vloer'),'sylvia','Vloer');
 const p=partyStaff(db,saturday);
 assert.deepEqual([p.need,p.staff,p.backup,p.short],[2,['isis'],['sylvia'],true]);
 assert.match(weekPage(db,{day:saturday},false,person(db,'eva')),/Te weinig feestjesmensen: 1 van 2/);
 assert.match(dialogs.pubWeek(db,person(db,'eva'),'2026-12-07').body,
  /Let op: za 12 dec: 10 feestjes, 1 feestjesmedewerker ingepland \(minstens 2 nodig\)\./);
 assert.doesNotThrow(()=>apply(db,'eva','publish',{date:'2026-12-07',weekly:'Fijne week.'}),'niet blokkeren');
 db=draft(db,'elise','Keuken');
 assert.equal(partyStaff(db,saturday).short,false);
 assert.doesNotMatch(weekPage(db,{day:saturday},false,person(db,'eva')),/Te weinig feestjesmensen/);
});

test('De lounge vraagt nog een feestjesmedewerker extra: 8 feestjes + lounge is minstens 3',t=>{
 at(t);
 let db=canParty(apply(pilotRoster(),'eva','setParties',{date:saturday,count:'8',lounge:'ja'}),'isis','elise');
 db=draft(draft(db,'isis','Vloer'),'elise','Keuken');
 assert.deepEqual([partyStaff(db,saturday).need,partyStaff(db,saturday).short],[3,true]);
 const lounge=apply(pilotRoster(),'eva','setParties',{date:saturday,count:'0',lounge:'ja'});
 assert.equal(partyStaff(lounge,saturday).need,1);
});

test('Vandaag ziet de dagleiding hoeveel feestjes er zijn en wie ze kan doen',t=>{
 // Zaterdag 21 november werken Iris (leiding), Elise en Isis.
 at(t,'2026-11-21');
 let db=canParty(apply(pilotRoster(),'iris','setParties',{date:'2026-11-21',count:'10',lounge:'ja'}),
  'isis','elise','iris');
 const html=todayPage(db,person(db,'iris'));
 assert.match(html,/Vandaag 10 feestjes \+ lounge\. Kunnen feestjes doen: Elise B en Isis N\. Leiding kan bijspringen: Iris Z\./);
 assert.doesNotMatch(todayPage(db,person(db,'isis')),/Kunnen feestjes doen/,'alleen voor de leiding');
});
