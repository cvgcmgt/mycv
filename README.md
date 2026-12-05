# MyCV — Setup guide
Target URL: https://mycv.vercel.app (subject to availability). Footer: ©CVCHL.

## 1. Firebase setup
1. Open https://console.firebase.google.com and create a project.
2. Project settings > General > Your apps > Web app. Copy the configuration into `firebase-config.js` (replace all placeholder values).
3. Authentication > Sign-in method: enable Email/Password and Google. Authentication > Settings > Authorized domains: add `mycv.vercel.app` and your actual deployment domain.
4. Firestore Database > Create database, production mode. Open Rules, replace with `firestore.rules`, and publish.
5. Project settings > Service accounts > Generate new private key. Keep this JSON private. Do not upload it to GitHub or put it in client-side JS.

## 2. GitHub and Vercel
1. Extract the ZIP. Upload the contents of the MyCV folder to a new GitHub repository (not the service account key).
2. Vercel > Add New > Project > import repository. Framework Preset: Other. Root directory: folder containing package.json. No build command or output directory override required.
3. Before deploying, Settings > Environment Variables: create `FIREBASE_SERVICE_ACCOUNT` and paste the entire service account JSON as its value. Enable Production. Keep it server-side only.
4. Deploy. Under Domains add `mycv.vercel.app` if available. If unavailable choose a different name and update firebase authorized domains, sitemap, robots and canonical URL.

## 3. Admin account
Register on the deployed site first. On your own computer install Node.js, open a terminal in the extracted folder, run `npm install`. Save the downloaded private service account JSON locally as `service-account.json` (never commit it). Run:
```
node set-admin.mjs your-email@example.com
```
Log out and back in. Open `/admin`. The custom claim is checked by Firestore rules and the server API. No default admin password is included.

## 4. Usage
Users create and save CVs, upload compressed photo/signature, reorder or hide sections, edit saved CVs, and download editable Word documents or use browser Print > Save as PDF. Ten style variants share the traditional CV structure. Admins can list accounts, view/edit/delete/download stored CVs, block/unblock/delete ordinary accounts, send reset emails, export user CSV, toggle templates and site settings. Admin CV edits require manual Save. Images are stored as compressed data in Firestore to avoid requiring Storage. No real data from the supplied sample CV is embedded.

## 5. Important limitations and launch checklist
- Code syntax checked; live Firebase/Vercel integration and Word export have not been tested with real credentials. Test using two ordinary accounts and an admin before public launch.
- PDF is via browser print, not a one-click PDF generator. Word output is editable and uses a simpler layout than the preview. Ten variants are CSS styles rather than ten distinct document layouts.
- Registration toggle applies to the provided registration API and Google UI, not all direct Firebase signup calls. For strict server-enforced signup restrictions, use an Identity Platform blocking function or controlled identity provisioning. Maintenance mode restricts normal CV writes via rules, but does not disable all Firebase access. Disabled accounts may retain already-issued client tokens until expiry. Admin API checks revocation.
- No download statistics, automated database backup, template creation/upload UI, custom account profile editor, or complete audit trail. Admin logs record supported API actions, not every database read or browser download. CSV is Excel-compatible, not XLSX. Admin list reads all users/CVs; add pagination before large-scale use.
- Add abuse protection/rate limits/App Check, server-side schema validation, stronger access and audit controls, retention/deletion policy and operator contact before public launch. Do not treat the privacy page as legal advice. Disclose admin access clearly, and restrict access to authorized support needs. Do not store passwords or private keys in Firestore.
- Firebase/Vercel usage limits and costs depend on plans. CDN scripts and network access required. Do not expose service-account.json.
