// De mails aan de bedrijfsleider (plan livegang 4, 5 en 6): onderwerp, tekst en HTML. Alleen aantallen, geen namen
// van medewerkers en geen ziektegegevens; de details staan in de app, achter het inloggen. Geen bijlagen.
// Wanneer en naar wie er wordt verstuurd, regelt straks de server. key: elke mail maar één keer (geen dubbele mails).
// Dit bestand gebruikt alleen model.js, zodat de server het ook kan gebruiken.
import {weekNumber,weekYear,weekOverview,monthCheck,monthVersion,monthChanges,closed,displayName,
 fullMoment,saldoGaps} from './model.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Uren als decimaal getal, zoals in de export: 104,50 uur.
const uur=m=>(m<0?'−':'')+(Math.abs(m)/60).toFixed(2).replace('.',',')+' uur';
const capital=text=>text[0].toUpperCase()+text.slice(1);
const monthName=month=>new Intl.DateTimeFormat('nl-NL',{month:'long',timeZone:'UTC'})
 .format(new Date(month+'-15T12:00Z'));
const counted=(n,one,many)=>n+' '+(n===1?one:many);
// Alleen de regels met iets erin: "Te beoordelen: 1".
const countLines=list=>list.filter(([,n])=>n).map(([label,n])=>label+': '+n).join('\n');

// Een mail uit alinea's (met regels erin) en knoppen naar de app.
function mail(key,subject,paragraphs,links){
 const parts=paragraphs.filter(Boolean);
 const text=parts.concat(links.map(([label,url])=>label+': '+url)).join('\n\n');
 const button=([label,url])=>'<p><a href="'+esc(url)+'" style="display:inline-block;background:#216842;color:#fff;'
  +'padding:12px 16px;border-radius:9px;text-decoration:none;font-weight:600">'+esc(label)+'</a></p>';
 const html=parts.map(p=>'<p>'+esc(p).replace(/\n/g,'<br>')+'</p>').join('')+links.map(button).join('');
 return {key,subject,text,html};
}

// Elke maandag 08:00: overzicht van de vorige week.
export function weekMail(db,week,url){
 const o=weekOverview(db,week),d=o.deviations,n=weekNumber(week);
 const status=o.todo?'Actie nodig: '+counted(o.todo,'punt.','punten.'):'Alles in orde, je hoeft niets te doen.';
 const hours=['Ingepland: '+uur(o.planned),'Gewerkt en goedgekeurd: '+uur(o.approved),'Verschil: '+uur(o.diff)];
 const todo=countLines([['Uren ontbreken',o.missing],['Te beoordelen',o.pending],['Aanpassing gevraagd',o.returned],
  ['Ziek, wacht op besluit',o.sick],['Open aanvragen',o.requests],['Nog open uit eerdere weken',o.older]]);
 const odd=countLines([['Gewerkt wijkt meer dan 1 uur af van het rooster',d.times],
  ['Niet ingeplande diensten',d.unplanned],['Medewerkers deze maand vaker dan 2 keer ziek',d.sickOften]]);
 const key='week:'+weekYear(week)+'-W'+String(n).padStart(2,'0');
 return mail(key,'Monkey Town Uithoorn | Weekoverzicht week '+n,
  [status,todo,hours.join('\n'),odd&&'Opvallend\n'+odd],[['Open de app',url]]);
}

// Wat de maandafsluiting nog tegenhoudt, als aantallen.
function monthTodo(db,month){
 const c=monthCheck(db,month);
 const lines=countLines([['Uren ontbreken',c.missing],['Te beoordelen',c.pending],['Aanpassing gevraagd',c.returned],
  ['Ziek, wacht op besluit',c.sick]]);
 const problems=c.problems.length
  ?counted(c.problems.length,'probleem','problemen')+' met personeelsnummers of overlappende uren':'';
 return {todo:c.todo,lines:[lines,problems].filter(Boolean).join('\n')};
}

// Twee dagen voor het einde van de maand.
export function monthDueMail(db,month,url){
 const {todo,lines}=monthTodo(db,month),name=monthName(month);
 const intro=todo?'Er zijn nog '+counted(todo,'punt','punten')+' voor de maandafsluiting van '+name+'.'
  :'Alles in orde: '+name+' kan op de laatste dag worden afgesloten.';
 const subject=todo?'Actie nodig | Maandafsluiting '+name:'Maandafsluiting '+name+' | Alles in orde';
 return mail('maand-actie:'+month,subject,[intro,lines],[['Naar het maandoverzicht',url]]);
}

// Vanaf de 1e van de volgende maand, alleen zolang de maand nog niet is afgesloten.
export function monthReminderMail(db,month,day,url){
 if(closed(db,month+'-01'))return null;
 const {lines}=monthTodo(db,month),name=monthName(month);
 const intro=capital(name)+' is voorbij en nog niet afgesloten. Sluit de maand af, '
  +'dan kunnen de uren naar de loonadministratie.';
 return mail('maand-herinnering:'+month+':'+day,'Herinnering | Maand '+name+' afsluiten',
  [intro,lines&&'Nog te doen\n'+lines],[['Naar de maandafsluiting',url]]);
}

// Totalen van een afsluitversie.
function totals(v){
 const sum=k=>v.rows.reduce((s,r)=>s+(r[k]||0),0);
 return {people:v.rows.length,approved:sum('approved'),sick:sum('sick'),leave:sum('leave'),
  other:sum('special')+sum('closedPaid'),skipped:v.skipped.length};
}
const TOTALS=[['approved','Gewerkt'],['sick','Ziek doorbetaald'],['leave','Verlof'],
 ['other','Overige doorbetaalde uren']];

// Een knop naar één export van één versie. De app (straks de server) geeft na inloggen het bestand.
function exportLink(url,month,version,kind){
 const link=new URL(url);
 link.searchParams.set('maand',month);link.searchParams.set('versie',version);link.searchParams.set('export',kind);
 return link.href;
}
// Na een correctie terwijl een latere maand al is afgesloten: alleen het aantal medewerkers, geen namen.
function saldoNote(db,month){
 const gaps=saldoGaps(db);
 if(!gaps||gaps.month<=month)return '';
 return capital(monthName(gaps.month))+' '+gaps.month.slice(0,4)+' was al afgesloten. Door deze correctie wijkt '
  +'het saldo bij '+counted(gaps.rows.length,'medewerker','medewerkers')+' af van die afsluiting. '
  +'Het verschil telt mee in de eerstvolgende open maand.';
}

// Direct na afsluiten (V1) of na opnieuw afsluiten (V2 en verder). archivedAt: wanneer de kopie buiten de app is
// gecontroleerd; zolang dat er niet is, staat in de mail dat de archivering nog niet is bevestigd.
// De reden van een correctie staat niet in de mail: het is vrije tekst die over medewerkers kan gaan.
export function closingMail(db,month,url,archivedAt){
 const v=monthVersion(db,month);
 if(!v)return null;
 const t=totals(v),name=monthName(month)+' '+month.slice(0,4);
 const summary=['Aantal medewerkers: '+t.people,...TOTALS.map(([k,label])=>label+': '+uur(t[k])),
  'Bewust niet meegeteld: '+counted(t.skipped,'dienst','diensten')].join('\n');
 const who='Afgesloten door '+displayName(db,v.by)+' op '+fullMoment(v.at)+'.';
 const archive=archivedAt?'Gearchiveerd en gecontroleerd op '+fullMoment(archivedAt)+'.'
  :'De archivering is nog niet bevestigd. De beheerder is ingelicht.';
 const links=[['Download de loonadministratie',exportLink(url,month,v.version,'loon')],
  ['Download het uitgebreide maandoverzicht',exportLink(url,month,v.version,'uitgebreid')]];
 const key='maand-v'+v.version+':'+month;
 if(v.version===1)return mail(key,'Loonadministratie '+name+' | Definitief V1',[summary,who,archive],links);
 const before=db.monthVersions.find(x=>x.month===month&&x.version===v.version-1),was=totals(before);
 const head='Er bestaat een eerdere versie (V'+before.version+' van '+fullMoment(before.at)+'). '
  +'Deze versie vervangt V'+before.version+' voor de verwerking.';
 const changed=new Set(monthChanges(db,month).map(c=>c.user)).size;
 const moved=TOTALS.filter(([k])=>was[k]!==t[k])
  .map(([k,label])=>label+': '+uur(was[k]).replace(' uur','')+' → '+uur(t[k]));
 const diff=['De reden van de correctie staat in de app.','Gewijzigde medewerkers: '+changed,...moved].join('\n');
 const parts=[head,diff,saldoNote(db,month),summary,who,archive];
 return mail(key,'CORRECTIE loonadministratie '+name+' | V'+v.version,parts,links);
}
