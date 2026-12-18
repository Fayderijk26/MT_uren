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
