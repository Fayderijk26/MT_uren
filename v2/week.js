import {today,add,monday,ruleFor,freeWindows,TIMES,availabilityConflict,mayPlanWeek,
 displayName,dayInfo,dayTimes,mustRead,periodsOn,holidayOverview,partyStaff} from './model.js';
import {weeklyCard} from './weekly.js';
import {h,card,button,clock,dateLabel,areaMark,leaveShort,partyText} from './view.js';

// Gevraagde andere tijden op een vaste werkdag (ronde 13): achter de vaste beschikbaarheid.
export function availability(db,user,date){
 const ask=db.requests.find(r=>r.kind==='day'&&r.user===user&&r.date===date&&r.status==='pending');
 return availabilityNow(db,user,date)+(ask?' · '+clock(ask)+' gevraagd':'');
}
function availabilityNow(db,user,date){
 const leave=db.requests.find(r=>r.kind==='leave'&&r.user===user&&r.status!=='rejected'&&freeWindows(r,date).length);
 if(leave)return leaveShort(leave)+(leave.status==='pending'?' gevraagd':'')+(leave.start?' '+clock(leave):'');
 const rule=ruleFor(db,{user,date});
 if(!rule)return 'Onbekend';
 // Oproepkracht in een vakantie, niets opgegeven (ronde 18).
 if(rule.holiday)return 'Vakantie: beschikbaar';
 // Niet beschikbaar voor één dag (ronde 13) heeft geen weekdag; vaste vrije dag wel.
 if(rule.off)return rule.weekday?'Vrij':'Niet beschikbaar';
 // Hele dag: van het begin tot minstens het einde van de standaard werkdag van die dag.
 const std=dayTimes(date),from=rule.start<=std.start,until=rule.end>=std.end;
 if(from)return until?'Hele dag beschikbaar':'Beschikbaar tot '+rule.end;
 return until?'Beschikbaar vanaf '+rule.start:'Beschikbaar '+clock(rule);
}
function cell(db,person,date,readonly){
 const matches=s=>s.user===person.id&&s.date===date;
 const drafts=readonly?[]:db.drafts.filter(matches);
 const shifts=db.shifts.filter(matches).filter(s=>!drafts.some(d=>d.id===s.id)).concat(drafts)
  .sort((a,b)=>a.start.localeCompare(b.start));
 const offers=db.offers.filter(o=>matches(o.row));
 const blocks=shifts.map(s=>{
  const text=(s.deadline?'<b class="sb">SB</b><small>Bericht vóór '+h(s.deadline)+'</small>':'<b>'+clock(s)+'</b>')
   +areaMark(s);
  const conflict=drafts.includes(s)?availabilityConflict(db,s):'';
  const warn=conflict?'<small class="conflict">Let op: '+h(conflict)+'</small>':'';
  return '<button class="slot" data-act="shiftDetails" data-id="'+h(s.id)+'">'+text+'<small>'
   +(drafts.includes(s)?'Concept':s.sick?'Ziek gemeld':'Ingepland')+'</small>'+warn+'</button>';
 });
 // Een open voorstel: de bedrijfsleider kan het openen als het op haar wacht.
 for(const o of offers){
  const act=o.turn==='admin'&&!readonly?'data-act="proposal" data-id="'+h(o.id)+'"':'disabled';
  const who=o.turn==='admin'?'bedrijfsleider':h(person.name.split(' ')[0]);
  blocks.push('<button class="asked" '+act+'>'+(o.fallback?'Gevraagd: '+clock(o.row):clock(o.row))
   +'<small>'+h(availability(db,person.id,date))+'</small><small>Wacht op '+who+'</small></button>');
 }
 // Lege dag: de beschikbaarheid, en vanaf vandaag een knop om iemand in te plannen.
 const act=!readonly&&date>=today()?'planExtra':'past';
 if(!blocks.length)blocks.push(button(availability(db,person.id,date),act,date+'|'+person.id));
 return blocks.join('');
}
// Concept maken uit vaste beschikbaarheid, voor een week die nog niet voorbij is.
const plan=(db,v,readonly)=>(readonly||!mayPlanWeek(db,v.day)?''
 :button('Concept uit vaste beschikbaarheid','planFromRules',monday(v.day)))
 +(readonly?'':button('Vakanties en drukke dagen','periods'));
// Bovenbalk zoals bij Mijn rooster: links de knoppen, rechts ‹ Vandaag ›.
const arrow=(day,text,sign)=>'<button class="secondary" data-act="week" data-id="'+day+'" aria-label="'+text+'">'
 +sign+'</button>';
const toolbar=(left,prev,next,unit)=>'<div class="calendar-toolbar"><div class="weektools">'+left+'</div>'
 +'<div class="calendar-navigation" role="group" aria-label="Periode kiezen">'+arrow(prev,'Vorige '+unit,'‹')
 +button('Vandaag','week',today())+arrow(next,'Volgende '+unit,'›')+'</div></div>';
// Wie staat in het rooster: iedereen die actief is, en wie inactief is maar in deze dagen nog iets heeft.
const shown=(db,days)=>db.people.filter(p=>p.active!==false
 ||db.shifts.concat(db.drafts).some(s=>s.user===p.id&&days.includes(s.date)));
// Dicht of aangepaste openingstijden (ronde 12): een label bij de dag, voor iedereen.
// Vakantie, feestdag of studiedag (ronde 18): de naam als label.
export function dayMark(db,date){
 const d=dayInfo(db,date);
 const mark=!d?'':d.status==='closed'?'<span class="dayclosed">Dicht</span>'
  :'<span class="dayhours">Open '+h(d.open+'–'+d.close)+'</span>';
 return mark+periodsOn(db,date).map(p=>'<span class="period '+p.kind+'">'+h(p.name)+'</span>').join('');
}
// Feestjes (ronde 16): het aantal als knop om aan te passen, en een waarschuwing bij te weinig feestjesmensen.
function partyMark(db,date){
 const p=partyStaff(db,date),text=partyText(p.count||p.lounge?p:null);
 return '<button type="button" class="partymark" data-act="parties" data-id="'+date+'">'+h(text||'+ feestjes')
  +'</button>'+(p.short?'<span class="partywarn">Te weinig feestjesmensen: '+p.staff.length+' van '+p.need
  +'</span>':'');
}
const shut=(db,date)=>dayInfo(db,date)?.status==='closed'?' closed':'';
// Dagweergave voor een telefoon: per medewerker één regel met de diensten van die dag.
function dayView(db,v,readonly,pending){
 const day=v.day;
 const nav=toolbar(plan(db,v,readonly),add(day,-1),add(day,1),'dag');
 const rows=shown(db,[day]).map(p=>'<div class="dayrow'+shut(db,day)+'"><b>'+h(displayName(db,p.id))+'</b>'
  +'<div class="dayslots">'
  +cell(db,p,day,readonly)+'</div></div>').join('');
 const week=Array.from({length:7},(_,i)=>add(monday(day),i));
 const publish=!readonly&&week.some(pending)?button('Week publiceren','pubWeek',monday(day),true):'';
 const edit=readonly?'':button('Dag instellen','dayEdit',day);
 return '<div class="dayview">'+nav+'<div class="dayhead"><h3 class="daytitle">'+h(dateLabel(day))+'</h3>'
  +dayMark(db,day)+partyMark(db,day)+edit+'</div>'+rows+publish+'</div>';
}
// Weekraster voor een groot scherm.
function weekView(db,v,readonly,pending){
 const first=monday(v.day),days=v.single?[v.day]:Array.from({length:7},(_,i)=>add(first,i));
 const current=d=>d===today()?'current':'';
 const left=(v.single?button('Hele week','week',first):'')+plan(db,v,readonly);
 let html=toolbar(left,add(first,-7),add(first,7),'week');
 html+='<div class="weekscroll"><table class="weekgrid"><thead><tr><th>Medewerker</th>'
  +days.map(d=>'<th class="'+current(d)+shut(db,d)+'">'+button(dateLabel(d),'day',d)+dayMark(db,d)+partyMark(db,d)
   +(readonly?'':'<button type="button" class="daysetting" data-act="dayEdit" data-id="'+d+'">Dag instellen</button>')+'</th>').join('')
  +'</tr></thead><tbody>';
 html+=shown(db,days).map(p=>'<tr><th scope="row">'+h(displayName(db,p.id))+'</th>'
  +days.map(d=>'<td class="'+current(d)+shut(db,d)+'">'+cell(db,p,d,readonly)+'</td>').join('')+'</tr>').join('')
  +'</tbody></table></div>';
 const week=Array.from({length:7},(_,i)=>add(first,i));
 if(!readonly&&week.some(pending))html+=button('Week publiceren','pubWeek',first,true);
 return '<div class="weekview">'+html+'</div>';
}
// Vakantie (ronde 18), voor de bedrijfsleider: per dag welke oproepkrachten beschikbaar zijn.
const names=(db,ids)=>ids.map(id=>displayName(db,id)).join(', ');
function holidayDay(db,row){
 const free=row.available.map(a=>displayName(db,a.user)+(a.whole?'':' ('+clock(a)+')'));
 const text='Beschikbaar: '+(free.join(', ')||'geen')+(row.off.length?' · Niet: '+names(db,row.off):'')
  +(row.free.length?' · Vrij: '+names(db,row.free):'')+(row.planned.length?' · Ingepland: '+names(db,row.planned):'');
 return '<article class="vrow"><div><b>'+h(dateLabel(row.date))+'</b><small>'+h(text)+'</small></div></article>';
}
function holidayCards(db,first){
 const days=Array.from({length:7},(_,i)=>add(first,i));
 const periods=(db.periods||[]).filter(v=>v.kind==='vakantie'&&v.from<=days[6]&&v.through>=first);
 return periods.map(v=>{
  const o=holidayOverview(db,v,days);
  const silent=o.silent.length?'<p class="hint">Nog niets opgegeven (dus de hele dag beschikbaar): '
   +h(names(db,o.silent))+'</p>':'';
  return card(h(v.name)+': oproepkrachten',o.days.map(r=>holidayDay(db,r)).join('')+silent);
 }).join('');
}
// actor: wie kijkt. Nog niet gelezen weekly (ronde 14): eerst de weekly, het rooster van die week blijft verborgen.
export function weekPage(db,v,readonly=false,actor=null){
 const pending=d=>db.drafts.some(s=>s.date===d)||db.offers.some(o=>o.row.date===d);
 const first=monday(v.day),weekly=actor?weeklyCard(db,actor,first):'';
 if(actor&&mustRead(db,actor.id,first))
  return card('Teamrooster',toolbar('',add(first,-7),add(first,7),'week')+weekly);
 return card('Teamrooster',dayView(db,v,readonly,pending)+weekView(db,v,readonly,pending)+weekly)
  +(readonly?'':holidayCards(db,first));
}
