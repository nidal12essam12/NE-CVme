# Ready-to-post copy · كلام جاهز للنشر

Three posts: LinkedIn in Arabic, LinkedIn in English, and a short one for X/Facebook in both languages.

**Before you post:** replace `<REPO_URL>` and `<DEMO_URL>`. Attach the score card image (`screenshots/score-card-ar.png` or `score-card-en.png`), it gets more attention than a link alone. Check the demo link on your phone first.

---

## 1) LinkedIn · عربي

بنيت أداة سيرة ذاتية عربية بتشتغل من غير إنترنت، ونزلتها مفتوحة المصدر.

بدأت من مشكلة بسيطة: كل أداة سيرة جربتها كانت بتطلب حساب واشتراك عشان تنزّل PDF، أو بتطلع العربي متكسر، أو بترفع البيانات على سيرفر مش عارف بيعمل بيها إيه.

الأداة اسمها "سيرتي | CVMe":

• 42 قالب، عربي وإنجليزي، A4 وLetter.
• تحميل PDF بضغطة واحدة، والنص جواه حقيقي قابل للتحديد والنسخ، وده اللي أنظمة ATS بتقراه.
• تحليل ATS: درجة من 100، وكل خصم مكتوب جنبه سببه. ده تقدير لجودة السيرة، مش ضمان إنها هتعدي أي نظام.
• مطابقة وظيفة: تلصق وصف الوظيفة وتشوف الكلمات المفتاحية الناقصة. الأداة مش بتضيف مهارة لوحدها، إنت اللي بتقرر.
• استيراد بيانات لينكدإن من الـ ZIP الرسمي، وكارت نتيجة جاهز للمشاركة.
• كل حاجة على جهازك: مفيش سيرفر، مفيش حساب، مفيش تتبع، ومفيش ولا طلب شبكة.

الكود مفتوح تحت MIT، وفيه 213 اختبار تلقائي، واحد منهم بيتأكد إن الصفحة مش بتعمل أي اتصال بالإنترنت.

لو بتقدم على شغل، أو بتساعد حد يكتب سيرته، جرّبها وقولي إيه الناقص. الملاحظات هي اللي هتخليها أحسن.

الريبو: <REPO_URL>
نسخة تشتغل من المتصفح على طول: <DEMO_URL>

#مفتوح_المصدر #سيرة_ذاتية #تطوير_الويب

---

## 2) LinkedIn · English

I built an Arabic/English CV builder that runs entirely in the browser, and it is open source now.

It started from a simple annoyance: every CV tool I tried wanted an account and a subscription to export a PDF, broke Arabic text, or uploaded my data to a server I knew nothing about.

It is called CVMe | Resume Studio:

• 42 templates, Arabic and English, A4 and Letter.
• One-click PDF export with real, selectable text, which is what applicant tracking systems read.
• ATS analysis: a score out of 100 where every deduction is shown with its reason. That is an estimate of CV quality, not a guarantee that any system will accept it.
• Job description matching: paste a posting and see the keywords you are missing. It never adds a skill for you.
• LinkedIn data export import, plus a shareable score card.
• Everything stays on your device: no server, no account, no tracking, no network requests at all.

MIT licensed, with 213 automated tests, including one that asserts the page makes zero network calls.

If you are job hunting, or you help people with their CVs, try it and tell me what is missing.

Repo: <REPO_URL>
Live: <DEMO_URL>

---

## 3) X / Facebook · قصير

**عربي:**

أداة سيرة ذاتية عربي/إنجليزي تشتغل بدون إنترنت: 42 قالب، تحميل PDF بضغطة واحدة بنص قابل للتحديد، وتقدير لجودة السيرة (ATS) مع سبب كل خصم. كل حاجة على جهازك، والكود مفتوح تحت MIT.

<DEMO_URL>

**English:**

Built a CV builder for Arabic and English that runs fully offline: 42 templates, one-click PDF with selectable text, and an ATS quality estimate that shows why points were deducted. MIT, no server, no account.

<DEMO_URL>

---

## Notes on wording

- "تقدير لجودة السيرة" and "ATS quality estimate" are the honest terms. Do not upgrade them to "passes ATS" or "ATS approved", the app cannot promise that and neither can anyone else.
- 42 templates, 213 tests, offline and MIT are all checkable in the repo. Keep those numbers accurate if you change the app.
- Do not claim it is faster or better than a named competitor. "It works offline and never uploads your data" is enough of a difference.
