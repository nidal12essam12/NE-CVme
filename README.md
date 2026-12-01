# سيرتي · CVMe

<p align="center">
  <img src="screenshots/cover.png" alt="سيرتي | CVMe: Arabic and English CV builder, offline, no account" width="100%">
</p>

<p align="center">
  <a href="https://nidal12essam12.github.io/NE-CVme/"><img alt="Live demo" src="https://img.shields.io/badge/live%20demo-open%20the%20app-2563eb?style=for-the-badge&logo=githubpages&logoColor=white"></a>
  <a href="https://github.com/nidal12essam12/NE-CVme"><img alt="GitHub repo" src="https://img.shields.io/badge/repo-NE--CVme-24292f?style=for-the-badge&logo=github&logoColor=white"></a>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-green"></a>
  <img alt="Offline-first" src="https://img.shields.io/badge/offline-first-2563eb">
  <img alt="No backend" src="https://img.shields.io/badge/backend-none-lightgrey">
  <img alt="No build step" src="https://img.shields.io/badge/build-none-lightgrey">
  <img alt="Tests: 223 checks" src="https://img.shields.io/badge/tests-223%20checks-brightgreen">
</p>

## 15-second pitch

**عربي**
- **إيه هي؟** منشئ سيرة ذاتية عربي/إنجليزي بيشتغل بالكامل جوه المتصفح: 42 قالب، وتحميل PDF بنص حقيقي، وتحليل ATS.
- **ليه مهمة؟** مفيش حساب ولا اشتراك ولا سيرفر، فبياناتك مبتسيبش جهازك، والعربي بيطلع سليم في الـ PDF.
- **أجربها إزاي؟** افتح [الرابط المباشر](https://nidal12essam12.github.io/NE-CVme/) واكتب. أو نزّل الريبو ودبل كليك على `index.html`.

**English**
- **What?** An Arabic/English CV builder that runs fully in your browser: 42 templates, a real-text PDF download, and an ATS check.
- **Why it matters?** No account, no subscription, no server. Your data never leaves your device, and Arabic comes out right in the PDF.
- **Try it:** open the [live demo](https://nidal12essam12.github.io/NE-CVme/) and start typing. Or download the repo and double-click `index.html`.

<p align="center">
  <img src="screenshots/demo.gif" alt="Short demo: Arabic interface, English interface, ATS analysis, LinkedIn tab and score card" width="80%">
</p>

[عربي](#عربي) · [English](#english) · [Architecture · البنية](ARCHITECTURE.md) · [Contributing · المساهمة](CONTRIBUTING.md) · [Changelog · السجل](CHANGELOG.md) · [GitHub Pages](GITHUB-PAGES.md) · [Licenses · التراخيص](THIRD-PARTY-LICENSES.md)

---

## عربي

### إيه هي الأداة؟

**سيرتي | CVMe** أداة مجانية ومفتوحة المصدر لبناء سيرة ذاتية بالعربي أو الإنجليزي. تفتح `index.html` في المتصفح وتبدأ تكتب. مفيش حساب، مفيش سيرفر، مفيش اشتراك، ومفيش أي طلب شبكة أثناء الاستخدام.

بنيتها لأن كل أداة سيرة جربتها كانت بتطلب حساب واشتراك عشان تنزّل PDF، أو بتطلع العربي متكسر، أو بترفع البيانات على سيرفر.

### المميزات

- **42 قالب** سيرة، كلها تعمل بالعربي والإنجليزي، مقاس A4 وLetter، مع تغيير اللون والخط والحجم والهوامش.
- **معاينة مباشرة**: أي حرف تكتبه يظهر في الصفحة على طول.
- **تحميل PDF بضغطة واحدة** من غير نافذة طباعة. النص داخل الملف حقيقي وقابل للتحديد والنسخ، والخطوط مدمجة، وده بيساعد أنظمة قراءة السير (ATS) تقرا النص. مفيش ضمان إن نظام معين هيقراه صح (شوف قسم تحليل ATS).
- **تحليل ATS**: درجة من 100، وكل قاعدة مكتوبة معاها الخصم وسببه، ومعاينة للنص كما يقرؤه النظام.
- **مطابقة وظيفة**: تلصق وصف الوظيفة، والأداة تطلع الكلمات المفتاحية الموجودة والناقصة. مش بتضيف مهارة لوحدها، إنت اللي بتقرر.
- **استيراد بيانات لينكدإن** من ملف الـ ZIP الرسمي، وأدوات Headline وAbout بحدود لينكدإن (220 و2600 حرف). اختبارات الاستيراد على ملفات تصدير تجريبية مصنوعة بنفس شكل ملفات لينكدإن، مش على تصدير حساب حقيقي، فلو شكل الملف اختلف عندك بلّغ عنه.
- **كارت نتيجة ATS** كصورة PNG جاهزة للمشاركة (1200×675).
- **أكتر من سيرة**، نسخ، حفظ تلقائي في المتصفح، ونسخة احتياطية JSON للتصدير والاستيراد.
- **صورة شخصية اختيارية**، ترتيب الأقسام أو إخفاؤها، وواجهة عربي/إنجليزي.
- **تنبيه التبويبين**: لو فتحت الأداة في تبويبين، بيظهر تنبيه بدل ما تبويب يمسح شغل التاني.

### الخصوصية: كل حاجة على جهازك

- مفيش سيرفر ولا API. الأداة ملفات ثابتة (HTML/CSS/JS) بس، مفيش build ولا قاعدة بيانات.
- سياسة الـ CSP في `index.html` فيها `default-src 'none'` و`connect-src 'none'`، يعني المتصفح نفسه بيمنع أي اتصال شبكة من الصفحة.
- مفيش تحليلات، ولا تتبع، ولا إعلانات، ولا خطوط من CDN. كل الخطوط ملفات محلية في `fonts/` و`fonts-pdf/`.
- بياناتك محفوظة في `localStorage` على جهازك. مفيش مزامنة سحابية، فلو مسحت بيانات المتصفح أو غيّرت الجهاز هتختفي، وخد نسخة احتياطية JSON من تبويب "سيرتي".
- الاختبار الأمني بيتأكد إن الصفحة مش بتعمل ولا طلب خارجي، وإن `fetch()` للإنترنت مرفوض بالـ CSP (شوف `tests/security.mjs`).

### التشغيل في نص دقيقة

1. نزّل الريبو (Code → Download ZIP) أو اعمل `git clone`.
2. فك الضغط، ومتشغلهوش من جوه ملف الـ ZIP.
3. دبل كليك على `index.html`.

محتاج Chrome أو Edge أو Firefox حديث. لو المتصفح قديم جدًا ومفيهوش `CompressionStream`، زر تحميل PDF بيرجع لنافذة الطباعة تلقائيًا.

### تحميل PDF

زر "تحميل PDF" بينزل الملف على طول باسم `<الاسم> - CV.pdf`. لو ظهرت رسالة إنه رجع للطباعة، استخدم متصفح أحدث.

### تحليل ATS: تقدير مش ضمان

الدرجة **تقدير لجودة السيرة** على قواعد معروفة ومكتوبة، ومش ضمان إن أي نظام ATS هيقبلها. كل نظام بيشتغل بطريقته، والأداة مش بتحاكي نظام معين ولا بتدّعي إنها تعرف طريقة أي شركة.

**حدود مهمة:** كتير من أنظمة ATS، خصوصًا في الشركات الدولية، بتتعامل مع النص العربي والتواريخ العربية (زي «حتى الآن») أضعف من الإنجليزي، والأداة مش بتقدر تتأكد إن نظام معين هيقراهم صح. لو بتقدم لشركة أو نظام دولي، جهّز كمان **نسخة إنجليزية** من السيرة (الأداة بتعمل سيرة بالإنجليزي) واستخدمها في التقديم.

القواعد بتغطي: وجود الأقسام الأساسية (الاسم، الخبرات، التعليم، المهارات، الملخص)، صحة الإيميل ورقم التليفون، التواريخ الناقصة أو غير المفهومة أو المقلوبة، النقاط الطويلة، الأفعال القوية والأرقام (قاعدة تقريبية)، ازدحام الصفحة، وجود صورة، والقالب بعمودين.

### الصور

<table>
<tr>
<td align="center" valign="middle"><a href="screenshots/home-ar.png"><img src="screenshots/home-ar.png" alt="واجهة عربية" width="100%"></a><br><sub>الواجهة بالعربي</sub></td>
<td align="center" valign="middle"><a href="screenshots/home-en.png"><img src="screenshots/home-en.png" alt="الواجهة بالإنجليزي" width="100%"></a><br><sub>الواجهة بالإنجليزي</sub></td>
</tr>
<tr>
<td align="center" valign="middle"><a href="screenshots/ats-tab.png"><img src="screenshots/ats-tab.png" alt="تبويب تحليل ATS" width="100%"></a><br><sub>تحليل ATS مع سبب كل خصم</sub></td>
<td align="center" valign="middle"><a href="screenshots/score-card-ar.png"><img src="screenshots/score-card-ar.png" alt="كارت نتيجة ATS" width="100%"></a><br><sub>كارت النتيجة PNG</sub></td>
</tr>
<tr>
<td align="center" valign="middle"><a href="screenshots/pdf-page-ar.png"><img src="screenshots/pdf-page-ar.png" alt="صفحة PDF عربية" width="100%"></a><br><sub>صفحة PDF بالعربي</sub></td>
<td align="center" valign="middle"><a href="screenshots/pdf-page-en.png"><img src="screenshots/pdf-page-en.png" alt="صفحة PDF إنجليزية" width="100%"></a><br><sub>صفحة PDF بالإنجليزي</sub></td>
</tr>
<tr>
<td align="center" valign="middle"><a href="screenshots/mobile-ar.png"><img height="380" src="screenshots/mobile-ar.png" alt="على الموبايل"></a><br><sub>على الموبايل</sub></td>
<td align="center" valign="middle"><a href="screenshots/conflict-banner.png"><img height="380" src="screenshots/conflict-banner.png" alt="تنبيه التبويبين"></a><br><sub>تنبيه التبويبين</sub></td>
</tr>
</table>

فيه كمان [ملف PDF عربي كامل](screenshots/sample-cv-ar.pdf) ناتج من الأداة، وباقي الصور في مجلد [`screenshots/`](screenshots/).

### الاختبارات

```bash
node tests/run-all.mjs
```

**223 فحص** تلقائي: 42 اختبار وحدة (بدون متصفح)، 36 اختبار أمني في متصفح حقيقي، 36 اختبار ميزات، و99 ملف PDF لكل القوالب بالعربي والإنجليزي يتم فحصهم بـ `pdftotext` و`pdffonts`، و10 فحوصات إن ترتيب الكلمات والشرطات في السطور المختلطة (عربي وإنجليزي) في الـ PDF مطابق للمعاينة.

محتاج Node 22+، وChrome أو Chromium (أو اضبط `CHROME_PATH`)، و`poppler-utils` لفحص الـ PDF. التفاصيل في [`tests/README.md`](tests/README.md).

### هيكل المشروع

| الملف | وظيفته |
| --- | --- |
| `index.html` | نقطة البداية. فيها الـ CSP وكل السكربتات المحلية |
| `app.js` | الواجهة، القوالب، التصميم، التخزين، الاستيراد |
| `analyzer.js` | تحليل ATS ومطابقة الوظيفة (بدون شبكة) |
| `pdf.js` | محرك تصدير PDF المكتوب للمشروع |
| `pdfvendor.js` | مكتبتا fontkit وbidi-js مضغوطتين (شوف التراخيص) |
| `zip.js` | قارئ ZIP صغير للاستيراد (stored وdeflate) |
| `linkedin.js` | استيراد ملف لينكدإن |
| `cvtext.js` | استخراج النص من PDF وWord وTXT وZIP (استيراد السيرة) |
| `cvparse.js` | تحليل نص السيرة بالقواعد (استيراد السيرة) |
| `kit.js` | Headline وAbout |
| `card.js` | كارت نتيجة ATS كصورة |
| `style.css` `fonts.css` | التنسيق وتعريف الخطوط المحلية |
| `fonts/` | الخطوط بصيغة woff2 للمعاينة |
| `fonts-pdf/` | نفس الخطوط كـ base64 لمحرك الـ PDF |
| `tests/` | الاختبارات |
| `screenshots/` | صور الـ README وصورة الغلاف |
| `SECURITY-NOTES.txt` | ملاحظات الأمان والحدود |
| `ARCHITECTURE.md` | القرارات التقنية: أوفلاين، CSP، محرك PDF، حدود ZIP وCSV، التخزين |
| `اقرأني-طريقة-التشغيل.txt` | دليل استخدام عربي مفصّل |
| `CONTRIBUTING.md` | دليل المساهمة |
| `CHANGELOG.md` | سجل التغييرات من v1.0.0 |
| `.github/ISSUE_TEMPLATE/` | قوالب الإبلاغ عن مشكلة واقتراح ميزة (عربي وإنجليزي) |

### النشر على GitHub Pages

كل المسارات نسبية، فالأداة بتشتغل من جذر الريبو زي ما هي. الخطوات في [`GITHUB-PAGES.md`](GITHUB-PAGES.md).

### الحدود الحقيقية

- محرك الـ PDF كود مكتوب للمشروع، وتم اختباره على الـ42 قالب بس. الاختبارات مش بديل عن مراجعة أمنية خارجية.
- مكتبتا `fontkit` و`bidi-js` متضمنين جاهزين في `pdfvendor.js`، ومتراجعوش بعد التجميع.
- قاعدة الأفعال والأرقام في الإنجليزي تقريبية، والعربي مش بيتخصم منه عليها (ملاحظة توضيحية بس).
- قاموس المطابقة مش بيغطي كل المجالات. الكلمات غير المعروفة بتظهر في "كلمات تتكرر في الوصف" لو اتكررت.
- مفيش استيراد DOCX أو PDF، ومفيش ربط مباشر بمواقع الوظائف، ومفيش مزامنة بين الأجهزة.
- فتح الأداة من فولدر مختلف بيعاملها المتصفح كمساحة تخزين جديدة، فاستورد النسخة الاحتياطية.
- في أمريكا وبريطانيا وأوروبا، وأغلب أنظمة ATS، الأفضل سيرة بدون صورة.

### الترخيص والحقوق

الكود تحت رخصة MIT، شوف [`LICENSE`](LICENSE). الخطوط تحت رخصة SIL OFL 1.1، والمكتبات MIT. كل النصوص والحقوق في [`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md).

**من تطوير Nidal Essam Elsayed** · [https://nidal-portfolio-v2.vercel.app/](https://nidal-portfolio-v2.vercel.app/)

---

## English

### What it is

**CVMe | Resume Studio** is a free, open-source CV builder for Arabic and English. You open `index.html` in a browser and start typing. No account, no server, no subscription, and no network request while you use it.

I built it because every CV tool I tried wanted an account and a subscription to export a PDF, broke Arabic text, or uploaded my data to a server.

### Features

- **42 CV templates**, all working in Arabic and English, A4 and Letter, with colour, font, size and margin controls.
- **Live preview**: every character you type shows up in the page immediately.
- **One-click PDF download**, no print dialog. The text inside the PDF is real, selectable and copyable, and the fonts are embedded, which helps applicant tracking systems (ATS) read the text. There is no guarantee that a given system will read it correctly (see the ATS analysis section).
- **ATS analysis**: a score out of 100 where every rule is listed with its deduction and the reason, plus a preview of the text as a parser sees it.
- **Job description matching**: paste a posting and see which keywords are present and which are missing. It never adds a skill for you.
- **CV file import with preview**: PDF, Word, TXT, ZIP or pasted text is read on your device (no upload, no internet), fields are extracted and shown in a preview you can edit before applying. Scanned PDFs (images) are not supported.
- **LinkedIn export import** from the official data ZIP, plus Headline and About helpers within LinkedIn's limits (220 and 2600 characters). The import tests use synthetic export files built to match LinkedIn's format, not a real account export. A real-account export has not been verified, so if your file differs, please report it.
- **ATS score card** as a shareable PNG (1200×675).
- **Multiple CVs**, duplicates, autosave in the browser, and a JSON backup you can export and import.
- **Optional photo**, reorderable or hidden sections, and an Arabic/English interface.
- **Two-tab warning**: if the app is open in two tabs, you get a warning instead of one tab silently wiping the other.

### Privacy: everything stays on your device

- No server and no API. The app is static HTML/CSS/JS, with no build step and no database.
- The CSP in `index.html` sets `default-src 'none'` and `connect-src 'none'`, so the browser itself blocks any network request from the page.
- No analytics, no tracking, no ads, no CDN fonts. Every font is a local file in `fonts/` and `fonts-pdf/`.
- Your data lives in `localStorage` on your device. There is no cloud sync, so clearing browser data or switching devices loses it. Export a JSON backup from the "My CVs" tab.
- The security test asserts the page makes zero external requests and that `fetch()` to the internet is blocked by the CSP (see `tests/security.mjs`).

### Run it in under a minute

1. Download the repo (Code → Download ZIP) or `git clone` it.
2. Extract it. Do not run it from inside the ZIP.
3. Double-click `index.html`.

Use a current Chrome, Edge or Firefox. If a very old browser lacks `CompressionStream`, the PDF button falls back to the print dialog.

### PDF export

The PDF button downloads the file immediately as `<name> - CV.pdf`. If it tells you it fell back to printing, your browser is too old for the direct path.

### ATS analysis: an estimate, not a guarantee

The score is an **estimate of CV quality** against known, written rules. It is not a guarantee that any ATS will accept the CV. Every system works differently, and the app does not simulate a particular vendor or claim to know how any company's system behaves.

**Important limit:** many ATS, especially at international companies, handle Arabic text and Arabic date wording (such as "حتى الآن") less reliably than English, and the app cannot verify how a given system reads them. When applying to an international company or system, also prepare an **English version** of the CV (the app can build one) and submit that.

The rules cover: the core sections (name, experience, education, skills, summary), email and phone validity, missing, unparseable or reversed dates, long bullets, strong verbs and numbers (an approximate rule), page crowding, a photo, and a two-column layout.

### Screenshots

<table>
<tr>
<td align="center" valign="middle"><a href="screenshots/home-ar.png"><img src="screenshots/home-ar.png" alt="Arabic interface" width="100%"></a><br><sub>Arabic interface</sub></td>
<td align="center" valign="middle"><a href="screenshots/home-en.png"><img src="screenshots/home-en.png" alt="English interface" width="100%"></a><br><sub>English interface</sub></td>
</tr>
<tr>
<td align="center" valign="middle"><a href="screenshots/ats-tab.png"><img src="screenshots/ats-tab.png" alt="ATS tab" width="100%"></a><br><sub>ATS analysis with the reason for every deduction</sub></td>
<td align="center" valign="middle"><a href="screenshots/score-card-en.png"><img src="screenshots/score-card-en.png" alt="ATS score card" width="100%"></a><br><sub>Shareable score card</sub></td>
</tr>
<tr>
<td align="center" valign="middle"><a href="screenshots/pdf-page-ar.png"><img src="screenshots/pdf-page-ar.png" alt="Arabic PDF page" width="100%"></a><br><sub>Exported PDF, Arabic</sub></td>
<td align="center" valign="middle"><a href="screenshots/pdf-page-en.png"><img src="screenshots/pdf-page-en.png" alt="English PDF page" width="100%"></a><br><sub>Exported PDF, English</sub></td>
</tr>
<tr>
<td align="center" valign="middle"><a href="screenshots/mobile-ar.png"><img height="380" src="screenshots/mobile-ar.png" alt="Mobile layout"></a><br><sub>On a phone</sub></td>
<td align="center" valign="middle"><a href="screenshots/conflict-banner.png"><img height="380" src="screenshots/conflict-banner.png" alt="Two-tab warning"></a><br><sub>Two-tab warning</sub></td>
</tr>
</table>

There is also a [full Arabic PDF](screenshots/sample-cv-ar.pdf) produced by the app, and the rest of the images in [`screenshots/`](screenshots/).

### Tests

```bash
node tests/run-all.mjs
```

**223 automated checks**: 42 unit tests (no browser), 36 security tests in a real browser, 36 feature tests, and 99 PDFs covering every template in Arabic and English, verified with `pdftotext` and `pdffonts`, plus 10 checks that word and dash order on mixed Arabic/English lines in the PDF matches the preview.

Needs Node 22+, Chrome or Chromium (or set `CHROME_PATH`), and `poppler-utils` for the PDF checks. Details in [`tests/README.md`](tests/README.md).

### Project layout

| File | Purpose |
| --- | --- |
| `index.html` | Entry point. Holds the CSP and the local scripts |
| `app.js` | UI, templates, design controls, storage, import |
| `analyzer.js` | ATS analysis and job matching, no network |
| `pdf.js` | The project's own PDF export engine |
| `pdfvendor.js` | Bundled fontkit and bidi-js (see licenses) |
| `zip.js` | Small ZIP reader used by the import (stored and deflate) |
| `linkedin.js` | LinkedIn data export import |
| `cvtext.js` | Text extraction from PDF, DOCX, TXT, ZIP (CV import) |
| `cvparse.js` | Rule-based CV text parser (CV import) |
| `kit.js` | Headline and About builders |
| `card.js` | ATS score card image |
| `style.css`, `fonts.css` | Styling and local font declarations |
| `fonts/` | woff2 fonts for the preview |
| `fonts-pdf/` | The same fonts as base64 for the PDF engine |
| `tests/` | The test suite |
| `screenshots/` | Images used by this README, plus the cover image |
| `SECURITY-NOTES.txt` | Security notes and remaining limits |
| `ARCHITECTURE.md` | Technical decisions: offline-first, CSP, PDF engine, ZIP/CSV limits, storage |
| `اقرأني-طريقة-التشغيل.txt` | Detailed Arabic user guide |
| `CONTRIBUTING.md` | How to contribute |
| `CHANGELOG.md` | Version log from v1.0.0 |
| `.github/ISSUE_TEMPLATE/` | Bug report and feature request forms (Arabic and English) |

### GitHub Pages

Every path is relative, so the app works unchanged from the repo root. Steps are in [`GITHUB-PAGES.md`](GITHUB-PAGES.md).

### Honest limits

- The PDF engine is custom code, tested on the 42 templates only. The tests are not a substitute for an outside security review.
- `fontkit` and `bidi-js` are bundled ready-made in `pdfvendor.js` and were not re-audited after bundling.
- The English strong-verb and number rule is approximate. Arabic is never penalised by it, only noted.
- The matching dictionary does not cover every field. Unknown words show up under "words repeated in the description" when they repeat.
- No DOCX or PDF import, no direct job board integration, and no sync between devices.
- Opening the app from a different folder looks like new storage to the browser, so import your JSON backup.
- In the US, the UK and Europe, and for most ATS, a CV without a photo is the safer choice.

### License and credit

Code is MIT licensed, see [`LICENSE`](LICENSE). Fonts are SIL OFL 1.1 and the bundled libraries are MIT. Full texts and notices are in [`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md).

**Developed by Nidal Essam Elsayed** · [https://nidal-portfolio-v2.vercel.app/](https://nidal-portfolio-v2.vercel.app/)
