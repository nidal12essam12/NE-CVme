# GitHub Pages · النشر على GitHub Pages

الأداة ملفات ثابتة (Static)، كل المسارات فيها نسبية، و`index.html` موجود في جذر الريبو. يعني تشتغل من GitHub Pages زي ما هي، بدون build وبدون أي إعداد.

The app is static, every path is relative, and `index.html` sits at the repo root, so GitHub Pages serves it as-is with no build step.

---

## عربي

### 1) اعمل ريبو جديد

1. ادخل [github.com/new](https://github.com/new).
2. الاسم: `cvme` أو `sirty-cvme` (أي اسم تحبه، وده اللي هيبقى في الرابط).
3. اختار **Public**، وبلاش تفعّل "Add a README" لأن الريبو بتاعك فيه README جاهز.
4. اضغط **Create repository**.

### 2) ارفع الملفات في الجذر

**بسحب الملفات (الأسهل):**

1. في صفحة الريبو اضغط **Add file → Upload files**.
2. افتح فولدر المشروع، وحدد كل الملفات والفولدرات اللي جواه، واسحبها على الصفحة.
3. تأكد إن `index.html` نفسه في الجذر، مش جوه فولدر اسمه المشروع. لو ظهرت فولدر واحد فيه كل حاجة، ارفع محتواه لوحده.
4. اكتب رسالة الكوميت واضغط **Commit changes**.

**بالأوامر (لو عندك git):**

```bash
git init
git add .
git commit -m "CVMe: initial release"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

### 3) فعّل Pages

1. من الريبو: **Settings → Pages**.
2. تحت **Build and deployment**: **Source** = *Deploy from a branch*.
3. **Branch** = `main`، و**Folder** = `/ (root)`، واضغط **Save**.
4. استنى دقيقة أو دقيقتين، وحدّث الصفحة. الرابط هيظهر فوق:
   `https://<USERNAME>.github.io/<REPO>/`

الملف `.nojekyll` موجود في الريبو، وهو بيمنع Jekyll من تجاهل أي ملفات أو فولدرات مستقبلًا.

### 4) تأكد إنها شغالة

- افتح الرابط، ولو ظهرت الواجهة بالعربي يبقى تمام.
- اضغط "تحميل PDF" مرة، وجرّب تبدّل اللغة والقالب.
- جرّب على الموبايل كمان.

### مشاكل شائعة

| المشكلة | السبب والحل |
| --- | --- |
| صفحة 404 | الريبو Private على الخطة المجانية، أو Pages مش مفعّل، أو الفرع/الفولدر غلط. راجع Settings → Pages |
| الصفحة بتفتح بيضاء | مش كل الملفات اترفعت. لازم `index.html` و`app.js` و`analyzer.js` و`pdf.js` و`pdfvendor.js` و`zip.js` و`linkedin.js` و`kit.js` و`card.js` و`style.css` و`fonts.css` و`fonts/` و`fonts-pdf/` |
| الأداة بتحمّل بس من غير ستايل | فولدر `fonts/` أو `fonts.css` مش مرفوع |
| زر PDF بيقول رجع للطباعة | المتصفح قديم. جرّب Chrome أو Edge أو Firefox حديث |
| بياناتي اختفت بعد ما فتحت الرابط | كل متصفح وكل جهاز ليه تخزينه الخاص. استورد نسخة JSON احتياطية |

### ملاحظة مهمة لو عدّلت الكود

الـ CSP في `index.html` فيها `default-src 'none'` و`connect-src 'none'`. لو ضفت خط من CDN أو أي طلب شبكة، لازم تعدّل السطر ده، وساعتها بتفقد ميزة "بدون أي اتصال". الأفضل تفضل زي ما هي.

### نطاق خاص (اختياري)

من **Settings → Pages → Custom domain** تقدر تحط دومين تملكه، وتضيف سجل CNAME عند مزود الدومين. GitHub بيوثّق الشهادة تلقائيًا.

---

## English

### 1) Create the repository

1. Go to [github.com/new](https://github.com/new).
2. Name it `cvme` or `sirty-cvme`. This name appears in the URL.
3. Choose **Public**, and do not tick "Add a README", since the repo already has one.
4. Click **Create repository**.

### 2) Upload the files to the root

**Drag and drop:**

1. On the repo page click **Add file → Upload files**.
2. Open the project folder, select everything inside it, and drop it on the page.
3. Make sure `index.html` ends up at the root, not inside a folder. If you see a single folder containing everything, upload that folder's contents instead.
4. Write a commit message and click **Commit changes**.

**With git:**

```bash
git init
git add .
git commit -m "CVMe: initial release"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO>.git
git push -u origin main
```

### 3) Turn on Pages

1. In the repo: **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
3. Set **Branch** to `main` and **Folder** to `/ (root)`, then click **Save**.
4. Wait a minute or two and reload. The URL appears at the top:
   `https://<USERNAME>.github.io/<REPO>/`

The repo includes `.nojekyll`, which stops Jekyll from ignoring files or folders later.

### 4) Check that it works

- Open the URL. If the Arabic interface loads, you are done.
- Click the PDF button once, and switch language and template.
- Try it on a phone too.

### Common problems

| Problem | Cause and fix |
| --- | --- |
| 404 page | Private repo on a free plan, Pages not enabled, or the wrong branch/folder. Check Settings → Pages |
| Blank page | Not all files were uploaded. You need `index.html`, `app.js`, `analyzer.js`, `pdf.js`, `pdfvendor.js`, `zip.js`, `linkedin.js`, `kit.js`, `card.js`, `style.css`, `fonts.css`, `fonts/` and `fonts-pdf/` |
| Unstyled page | `fonts/` or `fonts.css` is missing |
| PDF button says it fell back to printing | Old browser. Use a current Chrome, Edge or Firefox |
| My data disappeared on the live URL | Each browser and device has its own storage. Import your JSON backup |

### If you edit the code

The CSP in `index.html` sets `default-src 'none'` and `connect-src 'none'`. Adding a CDN font or any network request means editing that line, and you lose the "no network at all" property. Keeping it as is, is the better trade.

### Custom domain (optional)

Use **Settings → Pages → Custom domain**, point a CNAME record at GitHub Pages from your domain provider, and GitHub issues the certificate automatically.
