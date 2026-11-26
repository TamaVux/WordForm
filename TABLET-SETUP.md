# WordForm on a phone or tablet: setup checklist

Downloads and full instructions are in the [README](README.md). This is the short checklist for setting up a device.

## 1. Install the app (once per device)
**Recommended: the Android app (APK).**
1. On the tablet, open https://github.com/TamaVux/WordForm/releases/latest/download/WordForm.apk in Chrome.
2. Open the downloaded file, allow "install unknown apps" for Chrome or Files, and tap **Install**.
   If Play Protect warns: **More details → Install anyway**.

*Alternative, no APK:* open https://tamavux.github.io/WordForm/ in Chrome → **⋮ → Install app**,
then open it from the icon once on Wi-Fi (for about a minute) so it stores the offline OCR files.

## 2. Bring the project to the device
1. On the PC, on the project card, tap **📱** to export the phone version (it has no records).
2. Send the `.wordform.json` file to the tablet through Zalo, Google Drive, email or USB.
3. On the tablet, in WordForm, tap **Import project** and pick the file.

## 3. Test
Turn on airplane mode, then open WordForm → **Run**, fill a record, tap **Save**, **Word** (Share screen) and **Print**.
The version number is shown at the bottom of the home screen.

## Updating
- **New app version:** ask Claude to "release WordForm vX.Y.Z" (it pushes a tag; GitHub builds the APK and PC zip and updates the website).
  On the tablet, download WordForm.apk again and install it over the old one. Projects and records are kept.
- **Changed template:** export it with 📱 again, then import it on the tablet. It updates the project and keeps the records.

## Good to know
- Records live **only on that device**. Uninstalling the app (or clearing its data) deletes them.
  When you visit, use **Records → Export** to make a backup.
- The APK must always be signed with the key in `signing/` (also stored as GitHub secrets). Keep a backup of that folder.
- Never put `.wordform.json` files, `output/` or `signing/` in the repo. The repo is public.
