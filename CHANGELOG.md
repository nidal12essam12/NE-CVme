# Changelog · سجل التغييرات

All notable changes to CVMe (سيرتي | CVMe) are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

كل التغييرات المهمة في سيرتي | CVMe مكتوبة هنا.

## How to read this log

CVMe was built and tested through six internal versions before it was published. Those internal versions were never released separately and no release dates were recorded, so this log has none. **v1.0.0 is the first public release on GitHub, and it equals internal version 6.** The history that led to it is kept below, merged from the original per-version changelog files (versions 2 to 6).

## [Unreleased]

### Fixed
- **PDF: dash order on mixed Arabic/English lines.** In an Arabic CV, a language such as "English – Fluent" or a certification such as "Responsive Web Design – freeCodeCamp – 2021" was drawn with a dash moved to the other end of the line (for example "English Fluent –"). The same happened with an Arabic certification in an English CV. Cause: the PDF engine resolved text direction separately for each text node, so the dash after a bold name had no neighbours. It is now resolved over the whole text block, like the browser does. The preview was always correct.
- `CHROME_PATH` is now read by the tests, as the docs already said (`CHROME` still works).
- Docs: the ATS wording no longer says the PDF is "what ATS needs". It now says Arabic text and Arabic dates may be read less reliably and suggests an English version for international applications. The LinkedIn section now says the import tests use synthetic exports and real-account exports are not verified.
- The sample PDF `screenshots/sample-cv-ar.pdf` and `screenshots/pdf-page-ar.png` were regenerated with the fix.

### Added
- **CV file import with preview.** In the Content tab: choose a PDF, Word (DOCX), ODT, RTF, HTML, Markdown, TXT or ZIP file, or paste text (for example text an AI wrote for you). CVMe extracts the text locally, fills name, contact, summary, experience, education, skills, languages, certifications and projects (Arabic and English), and opens a preview screen with editable fields and a live CV preview. Nothing is applied until you press Apply. Choose "new CV" or "replace the current CV content (design kept)". Text it could not place is shown, with a button to add it to the summary. New files: `cvtext.js` (text extraction, own PDF/DOCX reader, no library), `cvparse.js` (rule-based parser). Fully offline, no upload, CSP unchanged.
- Limits: scanned or image-only PDFs need OCR and are not supported (a message offers paste instead); legacy `.doc` is not supported (save as DOCX or PDF); PDF fonts without a Unicode table cannot be read; the parser is heuristic, so check the preview. The PDF reader was tested on Chrome, LibreOffice and reportlab PDFs only.
- `tests/import-unit.mjs` (93 checks) and `tests/import.mjs` (25 checks, real browser).
- `tests/pdf-bidi.mjs`: 10 checks (Arabic and English CVs, 5 templates each) that mixed-direction language, certification and experience lines have the same word and dash order in the PDF as in the preview. The previous 213 checks did not look at this. Total: 223 checks.

## [1.0.0] - first public release (internal version 6)

### Added
- The repository files for publishing: `README.md` (Arabic and English), `LICENSE` (MIT), `THIRD-PARTY-LICENSES.md` (review of every bundled library and font), `GITHUB-PAGES.md` (deployment steps), `.gitignore`, `.nojekyll`.

### Changed
- New name: **سيرتي | CVMe** in the Arabic interface and **CVMe | Resume Studio** in the English one. Updated in the page title, the top bar, the ATS score card image and the PDF metadata (Producer).
- The browser tab title now follows the interface language. Before, it was the same in both languages. This is the only behavior change that came with the rename.
- The contents of the old `app` folder moved to the repository root so `index.html` works on GitHub Pages directly.
- Screenshots were regenerated with the new name.
- Tests: 213 checks. The title test now checks the name in both languages, and a check for the English name in the top bar was added.

### Unchanged
- The `localStorage` key (`cvbuilder.v1`) is the same, so CVs already saved in a browser survive the update.
- The credit line "Developed by Nidal Essam Elsayed" with the site link is the same. It still does not appear in the PDF or in the score card image.
- No change to the design, the templates, the ATS analysis or the PDF output apart from the name.

## Internal history before publication

### Internal version 5
- The tab title was fixed to "Masar Career" (the working name at that time) in every state.
- **One-click PDF download** with no print dialog. Real selectable text (ATS-friendly), correctly shaped Arabic, all 42 templates, working links. File name: `<name> - CV.pdf`. Browsers without `CompressionStream` fall back to the print dialog.
- **LinkedIn import** tab: pick the official data ZIP (or single CSV files) and get a new CV, all on the device.
- LinkedIn **Headline** (220 characters) and **About** (2600 characters) builders with live counters, Arabic and English.
- **ATS score card** as a shareable PNG (1200x675), correct Arabic, name optional and off by default.
- **Two-tab warning** instead of one tab wiping the other. With no unsaved edits, tabs sync on their own.
- ATS strong-verb rule: Arabic is no longer penalised (a note only). English is unchanged.
- `app.js` was split and formatted (it had very long lines). New files: `zip.js`, `linkedin.js`, `kit.js`, `card.js`, `pdf.js`, `pdfvendor.js`.
- **Security**: limits for ZIP and CSV input, sanitising of imported text, prototype-pollution protection, file name sanitising. See `SECURITY-NOTES.txt`.
- `tests/` folder: everything runs with `node tests/run-all.mjs`.

### Internal version 4
- Site name changed to "Masar Career" and the tab title updated.
- Credit line kept, with the author's site link next to it. The link opens in a new tab (`rel="noopener noreferrer"`), accepts `https` only, and is never in the PDF.
- "lead generation" no longer counts as a Leadership skill.
- The job-match number was renamed to "known keywords found in your CV", with a note that it is computed from the app's own dictionary only.
- The "description written as a paragraph" rule ignores descriptions under 25 words.
- A note in the job-match tab: the dictionary is stronger for tech, accounting and sales, and weaker elsewhere.
- Security and CSP unchanged.

### Internal version 3
- **ATS analysis** tab: a quality report with written rules, each with its own deduction (missing sections, email and phone, missing or reversed dates, long bullets, bullets without a verb or number, crowded page, photo, two-column template), plus a "text as the system reads it" preview with a copy button. It says clearly that it is an estimate, not a guarantee.
- **Job match** tab: paste a job description (Arabic, English or mixed) and see which known keywords your CV has and lacks. Bilingual dictionary, light Arabic normalisation, a suggestion for where to add each missing word, and an "I really have this skill" button that adds it to Skills only when the user decides. The description is saved with the CV.
- "Developed by Nidal Essam Elsayed" line under the editing panel (UI only, not in the PDF).
- New file `analyzer.js`.
- Tested with 84 PDFs (42 templates, Arabic and English), import edge cases (old v2 data, truncated file, wrong shape, `{}`, file over 5 MB, injection attempts in colour, font, name and job description), and real sample CVs.
- Known limits: the strong-verb-or-number rule is approximate, and the skills dictionary (about 114 fields and tools) does not cover every profession.

### Internal version 2
- Optional **profile photo**, resized and cropped in the browser, saved with the CV and the backup. Shown on the templates marked with a camera (35 of 42). Includes advice on when to leave it out.
- Email, website, LinkedIn and project entries became real links (`mailto:` and `https`) without breaking text direction or text extraction.
- Fixes, each reproduced before it was fixed:
  - Imported JSON that was incomplete or wrong was saved and left a blank page. `sanitizeCv` now repairs missing fields and the import is checked before saving (5 MB limit). A first-render error shows a screen with a download and a reset button.
  - Style injection through a tampered colour or font in JSON. Values are filtered on import and on render, and a Content-Security-Policy now blocks inline script.
  - "Saved" appeared even when saving failed. It now shows only after `localStorage.setItem` succeeds, otherwise a warning bar with an export button.
  - Corrupt saved data is no longer overwritten. A backup is kept and a download button appears.
  - Keyboard access for template cards, colour swatches and reorder arrows. Better contrast on the ATS badge.
  - Choosing a new template keeps your colour and font. Template previews use your colour, font and photo.
  - Spaced uppercase headings read as "P R O F E S S I O N A L" in extracted text. Letter spacing was removed there so ATS can read them.
  - Data saved less than half a second before closing the page is now saved on close.
