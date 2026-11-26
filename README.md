# WordForm

Fill in a form → get a finished Word document. Made for paperwork that is always the same document with different details:
contracts, receipts, letters, applications.

- **Form engine:** build the form (text, dates, money, dropdowns, checkboxes, tables with repeating rows…).
- **Word engine:** write the document template, with `{{variables}}` where the form values go.
- **Run mode:** fill the form, preview the page, then export it **Word (.docx)** or **Print / PDF**.
  Every filled form is saved as a record you can reopen, copy, export and import.
- **Capture:** read a CCCD's QR code or a photo (built-in Vietnamese OCR) straight into the form.
- Everything runs on your own device and **works offline**. Nothing is sent anywhere.

---

## Downloads

| For | Download | What it is |
|---|---|---|
| **Android phone / tablet** | [**WordForm.apk**](https://github.com/TamaVux/WordForm/releases/latest/download/WordForm.apk) | The Android app (Run mode: fill, Word, Print, camera) |
| **Windows PC** | [**WordForm-PC.zip**](https://github.com/TamaVux/WordForm/releases/latest/download/WordForm-PC.zip) | The full app with Edit mode: create forms and templates |
| Phone, without installing an APK | https://tamavux.github.io/WordForm/ | Same Run app in Chrome (*⋮ → Install app*) |

These links always give the **newest version**. Older versions and what changed in each:
**[Releases](https://github.com/TamaVux/WordForm/releases)**. Each release also has the files with the version number in the name,
for example `WordForm-v1.0.0.apk`.

---

## Install

### Android (phone or tablet)
1. On the device, open the **WordForm.apk** link above in Chrome. It downloads.
2. Tap the downloaded file (or open it from **Files → Downloads**).
3. The first time, Android asks to **allow installing apps from this source**: tap **Settings**, turn it on, then go back.
4. Tap **Install**. Google Play Protect may warn about an app from an "unknown developer". Tap **More details → Install anyway**.
   WordForm isn't in the Play Store; it's signed by its own key.
5. Open **WordForm** from the home screen.

**Updating:** download the new APK and install it the same way. It installs over the old one and **keeps all projects and records**.
To go back to an older version, uninstall first (this deletes the records on that device, so export them first), then install the older APK.

### PC (Windows)
1. Download **WordForm-PC.zip** and unzip it, for example to `Documents\WordForm`.
2. Double-click **WordForm.html**. It opens in Edge or Chrome. Everything works offline, OCR included.
3. Keep the `vendor` and `icons` folders next to `WordForm.html` (they hold the offline OCR and icons).

**Updating:** unzip the new version **into the same folder** (replace the files) and keep opening the same `WordForm.html`.
Your projects are stored in the browser for that file's location, so moving the folder makes the projects look empty.
Before moving, use **Export project** and import it again in the new location.

---

## How to use

### 1. Create a project (PC)
Home → **+ New project** (or **Add sample project** to see a finished example). A project = a form + a Word template + its records.

### 2. Build the form (Edit → Form)
- Add fields from the left palette; set label, type, required, default value, options.
- Field types: short text, paragraph, number (use `|vnd` or `|words` in the template for money), date, phone, email,
  dropdown, single choice, yes/no, calculated, section header, and **table (repeating rows)** for lists such as items or people.
- Each field has a **variable key** (for example `tenant_name`); that is the name you use in the template.

### 3. Write the template (Edit → Document)
Write the document like in Word (fonts, bold, lists, tables, images, page breaks).
Insert form values from the **Variables** panel, or type them:

| You write | You get |
|---|---|
| `{{tenant_name}}` | the value of the field |
| `{{tenant_name\|upper}}` | NGUYỄN VĂN A |
| `{{rent\|vnd}}` | 6.500.000 |
| `{{rent\|words:ngàn\|capitalize}}` | Sáu triệu năm trăm ngàn |
| `{{start_date\|date:DD/MM/YYYY}}` | 01/12/2026 |
| `{{notes\|default:Không}}` | the notes, or "Không" when empty |
| `{{_date}}` · `{{_index}}` | today · record number |
| `{{#if deposit}} … {{else}} … {{/if}}` | text shown only when a condition is true |
| a table row with `{{items.name}}` · `{{items.qty}}` | one row per item; `{{items.qty\|sum}}` for the total |

Conditions can use `==`, `!=`, `>`, `<`, `contains`, `and`, `or`. The **Check** panel shows variables that don't match a field.
You can also **Import .docx** to start from an existing Word file.

### 4. Capture from images (Edit → Capture, optional)
- **CCCD preset:** fills name, ID number, date of birth, sex and address from the QR code on a Vietnamese chip ID card.
- **Text in image:** reads printed text with offline OCR. For each field, set the label it follows (for example "Họ và tên"),
  or press 🎯 and click the right line on a sample photo.
- In Run mode: **📷 From image** fills the form. You always get a review screen before anything is saved.

### 5. Run: fill, save, print (Run mode)
- Fill the form. The preview on the right updates as you type.
- **Save** stores the record; **Save as new** makes a copy.
- **Word** downloads the .docx; **Print** prints or saves a PDF.
- **Records:** search, reopen, **Download all (.zip)**, export/import as JSON or CSV (CSV opens in Excel).

### 6. Send a project to a phone or tablet
1. PC: on the project card, tap **📱** (export for phone). This saves `<name>.wordform.json`, without records.
2. Send that file to the phone (Zalo, Google Drive, email, USB cable).
3. Phone: WordForm → **Import project** → pick the file.

To change a template later: edit it on the PC, export with 📱 again, and import on the phone.
It **updates** the existing project; records on the phone are kept.

### On the phone
- Tabs **Form · Preview · Records**. Bottom bar: **Save · Word · Print**.
- **Word** opens Android's Share screen: open the file in Word, send it by Zalo or email, save it to Drive, or send it to a printing app.
- **Print** opens Android's print screen: choose the printer, or **Save as PDF**.
- **📷** opens the camera. A CCCD's QR code is read automatically when it's in the frame; or take a photo for OCR.

---

## Your data

- Projects and records live **only on the device** where you made them (in the app / browser storage). There's no cloud account.
- **Back up** now and then: on the PC use **Export project** (with records); on the phone use **Records → Export**.
- Uninstalling the Android app, or clearing its storage, **deletes its records**. Export them first.

---

## Hướng dẫn nhanh (cho người dùng điện thoại / máy tính bảng)

1. Mở biểu tượng **WordForm**.
2. Chọn hồ sơ (ví dụ *Hợp đồng thuê căn hộ*) → bấm **▶ Run**.
3. Điền thông tin vào **Form**. Có thể bấm **📷** để quét mã QR trên CCCD, thông tin sẽ được điền tự động.
4. Bấm **Preview** để xem trước trang giấy.
5. Bấm **Save** để lưu.
6. Bấm **Print** để in (chọn máy in, hoặc *Lưu dưới dạng PDF*), hoặc bấm **Word** để gửi file Word qua Zalo / email.
7. Mở lại hồ sơ cũ: bấm tab **Records** và chọn tên.

---

## For developers

- The whole app is one file, `WordForm.html`, plain JavaScript with no framework. The offline OCR/QR libraries are in `vendor/`.
- `node tools/build-web.js [version]` builds `web/` (phone site and Android app content) and `dist/WordForm/` (PC version).
- `android/` is the Capacitor Android project. `PrintPlugin.java` connects Print to Android's print screen.
- `node tools/serve.js` serves the folder on the local Wi-Fi for testing on a phone.
- **Release:** push a tag like `v1.2.0`. The [Release workflow](.github/workflows/release.yml) builds the signed APK and the PC zip,
  creates the GitHub Release and updates the phone site. "Run workflow" on the Actions tab makes a test build without releasing.
- The APK signing key is stored only as repository secrets and in an offline backup; it isn't in this repo.
- Technical details: [SPEC.md](SPEC.md).

Bundled libraries: Tesseract.js (Apache-2.0), jsQR (Apache-2.0), Capacitor (MIT). See `vendor/LICENSES.txt`.
