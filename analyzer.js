/* ATS quality analyzer + job description matcher. 100% local, no network. */
(function () {
  "use strict";
  var AR_DIG = {
    "٠": "0",
    "١": "1",
    "٢": "2",
    "٣": "3",
    "٤": "4",
    "٥": "5",
    "٦": "6",
    "٧": "7",
    "٨": "8",
    "٩": "9",
    "۰": "0",
    "۱": "1",
    "۲": "2",
    "۳": "3",
    "۴": "4",
    "۵": "5",
    "۶": "6",
    "۷": "7",
    "۸": "8",
    "۹": "9",
  };
  function digits(s) {
    return String(s || "").replace(/[٠-٩۰-۹]/g, function (c) {
      return AR_DIG[c];
    });
  }
  /* Arabic normalisation for matching only (never changes what the user sees) */
  function norm(s) {
    s = digits(s).toLowerCase();
    s = s
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي");
    return s;
  }
  var TOK = /\.?[a-z0-9]+(?:\.[a-z0-9]+)*[+#]*|[\u0621-\u064a]+/g;
  function stem(w) {
    if (/^[a-z0-9.]/.test(w)) {
      w = w.replace(/^\./, function (m) {
        return m;
      });
      if (w.length >= 5 && /s$/.test(w) && !/ss$/.test(w)) w = w.slice(0, -1);
      return w;
    }
    var r = w;
    var m = r.match(/^(وال|بال|كال|فال|لل|ال)(.+)$/);
    if (m && m[2].length >= 3) r = m[2];
    else if (r.length >= 5 && r.charAt(0) === "و") r = r.slice(1);
    if (r.length >= 5 && /(ات|ون|ين|ان)$/.test(r)) r = r.slice(0, -2);
    if (r.length >= 5 && /ه$/.test(r)) r = r.slice(0, -1);
    return r;
  }
  function tokens(s) {
    return (norm(s).match(TOK) || [])
      .map(function (x) {
        return x.replace(/\.+$/, "");
      })
      .filter(Boolean);
  }
  function stems(s) {
    return tokens(s).map(stem);
  }
  function stemStr(s) {
    return " " + stems(s).join(" ") + " ";
  }

  /* ---------- bilingual term dictionary: cat|english variants|arabic variants ---------- */
  var DICT = [
    "tech|javascript;js;ecmascript|جافاسكريبت;جافا سكريبت",
    "tech|typescript|تايب سكريبت;تايبسكريبت",
    "tech|html;html5|اتش تي ام ال",
    "tech|css;css3;sass;scss|سي اس اس",
    "tech|react;reactjs;react.js|ريأكت;رياكت",
    "tech|angular;angularjs|انجولار",
    "tech|vue;vuejs;vue.js|فيو",
    "tech|node;nodejs;node.js|نود",
    "tech|python|بايثون;بايتون",
    "tech|java|جافا",
    "tech|c#;csharp|سي شارب",
    "tech|c++|سي بلس بلس",
    "tech|php|بي اتش بي",
    "tech|laravel|لارافيل",
    "tech|django|جانجو;دجانجو",
    "tech|flutter|فلاتر",
    "tech|kotlin|كوتلن",
    "tech|swift|سويفت",
    "tech|sql;mysql;postgresql;postgres;sqlite;t-sql|اس كيو ال;ماي اس كيو ال",
    "tech|mongodb;nosql|مونجو دي بي",
    "tech|database;databases|قواعد بيانات;قاعدة بيانات",
    "tech|git;github;gitlab|جيت;جيت هاب",
    "tech|docker;kubernetes;k8s|دوكر",
    "tech|aws;azure;gcp;cloud|حوسبه سحابيه;سحابي",
    "tech|linux;ubuntu|لينكس",
    "tech|api;apis;rest;restful|واجهات برمجه;واجهه برمجه",
    "tech|ci cd;jenkins|تكامل مستمر",
    "tech|responsive design;responsive|تصميم متجاوب;متجاوب",
    "tech|wordpress|ووردبريس;وورد بريس",
    "tech|figma|فيجما",
    "tech|photoshop|فوتوشوب",
    "tech|illustrator|اليستريتور",
    "tech|ui ux;ux;ui;user experience|تجربه مستخدم;واجهه مستخدم",
    "tech|seo;search engine optimization|تحسين محركات البحث;سيو",
    "tech|machine learning;ml|تعلم الي;تعلم الاله",
    "tech|artificial intelligence;ai|ذكاء اصطناعي",
    "tech|data analysis;data analytics;data analyst|تحليل بيانات;تحليل البيانات",
    "tech|data science|علم البيانات",
    "tech|power bi;powerbi|باور بي اي",
    "tech|tableau|تابلو",
    "tech|excel;microsoft excel;ms excel;spreadsheets|اكسل;اكسيل",
    "tech|word;microsoft word|مايكروسوفت وورد",
    "tech|powerpoint|باوربوينت",
    "tech|microsoft office;ms office;office|مايكروسوفت اوفيس;حزمه اوفيس;اوفيس",
    "tech|sap|ساب",
    "tech|erp;odoo|نظام تخطيط موارد",
    "tech|quickbooks|كويك بوكس",
    "tech|autocad|اوتوكاد",
    "tech|revit|ريفيت",
    "tech|cybersecurity;information security|امن المعلومات;امن سيبراني;الامن السيبراني",
    "tech|networking;network;cisco;ccna|شبكات;الشبكات",
    "tech|agile;scrum;kanban|اجايل;سكرم",
    "hard|accounting;bookkeeping|محاسبه;مسك دفاتر",
    "hard|financial reporting;financial statements|تقارير ماليه;قوائم ماليه",
    "hard|budgeting;budget;forecasting|ميزانيه;موازنه;موازنات",
    "hard|auditing;audit|مراجعه حسابات;تدقيق",
    "hard|taxes;taxation;vat|ضرائب;ضريبه",
    "hard|payroll|رواتب;كشوف مرتبات",
    "hard|accounts payable;accounts receivable|حسابات دائنه;حسابات مدينه",
    "hard|sales|مبيعات;بيع",
    "hard|business development|تطوير اعمال;تطوير الاعمال",
    "hard|negotiation;negotiating|تفاوض",
    "hard|customer service;customer support;client support|خدمه عملاء;خدمه العملاء;دعم العملاء;دعم فني",
    "hard|crm;salesforce;hubspot|ادارة علاقات العملاء",
    "hard|marketing|تسويق",
    "hard|digital marketing|تسويق رقمي;تسويق الكتروني",
    "hard|social media|سوشيال ميديا;وسائل التواصل الاجتماعي",
    "hard|content writing;copywriting;content creation|كتابه محتوي;صناعه محتوي",
    "hard|email marketing|تسويق بالبريد",
    "hard|google analytics|جوجل انالتيكس",
    "hard|google ads;facebook ads;ppc;paid ads|اعلانات ممولي;اعلانات جوجل;اعلانات فيسبوك",
    "hard|project management;project manager|ادارة مشاريع;ادارة المشاريع;ادارة مشروعات",
    "hard|pmp|بي ام بي",
    "hard|operations management;operations|ادارة العمليات;عمليات",
    "hard|supply chain|سلاسل الامداد;سلسله الامداد;سلاسل التوريد",
    "hard|logistics|لوجستيات;خدمات لوجستيه",
    "hard|procurement;purchasing|مشتريات;مشتريات",
    "hard|inventory;stock control|مخزون;ادارة المخزون;مخازن",
    "hard|quality assurance;quality control;qa;qc|ضمان الجوده;مراقبه الجوده;ضبط الجوده",
    "hard|testing;test automation;selenium|اختبار برمجيات;اختبار",
    "hard|human resources;hr;recruitment;recruiting;talent acquisition|موارد بشريه;الموارد البشريه;توظيف;استقطاب",
    "hard|training;onboarding|تدريب",
    "hard|administration;office administration;administrative|اعمال اداريه;ادارى;سكرتاريه",
    "hard|data entry|ادخال بيانات",
    "hard|reporting;reports|تقارير;اعداد التقارير",
    "hard|research|بحث;ابحاث",
    "hard|translation;translator;proofreading|ترجمه;مراجعه لغويه",
    "hard|teaching;tutoring;lesson planning|تدريس;تعليم",
    "hard|nursing;patient care|تمريض;رعايه المرضي",
    "hard|civil engineering;site engineer|هندسه مدنيه;مهندس موقع",
    "hard|mechanical engineering|هندسه ميكانيكيه",
    "hard|electrical engineering|هندسه كهربائيه",
    "hard|graphic design;graphic designer|تصميم جرافيك;تصميم جرافيكي",
    "hard|video editing;premiere;after effects|مونتاج;تحرير فيديو",
    "hard|compliance;risk management|امتثال;ادارة المخاطر",
    "hard|problem solving;analytical skills;analytical|حل المشكلات;حل مشكلات;مهارات تحليليه",
    "soft|teamwork;team player;collaboration;collaborate|عمل جماعي;العمل الجماعي;العمل ضمن فريق;روح الفريق;تعاون",
    "soft|leadership;team lead;team leader;lead a team;leading a team;led a team|قياده;قيادة فريق;قياده الفريق",
    "soft|communication;communication skills|تواصل;مهارات التواصل;مهارات اتصال",
    "soft|time management|ادارة الوقت",
    "soft|presentation;presentations;public speaking|عروض تقديميه;تقديم عروض",
    "soft|critical thinking|تفكير نقدي",
    "soft|adaptability;flexibility|مرونه",
    "soft|attention to detail;detail oriented|الاهتمام بالتفاصيل;دقه",
    "soft|creativity;creative|ابداع;ابتكار",
    "soft|multitasking;work under pressure|العمل تحت ضغط",
    "soft|self motivated;initiative|مبادره;دافعيه ذاتيه",
    "soft|stakeholder management;stakeholders|اصحاب المصلحه",
    "edu|bachelor;bachelors;b.sc;bsc|بكالوريوس;ليسانس",
    "edu|master;masters;msc|ماجستير",
    "edu|mba|ام بي اي",
    "edu|certification;certified;certificate|شهاده;معتمد",
    "edu|english|انجليزي;اللغه الانجليزيه;الانجليزيه",
    "edu|arabic|عربي;اللغه العربيه",
  ].map(function (r) {
    var p = r.split("|");
    return { cat: p[0], en: p[1].split(";"), ar: (p[2] || "").split(";").filter(Boolean) };
  });
  DICT.forEach(function (d) {
    d.keys = d.en
      .concat(d.ar)
      .map(stemStr)
      .filter(function (k) {
        return k.trim();
      });
  });
  var NICE = {
    javascript: ["JavaScript", null],
    typescript: ["TypeScript", null],
    html: ["HTML", "HTML"],
    css: ["CSS", "CSS"],
    react: ["React", "ريأكت"],
    angular: ["Angular", "أنجولار"],
    vue: ["Vue", "فيو"],
    node: ["Node.js", "Node.js"],
    python: ["Python", null],
    java: ["Java", null],
    php: ["PHP", "PHP"],
    laravel: ["Laravel", null],
    django: ["Django", null],
    flutter: ["Flutter", null],
    kotlin: ["Kotlin", null],
    swift: ["Swift", null],
    sql: ["SQL", "SQL"],
    mongodb: ["MongoDB", null],
    database: ["Databases", "قواعد البيانات"],
    git: ["Git", "جيت"],
    docker: ["Docker", "دوكر"],
    aws: ["Cloud (AWS/Azure/GCP)", "الحوسبة السحابية"],
    linux: ["Linux", null],
    api: ["APIs", "واجهات برمجة التطبيقات"],
    "ci cd": ["CI/CD", "CI/CD"],
    "responsive design": ["Responsive design", "التصميم المتجاوب"],
    wordpress: ["WordPress", null],
    figma: ["Figma", "فيجما"],
    photoshop: ["Photoshop", null],
    illustrator: ["Illustrator", null],
    "ui ux": ["UI/UX", "تجربة المستخدم"],
    seo: ["SEO", "تحسين محركات البحث SEO"],
    "machine learning": ["Machine learning", "تعلم الآلة"],
    "artificial intelligence": ["AI", "الذكاء الاصطناعي"],
    "data analysis": ["Data analysis", "تحليل البيانات"],
    "data science": ["Data science", "علم البيانات"],
    "power bi": ["Power BI", "Power BI"],
    tableau: ["Tableau", null],
    excel: ["Excel", "إكسل"],
    word: ["Microsoft Word", "مايكروسوفت وورد"],
    powerpoint: ["PowerPoint", "باوربوينت"],
    "microsoft office": ["Microsoft Office", "مايكروسوفت أوفيس"],
    sap: ["SAP", "SAP"],
    erp: ["ERP", "أنظمة ERP"],
    quickbooks: ["QuickBooks", "QuickBooks"],
    autocad: ["AutoCAD", "أوتوكاد"],
    revit: ["Revit", null],
    cybersecurity: ["Cybersecurity", "أمن المعلومات"],
    networking: ["Networking", "الشبكات"],
    agile: ["Agile/Scrum", "Agile / سكرم"],
    accounting: ["Accounting", "المحاسبة"],
    "financial reporting": ["Financial reporting", "التقارير المالية"],
    budgeting: ["Budgeting", "الموازنات والميزانيات"],
    auditing: ["Auditing", "مراجعة الحسابات"],
    taxes: ["Taxes / VAT", "الضرائب"],
    payroll: ["Payroll", "كشوف المرتبات"],
    "accounts payable": ["Accounts payable/receivable", "الحسابات الدائنة والمدينة"],
    sales: ["Sales", "المبيعات"],
    "business development": ["Business development", "تطوير الأعمال"],
    negotiation: ["Negotiation", "التفاوض"],
    "customer service": ["Customer service", "خدمة العملاء"],
    crm: ["CRM", "إدارة علاقات العملاء CRM"],
    marketing: ["Marketing", "التسويق"],
    "digital marketing": ["Digital marketing", "التسويق الرقمي"],
    "social media": ["Social media", "السوشيال ميديا"],
    "content writing": ["Content writing", "كتابة المحتوى"],
    "email marketing": ["Email marketing", "التسويق بالبريد"],
    "google analytics": ["Google Analytics", "Google Analytics"],
    "google ads": ["Paid ads", "الإعلانات الممولة"],
    "project management": ["Project management", "إدارة المشاريع"],
    pmp: ["PMP", "PMP"],
    "operations management": ["Operations", "إدارة العمليات"],
    "supply chain": ["Supply chain", "سلاسل الإمداد"],
    logistics: ["Logistics", "اللوجستيات"],
    procurement: ["Procurement", "المشتريات"],
    inventory: ["Inventory", "إدارة المخزون"],
    "quality assurance": ["Quality assurance", "ضمان الجودة"],
    testing: ["Testing", "اختبار البرمجيات"],
    "human resources": ["Human resources", "الموارد البشرية"],
    training: ["Training", "التدريب"],
    administration: ["Administration", "الأعمال الإدارية"],
    "data entry": ["Data entry", "إدخال البيانات"],
    reporting: ["Reporting", "إعداد التقارير"],
    research: ["Research", "البحث"],
    translation: ["Translation", "الترجمة"],
    teaching: ["Teaching", "التدريس"],
    nursing: ["Nursing", "التمريض"],
    "civil engineering": ["Civil engineering", "الهندسة المدنية"],
    "mechanical engineering": ["Mechanical engineering", "الهندسة الميكانيكية"],
    "electrical engineering": ["Electrical engineering", "الهندسة الكهربائية"],
    "graphic design": ["Graphic design", "التصميم الجرافيكي"],
    "video editing": ["Video editing", "المونتاج"],
    compliance: ["Compliance / risk", "الامتثال وإدارة المخاطر"],
    "problem solving": ["Problem solving", "حل المشكلات"],
    teamwork: ["Teamwork", "العمل الجماعي"],
    leadership: ["Leadership", "القيادة"],
    communication: ["Communication", "مهارات التواصل"],
    "time management": ["Time management", "إدارة الوقت"],
    presentation: ["Presentations", "العروض التقديمية"],
    "critical thinking": ["Critical thinking", "التفكير النقدي"],
    adaptability: ["Adaptability", "المرونة"],
    "attention to detail": ["Attention to detail", "الاهتمام بالتفاصيل"],
    creativity: ["Creativity", "الإبداع"],
    multitasking: ["Working under pressure", "العمل تحت ضغط"],
    "self motivated": ["Initiative", "المبادرة"],
    "stakeholder management": ["Stakeholder management", "التعامل مع أصحاب المصلحة"],
    bachelor: ["Bachelor's degree", "بكالوريوس / ليسانس"],
    master: ["Master's degree", "ماجستير"],
    mba: ["MBA", "MBA"],
    certification: ["Certification", "شهادة معتمدة"],
    english: ["English", "اللغة الإنجليزية"],
    arabic: ["Arabic", "اللغة العربية"],
  };
  DICT.forEach(function (d) {
    var n = NICE[d.en[0]];
    d.disp_en = n ? n[0] : d.en[0];
    d.disp_ar = (n && n[1]) || d.ar[0] || "";
  });
  var CATN = {
    tech: { ar: "أداة / تقنية", en: "Tool / technology" },
    hard: { ar: "مهارة مهنية", en: "Professional skill" },
    soft: { ar: "مهارة شخصية", en: "Soft skill" },
    edu: { ar: "تعليم / لغة / شهادة", en: "Education / language / certificate" },
  };

  var STOP =
    "the a an and or of to in on for with by at as is are was were be been being this that these those it its from into over under about your you we our they their will would can could should must may might have has had do does did not no any all more most other such than then so if but also etc per via within across using use used ability able strong good great excellent plus preferred required requirements responsibilities responsibility experience years year work working works team role job position company looking candidate candidates seeking knowledge skills skill including include includes minimum least new well high highly related relevant etc apply applicants applicant opportunity join we are hiring full time part tasks task duties duty responsible ensure support provide providing manage develop build make help like need needed needs one two three based between both each which who whom what when where while how".split(
      " ",
    );
  var STOPAR =
    "في من علي الي عن مع هذا هذه ذلك تلك التي الذي الذين ان او ثم كل لدي لدينا يجب يكون تكون كان كانت هو هي هم نحن انت انتم قد لا لم لن ما ماذا هل بعد قبل خلال حتي عند اذا اي بين ضمن لدى مطلوب مطلوبه شركه وظيفه وظائف المتقدم المتقدمين خبره خبرات سنوات سنه سنين مهارات مهاره المسؤوليات المهام مهام مسؤوليات متطلبات الوظيفه نبحث عن ابحث نرغب توفر توفير القدره قدره جيده جيد ممتاز ممتازه افضليه لديه لديها مثل وكذلك ايضا حيث الي ذات عمل العمل فريق فرصه الانضمام"
      .split(" ")
      .map(function (w) {
        return stem(norm(w));
      });
  var STOPSET = {};
  STOP.concat(STOPAR).forEach(function (w) {
    STOPSET[stem(w)] = 1;
    STOPSET[w] = 1;
  });

  /* section texts of a CV (raw strings) */
  function sectionTexts(cv) {
    var d = cv.data,
      o = {};
    o.header = [d.fullName, d.jobTitle].join(" \n ");
    o.summary = d.summary || "";
    o.experience = d.experience
      .map(function (x) {
        return [x.title, x.company, x.desc].join(" \n ");
      })
      .join(" \n ");
    o.education = d.education
      .map(function (x) {
        return [x.degree, x.school, x.desc].join(" \n ");
      })
      .join(" \n ");
    o.skills = d.skills || "";
    o.languages = d.languages
      .map(function (x) {
        return x.name + " " + x.level;
      })
      .join(" \n ");
    o.certs = d.certs
      .map(function (x) {
        return x.name + " " + x.issuer;
      })
      .join(" \n ");
    o.projects = d.projects
      .map(function (x) {
        return x.name + " " + x.desc;
      })
      .join(" \n ");
    return o;
  }
  var SECN = {
    header: { ar: "العنوان", en: "Headline" },
    summary: { ar: "الملخص", en: "Summary" },
    experience: { ar: "الخبرات", en: "Experience" },
    education: { ar: "التعليم", en: "Education" },
    skills: { ar: "المهارات", en: "Skills" },
    languages: { ar: "اللغات", en: "Languages" },
    certs: { ar: "الشهادات", en: "Certifications" },
    projects: { ar: "المشاريع", en: "Projects" },
  };

  /* ---------- job match ---------- */
  function matchJob(cv, jd, L) {
    jd = String(jd || "").slice(0, 8000);
    function noLG(s) {
      return String(s || "").replace(
        /lead[\s-]*gen(eration)?|leads?[\s-]*(qualification|nurturing)/gi,
        "leadgen",
      );
    }
    var jdS = stemStr(noLG(jd)),
      secs = sectionTexts(cv),
      secS = {},
      k;
    for (k in secs) secS[k] = stemStr(noLG(secs[k]));
    function count(hay, key) {
      var c = 0,
        i = 0;
      while ((i = hay.indexOf(key, i)) > -1) {
        c++;
        i += key.length - 1;
      }
      return c;
    }
    var terms = [],
      covered = {};
    DICT.forEach(function (d) {
      var n = 0;
      d.keys.forEach(function (key) {
        n += count(jdS, key);
      });
      if (!n) return;
      d.keys.forEach(function (key) {
        key
          .trim()
          .split(" ")
          .forEach(function (w) {
            covered[w] = 1;
          });
      });
      var where = [];
      Object.keys(secS).forEach(function (s) {
        if (
          d.keys.some(function (key) {
            return secS[s].indexOf(key) > -1;
          })
        )
          where.push(s);
      });
      var lab = d.disp_en,
        labAr = d.disp_ar;
      terms.push({ cat: d.cat, en: lab, ar: labAr, n: n, found: where.length > 0, where: where, _d: d });
    });
    terms.sort(function (a, b) {
      return b.n - a.n || a.found - b.found;
    });
    /* other repeated words */
    var raw = (norm(jd).match(TOK) || []).map(function (x) {
        return x.replace(/\.+$/, "");
      }),
      freq = {},
      surf = {};
    raw.forEach(function (w) {
      if (/^[0-9.]+$/.test(w)) return;
      var s = stem(w);
      if (s.length < 3 || STOPSET[s] || STOPSET[w] || covered[s]) return;
      freq[s] = (freq[s] || 0) + 1;
      surf[s] = surf[s] || {};
      surf[s][w] = (surf[s][w] || 0) + 1;
    });
    var all =
      " " +
      Object.keys(secS)
        .map(function (s) {
          return secS[s];
        })
        .join(" ") +
      " ";
    var gen = Object.keys(freq)
      .filter(function (s) {
        return freq[s] >= 2;
      })
      .sort(function (a, b) {
        return freq[b] - freq[a];
      })
      .slice(0, 12)
      .map(function (s) {
        var best = Object.keys(surf[s]).sort(function (a, b) {
          return surf[s][b] - surf[s][a];
        })[0];
        var where = [];
        Object.keys(secS).forEach(function (x) {
          if (secS[x].indexOf(" " + s + " ") > -1) where.push(x);
        });
        return { label: best, n: freq[s], found: where.length > 0, where: where };
      });
    var yrs = null,
      ym = digits(jd).match(/(\d{1,2})\s*\+?\s*(?:-\s*\d{1,2}\s*)?(years?|yrs?|سنوات|سنه|سنين|سنة)/i);
    if (ym) yrs = +ym[1];
    var found = terms.filter(function (x) {
      return x.found;
    }).length;
    return { terms: terms, generic: gen, years: yrs, found: found, total: terms.length, empty: !jd.trim() };
  }

  /* ---------- ATS analyzer ---------- */
  var MONTHS = {
    jan: 1,
    january: 1,
    feb: 2,
    february: 2,
    mar: 3,
    march: 3,
    apr: 4,
    april: 4,
    may: 5,
    jun: 6,
    june: 6,
    jul: 7,
    july: 7,
    aug: 8,
    august: 8,
    sep: 9,
    sept: 9,
    september: 9,
    oct: 10,
    october: 10,
    nov: 11,
    november: 11,
    dec: 12,
    december: 12,
    يناير: 1,
    فبراير: 2,
    مارس: 3,
    ابريل: 4,
    مايو: 5,
    يونيو: 6,
    يوليو: 7,
    اغسطس: 8,
    سبتمبر: 9,
    اكتوبر: 10,
    نوفمبر: 11,
    ديسمبر: 12,
  };
  function parseDate(s) {
    s = norm(s).trim();
    if (!s) return null;
    var y = s.match(/(?:^|[^0-9])((?:19|20)\d\d)(?![0-9])/);
    if (!y) return null;
    var m = 0,
      mm =
        s.match(/(?:^|[^0-9])(\d{1,2})\s*[\/\-.]\s*(?:19|20)\d\d/) ||
        s.match(/(?:19|20)\d\d\s*[\/\-.]\s*(\d{1,2})(?![0-9])/);
    if (mm && +mm[1] >= 1 && +mm[1] <= 12) m = +mm[1];
    else {
      (s.match(/[a-z\u0621-\u064a]+/g) || []).some(function (w) {
        if (MONTHS[w]) {
          m = MONTHS[w];
          return true;
        }
        return false;
      });
    }
    return { y: +y[1], m: m };
  }
  var VERBS_EN =
    "achieved administered analyzed analysed architected assisted automated BUILT built coached collaborated completed configured conducted consolidated contributed coordinated created cut decreased delivered deployed designed developed directed drove earned edited enabled engineered established evaluated exceeded executed expanded facilitated founded generated grew guided handled identified implemented improved increased initiated integrated introduced launched led maintained managed mentored migrated modernized monitored negotiated optimized organized oversaw owned planned prepared presented processed produced programmed promoted proposed provided published reduced refactored remodeled replaced reported researched resolved restructured reviewed revised ran saved scaled scheduled secured served shipped simplified sold solved spearheaded standardized streamlined strengthened supervised supported taught tested trained translated trained updated upgraded won wrote worked designed drafted audited reconciled calculated tracked"
      .toLowerCase()
      .split(" ");
  var VSET = {};
  VERBS_EN.forEach(function (v) {
    VSET[v] = 1;
  });
  var VERBS_AR =
    "بناء تطوير تحسين ادارة قيادة تنفيذ تصميم تحليل اعداد تدريب اشراف متابعة تنسيق مراجعه اختبار كتابه انشاء زياده خفض تقليل تقديم تحقيق تنظيم تخطيط صيانه برمجه تركيب اعداد توفير رفع ضمان دعم تسويق بيع ترجمه تشغيل اطلاق تحويل تمثيل حل ابتكار استخدام التعامل تواصل تعامل مساعده متابعه مشاركه قمت كنت شاركت عملت".split(
      " ",
    );
  var VSETAR = {};
  VERBS_AR.forEach(function (v) {
    VSETAR[norm(v)] = 1;
  });
  function hasVerb(line, ar) {
    var s = norm(line).replace(/^[\s\-•*–"'(]+/, "");
    var w = (s.match(/[a-z\u0621-\u064a]+/) || [""])[0];
    if (!w) return false;
    if (/^[a-z]/.test(w)) return !!VSET[w] || (w.length >= 4 && /(ed|ing)$/.test(w));
    w = w.replace(/^و/, "");
    var st = stem(w);
    if (VSETAR[w] || VSETAR[st] || VSETAR[w.replace(/^ال/, "")]) return true;
    if (/^ت[^ا]{2}ي[^ا]$/.test(w) || /^است/.test(w) || /^ا[^ا]{2}ا[^ا]$/.test(w)) return true;
    if (/^[^ا]{2,6}ت$/.test(w) && w.length >= 3 && w.length <= 6) return true;
    return false;
  }
  function wordCount(s) {
    return (String(s || "").match(/[A-Za-z0-9\u0600-\u06FF]+/g) || []).length;
  }

  /* ctx: {pages, tpl, extracted} */
  function analyze(cv, ctx, lang) {
    var d = cv.data,
      res = [],
      A = lang === "ar",
      tpl = ctx.tpl;
    function add(id, sev, pen, ar, en, detA, detEn) {
      res.push({
        id: id,
        sev: sev,
        pen: sev === "ok" ? 0 : pen,
        msg: A ? ar : en,
        det: (A ? detA : detEn) || "",
      });
    }
    var on = {};
    cv.sections.forEach(function (s) {
      on[s.k] = s.on;
    });
    function sec(name, key, pen, arName, enName, has, hint) {
      if (key === "header") {
        if (has) add("sec-name", "ok", 0, "الاسم موجود", "Name is present");
        else add("sec-name", "bad", pen, "الاسم ناقص", "Name is missing", hint[0], hint[1]);
        return;
      }
      if (!on[key] && has)
        add(
          "sec-" + key,
          "bad",
          pen,
          'قسم "' + arName + '" مخفي من السيرة',
          'Section "' + enName + '" is hidden from the CV',
          "",
          "",
        );
      else if (has)
        add("sec-" + key, "ok", 0, 'قسم "' + arName + '" موجود', 'Section "' + enName + '" is present');
      else
        add(
          "sec-" + key,
          key === "summary" ? "warn" : "bad",
          pen,
          'قسم "' + arName + '" ناقص',
          'Section "' + enName + '" is missing',
          hint[0],
          hint[1],
        );
    }
    sec("name", "header", 10, "الاسم", "Name", !!d.fullName.trim(), [
      "اكتب اسمك الكامل في أعلى السيرة.",
      "Add your full name at the top.",
    ]);
    sec("exp", "experience", 12, "الخبرات العملية", "Experience", d.experience.length > 0, [
      'لو معندكش خبرة: ضيف تدريب أو تطوع أو مشاريع في قسم "المشاريع" وفعّله.',
      "No experience yet? Add internships, volunteering or projects and show the Projects section.",
    ]);
    sec("edu", "education", 8, "التعليم", "Education", d.education.length > 0, [
      "ضيف الجامعة/المعهد والتخصص وسنة التخرج.",
      "Add your school, major and graduation year.",
    ]);
    sec("skills", "skills", 10, "المهارات", "Skills", !!d.skills.trim(), [
      "قائمة المهارات هي أول مكان بتدور فيه أنظمة ATS على الكلمات المفتاحية.",
      "The skills list is the first place ATS software looks for keywords.",
    ]);
    sec("sum", "summary", 4, "الملخص المهني", "Summary", !!d.summary.trim(), [
      "سطرين أو تلاتة عن خبرتك وأهم مهاراتك.",
      "Two or three lines on your experience and top skills.",
    ]);
    /* contact */
    var em = d.email.trim();
    if (!em)
      add(
        "email",
        "bad",
        10,
        "البريد الإلكتروني ناقص",
        "Email is missing",
        "الشركات بتتواصل غالبا بالإيميل.",
        "Recruiters mostly reply by email.",
      );
    else if (!/^[^\s@<>"'`]+@[^\s@<>"'`]+\.[a-z]{2,}$/i.test(em))
      add(
        "email",
        "bad",
        8,
        "البريد الإلكتروني غير صالح: " + em,
        "Email looks invalid: " + em,
        "راجع الشكل: name@example.com",
        "Check the format: name@example.com",
      );
    else add("email", "ok", 0, "البريد الإلكتروني صالح", "Email looks valid");
    var ph = digits(d.phone).replace(/[\s().\-]/g, ""),
      pd = ph.replace(/\D/g, "");
    if (!d.phone.trim()) add("phone", "bad", 8, "رقم الهاتف ناقص", "Phone number is missing");
    else if (!/^\+?[0-9]+$/.test(ph) || pd.length < 8 || pd.length > 15)
      add(
        "phone",
        "bad",
        6,
        "رقم الهاتف غير صالح: " + d.phone,
        "Phone number looks invalid: " + d.phone,
        "استخدم أرقام فقط (8 إلى 15 رقم) مع كود الدولة مثل +20 100 123 4567.",
        "Use digits only (8 to 15) with country code, e.g. +20 100 123 4567.",
      );
    else if (!/^\+/.test(ph) && !/^00/.test(ph))
      add(
        "phone",
        "warn",
        2,
        "رقم الهاتف من غير كود الدولة",
        "Phone has no country code",
        "يفضل +20 قبل الرقم لو هتقدم لشركات برا.",
        "Prefer +20 first if you apply abroad.",
      );
    else add("phone", "ok", 0, "رقم الهاتف صالح", "Phone number looks valid");
    /* dates */
    var now = new Date(),
      cy = now.getFullYear(),
      bad = [],
      missing = [],
      order = [],
      unparsed = [],
      future = [];
    [
      ["experience", "title"],
      ["education", "degree"],
    ].forEach(function (p) {
      d[p[0]].forEach(function (it) {
        var nm = it[p[1]] || it.company || it.school || "?";
        var s = parseDate(it.start),
          e = it.current ? null : parseDate(it.end);
        if (!it.start.trim()) {
          missing.push(nm);
          return;
        }
        if (!s) {
          unparsed.push(nm + " (" + it.start + ")");
          return;
        }
        if (!it.current) {
          if (!it.end.trim()) {
            missing.push(nm);
            return;
          }
          if (!e) {
            unparsed.push(nm + " (" + it.end + ")");
            return;
          }
          if (e.y < s.y || (e.y === s.y && e.m && s.m && e.m < s.m)) order.push(nm);
        }
        if (p[0] === "experience" && s.y > cy + 0)
          if (s.y > cy || (s.y === cy && s.m > now.getMonth() + 1)) future.push(nm);
      });
    });
    var hasItems = d.experience.length + d.education.length > 0;
    if (!hasItems)
      add("dates", "warn", 0, "لا توجد خبرات أو تعليم لفحص التواريخ", "No entries to check dates for");
    else {
      if (missing.length)
        add(
          "dates-miss",
          "warn",
          Math.min(9, 3 * missing.length),
          "تواريخ ناقصة في: " + missing.join("، "),
          "Missing dates in: " + missing.join(", "),
          'ATS والمسؤولين بيحسبوا سنين الخبرة من التواريخ. اكتب البداية والنهاية (أو فعّل "أعمل حاليا").',
          'Parsers and recruiters compute experience length from dates. Add start and end (or tick "Current").',
        );
      if (order.length)
        add(
          "dates-order",
          "bad",
          Math.min(10, 5 * order.length),
          "تاريخ النهاية قبل البداية في: " + order.join("، "),
          "End date is before start date in: " + order.join(", "),
          "غالبا الترتيب مقلوب. راجع الخانتين.",
          "The order is probably swapped. Check both fields.",
        );
      if (unparsed.length)
        add(
          "dates-fmt",
          "warn",
          Math.min(6, 2 * unparsed.length),
          "صيغة تاريخ غير مفهومة: " + unparsed.join("، "),
          "Date format not recognised: " + unparsed.join(", "),
          "استخدم صيغة زي 2022 أو 03/2022 أو Mar 2022.",
          "Use a format like 2022, 03/2022 or Mar 2022.",
        );
      if (future.length)
        add(
          "dates-future",
          "warn",
          3,
          "تاريخ بداية في المستقبل في: " + future.join("، "),
          "Start date is in the future for: " + future.join(", "),
        );
      if (!missing.length && !order.length && !unparsed.length && !future.length)
        add("dates", "ok", 0, "التواريخ كاملة وبترتيب صحيح", "Dates are complete and in the right order");
    }
    /* bullets */
    var long = [],
      noVN = [],
      arBullets = 0,
      latBullets = 0,
      bullets = 0,
      paras = 0,
      noBulletItems = 0,
      emptyDesc = 0;
    var items = d.experience
      .map(function (x) {
        return { n: x.title || x.company || "?", desc: x.desc };
      })
      .concat(
        d.projects.map(function (x) {
          return { n: x.name || "?", desc: x.desc };
        }),
      );
    items.forEach(function (it) {
      var hadBullet = false,
        has = false,
        totW = 0;
      String(it.desc || "")
        .split(/\r?\n/)
        .forEach(function (l) {
          if (!l.trim()) return;
          has = true;
          totW += wordCount(l);
          var m = l.match(/^\s*[-•*–]\s+(.*)$/);
          var txt = m ? m[1] : l,
            w = wordCount(txt);
          if (m) {
            hadBullet = true;
            bullets++;
            if (w > 28 || txt.length > 200) long.push(txt);
            /* Arabic verb detection is only a rough guess, so Arabic bullets are never judged by it */
            if (/^[\s\-•*–"'(]*[\u0600-\u06FF]/.test(txt)) arBullets++;
            else {
              latBullets++;
              if (!/[0-9%]/.test(digits(txt)) && !hasVerb(txt)) noVN.push(txt);
            }
          } else {
            paras++;
            if (w > 40 || txt.length > 280) long.push(txt);
          }
        });
      if (!has) emptyDesc++;
      else if (!hadBullet && totW >= 25) noBulletItems++;
    });
    function ex(a) {
      return a
        .slice(0, 2)
        .map(function (x) {
          return '"' + x.slice(0, 50) + (x.length > 50 ? "…" : "") + '"';
        })
        .join(" ، ");
    }
    if (d.experience.length && emptyDesc === items.length && items.length > 0)
      add(
        "bul-none",
        "warn",
        6,
        "مفيش وصف تحت الخبرات",
        "No descriptions under your experience",
        "اكتب 2 إلى 5 نقاط لكل وظيفة تبدأ بـ - .",
        "Write 2 to 5 bullets per job, starting each line with - .",
      );
    if (long.length)
      add(
        "bul-long",
        "warn",
        Math.min(8, 2 * long.length),
        long.length + " سطر طويل جدا (أكثر من 28 كلمة)",
        "Overly long lines: " + long.length + " (over 28 words)",
        "قصّرها لسطر أو سطرين. مثال: " + ex(long),
        "Cut each to one or two lines. E.g. " + ex(long),
      );
    else if (bullets || paras) add("bul-long", "ok", 0, "أطوال النقاط مناسبة", "Bullet lengths are fine");
    if (noBulletItems)
      add(
        "bul-fmt",
        "warn",
        3,
        noBulletItems + " وصف مكتوب كفقرة بدل نقاط",
        "Descriptions written as a paragraph instead of bullets: " + noBulletItems,
        "ابدأ كل سطر بـ - عشان يطلع نقطة.",
        "Start each line with - to make a bullet.",
      );
    if (latBullets) {
      if (noVN.length)
        add(
          "bul-verb",
          "warn",
          Math.min(8, Math.ceil((noVN.length * 8) / latBullets)),
          noVN.length + " من " + latBullets + " نقطة إنجليزية بدون فعل قوي أو رقم",
          "Bullets with neither a strong verb nor a number: " +
            noVN.length +
            " of " +
            latBullets +
            " English bullets",
          "ابدأ بفعل (بنيت، حسّنت، Led…) وضيف رقم لو عندك. مثال: " + ex(noVN) + ". القاعدة تقريبية.",
          "Start with a verb (Built, Improved, Led…) and add a number if you honestly have one. E.g. " +
            ex(noVN) +
            ". This rule is approximate.",
        );
      else add("bul-verb", "ok", 0, "كل النقاط فيها فعل أو رقم", "Every bullet has a verb or a number");
    }
    if (arBullets)
      add(
        "bul-verb-ar",
        "ok",
        0,
        "النقاط العربية (" +
          arBullets +
          ") مش بتتفحص للأفعال القوية: الكشف عن الأفعال العربية تقريبي وممكن يغلط، فمفيش خصم",
        "Arabic bullets (" +
          arBullets +
          ") are not checked for strong verbs: Arabic verb detection is only approximate, so no points are deducted",
        "ابدأ كل نقطة بفعل إنجاز واضح وأضف رقم لو عندك. ده نصيحة مش فحص آلي.",
        "Start each bullet with a clear action verb and add a number if you have one. This is advice, not an automatic check.",
      );

    /* layout */
    var words = wordCount(ctx.extracted),
      pages = ctx.pages || 1;
    var dense = [];
    if (cv.fs < 9.5) dense.push(A ? "الخط " + cv.fs + "pt" : "font " + cv.fs + "pt");
    if (cv.margin < 10) dense.push(A ? "الهوامش " + cv.margin + "مم" : "margins " + cv.margin + "mm");
    if (cv.lh < 1.25) dense.push(A ? "تباعد الأسطر " + cv.lh : "line spacing " + cv.lh);
    if (pages > 2)
      add(
        "pages",
        "warn",
        6,
        "السيرة " + pages + " صفحات تقريبا",
        "The CV is about " + pages + " pages",
        "الأفضل صفحة أو صفحتين.",
        "One or two pages is best.",
      );
    else if (dense.length)
      add(
        "crowd",
        "warn",
        5,
        "الصفحة مزدحمة: " + dense.join("، "),
        "Crowded page: " + dense.join(", "),
        "كبّر الخط أو الهوامش أو قلل المحتوى بدل ما تصغّر.",
        "Increase font or margins, or trim content, instead of shrinking.",
      );
    else if (pages === 1 && words > 650)
      add(
        "crowd",
        "warn",
        4,
        "الصفحة فيها " + words + " كلمة، مزدحمة",
        "The page holds " + words + " words, which is crowded",
        "أكتر من 650 كلمة في صفحة واحدة صعب القراءة.",
        "Over 650 words on one page is hard to read.",
      );
    else
      add(
        "crowd",
        "ok",
        0,
        "حجم الصفحة والمسافات مناسبة (" + pages + " صفحة، " + words + " كلمة)",
        "Page size and spacing are fine (" + pages + " page(s), " + words + " words)",
      );
    if (cv.photo) {
      var shown = tpl.head !== "split";
      if (shown)
        add(
          "photo",
          "warn",
          3,
          "فيه صورة شخصية على السيرة",
          "A photo is set on the CV",
          "مقبولة في مصر والخليج. في أمريكا وبريطانيا وأوروبا وأغلب أنظمة ATS الأفضل بدونها.",
          "Fine in Egypt and the Gulf. For the US, UK, EU and most ATS it is better without.",
        );
      else
        add(
          "photo",
          "ok",
          0,
          "فيه صورة محفوظة لكن القالب الحالي لا يعرضها",
          "A photo is saved but the current template does not show it",
        );
    } else add("photo", "ok", 0, "بدون صورة (الأفضل لأنظمة ATS)", "No photo (safest for ATS)");
    if (tpl.layout === "side")
      add(
        "layout",
        "warn",
        8,
        "القالب بعمودين (شريط جانبي)",
        "Two-column template (sidebar)",
        "بعض الأنظمة بتقرأ الشريط الجانبي قبل الباقي أو بتخلط الأعمدة. القوالب أحادية العمود أضمن. شوف الترتيب في معاينة النص.",
        "Some parsers read the sidebar first or mix columns. One-column templates are safer. Check the order in the text preview.",
      );
    else add("layout", "ok", 0, "قالب أحادي العمود", "One-column template");
    /* name appears first in text */
    var sc = 100,
      pen = 0;
    res.forEach(function (r) {
      pen += r.pen;
    });
    sc = Math.max(0, 100 - pen);
    var band = sc >= 85 ? "good" : sc >= 65 ? "mid" : "low";
    var order2 = { bad: 0, warn: 1, ok: 2 };
    res.sort(function (a, b) {
      return order2[a.sev] - order2[b.sev];
    });
    return { score: sc, band: band, rules: res, words: words, pages: pages };
  }
  window.CVA = {
    analyze: analyze,
    matchJob: matchJob,
    parseDate: parseDate,
    hasVerb: hasVerb,
    norm: norm,
    stem: stem,
    CATN: CATN,
    SECN: SECN,
    DICT: DICT,
  };
})();
