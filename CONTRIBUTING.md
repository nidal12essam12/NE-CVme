# Contributing · المساهمة

Thanks for wanting to help. CVMe is a small, static, offline project, and the rules below keep it that way.

شكرًا إنك عايز تساعد. سيرتي | CVMe مشروع صغير وثابت وبيشتغل أوفلاين، والقواعد دي بتحافظ على كده.

[English](#english) · [عربي](#عربي)

---

## English

### Before you start

- **Bugs and ideas**: open an issue with the bug report or feature request template (Arabic or English, both are welcome). Please search existing issues first.
- **Never paste real personal data** (your CV, phone, email) into an issue. Use fake data or a screenshot with the details blurred.
- **Security problems**: do not open a public issue with exploit details. Contact the author through the site linked in the README, and see `SECURITY-NOTES.txt` for what is already covered.
- For a big change, open an issue first so we can agree on the idea before you write code.

### Project rules (these protect users)

1. **No backend, no network.** The app must make zero requests while in use. No analytics, tracking, ads, or CDN assets.
2. **Do not loosen the CSP** in `index.html` (`default-src 'none'`, `connect-src 'none'`). If your change needs a new source, it is probably the wrong change.
3. **No build step and no runtime dependencies.** The app is plain HTML, CSS and JavaScript that opens from `index.html`. A new bundled library needs its license added to `THIRD-PARTY-LICENSES.md`.
4. **Escape user text.** Anything a user, a JSON backup or a LinkedIn file can control must go through `esc()` or `textContent`, never raw into `innerHTML`.
5. **Arabic and English both.** Every visible string needs both languages, and the layout must work right-to-left and left-to-right.
6. **PDF text stays real text.** Exported PDFs must stay selectable and ATS-readable, with embedded fonts.
7. **Keep stored data compatible.** Do not change the `localStorage` key `cvbuilder.v1` or break old backups without a migration.

### Run it and test it

1. Fork and clone the repo.
2. Open `index.html` in Chrome, Edge or Firefox. There is nothing to install.
3. Run the tests before you open a pull request:

   ```bash
   node tests/run-all.mjs
   ```

   You need Node 22+, Chrome or Chromium (or set `CHROME_PATH`), and `poppler-utils` for the PDF checks. Details are in [`tests/README.md`](tests/README.md).
4. If you add behavior, add a test for it in `tests/`.

### Pull requests

- One topic per pull request, with a short description of what changed and why.
- Add screenshots for any UI change, in Arabic and English.
- Add a line under "Unreleased" in [`CHANGELOG.md`](CHANGELOG.md).
- Keep the code style of the file you edit.

By contributing, you agree that your contribution is licensed under the MIT license of this project.

---

## عربي

### قبل ما تبدأ

- **الأخطاء والأفكار**: افتح Issue بقالب "الإبلاغ عن مشكلة" أو "اقتراح ميزة" (بالعربي أو English، الاتنين مرحب بيهم). ابحث الأول لو المشكلة اتسجلت قبل كده.
- **ممنوع تحط بيانات شخصية حقيقية** (سيرتك، رقم تليفون، إيميل) في أي Issue. استخدم بيانات وهمية أو صورة مع تغطية البيانات.
- **المشاكل الأمنية**: متفتحش Issue عام فيه تفاصيل الثغرة. تواصل مع المطوّر من الرابط اللي في الـ README، وشوف `SECURITY-NOTES.txt` لمعرفة المغطّى حاليًا.
- لو التغيير كبير، افتح Issue الأول وخلينا نتفق على الفكرة قبل ما تكتب كود.

### قواعد المشروع (بتحمي المستخدمين)

1. **مفيش سيرفر ولا شبكة.** الأداة لازم متعملش أي طلب شبكة أثناء الاستخدام. مفيش تحليلات ولا تتبع ولا إعلانات ولا ملفات من CDN.
2. **متفتحش الـ CSP** في `index.html` (`default-src 'none'` و`connect-src 'none'`). لو تغييرك محتاج مصدر جديد، غالبًا التغيير غلط.
3. **مفيش build ولا اعتمادات.** الأداة HTML وCSS وJavaScript عادي بتشتغل من `index.html`. أي مكتبة جديدة لازم ترخيصها يتضاف في `THIRD-PARTY-LICENSES.md`.
4. **اعمل escape لنص المستخدم.** أي حاجة المستخدم أو ملف JSON أو ملف لينكدإن يتحكم فيها لازم تعدّي على `esc()` أو `textContent`، ومتدخلش `innerHTML` خام.
5. **عربي وإنجليزي الاتنين.** كل نص ظاهر لازم يكون بالعربي والإنجليزي، والتصميم لازم يشتغل يمين لشمال وشمال ليمين.
6. **نص الـ PDF يفضل نص حقيقي.** ملفات الـ PDF لازم تفضل قابلة للتحديد وتتقري بأنظمة ATS، وبخطوط مدمجة.
7. **حافظ على توافق البيانات المحفوظة.** متغيّرش مفتاح `localStorage` (`cvbuilder.v1`) ومتكسرش النسخ الاحتياطية القديمة من غير ترحيل.

### التشغيل والاختبار

1. اعمل Fork واستنسخ الريبو.
2. افتح `index.html` في Chrome أو Edge أو Firefox. مفيش حاجة تتثبّت.
3. شغّل الاختبارات قبل ما تفتح Pull Request:

   ```bash
   node tests/run-all.mjs
   ```

   محتاج Node 22+، وChrome أو Chromium (أو اضبط `CHROME_PATH`)، و`poppler-utils` لفحص الـ PDF. التفاصيل في [`tests/README.md`](tests/README.md).
4. لو ضفت سلوك جديد، ضيف له اختبار في `tests/`.

### الـ Pull Request

- موضوع واحد في كل Pull Request، مع وصف قصير للتغيير وسببه.
- ضيف صور لأي تغيير في الواجهة، بالعربي والإنجليزي.
- ضيف سطر تحت "Unreleased" في [`CHANGELOG.md`](CHANGELOG.md).
- التزم بأسلوب الكود في الملف اللي بتعدله.

بمساهمتك، إنت موافق إن مساهمتك تتنشر تحت رخصة MIT الخاصة بالمشروع.
