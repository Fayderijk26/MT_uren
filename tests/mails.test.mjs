import test from 'node:test';
import assert from 'node:assert/strict';

// De mails gebruiken alleen model.js (geen browser), zodat de server ze straks ook kan maken.
const {pilotRoster}=await import('../v2/pilot.js');
const {apply,weekNumber}=await import('../v2/model.js');
const {weekMail,monthDueMail,monthReminderMail,closingMail}=await import('../v2/mails.js');

const at=(t,iso)=>t.mock.timers.enable({apis:['Date'],now:new Date(iso)});
const url='https://uren.example.nl';
// Namen uit de proefdata: die horen nooit in een mail met cijfers over medewerkers.
const names=/Elise|Sylvia|Iris|Isis|Mieke/;
const all=m=>m.subject+'\n'+m.text+'\n'+m.html;
function closed(t){
 at(t,'2026-12-01T09:00:00+01:00');
 const db=apply(pilotRoster(),'eva','approve',{id:'elise-2026-11-16'});
 return apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
}

test('Weeknummer volgens ISO: de week met de eerste donderdag is week 1',()=>{
 assert.deepEqual([weekNumber('2026-11-16'),weekNumber('2026-12-28'),weekNumber('2027-01-04')],[47,53,1]);
});

test('Weekmail op maandag: onderwerp met weeknummer, actie nodig, alleen aantallen en een knop naar de app',t=>{
 at(t,'2026-11-23T08:00:00+01:00');
 const m=weekMail(pilotRoster(),'2026-11-16',url);
 assert.equal(m.key,'week:2026-W47');
 assert.equal(m.subject,'Monkey Town Uithoorn | Weekoverzicht week 47');
 assert.match(m.text,/^Actie nodig: \d+ punten\./);
 assert.match(m.text,/Ingepland: \d+,\d{2} uur\nGewerkt en goedgekeurd: [\d,]+ uur\nVerschil: −?[\d,]+ uur/);
 assert.match(m.html,/<a href="https:\/\/uren\.example\.nl"[^>]*>Open de app<\/a>/);
 assert.doesNotMatch(all(m),names);
});

test('Weekmail zonder werk: er staat duidelijk dat alles in orde is',t=>{
 at(t,'2026-11-23T08:00:00+01:00');
 const db=pilotRoster();
 db.shifts=db.shifts.filter(s=>s.date<'2026-11-16'||s.date>'2026-11-22');db.requests=[];db.extra=[];
 assert.match(weekMail(db,'2026-11-16',url).text,/^Alles in orde, je hoeft niets te doen\./);
});

test('Twee dagen voor het einde van de maand: wat de maandafsluiting nog tegenhoudt, zonder namen',t=>{
 at(t,'2026-11-28T09:00:00+01:00');
 let db=pilotRoster();
 db=apply(db,'eva','savePerson',{...db.people.find(p=>p.id==='elise'),staffNumber:''});
 const m=monthDueMail(db,'2026-11',url);
 assert.equal(m.key,'maand-actie:2026-11');
 assert.equal(m.subject,'Actie nodig | Maandafsluiting november');
 assert.match(m.text,/Te beoordelen: 1/);
 assert.match(m.text,/1 probleem met personeelsnummers of overlappende uren/);
 assert.doesNotMatch(all(m),names,'de namen staan in de app, achter het inloggen');
});

test('Herinnering op de 1e om 09:00 alleen als de maand nog niet is afgesloten',t=>{
 at(t,'2026-12-01T09:00:00+01:00');
 const m=monthReminderMail(pilotRoster(),'2026-11','2026-12-01',url);
 assert.equal(m.key,'maand-herinnering:2026-11:2026-12-01');
 assert.equal(m.subject,'Herinnering | Maand november afsluiten');
 assert.match(m.html,/>Naar de maandafsluiting<\/a>/);
});

test('Is de maand al afgesloten, dan gaat er geen herinnering',t=>{
 assert.equal(monthReminderMail(closed(t),'2026-11','2026-12-01',url),null);
});

test('Na afsluiten: Definitief V1 met totalen, afsluiter en tijd; pas "gearchiveerd" na de controle',t=>{
 const db=closed(t);
 const waiting=closingMail(db,'2026-11',url,null),done=closingMail(db,'2026-11',url,'2026-12-01T09:05:00+01:00');
 assert.equal(done.key,'maand-v1:2026-11');
 assert.equal(done.subject,'Loonadministratie november 2026 | Definitief V1');
 assert.match(done.text,/Aantal medewerkers: 5\nGewerkt: 18,00 uur\nZiek doorbetaald: 0,00 uur\nVerlof: 0,00 uur/);
 assert.match(done.text,/Overige doorbetaalde uren: 0,00 uur\nBewust niet meegeteld: \d+ diensten/);
 assert.match(done.text,/Afgesloten door Eva G\. op 1 december 2026 09:00\./);
 assert.match(done.text,/Gearchiveerd en gecontroleerd op 1 december 2026 09:05\./);
 assert.match(waiting.text,/De archivering is nog niet bevestigd\./);
 assert.match(done.html,/Download de loonadministratie/);
 assert.doesNotMatch(all(done),names);
});

test('Na een correctie: CORRECTIE V2, met de vorige versie en wat er anders is; de reden staat in de app',t=>{
 let db=closed(t);
 db=apply(db,'eva','reopenMonth',{month:'2026-11',reason:'Uren vergeten'});
 db=apply(db,'eva','hours',{id:'sylvia-2026-11-17',start:'08:30',end:'18:00',pause:30});
 db=apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
 const m=closingMail(db,'2026-11',url,'2026-12-01T09:05:00+01:00');
 assert.equal(m.key,'maand-v2:2026-11');
 assert.equal(m.subject,'CORRECTIE loonadministratie november 2026 | V2');
 assert.match(m.text,/^Er bestaat een eerdere versie \(V1 van 1 december 2026 09:00\)\. Deze versie vervangt V1 voor de verwerking\./);
 assert.match(m.text,/De reden van de correctie staat in de app\.\nGewijzigde medewerkers: 1\n/);
 assert.match(m.text,/\nGewerkt: 18,00 → 27,00 uur/);
 assert.doesNotMatch(all(m),names);
});
