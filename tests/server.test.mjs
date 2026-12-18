import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pilotRoster} from '../v2/pilot.js';
import {apply} from '../v2/model.js';
import {sessionData} from '../server/session.js';
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {todayPage}=await import('../v2/today.js');
const {hoursPage}=await import('../v2/hours.js');
const {weekPage}=await import('../v2/week.js');

function demo(){
 const db=pilotRoster();
 for(const p of db.people)p.email=p.id+'@example.invalid';
 db.people.find(p=>p.id==='elise').phone='testnummer';
 db.requests.push({id:'vrij',kind:'leave',user:'elise',date:'2027-01-02',through:'2027-01-02',
  reason:'privéreden',status:'pending'});
 db.weeklies.push({week:'2026-11-16',text:'Test',version:1,reads:{elise:1,iris:1}});
 return db;
}
const auth=(id,confirmed=true)=>({getUser:async token=>{
 assert.equal(token,'proefsessie');
 const user={email:id+'@example.invalid',email_confirmed_at:confirmed?'2026-11-01':null,user_metadata:{role:'admin'}};
 return {data:{user}};
}});
const load=(db,id)=>sessionData(db,auth(id),'proefsessie');

test('Een ontbrekend, onbekend, dubbel, onbevestigd of inactief account krijgt geen toegang',async()=>{
 const db=demo();
 await assert.rejects(sessionData(db,auth('eva'),''),/toegang/);
 await assert.rejects(load(db,'onbekend'),/toegang/);
 await assert.rejects(sessionData(db,auth('eva',false),'proefsessie'),/toegang/);
 await assert.rejects(sessionData(db,{getUser:async()=>({error:true})},'proefsessie'),/toegang/);
 db.people[1].email=db.people[0].email;
 await assert.rejects(load(db,'eva'),/toegang/);
 db.people.at(-1).active=false;
 await assert.rejects(load(db,'mieke'),/toegang/);
});

test('Isis ziet alleen haar eigen gegevens, ook als het loginprofiel zelf bedrijfsleider zegt',async()=>{
 const {actorId,data}=await load(demo(),'isis');
 assert.equal(actorId,'isis');
 assert.deepEqual(data.people.map(p=>p.id),['isis']);
 assert.ok(data.shifts.every(s=>s.user==='isis'));
 assert.doesNotMatch(JSON.stringify(data),/testnummer|privéreden|example.invalid|elise-2026/);
 assert.deepEqual(data.weeklies[0].reads,{});
 assert.match(todayPage(data,data.people[0]),/Hoi, Isis/);
 assert.match(hoursPage(data,data.people[0],{page:'hours',month:'2026-11'}),/Mijn uren/);
});

test('Iris ziet alleen te beoordelen teamuren op haar eigen leidingdagen en geen contracten van anderen',async()=>{
 const db=demo();
 db.hours['sylvia-2026-11-17']={status:'pending',start:'10:00',end:'16:00',pause:30};
 const {data}=await load(db,'iris');
 assert.ok(data.hours['elise-2026-11-16']);
 assert.equal(data.hours['sylvia-2026-11-17'],undefined);
 assert.equal(data.people.find(p=>p.id==='elise').contractHours,undefined);
 assert.doesNotMatch(JSON.stringify(data),/privéreden|example.invalid/);
 const iris=data.people.find(p=>p.id==='iris');
 assert.match(weekPage(data,{day:'2026-11-16'},true,iris),/Elise/);
 assert.deepEqual(data.weeklies[0].reads,{iris:1});
});

test('De bedrijfsleider ziet alle gegevens, de server gebruikt de rol uit de app',async()=>{
 const db=demo();
 const {actorId,data}=await load(db,'eva');
 assert.equal(actorId,'eva');
 assert.deepEqual(data,db);
 const employee=await load(db,'isis');
 assert.throws(()=>apply(db,employee.actorId,'setActive',{id:'eva',active:false}),/bedrijfsleider/);
});

test('Leiding ziet in het teamrooster geen loonbesluit bij de ziekmelding van een ander',async()=>{
 const db=demo();
 const s=db.shifts.find(s=>s.user==='elise');
 s.sick={by:'eva',at:'2026-11-16',paid:true,decidedBy:'eva'};
 const {data}=await load(db,'sylvia');
 assert.deepEqual(data.shifts.find(row=>row.id===s.id).sick,{by:'eva',at:'2026-11-16'});
});

test('Bij gelijktijdige wijzigingen overschrijft een oud scherm de nieuwe gegevens niet',async()=>{
 const {saveAction}=await import('../server/session.js');
 let db=demo(),version=0;
 const store={
  async read(){return {db,version}},
  async save(expected,next){
   if(version!==expected)return false;
   db=next;
   version++;
   return true;
  }
 };
 const action={op:'approve',p:{id:'elise-2026-11-16'},actorId:'eva',version:0};
 const save=id=>saveAction(store,auth(id),'proefsessie',action);
 await assert.rejects(save('isis'),/beoordeeld/);
 const both=await Promise.allSettled([save('eva'),save('eva')]);
 assert.equal(both.filter(r=>r.status==='fulfilled').length,1);
 assert.match(both.find(r=>r.status==='rejected').reason.message,/vernieuw/i);
 assert.equal(version,1);
 assert.equal(db.hours[action.p.id].approvedBy,'eva');
 await assert.rejects(save('eva'),/vernieuw/i);
});
