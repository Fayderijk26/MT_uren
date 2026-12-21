import {today,leads,ownTodo,toReview,offersFor,teamMissing,busy,ended,extraToDecide,sickList,sickToDecide,
 tracksHours,mustRead,monday,holidayNotices,add,partiesOn,partyStaff,toiletList,weekOverview,
 weekNumber} from './model.js';
import {card,line,name,clock,dateLabel,button,sortDate,requestName,requestChip,requestLength,chip,h,sickButton,
 leaveNames,sickStatus,sickDecision,partyText,duration,facts,verdict} from './view.js';
import {askText,reasonText,offerTitle} from './offers.js';
import {reviewRow,missingRow,missingByPerson} from './hours.js';
// Eigen dienst: status als label; knop om in te vullen, aan te passen of te bekijken, en Ziek melden.
export function ownRow(db,actor,s){
 if(!tracksHours(db,actor.id))return '<div class="compact">'+shiftLine(db,actor,s)+'</div>';
 if(s.sick)return '<div class="compact">'+line(dateLabel(s.date)+' · '+s.area,clock(s),sickButton(db,actor,s),
  chip('sick'))+'</div>';
 const e=db.hours[s.id],todo=!e||e.status==='returned';
 const label=!e?'Uren invullen':e.status==='returned'?'Aanpassen':'Bekijken';
 const status=e?.status||(ended(s)?'missing':busy(s)?'busy':'');
 return '<div class="compact">'+line(dateLabel(s.date)+' · '+s.area,clock(s)+(e?.reason?' · '+e.reason:''),
  button(label,'entry',s.id,todo)+sickButton(db,actor,s),status?chip(status):'')+'</div>';
}
// Aanvraag om te beoordelen: wie, wanneer, hoe lang en hoe ver van tevoren.
export function requestRow(db,r){
 const ahead=Math.round((Date.parse(r.date)-Date.parse(r.created))/86400000);
 const late=r.kind==='leave'&&ahead<21?' · Te laat aangevraagd':'';
 const what=requestName(r)+(requestLength(r)?' · '+requestLength(r):'');
 return line(name(db,r.user),what+' · '+ahead+' dagen van tevoren aangevraagd'+late,
  button('Beoordelen','decision',r.id));
}
// Extra beschikbaarheid op een gepubliceerde dag: de bedrijfsleider kiest inplannen of niet.
export const extraRow=(db,e)=>line(name(db,e.user)+' · '+dateLabel(e.date),clock(e),
 button('Wat wil je hiermee doen?','extraDecision',e.user+'|'+e.date,true));
// Voorstel voor het rooster dat iemand moet beantwoorden.
// Een dienstvoorstel: bij de medewerker met de vraag erbij, bij de bedrijfsleider met de reden (ronde 15).
// Drie regels: soort en datum, de tijden, de reden.
export function offerRow(db,o,admin=o.turn==='admin'){
 const times=o.fallback?'Ingepland '+clock(o.fallback)+' · Gevraagd '+clock(o.row):clock(o.row)+' · '+o.row.area;
 return '<article class="vrow"><div><b>'+h(offerTitle(db,o,admin))+'</b><small>'+h(times)+'</small><small>'
  +h(admin?reasonText(db,o):askText(db,o))+'</small></div><div class="vactions">'
  +button('Voorstel bekijken','proposal',o.id)+'</div></article>';
}
// Eigen aanvraag op Vandaag: wacht nog op akkoord, of het besluit tot je op Gezien tikt.
function ownRequestRow(r){
 if(r.status==='pending')return line(requestName(r),'','',requestChip(r));
 const text=(r.status==='approved'?'Je aanvraag is goedgekeurd':'Je aanvraag is afgewezen')
  +(r.askedType?' · Soort aangepast: je vroeg '+leaveNames[r.askedType]:'')+(r.response?' · Reden: '+r.response:'');
 return line(requestName(r),text,button('Gezien','seen',r.id),requestChip(r));
}
const shiftLine=(db,actor,s)=>line(dateLabel(s.date),clock(s)+' · '+s.area,sickButton(db,actor,s),
 s.sick?chip('sick'):'');
function absentCard(db,actor){
 const absent=teamMissing(db,actor);
 if(!absent.length)return '';
 const rows=missingByPerson(absent).slice(0,3).map(g=>missingRow(db,actor,g)).join('');
 return card('Uren ontbreken ('+absent.length+')',rows+button('Alle bekijken','page','reviews'));
}
// Ziek gemeld, vandaag en later: voor de bedrijfsleider en de dagleiding van die dag.
function sickCard(db,actor,day){
 const list=sickList(db,actor,day);
 const row=s=>line(name(db,s.user)+' · '+dateLabel(s.date),clock(s)+' · '+sickStatus(s)
  +' · gemeld door '+name(db,s.sick.by),sickButton(db,actor,s));
 return list.length?card('Ziek gemeld ('+list.length+')',list.map(row).join('')):'';
}
// Ziek: besluit nodig. Alleen de bedrijfsleider kiest per dienst Doorbetalen of Wachtdag (SPEC 9d).
function sickDecideCard(db,actor){
 const list=actor.role==='admin'?sickToDecide(db):[];
 const row=s=>'<div class="compact">'+line(name(db,s.user)+' · '+dateLabel(s.date),
  clock(s)+' · gemeld door '+name(db,s.sick.by),sickDecision(db,actor,s))+'</div>';
 return list.length?card('Ziek: besluit nodig ('+list.length+')',list.map(row).join('')):'';
}
// 1. Wanneer heb ik dienst: vandaag, of anders de eerstvolgende.
// Weekly van die week nog niet gelezen (ronde 14): de dienst wazig, met een knop naar de weekly.
function nextLine(db,actor,s){
 if(!mustRead(db,actor.id,s.date))return shiftLine(db,actor,s);
 return '<div class="blurbox"><div class="blurred" aria-hidden="true">'+shiftLine(db,actor,s)+'</div>'
  +button('Lees eerst de weekly','weeklyView',monday(s.date),true)+'</div>';
}
function myShift(db,actor,mine,day){
 const current=mine.filter(s=>s.date===day),next=mine.find(s=>s.date>day);
 if(current.length)return card('Mijn dienst vandaag',current.map(s=>ownRow(db,actor,s)).join(''));
 return next?card('Eerstvolgende dienst',nextLine(db,actor,next)):'';
}
// Vakantie (ronde 18): oproepkrachten geven door wanneer ze niet kunnen; vaste medewerkers: kun je extra werken?
function ranges(dates){
 const out=[];
 for(const d of dates){const last=out.at(-1);if(last&&add(last[1],1)===d)last[1]=d;else out.push([d,d])}
 return out.map(([a,b])=>a===b?dateLabel(a):dateLabel(a)+' t/m '+dateLabel(b)).join(', ');
}
function holidayCards(db,actor){
 return holidayNotices(db,actor.id).map(n=>{
  const v=n.period,span=dateLabel(v.from)+' – '+dateLabel(v.through);
  if(!n.oncall)return card(h(v.name),'<p>'+h(span+' is het '+v.name+'. Kun je extra werken? Geef je extra'
   +' beschikbaarheid op.')+'</p>'+button('Extra beschikbaarheid opgeven','extra',v.from));
  const free=n.free.length?'<p>'+h('Je hebt al vrij op '+ranges(n.free)+'.')+'</p>':'';
  return card(h(v.name+': '+span),'<p>'+h('Geef uiterlijk '+dateLabel(n.deadline)+' door wanneer je niet kunt.'
   +' Geef je niets door, dan ben je de hele dag beschikbaar. Je vaste beschikbaarheid geldt in deze weken niet.')
   +'</p><p class="hint">Je kunt per week maximaal 3 hele dagen niet beschikbaar opgeven.</p>'+free
   +button('Naar mijn rooster','page','mine',true));
 }).join('');
}
// 2. Wat moet ik nog doen en welke aanvragen lopen er.
function todoCards(db,actor,mine,day){
 const admin=actor.role==='admin';
 const open=ownTodo(db,actor,day).filter(s=>s.date!==day); // vandaag staat al bovenaan
 let html=holidayCards(db,actor)+(open.length?card('Nog in te vullen',open.map(s=>ownRow(db,actor,s)).join('')):'');
 const offers=offersFor(db,actor);
 if(offers.length)html+=card(admin?'Reactie op voorstel':'Vraag om te werken',offers.map(o=>offerRow(db,o)).join(''));
 const standby=db.shifts.filter(s=>s.deadline&&(admin?s.date<=day:s.user===actor.id&&s.date>=day));
 const standbyRow=s=>line(admin?name(db,s.user)+' wacht op bericht':dateLabel(s.date),
  'Bericht vóór '+s.deadline+(admin?'':' · Dan hoor je of je werkt.'),
  admin?button('Stand-by afhandelen','standby',s.id):'');
 if(standby.length)html+=card('Stand-by',standby.map(standbyRow).join(''));
 if(actor.role!=='employee'){
  html+=absentCard(db,actor)+sickDecideCard(db,actor)+sickCard(db,actor,day);
  const queue=toReview(db,actor);
  if(queue.length)html+=card('Uren goedkeuren ('+queue.length+')',queue.slice(0,3).map(s=>reviewRow(db,s)).join('')
   +button('Alle uren bekijken','page','reviews'));
 }
 const requests=admin?db.requests.filter(r=>r.status==='pending'):[];
 if(requests.length)html+=card('Aanvragen beoordelen',requests.slice(0,3).map(r=>requestRow(db,r)).join('')
  +button('Alle aanvragen bekijken','page','requests'));
 const extras=admin?extraToDecide(db):[];
 if(extras.length)html+=card('Extra beschikbaarheid doorgegeven',extras.map(e=>extraRow(db,e)).join(''));
 const pending=mine.filter(s=>db.hours[s.id]?.status==='pending');
 const pendingRow=s=>line(dateLabel(s.date),clock(db.hours[s.id]));
 if(pending.length)html+=card('Wacht op beoordeling',pending.map(pendingRow).join(''));
 const own=db.requests.filter(r=>r.user===actor.id&&(r.status==='pending'?(r.through||r.date)>=day:!r.seen));
 if(own.length)html+=card('Mijn aanvragen',own.map(ownRequestRow).join(''));
 return html;
}
// Feestjes vandaag (ronde 16), voor de leiding: hoeveel, wie ze kan doen en wie kan bijspringen.
const names=ids=>ids.length<2?ids.join(''):ids.slice(0,-1).join(', ')+' en '+ids.at(-1);
function partyLine(db,day){
 const e=partiesOn(db,day);
 if(!e)return '';
 const p=partyStaff(db,day,false),sorted=ids=>ids.map(id=>name(db,id)).sort((a,b)=>a.localeCompare(b));
 const text='Vandaag '+partyText(e)+'. Kunnen feestjes doen: '+(names(sorted(p.staff))||'niemand ingepland')+'.'
  +(p.backup.length?' Leiding kan bijspringen: '+names(sorted(p.backup))+'.':'')
  +(p.short?' Let op: minstens '+p.need+' nodig.':'');
 return '<p class="partyline">'+h(text)+'</p>';
}
// 3. De rest: wie werkt er vandaag, de dienst daarna en roosterwijzigingen.
function restCards(db,actor,mine,day){
 const onDuty=actor.role==='admin'||actor.role==='lead'&&leads(db,day).includes(actor.id);
 const team=db.shifts.filter(s=>!s.deadline&&s.date===day).sort(sortDate);
 const who=s=>line(name(db,s.user),clock(s)+' · '+s.area+(s.sick?' · Ziek gemeld':''));
 let html=onDuty?card('Wie werkt er vandaag?',partyLine(db,day)+team.map(who).join('')
  ||'Er staan vandaag geen diensten gepland.'):'';
 // Toiletlijst (ronde 17): alleen voor de dagleiding en de bedrijfsleider, in het weekend en in vakanties.
 const toilet=onDuty?toiletList(db,day):null;
 const round=r=>'<article class="vrow"><div><b>'+r.time+'</b><small>'+h(r.user?name(db,r.user)
  :'Niemand op de vloer op dat moment')+'</small></div></article>';
 if(toilet)html+=card('Toiletrondes',toilet.map(round).join(''));
 const next=mine.find(s=>s.date>day);
 if(mine.some(s=>s.date===day)&&next)html+=card('Eerstvolgende dienst',nextLine(db,actor,next));
 const notes=db.updates.filter(n=>n.user===actor.id);
 const note=n=>line(dateLabel(n.date),n.text,button('Gezien','seen',n.id));
 if(notes.length)html+=card('Roosterwijzigingen',notes.map(note).join(''));
 return html;
}
// Weekoverzicht van vorige week voor de bedrijfsleider (plan livegang 4). Dezelfde cijfers komen later in de mail.
function weekCard(db,day){
 const week=add(monday(day),-7),o=weekOverview(db,week,day),d=o.deviations;
 const status=verdict(o.todo,'Alles in orde, je hoeft niets te doen.',
  'Actie nodig: '+o.todo+(o.todo===1?' punt.':' punten.'));
 const rows=[['Ingepland',duration(o.planned)],['Gewerkt en goedgekeurd',duration(o.approved)],
  ['Verschil',duration(o.diff)],['Uren ontbreken',o.missing],['Te beoordelen',o.pending],
  ['Aanpassing gevraagd',o.returned],['Ziek, wacht op besluit',o.sick],['Open aanvragen',o.requests]];
 if(o.older)rows.push(['Nog open uit eerdere weken',o.older]);
 const odd=[[d.times,'gewerkt wijkt meer dan 1 uur af van het rooster'],[d.unplanned,'niet ingeplande diensten'],
  [d.sickOften,'medewerkers deze maand vaker dan 2 keer ziek']].filter(([n])=>n).map(([n,text])=>n+' × '+text);
 const notes=odd.length?'<p><b>Opvallend</b><br>'+odd.map(h).join('<br>')+'</p>':'';
 return card('Weekoverzicht week '+weekNumber(week),status+facts(rows)+notes+button('Uren bekijken','page','reviews'));
}
export function todayPage(db,actor){
 const day=today(),mine=db.shifts.filter(s=>!s.deadline&&s.user===actor.id).sort(sortDate);
 const hero='<section class="hero"><div class="jungle"></div><div class="herocontent"><p>'+h(dateLabel(day))
  +'</p><h1>Hoi, '+h(actor.name.split(' ')[0])+'!</h1></div></section>';
 return hero+myShift(db,actor,mine,day)+todoCards(db,actor,mine,day)+restCards(db,actor,mine,day)
  +(actor.role==='admin'?weekCard(db,day):'');
}
