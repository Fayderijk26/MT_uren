import {monthSummary,closed,mayCloseMonth,monthCheck,mayRemind,mayReview,mayEnter,lastDay,saldo,monthRecord,monthVersion,
 monthChanges,fullMoment,saldoGaps} from './model.js';
import {button,card,line,field,name,dateLabel,moment,h,chip,clock,facts,verdict} from './view.js';
import {tabs,remindLink} from './hours.js';


// Korte duur voor in de tabel: 104u, 138u40, −95u.
const short=m=>(m<0?'−':'')+Math.floor(Math.abs(m)/60)+'u'+(Math.abs(m)%60?String(Math.abs(m)%60).padStart(2,'0'):'');
// Eén rij per medewerker. De norm is een knop waarmee de bedrijfsleider hem aanpast (niet in een afgesloten maand).
function personRow(db,month,r){
 const changed=db.normOverrides.some(n=>n.user===r.user&&n.month===month);
 const norm=r.norm===null?'–':closed(db,month+'-01')?h(short(r.norm)):button(short(r.norm),'norm',r.user);
 // Saldo (SPEC 9f): een knop waarmee de bedrijfsleider het bekijkt of op 0 zet. Geen saldo bij een oproepkracht.
 const own=saldo(db,r.user),balance=own===null?'–':button(short(own),'saldo',r.user);
 const cells=[h(r.name||name(db,r.user)),short(r.approved),norm+(changed?'<small>aangepast</small>':''),
  r.diff===null?'–':short(r.diff),balance,r.open.length||'–'];
 return '<tr class="person">'+cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
}
function personTable(db,month,rows){
 const last=monthVersion(db,month)?'Niet geteld':'Open';
 const head=['Medewerker','Goedgekeurd','Norm','Verschil','Saldo',last].map(x=>'<th>'+x+'</th>').join('');
 return '<div class="monthscroll"><table class="monthgrid"><thead><tr>'+head+'</tr></thead><tbody>'
  +rows.map(r=>personRow(db,month,r)).join('')+'</tbody></table></div>';
}
// De juiste knop bij een open dienst: zelf invullen of aanpassen, beoordelen, of de medewerker herinneren.
function openAction(db,actor,{shift,status}){
 const own=shift.user===actor.id;
 if(status==='pending')return mayReview(db,actor,shift)?button('Beoordelen','inspect',shift.id,true):'';
 if(own)return button(status==='returned'?'Aanpassen':'Uren invullen','entry',shift.id,true);
 if(mayEnter(db,actor,shift))return button('Uren invullen','entry',shift.id,true);
 return mayRemind(db,actor,shift)?remindLink(db,[shift],status):'';
}
const openTitle=(db,o)=>(o.shift.name||name(db,o.shift.user))+' · '+dateLabel(o.shift.date);
function openRow(db,actor,o){
 const row=line(openTitle(db,o),clock(o.shift),openAction(db,actor,o),chip(o.status));
 return '<div class="compact">'+row+'</div>';
}

const longDate=day=>new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'long',timeZone:'UTC'})
 .format(new Date(day+'T12:00:00Z'));
// Welke versie geldt, en of het een correctie is (plan livegang 1.2).
function versionNote(db,month){
 const done=monthVersion(db,month),list=db.monthVersions.filter(v=>v.month===month);
 // De reden alleen als die er is: medewerkers krijgen hem niet mee (viewFor).
 const fixed=done?.version>1?' · gecorrigeerd'+(done.reason?': '+h(done.reason):''):'';
 if(done)return '<p>Versie '+done.version+fixed+'.</p>';
 return list.length?'<p>Eerder afgesloten (versie '+list.length+') en heropend. Afsluiten maakt versie '
  +(list.length+1)+'.</p>':'';
}
// Na een correctie van een eerdere maand terwijl een latere al is afgesloten: bij wie het saldo nu afwijkt van die
// afsluiting. Op de gecorrigeerde maand en op de open maanden erna.
const monthYear=month=>new Intl.DateTimeFormat('nl-NL',{month:'long',year:'numeric',timeZone:'UTC'})
 .format(new Date(month+'-15T12:00:00Z'));
function saldoNote(db,month){
 const gaps=saldoGaps(db),done=monthVersion(db,month);
 if(!gaps||month===gaps.month||!!done!==(month<gaps.month))return '';
 const who=gaps.rows.map(r=>h(r.name)+' ('+(r.now>r.was?'+':'')+short(r.now-r.was)+')').join(', ');
 const list='af van de afsluiting van '+monthYear(gaps.month)+' bij: '+who+'.';
 return '<p class="notice">'+(done?'Deze maand is gecorrigeerd nadat '+monthYear(gaps.month)
  +' al was afgesloten. Het saldo wijkt daardoor '+list+' Het verschil telt mee in de eerstvolgende open maand.'
  :'Na een correctie van een eerdere maand wijkt het saldo '+list
  +' Het verschil telt mee in het saldo van deze maand.')+'</p>';
}
// Maandcheck (plan livegang 5): wat het afsluiten nog tegenhoudt. Dezelfde cijfers komen later in de mail.
function checkCard(db,actor,month){
 const c=monthCheck(db,month);
 const counts=[['Uren ontbreken',c.missing],['Te beoordelen',c.pending],['Aanpassing gevraagd',c.returned],
  ['Ziek, wacht op besluit',c.sick]].filter(([,n])=>n);
 const problems=c.problems.map(p=>'<p class="notice">'+h(p)+'</p>').join('');
 return card('Maandcheck',verdict(c.todo,mayCloseMonth(db,actor,month)
  ?'Alles in orde: de maand kan worden afgesloten.'
  :'Alle registraties zijn bijgewerkt. Je kunt deze maand vanaf '+longDate(lastDay(month))+' afsluiten.',
  'Nog '+c.todo+(c.todo===1?' punt':' punten')+' voor het afsluiten.')+(counts.length?facts(counts):'')+problems
  +saldoNote(db,month));
}
function statusCard(db,actor,month){
 const done=db.closedMonths.find(c=>c.month===month);
 if(done)return card('Afgesloten','<p>Afgesloten door '+h(name(db,done.by))+' · '+h(moment(done.at))+'.</p>'
  +versionNote(db,month)+saldoNote(db,month)
  +'<p>Uren van deze maand kunnen niet meer worden ingevuld, aangepast of goedgekeurd.</p>'
  +button('Noodknop: maand heropenen','reopenMonth',month));
 const intro='<p>Na afsluiten liggen de uren van deze maand vast.</p>'+versionNote(db,month);
 const action=button('Maand afsluiten','closeMonth',month,true);
 if(mayCloseMonth(db,actor,month))return card('Maand afsluiten',intro+action);
 return card('Maand afsluiten','<p>Deze maand kan vanaf '+longDate(lastDay(month))+' worden afgesloten.</p>');
}
// Inhoud van het venster bij afsluiten: eerst de open uren laten zien, dan bevestigen (SPEC 9e).
// Uren die wachten op beoordeling houden het afsluiten tegen; lege diensten tellen niet mee.
export function closeMonthBody(db,month){
 const open=monthSummary(db,month).flatMap(r=>r.open);
 if(!open.length)return '<p>Alle uren zijn goedgekeurd.</p>';
 const rows=open.map(o=>line(openTitle(db,o),clock(o.shift),'',chip(o.status))).join('');
 const waiting=open.some(o=>o.status==='pending')
  ?'<p class="notice">Er wachten nog uren op beoordeling. Keur die eerst goed; daarna kan de maand dicht.</p>':'';
 const text=open.length===1?'er staat nog 1 dienst open. Die telt niet mee en komt'
  :'er staan nog '+open.length+' diensten open. Die tellen niet mee en komen';
 return waiting+'<p class="notice">Let op: '+text+' niet in de export.</p>'+rows
  +'<label class="field"><span><input type="checkbox" name="confirm" required> Toch afsluiten</span></label>';
}
// De rijen van het overzicht. Afgesloten: uit de afsluitversie, met de diensten die bewust niet meetelden als open.
function overviewRows(db,month){
 const done=monthVersion(db,month);
 if(!done)return monthSummary(db,month);
 const shift=o=>({shift:{...o,id:''},status:o.status});
 return done.rows.map(r=>({...r,open:done.skipped.filter(o=>o.user===r.user).map(shift)}));
}
export function monthPage(db,actor,view){
 const month=view.month,rows=overviewRows(db,month);
 const open=rows.flatMap(r=>r.open);
 let html=tabs(db,actor,'month')+card('Maandoverzicht',field('Maand','month','month',month,'data-view="month"')
  +personTable(db,month,rows));
 const done=monthVersion(db,month);
 if(!done){
  const openRows=open.map(o=>openRow(db,actor,o));
  html+=card('Nog open ('+open.length+')',openRows.join('')||'<p>Alle uren van deze maand zijn goedgekeurd.</p>');
  html+=checkCard(db,actor,month);
 }
 html+=statusCard(db,actor,month);
 html+=card('Exports','<p>Alleen goedgekeurde uren. Uren staan als decimaal getal (6,50).</p>'
  +'<div class="vactions">'+button('Export loonadministratie','export','pay',true)
  +button('Uitgebreide export','export','full')+'</div>');
 // Afgesloten: onderaan wat bij afsluiten bewust niet meetelde, zonder knoppen.
 const skipped=done?open.map(o=>'<div class="compact">'+line(openTitle(db,o),clock(o.shift),'',chip(o.status))+'</div>'):[];
 if(skipped.length)html+=card('Niet meegeteld ('+skipped.length+')',skipped.join(''));
 return html;
}

// De twee exports (SPEC 9h), alleen goedgekeurde uren. Per cel: tekst, een getal, {hours:minuten} of
// {date}/{clock}; excel/roster.js maakt er een Excel-bestand van.
export function exportData(db,month){
 const {rows,shifts}=monthRecord(db,month),done=monthVersion(db,month);
 const hours=m=>({hours:m}),vast=r=>r.norm!==null;
 const payRow=r=>[r.staffNumber,[r.lastName,r.initials].filter(Boolean).join(', '),r.firstName,
  vast(r)?'Vast':'Oproep','',hours(r.approved),r.days,hours(r.sick),r.waitShifts,hours(r.leave),
  hours(r.special),hours(r.closedPaid)];
 const fullRow=r=>[r.staffNumber,r.name,vast(r)?'Vast':'Oproep',hours(r.approved),hours(r.sick),r.waitShifts,
  ...[r.leave,r.special,r.closedPaid,r.unpaid,r.overtime,r.approved+r.sick+r.leave+r.special+r.closedPaid].map(hours),
  ...(vast(r)?[r.norm,r.diff].map(hours):['','']),r.saldoEnd===null?'':hours(r.saldoEnd)];
 const shiftRow=s=>[s.staffNumber,s.name,{date:s.date},{clock:s.start},{clock:s.end},hours(s.pause),hours(s.net)];
 // Revisie: het versienummer van de afsluiting (V1, V2...); voorlopig: hoeveel versies er al waren.
 const metadata={revision:done?done.version:db.monthVersions.filter(v=>v.month===month).length,closed:!!done,
  closedBy:done?name(db,done.by):'',closedAt:done?fullMoment(done.at):'',reason:done?.reason||''};
 const pay={file:'MonkeyTown-loonadministratie-'+month,metadata,sheets:[{name:'Loonadministratie',
  head:['Personeelsnummer','Achternaam en voorletters','Voornaam','Vast of oproep','Percentage','Uren gewerkt',
   'Dagen gewerkt','Ziek doorbetaald (uren)','Wachtdagen','Verlof (uren)','Bijzonder verlof betaald (uren)',
   'Dicht doorbetaald (uren)'],rows:rows.map(payRow)}]};
 const full={file:'MonkeyTown-uitgebreid-'+month,metadata,sheets:[{name:'Maandoverzicht',
  head:['Personeelsnummer','Naam','Contract','Gewerkt','Ziek doorbetaald','Wachtdagen','Verlof',
   'Bijzonder verlof betaald','Dicht doorbetaald','Onbetaald vrij','Overuren ingezet','Totaal','Norm','Verschil',
'Saldo'],rows:rows.map(fullRow)},{name:'Diensten',
  head:['Personeelsnummer','Naam','Datum','Begin','Einde','Pauze','Netto gewerkt'],rows:shifts.map(shiftRow)}]};
 if(done?.version>1)full.sheets.push(changeSheet(db,month,done.version));
 return {pay,full};
}
// Na een correctie (V2 en verder): wat er per medewerker anders is dan in de vorige versie.
const CHANGE_LABELS={staffNumber:'Personeelsnummer',lastName:'Achternaam',initials:'Voorletters',
 firstName:'Voornaam',contract:'Contract',contractHours:'Contracturen per week',approved:'Gewerkt',
 days:'Dagen gewerkt',sick:'Ziek doorbetaald',waitShifts:'Wachtdagen',leave:'Verlof',special:'Bijzonder verlof betaald',
 closedPaid:'Dicht doorbetaald',unpaid:'Onbetaald vrij',overtime:'Overuren ingezet',norm:'Norm',diff:'Verschil',
 saldoStart:'Saldo begin maand',saldoEnd:'Saldo eind maand',vacationStart:'Vakantiedagen begin maand',
 vacationEnd:'Vakantiedagen eind maand'};
// Deze velden zijn minuten en worden uren (6,50); de rest blijft zoals hij is (tekst of aantal).
const MINUTES=['approved','sick','leave','special','closedPaid','unpaid','overtime','norm','diff','saldoStart',
 'saldoEnd'];
function changeSheet(db,month,version){
 const value=(field,v)=>v===null?'':MINUTES.includes(field)?{hours:v}:v;
 return {name:'Verschil met V'+(version-1),head:['Personeelsnummer','Naam','Wat','Was','Nu'],
  rows:monthChanges(db,month).map(c=>[c.staffNumber,c.name,CHANGE_LABELS[c.field],value(c.field,c.was),
   value(c.field,c.now)])};
}
