import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST') return res.status(405).json({error:'POST required'});
 try {
  if(!getApps().length) initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
  const auth=getAuth(), db=getFirestore();
  const token=await auth.verifyIdToken((req.headers.authorization||'').replace(/^Bearer /,''),true);
  if(token.admin!==true) return res.status(403).json({error:'Admin only'});
  const {action,uid,id,data}=req.body||{};
  const log=()=>db.collection('logs').add({actor:token.uid,action,target:uid||id||'site',at:FieldValue.serverTimestamp()});
  if(action==='list') {let users=[],page; do {const r=await auth.listUsers(1000,page); users.push(...r.users.map(u=>({uid:u.uid,email:u.email,name:u.displayName,disabled:u.disabled,created:u.metadata.creationTime,lastLogin:u.metadata.lastSignInTime,admin:u.customClaims?.admin===true})));page=r.pageToken;}while(page);return res.json({users});}
  if(action==='block'||action==='unblock'||action==='deleteUser'){
   const target=await auth.getUser(uid); if(uid===token.uid||target.customClaims?.admin) throw Error('Cannot change administrator');
   if(action==='deleteUser'){await auth.deleteUser(uid);const docs=await db.collection('cvs').where('owner','==',uid).get(); for(const d of docs.docs) await d.ref.delete(); await db.doc('users/'+uid).delete();}
   else {await auth.updateUser(uid,{disabled:action==='block'});if(action==='block')await auth.revokeRefreshTokens(uid);}
  } else if(action==='deleteCV'){await db.doc('cvs/'+id).delete();}
  else if(action==='editCV'){const ref=db.doc('cvs/'+id);const old=await ref.get();if(!old.exists)throw Error('CV not found');await ref.update({title:String(data.title||'Untitled'),content:data.content,updatedAt:FieldValue.serverTimestamp()});}
  else if(action==='settings'){await db.doc('settings/site').set({maintenance:!!data.maintenance,registration:data.registration!==false,templates:Array.isArray(data.templates)?data.templates.slice(0,10):[]},{merge:true});}
  else if(action==='viewCV'){await log();return res.json({ok:true});}
  else throw Error('Unknown action');
  await log();return res.json({ok:true});
 } catch(e){return res.status(400).json({error:e.message});}
}
