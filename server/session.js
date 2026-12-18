// Alleen op de server. Gebruik de Supabase Auth-client en het token uit de aanvraag.
import {accountFor,viewFor,apply,check} from '../v2/model.js';

async function verifiedEmail(auth,token){
 check(typeof token==='string'&&token.trim(),'Geen toegang.');
 const {data,error}=await auth.getUser(token);
 check(!error&&data?.user?.email_confirmed_at,'Geen toegang.');
 return data.user.email;
}

// De server leest zelf de volledige database. De browser ontvangt uitsluitend het resultaat.
export async function sessionData(db,auth,token){
 const actor=accountFor(db,await verifiedEmail(auth,token));
 return {actorId:actor.id,data:viewFor(db,actor)};
}

// De database moet de versie vergelijken en bijwerken in één transactie.
export async function saveAction(store,auth,token,{version,op,p}){
 const email=await verifiedEmail(auth,token);
 const current=await store.read();
 const actor=accountFor(current.db,email);
 const conflict='Iemand heeft intussen iets gewijzigd. Vernieuw de pagina en controleer je invoer.';
 check(Number.isSafeInteger(version)&&version===current.version,conflict);
 const next=apply(current.db,actor.id,op,p);
 check(await store.save(version,next),conflict);
}
