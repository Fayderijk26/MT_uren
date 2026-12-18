import test from 'node:test';
import assert from 'node:assert/strict';
import {pilotRoster} from '../v2/pilot.js';
import {apply,leads,mayReview} from '../v2/model.js';

const date='2026-12-17',times={date,start:'09:00',end:'13:00',pause:0,area:'Vloer'};
function demo(t){
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-18T12:00Z')});
 return pilotRoster();
}

test('Ook een al geopend profiel kan na deactiveren geen uren of aanvragen meer indienen',t=>{
 const db=apply(demo(t),'eva','setActive',{id:'isis',active:false});
 assert.throws(()=>apply(db,'isis','unplanned',times),/inactief/);
 assert.throws(()=>apply(db,'isis','extra',{date:'2026-12-22'}),/inactief/);
 const active=apply(db,'eva','setActive',{id:'isis',active:true});
 assert.doesNotThrow(()=>apply(active,'isis','unplanned',times));
});

test('Sylvia werkt ongepland en krijgt daardoor geen dagleiding of rechten over de uren van Isis',t=>{
 const first=apply(demo(t),'isis','unplanned',times);
 const db=apply(first,'sylvia','unplanned',times);
 const shift=first.shifts.at(-1),actor=db.people.find(p=>p.id==='sylvia');
 assert.deepEqual(leads(db,date),[]);
 assert.equal(mayReview(db,actor,shift),false);
 assert.throws(()=>apply(db,'sylvia','approve',{id:shift.id}),/beoordeeld/);
 assert.equal(db.hours[db.shifts.at(-1).id].status,'approved');
});

test('Een eerder gevraagd dienstvoorstel kan niet meer doorgaan op een gesloten dag',t=>{
 const date='2027-01-07';
 let db=apply(demo(t),'eva','draft',{...times,date,user:'mieke'});
 db=apply(db,'eva','publish',{date,weekly:'Test'});
 db=apply(db,'eva','setDay',{date,status:'closed',paid:'nee'});
 const id=db.offers.at(-1).id;
 assert.throws(()=>apply(db,'mieke','offer',{id,answer:'yes'}),/dicht/);
 assert.doesNotThrow(()=>apply(db,'mieke','offer',{id,answer:'no'}));
});

test('Het automatisch gemaakte concept slaat een dichte dag over',t=>{
 const date='2027-01-07';
 const db=apply(demo(t),'eva','setDay',{date,status:'closed',paid:'nee'});
 const planned=apply(db,'eva','planFromRules',{week:'2027-01-04'});
 assert.ok(planned.drafts.length);
 assert.ok(!planned.drafts.some(s=>s.date===date));
});
