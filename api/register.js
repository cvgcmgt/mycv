import {initializeApp,getApps,cert} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getFirestore} from 'firebase-admin/firestore';
export default async function(req,res){if(req.method!=='POST')return res.status(405).end();try{if(!getApps().length)initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});const s=(await getFirestore().doc('settings/site').get()).data();if(s?.registration===false||s?.maintenance) return res.status(403).json({error:'Registration closed'});const {email,password,name}=req.body;await getAuth().createUser({email,password,displayName:name});res.json({ok:true});}catch(e){res.status(400).json({error:e.message});}}
