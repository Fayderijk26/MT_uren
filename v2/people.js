import {activePeople,displayName,contractAt,plannedContracts} from './model.js';
import {card,line,button,subtabs,roleNames,areaNames} from './view.js';

// Subkopjes onder Rooster, alleen voor de bedrijfsleider.
export const rosterTabs=(actor,page)=>actor.role==='admin'
 ?subtabs([['Teamrooster','team',0],['Medewerkers','people',0]],page):'';

// Eén regel per persoon: rol, contracturen en telefoonnummer, met de knop Wijzigen.
const terms=c=>(c.contract==='uren'?'Oproep':'Vast')+' · '+c.contractHours+' uur per week';
const personRow=db=>p=>{
 const current=contractAt(p);
 const planned=plannedContracts(p).map(c=>' · Vanaf '+c.contractFrom.split('-').reverse().join('-')
  +' · '+terms(c)+(c.tracksHours===false?' · Geen uren':'')).join('');
 const info=roleNames[p.role]+' · '+terms(current)+' · '+areaNames(p.areas)
  +(current.tracksHours===false?' · Geen uren':'')+(p.phone?' · '+p.phone:'')+planned;
 return '<div class="compact">'+line(displayName(db,p.id),info,button('Wijzigen','person',p.id))+'</div>';
};

export function peoplePage(db,actor){
 const add=button('Medewerker toevoegen','person','',true);
 const inactive=db.people.filter(p=>p.active===false)
  .map(p=>'<div class="compact">'+line(displayName(db,p.id),roleNames[p.role],
   button('Weer actief maken','reactivate',p.id))+'</div>');
 return rosterTabs(actor,'people')+card('Medewerkers',add+activePeople(db).map(personRow(db)).join(''))
  +(inactive.length?card('Inactief',inactive.join('')):'');
}
