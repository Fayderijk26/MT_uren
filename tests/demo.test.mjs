import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// De demo voor december: wat iemand ziet die de proefversie op 21 december opent.
globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
const {demoDecember}=await import('../v2/pilot.js');
const {monthCheck,weekOverview,monthVersion,migrate,vacationLeft}=await import('../v2/model.js');
const {todayPage}=await import('../v2/today.js');
const {monthPage}=await import('../v2/month.js');

const demo=t=>{t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-21T09:00:00+01:00')});return demoDecember()};
const person=(db,id)=>db.people.find(p=>p.id===id);

test('Demo december: november is afgesloten als versie 1, met één dienst die niet meetelde',t=>{
 const db=demo(t),v=monthVersion(db,'2026-11');
 assert.deepEqual([v.version,v.at],[1,'2026-12-01T08:15:00.000Z']);
 for(const r of v.rows.filter(r=>r.norm!==null))assert.ok(Math.abs(r.diff)<=600,r.name+' wijkt niet ver af');
 assert.deepEqual(v.skipped.map(s=>s.user+' '+s.date),['isis 2026-11-28']);
});

test('Demo december: de Maandcheck toont wat er nog moet gebeuren',t=>{
 const c=monthCheck(demo(t),'2026-12');
 assert.deepEqual([c.pending,c.returned,c.sick,c.problems.length],[3,1,1,0]);
 assert.ok(c.missing>=2,'Isis 19 december en Eva 15 december ontbreken');
});

test('Demo december: het weekoverzicht van week 51 vraagt actie, en verlof staat goed',t=>{
 const db=demo(t),o=weekOverview(db,'2026-12-14');
 assert.ok(o.todo>=4);
 assert.equal(db.requests.filter(r=>r.status==='pending').length,1,'Sylvia vraagt 30 december vrij');
 assert.ok(!db.shifts.some(s=>s.id==='elise-2026-12-24'),'Elise is op 24 december vrij');
 assert.equal(vacationLeft(db,'elise'),15);
});

test('Demo december: laden verandert de afsluiting niet, en de pagina\'s laten zich openen',t=>{
 const db=demo(t);
 const loaded=migrate(structuredClone(db));
 assert.deepEqual(loaded.monthVersions,db.monthVersions,'bij het laden verandert er niets aan de afsluiting');
 assert.match(todayPage(db,person(db,'eva')),/Weekoverzicht week 51[\s\S]*Actie nodig/);
 assert.match(monthPage(db,person(db,'eva'),{month:'2026-12'}),/Maandcheck[\s\S]*Nog \d+ punten/);
 assert.match(monthPage(db,person(db,'eva'),{month:'2026-11'}),/Versie 1/);
});
