# WordForm — Specification (v1)

A single-file, offline HTML app that turns **a form + a Word template** into **.docx documents**.
Each (form, template, saved data) bundle is a **Project**. The app holds many projects.

---

## 1. Concepts

| Term | Meaning |
|---|---|
| **Project** | One WordForm: a Form definition, a Document template, page setup, an output file-name pattern, and the Records collected in Run mode. |
| **Form engine** | Builds/organizes the form: field types, labels, variable keys, validation, layout, ordering, sections. |
| **Word engine** | Rich-text editor for the template (styles, fonts, sizes, colors, lists, tables, images, page breaks) + `.docx` writer + basic `.docx` importer. |
| **Variable** | A placeholder in the document: `{{key}}` or `{{key|formatter}}`. Rendered as a purple "chip" in the editor. `key` = a form field's variable name. |
| **Record** | One saved set of form values (one filled-in form = one output document). |
| **Edit mode** | Change the Form (Form tab) and the Document template (Document tab). |
| **Run mode** | Fill the form, see a live preview, save records, generate `.docx` (one or all), import/export records. |

## 2. Data model (stored in browser `localStorage`, key `wordform.v1`)

```
Project  { id, name, description, createdAt, updatedAt,
           form:    { fields: Field[] },
           doc:     { html, fileName /* pattern, e.g. "Offer - {{full_name}}" */,
                      page: { size: A4|Letter|Legal|A5, orientation, margins{top,right,bottom,left} (mm), font, fontSize } },
           records: Record[] }
Field    { id, type, label, key, required, placeholder, help, default, options[], width: full|half,
           format /* date display format */, min, max }
Record   { id, values: { [key]: value }, createdAt, updatedAt }
```

Field types: `text, textarea, number, date, email, phone, select (dropdown), radio (choice), checkbox (yes/no),
repeat (table / repeating rows), calc (calculated), section (header – not a variable)`.

```
Field(repeat).columns: Column[]   Column { id, key, label, type: text|number|date|select|calc, options[], format, formula }
Record.values[repeatKey] = [ { colKey: value, … }, … ]     // calculated values are never stored, always recomputed
```

## 2b. Repeating rows (v2)
- **Form**: a *Table / repeating rows* field has columns. In Run mode it shows as an editable grid:
  add / duplicate / move / delete rows, live calculated cells, Σ footer.
- **Template**: put `{{items.column}}` inside a **table row** or **list item** (otherwise the enclosing paragraph);
  that block is cloned once per row. `{{items._n}}` = row number.
- **Aggregates** (usable anywhere, do NOT repeat): `{{items.amount|sum}}`, `|avg`, `|min`, `|max`, `|count`, `|join[:sep]`;
  `{{items}}` or `{{items|count}}` = number of rows. Formatters chain after: `{{items.amount|sum|number:2}}`.
- **Calculated**: column formula (`qty * unit_price`, same row) and field formula
  (`subtotal * tax_rate / 100`; `items.amount` inside a field formula = column sum). Safe arithmetic only (+ − * / % ( )).
- **Helpers**: Document → Variables → *Insert table* builds header + repeating row + total row.
  Importing a .docx containing `{{group.col}}` creates the table field and its columns.
  Renaming a column/group key rewrites the template, formulas and saved records.
- **CSV**: a table field is one cell holding JSON (`[{"description":"…","qty":"2"}]`); JSON export is native.
- Sample project: *Invoice* (line items, amount = qty × price, subtotal, tax, total, repeated summary list).

## 3. Template language

- `{{key}}` – value of the field. Unknown keys are left untouched and flagged.
- Formatters (chainable): `upper`, `lower`, `title`, `capitalize`, `date:FORMAT` (tokens `YYYY YY MMMM MMM MM M DD D dddd`),
  `number[:decimals]` (thousand separators), `yesno[:Yes text/No text]`, `check` (☒/☐), `default:text`,
  `vnd` (Vietnamese grouping: 6.500.000), `words[:ngàn]` (amount in Vietnamese words: `{{rent|words:ngàn|capitalize}}` →
  “Sáu triệu năm trăm ngàn”).
- Lists: `<ul data-style="dash">` produces “-” bullets in Word (common in Vietnamese contracts).
- Word layout: short tables (≤ 8 rows, e.g. signature blocks) are kept on one page; short all-bold label lines
  (“Điều 2: …”, “Tiền cọc dùng để:”) are kept with the next paragraph. Paragraphs/bullets whose content is entirely
  conditional disappear when the condition is false.
  Example: `{{start_date|date:MMMM D, YYYY}}`, `{{notes|default:None}}`, `{{name|upper}}`.
- Date fields default to their field-level display format (default `DD/MM/YYYY`). Checkboxes default to `Yes/No`.
- Textarea line breaks become line breaks in Word.
- System variables: `{{_date}}` (today), `{{_index}}` (record number), `{{_project}}` (project name).

## 3b. Conditional content (v3)
- Syntax: `{{#if expr}} … {{else}} … {{/if}}` and `{{#unless expr}} … {{/unless}}`; blocks can nest.
- Expressions: `key` (is filled / checked / table has rows), `not key`, `key == "text"`, `!=`, `>`, `<`, `>=`, `<=`,
  `contains`, combined with `and` / `or` (no parentheses). Numbers compare numerically, `YYYY-MM-DD` dates compare correctly,
  text compares case-insensitively; checkbox == yes/no works. `items.qty` inside a repeating row = that row's value;
  outside = column sum. Calculated fields can be tested too (`total > 1000`).
- Placement rules:
  - **Inline** – markers inside one paragraph hide just that text.
  - **Block** – markers alone in their own paragraphs hide everything between (paragraphs, lists, tables);
    marker-only paragraphs never appear in the output.
  - **Table rows** – `{{#if}}` in the first cell and `{{/if}}` in the last cell (of the same or a later row) hides those whole rows.
  - Inside a repeating row/list item, conditions are evaluated per row.
- Editor: orange condition chips (double-click to edit); sidebar *Conditional content* builder: pick field + test + value,
  then *Show only if…* wraps the selection, or the paragraph / table row at the cursor; *+ Otherwise* inserts `{{else}}`.
  The Check panel warns about unbalanced `{{#if}}`/`{{/if}}` and conditions on unknown fields; variables used only in
  conditions count as “used”. Renaming a field rewrites conditions too. Unbalanced markers are left visible in output.

## 3c. Capture engine – image → form (v4)
Goal: import a photo (customer ID card, filled form…, usually the same layout) and have its values typed into the form.

**Pipeline per image:** load (EXIF-rotated) → **QR** (if enabled) → **text recognition** (Local OCR *or* AI vision) →
**field mapping rules** → post-processing by field type → **review screen** (image beside editable values, uncheck to skip)
→ fill the Run form (single) or save records directly (batch).

| Engine | How | Strengths | Limits |
|---|---|---|---|
| **QR (CCCD)** | `BarcodeDetector` when available, else jsQR (CDN). Vietnamese chip CCCD QR = `số CCCD \| CMND cũ \| họ tên \| ngày sinh \| giới tính \| nơi thường trú \| ngày cấp` | Exact data, no OCR errors | Only cards with QR; QR must be sharp in the photo |
| **Local OCR** | Tesseract.js 5 (WASM, CDN, `vie+eng`), runs in the browser, image never leaves the PC | Free, private, works offline after first download (~15 MB, cached) | Accuracy depends on photo quality; Vietnamese diacritics sometimes wrong; needs per-field rules |
| **AI vision** (add-in, **off by default**) | Claude (`claude-opus-5-5`) via the official JS SDK in the browser, structured JSON output with one property per field | Most accurate, understands any layout, no rules needed | Needs the user's API key (stored only in this browser), internet, small cost per image; the image is sent to Anthropic |

**Mapping (per project, Edit › Capture):** for each field choose a source:
- *Not captured* · *QR part* (Số CCCD, Họ tên, Ngày sinh, Giới tính, Nơi thường trú, Ngày cấp, CMND cũ) ·
  *Text in image* · *Fixed value*.
- *Text in image* (local OCR): **label rule** – the text after a label on the same line, or the next N lines; options:
  occurrence (2nd “ĐC”), stop-before text, or a **regex** instead; cleanup: as read / digits only / Title Case / UPPER.
  Labels match without accents so OCR diacritic errors don't break them. **Teach by clicking**: load a sample image, press 🎯
  on a field, click the line that holds its value → the rule is written for you.
- With AI vision, *Text in image* fields are read by Claude; the label box becomes an optional hint.
- **CCCD preset / Suggest** auto-maps fields by name (name/tên, CCCD/ID, ngày sinh, địa chỉ, ngày cấp…) – fields that already
  have a default (e.g. landlord data) are left alone.
- Post-processing by field type: dates → YYYY-MM-DD (dd/mm/yyyy, ddmmyyyy), numbers (6.500.000 → 6500000), phone digits,
  dropdowns matched without accents (Nam → Ông, Nữ → Bà when the options are Ông/Bà).

**Add-ins (Projects › 🧩 Add-ins, saved per browser):** *Claude AI vision* is off by default. While off, the AI engine is
hidden, the Anthropic SDK is never loaded, `aiExtract` refuses to run, and projects saved with AI vision use Local OCR (their
setting is kept, so turning the add-in back on restores it). Turning it off offers to delete the saved API key.

**Offline bundle (`vendor/`, ~14 MB, keep next to WordForm.html):** jsQR, tesseract.js 5.1.1 + core (SIMD and
non-SIMD, LSTM), Vietnamese + English language data. Loaded with `<script>` tags so it works from `file://` (double-click):
the engine and worker run from a single `blob:` worker and language data is passed in directly — no `fetch()`.
One-line patch in the bundled worker (tesseract.js 5.1.1 joins `lang.data` instead of `lang.code` in `initialize`).
Without `vendor/` the same libraries come from the jsDelivr CDN. AI vision always needs internet.
Rebuild: `vendor/build-vendor.js` (see `vendor/README.txt`).

**Run mode:** “📷 From image” on the form (fills the current form for review) and “📷 Images → records” (several images,
review each, *Save & next*). Repeating-row tables are not captured in v4.

## 3d. Phone (Android) Run app (v5)
Goal: projects are designed on the PC; on an Android phone people only **run** them — fill the form (typing or camera),
produce the Word file, and **send it to print**.

- **Same app, run-only mode:** `WordForm.html?app=run`. No Form/Document/Capture editing; projects list shows Run / Delete only.
  Phone layout: one column with tabs **Form · Preview · Records**, a bottom action bar (Save · Word · Print).
- **PC → phone:** Projects › card › **📱 For phone** exports `<name>.wordform.json` (form, template, page setup, capture rules;
  no records). Send it by Zalo / Drive / e-mail / USB, then on the phone: **Import project**.
  Re-importing a newer export of the same project **updates it in place and keeps the phone's records** (matched by `sourceId`).
- **Output on the phone:**
  - **🖨 Print** – Android's print dialog (any installed printer service, or *Save as PDF*), page size/margins from the project.
  - **⇩ Word** – the .docx is saved to Downloads (or shared directly when the browser allows sharing that file type).
  - Records can be exported (JSON/CSV) and imported on the PC.
- **Camera capture:** live camera view (back camera) that **reads a CCCD QR automatically** as soon as it is in view, plus a
  shutter button for a photo that is then read with local OCR; falls back to the phone's camera app / gallery
  (`<input capture>`) where live camera isn't allowed. Then the usual review screen.
- **Install & offline:** `manifest.webmanifest` + `sw.js` + icons. When served over **HTTPS**, Chrome offers *Install app*
  (home-screen icon, full screen) and caches WordForm.html + `vendor/` so it works offline. Live camera and sharing need HTTPS
  (or localhost); over plain http on the LAN the app still runs with camera-app photos, Word download and Print.

## 4. Edit mode

### 4.1 Form tab (Form engine)
- Palette to add fields; canvas list with live mini-preview of each field.
- Reorder by drag-and-drop or ↑/↓; duplicate; delete (warns if used in the document).
- Properties panel: label, variable key, type, required, placeholder, help text, default (`today` for dates),
  options (select/radio), date display format, min/max (number), width (full/half → 2-column layout).
- Variable key auto-follows the label until the key is used/edited. **Renaming a key propagates** to the
  document template, the file-name pattern and all saved records.
- Consistency banner: variables used in the document that have no field → one-click "Create fields".

### 4.2 Document tab (Word engine)
- Page-like WYSIWYG editor sized to the real page (A4/Letter…, margins, default font & size).
- Toolbar: undo/redo, paragraph style (Normal, H1–H3, Quote), font, size (pt), bold/italic/underline/strike,
  text color, highlight, clear formatting, align L/C/R/Justify, bullets, numbering, indent/outdent,
  table (grid picker + add/delete row/column, borders on/off, delete), image (PNG/JPG/GIF), page break, horizontal line.
- Variables panel: click to insert a chip at the cursor, with optional formatter. Typing `{{key}}` auto-converts to a chip.
  Double-click a chip to change its formatter.
- Check panel: unknown variables (red) and form fields not used in the template.
- Output file-name pattern (supports variables).
- Paste is sanitized (keeps basic formatting, drops scripts/junk), `{{…}}` in pasted text becomes chips.
- **Import .docx** as template (basic: paragraphs, headings, bold/italic/underline/strike, colors, sizes, fonts,
  alignment, lists, tables, images, page breaks). Found `{{variables}}` can auto-create form fields.
- **Export template .docx** (tokens kept as `{{…}}` text).

## 5. Run mode
- Left: records list (search, select, new). Middle: the generated form (validation: required, email, number min/max).
  Right: live page preview with values highlighted, missing values shown as `[Label]`.
- Save (Ctrl+S), Save as new, Clear/New, Delete record. Unsaved-changes indicator and guard.
- **Download .docx** for the current values; **Download all (.zip)** for all (filtered) records; **Print / PDF**.
- **Export records** as JSON or CSV (UTF-8 with BOM for Excel). **Import records** from JSON or CSV
  (columns matched by key, then label; `,` `;` or tab delimiter auto-detected; dates `DD/MM/YYYY` accepted).

## 6. Projects
- Home screen: create, open (Edit/Run), duplicate, export (`.wordform.json`, optionally with records), import, delete.
- Sample project ("Offer letter") to demonstrate everything.
- Autosave (debounced) to localStorage; status indicator in the header.

## 7. Technical
- One `WordForm.html`, no dependencies, works offline (`file://`).
- DOCX writer: hand-written OOXML (document, styles, numbering, settings, core props, media) + ZIP writer (store, CRC-32).
- DOCX reader: ZIP reader using the browser's `DecompressionStream('deflate-raw')`.

## 8. Known limits (v1) / next steps
- Repeating rows cannot be nested. Conditions have no parentheses, and a condition must open and close inside a
  repeating row if it uses that row's values.
- No headers/footers/page numbers in the output; no merged rows (rowspan).
- `.docx` import is "good basic" – complex layouts (text boxes, columns, floating images) are simplified.
- localStorage ≈ 5 MB: large images can fill it → move to IndexedDB in v2.
