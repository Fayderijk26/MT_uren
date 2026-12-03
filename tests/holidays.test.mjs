import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// ui.js laadt bij het starten de iconen met fetch; in Node lezen we het bestand zelf.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,ruleFor,holidayNotices}=await import('../v2/model.js');
const {dialogs}=await import('../v2/dialogs.js');
const {weekPage,availability}=await import('../v2/week.js');
const {dayContent,calendarPage}=await import('../v2/calendar.js');
const {todayPage}=await import('../v2/today.js');

const person=(db,id)=>db.people.find(p=>p.id===id);
// Maandag 23 november. De kerstvakantie is van maandag 21 december tot en met zondag 3 januari.
// Isis is oproepkracht (0 uren) en werkt vast op zaterdag. Elise heeft een vast contract (ma, do, za).
const at=(t,day='2026-11-23')=>t.mock.timers.enable({apis:['Date'],now:new Date(day+'T12:00:00+01:00')});
const kerst={kind:'vakantie',name:'Kerstvakantie',from:'2026-12-21',through:'2027-01-03'};
const withKerst=()=>apply(pilotRoster(),'eva','setPeriod',kerst);
const off=(db,date)=>apply(db,'isis','extra',{date,off:true});

test('Eva zet de kerstvakantie en een studiedag in het rooster; iedereen ziet ze',t=>{
 at(t);
 let db=withKerst();
 db=apply(db,'eva','setPeriod',{kind:'studiedag',name:'Studiedag',from:'2026-12-10',through:'2026-12-10'});
 assert.deepEqual(db.periods.map(p=>[p.kind,p.name,p.from,p.through,p.by]),
  [['vakantie','Kerstvakantie','2026-12-21','2027-01-03','eva'],['studiedag','Studiedag','2026-12-10','2026-12-10','eva']]);
 assert.match(weekPage(db,{day:'2026-12-21'},true,person(db,'iris')),/<span class="period vakantie">Kerstvakantie</);
 const cal=calendarPage(db,person(db,'isis'),{calendarDate:'2026-12-10'});
 assert.match(cal,/<span class="cal-period studiedag" title="Studiedag">Studiedag</);
 assert.match(cal,/<span class="cal-period vakantie" title="Kerstvakantie">Kerstvakantie</);
 assert.match(weekPage(db,{day:'2026-12-21'},false,person(db,'eva')),/data-act="periods"/);
 assert.match(dialogs.periods(db,person(db,'eva')).body,/Kerstvakantie · ma 21 dec – zo 3 jan/);
 const removed=apply(db,'eva','setPeriod',{remove:db.periods[1].id});
 assert.deepEqual(removed.periods.map(p=>p.name),['Kerstvakantie']);
});

test('Eva ziet eerst wat al gepland is; wijzigen kan (een dag extra), toevoegen gaat via een knop',t=>{
 at(t);
 let db=withKerst();
 const id=db.periods[0].id;
 let body=dialogs.periods(db,person(db,'eva')).body;
 assert.ok(body.indexOf('Gepland')<body.indexOf('Nieuwe toevoegen'));
 assert.match(body,/data-act="periodEdit" data-id="[^"]+">Wijzigen</);
 assert.match(body,/data-act="reveal" data-id="newperiod">Nieuwe toevoegen</);
 assert.match(body,/<div id="newperiod" hidden>/);
 assert.match(dialogs.periodEdit(db,person(db,'eva'),id).body,/name="through" type="date" value="2027-01-03"/);
 db=apply(db,'eva','setPeriod',{...kerst,id,through:'2027-01-04'});
 assert.deepEqual(db.periods.map(p=>[p.id,p.through]),[[id,'2027-01-04']]);
 assert.throws(()=>apply(db,'eva','setPeriod',{...kerst,id:'weg'}),/Deze periode bestaat niet meer\./);
});

test('Dicht zetten: Eva klikt in het weekrooster op de datum, of kiest de dag bij Vakanties en drukke dagen',t=>{
 at(t);
 let db=pilotRoster();
 const grid=weekPage(db,{day:'2026-12-01'},false,person(db,'eva')).split('weekgrid')[1];
 assert.match(grid,/data-act="dayEdit" data-id="2026-12-01">di 1 dec</);
 assert.doesNotMatch(grid,/>Dag instellen</,'geen losse knop bij elke dag');
 const lead=weekPage(db,{day:'2026-12-01'},true,person(db,'iris')).split('weekgrid')[1];
 assert.match(lead,/data-act="day" data-id="2026-12-01"/,'de leiding bekijkt alleen de dag');
 let body=dialogs.periods(db,person(db,'eva')).body;
 assert.match(body,/data-act="reveal" data-id="newday">Dag dicht of andere tijden</);
 assert.match(body,/<form data-op="dayPick"/);
 db=apply(db,'eva','setDay',{date:'2026-12-01',status:'closed',paid:'ja'});
 body=dialogs.periods(db,person(db,'eva')).body;
 assert.match(body,/<b>Dicht · di 1 dec<\/b>/);
 assert.match(body,/data-act="dayEdit" data-id="2026-12-01">Wijzigen</);
 assert.match(body,/data-act="dayReset" data-id="2026-12-01">Weghalen</);
});

test('Alleen de bedrijfsleider zet vakanties; naam, soort en datums moeten kloppen',t=>{
 at(t);
 const db=pilotRoster();
 assert.throws(()=>apply(db,'iris','setPeriod',kerst),/Alleen de bedrijfsleider zet vakanties en drukke dagen\./);
 assert.throws(()=>apply(db,'eva','setPeriod',{...kerst,name:' '}),/Geef de periode een naam\./);
 assert.throws(()=>apply(db,'eva','setPeriod',{...kerst,kind:'feest'}),/Kies vakantie, feestdag of studiedag\./);
 assert.throws(()=>apply(db,'eva','setPeriod',{...kerst,through:'2026-12-01'}),/Controleer de datums\./);
});

test('Studiedag is alleen een label: de beschikbaarheid verandert niet',t=>{
 at(t);
 const db=apply(pilotRoster(),'eva','setPeriod',{kind:'studiedag',name:'Studiedag',from:'2026-12-08',
  through:'2026-12-08'});
 assert.equal(ruleFor(db,{user:'isis',date:'2026-12-08'}),undefined);
 assert.equal(availability(db,'isis','2026-12-08'),'Onbekend');
});

test('Isis (0 uren) in de vakantie: niets opgegeven is de hele dag beschikbaar, ook op dinsdag',t=>{
 at(t);
 const db=withKerst();
 assert.equal(availability(db,'isis','2026-12-22'),'Vakantie: beschikbaar');
 assert.equal(dayContent(db,'isis','2026-12-22').at(-1).text,'Vakantie: beschikbaar');
 // Eva plant haar in op dinsdag: geen vraag, gewoon een concept.
 const next=apply(db,'eva','draft',{user:'isis',date:'2026-12-22',start:'08:30',end:'17:30',area:'Vloer'});
 assert.equal(next.offers.length,0);
 assert.equal(next.drafts.at(-1).user,'isis');
 // Elise (vast) houdt haar vaste dagen: dinsdag is geen werkdag.
 assert.equal(availability(db,'elise','2026-12-21'),'Hele dag beschikbaar');
});

test('Isis kan per week maximaal 3 hele dagen niet; een deel van de dag telt niet mee',t=>{
 at(t);
 let db=withKerst();
 for(const d of ['2026-12-21','2026-12-22','2026-12-23'])db=off(db,d);
 assert.equal(availability(db,'isis','2026-12-21'),'Niet beschikbaar');
 assert.throws(()=>off(db,'2026-12-24'),/Je hebt deze week al 3 dagen niet beschikbaar opgegeven\. In de vakantie kunnen/);
 db=apply(db,'isis','extra',{date:'2026-12-24',start:'09:00',end:'14:00'});
 assert.equal(availability(db,'isis','2026-12-24'),'Beschikbaar 09:00–14:00');
 assert.deepEqual(db.requests.filter(r=>r.user==='isis'),[],'geen aanvraag nodig');
 // Een nieuwe week: weer 3 dagen.
 db=off(db,'2026-12-28');
 assert.equal(availability(db,'isis','2026-12-28'),'Niet beschikbaar');
 // Haar vaste zaterdag is in de vakantie ook gewoon Niet beschikbaar te zetten (geen vrij-aanvraag).
 assert.doesNotThrow(()=>off(apply(withKerst(),'isis','extra',{date:'2027-01-02',off:true}),'2027-01-01'));
});

test('Na de deadline (3 weken van tevoren) kan Niet beschikbaar niet meer: dan vrij vragen',t=>{
 at(t,'2026-12-01');
 const db=withKerst();
 assert.throws(()=>off(db,'2026-12-22'),/Doorgeven kon tot en met 30 november\. Kun je echt niet\? Vraag dan vrij aan\./);
 assert.throws(()=>apply(db,'isis','extra',{date:'2026-12-22',start:'09:00',end:'14:00'}),/Doorgeven kon/);
 assert.doesNotThrow(()=>apply(db,'isis','extra',{date:'2026-12-22',start:'08:30',end:'17:30'}),
  'de hele dag beschikbaar kan altijd');
 const leave=apply(db,'isis','leave',{date:'2026-12-22',type:'onbetaald'});
 assert.equal(leave.requests.at(-1).status,'pending');
});

test('Goedgekeurd vrij gaat voor: die dagen staan als Vrij en tellen niet mee voor het maximum',t=>{
 at(t,'2026-10-20');
 let db=apply(withKerst(),'isis','leave',{date:'2026-12-24',through:'2026-12-26',type:'onbetaald'});
 assert.equal(db.requests.at(-1).instead,undefined,'geen vraag om een andere dag: vaste dag geldt niet in de vakantie');
 db=apply(db,'eva','decide',{id:db.requests.at(-1).id,accept:true});
 t.mock.timers.setTime(Date.parse('2026-11-23T12:00:00+01:00'));
 const texts=dayContent(db,'isis','2026-12-24').map(i=>i.text);
 assert.ok(!texts.includes('Vakantie: beschikbaar'));
 assert.match(texts.join(' | '),/Vrij · Goedgekeurd/);
 assert.match(availability(db,'isis','2026-12-24'),/^Vrij/);
 for(const d of ['2026-12-21','2026-12-22','2026-12-23'])db=off(db,d);
 assert.match(todayPage(db,person(db,'isis')),/Je hebt al vrij op do 24 dec t\/m za 26 dec\./);
});

test('Vandaag: Isis krijgt 4 weken van tevoren de vraag, Elise een maand van tevoren; Eva niet',t=>{
 at(t,'2026-11-20');
 let db=withKerst();
 assert.deepEqual(holidayNotices(db,'isis'),[]);
 t.mock.timers.setTime(Date.parse('2026-11-23T12:00:00+01:00'));
 const isis=todayPage(db,person(db,'isis'));
 assert.match(isis,/Kerstvakantie: ma 21 dec – zo 3 jan/);
 assert.match(isis,/Geef uiterlijk ma 30 nov door wanneer je niet kunt\. Geef je niets door, dan ben je de hele dag/);
 assert.match(isis,/Je vaste beschikbaarheid geldt in deze weken niet\./);
 assert.match(isis,/Je kunt per week maximaal 3 hele dagen niet beschikbaar opgeven\./);
 const elise=todayPage(db,person(db,'elise'));
 assert.match(elise,/21 dec – zo 3 jan is het Kerstvakantie\. Kun je extra werken\? Geef je extra beschikbaarheid op\./);
 assert.doesNotMatch(todayPage(db,person(db,'eva')),/Kerstvakantie/);
 t.mock.timers.setTime(Date.parse('2026-12-01T12:00:00+01:00'));
 assert.doesNotMatch(todayPage(db,person(db,'isis')),/Geef uiterlijk/,'na de deadline geen vraag meer');
});

test('Isis tikt een vakantiedag aan: eerst de vraag of ze een deel van de dag kan',t=>{
 at(t);
 let db=withKerst();
 let body=dialogs.calendarDay(db,person(db,'isis'),'2026-12-22').body;
 assert.match(body,/Het is vakantie: we kunnen alle handjes goed gebruiken! Kun je misschien een deel van de dag\?/);
 assert.match(body,/class="primary" data-act="reveal" data-id="partday">Ik kan een deel van de dag</);
 assert.match(body,/class="secondary" data-act="holidayOff" data-id="2026-12-22">Ik kan de hele dag niet</);
 assert.match(body,/Je kunt deze week nog 3 hele dagen niet beschikbaar opgeven\./);
 for(const d of ['2026-12-21','2026-12-23','2026-12-24'])db=off(db,d);
 body=dialogs.calendarDay(db,person(db,'isis'),'2026-12-22').body;
 assert.match(body,/Je hebt deze week al 3 dagen niet beschikbaar opgegeven\. In de vakantie kunnen we alle handjes/);
 assert.match(body,/data-act="leave" data-id="2026-12-22">Vrij vragen</);
 assert.doesNotMatch(body,/holidayOff/);
});

test('Concept uit vaste beschikbaarheid slaat Isis in de vakantie over; Eva ziet een overzicht',t=>{
 at(t);
 let db=off(withKerst(),'2026-12-22');
 db=apply(db,'isis','extra',{date:'2026-12-23',start:'09:00',end:'14:00'});
 const planned=apply(db,'eva','planFromRules',{week:'2026-12-21'});
 assert.ok(!planned.drafts.some(d=>d.user==='isis'));
 assert.ok(planned.drafts.some(d=>d.user==='elise'&&d.date==='2026-12-21'));
 const html=weekPage(db,{day:'2026-12-21'},false,person(db,'eva'));
 assert.match(html,/Kerstvakantie: oproepkrachten/);
 assert.match(html,/di 22 dec<\/b><small>Beschikbaar: geen · Niet: Isis N/);
 assert.match(html,/wo 23 dec<\/b><small>Beschikbaar: Isis N \(09:00–14:00\)/);
 assert.match(html,/ma 21 dec<\/b><small>Beschikbaar: Isis N/);
 assert.doesNotMatch(weekPage(db,{day:'2026-12-21'},true,person(db,'iris')),/oproepkrachten/,'alleen de bedrijfsleider');
});

test('Vakantiedag na de deadline: Beschikbaarheid opgeven is de groene knop, Vrij vragen de kleinere',t=>{
 at(t,'2026-12-03');
 const db=withKerst(),body=dialogs.calendarDay(db,person(db,'isis'),'2026-12-25').body;
 assert.match(body,/<div class="vactions dayactions"><button type="button" class="primary" data-act="extra" data-id="2026-12-25">Beschikbaarheid opgeven<\/button><button type="button" class="secondary" data-act="leave"/);
 const normal=dialogs.calendarDay(db,person(db,'isis'),'2026-12-10').body;
 assert.match(normal,/class="secondary" data-act="leave" data-id="2026-12-10">Vrij vragen<\/button><button type="button" class="secondary" data-act="extra"/);
});
