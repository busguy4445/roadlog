ROADLOG – FIRST WORKING PROTOTYPE

Files:
- index.html: app interface
- app.js: workday, expense, reports, local database and backup logic
- manifest.webmanifest: iPhone home-screen app metadata
- sw.js: offline app shell cache
- icon-192.png and icon-512.png: app icons

IMPORTANT:
1. This is a local-first prototype. Records are stored in IndexedDB in the browser on the device.
2. Use Reports > Download full backup regularly and save the JSON file in iCloud Drive.
3. Do not clear Safari website data unless you have a recent backup.
4. The app does not perform GPS tracking.
5. Currency totals are kept in their original currency; this prototype does not convert CAD and USD.
6. Before using for official payroll, tax or reimbursement reporting, test and reconcile the exports.

DEPLOYMENT:
Upload all files to the root of a GitHub repository, then enable GitHub Pages:
Repository > Settings > Pages > Deploy from a branch > main > /(root) > Save.
Wait for the published Pages URL. Open it in Safari on iPhone, tap Share > Add to Home Screen.
