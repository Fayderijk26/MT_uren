import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pilotRoster} from '../v2/pilot.js';

test('Heropenen behoudt middernacht en een open scherm verdwijnt na deactiveren',async()=>{
 const data=pilotRoster(),app={},events={};
 data.extra.push({user:'isis',date:'2027-01-05',start:'00:00',end:'02:00'});
 let stored=JSON.stringify(data);
 const storage={getItem:()=>stored,setItem:(key,value)=>{stored=value}};
 Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
 Object.defineProperty(globalThis,'sessionStorage',{value:{getItem:()=>'isis'},configurable:true});
 globalThis.fetch=async url=>({json:async()=>JSON.parse(fs.readFileSync(new URL(url),'utf8'))});
 globalThis.document={querySelector:id=>id==='#app'?app:{addEventListener(){}},addEventListener(){}};
 globalThis.window={addEventListener:(event,fn)=>{events[event]=fn}};
 await import('../v2/app.js');
 assert.equal(JSON.parse(stored).extra.at(-1).start,'00:00');
 assert.match(app.innerHTML,/Mijn|Vandaag/);
 data.people.find(p=>p.id==='isis').active=false;
 stored=JSON.stringify(data);
 events.storage();
 assert.match(app.innerHTML,/niet meer actief/);
 assert.doesNotMatch(app.innerHTML,/value="isis"|Hoofdmenu/);
});

test('Eva plant nieuwe contracturen, ziet de huidige uren en kan de ingangsdatum terugvinden',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-18T12:00Z')});
 const app={},events={},dialog={querySelector(){return null},setAttribute(){},showModal(){this.open=true},close(){this.open=false}};
 let stored=JSON.stringify(pilotRoster());
 const storage={getItem:()=>stored,setItem:(key,value)=>{stored=value}};
 Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
 Object.defineProperty(globalThis,'sessionStorage',{value:{getItem:()=>'eva',setItem(){}},configurable:true});
 const listen=(key,fn)=>(events[key]??=[]).push(fn);
 dialog.addEventListener=listen;
 globalThis.document={querySelector:id=>id==='#app'?app:dialog,addEventListener:listen};
 globalThis.window={addEventListener:listen,scrollTo(){}};
 globalThis.FormData=class extends URLSearchParams{constructor(form){super(form.fields)}};
 await import('../v2/app.js?wijzigen');
 const click=(act,id)=>events.click[0]({target:{closest:()=>({dataset:{act,id}})}});
 click('page','team');
 assert.match(app.innerHTML,/Medewerkers/);
 click('page','people');
 click('person','elise');
 assert.match(dialog.innerHTML,/Contractwijziging vanaf/);
 const fields={name:'Elise B',contract:'vast',contractHours:'32',areas:'Keuken',tracksHours:'yes',
  role:'employee',contractFrom:'2027-01-01',employedFrom:'',employedThrough:''};
 events.submit[0]({preventDefault(){},target:{dataset:{op:'savePerson',id:'elise'},fields,elements:{}}});
 await navigator.locks?.request('monkeytown-pilot-nov2026',()=>{});
 assert.equal(dialog.open,false,dialog.innerHTML.slice(0,200));
 assert.equal(JSON.parse(stored).people.find(p=>p.id==='elise').contractHours,32);
 assert.match(app.innerHTML,/Elise B[^]*?24 uur per week[^]*?01-01-2027[^]*?32 uur per week/);
 for(const fn of events.change)fn({target:{id:'profile',value:'elise',dataset:{}}});
 click('page','hours');
 assert.match(app.innerHTML,/Norm december: 104u/);
 for(const fn of events.change)fn({target:{name:'month',value:'2027-01',dataset:{view:'month'}}});
 assert.match(app.innerHTML,/Norm januari: 138u 40m/);
});
