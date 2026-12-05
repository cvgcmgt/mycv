import {initializeApp,cert} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {readFileSync} from 'node:fs';
const email=process.argv[2];if(!email)throw Error('Usage: node set-admin.mjs EMAIL');initializeApp({credential:cert(JSON.parse(readFileSync('service-account.json','utf8')))});const auth=getAuth(),u=await auth.getUserByEmail(email);await auth.setCustomUserClaims(u.uid,{...u.customClaims,admin:true});console.log('Admin assigned. Log out and log in again.');
