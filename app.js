(function () {
  "use strict";
  /* ---------- i18n (واجهة البرنامج) ---------- */
  /* Brand: Arabic UI "سيرتي | CVMe", English UI "CVMe | Resume Studio". */
  var BRAND_AR = "سيرتي | CVMe",
    BRAND_EN = "CVMe | Resume Studio";
  var T = {
    ar: {
      app: BRAND_AR,
      pdf: "تحميل PDF",
      edit: "تعديل",
      view: "معاينة",
      content: "المحتوى",
      design: "التصميم",
      files: "سيرتي",
      saved: "تم الحفظ ✓",
      personal: "البيانات الشخصية",
      fullName: "الاسم الكامل",
      jobTitle: "المسمى الوظيفي",
      email: "البريد الإلكتروني",
      phone: "رقم الهاتف",
      location: "المدينة / الدولة",
      website: "الموقع الشخصي",
      linkedin: "LinkedIn / رابط آخر",
      summary: "الملخص المهني",
      experience: "الخبرات العملية",
      education: "التعليم",
      skills: "المهارات",
      languages: "اللغات",
      certs: "الشهادات والدورات",
      projects: "المشاريع",
      skillsHelp: "اكتب مهارة في كل سطر (أو افصل بفاصلة)",
      add: "+ إضافة",
      del: "حذف",
      up: "▲",
      down: "▼",
      jTitle: "المسمى الوظيفي",
      company: "الشركة / الجهة",
      place: "المكان",
      start: "من",
      end: "إلى",
      current: "أعمل حاليا / حتى الآن",
      desc: "الوصف (ابدأ السطر بـ - لعمل نقاط)",
      degree: "الدرجة / التخصص",
      school: "الجامعة / المعهد",
      lang: "اللغة",
      level: "المستوى",
      cert: "اسم الشهادة",
      issuer: "الجهة المانحة",
      year: "السنة",
      proj: "اسم المشروع",
      link: "الرابط",
      templates: "القوالب",
      tplCount: "قالب",
      atsGood: "ATS ممتاز",
      atsOk: "ATS جيد",
      color: "اللون الرئيسي",
      font: "الخط",
      fontSize: "حجم الخط",
      lineH: "تباعد الأسطر",
      margin: "هوامش الصفحة (مم)",
      paper: "حجم الورقة",
      cvLang: "لغة / اتجاه السيرة",
      cvAr: "عربي (من اليمين لليسار)",
      cvEn: "English (يسار لليمين)",
      sections: "ترتيب الأقسام وإظهارها",
      pages: "عدد الصفحات تقريبا:",
      pdfHint: "في نافذة الطباعة: الوجهة = حفظ كـ PDF (Save as PDF)",
      myCvs: "سيرتي الذاتية المحفوظة",
      newCv: "+ سيرة جديدة فارغة",
      newSample: "+ سيرة جديدة بمثال",
      dup: "نسخ",
      rename: "تغيير الاسم",
      delCv: "حذف",
      confirmDel: "متأكد من حذف هذه السيرة؟ لا يمكن التراجع.",
      exp: "تصدير نسخة احتياطية (JSON)",
      imp: "استيراد نسخة احتياطية",
      impOk: "تم الاستيراد",
      impErr: "الملف غير صالح",
      backupNote: "بياناتك محفوظة تلقائيا داخل متصفحك على هذا الجهاز فقط. خذ نسخة احتياطية من وقت لآخر.",
      cvName: "اسم السيرة (للملف)",
      untitled: "سيرة بدون اسم",
      tips: "نصيحة ATS: استخدم القوالب أحادية العمود، والأفضل بدون صورة عند التقديم عبر أنظمة التوظيف، واستخدم عناوين أقسام واضحة.",
      defName: "سيرتي",
      other: "أخرى",
      all: "كل الخطوط تعمل بدون إنترنت",
      photo: "الصورة الشخصية",
      optional: "اختياري",
      photoUp: "رفع صورة",
      photoChange: "تغيير الصورة",
      photoDel: "إزالة الصورة",
      photoNone: "بدون صورة",
      photoAdvice:
        "هل الصورة مفيدة؟ في مصر ودول الخليج الصورة شائعة ومقبولة. أما في أمريكا وبريطانيا وأوروبا، وعند التقديم عبر أنظمة التوظيف (ATS)، فالأفضل غالبا بدون صورة. لو هتحط صورة: خلفية بسيطة، لبس رسمي، ووش واضح. الصورة بتتصغّر وتتقص تلقائيا بنسبة 4:5، وبتتحفظ مع السيرة، وتقدر تشيلها في أي وقت.",
      photoNoFit: "القالب الحالي لا يعرض الصورة (الصورة محفوظة لكنها لن تظهر). اختر قالبا عليه علامة 📷.",
      photoBadge: "يدعم الصورة",
      photoErr: "تعذر قراءة الصورة. جرب ملف JPG أو PNG أو WebP.",
      photoBig: "الصورة كبيرة جدا (الحد 25 ميجا).",
      saveFail: "⚠ لم يتم الحفظ",
      saveFailMsg:
        "تعذر الحفظ في المتصفح (المساحة ممتلئة أو التخزين غير متاح، مثلا في وضع التصفح الخفي). بياناتك موجودة في الصفحة فقط الآن. صدّر نسخة احتياطية قبل ما تقفل الصفحة.",
      corruptMsg:
        "بيانات الحفظ القديمة في المتصفح كانت تالفة ولم نقدر نقرأها. لم نمسحها: حفظنا منها نسخة احتياطية، وبدأنا بسيرة مثال. يمكنك تنزيل النسخة التالفة.",
      corruptDl: "تنزيل النسخة التالفة",
      close: "إغلاق",
      corruptNoBackup:
        "بيانات الحفظ القديمة تالفة، وتعذر حفظ نسخة احتياطية منها في المتصفح، فلن نحفظ فوقها قبل ما تنزّلها أو تغلق هذا التنبيه.",
      fatalTitle: "حصلت مشكلة في عرض السيرة",
      fatalMsg: "غالبا بسبب بيانات محفوظة تالفة. بياناتك لم تُمسح. نزّل نسخة منها أولا ثم أعد ضبط الأداة.",
      fatalDl: "تنزيل بياناتي (JSON)",
      fatalReset: "إعادة ضبط الأداة",
      impTooBig: "الملف كبير جدا (الحد 5 ميجا)",
      impSome: "تم استيراد {n} وتجاهل {m} غير صالح",
      impSaveFail: "تعذر حفظ الاستيراد، لم يتم إضافة شيء",
      ats: "تحليل ATS",
      match: "مطابقة وظيفة",
      credit: "من تطوير Nidal Essam Elsayed",
      atsTitle: "تحليل جودة السيرة لأنظمة ATS",
      atsDisc:
        "ده تقدير لجودة السيرة بناء على قواعد واضحة مكتوبة تحت، وليس ضمانا لاجتياز أي نظام ATS. كل نظام بيشتغل بطريقته.",
      atsScore: "تقدير الجودة",
      atsOf: "من 100",
      atsGood: "جيدة",
      atsMid: "تحتاج تحسينات بسيطة",
      atsLow: "تحتاج شغل",
      atsRules: "القواعد (الخصم بجانب كل قاعدة)",
      atsPrev: "معاينة النص كما يقرؤه النظام",
      atsPrevNote:
        "ده الترتيب والنص اللي برنامج استخراج بيشوفه من سيرتك. لو لقيت ترتيب غريب أو حروف مفككة فالقالب محتاج تغيير.",
      atsCopy: "نسخ النص",
      copied: "تم النسخ",
      atsRule: "خصم",
      jdTitle: "مطابقة وصف وظيفة",
      jdHelp: "الصق وصف الوظيفة (عربي أو English) والتحليل بيحصل على جهازك فقط، بدون إنترنت.",
      jdPh: "الصق وصف الوظيفة هنا…",
      jdRun: "حلل الوصف",
      jdEmpty: "الصق وصف الوظيفة الأول.",
      jdNone: "ما لقيناش مهارات أو مصطلحات معروفة في النص. جرب نص أطول.",
      jdCover: "الكلمات المعروفة اللي لقيناها في سيرتك",
      jdKnownNote:
        "النسبة دي محسوبة على الكلمات اللي الأداة تعرفها من قاموسها بس، مش كل كلمات الوظيفة، فهي مؤشر تقريبي مش درجة قبول.",
      dictNote:
        "تنبيه: قاموس المهارات في الأداة أقوى في مجالات التقنية والمحاسبة والمبيعات، وأضعف في المجالات التانية. لو مجالك مختلف، اعتمد كمان على قراءتك للوصف بنفسك.",
      jdFound: "موجودة في سيرتك",
      jdMissing: "ناقصة من سيرتك",
      jdIn: "موجودة في",
      jdOther: "كلمات تتكرر في الوصف",
      jdYears: "الوصف يذكر خبرة حوالي {n} سنوات.",
      jdHonest:
        "أضف الكلمة فقط لو عندك المهارة فعلا. لو بتعرفها باسم تاني استخدم صياغة الوظيفة مرة واحدة. لو لسه بتتعلمها اكتبها كدورة أو مشروع، ولا تدّعي خبرة مش عندك. تكرار الكلمات أو إخفاءها بحشو بيضر: المسؤول بيكتشفه وأنظمة كتير بتتجاهله.",
      jdAddBtn: "عندي المهارة فعلا: أضفها للمهارات",
      jdAdded: "اتضافت للمهارات",
      jdSkillsOnly: "مكتوبة في المهارات فقط: يفضل تثبتها بمثال في نقطة داخل الخبرات أو المشاريع.",
      sugTech: "مكانها: قسم المهارات، وبعدين نقطة في خبرة أو مشروع استخدمتها فيه فعلا.",
      sugHard: "مكانها: قسم المهارات، ونقطة في الخبرات فيها مثال حقيقي أو رقم.",
      sugSoft: "مهارة شخصية: اثبتها بمثال في نقطة (مثال: قدت فريق من 4)، مش مجرد كلمة في قائمة.",
      sugEdu: "مكانها: قسم التعليم أو الشهادات أو اللغات لو ده حقيقي.",
      mvUp: "تحريك لأعلى",
      mvDown: "تحريك لأسفل",
      aTpl: "قالب",
      aColor: "اللون",
      showSec: "إظهار القسم",
      colorGroup: "اختيار اللون الرئيسي",
      tplGroup: "اختيار القالب",
    },
    en: {
      app: BRAND_EN,
      pdf: "Download PDF",
      edit: "Edit",
      view: "Preview",
      content: "Content",
      design: "Design",
      files: "My CVs",
      saved: "Saved ✓",
      personal: "Personal details",
      fullName: "Full name",
      jobTitle: "Job title",
      email: "Email",
      phone: "Phone",
      location: "City / Country",
      website: "Website",
      linkedin: "LinkedIn / other link",
      summary: "Summary",
      experience: "Experience",
      education: "Education",
      skills: "Skills",
      languages: "Languages",
      certs: "Certifications",
      projects: "Projects",
      skillsHelp: "One skill per line (or comma separated)",
      add: "+ Add",
      del: "Delete",
      up: "▲",
      down: "▼",
      jTitle: "Job title",
      company: "Company",
      place: "Location",
      start: "From",
      end: "To",
      current: "Current / Present",
      desc: "Description (start a line with - for bullets)",
      degree: "Degree / Major",
      school: "University / School",
      lang: "Language",
      level: "Level",
      cert: "Certificate",
      issuer: "Issuer",
      year: "Year",
      proj: "Project name",
      link: "Link",
      templates: "Templates",
      tplCount: "templates",
      atsGood: "ATS excellent",
      atsOk: "ATS good",
      color: "Accent color",
      font: "Font",
      fontSize: "Font size",
      lineH: "Line spacing",
      margin: "Page margin (mm)",
      paper: "Paper size",
      cvLang: "CV language / direction",
      cvAr: "العربية (RTL)",
      cvEn: "English (LTR)",
      sections: "Section order & visibility",
      pages: "Approx. pages:",
      pdfHint: "In the print window choose Destination: Save as PDF",
      myCvs: "My saved CVs",
      newCv: "+ New blank CV",
      newSample: "+ New CV with sample",
      dup: "Duplicate",
      rename: "Rename",
      delCv: "Delete",
      confirmDel: "Delete this CV? This cannot be undone.",
      exp: "Export backup (JSON)",
      imp: "Import backup",
      impOk: "Imported",
      impErr: "Invalid file",
      backupNote:
        "Your data is saved automatically in this browser on this device only. Export a backup now and then.",
      cvName: "CV name (file name)",
      untitled: "Untitled CV",
      tips: "ATS tip: prefer one-column templates, skip the photo when applying through applicant tracking systems, keep clear section headings.",
      defName: "My CV",
      other: "Other",
      all: "All fonts work offline",
      photo: "Profile photo",
      optional: "Optional",
      photoUp: "Upload photo",
      photoChange: "Change photo",
      photoDel: "Remove photo",
      photoNone: "No photo",
      photoAdvice:
        "Does a photo help? In Egypt and the Gulf a photo is common and accepted. In the US, UK and EU, and when applying through an ATS (applicant tracking system), it is usually better to leave it out. If you add one: plain background, professional clothes, clear face. It is resized and cropped to 4:5 automatically, saved with the CV, and you can remove it any time.",
      photoNoFit:
        "The current template does not show the photo (it is kept, but hidden). Pick a template marked 📷.",
      photoBadge: "Supports photo",
      photoErr: "Could not read the image. Try a JPG, PNG or WebP file.",
      photoBig: "Image is too large (25 MB max).",
      saveFail: "⚠ Not saved",
      saveFailMsg:
        "Could not save to the browser (storage full or unavailable, e.g. private mode). Your data only exists on this page right now. Export a backup before closing.",
      corruptMsg:
        "The data previously saved in this browser was corrupt and could not be read. We did not delete it: a backup copy was kept and a sample CV was loaded. You can download the corrupt copy.",
      corruptDl: "Download corrupt copy",
      close: "Close",
      corruptNoBackup:
        "The old saved data is corrupt and a backup copy could not be stored, so we will not save over it until you download it or close this notice.",
      fatalTitle: "Something went wrong showing the CV",
      fatalMsg:
        "Most likely the saved data is damaged. Your data was not deleted. Download a copy first, then reset the tool.",
      fatalDl: "Download my data (JSON)",
      fatalReset: "Reset the tool",
      impTooBig: "File is too large (5 MB max)",
      impSome: "Imported {n}, skipped {m} invalid",
      impSaveFail: "Could not save the import, nothing was added",
      ats: "ATS Check",
      match: "Job Match",
      credit: "Developed by Nidal Essam Elsayed",
      atsTitle: "ATS quality check",
      atsDisc:
        "This is a quality estimate from the plain rules listed below, not a guarantee of passing any ATS. Every system works differently.",
      atsScore: "Quality estimate",
      atsOf: "out of 100",
      atsGood: "Good",
      atsMid: "Needs small fixes",
      atsLow: "Needs work",
      atsRules: "Rules (penalty shown beside each)",
      atsPrev: "Text as a parser reads it",
      atsPrevNote:
        "This is the order and text an extraction program sees in your CV. If the order looks odd or letters are split, change the template.",
      atsCopy: "Copy text",
      copied: "Copied",
      atsRule: "penalty",
      jdTitle: "Job description match",
      jdHelp:
        "Paste the job description (Arabic or English). The analysis runs on your device only, offline.",
      jdPh: "Paste the job description here…",
      jdRun: "Analyze",
      jdEmpty: "Paste a job description first.",
      jdNone: "No known skills or terms found in the text. Try a longer text.",
      jdCover: "Known keywords found in your CV",
      jdKnownNote:
        "This figure only counts keywords the tool knows from its built-in dictionary, not every word in the posting. Treat it as a rough guide, not an acceptance score.",
      dictNote:
        "Note: the skills dictionary is strongest for tech, accounting and sales, and weaker for other fields. If your field is different, also read the posting yourself.",
      jdFound: "In your CV",
      jdMissing: "Missing from your CV",
      jdIn: "found in",
      jdOther: "Words repeated in the posting",
      jdYears: "The posting mentions about {n} years of experience.",
      jdHonest:
        "Add a keyword only if you truly have the skill. If you know it under another name, use the posting wording once. If you are still learning it, list it as a course or project and do not claim experience you lack. Repeating keywords or hiding them in filler backfires: recruiters spot it and many systems ignore it.",
      jdAddBtn: "I really have this: add to skills",
      jdAdded: "Added to skills",
      jdSkillsOnly: "Only listed under Skills: back it up with an example bullet in Experience or Projects.",
      sugTech: "Where: Skills section, then a bullet in a job or project where you actually used it.",
      sugHard: "Where: Skills section, plus an Experience bullet with a real example or number.",
      sugSoft:
        "Soft skill: show it with an example in a bullet (e.g. led a team of 4), not just a word in a list.",
      sugEdu: "Where: Education, Certifications or Languages, if it is true.",
      mvUp: "Move up",
      mvDown: "Move down",
      aTpl: "Template",
      aColor: "Color",
      showSec: "Show section",
      colorGroup: "Choose accent color",
      tplGroup: "Choose template",
    },
  };
  var CVL = {
    ar: {
      summary: "الملخص المهني",
      experience: "الخبرات العملية",
      education: "التعليم",
      skills: "المهارات",
      languages: "اللغات",
      certs: "الشهادات والدورات",
      projects: "المشاريع",
      present: "حتى الآن",
    },
    en: {
      summary: "Professional Summary",
      experience: "Work Experience",
      education: "Education",
      skills: "Skills",
      languages: "Languages",
      certs: "Certifications",
      projects: "Projects",
      present: "Present",
    },
  };
  var SECTIONS = ["summary", "experience", "education", "skills", "languages", "certs", "projects"];
  var SIDE = ["skills", "languages", "certs"];
  var FONTS = [
    "Cairo",
    "Tajawal",
    "IBM Plex Sans Arabic",
    "Amiri",
    "Inter",
    "Roboto",
    "Open Sans",
    "Lora",
    "Merriweather",
  ];
  var COLORN = {
    ar: [
      "كحلي",
      "أخضر مزرق",
      "بني",
      "بنفسجي غامق",
      "أحمر وردي",
      "أسود",
      "أخضر",
      "برتقالي غامق",
      "أزرق",
      "بنفسجي",
      "تركواز",
      "رمادي",
    ],
    en: [
      "Navy",
      "Teal",
      "Brown",
      "Deep purple",
      "Crimson",
      "Black",
      "Green",
      "Amber",
      "Blue",
      "Violet",
      "Cyan",
      "Slate",
    ],
  };

  /* ---------- extra UI strings (v5) ---------- */
  Object.assign(T.ar, {
    linkedin: "لينكدإن",
    pdfHint: "تحميل مباشر لملف PDF بنص قابل للتحديد، من غير نافذة طباعة",
    pdfBusy: "بجهّز ملف الـ PDF...",
    pdfDone: "تم تحميل الـ PDF ✓",
    pdfFail: "تعذّر إنشاء الـ PDF مباشرة، هنفتح نافذة الطباعة بدلها.",
    liTitle: "استيراد من لينكدإن",
    liHelp:
      "في لينكدإن: Settings > Data privacy > Get a copy of your data، اختار البيانات وحمّل الملف. بعدها اختار هنا ملف الـ ZIP (أو ملفات CSV مفردة زي Profile.csv وPositions.csv). كل حاجة بتتقرا على جهازك بس ومفيش أي حاجة بتترفع. هتتعمل سيرة جديدة، وسيرتك الحالية مش هتتغير.",
    liPick: "اختار ملف ZIP أو CSV",
    liOk: "تم الاستيراد في سيرة جديدة: {n} عنصر",
    liNone:
      "مالقيتش بيانات لينكدإن معروفة في الملفات دي (Profile.csv, Positions.csv, Education.csv, Skills.csv...).",
    liBig: "الملف كبير أو شكله غريب، ومش هنفتحه. الحد الأقصى 40MB للـ ZIP.",
    liBad: "الملف ده مش ZIP أو CSV سليم.",
    liEnc: "الـ ZIP محمي بباسورد وما نقدرش نفتحه.",
    liName: "سيرة من لينكدإن",
    kitTitle: "أدوات لينكدإن: Headline وAbout",
    kitHelp:
      "بنجهّز Headline وAbout من بيانات سيرتك بس (من غير أي معلومة من عندنا)، وإنت تعدّل عليهم براحتك. الحد في لينكدإن: Headline 220 حرف و About 2600 حرف.",
    kitLang: "لغة النص",
    kitGen: "اكتب من بيانات السيرة",
    kitHead: "Headline (العنوان تحت الاسم)",
    kitAbout: "About (نبذة عنك)",
    kitCopy: "نسخ",
    kitOver: "عدّيت الحد المسموح، لينكدإن مش هيقبل الزيادة",
    kitReplace: "ده هيستبدل النص الحالي في الخانتين. تكمل؟",
    cardTitle: "بطاقة النتيجة للمشاركة",
    cardNote: "صورة PNG بتتعمل على جهازك ومفيش أي حاجة بتترفع.",
    cardBtn: "نزّل بطاقة النتيجة (PNG)",
    cardName: "اعرض اسمي على البطاقة",
    cardHead: "تقدير جودة ATS",
    cardCounts: "{ok} سليمة · {warn} تحتاج تحسين · {bad} مشكلة",
    cardNone: "مفيش ملاحظات، شغل ممتاز",
    cardMore: "+ {n} ملاحظات تانية",
    cardDisc: "تقدير داخلي بقواعد معروفة، مش ضمان قبول من أي نظام ATS.",
    conflictMsg: "بياناتك اتعدلت من تبويب تاني. عشان ما نمسحش شغل أي تبويب، الحفظ واقف هنا لحد ما تختار.",
    conflictLoad: "حمّل آخر نسخة (وأسيب تعديلاتي هنا)",
    conflictKeep: "كمّل بنسختي (واستبدل التبويب التاني)",
    synced: "اتحدثت البيانات من تبويب تاني",
  });
  Object.assign(T.en, {
    linkedin: "LinkedIn",
    pdfHint: "Direct PDF download with selectable text, no print window",
    pdfBusy: "Preparing your PDF...",
    pdfDone: "PDF downloaded ✓",
    pdfFail: "Could not create the PDF directly, opening the print window instead.",
    liTitle: "Import from LinkedIn",
    liHelp:
      "On LinkedIn: Settings > Data privacy > Get a copy of your data, pick the data and download the file. Then choose the ZIP here (or single CSV files such as Profile.csv and Positions.csv). Everything is read on your device and nothing is uploaded. A new CV is created and your current CV is not changed.",
    liPick: "Choose a ZIP or CSV file",
    liOk: "Imported into a new CV: {n} items",
    liNone:
      "No known LinkedIn data found in these files (Profile.csv, Positions.csv, Education.csv, Skills.csv...).",
    liBig: "The file is too large or looks unsafe, so it was not opened. Max 40MB for a ZIP.",
    liBad: "This is not a valid ZIP or CSV file.",
    liEnc: "The ZIP is password protected and cannot be opened.",
    liName: "LinkedIn CV",
    kitTitle: "LinkedIn Kit: Headline and About",
    kitHelp:
      "Built only from facts already in your CV (nothing is invented). Edit them freely. LinkedIn limits: Headline 220 characters, About 2600 characters.",
    kitLang: "Text language",
    kitGen: "Write from my CV data",
    kitHead: "Headline (under your name)",
    kitAbout: "About",
    kitCopy: "Copy",
    kitOver: "Over the limit, LinkedIn will not accept the extra text",
    kitReplace: "This will replace the text in both boxes. Continue?",
    cardTitle: "Shareable score card",
    cardNote: "A PNG image made on your device. Nothing is uploaded.",
    cardBtn: "Download score card (PNG)",
    cardName: "Show my name on the card",
    cardHead: "ATS quality estimate",
    cardCounts: "{ok} passed · {warn} to improve · {bad} problems",
    cardNone: "No issues found, nice work",
    cardMore: "+ {n} more notes",
    cardDisc: "An internal estimate from known rules, not a guarantee for any ATS.",
    conflictMsg:
      "Your data was changed in another tab. To avoid wiping that work, saving is paused here until you choose.",
    conflictLoad: "Load the latest copy (drop my edits here)",
    conflictKeep: "Keep my copy (replace the other tab)",
    synced: "Data refreshed from another tab",
  });
  /* Author website: put the real https URL here. Anything that is not a valid https URL shows no link. */
  var AUTHOR_SITE_URL = "https://nidal-portfolio-v2.vercel.app/";
  var AUTHOR_SITE_TEXT = "Nidal Essam Elsayed \u00b7 \u0646\u0636\u0627\u0644 \u0639\u0635\u0627\u0645";
  function safeHttps(u) {
    try {
      var x = new URL(String(u));
      return x.protocol === "https:" && x.hostname ? x.href : "";
    } catch (e) {
      return "";
    }
  }
  function brandName() {
    return state && state.ui === "en" ? BRAND_EN : BRAND_AR;
  }
  function setBrandTitle() {
    document.title = brandName();
  }
  function creditHtml() {
    var h = "<bdi>" + esc(t("credit")) + "</bdi>",
      u = safeHttps(AUTHOR_SITE_URL);
    if (u)
      h +=
        ' <span class="sep">|</span> <a class="credlink" href="' +
        esc(u) +
        '" target="_blank" rel="noopener noreferrer"><bdi>' +
        esc(AUTHOR_SITE_TEXT) +
        "</bdi></a>";
    return h;
  }
  var COLORS = [
    "#1f4e79",
    "#0f766e",
    "#7c2d12",
    "#4c1d95",
    "#be123c",
    "#111827",
    "#166534",
    "#b45309",
    "#1d4ed8",
    "#6d28d9",
    "#0e7490",
    "#475569",
  ];

  /* ---------- القوالب (مولدة من تركيبات) ---------- */
  var HEAD = ["left", "center", "band", "rule", "split", "box"],
    HDS = ["line", "bar", "caps", "side", "plain", "dbl", "tint"];
  var TEMPLATES = [];
  (function () {
    for (var i = 0; i < 42; i++) {
      var layout = i % 6 === 5 ? "side" : "one";
      TEMPLATES.push({
        id: "t" + (i + 1),
        n: i + 1,
        head: HEAD[i % 6],
        hd: HDS[(i * 3 + Math.floor(i / 6)) % 7],
        layout: layout,
        color: COLORS[(i * 5 + Math.floor(i / 7)) % COLORS.length],
        font: FONTS[(i * 3 + Math.floor(i / 4)) % FONTS.length],
      });
    }
  })();
  function tplById(id) {
    for (var i = 0; i < TEMPLATES.length; i++) if (TEMPLATES[i].id === id) return TEMPLATES[i];
    return TEMPLATES[0];
  }

  /* ---------- بيانات المثال ---------- */
  function sample(lang) {
    if (lang === "en")
      return {
        fullName: "Sara Ahmed",
        jobTitle: "Frontend Developer",
        email: "sara.ahmed@example.com",
        phone: "+20 100 123 4567",
        location: "Cairo, Egypt",
        website: "sara-dev.example.com",
        linkedin: "linkedin.com/in/saraahmed",
        summary:
          "Frontend developer with 4 years of experience building fast, accessible web apps with HTML, CSS and JavaScript. Comfortable working with designers and back-end teams to ship clean user interfaces.",
        experience: [
          {
            title: "Frontend Developer",
            company: "BrightSoft",
            place: "Cairo",
            start: "2022",
            end: "",
            current: true,
            desc: "- Built a reusable component library used by 6 products\n- Improved page load time by 40% through code splitting\n- Mentored 3 junior developers",
          },
          {
            title: "Web Designer",
            company: "Pixel Studio",
            place: "Giza",
            start: "2020",
            end: "2022",
            current: false,
            desc: "- Designed and coded 25+ responsive websites\n- Worked directly with clients to define requirements",
          },
        ],
        education: [
          {
            degree: "B.Sc. Computer Science",
            school: "Cairo University",
            place: "Giza",
            start: "2016",
            end: "2020",
            current: false,
            desc: "GPA 3.6 / 4.0",
          },
        ],
        skills: "HTML5 & CSS3\nJavaScript (ES6+)\nReact\nResponsive Design\nGit & GitHub\nFigma",
        languages: [
          { name: "Arabic", level: "Native" },
          { name: "English", level: "Fluent" },
        ],
        certs: [{ name: "Responsive Web Design", issuer: "freeCodeCamp", year: "2021" }],
        projects: [
          {
            name: "Portfolio Website",
            link: "sara-dev.example.com",
            desc: "Personal portfolio with dark mode and Arabic/English support.",
          },
        ],
      };
    return {
      fullName: "أحمد محمد علي",
      jobTitle: "مطور واجهات أمامية",
      email: "ahmed.mohamed@example.com",
      phone: "+20 100 123 4567",
      location: "القاهرة، مصر",
      website: "ahmed-dev.example.com",
      linkedin: "linkedin.com/in/ahmed",
      summary:
        "مطور واجهات أمامية بخبرة 4 سنوات في بناء تطبيقات ويب سريعة وسهلة الاستخدام باستخدام HTML وCSS وJavaScript. أعمل بشكل جيد مع المصممين وفرق الخلفية لتسليم واجهات نظيفة.",
      experience: [
        {
          title: "مطور واجهات أمامية",
          company: "شركة برايت سوفت",
          place: "القاهرة",
          start: "2022",
          end: "",
          current: true,
          desc: "- بناء مكتبة مكونات قابلة لإعادة الاستخدام تستخدمها 6 منتجات\n- تحسين سرعة تحميل الصفحات بنسبة 40%\n- تدريب 3 مطورين مبتدئين",
        },
        {
          title: "مصمم ويب",
          company: "استوديو بيكسل",
          place: "الجيزة",
          start: "2020",
          end: "2022",
          current: false,
          desc: "- تصميم وبرمجة أكثر من 25 موقعا متجاوبا\n- التواصل مع العملاء لتحديد المتطلبات",
        },
      ],
      education: [
        {
          degree: "بكالوريوس علوم الحاسب",
          school: "جامعة القاهرة",
          place: "الجيزة",
          start: "2016",
          end: "2020",
          current: false,
          desc: "تقدير جيد جدا (3.6 من 4)",
        },
      ],
      skills: "HTML5 و CSS3\nJavaScript\nReact\nالتصميم المتجاوب\nGit و GitHub\nFigma",
      languages: [
        { name: "العربية", level: "اللغة الأم" },
        { name: "الإنجليزية", level: "جيد جدا" },
      ],
      certs: [{ name: "Responsive Web Design", issuer: "freeCodeCamp", year: "2021" }],
      projects: [
        {
          name: "موقع المعرض الشخصي",
          link: "ahmed-dev.example.com",
          desc: "موقع شخصي يدعم الوضع الداكن واللغتين العربية والإنجليزية.",
        },
      ],
    };
  }
  function emptyData() {
    return {
      fullName: "",
      jobTitle: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      linkedin: "",
      summary: "",
      experience: [],
      education: [],
      skills: "",
      languages: [],
      certs: [],
      projects: [],
    };
  }
  function uid() {
    return "cv" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function newCv(lang, withSample, name) {
    var t = TEMPLATES[0];
    return {
      id: uid(),
      name: name || "",
      tpl: t.id,
      color: t.color,
      font: lang === "ar" ? "Cairo" : "Inter",
      fs: 10.5,
      lh: 1.4,
      margin: 14,
      paper: "A4",
      dir: lang === "ar" ? "rtl" : "ltr",
      sections: SECTIONS.map(function (k) {
        return { k: k, on: true };
      }),
      photo: "",
      jd: "",
      kit: { headline: "", about: "" },
      data: withSample ? sample(lang) : emptyData(),
    };
  }
  function photoOk(tp) {
    return tp.head !== "split";
  }

  /* ---------- تنظيف وفحص البيانات (sanitize) ---------- */
  var HEX = /^#[0-9a-fA-F]{6}$/,
    PHOTO_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/]+={0,2}$/,
    PHOTO_MAX = 700000;
  function sStr(v, max) {
    return typeof v === "string" || typeof v === "number" ? String(v).slice(0, max || 300) : "";
  }
  function sNum(v, lo, hi, d) {
    v = parseFloat(v);
    if (!isFinite(v)) return d;
    return Math.min(hi, Math.max(lo, v));
  }
  function sObj(v) {
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  }
  function sList(v, key) {
    if (!Array.isArray(v)) return [];
    var blank = BLANK[key],
      out = [];
    v.slice(0, 100).forEach(function (x) {
      if (!x || typeof x !== "object" || Array.isArray(x)) return;
      var o = {};
      Object.keys(blank).forEach(function (k) {
        o[k] = typeof blank[k] === "boolean" ? !!x[k] : sStr(x[k], k === "desc" ? 5000 : 300);
      });
      out.push(o);
    });
    return out;
  }
  function safePhoto(p) {
    return typeof p === "string" && p.length <= PHOTO_MAX && PHOTO_RE.test(p) ? p : "";
  }
  function sanitizeCv(c, usedIds) {
    c = sObj(c);
    var d = sObj(c.data),
      tp = tplById(c.tpl),
      dir = c.dir === "ltr" ? "ltr" : "rtl";
    var id = sStr(c.id, 40);
    if (!/^[A-Za-z0-9_-]+$/.test(id) || (usedIds && usedIds[id])) id = uid();
    if (usedIds) usedIds[id] = 1;
    var skills = Array.isArray(d.skills)
      ? d.skills
          .map(function (x) {
            return sStr(x, 100);
          })
          .join("\n")
      : sStr(d.skills, 3000);
    var seen = {},
      secs = [];
    (Array.isArray(c.sections) ? c.sections : []).forEach(function (s) {
      s = sObj(s);
      if (SECTIONS.indexOf(s.k) > -1 && !seen[s.k]) {
        seen[s.k] = 1;
        secs.push({ k: s.k, on: s.on !== false });
      }
    });
    SECTIONS.forEach(function (k) {
      if (!seen[k]) secs.push({ k: k, on: true });
    });
    return {
      id: id,
      name: sStr(c.name, 100),
      tpl: tp.id,
      color: HEX.test(c.color) ? c.color.toLowerCase() : tp.color,
      font: FONTS.indexOf(c.font) > -1 ? c.font : dir === "rtl" ? "Cairo" : "Inter",
      fs: sNum(c.fs, 8.5, 13, 10.5),
      lh: sNum(c.lh, 1.15, 1.8, 1.4),
      margin: sNum(c.margin, 8, 26, 14),
      paper: c.paper === "Letter" ? "Letter" : "A4",
      dir: dir,
      sections: secs,
      photo: safePhoto(c.photo),
      jd: sStr(c.jd, 8000),
      kit: { headline: sStr(sObj(c.kit).headline, 600), about: sStr(sObj(c.kit).about, 4000) },
      data: {
        fullName: sStr(d.fullName),
        jobTitle: sStr(d.jobTitle),
        email: sStr(d.email),
        phone: sStr(d.phone),
        location: sStr(d.location),
        website: sStr(d.website),
        linkedin: sStr(d.linkedin),
        summary: sStr(d.summary, 5000),
        skills: skills,
        experience: sList(d.experience, "experience"),
        education: sList(d.education, "education"),
        languages: sList(d.languages, "languages"),
        certs: sList(d.certs, "certs"),
        projects: sList(d.projects, "projects"),
      },
    };
  }
  function sanitizeList(list) {
    var used = {},
      out = [];
    (Array.isArray(list) ? list : []).slice(0, 60).forEach(function (c) {
      if (c && typeof c === "object" && !Array.isArray(c) && c.data && typeof c.data === "object")
        out.push(sanitizeCv(c, used));
    });
    return out;
  }

  /* ---------- الحالة والتخزين ---------- */
  var KEY = "cvbuilder.v1";
  var state,
    loadNotice = null,
    rawCorrupt = null,
    saveLocked = false;
  var lastRaw = null,
    conflict = false;
  function load() {
    var raw = null;
    try {
      raw = localStorage.getItem(KEY);
    } catch (e) {
      raw = null;
    }
    lastRaw = raw;
    if (raw) {
      try {
        var o = JSON.parse(raw),
          list = sanitizeList(o && o.cvs);
        if (list.length) {
          var cur0 =
            o.cur &&
            list.some(function (c) {
              return c.id === o.cur;
            })
              ? o.cur
              : list[0].id;
          return { ui: o.ui === "en" ? "en" : "ar", cur: cur0, cvs: list };
        }
        throw new Error("empty");
      } catch (e) {
        /* corrupt or unusable: keep a backup copy, never silently overwrite */
        rawCorrupt = raw;
        try {
          localStorage.setItem(KEY + ".corrupt-backup-" + Date.now(), raw);
          loadNotice = "corruptMsg";
        } catch (e2) {
          loadNotice = "corruptNoBackup";
          saveLocked = true;
        }
      }
    }
    var c = newCv("ar", true, "سيرتي");
    return { ui: "ar", cur: c.id, cvs: [c] };
  }
  var saveTimer = null,
    saveOk = true;
  function doSave() {
    var el = document.getElementById("saveState");
    if (saveLocked || conflict) {
      return false;
    }
    try {
      /* Another tab wrote to the same storage since we last read or wrote it: never overwrite it silently. */
      if (localStorage.getItem(KEY) !== lastRaw) {
        onConflict();
        return false;
      }
      var json = JSON.stringify(state);
      localStorage.setItem(KEY, json);
      if (localStorage.getItem(KEY) === null) throw new Error("not stored");
      lastRaw = json;
    } catch (e) {
      saveOk = false;
      el.textContent = t("saveFail");
      el.className = "savestate err";
      showBanner("save", t("saveFailMsg"), [{ label: t("exp"), fn: exportBackup }]);
      return false;
    }
    if (!saveOk) {
      saveOk = true;
      hideBanner("save");
    }
    el.className = "savestate";
    el.textContent = t("saved");
    clearTimeout(el._t);
    el._t = setTimeout(function () {
      if (saveOk) el.textContent = "";
    }, 2000);
    return true;
  }
  function save(now) {
    clearTimeout(saveTimer);
    if (now) {
      saveTimer = null;
      return doSave();
    }
    saveTimer = setTimeout(function () {
      saveTimer = null;
      doSave();
    }, 400);
    return true;
  }
  function onConflict() {
    if (conflict) return;
    conflict = true;
    clearTimeout(saveTimer);
    saveTimer = null;
    showBanner("conflict", t("conflictMsg"), [
      { label: t("conflictLoad"), fn: reloadFromStorage },
      {
        label: t("conflictKeep"),
        fn: function () {
          try {
            lastRaw = localStorage.getItem(KEY);
          } catch (e) {}
          conflict = false;
          hideBanner("conflict");
          save(true);
        },
      },
    ]);
  }
  function reloadFromStorage() {
    var raw = null;
    try {
      raw = localStorage.getItem(KEY);
      var o = JSON.parse(raw),
        list = sanitizeList(o && o.cvs);
      if (!list.length) throw new Error("empty");
      var keep = state.cur;
      state = {
        ui: state.ui,
        cur: list.some(function (c) {
          return c.id === keep;
        })
          ? keep
          : list[0].id,
        cvs: list,
      };
      lastRaw = raw;
      conflict = false;
      hideBanner("conflict");
      renderAll();
      return true;
    } catch (e) {
      /* the other tab's data is unreadable: keep ours and let the user save over it */
      lastRaw = raw;
      conflict = false;
      hideBanner("conflict");
      return false;
    }
  }
  window.addEventListener("storage", function (e) {
    if (e.key !== KEY && e.key !== null) return;
    var now = null;
    try {
      now = localStorage.getItem(KEY);
    } catch (x) {}
    if (now === lastRaw) return;
    if (!saveTimer && !conflict) {
      if (reloadFromStorage()) toast(t("synced"));
    } else onConflict();
  });
  function flushSave() {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
      doSave();
    }
  }
  window.addEventListener("pagehide", flushSave);
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || "application/json" });
    var u = URL.createObjectURL(blob),
      aa = document.createElement("a");
    aa.href = u;
    aa.download = name;
    document.body.appendChild(aa);
    aa.click();
    aa.remove();
    setTimeout(function () {
      URL.revokeObjectURL(u);
    }, 1000);
  }
  function exportBackup() {
    download("cv-backup.json", JSON.stringify({ app: "cvbuilder", version: 2, cvs: state.cvs }, null, 1));
  }
  var bannerKind = null;
  function showBanner(kind, msg, actions) {
    var b = document.getElementById("banner");
    bannerKind = kind;
    b.innerHTML = "";
    var sp = document.createElement("span");
    sp.textContent = msg;
    b.appendChild(sp);
    (actions || [])
      .concat(
        kind === "save" || kind === "conflict"
          ? []
          : [
              {
                label: t("close"),
                fn: function () {
                  saveLocked = false;
                  hideBanner(kind);
                },
              },
            ],
      )
      .forEach(function (a) {
        var bt = document.createElement("button");
        bt.type = "button";
        bt.className = "btn sm";
        bt.textContent = a.label;
        bt.addEventListener("click", a.fn);
        b.appendChild(bt);
      });
    b.hidden = false;
  }
  function hideBanner(kind) {
    if (bannerKind === kind) {
      var b = document.getElementById("banner");
      b.hidden = true;
      b.innerHTML = "";
      bannerKind = null;
    }
  }
  function cur() {
    for (var i = 0; i < state.cvs.length; i++) if (state.cvs[i].id === state.cur) return state.cvs[i];
    return state.cvs[0];
  }
  function t(k) {
    return (T[state.ui] || T.ar)[k] || k;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function toast(m) {
    var e = document.getElementById("toast");
    e.textContent = m;
    e.classList.add("show");
    clearTimeout(e._t);
    e._t = setTimeout(function () {
      e.classList.remove("show");
    }, 2200);
  }

  /* ---------- رسم السيرة ---------- */
  function descHtml(s) {
    if (!s) return "";
    var lines = String(s).split(/\r?\n/),
      out = "",
      inList = false;
    lines.forEach(function (l) {
      var m = l.match(/^\s*[-•*–]\s+(.*)$/);
      if (m) {
        if (!inList) {
          out += "<ul>";
          inList = true;
        }
        out += "<li>" + esc(m[1]) + "</li>";
      } else {
        if (inList) {
          out += "</ul>";
          inList = false;
        }
        if (l.trim()) out += "<p>" + esc(l) + "</p>";
      }
    });
    if (inList) out += "</ul>";
    return '<div class="desc">' + out + "</div>";
  }
  function ltr(s, href) {
    return (
      '<bdi dir="ltr">' +
      (href
        ? '<a href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + esc(s) + "</a>"
        : esc(s)) +
      "</bdi>"
    );
  }
  function mailHref(v) {
    v = String(v || "").trim();
    return /^[^\s@<>"'`]+@[^\s@<>"'`]+\.[^\s@<>"'`]+$/.test(v) ? "mailto:" + v : "";
  }
  function urlHref(v) {
    v = String(v || "").trim();
    if (!v || /\s/.test(v)) return "";
    var c = /^[a-z][a-z0-9+.-]*:/i.test(v) ? v : "https://" + v.replace(/^\/\//, "");
    try {
      var u = new URL(c);
      if ((u.protocol === "https:" || u.protocol === "http:") && u.hostname.indexOf(".") > 0) return u.href;
    } catch (e) {}
    return "";
  }
  function dates(it, lab) {
    var e = it.current ? lab.present : it.end;
    var a = it.start || "",
      parts = [];
    if (a) parts.push(esc(a));
    if (e) parts.push(esc(e));
    return parts.join(" – ");
  }
  function skillList(s) {
    return String(s || "")
      .split(/\r?\n|[,،]/)
      .map(function (x) {
        return x.trim();
      })
      .filter(Boolean);
  }
  function secHtml(k, cv, lab, inSide) {
    var d = cv.data,
      h = "",
      title = "<h2>" + esc(lab[k]) + "</h2>";
    if (k === "summary") {
      if (!d.summary.trim()) return "";
      h = '<p class="sum">' + esc(d.summary).replace(/\n/g, "<br>") + "</p>";
    } else if (k === "experience" || k === "education") {
      if (!d[k].length) return "";
      d[k].forEach(function (it) {
        var tt = k === "experience" ? it.title : it.degree,
          org = k === "experience" ? it.company : it.school;
        var sub = [org, it.place].filter(Boolean).map(esc).join(" · ");
        h +=
          '<div class="item"><div class="row"><b>' +
          esc(tt) +
          '</b><span class="dt">' +
          dates(it, lab) +
          "</span></div>" +
          (sub ? '<div class="sub">' + sub + "</div>" : "") +
          descHtml(it.desc) +
          "</div>";
      });
    } else if (k === "skills") {
      var sk = skillList(d.skills);
      if (!sk.length) return "";
      if (inSide)
        h =
          "<ul>" +
          sk
            .map(function (x) {
              return "<li>" + esc(x) + "</li>";
            })
            .join("") +
          "</ul>";
      else h = '<div class="skl">' + sk.map(esc).join(" • ") + "</div>";
    } else if (k === "languages") {
      if (!d.languages.length) return "";
      h =
        "<ul>" +
        d.languages
          .map(function (l) {
            return "<li><b>" + esc(l.name) + "</b>" + (l.level ? " – " + esc(l.level) : "") + "</li>";
          })
          .join("") +
        "</ul>";
    } else if (k === "certs") {
      if (!d.certs.length) return "";
      h =
        "<ul>" +
        d.certs
          .map(function (c) {
            return (
              "<li><b>" +
              esc(c.name) +
              "</b>" +
              [c.issuer, c.year]
                .filter(Boolean)
                .map(function (x) {
                  return " – " + esc(x);
                })
                .join("") +
              "</li>"
            );
          })
          .join("") +
        "</ul>";
    } else if (k === "projects") {
      if (!d.projects.length) return "";
      d.projects.forEach(function (p) {
        h +=
          '<div class="item"><div class="row"><b>' +
          esc(p.name) +
          "</b>" +
          (p.link ? '<span class="dt">' + ltr(p.link, urlHref(p.link)) + "</span>" : "") +
          "</div>" +
          descHtml(p.desc) +
          "</div>";
      });
    }
    return '<section class="sec">' + title + h + "</section>";
  }

  /* Cairo draws a standalone "و" like the Latin letter g; swap it to Tajawal's design when it sits next to Latin text */
  function wawFix(html) {
    return html.replace(/>([^<]+)</g, function (m, txt) {
      var out = txt.replace(/و/g, function (c, i) {
        var prev = txt.charAt(i - 1),
          next = txt.charAt(i + 1),
          AR = /[\u0600-\u06FF]/;
        if ((prev && AR.test(prev)) || (next && AR.test(next))) return c;
        var before = txt.slice(0, i).replace(/\s+$/, "").slice(-1),
          after = txt
            .slice(i + 1)
            .replace(/^\s+/, "")
            .charAt(0),
          L = /[A-Za-z0-9]/;
        return L.test(before) || L.test(after) ? '<span class="wf">و</span>' : c;
      });
      return ">" + out + "<";
    });
  }
  function renderCV(cv, tpl) {
    tpl = tpl || tplById(cv.tpl);
    var lang = cv.dir === "ltr" ? "en" : "ar",
      lab = CVL[lang],
      d = cv.data;
    var contacts = [];
    if (d.email) contacts.push({ t: d.email, l: 1, h: mailHref(d.email) });
    if (d.phone) contacts.push({ t: d.phone, l: 1 });
    if (d.location) contacts.push({ t: d.location });
    if (d.website) contacts.push({ t: d.website, l: 1, h: urlHref(d.website) });
    if (d.linkedin) contacts.push({ t: d.linkedin, l: 1, h: urlHref(d.linkedin) });
    var split = tpl.head === "split";
    var ct = contacts.length
      ? '<div class="ct' +
        (split ? " col" : "") +
        '">' +
        contacts
          .map(function (c, i) {
            return (
              '<span class="it">' +
              (c.l ? ltr(c.t, c.h) : esc(c.t)) +
              "</span>" +
              (!split && i < contacts.length - 1 ? '<span class="sep">|</span>' : "")
            );
          })
          .join("") +
        "</div>"
      : "";
    var ph = safePhoto(cv.photo);
    ph = ph && photoOk(tpl) ? '<img class="ph" alt="" src="' + esc(ph) + '">' : "";
    var id =
      "<div" +
      (ph ? ' class="hdtxt"' : "") +
      '><h1 class="nm">' +
      esc(d.fullName) +
      "</h1>" +
      (d.jobTitle ? '<div class="jt">' + esc(d.jobTitle) + "</div>" : "") +
      (split ? "" : ct) +
      "</div>";
    var head =
      '<header class="hd h-' +
      tpl.head +
      (ph ? " hasph" : "") +
      '">' +
      id +
      ph +
      (split ? ct : "") +
      "</header>";
    var order = cv.sections
      .filter(function (s) {
        return s.on;
      })
      .map(function (s) {
        return s.k;
      });
    var body;
    if (tpl.layout === "side") {
      var side = order.filter(function (k) {
          return SIDE.indexOf(k) > -1;
        }),
        main = order.filter(function (k) {
          return SIDE.indexOf(k) < 0;
        });
      var sh = side
          .map(function (k) {
            return secHtml(k, cv, lab, true);
          })
          .join(""),
        mh = main
          .map(function (k) {
            return secHtml(k, cv, lab, false);
          })
          .join("");
      body = '<div class="lay-side"><div class="sb">' + sh + '</div><div class="mn">' + mh + "</div></div>";
      if (!sh.trim()) body = '<div class="mn">' + mh + "</div>";
    } else
      body = order
        .map(function (k) {
          return secHtml(k, cv, lab, false);
        })
        .join("");
    var color = HEX.test(cv.color) ? cv.color : tpl.color,
      font = FONTS.indexOf(cv.font) > -1 ? cv.font : FONTS[0],
      dirv = cv.dir === "ltr" ? "ltr" : "rtl";
    var fs = sNum(cv.fs, 8.5, 13, 10.5),
      lh = sNum(cv.lh, 1.15, 1.8, 1.4),
      mg = sNum(cv.margin, 8, 26, 14);
    var style =
      "--accent:" + color + ";--font:'" + font + "';--fs:" + fs + "pt;--lh:" + lh + ";--pm:" + mg + "mm";
    var nolig = lang === "ar" && font !== "Amiri" ? " nolig" : "";
    var out =
      '<div class="cv hd-' +
      tpl.hd +
      nolig +
      '" dir="' +
      dirv +
      '" lang="' +
      lang +
      '" style="' +
      style +
      '">' +
      head +
      body +
      "</div>";
    return lang === "ar" && ["Tajawal", "Amiri", "IBM Plex Sans Arabic"].indexOf(font) < 0
      ? wawFix(out)
      : out;
  }

  /* ---------- المعاينة ---------- */
  var PAPER = { A4: [210, 297], Letter: [215.9, 279.4] };
  var pageStyle = document.createElement("style");
  document.head.appendChild(pageStyle);
  function mmToPx(mm) {
    return (mm * 96) / 25.4;
  }
  function renderPreview() {
    var cv = cur(),
      p = PAPER[cv.paper] || PAPER.A4;
    pageStyle.textContent = "@page{size:" + (cv.paper === "Letter" ? "letter" : "A4") + ";margin:0}";
    var paper = document.getElementById("paper");
    paper.style.width = p[0] + "mm";
    paper.style.minHeight = p[1] + "mm";
    paper.style.setProperty("--pm", cv.margin + "mm");
    paper.innerHTML =
      '<table class="pw"><thead><tr><td class="sp"></td></tr></thead><tbody><tr><td>' +
      renderCV(cv) +
      '</td></tr></tbody><tfoot><tr><td class="sp"></td></tr></tfoot></table>';
    setBrandTitle();
    fit();
  }
  var lastPages = 1;
  function fit() {
    var wrap = document.getElementById("previewWrap"),
      sc = document.getElementById("scaler"),
      paper = document.getElementById("paper"),
      cv = cur(),
      p = PAPER[cv.paper] || PAPER.A4;
    var w = mmToPx(p[0]),
      avail = wrap.clientWidth - 28;
    if (avail <= 0) return;
    var s = Math.min(1, avail / w);
    sc.style.width = w + "px";
    sc.style.transform = "scale(" + s + ")";
    sc.style.height = paper.offsetHeight * s + "px";
    sc.style.marginInlineStart = Math.max(0, (avail - w * s) / 2) + "px";
    sc.style.marginInlineEnd = "0";
    var ph = mmToPx(p[1] - 2 * cv.margin),
      ch = paper.offsetHeight - 2 * mmToPx(cv.margin);
    lastPages = Math.max(1, Math.ceil((ch - 5) / ph));
    document.getElementById("pageInfo").textContent = t("pages") + " " + lastPages;
  }
  window.addEventListener("resize", function () {
    fit();
  });

  /* ---------- نموذج الإدخال ---------- */
  function fld(path, label, val, opt) {
    opt = opt || {};
    var inner = opt.area
      ? '<textarea data-p="' + path + '" rows="' + (opt.rows || 3) + '">' + esc(val) + "</textarea>"
      : '<input type="text" data-p="' +
        path +
        '" value="' +
        esc(val) +
        '"' +
        (opt.ltr ? ' dir="ltr"' : "") +
        ">";
    return '<label class="f">' + esc(label) + inner + "</label>";
  }
  function listCard(list, i, title, inner, total) {
    return (
      '<div class="card"><div class="cardhead"><span>' +
      esc(title || "…") +
      '</span><span class="sp1"></span>' +
      '<button type="button" class="btn sm" data-act="up" data-l="' +
      list +
      '" data-i="' +
      i +
      '" aria-label="' +
      esc(t("mvUp") + ": " + (title || t(list))) +
      '"' +
      (i === 0 ? " disabled" : "") +
      ">▲</button>" +
      '<button type="button" class="btn sm" data-act="down" data-l="' +
      list +
      '" data-i="' +
      i +
      '" aria-label="' +
      esc(t("mvDown") + ": " + (title || t(list))) +
      '"' +
      (i === total - 1 ? " disabled" : "") +
      ">▼</button>" +
      '<button type="button" class="btn sm danger" data-act="del" data-l="' +
      list +
      '" data-i="' +
      i +
      '" aria-label="' +
      esc(t("del") + ": " + (title || t(list))) +
      '">' +
      esc(t("del")) +
      "</button></div>" +
      inner +
      "</div>"
    );
  }
  function photoBlock(cv) {
    var ok = photoOk(tplById(cv.tpl)),
      p = safePhoto(cv.photo);
    var h =
      '<div class="photobox"><div class="phprev" aria-hidden="true">' +
      (p ? '<img alt="" src="' + esc(p) + '">' : "<span>📷</span>") +
      '</div><div class="phinfo">' +
      '<div class="phtitle"><b>' +
      t("photo") +
      '</b> <span class="opt">(' +
      t("optional") +
      ")</span></div>" +
      '<div class="btnrow"><button type="button" class="btn sm" data-act="photo">' +
      t(p ? "photoChange" : "photoUp") +
      "</button>" +
      (p
        ? '<button type="button" class="btn sm danger" data-act="photodel">' + t("photoDel") + "</button>"
        : "") +
      "</div></div></div>" +
      (p && !ok ? '<div class="note warn" role="status">' + t("photoNoFit") + "</div>" : "") +
      '<div class="note">' +
      t("photoAdvice") +
      "</div>";
    return h;
  }
  function contentTab(cv) {
    var d = cv.data,
      h = cvImportButtons();
    h +=
      "<fieldset><legend>" +
      t("personal") +
      "</legend>" +
      photoBlock(cv) +
      '<div class="grid2">' +
      fld("fullName", t("fullName"), d.fullName) +
      fld("jobTitle", t("jobTitle"), d.jobTitle) +
      fld("email", t("email"), d.email, { ltr: 1 }) +
      fld("phone", t("phone"), d.phone, { ltr: 1 }) +
      fld("location", t("location"), d.location) +
      fld("website", t("website"), d.website, { ltr: 1 }) +
      "</div>" +
      fld("linkedin", t("linkedin"), d.linkedin, { ltr: 1 }) +
      "</fieldset>";
    h +=
      "<fieldset><legend>" +
      t("summary") +
      "</legend>" +
      fld("summary", "", d.summary, { area: 1, rows: 4 }) +
      "</fieldset>";
    ["experience", "education"].forEach(function (k) {
      h += "<fieldset><legend>" + t(k) + "</legend>";
      d[k].forEach(function (it, i) {
        var tk = k === "experience" ? "title" : "degree",
          ok = k === "experience" ? "company" : "school";
        h += listCard(
          k,
          i,
          it[tk] || it[ok],
          '<div class="grid2">' +
            fld(k + "." + i + "." + tk, t(k === "experience" ? "jTitle" : "degree"), it[tk]) +
            fld(k + "." + i + "." + ok, t(k === "experience" ? "company" : "school"), it[ok]) +
            fld(k + "." + i + ".place", t("place"), it.place) +
            "<div></div>" +
            fld(k + "." + i + ".start", t("start"), it.start) +
            (it.current ? "<div></div>" : fld(k + "." + i + ".end", t("end"), it.end)) +
            "</div>" +
            '<label class="chk"><input type="checkbox" data-p="' +
            k +
            "." +
            i +
            '.current"' +
            (it.current ? " checked" : "") +
            "> " +
            t("current") +
            "</label>" +
            fld(k + "." + i + ".desc", t("desc"), it.desc, { area: 1, rows: 4 }),
          d[k].length,
        );
      });
      h += '<button class="btn" data-act="add" data-l="' + k + '">' + t("add") + "</button></fieldset>";
    });
    h +=
      "<fieldset><legend>" +
      t("skills") +
      "</legend>" +
      fld("skills", t("skillsHelp"), d.skills, { area: 1, rows: 5 }) +
      "</fieldset>";
    h += "<fieldset><legend>" + t("languages") + "</legend>";
    d.languages.forEach(function (l, i) {
      h += listCard(
        "languages",
        i,
        l.name,
        '<div class="grid2">' +
          fld("languages." + i + ".name", t("lang"), l.name) +
          fld("languages." + i + ".level", t("level"), l.level) +
          "</div>",
        d.languages.length,
      );
    });
    h += '<button class="btn" data-act="add" data-l="languages">' + t("add") + "</button></fieldset>";
    h += "<fieldset><legend>" + t("certs") + "</legend>";
    d.certs.forEach(function (c, i) {
      h += listCard(
        "certs",
        i,
        c.name,
        '<div class="grid2">' +
          fld("certs." + i + ".name", t("cert"), c.name) +
          fld("certs." + i + ".issuer", t("issuer"), c.issuer) +
          fld("certs." + i + ".year", t("year"), c.year) +
          "</div>",
        d.certs.length,
      );
    });
    h += '<button class="btn" data-act="add" data-l="certs">' + t("add") + "</button></fieldset>";
    h += "<fieldset><legend>" + t("projects") + "</legend>";
    d.projects.forEach(function (p, i) {
      h += listCard(
        "projects",
        i,
        p.name,
        '<div class="grid2">' +
          fld("projects." + i + ".name", t("proj"), p.name) +
          fld("projects." + i + ".link", t("link"), p.link, { ltr: 1 }) +
          "</div>" +
          fld("projects." + i + ".desc", t("desc"), p.desc, { area: 1, rows: 3 }),
        d.projects.length,
      );
    });
    h += '<button class="btn" data-act="add" data-l="projects">' + t("add") + "</button></fieldset>";
    return h;
  }
  var BLANK = {
    experience: { title: "", company: "", place: "", start: "", end: "", current: false, desc: "" },
    education: { degree: "", school: "", place: "", start: "", end: "", current: false, desc: "" },
    languages: { name: "", level: "" },
    certs: { name: "", issuer: "", year: "" },
    projects: { name: "", link: "", desc: "" },
  };

  /* ---------- تحليل ATS ومطابقة الوظيفة ---------- */
  function cvPlainText(cv) {
    var div = document.createElement("div");
    div.innerHTML = renderCV(cv);
    var out = "";
    (function walk(n) {
      if (n.nodeType === 3) {
        out += n.nodeValue;
        return;
      }
      if (n.nodeType !== 1) return;
      var tg = n.tagName;
      if (tg === "IMG") return;
      var blk = /^(DIV|P|LI|H1|H2|SECTION|HEADER|UL|TR)$/.test(tg);
      if (blk) out += "\n";
      if (tg === "LI") out += "• ";
      for (var i = 0; i < n.childNodes.length; i++) walk(n.childNodes[i]);
      if (tg === "SPAN" || tg === "B") out += " ";
      if (blk) out += "\n";
    })(div);
    return out
      .split("\n")
      .map(function (l) {
        return l.replace(/[ \t\u00a0]+/g, " ").trim();
      })
      .filter(Boolean)
      .join("\n");
  }
  function atsTab(cv) {
    var tp = tplById(cv.tpl),
      txt = cvPlainText(cv),
      r = CVA.analyze(cv, { pages: lastPages, tpl: tp, extracted: txt }, state.ui);
    var bandT = t(r.band === "good" ? "atsGood" : r.band === "mid" ? "atsMid" : "atsLow");
    var h =
      "<fieldset><legend>" +
      t("atsTitle") +
      '</legend><div class="note warn" role="note">' +
      t("atsDisc") +
      "</div>" +
      '<div class="scorebox band-' +
      r.band +
      '"><div class="scorenum" dir="ltr">' +
      r.score +
      '</div><div><div class="scorelab">' +
      t("atsScore") +
      ' <span class="scoreof">' +
      t("atsOf") +
      "</span></div><b>" +
      bandT +
      "</b></div></div>" +
      '<div class="subhead">' +
      t("atsRules") +
      '</div><ul class="rules">';
    r.rules.forEach(function (x) {
      var ic = x.sev === "ok" ? "✓" : x.sev === "warn" ? "!" : "✗";
      h +=
        '<li class="rule ' +
        x.sev +
        '"><span class="ric" aria-hidden="true">' +
        ic +
        '</span><div class="rbody"><span class="rmsg">' +
        esc(x.msg) +
        "</span>" +
        (x.pen ? ' <span class="rpen" dir="ltr">−' + x.pen + "</span>" : "") +
        (x.det ? '<div class="rdet">' + esc(x.det) + "</div>" : "") +
        "</div></li>";
    });
    h +=
      "</ul></fieldset><fieldset><legend>" +
      t("atsPrev") +
      '</legend><div class="note">' +
      t("atsPrevNote") +
      '</div><pre class="extract" id="extractPre" tabindex="0" dir="auto">' +
      esc(txt) +
      '</pre><div class="btnrow"><button type="button" class="btn sm" data-act="copytxt">' +
      t("atsCopy") +
      "</button></div></fieldset>" +
      "<fieldset><legend>" +
      t("cardTitle") +
      '</legend><div class="note">' +
      t("cardNote") +
      "</div>" +
      '<label class="f chk"><input type="checkbox" data-cardname="1"' +
      (cardShowName ? " checked" : "") +
      "> " +
      t("cardName") +
      "</label>" +
      '<div class="btnrow"><button type="button" class="btn primary" data-act="cardpng">' +
      t("cardBtn") +
      "</button></div>" +
      '<div id="cardPrev"></div></fieldset>';
    return h;
  }
  function whereStr(w) {
    return w
      .map(function (k) {
        return CVA.SECN[k][state.ui];
      })
      .join("، ");
  }
  function matchOut(cv) {
    var jd = cv.jd || "";
    if (!jd.trim()) return '<div class="note" role="status">' + t("jdEmpty") + "</div>";
    var r = CVA.matchJob(cv, jd, state.ui);
    if (!r.total && !r.generic.length) return '<div class="note" role="status">' + t("jdNone") + "</div>";
    var h = "";
    if (r.total) {
      var pc = Math.round((100 * r.found) / r.total);
      h +=
        '<div class="scorebox band-' +
        (pc >= 70 ? "good" : pc >= 40 ? "mid" : "low") +
        '"><div class="scorenum" dir="ltr">' +
        r.found +
        "/" +
        r.total +
        '</div><div><div class="scorelab">' +
        t("jdCover") +
        '</div><b dir="ltr">' +
        pc +
        "%</b></div></div>";
    }
    if (r.years) h += '<div class="note">' + t("jdYears").replace("{n}", r.years) + "</div>";
    h +=
      '<div class="note" role="note">' +
      t("jdKnownNote") +
      '</div><div class="note warn" role="note">' +
      t("jdHonest") +
      "</div>";
    var miss = r.terms.filter(function (x) {
        return !x.found;
      }),
      got = r.terms.filter(function (x) {
        return x.found;
      });
    var ar = state.ui === "ar";
    function lab(x) {
      var A = x.ar,
        E = x.en;
      if (ar) return A && A !== E ? A + " (" + E + ")" : E;
      return E + (A && A !== E ? " (" + A + ")" : "");
    }
    if (miss.length) {
      h += '<div class="subhead">' + t("jdMissing") + " (" + miss.length + ')</div><ul class="kwl">';
      miss.forEach(function (x) {
        var idx = r.terms.indexOf(x),
          sug = t({ tech: "sugTech", hard: "sugHard", soft: "sugSoft", edu: "sugEdu" }[x.cat]);
        h +=
          '<li class="kw miss"><div class="kwh"><b>' +
          esc(lab(x)) +
          '</b> <span class="kwcat">' +
          esc(CVA.CATN[x.cat][state.ui]) +
          '</span><span class="kwn" dir="ltr">×' +
          x.n +
          '</span></div><div class="rdet">' +
          esc(sug) +
          "</div>" +
          '<button type="button" class="btn sm" data-act="addkw" data-k="' +
          idx +
          '">' +
          t("jdAddBtn") +
          "</button></li>";
      });
      h += "</ul>";
    }
    if (got.length) {
      h += '<div class="subhead">' + t("jdFound") + " (" + got.length + ')</div><ul class="kwl">';
      got.forEach(function (x) {
        var only = x.where.length === 1 && x.where[0] === "skills";
        h +=
          '<li class="kw ok"><div class="kwh"><b>✓ ' +
          esc(lab(x)) +
          '</b><span class="kwn" dir="ltr">×' +
          x.n +
          '</span></div><div class="rdet">' +
          t("jdIn") +
          ": " +
          esc(whereStr(x.where)) +
          "</div>" +
          (only && x.cat !== "edu" ? '<div class="rdet warnt">' + t("jdSkillsOnly") + "</div>" : "") +
          "</li>";
      });
      h += "</ul>";
    }
    if (r.generic.length) {
      h +=
        '<div class="subhead">' +
        t("jdOther") +
        '</div><div class="chips">' +
        r.generic
          .map(function (g) {
            return (
              '<span class="chip ' +
              (g.found ? "ok" : "miss") +
              '" dir="auto">' +
              (g.found ? "✓ " : "") +
              esc(g.label) +
              ' <small dir="ltr">×' +
              g.n +
              "</small></span>"
            );
          })
          .join("") +
        "</div>";
    }
    window.__lastMatch = r;
    return h;
  }
  function matchTab(cv) {
    return (
      "<fieldset><legend>" +
      t("jdTitle") +
      '</legend><div class="note">' +
      t("jdHelp") +
      '</div><div class="note warn" role="note">' +
      t("dictNote") +
      '</div><label class="f"><span class="sr">' +
      t("jdTitle") +
      '</span><textarea data-jd="1" rows="9" placeholder="' +
      esc(t("jdPh")) +
      '" dir="auto">' +
      esc(cv.jd || "") +
      "</textarea></label>" +
      '<div class="btnrow"><button type="button" class="btn primary" data-act="jdrun">' +
      t("jdRun") +
      '</button></div></fieldset><div id="matchOut" aria-live="polite">' +
      matchOut(cv) +
      "</div>"
    );
  }
  function addKeyword(cv, idx) {
    var r = window.__lastMatch;
    if (!r || !r.terms[idx]) return;
    var x = r.terms[idx],
      word = cv.dir === "rtl" && x.ar ? x.ar : x.en;
    var cur0 = cv.data.skills.replace(/\s+$/, "");
    cv.data.skills = (cur0 ? cur0 + "\n" : "") + word;
    toast(t("jdAdded") + ": " + word);
  }

  var tplCache = null;
  function designTab(cv) {
    var h =
      "<fieldset><legend>" +
      t("templates") +
      " (" +
      TEMPLATES.length +
      " " +
      t("tplCount") +
      ')</legend><div class="note">' +
      t("tips") +
      '</div><div class="tplgrid" id="tplgrid">';
    h = h.replace(
      '<div class="tplgrid" id="tplgrid">',
      '<div class="tplgrid" id="tplgrid" role="radiogroup" aria-label="' + esc(t("tplGroup")) + '">',
    );
    TEMPLATES.forEach(function (tp) {
      var nm = (state.ui === "ar" ? "قالب " : "Template ") + tp.n,
        ats = t(tp.layout === "one" ? "atsGood" : "atsOk");
      h +=
        '<div class="tpl' +
        (cv.tpl === tp.id ? " on" : "") +
        '" role="radio" tabindex="0" aria-checked="' +
        (cv.tpl === tp.id) +
        '" aria-label="' +
        esc(nm + ", " + ats + (photoOk(tp) ? ", " + t("photoBadge") : "")) +
        '" data-tpl="' +
        tp.id +
        '"><span class="ats' +
        (tp.layout === "one" ? "" : " g") +
        '" aria-hidden="true">' +
        ats +
        "</span>" +
        (photoOk(tp) ? '<span class="phb" aria-hidden="true">📷</span>' : "") +
        '<div class="thumb" aria-hidden="true"><div data-thumb="' +
        tp.id +
        '"></div></div><small>' +
        nm +
        "</small></div>";
    });
    h += "</div></fieldset>";
    h +=
      "<fieldset><legend>" +
      t("color") +
      '</legend><div class="swatches" role="radiogroup" aria-label="' +
      esc(t("colorGroup")) +
      '">' +
      COLORS.map(function (c, ci) {
        return (
          '<button type="button" class="sw' +
          (cv.color === c ? " on" : "") +
          '" role="radio" aria-checked="' +
          (cv.color === c) +
          '" aria-label="' +
          esc(COLORN[state.ui === "en" ? "en" : "ar"][ci] + " " + c) +
          '" data-color="' +
          c +
          '" style="background:' +
          c +
          '"></button>'
        );
      }).join("") +
      "</div>" +
      '<div class="row2"><input type="color" id="colorPick" aria-label="' +
      esc(t("color")) +
      '" value="' +
      esc(cv.color) +
      '"><span dir="ltr">' +
      esc(cv.color) +
      "</span></div></fieldset>";
    h +=
      "<fieldset><legend>" +
      t("font") +
      '</legend><label class="f"><select data-s="font">' +
      FONTS.map(function (f) {
        return (
          '<option value="' +
          f +
          '"' +
          (cv.font === f ? " selected" : "") +
          " style=\"font-family:'" +
          f +
          "'\">" +
          f +
          "</option>"
        );
      }).join("") +
      '</select></label><div class="hint" style="font-size:12px">' +
      t("all") +
      "</div>" +
      '<label class="f">' +
      t("fontSize") +
      ": <b>" +
      cv.fs +
      'pt</b><input type="range" min="8.5" max="13" step="0.5" value="' +
      cv.fs +
      '" data-s="fs"></label>' +
      '<label class="f">' +
      t("lineH") +
      ": <b>" +
      cv.lh +
      '</b><input type="range" min="1.15" max="1.8" step="0.05" value="' +
      cv.lh +
      '" data-s="lh"></label>' +
      '<label class="f">' +
      t("margin") +
      ": <b>" +
      cv.margin +
      '</b><input type="range" min="8" max="26" step="1" value="' +
      cv.margin +
      '" data-s="margin"></label></fieldset>';
    h +=
      "<fieldset><legend>" +
      t("cvLang") +
      '</legend><label class="f"><select data-s="dir"><option value="rtl"' +
      (cv.dir === "rtl" ? " selected" : "") +
      ">" +
      t("cvAr") +
      '</option><option value="ltr"' +
      (cv.dir === "ltr" ? " selected" : "") +
      ">" +
      t("cvEn") +
      "</option></select></label>" +
      '<label class="f">' +
      t("paper") +
      '<select data-s="paper"><option' +
      (cv.paper === "A4" ? " selected" : "") +
      ">A4</option><option" +
      (cv.paper === "Letter" ? " selected" : "") +
      ">Letter</option></select></label></fieldset>";
    h += "<fieldset><legend>" + t("sections") + "</legend>";
    var lab = CVL[cv.dir === "rtl" ? "ar" : "en"];
    cv.sections.forEach(function (s, i) {
      h +=
        '<div class="secrow"><input type="checkbox" data-sec="' +
        i +
        '" aria-label="' +
        esc(t("showSec") + ": " + lab[s.k]) +
        '"' +
        (s.on ? " checked" : "") +
        '><span class="n">' +
        esc(lab[s.k]) +
        '</span><button type="button" class="btn sm" data-act="secup" data-i="' +
        i +
        '" aria-label="' +
        esc(t("mvUp") + ": " + lab[s.k]) +
        '"' +
        (i === 0 ? " disabled" : "") +
        '>▲</button><button type="button" class="btn sm" data-act="secdown" data-i="' +
        i +
        '" aria-label="' +
        esc(t("mvDown") + ": " + lab[s.k]) +
        '"' +
        (i === cv.sections.length - 1 ? " disabled" : "") +
        ">▼</button></div>";
    });
    h += "</fieldset>";
    return h;
  }
  function fillThumbs() {
    var cv = cur(),
      demo = sample(cv.dir === "rtl" ? "ar" : "en");
    var tmp = {
      id: "x",
      tpl: "",
      color: "",
      font: "",
      fs: 10.5,
      lh: 1.4,
      margin: 12,
      paper: "A4",
      dir: cv.dir,
      sections: cv.sections.map(function (s) {
        return { k: s.k, on: true };
      }),
      data: demo,
      photo: cv.photo,
    };
    document.querySelectorAll("[data-thumb]").forEach(function (el) {
      var tp = tplById(el.getAttribute("data-thumb"));
      tmp.color = cv.color;
      tmp.font = cv.font;
      el.innerHTML = renderCV(tmp, tp);
      var th = el.parentNode,
        s = th.clientWidth / mmToPx(210);
      el.style.transform = "scale(" + s + ")";
      el.style.width = "210mm";
    });
  }

  /* ---------- LinkedIn tab: import + Headline/About kit ---------- */
  var kitLang = null; /* null = follow the CV language */
  function kitLangOf(cv) {
    return kitLang || (cv.dir === "rtl" ? "ar" : "en");
  }
  function counterText(key, val) {
    var max = CVKIT.LIMITS[key],
      n = CVKIT.count(val);
    return n + " / " + max + (n > max ? " | " + t("kitOver") : "");
  }
  function counterHtml(key, val) {
    var over = CVKIT.count(val) > CVKIT.LIMITS[key];
    return (
      '<div class="cnt' +
      (over ? " over" : "") +
      '" id="cnt-' +
      key +
      '" dir="auto" aria-live="polite">' +
      esc(counterText(key, val)) +
      "</div>"
    );
  }
  function linkedinTab(cv) {
    var kit = cv.kit || { headline: "", about: "" },
      kl = kitLangOf(cv);
    var h =
      "<fieldset><legend>" +
      t("liTitle") +
      '</legend><div class="note">' +
      t("liHelp") +
      "</div>" +
      '<div class="btnrow"><button type="button" class="btn primary" data-act="liimport">' +
      t("liPick") +
      "</button></div></fieldset>";
    h +=
      "<fieldset><legend>" +
      t("kitTitle") +
      '</legend><div class="note">' +
      t("kitHelp") +
      "</div>" +
      '<label class="f">' +
      t("kitLang") +
      '<select data-kl="1"><option value="ar"' +
      (kl === "ar" ? " selected" : "") +
      '>العربية</option><option value="en"' +
      (kl === "en" ? " selected" : "") +
      ">English</option></select></label>" +
      '<div class="btnrow"><button type="button" class="btn primary" data-act="kitgen">' +
      t("kitGen") +
      "</button></div>" +
      '<label class="f">' +
      t("kitHead") +
      '<textarea data-kit="headline" rows="3" dir="auto">' +
      esc(kit.headline) +
      "</textarea></label>" +
      counterHtml("headline", kit.headline) +
      '<div class="btnrow"><button type="button" class="btn sm" data-act="kitcopy" data-k="headline">' +
      t("kitCopy") +
      "</button></div>" +
      '<label class="f">' +
      t("kitAbout") +
      '<textarea data-kit="about" rows="12" dir="auto">' +
      esc(kit.about) +
      "</textarea></label>" +
      counterHtml("about", kit.about) +
      '<div class="btnrow"><button type="button" class="btn sm" data-act="kitcopy" data-k="about">' +
      t("kitCopy") +
      "</button></div></fieldset>";
    return h;
  }
  function copyText(tx, srcEl) {
    var done = function () {
      toast(t("copied"));
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(tx).then(done, function () {});
      return;
    }
    var ta = document.createElement("textarea");
    ta.value = tx;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      done();
    } catch (e) {}
    ta.remove();
  }
  function setCounter(key, val) {
    var holder = document.getElementById("cnt-" + key);
    if (!holder) return;
    holder.className = "cnt" + (CVKIT.count(val) > CVKIT.LIMITS[key] ? " over" : "");
    holder.textContent = counterText(key, val);
  }

  /* ---------- LinkedIn import (offline; ZIP or CSV) ---------- */
  function readAsBuffer(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () {
        res(r.result);
      };
      r.onerror = function () {
        rej(new Error("read"));
      };
      r.readAsArrayBuffer(file);
    });
  }
  async function importLinkedIn(fileList) {
    var files = Array.prototype.slice.call(fileList || [], 0, 30),
      texts = {},
      dec = new TextDecoder("utf-8", { fatal: false });
    if (!files.length) return;
    var total = 0;
    try {
      for (var i = 0; i < files.length; i++) {
        var f = files[i],
          nm = String(f.name || "");
        total += f.size;
        if (f.size > CVZIP.LIMITS.zipBytes || total > CVZIP.LIMITS.zipBytes) throw new Error("too-big");
        if (/\.zip$/i.test(nm)) {
          var inner = await CVZIP.readZip(await readAsBuffer(f), function (n) {
            return /\.csv$/i.test(n) && !!CVLI.kindOf(n);
          });
          Object.keys(inner).forEach(function (n) {
            texts[n] = dec.decode(inner[n]);
          });
        } else if (/\.csv$/i.test(nm)) {
          if (f.size > CVZIP.LIMITS.entryBytes) throw new Error("too-big");
          if (CVLI.kindOf(nm)) texts[nm] = dec.decode(await readAsBuffer(f));
        } else throw new Error("bad");
      }
    } catch (e) {
      var m = String((e && e.message) || e);
      toast(t(m === "encrypted" ? "liEnc" : /too-big|too-many/.test(m) ? "liBig" : "liBad"));
      return;
    }
    var res = CVLI.build(texts);
    if (!res.any) {
      toast(t("liNone"));
      return;
    }
    var d = res.data,
      sample = d.fullName + " " + d.jobTitle + " " + d.summary,
      nAr = (sample.match(/[\u0600-\u06FF]/g) || []).length,
      nLat = (sample.match(/[A-Za-z]/g) || []).length;
    var c = newCv(nAr > nLat ? "ar" : "en", false, t("liName"));
    c.data = d;
    var used = {};
    state.cvs.forEach(function (x) {
      used[x.id] = 1;
    });
    c = sanitizeCv(c, used); /* the same strict sanitizer used for every JSON import */
    var prevCvs = state.cvs.slice(),
      prevCur = state.cur;
    state.cvs = state.cvs.concat([c]);
    state.cur = c.id;
    if (!save(true)) {
      state.cvs = prevCvs;
      state.cur = prevCur;
      toast(t("impSaveFail"));
      return;
    }
    tab = "content";
    renderAll();
    var n = Object.keys(res.found).reduce(function (a, k) {
      return a + res.found[k];
    }, 0);
    toast(t("liOk").replace("{n}", n));
  }

  /* ---------- CV file import (PDF / Word / TXT / ZIP) with preview ---------- */
  Object.assign(T.ar, {
    ciTitle: "استيراد سيرة من ملف",
    ciHelp:
      "ارفع سيرتك كـ PDF أو Word (DOCX) أو TXT أو ZIP، أو الصق النص. بنقرا الملف على جهازك بس، بدون إنترنت ومفيش أي حاجة بتترفع. هتشوف معاينة بكل اللي اتقرا وتعدّله قبل ما يتطبق.",
    ciPick: "اختار ملف السيرة",
    ciPaste: "ألصق النص",
    ciPreviewTitle: "معاينة الاستيراد",
    ciReading: "بقرأ الملف...",
    ciFile: "الملف",
    ciPickFile: "ملف داخل الـ ZIP",
    ciFound: "اللي اتقرا",
    ciWarnTitle: "راجع قبل التطبيق",
    ciW_noName: "ما لقيتش الاسم بوضوح، اكتبه بنفسك.",
    ciW_noHeadings: "ما لقيتش عناوين أقسام واضحة (خبرات، تعليم، مهارات...). حطيت النص في الملخص، وزعه بنفسك لو حبيت.",
    ciW_fewFields: "اتقرا قليل من البيانات. لو الملف صورة أو تنسيقه غريب جرب ملف تاني أو الصق النص.",
    ciW_pdf_fonts: "جزء من حروف الـ PDF مش قابل للقراءة (خط من غير جدول حروف). ممكن تلاقي نص ناقص، راجع كويس.",
    ciPersonal: "البيانات الشخصية",
    ciSummary: "الملخص",
    ciExp: "الخبرات",
    ciEdu: "التعليم",
    ciSkills: "المهارات (واحدة في كل سطر)",
    ciLangs: "اللغات",
    ciCerts: "الشهادات والدورات",
    ciProjs: "المشاريع",
    ciRemove: "حذف",
    ciUnplaced: "نص ما اتحطش في خانة",
    ciUnplacedHelp: "ده نص اتقرا من الملف لكن مالوش خانة في السيرة (زي الهوايات أو المراجع). لو عاوز حاجة منه حطها في الملخص.",
    ciToSummary: "أضفه للملخص",
    ciRaw: "النص الخام اللي اتقرا من الملف",
    ciNone: "مفيش حاجة",
    ciNew: "سيرة جديدة (سيرتي الحالية متتغيرش)",
    ciReplace: "استبدال محتوى سيرتي الحالية (التصميم بيفضل)",
    ciConfirmReplace: "هيتم استبدال بيانات السيرة الحالية بالبيانات دي. متأكد؟",
    ciLangSel: "لغة السيرة",
    ciApply: "طبّق في السيرة",
    ciCancel: "إلغاء",
    ciApplied: "تم تطبيق السيرة المستوردة ✓",
    ciName: "سيرة مستوردة",
    ciPasteTitle: "الصق نص السيرة",
    ciPasteHelp: "الصق هنا نص السيرة كاملة (مثلا اللي كتبه لك الذكاء الاصطناعي) وهنفصله على الخانات.",
    ciExtract: "استخراج",
    ciTabForm: "المقروء",
    ciTabView: "المعاينة",
    ciErr_too_big: "الملف كبير أو شكله غريب ومش هنفتحه (الحد 25MB).",
    ciErr_encrypted: "الملف محمي بباسورد ومش هنقدر نقراه. شيل الحماية وجرب تاني.",
    ciErr_no_text: "الملف مالوش نص قابل للقراءة، غالبا صورة أو ممسوح ضوئيا. قراءة الصور (OCR) مش مدعومة دلوقتي، انسخ النص والصقه عن طريق زر (ألصق النص).",
    ciErr_pdf_fonts: "الـ PDF ده نصه متشفر بخطوط مخصوصة ومقدرناش نقراه. صدّره من Word كـ PDF تاني أو الصق النص.",
    ciErr_bad_pdf: "الملف ده مش PDF سليم.",
    ciErr_old_doc: "ده ملف Word قديم (.doc). افتحه واحفظه كـ DOCX أو PDF وارفعه تاني.",
    ciErr_image: "ده ملف صورة. قراءة الصور (OCR) مش مدعومة دلوقتي، ارفع PDF أو Word أو الصق النص.",
    ciErr_unsupported: "نوع الملف ده مش مدعوم. المدعوم: PDF وDOCX وODT وRTF وTXT وMD وHTML وZIP.",
    ciErr_zip_empty: "ما لقيتش ملف سيرة جوه الـ ZIP (PDF أو DOCX أو TXT).",
    ciErr_bad_zip: "الـ ZIP ده تالف أو مش سليم.",
    ciErr_nested: "الـ ZIP جواه ZIP كتير. فكه بنفسك وارفع ملف السيرة.",
    ciErr_empty: "الملف فاضي.",
    ciErr_other: "تعذّرت قراءة الملف.",
    ciSkipped: "ملفات اتخطت: {n}",
    ciKind_pdf: "PDF",
    ciKind_docx: "Word",
    ciKind_odt: "ODT",
    ciKind_rtf: "RTF",
    ciKind_html: "HTML",
    ciKind_md: "Markdown",
    ciKind_txt: "نص",
    ciKind_zip: "ZIP",
    f_fullName: "الاسم",
    f_jobTitle: "المسمى الوظيفي",
    f_email: "البريد",
    f_phone: "الهاتف",
    f_location: "الموقع",
    f_website: "الموقع الإلكتروني",
    f_linkedin: "LinkedIn",
    f_title: "المسمى",
    f_company: "الشركة",
    f_place: "المكان",
    f_start: "من",
    f_end: "إلى",
    f_current: "لسه شغال / حتى الآن",
    f_degree: "المؤهل",
    f_school: "الجهة",
    f_desc: "الوصف",
    f_name: "الاسم",
    f_level: "المستوى",
    f_issuer: "الجهة المانحة",
    f_year: "السنة",
    f_link: "الرابط",
  });
  Object.assign(T.en, {
    ciTitle: "Import a CV from a file",
    ciHelp:
      "Upload your CV as PDF, Word (DOCX), TXT or ZIP, or paste the text. The file is read on your device only, with no internet and no upload. You get a preview of everything that was read and can edit it before it is applied.",
    ciPick: "Choose a CV file",
    ciPaste: "Paste text",
    ciPreviewTitle: "Import preview",
    ciReading: "Reading the file...",
    ciFile: "File",
    ciPickFile: "File inside the ZIP",
    ciFound: "What was read",
    ciWarnTitle: "Check before applying",
    ciW_noName: "The name was not found clearly. Type it yourself.",
    ciW_noHeadings: "No clear section headings (experience, education, skills...). The text was put in the summary, split it yourself if you like.",
    ciW_fewFields: "Very little data was read. If the file is an image or has an unusual layout, try another file or paste the text.",
    ciW_pdf_fonts: "Some PDF characters cannot be read (a font without a character table). Text may be missing, check carefully.",
    ciPersonal: "Personal details",
    ciSummary: "Summary",
    ciExp: "Experience",
    ciEdu: "Education",
    ciSkills: "Skills (one per line)",
    ciLangs: "Languages",
    ciCerts: "Certificates and courses",
    ciProjs: "Projects",
    ciRemove: "Remove",
    ciUnplaced: "Text that did not fit a field",
    ciUnplacedHelp: "This text was read from the file but has no place in the CV (hobbies, references...). Add anything you want to the summary.",
    ciToSummary: "Add to summary",
    ciRaw: "Raw text read from the file",
    ciNone: "Nothing",
    ciNew: "New CV (your current CV is not changed)",
    ciReplace: "Replace the content of my current CV (design is kept)",
    ciConfirmReplace: "This replaces the data of the current CV with this data. Continue?",
    ciLangSel: "CV language",
    ciApply: "Apply to CV",
    ciCancel: "Cancel",
    ciApplied: "Imported CV applied ✓",
    ciName: "Imported CV",
    ciPasteTitle: "Paste your CV text",
    ciPasteHelp: "Paste the whole CV text here (for example what an AI wrote for you) and it is split into fields.",
    ciExtract: "Extract",
    ciTabForm: "Extracted",
    ciTabView: "Preview",
    ciErr_too_big: "The file is too big or looks odd, so it was not opened (limit 25MB).",
    ciErr_encrypted: "The file is password protected and cannot be read. Remove the protection and try again.",
    ciErr_no_text: "The file has no readable text, probably an image or a scan. Reading images (OCR) is not supported yet: copy the text and use the Paste text button.",
    ciErr_pdf_fonts: "This PDF stores its text with special fonts and could not be read. Export it again from Word as PDF, or paste the text.",
    ciErr_bad_pdf: "This is not a valid PDF.",
    ciErr_old_doc: "This is an old Word file (.doc). Open it and save it as DOCX or PDF, then upload again.",
    ciErr_image: "This is an image. Reading images (OCR) is not supported yet. Upload a PDF or Word file, or paste the text.",
    ciErr_unsupported: "This file type is not supported. Supported: PDF, DOCX, ODT, RTF, TXT, MD, HTML and ZIP.",
    ciErr_zip_empty: "No CV file (PDF, DOCX or TXT) was found inside the ZIP.",
    ciErr_bad_zip: "This ZIP is damaged or invalid.",
    ciErr_nested: "The ZIP contains too many nested ZIPs. Unpack it yourself and upload the CV file.",
    ciErr_empty: "The file is empty.",
    ciErr_other: "The file could not be read.",
    ciSkipped: "Skipped files: {n}",
    ciKind_pdf: "PDF",
    ciKind_docx: "Word",
    ciKind_odt: "ODT",
    ciKind_rtf: "RTF",
    ciKind_html: "HTML",
    ciKind_md: "Markdown",
    ciKind_txt: "Text",
    ciKind_zip: "ZIP",
    f_fullName: "Full name",
    f_jobTitle: "Job title",
    f_email: "Email",
    f_phone: "Phone",
    f_location: "Location",
    f_website: "Website",
    f_linkedin: "LinkedIn",
    f_title: "Title",
    f_company: "Company",
    f_place: "Place",
    f_start: "From",
    f_end: "To",
    f_current: "Current / Present",
    f_degree: "Degree",
    f_school: "School",
    f_desc: "Description",
    f_name: "Name",
    f_level: "Level",
    f_issuer: "Issuer",
    f_year: "Year",
    f_link: "Link",
  });

  var imp = null; /* import preview state; null when closed */
  var impTimer = null;
  function impRoot() {
    return document.getElementById("impRoot");
  }
  function cvImportButtons() {
    return (
      "<fieldset><legend>" +
      t("ciTitle") +
      '</legend><div class="note">' +
      t("ciHelp") +
      '</div><div class="btnrow"><button type="button" class="btn primary" data-act="cvimport">' +
      t("ciPick") +
      '</button><button type="button" class="btn" data-act="cvpaste">' +
      t("ciPaste") +
      "</button></div></fieldset>"
    );
  }
  function impErrText(code) {
    var k = "ciErr_" + String(code || "other").replace(/-/g, "_");
    return T[state.ui][k] || t("ciErr_other");
  }
  function impOpen() {
    var r = impRoot();
    r.hidden = false;
    document.body.classList.add("modal-open");
  }
  function impClose() {
    imp = null;
    var r = impRoot();
    r.hidden = true;
    r.innerHTML = "";
    document.body.classList.remove("modal-open");
    clearTimeout(impTimer);
  }
  function impShell(inner) {
    return (
      '<div class="mback" data-ci="close"></div><div class="mbox" role="dialog" aria-modal="true" aria-labelledby="ciH">' +
      '<div class="mhead"><b id="ciH">' +
      esc(imp.step === "paste" ? t("ciPasteTitle") : imp.step === "busy" ? t("ciTitle") : t("ciPreviewTitle")) +
      '</b><button type="button" class="btn ghost" data-ci="close" aria-label="' +
      esc(t("ciCancel")) +
      '">✕</button></div>' +
      inner +
      "</div>"
    );
  }
  async function importCvFile(file) {
    if (!file) return;
    imp = { step: "busy" };
    impOpen();
    impRoot().innerHTML = impShell('<div class="mbody1"><div class="note">' + esc(t("ciReading")) + "</div></div>");
    var res;
    try {
      if (file.size > CVTEXT.LIM.file) throw { code: "too-big" };
      var buf = await readAsBuffer(file);
      res = await CVTEXT.extract(String(file.name || "cv"), buf);
    } catch (e) {
      impClose();
      toastLong(impErrText(e && e.code));
      return;
    }
    impStart(res, String(file.name || ""));
  }
  function impStart(res, fname) {
    var fileIdx = 0;
    imp = { step: "preview", res: res, fname: fname, fileIdx: fileIdx, mode: "new", pane: "form" };
    impParse(0);
    impRender();
  }
  function impParse(i) {
    var f = imp.res.files[i] || imp.res.files[0],
      p = CVPARSE.parse(f.text);
    imp.fileIdx = i;
    imp.text = f.text;
    imp.parsed = p;
    imp.data = JSON.parse(JSON.stringify(p.data));
    imp.lang = p.lang;
    imp.warnings = (p.warnings || []).concat((imp.res.warnings || []).map(function (w) {
      return w;
    }));
    imp.unplaced = p.unplaced.slice();
  }
  function toastLong(m) {
    var b = document.getElementById("banner");
    if (b && typeof showBanner === "function") {
      showBanner("importerr", m, []);
    } else toast(m);
  }
  function impCounts() {
    var d = imp.data,
      parts = [],
      lab = state.ui === "ar" ? { experience: "خبرة", education: "تعليم", languages: "لغة", certs: "شهادة", projects: "مشروع", skills: "مهارة" } : { experience: "experience", education: "education", languages: "languages", certs: "certificates", projects: "projects", skills: "skills" };
    ["experience", "education", "languages", "certs", "projects"].forEach(function (k) {
      if (d[k].length) parts.push(d[k].length + " " + lab[k]);
    });
    var sk = d.skills ? d.skills.split("\n").filter(Boolean).length : 0;
    if (sk) parts.push(sk + " " + lab.skills);
    return parts.join(" · ") || t("ciNone");
  }
  function cf(path, label, val, opt) {
    opt = opt || {};
    var inner = opt.area
      ? '<textarea data-cp="' + esc(path) + '" rows="' + (opt.rows || 3) + '" dir="auto">' + esc(val) + "</textarea>"
      : '<input type="text" data-cp="' + esc(path) + '" value="' + esc(val) + '" dir="auto"' + (opt.dis ? " disabled" : "") + ">";
    return '<label class="f">' + esc(label) + inner + "</label>";
  }
  function ciCard(kind, i, fields, title) {
    return (
      '<div class="card"><div class="cardhead"><b>' +
      esc(title || "#" + (i + 1)) +
      '</b><button type="button" class="btn sm danger" data-ci="del" data-l="' +
      kind +
      '" data-i="' +
      i +
      '">' +
      esc(t("ciRemove")) +
      "</button></div>" +
      fields +
      "</div>"
    );
  }
  function impFormHtml() {
    var d = imp.data,
      h = "";
    var f = imp.res.files;
    h += '<div class="ciinfo"><b>' + esc(t("ciFile")) + ":</b> <bdi>" + esc(imp.res.file || imp.fname) + "</bdi> (" + esc(t("ciKind_" + imp.res.files[imp.fileIdx].kind) === "ciKind_" + imp.res.files[imp.fileIdx].kind ? imp.res.files[imp.fileIdx].kind : t("ciKind_" + imp.res.files[imp.fileIdx].kind)) + ")<br><b>" + esc(t("ciFound")) + ":</b> <span id=\"ciCounts\">" + esc(impCounts()) + "</span></div>";
    if (f.length > 1) {
      h += '<label class="f">' + esc(t("ciPickFile")) + '<select data-cifile="1">';
      f.forEach(function (x, i) {
        h += '<option value="' + i + '"' + (i === imp.fileIdx ? " selected" : "") + ">" + esc(x.name) + "</option>";
      });
      h += "</select></label>";
    }
    if ((imp.res.skipped || []).length) h += '<div class="note">' + esc(t("ciSkipped").replace("{n}", imp.res.skipped.length)) + "</div>";
    var wn = [];
    imp.warnings.forEach(function (w) {
      var k = "ciW_" + String(w).replace(/-/g, "_");
      if (T[state.ui][k]) wn.push(T[state.ui][k]);
    });
    if (wn.length) h += '<div class="ciwarn"><b>' + esc(t("ciWarnTitle")) + "</b><ul>" + wn.map(function (x) {
      return "<li>" + esc(x) + "</li>";
    }).join("") + "</ul></div>";
    h += '<fieldset><legend>' + esc(t("ciPersonal")) + '</legend><div class="grid2">';
    ["fullName", "jobTitle", "email", "phone", "location", "website", "linkedin"].forEach(function (k) {
      h += cf(k, t("f_" + k), d[k]);
    });
    h += "</div></fieldset>";
    h += "<fieldset><legend>" + esc(t("ciSummary")) + "</legend>" + cf("summary", t("ciSummary"), d.summary, { area: 1, rows: 4 }) + "</fieldset>";
    h += "<fieldset><legend>" + esc(t("ciExp")) + " (" + d.experience.length + ")</legend>";
    d.experience.forEach(function (x, i) {
      var b = "experience." + i + ".";
      h += ciCard("experience", i, '<div class="grid2">' + cf(b + "title", t("f_title"), x.title) + cf(b + "company", t("f_company"), x.company) + cf(b + "place", t("f_place"), x.place) + "<div></div>" + cf(b + "start", t("f_start"), x.start) + cf(b + "end", t("f_end"), x.end, { dis: x.current }) + '</div><label class="f chk"><input type="checkbox" data-cp="' + b + 'current"' + (x.current ? " checked" : "") + "> " + esc(t("f_current")) + "</label>" + cf(b + "desc", t("f_desc"), x.desc, { area: 1, rows: 4 }), x.title || x.company);
    });
    h += "</fieldset>";
    h += "<fieldset><legend>" + esc(t("ciEdu")) + " (" + d.education.length + ")</legend>";
    d.education.forEach(function (x, i) {
      var b = "education." + i + ".";
      h += ciCard("education", i, '<div class="grid2">' + cf(b + "degree", t("f_degree"), x.degree) + cf(b + "school", t("f_school"), x.school) + cf(b + "place", t("f_place"), x.place) + "<div></div>" + cf(b + "start", t("f_start"), x.start) + cf(b + "end", t("f_end"), x.end, { dis: x.current }) + '</div><label class="f chk"><input type="checkbox" data-cp="' + b + 'current"' + (x.current ? " checked" : "") + "> " + esc(t("f_current")) + "</label>" + cf(b + "desc", t("f_desc"), x.desc, { area: 1, rows: 2 }), x.degree || x.school);
    });
    h += "</fieldset>";
    h += "<fieldset><legend>" + esc(t("ciSkills")) + "</legend>" + cf("skills", t("ciSkills"), d.skills, { area: 1, rows: 5 }) + "</fieldset>";
    h += "<fieldset><legend>" + esc(t("ciLangs")) + " (" + d.languages.length + ")</legend>";
    d.languages.forEach(function (x, i) {
      var b = "languages." + i + ".";
      h += ciCard("languages", i, '<div class="grid2">' + cf(b + "name", t("f_name"), x.name) + cf(b + "level", t("f_level"), x.level) + "</div>", x.name);
    });
    h += "</fieldset>";
    h += "<fieldset><legend>" + esc(t("ciCerts")) + " (" + d.certs.length + ")</legend>";
    d.certs.forEach(function (x, i) {
      var b = "certs." + i + ".";
      h += ciCard("certs", i, '<div class="grid2">' + cf(b + "name", t("f_name"), x.name) + cf(b + "issuer", t("f_issuer"), x.issuer) + cf(b + "year", t("f_year"), x.year) + "</div>", x.name);
    });
    h += "</fieldset>";
    h += "<fieldset><legend>" + esc(t("ciProjs")) + " (" + d.projects.length + ")</legend>";
    d.projects.forEach(function (x, i) {
      var b = "projects." + i + ".";
      h += ciCard("projects", i, '<div class="grid2">' + cf(b + "name", t("f_name"), x.name) + cf(b + "link", t("f_link"), x.link) + "</div>" + cf(b + "desc", t("f_desc"), x.desc, { area: 1, rows: 3 }), x.name);
    });
    h += "</fieldset>";
    if (imp.unplaced.length) {
      h += "<fieldset><legend>" + esc(t("ciUnplaced")) + "</legend><div class=\"note\">" + esc(t("ciUnplacedHelp")) + "</div>";
      imp.unplaced.forEach(function (u, i) {
        h += '<div class="card"><div class="cardhead"><b>' + esc(u.heading || "") + '</b><button type="button" class="btn sm" data-ci="tosum" data-i="' + i + '">' + esc(t("ciToSummary")) + "</button></div><div class=\"unp\" dir=\"auto\">" + esc(u.text) + "</div></div>";
      });
      h += "</fieldset>";
    }
    h += "<details><summary>" + esc(t("ciRaw")) + '</summary><textarea readonly rows="10" dir="auto" class="rawtxt">' + esc(imp.text) + "</textarea></details>";
    return h;
  }
  function impRender() {
    var r = impRoot();
    var focusPath = null,
      scroll = 0;
    var oldForm = document.getElementById("ciForm");
    if (oldForm) {
      scroll = oldForm.scrollTop;
      var ae = document.activeElement;
      if (ae && oldForm.contains(ae) && ae.getAttribute) focusPath = ae.getAttribute("data-cp");
    }
    var foot =
      '<div class="mfoot"><div class="mopts"><label class="chk"><input type="radio" name="cimode" value="new" data-ci="mode"' +
      (imp.mode === "new" ? " checked" : "") +
      "> " +
      esc(t("ciNew")) +
      '</label><label class="chk"><input type="radio" name="cimode" value="replace" data-ci="mode"' +
      (imp.mode === "replace" ? " checked" : "") +
      "> " +
      esc(t("ciReplace")) +
      '</label><label class="chk">' +
      esc(t("ciLangSel")) +
      ' <select data-ci="lang"><option value="ar"' +
      (imp.lang === "ar" ? " selected" : "") +
      '>العربية</option><option value="en"' +
      (imp.lang === "en" ? " selected" : "") +
      '>English</option></select></label></div><div class="btnrow"><button type="button" class="btn primary" data-ci="apply">' +
      esc(t("ciApply")) +
      '</button><button type="button" class="btn" data-ci="close">' +
      esc(t("ciCancel")) +
      "</button></div></div>";
    r.innerHTML = impShell(
      '<div class="mtabs"><button type="button" data-ci="pane" data-v="form" class="' + (imp.pane === "form" ? "on" : "") + '">' + esc(t("ciTabForm")) + '</button><button type="button" data-ci="pane" data-v="view" class="' + (imp.pane === "view" ? "on" : "") + '">' + esc(t("ciTabView")) + "</button></div>" +
        '<div class="mbody" data-pane="' + imp.pane + '"><div class="mleft" id="ciForm">' + impFormHtml() + '</div><div class="mright" id="ciView"><div id="ciScaler"><div id="ciPaper"></div></div></div></div>' +
        foot
    );
    var nf = document.getElementById("ciForm");
    if (nf) nf.scrollTop = scroll;
    if (focusPath && nf) {
      var el = nf.querySelector('[data-cp="' + focusPath + '"]');
      if (el) el.focus({ preventScroll: true });
    }
    impPreview();
  }
  function impCv() {
    var c = newCv(imp.lang, false, t("ciName"));
    c.data = JSON.parse(JSON.stringify(imp.data));
    var used = {};
    state.cvs.forEach(function (x) {
      used[x.id] = 1;
    });
    c = sanitizeCv(c, used);
    return c;
  }
  function impPreview() {
    var wrap = document.getElementById("ciView"),
      sc = document.getElementById("ciScaler"),
      paper = document.getElementById("ciPaper");
    if (!wrap || !paper) return;
    var cv = impCv();
    if (imp.mode === "replace") {
      var base = cur();
      cv.tpl = base.tpl;
      cv.color = base.color;
      cv.font = imp.lang === (base.dir === "rtl" ? "ar" : "en") ? base.font : cv.font;
      cv.fs = base.fs;
      cv.lh = base.lh;
      cv.margin = base.margin;
      cv.paper = base.paper;
      cv.sections = base.sections;
      cv.photo = base.photo;
    }
    var p = PAPER[cv.paper] || PAPER.A4;
    paper.style.width = p[0] + "mm";
    paper.style.minHeight = p[1] + "mm";
    paper.style.setProperty("--pm", cv.margin + "mm");
    paper.innerHTML = '<table class="pw"><thead><tr><td class="sp"></td></tr></thead><tbody><tr><td>' + renderCV(cv) + '</td></tr></tbody><tfoot><tr><td class="sp"></td></tr></tfoot></table>';
    var w = mmToPx(p[0]),
      avail = wrap.clientWidth - 24;
    if (avail > 0) {
      var s = Math.min(1, avail / w);
      sc.style.width = w + "px";
      sc.style.transform = "scale(" + s + ")";
      sc.style.height = paper.offsetHeight * s + "px";
    }
    var cnt = document.getElementById("ciCounts");
    if (cnt) cnt.textContent = impCounts();
  }
  function impApply() {
    if (!imp || imp.step !== "preview") return;
    var c = impCv(),
      prevCvs = state.cvs.slice(),
      prevCur = state.cur,
      prevData = null;
    if (imp.mode === "replace") {
      if (!confirm(t("ciConfirmReplace"))) return;
      var base = cur();
      prevData = { data: base.data, dir: base.dir, font: base.font };
      base.data = c.data;
      if (base.dir !== c.dir) {
        base.dir = c.dir;
        base.font = c.font;
      }
      if (!base.name || base.name === t("ciName")) base.name = c.data.fullName || base.name;
      if (!save(true)) {
        base.data = prevData.data;
        base.dir = prevData.dir;
        base.font = prevData.font;
        toast(t("impSaveFail"));
        return;
      }
    } else {
      c.name = c.data.fullName ? c.data.fullName : t("ciName");
      state.cvs = state.cvs.concat([c]);
      state.cur = c.id;
      if (!save(true)) {
        state.cvs = prevCvs;
        state.cur = prevCur;
        toast(t("impSaveFail"));
        return;
      }
    }
    impClose();
    tab = "content";
    renderAll();
    toast(t("ciApplied"));
  }
  function openPaste() {
    imp = { step: "paste" };
    impOpen();
    impRoot().innerHTML = impShell(
      '<div class="mbody1"><div class="note">' + esc(t("ciPasteHelp")) + '</div><textarea id="ciPasteBox" rows="16" dir="auto" maxlength="60000"></textarea><div class="btnrow"><button type="button" class="btn primary" data-ci="extract">' + esc(t("ciExtract")) + '</button><button type="button" class="btn" data-ci="close">' + esc(t("ciCancel")) + "</button></div></div>"
    );
    var b = document.getElementById("ciPasteBox");
    if (b) b.focus();
  }
  function impPasteGo() {
    var b = document.getElementById("ciPasteBox"),
      txt = CVTEXT.clip(b ? b.value : "");
    if (txt.replace(/\s/g, "").length < 15) {
      toast(impErrText("no-text"));
      return;
    }
    impStart({ text: txt, kind: "txt", file: "", files: [{ name: "", kind: "txt", chars: txt.length, text: txt }], warnings: [], skipped: [] }, "");
  }
  document.getElementById("impRoot").addEventListener("click", function (e) {
    var el = e.target.closest("[data-ci]");
    if (!el || !imp) return;
    var a = el.getAttribute("data-ci");
    if (a === "close") impClose();
    else if (a === "apply") impApply();
    else if (a === "extract") impPasteGo();
    else if (a === "pane") {
      imp.pane = el.getAttribute("data-v") === "view" ? "view" : "form";
      var mb = document.querySelector("#impRoot .mbody");
      if (mb) mb.setAttribute("data-pane", imp.pane);
      document.querySelectorAll("#impRoot .mtabs button").forEach(function (x) {
        x.classList.toggle("on", x.getAttribute("data-v") === imp.pane);
      });
      impPreview();
    } else if (a === "del" && imp.step === "preview") {
      var l = el.getAttribute("data-l"),
        i = +el.getAttribute("data-i");
      if (/^(experience|education|languages|certs|projects)$/.test(l) && imp.data[l][i]) {
        imp.data[l].splice(i, 1);
        impRender();
      }
    } else if (a === "tosum" && imp.step === "preview") {
      var u = imp.unplaced[+el.getAttribute("data-i")];
      if (u) {
        imp.data.summary = (imp.data.summary ? imp.data.summary + "\n" : "") + (u.heading ? u.heading + ": " : "") + u.text.replace(/\n/g, " ");
        imp.unplaced.splice(+el.getAttribute("data-i"), 1);
        impRender();
      }
    }
  });
  document.getElementById("impRoot").addEventListener("input", function (e) {
    var el = e.target;
    if (!imp || imp.step !== "preview") return;
    if (el.hasAttribute("data-cp")) {
      var path = el.getAttribute("data-cp"),
        p = path.split("."),
        o = imp.data;
      if (!/^(fullName|jobTitle|email|phone|location|website|linkedin|summary|skills|(experience|education|languages|certs|projects)\.\d+\.[a-z]+)$/.test(path)) return;
      for (var i = 0; i < p.length - 1; i++) {
        o = o[p[i]];
        if (!o) return;
      }
      if (el.type === "checkbox") {
        o[p[p.length - 1]] = !!el.checked;
        impRender();
        return;
      }
      o[p[p.length - 1]] = el.value;
      clearTimeout(impTimer);
      impTimer = setTimeout(impPreview, 120);
    } else if (el.getAttribute("data-ci") === "mode") {
      imp.mode = el.value === "replace" ? "replace" : "new";
      impPreview();
    } else if (el.getAttribute("data-ci") === "lang") {
      imp.lang = el.value === "en" ? "en" : "ar";
      impPreview();
    } else if (el.hasAttribute("data-cifile")) {
      impParse(+el.value || 0);
      impRender();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && imp) impClose();
  });
  document.getElementById("cvInput").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    e.target.value = "";
    importCvFile(f);
  });
  /* drag a CV file onto the page */
  document.addEventListener("dragover", function (e) {
    if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], "Files") > -1) e.preventDefault();
  });
  document.addEventListener("drop", function (e) {
    if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
    e.preventDefault();
    if (!imp) importCvFile(e.dataTransfer.files[0]);
  });

  /* ---------- score card PNG ---------- */
  var cardShowName = false;
  async function makeScoreCard() {
    var cv = cur(),
      tp = tplById(cv.tpl),
      txt = cvPlainText(cv),
      r = CVA.analyze(cv, { pages: lastPages, tpl: tp, extracted: txt }, state.ui);
    if (document.fonts && document.fonts.load) {
      try {
        await Promise.all([
          document.fonts.load('800 40px "Cairo"', "سيرتي CVMe 0123"),
          document.fonts.load('700 28px "Cairo"', "سيرتي CVMe 0123"),
          document.fonts.load('600 24px "Cairo"', "سيرتي CVMe 0123"),
        ]);
      } catch (e) {}
    }
    var canvas = document.createElement("canvas");
    CVCARD.draw(canvas, {
      lang: state.ui,
      score: r.score,
      band: r.band,
      bandText: t(r.band === "good" ? "atsGood" : r.band === "mid" ? "atsMid" : "atsLow"),
      rules: r.rules,
      name: cardShowName ? cv.data.fullName : "",
      brand: brandName(),
      labels: {
        title: t("cardHead"),
        counts: t("cardCounts"),
        none: t("cardNone"),
        more: t("cardMore"),
        disclaimer: t("cardDisc"),
      },
    });
    return new Promise(function (res) {
      canvas.toBlob(function (b) {
        res(b);
      }, "image/png");
    });
  }
  var cardUrl = null;
  async function downloadScoreCard() {
    var blob = await makeScoreCard();
    if (!blob) return;
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    cardUrl = URL.createObjectURL(blob);
    var holder = document.getElementById("cardPrev");
    if (holder) {
      holder.innerHTML = "";
      var im = document.createElement("img");
      im.src = cardUrl;
      im.alt = t("cardTitle");
      im.className = "cardimg";
      holder.appendChild(im);
    }
    var a = document.createElement("a");
    a.href = cardUrl;
    a.download = "ats-score-card.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  /* ---------- PDF file name ---------- */
  function pdfFileName(cv) {
    var base = String(cv.data.fullName || cv.name || "CV")
      .replace(/[\u0000-\u001f\\\/:*?"<>|\u202a-\u202e\u2066-\u2069]/g, " ")
      .replace(/\s+/g, " ")
      .replace(/^[\s.]+/, "")
      .trim()
      .slice(0, 80);
    if (!base) base = "CV";
    return base + " - CV.pdf";
  }
  function filesTab(cv) {
    var h = "<fieldset><legend>" + t("myCvs") + "</legend>";
    state.cvs.forEach(function (c) {
      h +=
        '<div class="mycv' +
        (c.id === state.cur ? " on" : "") +
        '" data-open="' +
        c.id +
        '"><span class="n">' +
        esc(c.name || c.data.fullName || t("untitled")) +
        "</span></div>";
    });
    h +=
      '<div class="btnrow"><button class="btn" data-act="newblank">' +
      t("newCv") +
      '</button><button class="btn" data-act="newsample">' +
      t("newSample") +
      "</button></div></fieldset>";
    h +=
      "<fieldset><legend>" +
      t("cvName") +
      '</legend><label class="f"><input type="text" data-name="1" value="' +
      esc(cv.name) +
      '"></label><div class="btnrow"><button class="btn" data-act="dup">' +
      t("dup") +
      '</button><button class="btn danger" data-act="delcv">' +
      t("delCv") +
      "</button></div></fieldset>";
    h +=
      '<fieldset><legend>JSON</legend><div class="note">' +
      t("backupNote") +
      '</div><div class="btnrow"><button class="btn" data-act="export">' +
      t("exp") +
      '</button><button class="btn" data-act="import">' +
      t("imp") +
      "</button></div></fieldset>";
    return h;
  }
  var tab = "content";
  var focusOverride = null;
  function focusSel(el) {
    if (!el || !el.getAttribute) return null;
    var a = [
      "data-jd",
      "data-p",
      "data-sec",
      "data-s",
      "data-tpl",
      "data-color",
      "data-open",
      "data-name",
      "data-kit",
      "data-kl",
    ];
    for (var i = 0; i < a.length; i++) {
      if (el.hasAttribute(a[i])) return "[" + a[i] + '="' + el.getAttribute(a[i]) + '"]';
    }
    if (el.hasAttribute("data-act"))
      return (
        '[data-act="' +
        el.getAttribute("data-act") +
        '"]' +
        (el.hasAttribute("data-l") ? '[data-l="' + el.getAttribute("data-l") + '"]' : "") +
        (el.hasAttribute("data-i") ? '[data-i="' + el.getAttribute("data-i") + '"]' : "")
      );
    if (el.id === "colorPick") return "#colorPick";
    return null;
  }
  function renderTab() {
    var cv = cur(),
      b = document.getElementById("tabbody"),
      sc = b.scrollTop;
    var ae = document.activeElement,
      fsel = focusOverride || (ae && b.contains(ae) ? focusSel(ae) : null);
    focusOverride = null;
    b.innerHTML =
      tab === "content"
        ? contentTab(cv)
        : tab === "design"
          ? designTab(cv)
          : tab === "ats"
            ? atsTab(cv)
            : tab === "match"
              ? matchTab(cv)
              : tab === "linkedin"
                ? linkedinTab(cv)
                : filesTab(cv);
    b.scrollTop = sc;
    if (fsel) {
      try {
        var fe = b.querySelector(fsel);
        if (fe && fe.disabled) {
          var alt =
            fsel.indexOf('"up"') > -1
              ? fsel.replace('"up"', '"down"')
              : fsel.indexOf('"down"') > -1
                ? fsel.replace('"down"', '"up"')
                : fsel.indexOf('"secup"') > -1
                  ? fsel.replace('"secup"', '"secdown"')
                  : fsel.replace('"secdown"', '"secup"');
          fe = b.querySelector(alt);
        }
        if (fe) fe.focus({ preventScroll: true });
      } catch (e) {}
    }
    document.querySelectorAll("#tabs button").forEach(function (x) {
      var on = x.getAttribute("data-t") === tab;
      x.classList.toggle("on", on);
      x.setAttribute("role", "tab");
      x.setAttribute("aria-selected", on);
      x.textContent = t(x.getAttribute("data-t"));
    });
    if (tab === "design") fillThumbs();
  }
  function renderStatic() {
    document.documentElement.lang = state.ui;
    document.documentElement.dir = state.ui === "ar" ? "rtl" : "ltr";
    document.getElementById("appTitle").textContent = t("app");
    setBrandTitle();
    document.getElementById("credit").innerHTML = creditHtml();
    document.getElementById("btnPdf").textContent = "⬇ " + t("pdf");
    document.getElementById("btnUiLang").textContent = state.ui === "ar" ? "English" : "عربي";
    document.getElementById("mtEdit").textContent = t("edit");
    document.getElementById("mtView").textContent = t("view");
    document.getElementById("pdfHint").textContent = t("pdfHint");
  }
  function renderAll() {
    renderStatic();
    renderTab();
    renderPreview();
  }

  /* ---------- الأحداث ---------- */
  function setPath(obj, path, val) {
    var p = path.split(".");
    for (var i = 0; i < p.length - 1; i++) obj = obj[p[i]];
    obj[p[p.length - 1]] = val;
  }
  var body = document.getElementById("tabbody");
  body.addEventListener("input", function (e) {
    var el = e.target,
      cv = cur();
    if (el.hasAttribute("data-kit")) {
      var kk = el.getAttribute("data-kit");
      if (kk !== "headline" && kk !== "about") return;
      if (!cv.kit) cv.kit = { headline: "", about: "" };
      cv.kit[kk] = el.value.slice(0, kk === "headline" ? 600 : 4000);
      setCounter(kk, cv.kit[kk]);
      save();
      return;
    }
    if (el.hasAttribute("data-kl")) {
      kitLang = el.value === "en" ? "en" : "ar";
      return;
    }
    if (el.hasAttribute("data-cardname")) {
      cardShowName = !!el.checked;
      return;
    }
    if (el.hasAttribute("data-jd")) {
      cv.jd = el.value.slice(0, 8000);
      save();
      return;
    }
    if (el.hasAttribute("data-p")) {
      if (el.type === "checkbox") {
        setPath(cv.data, el.getAttribute("data-p"), el.checked);
        renderTab();
      } else setPath(cv.data, el.getAttribute("data-p"), el.value);
      renderPreview();
      save();
    } else if (el.hasAttribute("data-name")) {
      cv.name = el.value;
      save();
      var n = document.querySelector(".mycv.on .n");
      if (n) n.textContent = cv.name || cv.data.fullName || t("untitled");
    } else if (el.hasAttribute("data-s")) {
      var k = el.getAttribute("data-s"),
        v = el.value;
      if (k === "fs" || k === "lh" || k === "margin") v = parseFloat(v);
      cv[k] = v;
      if (el.type === "range") {
        el.parentNode.querySelector("b").textContent = v + (k === "fs" ? "pt" : "");
      }
      renderPreview();
      save();
      if (k === "dir" || k === "font") {
        renderTab();
      }
    } else if (el.id === "colorPick") {
      cv.color = el.value;
      renderPreview();
      save();
      document.querySelectorAll(".sw").forEach(function (s) {
        s.classList.remove("on");
      });
      var sp = el.parentNode.querySelector("span");
      if (sp) sp.textContent = el.value;
    } else if (el.hasAttribute("data-sec")) {
      cv.sections[+el.getAttribute("data-sec")].on = el.checked;
      renderPreview();
      save();
    }
  });
  body.addEventListener("click", function (e) {
    var cv = cur(),
      el = e.target.closest("[data-act],[data-tpl],[data-color],[data-open]");
    if (!el) return;
    if (el.hasAttribute("data-tpl")) {
      var tp = tplById(el.getAttribute("data-tpl"));
      cv.tpl = tp.id;
      renderTab();
      renderPreview();
      save();
      return;
    }
    if (el.hasAttribute("data-color")) {
      cv.color = el.getAttribute("data-color");
      renderTab();
      renderPreview();
      save();
      return;
    }
    if (el.hasAttribute("data-open")) {
      state.cur = el.getAttribute("data-open");
      save(true);
      tab = "content";
      renderAll();
      return;
    }
    var a = el.getAttribute("data-act"),
      l = el.getAttribute("data-l"),
      i = +el.getAttribute("data-i");
    if (a === "liimport") {
      document.getElementById("liInput").click();
      return;
    }
    if (a === "cvimport") {
      document.getElementById("cvInput").click();
      return;
    }
    if (a === "cvpaste") {
      openPaste();
      return;
    }
    if (a === "kitgen") {
      var kt = cv.kit || { headline: "", about: "" };
      if ((kt.headline || kt.about) && !confirm(t("kitReplace"))) return;
      var kl2 = kitLangOf(cv);
      cv.kit = { headline: CVKIT.headline(cv.data, kl2), about: CVKIT.about(cv.data, kl2) };
      save();
      renderTab();
      return;
    }
    if (a === "kitcopy") {
      var kk2 = el.getAttribute("data-k");
      copyText((cv.kit && cv.kit[kk2]) || "");
      return;
    }
    if (a === "cardpng") {
      downloadScoreCard();
      return;
    }
    if (a === "jdrun") {
      var ta = document.querySelector("[data-jd]");
      if (ta) cv.jd = ta.value.slice(0, 8000);
      save();
      document.getElementById("matchOut").innerHTML = matchOut(cv);
      return;
    }
    if (a === "addkw") {
      addKeyword(cv, +el.getAttribute("data-k"));
      renderPreview();
      save();
      document.getElementById("matchOut").innerHTML = matchOut(cv);
      return;
    }
    if (a === "copytxt") {
      var tx = document.getElementById("extractPre").textContent;
      var done = function () {
        toast(t("copied"));
      };
      if (navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(tx).then(done, function () {});
      else {
        var rg = document.createRange();
        rg.selectNodeContents(document.getElementById("extractPre"));
        var sl = window.getSelection();
        sl.removeAllRanges();
        sl.addRange(rg);
        try {
          document.execCommand("copy");
          done();
        } catch (e) {}
      }
      return;
    }
    if (a === "add") {
      cv.data[l].push(JSON.parse(JSON.stringify(BLANK[l])));
    } else if (a === "del") {
      cv.data[l].splice(i, 1);
    } else if (a === "up" || a === "down") {
      var arr = cv.data[l],
        j = a === "up" ? i - 1 : i + 1;
      if (j < 0 || j >= arr.length) return;
      var x = arr[i];
      arr[i] = arr[j];
      arr[j] = x;
      focusOverride = '[data-act="' + a + '"][data-l="' + l + '"][data-i="' + j + '"]';
    } else if (a === "secup" || a === "secdown") {
      var s = cv.sections,
        j2 = a === "secup" ? i - 1 : i + 1;
      if (j2 < 0 || j2 >= s.length) return;
      var y = s[i];
      s[i] = s[j2];
      s[j2] = y;
      focusOverride = '[data-act="' + a + '"][data-i="' + j2 + '"]';
    } else if (a === "newblank" || a === "newsample") {
      var lang = state.ui;
      var c = newCv(lang, a === "newsample", t("defName") + " " + (state.cvs.length + 1));
      state.cvs.push(c);
      state.cur = c.id;
      tab = "content";
      save(true);
      renderAll();
      return;
    } else if (a === "dup") {
      var c2 = JSON.parse(JSON.stringify(cv));
      c2.id = uid();
      c2.name = (cv.name || cv.data.fullName || t("defName")) + " (2)";
      state.cvs.push(c2);
      state.cur = c2.id;
      save(true);
      renderAll();
      return;
    } else if (a === "delcv") {
      if (!confirm(t("confirmDel"))) return;
      state.cvs = state.cvs.filter(function (c) {
        return c.id !== cv.id;
      });
      if (!state.cvs.length) state.cvs.push(newCv(state.ui, false, t("defName")));
      state.cur = state.cvs[0].id;
      save(true);
      renderAll();
      return;
    } else if (a === "export") {
      exportBackup();
      return;
    } else if (a === "import") {
      document.getElementById("fileImport").click();
      return;
    } else if (a === "photo") {
      document.getElementById("photoInput").click();
      return;
    } else if (a === "photodel") {
      cv.photo = "";
      focusOverride = '[data-act="photo"]';
    }
    renderTab();
    renderPreview();
    save();
  });
  body.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".tpl[data-tpl]")) {
      e.preventDefault();
      e.target.click();
    }
  });
  document.getElementById("fileImport").addEventListener("change", function (e) {
    var f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast(t("impTooBig"));
      return;
    }
    var r = new FileReader();
    r.onerror = function () {
      toast(t("impErr"));
    };
    r.onload = function () {
      var added = [],
        total = 0;
      try {
        var o = JSON.parse(r.result);
        var raw = o && Array.isArray(o.cvs) ? o.cvs : o && o.data && typeof o.data === "object" ? [o] : null;
        if (!raw || !raw.length) throw new Error("shape");
        total = raw.length;
        var used = {};
        state.cvs.forEach(function (c) {
          used[c.id] = 1;
        });
        added = sanitizeList(
          raw.map(function (c) {
            c = c && typeof c === "object" ? Object.assign({}, c) : c;
            if (c && typeof c === "object") c.id = "";
            return c;
          }),
        );
        added.forEach(function (c) {
          while (used[c.id]) c.id = uid();
          used[c.id] = 1;
        });
        if (!added.length) throw new Error("none");
      } catch (x) {
        toast(t("impErr"));
        return;
      }
      var prevCvs = state.cvs.slice(),
        prevCur = state.cur;
      state.cvs = state.cvs.concat(added);
      state.cur = added[added.length - 1].id;
      if (!save(true)) {
        state.cvs = prevCvs;
        state.cur = prevCur;
        toast(t("impSaveFail"));
        return;
      }
      tab = "content";
      renderAll();
      toast(
        added.length < total
          ? t("impSome")
              .replace("{n}", added.length)
              .replace("{m}", total - added.length)
          : t("impOk"),
      );
    };
    r.readAsText(f);
  });
  function makePhoto(file, cb) {
    if (!/^image\//.test(file.type)) {
      cb(null, "photoErr");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      cb(null, "photoBig");
      return;
    }
    var u = URL.createObjectURL(file),
      img = new Image();
    img.onload = function () {
      try {
        var W = 400,
          H = 500,
          c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        var x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, W, H);
        var sw = img.naturalWidth,
          sh = img.naturalHeight;
        if (!sw || !sh) throw 0;
        var cw = sw,
          ch = (sw * H) / W;
        if (ch > sh) {
          ch = sh;
          cw = (sh * W) / H;
        }
        x.drawImage(img, (sw - cw) / 2, (sh - ch) * 0.2, cw, ch, 0, 0, W, H);
        var out = c.toDataURL("image/jpeg", 0.85);
        if (out.length > 150000) out = c.toDataURL("image/jpeg", 0.7);
        URL.revokeObjectURL(u);
        if (!safePhoto(out)) throw 0;
        cb(out);
      } catch (e) {
        URL.revokeObjectURL(u);
        cb(null, "photoErr");
      }
    };
    img.onerror = function () {
      URL.revokeObjectURL(u);
      cb(null, "photoErr");
    };
    img.src = u;
  }
  document.getElementById("photoInput").addEventListener("change", function (e) {
    var f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    makePhoto(f, function (data, err) {
      if (!data) {
        toast(t(err));
        return;
      }
      var cv = cur();
      cv.photo = data;
      focusOverride = '[data-act="photo"]';
      renderTab();
      renderPreview();
      save();
    });
  });
  document.getElementById("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    tab = b.getAttribute("data-t");
    renderTab();
  });
  document.getElementById("btnUiLang").addEventListener("click", function () {
    state.ui = state.ui === "ar" ? "en" : "ar";
    save(true);
    renderAll();
  });
  document.getElementById("liInput").addEventListener("change", function (e) {
    var fl = e.target.files;
    var copy = Array.prototype.slice.call(fl || []);
    e.target.value = "";
    importLinkedIn(copy);
  });
  function printFallback() {
    var cv = cur();
    document.title = (cv.name || cv.data.fullName || "CV").replace(/[\\\/:*?"<>|]/g, "-");
    setTimeout(function () {
      window.print();
    }, 50);
    window.addEventListener("afterprint", function f() {
      setBrandTitle();
      window.removeEventListener("afterprint", f);
    });
  }
  var pdfBusy = false;
  async function downloadPdf() {
    if (pdfBusy) return;
    pdfBusy = true;
    var btn = document.getElementById("btnPdf");
    btn.disabled = true;
    toast(t("pdfBusy"));
    var cv = cur();
    try {
      var p = PAPER[cv.paper] || PAPER.A4;
      var bytes = await CVPDF.generate({
        html: renderCV(cv),
        paperMm: p,
        marginMm: cv.margin,
        title: cv.data.fullName || cv.name || "CV",
        author: cv.data.fullName || "",
        lang: cv.dir === "rtl" ? "ar" : "en",
      });
      download(pdfFileName(cv), bytes, "application/pdf");
      toast(t("pdfDone"));
    } catch (err) {
      window.__lastPdfError = String((err && err.message) || err);
      toast(t("pdfFail"));
      printFallback();
    } finally {
      pdfBusy = false;
      btn.disabled = false;
    }
  }
  document.getElementById("btnPdf").addEventListener("click", downloadPdf);
  document.getElementById("mobTabs").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var m = b.getAttribute("data-m");
    document.querySelector(".main").setAttribute("data-mob", m);
    document.querySelectorAll("#mobTabs button").forEach(function (x) {
      x.classList.toggle("on", x === b);
    });
    setTimeout(fit, 30);
  });

  function rawStored() {
    try {
      return localStorage.getItem(KEY) || rawCorrupt || "";
    } catch (e) {
      return rawCorrupt || "";
    }
  }
  function fatal(err) {
    var d = document.createElement("div");
    d.id = "fatal";
    d.setAttribute("role", "alert");
    var ar = !state || state.ui !== "en";
    var L = function (k) {
      return (ar ? T.ar : T.en)[k];
    };
    d.dir = ar ? "rtl" : "ltr";
    d.innerHTML =
      '<h2></h2><p></p><pre></pre><div class="btnrow"><button type="button" class="btn" id="fatalDl"></button><button type="button" class="btn danger" id="fatalReset"></button></div>';
    d.querySelector("h2").textContent = L("fatalTitle");
    d.querySelector("p").textContent = L("fatalMsg");
    d.querySelector("pre").textContent = String((err && err.message) || err);
    d.querySelector("#fatalDl").textContent = L("fatalDl");
    d.querySelector("#fatalReset").textContent = L("fatalReset");
    document.body.appendChild(d);
    d.querySelector("#fatalDl").addEventListener("click", function () {
      download("cv-data-backup.json", rawStored() || "{}");
    });
    d.querySelector("#fatalReset").addEventListener("click", function () {
      try {
        var raw = localStorage.getItem(KEY);
        if (raw) {
          localStorage.setItem(KEY + ".reset-backup-" + Date.now(), raw);
        }
        localStorage.removeItem(KEY);
      } catch (e) {}
      location.reload();
    });
  }
  try {
    state = load();
    window.__cvb = {
      pdfBytes: async function () {
        var cv = cur(),
          p = PAPER[cv.paper] || PAPER.A4;
        return CVPDF.generate({
          html: renderCV(cv),
          paperMm: p,
          marginMm: cv.margin,
          title: cv.data.fullName || "CV",
          author: cv.data.fullName || "",
          lang: cv.dir === "rtl" ? "ar" : "en",
        });
      },
      cardDataUrl: async function () {
        var b = await makeScoreCard();
        return new Promise(function (res) {
          var r = new FileReader();
          r.onload = function () {
            res(r.result);
          };
          r.readAsDataURL(b);
        });
      },
      importLinkedIn: importLinkedIn,
      setTab: function (x) {
        tab = x;
        renderTab();
      },
      setTemplate: function (id, dir, font) {
        var cv = cur();
        cv.tpl = id;
        if (dir) cv.dir = dir;
        if (font) cv.font = font;
        renderAll();
      },
      pdfFileName: function () {
        return pdfFileName(cur());
      },
      cvText: function () {
        return cvPlainText(cur());
      },
      state: function () {
        return state;
      },
      KEY: KEY,
      sanitizeCv: sanitizeCv,
      render: function () {
        renderAll();
      },
      sample: sample,
    };
    renderAll();
    if (loadNotice)
      showBanner(
        "corrupt",
        t(loadNotice),
        rawCorrupt
          ? [
              {
                label: t("corruptDl"),
                fn: function () {
                  download("cv-corrupt-data.json", rawCorrupt);
                  saveLocked = false;
                },
              },
            ]
          : [],
      );
  } catch (err) {
    fatal(err);
  }
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(function () {
      fit();
    });
})();
