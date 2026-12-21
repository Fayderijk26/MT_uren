import {add,ruleFor,SCHEMA,apply,tracksHours} from './model.js';

const firstMonday='2026-11-16';
const team=[
 {id:'eva',name:'Eva G.',vacation:23,pay:['1001','Eva','Groen','E.'],
  role:'admin',contract:'vast',hours:36,days:[2,4],areas:['Vloer']},
 {id:'iris',name:'Iris Z',vacation:21,pay:['1002','Iris','Zwart','I.'],
  role:'lead',contract:'vast',hours:32,days:[1,4,5],weekend:[6,7],areas:['Vloer','Keuken']},
 {id:'sylvia',name:'Sylvia',vacation:21,pay:['1003','Sylvia','Smit','S.'],
  role:'lead',contract:'vast',hours:32,days:[2,3,5],weekend:[7,6],areas:['Vloer','Keuken']},
 {id:'elise',name:'Elise B',vacation:16,pay:['1004','Elise','Bakker','E.'],
  role:'employee',contract:'vast',hours:24,days:[1,4,6],areas:['Keuken']},
 {id:'isis',name:'Isis N',pay:['1005','Isis','Nieuw','I.'],
  role:'employee',contract:'uren',hours:8,days:[6],areas:['Vloer']},
 // Leidinggevende zonder urenregistratie (niet per uur betaald): wel in het rooster, geen uren.
 {id:'mieke',name:'Mieke',pay:['1006','Mieke','Molen','M.'],
  role:'lead',contract:'vast',hours:0,days:[3,7],areas:['Vloer'],tracksHours:false,
  times:{3:['11:00','17:00'],7:['11:00','16:00']}}
];

export function pilotRoster(){
 const db=roster(firstMonday,14);
 db.hours['iris-'+firstMonday]={start:'08:30',end:'18:00',pause:30,status:'approved'};
 db.hours['elise-'+firstMonday]={start:'08:30',end:'18:00',pause:30,status:'pending'};
 return db;
}
// Het team met de vaste roosters vanaf de maandag from, gepubliceerd voor het aantal dagen.
function roster(from,length){
 const db={people:[],rules:[],shifts:[],hours:{},drafts:[],requests:[],offers:[],extra:[],updates:[],published:[],
  normOverrides:[],closedMonths:[],monthVersions:[],monthReopens:[],saldoCorrections:[],
  leaveCorrections:[],days:[],weeklies:[],periods:[],parties:[],schemaVersion:SCHEMA};
 for(const {id,name,role,contract,hours,days,weekend=[],areas,tracksHours,times={},pay,vacation} of team){
  const [staffNumber,firstName,lastName,initials]=pay;
  // Nepwaarden: vakantiedagen per jaar, startsaldo gelijk, verlofjaar 2026.
  const leave=vacation?{vacationDays:vacation,leaveStartBalance:vacation,leaveYear:'2026'}:{};
  db.people.push({id,name,role,contract,contractHours:hours,areas,staffNumber,firstName,lastName,initials,...leave,
   ...(tracksHours===false?{tracksHours}:{})});
  const rule={user:id,date:from,start:'08:30',end:'18:00'};
  for(const weekday of days){
   const [start,end]=times[weekday]||[rule.start,rule.end];
   db.rules.push({...rule,weekday,start,end});
  }
  weekend.forEach((weekday,week)=>db.rules.push({...rule,weekday,date:add(from,week*7),fortnightly:true}));
 }
 // Een paar vaste dagen beginnen om 10:00.
 const late={sylvia:5,iris:4,elise:6};
 for(const r of db.rules)if(late[r.user]===r.weekday)r.start='10:00';
 for(let offset=0;offset<length;offset++){
  const date=add(from,offset);
  db.published.push(date);
  for(const person of db.people){
   const rule=ruleFor(db,{user:person.id,date});
   if(!rule)continue;
   db.shifts.push({id:person.id+'-'+date,user:person.id,date,start:rule.start,end:rule.end,area:person.areas[0]});
  }
 }
 db.pilotTimesVersion=2;
 return db;
}

// Demo voor december 2026, zoals het er op maandag 21 december uit kan zien. November is afgesloten (versie 1).
// In december is tot en met 20 december het meeste goedgekeurd, met een paar open punten; daarna alleen rooster.
// De uren staan er direct in (zoals hierboven); verlof en afsluiten gaan via apply, dus met de gewone regels.
const demoDay='2026-12-21';
const worked=s=>({start:s.start,end:s.end,pause:30,status:'approved'});
export function demoDecember(){
 // Vanaf 2 november, zodat de norm van november past bij een hele maand werk.
 let db=roster('2026-11-02',60);
 const shift=id=>{const s=db.shifts.find(x=>x.id===id);if(!s)throw new Error('Geen dienst '+id);return s};
 const done=s=>s.date<demoDay&&tracksHours(db,s.user,s.date);
 for(const s of db.shifts.filter(done))db.hours[s.id]=worked(s);
 // November: één dienst niet ingevuld; die telt bij afsluiten bewust niet mee.
 delete db.hours['isis-2026-11-28'];
 // Eva werkt 2 vaste dagen: in de demo een contract van 18 uur, zodat haar saldo klopt met het rooster.
 db.people.find(p=>p.id==='eva').contractHours=18;
 db=apply(db,'eva','closeMonth',{month:'2026-11',confirm:true});
 // Afgesloten op 1 december, niet op het moment dat de demo wordt gemaakt.
 db.closedMonths[0].at=db.monthVersions[0].at='2026-12-01T08:15:00.000Z';
 // December: wat nog open staat.
 for(const id of ['iris-2026-12-14','elise-2026-12-17','sylvia-2026-12-18'])db.hours[id].status='pending';
 db.hours['elise-2026-12-17'].end='18:30';
 Object.assign(db.hours['isis-2026-12-12'],{status:'returned',end:'19:00',
  reason:'Klopt de eindtijd? Volgens het rooster was het 18:00.'});
 for(const id of ['isis-2026-12-19','eva-2026-12-15'])delete db.hours[id];
 // Ziek: Sylvia op 2 december (doorbetaald), Iris op 10 december (wacht op besluit).
 for(const [id,paid] of [['sylvia-2026-12-02',true],['iris-2026-12-10',undefined]]){
  delete db.hours[id];
  const day=id.slice(-10),decided=paid===undefined?{}:{paid,decidedBy:'eva',decidedAt:day+'T12:00:00.000Z'};
  shift(id).sick={by:'eva',at:day+'T07:30:00.000Z',...decided};
 }
 // Verlof: Elise op 24 december goedgekeurd, Sylvia vraagt 30 december aan.
 db=apply(db,'elise','leave',{date:'2026-12-24',type:'verlof',reason:'Kerst'});
 const elise=shift('elise-2026-12-24');
 db=apply(db,'eva','decide',{id:db.requests.at(-1).id,accept:true,
  choices:{[elise.id]:{before:JSON.stringify(elise),value:'none'}}});
 return apply(db,'sylvia','leave',{date:'2026-12-30',type:'verlof',reason:'Familie'});
}

export function migratePilot(db){
 if(db.pilotTimesVersion===2)return;
 const fresh=pilotRoster();
 for(const rule of db.rules){
  const target=fresh.rules.find(r=>r.user===rule.user&&r.date===rule.date&&r.weekday===rule.weekday
   &&!!r.fortnightly===!!rule.fortnightly);
  if(target&&rule.start==='10:00'&&rule.end==='18:00'&&!rule.off&&!rule.id)rule.start=target.start;
 }
 for(const s of db.shifts){
  const target=fresh.shifts.find(x=>x.id===s.id);
  const untouched=!db.hours[s.id]&&!db.drafts.some(d=>d.id===s.id)&&!db.offers.some(o=>o.row.id===s.id);
  if(target&&s.start==='10:00'&&s.end==='18:00'&&untouched)s.start=target.start;
 }
 db.pilotTimesVersion=2;
}
