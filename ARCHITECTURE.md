# Architecture and Technical Decisions · البنية والقرارات التقنية

[English](#english) · [عربي](#عربي)

---

## English

CVMe is a static web app. There is no server, no database, no build step and no network request while you use it. This page explains the main decisions and the trade-offs behind them. For the list of files, see "Project layout" in the [README](README.md).

### 1. Offline-first, no backend

**Decision.** The app is plain HTML, CSS and JavaScript files. You can open `index.html` from disk or host the folder on any static host such as GitHub Pages.

**Why.** A CV holds a person's name, phone, email, work history and sometimes a photo. The simplest way to protect that data is to never receive it. With no backend there is nothing to breach, nothing to pay for, no account to create and no service that can go away.

**Trade-offs.** No sync between devices, no sharing links, no accounts. Data lives in one browser on one device (see section 6). Every font the app needs is shipped inside the repo, which makes the repo large.

### 2. Content Security Policy

**Decision.** `index.html` carries a CSP meta tag with `default-src 'none'` and `connect-src 'none'`. Scripts, fonts and images are allowed only from the same folder (`'self'`), plus `data:` and `blob:` images for the profile photo and generated images. Forms, `<object>` and `<base>` are blocked.

**Why.** The policy turns the privacy promise into something the browser enforces. Even if a bug let user-controlled text into the page, it could not send data out, because `fetch`, XHR and WebSocket are blocked. There are no inline scripts and no `eval`.

**Consequences.**
- Anything that needs the network, such as a CDN font or an analytics script, simply fails. That is intended.
- Because `fetch()` is blocked, the PDF engine cannot load fonts as binary files. Fonts for the PDF are stored as base64 inside `fonts-pdf/*.js` and loaded with ordinary `<script>` tags from the same folder.
- The CSP allows inline styles. Colour and font values from imported data are filtered on import and on render (see `sanitizeCv`).
- The CSP works from `file://`, so double-clicking `index.html` is a supported way to run the app.

`tests/security.mjs` runs in a real browser and checks that the page makes no external requests and that `fetch()` to the internet is refused.

### 3. A custom PDF engine (`pdf.js`)

**Decision.** PDF export is code written for this project. It does not call the print dialog, and it does not use a general PDF library.

**Why.** Printing to PDF gives different results across browsers, needs the user to change dialog settings, and often produces Arabic text that looks right but extracts as broken letters. For a CV, the text inside the PDF matters as much as how it looks, because applicant tracking systems (ATS) read the text.

**How it works.**
1. The browser lays out the CV in a hidden box, so every template looks the same as the preview.
2. The engine reads every text line, background, border, bullet, photo and link from that layout.
3. Text is shaped with real fonts using **fontkit** (Arabic joining, ligatures, marks) and re-ordered with the Unicode bidirectional algorithm using **bidi-js**.
4. The result is written as real PDF text: embedded font subsets, a ToUnicode map and ActualText, so the text stays selectable, copyable and readable by an ATS.
5. The file is compressed with `CompressionStream` and downloaded as `<name> - CV.pdf`. If the browser has no `CompressionStream`, the app falls back to the print dialog.

`fontkit` and `bidi-js` are bundled ready-made in `pdfvendor.js` (about 400 KB) so there is still no build step. Their licenses are in [`THIRD-PARTY-LICENSES.md`](THIRD-PARTY-LICENSES.md).

**Limits, stated plainly.** The engine is custom code tested on the 42 templates, in Arabic and English, with `pdftotext` and `pdffonts` checks. That is not a replacement for an outside security review. The bundled libraries were not re-audited after bundling.

### 4. ZIP and CSV parsing limits

**Decision.** LinkedIn import uses a small ZIP reader (`zip.js`) and a CSV reader (`linkedin.js`) written for the project, with hard limits.

**Why.** The user picks a file that comes from outside the app, so it is untrusted input. A ZIP can be built to expand to gigabytes (a "zip bomb") and freeze the tab.

**Limits (from `zip.js` and `SECURITY-NOTES.txt`).**

| Limit | Value |
| --- | --- |
| ZIP file size | 40 MB |
| Entries scanned | 1000 |
| One extracted file | 8 MB |
| All extracted files together | 30 MB |

- Only `stored` and `deflate` entries are supported. Encrypted or corrupt ZIPs stop with a message.
- Inflate is capped while reading. The sizes declared in the ZIP header are not trusted.
- Only known LinkedIn CSV file names are read. Other names and path tricks are ignored.
- Imported text is stripped of control characters, zero-width characters, bidi override characters and HTML markup. Links must be `https`. Objects have no prototype, so keys such as `__proto__` do nothing.
- JSON backups are limited to 5 MB and repaired by `sanitizeCv` before saving.

### 5. Analysis runs locally (`analyzer.js`)

The ATS score and the job match are rule-based and need no network or AI service. Every rule is written down with its deduction, so the score can be explained. The score is an estimate of CV quality, not a promise about any specific ATS. The keyword dictionary covers about 114 common fields and tools, and is stronger for tech, accounting and sales.

### 6. Storage in `localStorage`

**Decision.** CVs are saved in the browser's `localStorage` under the key `cvbuilder.v1`, with autosave. A JSON backup can be exported and imported.

**Why.** It is available everywhere, needs no permission and works from `file://`. The key name stayed the same through the rename to CVMe, so existing users keep their CVs.

**Safety measures.**
- "Saved" is shown only after `setItem` succeeds. On failure the app shows a warning and an export button.
- Corrupt stored data is never overwritten: a backup copy is kept first and the user can download it.
- Data is also saved when the page closes.
- Two tabs open at once trigger a warning, so one tab cannot silently wipe the other.

**Trade-offs.** Clearing browser data, using private mode, or switching device loses the data. A different origin or folder is a separate storage, so the user must import a backup. Any script on the same origin can read `localStorage`, which is normal browser behavior.

### 7. Why no framework

The app is one page with a small amount of state. Plain JavaScript keeps the project free of a build step and of dependencies to audit, and lets anyone read the source in the browser. The cost is a large `app.js` (about 100 KB), which was split into focused files in the later versions (`zip.js`, `linkedin.js`, `kit.js`, `card.js`, `pdf.js`).

### 8. Arabic and right-to-left

Arabic is a first-class language, not a translation layer. The interface, the CV and the PDF all work in Arabic and English. Fonts are local (Tajawal, Cairo, Amiri, Noto Naskh Arabic and IBM Plex Sans Arabic for Arabic; Inter, Roboto, Lora, Merriweather and Open Sans for Latin). Optional ligatures are turned off for Arabic fonts (except Amiri) so ATS reads words correctly.

---

## عربي

سيرتي | CVMe أداة ويب ثابتة. مفيش سيرفر ولا قاعدة بيانات ولا build، ومفيش أي طلب شبكة أثناء الاستخدام. الصفحة دي بتشرح القرارات الأساسية وتبعاتها. قائمة الملفات في قسم "هيكل المشروع" في [README](README.md).

### 1. أوفلاين أولًا وبدون سيرفر

الأداة ملفات HTML وCSS وJavaScript عادية، تفتح `index.html` من الجهاز أو ترفع الفولدر على أي استضافة ثابتة زي GitHub Pages. السيرة فيها اسم وتليفون وإيميل وخبرات وأحيانًا صورة، وأبسط طريقة تحمي بيها البيانات دي إنك ما تستلمهاش أصلًا. من غير سيرفر مفيش حاجة تتسرب ومفيش حساب ولا اشتراك. التبعات: مفيش مزامنة بين الأجهزة ولا روابط مشاركة، والبيانات في متصفح واحد على جهاز واحد، والخطوط كلها داخل الريبو فحجمه كبير.

### 2. سياسة الـ CSP

في `index.html` سياسة فيها `default-src 'none'` و`connect-src 'none'`. السكربتات والخطوط والصور مسموحة من نفس الفولدر بس، مع صور `data:` و`blob:` للصورة الشخصية والصور المولّدة. كده المتصفح نفسه بيمنع أي اتصال خارجي حتى لو حصلت ثغرة. مفيش سكربت inline ولا `eval`. بما إن `fetch()` ممنوع، خطوط الـ PDF متخزنة base64 جوه `fonts-pdf/*.js` وبتتحمل بوسم `<script>` عادي. الـ CSP بتسمح بالستايل المضمن، وقيم اللون والخط المستوردة بتتفلتر عند الاستيراد والعرض. وبتشتغل من `file://`. الاختبار `tests/security.mjs` بيتأكد إن الصفحة مش بتعمل طلبات خارجية.

### 3. محرك PDF مكتوب للمشروع

مش بنستخدم نافذة الطباعة ولا مكتبة PDF عامة. الطباعة بتدي نتائج مختلفة بين المتصفحات، وبتطلّع العربي أحيانًا شكله سليم لكن النص المستخرج حروف مفككة، وأنظمة ATS بتقرأ النص. الخطوات: المتصفح يرتب السيرة في صندوق مخفي (فنفس شكل المعاينة)، والمحرك يقرا كل سطر وخلفية وإطار وصورة ورابط من الترتيب ده، ويشكّل النص بـ **fontkit** (وصل الحروف والتشكيل) ويعيد ترتيبه بخوارزمية Unicode للاتجاهين عن طريق **bidi-js**، ويكتبه كنص PDF حقيقي (خطوط مدمجة وToUnicode وActualText)، ثم يضغطه بـ `CompressionStream` وينزّله باسم `<الاسم> - CV.pdf`. لو المتصفح مفيهوش `CompressionStream` بيرجع لنافذة الطباعة. المكتبتان مضمّنتان جاهزتين في `pdfvendor.js` عشان مفيش build. الحدود: المحرك اتجرب على الـ42 قالب بس، ومش بديل لمراجعة أمنية خارجية، والمكتبتان متراجعوش بعد التجميع.

### 4. حدود قراءة ZIP وCSV

ملف لينكدإن جاي من برة فهو مدخل غير موثوق، والـ ZIP ممكن يتبني عشان يتفك لجيجابايتات ويجمّد التبويب. الحدود: ملف ZIP حتى 40 ميجا، و1000 ملف يتفحصوا، و8 ميجا للملف المفكوك، و30 ميجا للكل. بندعم stored وdeflate بس، والمشفر أو التالف بيتوقف برسالة. الفك محدود أثناء القراءة ومش بنثق في الأحجام المكتوبة في الهيدر. بنقرا أسماء ملفات CSV المعروفة بس. النص المستورد بيتنضف من الحروف التحكمية والـ zero-width وحروف تغيير الاتجاه وعلامات HTML، والروابط `https` بس، والكائنات من غير prototype. ملف JSON الاحتياطي حده 5 ميجا ويتصلّح بـ `sanitizeCv` قبل الحفظ.

### 5. التحليل محلي

درجة ATS ومطابقة الوظيفة بقواعد مكتوبة من غير شبكة ولا خدمة ذكاء اصطناعي. كل قاعدة معاها خصمها فالدرجة تتفسّر. الدرجة تقدير لجودة السيرة، مش وعد بقبول أي نظام معين. القاموس حوالي 114 مجال وأداة، وأقوى في التقنية والمحاسبة والمبيعات.

### 6. التخزين في localStorage

السير بتتحفظ في `localStorage` بمفتاح `cvbuilder.v1` مع حفظ تلقائي، وفيه نسخة احتياطية JSON. المفتاح ما اتغيّرش مع تغيير الاسم لـ CVMe فالسير القديمة فضلت. "تم الحفظ" بتظهر بس بعد نجاح الحفظ فعلًا، والبيانات التالفة مش بتتمسح (بتتحفظ نسخة منها الأول)، والحفظ بيحصل عند قفل الصفحة، وتبويبين مفتوحين بيظهر تنبيه. التبعات: مسح بيانات المتصفح أو التصفح الخفي أو تغيير الجهاز بيضيّع البيانات، وفولدر أو origin مختلف يعني مساحة تخزين جديدة، فاستورد النسخة الاحتياطية.

### 7. ليه من غير إطار عمل

صفحة واحدة وحالة صغيرة. JavaScript عادي معناه مفيش build ولا اعتمادات تتراجع، وأي حد يقدر يقرا الكود من المتصفح. التكلفة إن `app.js` كبير (حوالي 100 كيلوبايت)، وفي النسخ الأخيرة اتقسمت أجزاء منه لملفات مستقلة (`zip.js` و`linkedin.js` و`kit.js` و`card.js` و`pdf.js`).

### 8. العربي واتجاه الكتابة

العربي لغة أساسية مش طبقة ترجمة: الواجهة والسيرة والـ PDF بيشتغلوا بالعربي والإنجليزي. الخطوط محلية، وبنقفل الحروف المتصلة الاختيارية في الخطوط العربية (ماعدا Amiri) عشان ATS يقرا الكلمات صح.
