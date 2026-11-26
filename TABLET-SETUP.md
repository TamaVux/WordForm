# WordForm on your parents' tablet (GitHub Pages, works offline)

After this, the tablet has a **WordForm icon** that opens the app full-screen,
**with no internet and no PC needed**. You do the setup once. Your parents only tap the icon.

## What goes online (and what doesn't)
Only the app itself is uploaded. That means the files in the `web` folder: the app page, icons and the offline OCR files.
**Projects, records, contracts and `output/` are never uploaded.** You bring the project to the tablet by hand (step 3).

## 1. Build the upload folder (on the PC)
```powershell
node tools\build-web.js
```
This creates the `web` folder (about 14 MB). Run it again whenever you change WordForm.html.
It keeps `web\.git`, the link to GitHub.

## 2. GitHub Pages (done)
- Repo: https://github.com/TamaVux/WordForm (public; holds only the `web` folder)
- App address: **https://tamavux.github.io/WordForm/**
- The `web` folder on the PC is linked to that repo (it has its own `.git`), so publishing is one push.

## 3. Set up the tablet (once per tablet)
1. On the tablet, open **Chrome** and go to **https://tamavux.github.io/WordForm/**.
2. Tap Chrome's **⋮ menu → Install app** (or **Add to Home screen**). A WordForm icon appears.
3. Open WordForm **from the icon** and leave it open for about 1 minute on Wi-Fi.
   This is when it stores the offline OCR files.
4. Get the project onto the tablet:
   - On the PC, on the project card, tap **📱** to export the phone version (it has no records).
   - Send the `.wordform.json` file to the tablet through Zalo, Google Drive, email or USB.
   - On the tablet, in WordForm, tap **Import project** and pick the file.
5. **Test offline:** turn on airplane mode, open WordForm from the icon, fill a record, then tap **Word** and **Print**.
   Keep this test: it shows the tablet no longer needs the internet.

## Updating later
- **New version of the app:** in the WordForm folder, run
  `node tools\build-web.js; cd web; git add -A; git commit -m "update"; git push; cd ..`
  (or just ask Claude to "publish WordForm"). GitHub updates the site within about a minute.
  The tablet picks up the update the next time WordForm opens while online. If it doesn't show yet, close and reopen the app.
- **Changed template:** export it with 📱 again, then import it on the tablet.
  It updates the existing project, and records already on the tablet are kept.

## Good to know
- Records live **only on that tablet**, inside Chrome's storage for this app.
  - Don't "Clear data" for Chrome, and don't uninstall the app: that deletes them.
  - When you visit, use **Records → Export** to make a backup.
- The live camera scan works here, because the site is https.
- Never upload `.wordform.json` files or the `output/` folder to the repo: a public repo can be seen by anyone.
