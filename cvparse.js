/* Offline CV text -> CV fields. Rule-based (headings, dates, contact patterns), Arabic and English.
   No network, no AI service. Input: plain text. Output: { data, found, unplaced, lang, warnings }.
   The result is only a proposal: the app shows it in a preview and the user can edit it before it is used. */
(function (root) {
  "use strict";

  /* ---------- text helpers ---------- */
  function clean(s, max) {
    s = String(s == null ? "" : s);
    s = s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g, "");
    s = s.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
    s = s.replace(/<[^>]*>/g, " ");
    s = s.replace(/[ \t]+/g, " ").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
    return max ? s.slice(0, max) : s;
  }
  function one(s, max) {
    return clean(s, max ? max * 2 : 0).replace(/\s*\n\s*/g, " ").slice(0, max || 1e6);
  }
  function digits(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (c) {
      return String(c.charCodeAt(0) - 0x660);
    }).replace(/[\u06f0-\u06f9]/g, function (c) {
      return String(c.charCodeAt(0) - 0x6f0);
    });
  }
  /* key for matching headings: lower case, no diacritics/tatweel, one alef form, no decoration */
  function key(s) {
    s = digits(String(s))
      .toLowerCase()
      .replace(/[\u064b-\u065f\u0670\u0640]/g, "")
      .replace(/[\u0622\u0623\u0625]/g, "\u0627")
      .replace(/\u0649/g, "\u064a")
      .replace(/\u0629/g, "\u0647")
      .replace(/[&+\/\\|:_\-–—•·▪●■□★☆►▶◆◇*#=~.,;()[\]{}"'`<>«»،؛؟?!]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return s;
  }
  var BULLET = /^\s*([-•*–—·▪●■□◦‣►▶✓✔➤➢○>+]|\u2022)\s*(?=\S)/;
  function isBullet(l) {
    return BULLET.test(l) && !/^\s*[-–—]\s*\d{4}/.test(l);
  }
  function stripBullet(l) {
    return l.replace(BULLET, "").trim();
  }
  var HAS_AR = /[\u0600-\u06ff]/;

  /* ---------- sections ---------- */
  var SECS = {
    summary: ["summary", "professional summary", "career summary", "profile", "professional profile", "personal profile", "about me", "about", "objective", "career objective", "personal statement", "executive summary", "ملخص", "الملخص", "ملخص مهني", "الملخص المهني", "نبذه", "نبذه عني", "نبذه شخصيه", "عني", "عن نفسي", "الهدف الوظيفي", "الهدف المهني", "الهدف", "الملف الشخصي", "ملف شخصي", "نبذه مختصره"],
    experience: ["experience", "work experience", "professional experience", "employment", "employment history", "work history", "career history", "relevant experience", "internships", "internship", "الخبرات", "الخبره", "الخبرات العمليه", "الخبره العمليه", "خبرات", "خبرات عمليه", "الخبرات المهنيه", "الخبره المهنيه", "الخبرات الوظيفيه", "التاريخ الوظيفي", "الوظائف", "خبره", "خبره عمليه", "سجل الخبرات", "خبرات العمل", "الخبرات العمل"],
    education: ["education", "academic background", "academic qualifications", "qualifications", "education and training", "education & qualifications", "academic", "التعليم", "المؤهلات", "المؤهلات العلميه", "المؤهل الدراسي", "المؤهل العلمي", "المؤهلات الدراسيه", "الخلفيه الاكاديميه", "التعليم والمؤهلات", "التحصيل الدراسي", "التحصيل العلمي", "الدراسه", "التعليم الاكاديمي", "المؤهلات الاكاديميه"],
    skills: ["skills", "technical skills", "key skills", "core skills", "core competencies", "competencies", "skills and tools", "tools", "technologies", "technical proficiencies", "skills summary", "soft skills", "hard skills", "المهارات", "مهارات", "المهارات التقنيه", "المهارات الشخصيه", "المهارات الاساسيه", "المهارات والادوات", "المهارات الفنيه", "المهارات المهنيه", "الكفاءات", "المهارات الرئيسيه", "المهارات والقدرات", "القدرات"],
    languages: ["languages", "language", "language skills", "اللغات", "لغات", "اللغه", "مهارات اللغه", "المهارات اللغويه"],
    certs: ["certifications", "certification", "certificates", "certificate", "courses", "training", "training courses", "licenses", "licenses and certifications", "certifications and courses", "courses and certifications", "professional development", "الشهادات", "شهادات", "الدورات", "الدورات التدريبيه", "دورات", "دورات تدريبيه", "التدريب", "الدورات والشهادات", "الشهادات والدورات", "الشهادات المهنيه", "الرخص", "الدورات والتدريب"],
    projects: ["projects", "personal projects", "selected projects", "academic projects", "key projects", "portfolio", "side projects", "المشاريع", "مشاريع", "المشروعات", "مشاريعي", "المشاريع الشخصيه", "المشاريع الاكاديميه", "اعمالي", "الاعمال"],
    other: ["references", "interests", "hobbies", "volunteer", "volunteering", "volunteer experience", "awards", "honors", "achievements", "publications", "personal information", "personal details", "personal data", "contact", "contact info", "contact information", "additional information", "activities", "extracurricular activities", "military service", "المراجع", "الهوايات", "الاهتمامات", "التطوع", "الاعمال التطوعيه", "الجوائز", "الانجازات", "الإنجازات", "المنشورات", "البيانات الشخصيه", "المعلومات الشخصيه", "بيانات شخصيه", "معلومات شخصيه", "معلومات الاتصال", "بيانات الاتصال", "للتواصل", "تواصل معي", "الانشطه", "الانشطه الطلابيه", "الخدمه العسكريه", "الموقف من التجنيد", "معلومات اضافيه", "اخرى", "اضافي", "نشاطات", "الهوايات والاهتمامات"],
  };
  var HEAD = Object.create(null),
    SECNAME = {};
  Object.keys(SECS).forEach(function (s) {
    SECS[s].forEach(function (h) {
      HEAD[key(h)] = s;
    });
  });
  /* words that may sit around a trigger word in a longer heading ("Work Experience & Internships") */
  var TRIG = {
    experience: /\b(experience|employment|internships?)\b|\u062e\u0628\u0631/,
    education: /\b(education|academic)\b|\u0627\u0644\u062a\u0639\u0644\u064a\u0645|\u0627\u0644\u0645\u0624\u0647\u0644/,
    skills: /\bskills\b|\bcompetenc|\u0645\u0647\u0627\u0631\u0627\u062a|\u0627\u0644\u0645\u0647\u0627\u0631\u0627\u062a/,
    languages: /\blanguages?\b|\u0644\u063a\u0627\u062a|\u0627\u0644\u0644\u063a\u0627\u062a/,
    certs: /\bcertific|\bcourses\b|\btraining\b|\blicenses?\b|\u0634\u0647\u0627\u062f|\u062f\u0648\u0631\u0627\u062a|\u0627\u0644\u062f\u0648\u0631\u0627\u062a/,
    projects: /\bprojects?\b|\u0645\u0634\u0627\u0631\u064a\u0639|\u0645\u0634\u0631\u0648\u0639\u0627\u062a/,
    summary: /\b(summary|profile|objective)\b|\u0645\u0644\u062e\u0635|\u0646\u0628\u0630/,
  };
  var GLUE = /^(and|&|of|the|my|&amp;|work|professional|technical|personal|academic|key|core|relevant|selected|additional|more|و|ال|والتدريب|المهنيه|المهني)$/;
  function headingOf(line) {
    var raw = line.trim();
    if (!raw || raw.length > 60 || isBullet(raw) && !/^[-•*]{1,3}\s*[A-Za-z\u0600-\u06ff]+[^.]*$/.test(raw)) return null;
    var inline = null;
    var m = /^([^:：]{2,40})[:：]\s*(.+)$/.exec(raw);
    var head = raw;
    if (m) {
      var k0 = key(m[1]);
      if (HEAD[k0] && /^(summary|skills|languages|certs|projects)$/.test(HEAD[k0]) && m[2].length < 400) {
        /* "Languages: JavaScript, Python" inside a skills list is a label, not the languages section */
        if (HEAD[k0] === "languages" && !LANG_NAMES.test(m[2])) return null;
        return { sec: HEAD[k0], inline: m[2] };
      }
    }
    head = raw.replace(/^[\s\-–—•*_=~#►▶◆◇■□|]+|[\s\-–—•*_=~#:：|]+$/g, "");
    var k = key(head);
    if (!k || k.length > 45) return null;
    if (HEAD[k]) return { sec: HEAD[k], inline: null };
    var words = k.split(" ");
    if (words.length > 5 || /\d/.test(k)) return null;
    if (/[.!?،]$/.test(head)) return null;
    for (var s in TRIG) {
      if (TRIG[s].test(k)) {
        var okw = words.every(function (w) {
          return TRIG[s].test(w) || GLUE.test(w) || Object.keys(TRIG).some(function (t) {
            return TRIG[t].test(w);
          });
        });
        if (okw) return { sec: s, inline: null };
      }
    }
    return null;
  }

  /* ---------- dates ---------- */
  var MONTHS_EN = "jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?";
  var MONTHS_AR = "\u064a\u0646\u0627\u064a\u0631|\u0641\u0628\u0631\u0627\u064a\u0631|\u0645\u0627\u0631\u0633|[\u0623\u0625\u0627]\u0628\u0631\u064a\u0644|\u0645\u0627\u064a\u0648|\u0645\u0627\u064a\u0647|\u064a\u0648\u0646\u064a\u0648|\u064a\u0648\u0646\u064a\u0647|\u064a\u0648\u0644\u064a\u0648|\u064a\u0648\u0644\u064a\u0647|[\u0623\u0627]\u063a\u0633\u0637\u0633|[\u0633]\u0628\u062a\u0645\u0628\u0631|[\u0623\u0627]\u0643\u062a\u0648\u0628\u0631|\u0646\u0648\u0641\u0645\u0628\u0631|\u062f\u064a\u0633\u0645\u0628\u0631|\u0643\u0627\u0646\u0648\u0646 \u0627\u0644\u062b\u0627\u0646\u064a|\u0634\u0628\u0627\u0637|\u0622\u0630\u0627\u0631|\u0646\u064a\u0633\u0627\u0646|\u0623\u064a\u0627\u0631|\u062d\u0632\u064a\u0631\u0627\u0646|\u062a\u0645\u0648\u0632|\u0622\u0628|\u0623\u064a\u0644\u0648\u0644|\u062a\u0634\u0631\u064a\u0646 \u0627\u0644\u0623\u0648\u0644|\u062a\u0634\u0631\u064a\u0646 \u0627\u0644\u062b\u0627\u0646\u064a|\u0643\u0627\u0646\u0648\u0646 \u0627\u0644\u0623\u0648\u0644";
  var YEAR = "(?:19|20)\\d\\d";
  var DTOK = "(?:(?:" + MONTHS_EN + ")\\.?,?\\s*" + YEAR + "|(?:" + MONTHS_AR + ")\\s*[\u060c,]?\\s*" + YEAR + "|(?:0?[1-9]|1[0-2])\\s*[\\/.\\-]\\s*" + YEAR + "|" + YEAR + "\\s*[\\/\\-.]\\s*(?:0?[1-9]|1[0-2])(?!\\d)|" + YEAR + ")";
  var PRESENT = "(?:present|current(?:ly)?|now|ongoing|today|till date|to date|date|\u0627\u0644\u0622\u0646|\u0627\u0644\u0627\u0646|\u0627\u0644\u062d\u0627\u0636\u0631|\u062d\u0627\u0644\u064a\u0627\u064b?|\u062d\u062a\u0649 \u0627\u0644\u0622\u0646|\u062d\u062a\u0649 \u0627\u0644\u0627\u0646|\u062d\u062a\u0649 \u0627\u0644\u064a\u0648\u0645|\u0645\u0633\u062a\u0645\u0631|\u0645\u0633\u062a\u0645\u0631\u0629|\u0644\u0644\u0622\u0646|\u0644\u0644\u0627\u0646|\u064a\u0639\u0645\u0644 \u062d\u0627\u0644\u064a\u0627)";
  var SEP = "\\s*(?:-|\u2013|\u2014|to|until|till|through|\u0625\u0644\u0649|\u0627\u0644\u0649|\u062d\u062a\u0649|\u0644\u063a\u0627\u064a\u0629|\\u2192|\\/)\\s*";
  var RANGE_RE = new RegExp("(?:(?:from|since|\u0645\u0646|\u0645\u0646\u0630)\\s+)?(" + DTOK + ")" + SEP + "(" + DTOK + "|" + PRESENT + ")(?![\\d])", "i");
  var SINGLE_RE = new RegExp("(?:^|[\\s(\\[,|\\-\u2013\u2014])(" + DTOK + ")(?=$|[\\s)\\],|.\\-\u2013\u2014])", "i");
  var PRESENT_RE = new RegExp("^" + PRESENT + "$", "i");
  var MON_ABBR = { jan: "Jan", feb: "Feb", mar: "Mar", apr: "Apr", may: "May", jun: "Jun", jul: "Jul", aug: "Aug", sep: "Sep", oct: "Oct", nov: "Nov", dec: "Dec" };
  function normTok(t) {
    t = one(digits(t), 30).replace(/\s*,\s*/g, " ").replace(/\.\s*/g, " ").trim();
    var m = /^([A-Za-z]{3,9})\s+((?:19|20)\d\d)$/.exec(t);
    if (m && MON_ABBR[m[1].slice(0, 3).toLowerCase()]) return MON_ABBR[m[1].slice(0, 3).toLowerCase()] + " " + m[2];
    return t.replace(/\s+/g, " ");
  }
  function yearOf(t) {
    var m = /((?:19|20)\d\d)/.exec(t || "");
    return m ? +m[1] : 0;
  }
  /* Returns {start,end,current,text(the matched date text)} or null */
  function findRange(line) {
    var L = digits(line);
    var m = RANGE_RE.exec(L);
    if (m) {
      var a = normTok(m[1]),
        b = m[2].trim(),
        cur = PRESENT_RE.test(b.replace(/\s+/g, " "));
      b = cur ? "" : normTok(b);
      /* right-to-left PDFs can return the two years in visual order: put the older one first */
      if (!cur && yearOf(a) && yearOf(b) && yearOf(a) > yearOf(b)) {
        var tmp = a;
        a = b;
        b = tmp;
      }
      return { start: a, end: b, current: cur, text: m[0], index: m.index };
    }
    return null;
  }
  function findSingle(line) {
    var L = digits(line);
    var m = SINGLE_RE.exec(L);
    if (m) return { start: "", end: normTok(m[1]), current: false, single: true, text: m[1], index: m.index + m[0].indexOf(m[1]) };
    return null;
  }
  function cutText(line, text) {
    var L = digits(line),
      i = L.indexOf(text);
    if (i < 0) return line;
    return (line.slice(0, i) + " " + line.slice(i + text.length)).replace(/\s*[(\[]\s*[)\]]/g, " ").replace(/\s+/g, " ");
  }
  function trimSep(s) {
    return s.replace(/^[\s|,\-–—:;·•،()[\]]+|[\s|,\-–—:;·•،([]+$/g, "").replace(/^\)|\($/g, "").trim();
  }

  /* ---------- contact info ---------- */
  var EMAIL_RE = /[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}/;
  var URL_RE = /(?:https?:\/\/|www\.)[^\s|,;<>()]+|(?:[a-z0-9\-]+\.)+(?:com|net|org|io|dev|me|co|info|app|site|eg|tech|ai)(?:\/[^\s|,;<>()]*)?/i;
  var LI_RE = /(?:https?:\/\/)?(?:[a-z]{2,3}\.)?linkedin\.com\/(?:in|pub|company)\/[^\s|,;<>()]+/i;
  var PHONE_RE = /(?:\+|00)?\d[\d\s().\-]{7,19}\d/;
  var LABELS = /^(e-?mail|email|mail|phone|tel|telephone|mobile|mob|cell|whatsapp|address|location|city|linkedin|website|web|portfolio|github|url|link|contact|\u0627\u0644\u0628\u0631\u064a\u062f(?: \u0627\u0644\u0627\u0644\u0643\u062a\u0631\u0648\u0646\u064a)?|\u0627\u064a\u0645\u064a\u0644|\u0627\u0644\u0647\u0627\u062a\u0641|\u0647\u0627\u062a\u0641|\u0627\u0644\u062c\u0648\u0627\u0644|\u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644|\u0645\u0648\u0628\u0627\u064a\u0644|\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641|\u0631\u0642\u0645 \u0627\u0644\u062a\u0644\u064a\u0641\u0648\u0646|\u0627\u0644\u0639\u0646\u0648\u0627\u0646|\u0627\u0644\u0645\u0648\u0642\u0639|\u0627\u0644\u0645\u062f\u064a\u0646\u0647|\u0645\u0643\u0627\u0646 \u0627\u0644\u0633\u0643\u0646|\u0627\u0644\u0645\u0648\u0642\u0639 \u0627\u0644\u0627\u0644\u0643\u062a\u0631\u0648\u0646\u064a|\u0644\u064a\u0646\u0643\u062f \u0627\u0646|\u0644\u064a\u0646\u0643\u062f\u0625\u0646)$/i;
  var LABEL_PREFIX = /^\s*(e-?mail|email|mail|phone|tel|telephone|mobile|mob|cell|whatsapp|address|location|city|linkedin|website|web|portfolio|github|url|link|\u0627\u0644\u0628\u0631\u064a\u062f(?: \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a| \u0627\u0644\u0627\u0644\u0643\u062a\u0631\u0648\u0646\u064a)?|\u0627\u064a\u0645\u064a\u0644|\u0625\u064a\u0645\u064a\u0644|\u0627\u0644\u0647\u0627\u062a\u0641|\u0647\u0627\u062a\u0641|\u0627\u0644\u062c\u0648\u0627\u0644|\u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644|\u0645\u0648\u0628\u0627\u064a\u0644|\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062a\u0641|\u0631\u0642\u0645 \u0627\u0644\u062a\u0644\u064a\u0641\u0648\u0646|\u0627\u0644\u0639\u0646\u0648\u0627\u0646|\u0627\u0644\u0645\u0648\u0642\u0639|\u0627\u0644\u0645\u062f\u064a\u0646\u0629|\u0645\u0643\u0627\u0646 \u0627\u0644\u0633\u0643\u0646)\s*[:：\-–]\s*/i;
  var PLACE = /\b(egypt|cairo|giza|alexandria|mansoura|tanta|assiut|asyut|luxor|aswan|ismailia|suez|sharm|hurghada|riyadh|jeddah|dubai|abu dhabi|doha|kuwait|amman|beirut|baghdad|london|new york|usa|uk|uae|saudi|city|street|st\.|road|governorate)\b|\u0645\u0635\u0631|\u0627\u0644\u0642\u0627\u0647\u0631\u0629|\u0627\u0644\u062c\u064a\u0632\u0629|\u0627\u0644\u0627\u0633\u0643\u0646\u062f\u0631\u064a\u0629|\u0627\u0644\u0625\u0633\u0643\u0646\u062f\u0631\u064a\u0629|\u0627\u0644\u0645\u0646\u0635\u0648\u0631\u0629|\u0637\u0646\u0637\u0627|\u0623\u0633\u064a\u0648\u0637|\u0627\u0644\u0631\u064a\u0627\u0636|\u062c\u062f\u0629|\u062f\u0628\u064a|\u0627\u0644\u0633\u0639\u0648\u062f\u064a\u0629|\u0645\u062d\u0627\u0641\u0638\u0629|\u0634\u0627\u0631\u0639|\u0645\u062f\u064a\u0646\u0629/i;

  function cleanPhone(s) {
    s = digits(s).replace(/[^\d+()\-\s.]/g, " ").replace(/\s+/g, " ").trim();
    return s.slice(0, 30);
  }
  function looksPhone(s) {
    var d = digits(s);
    var m = PHONE_RE.exec(d);
    if (!m) return null;
    var ds = m[0].replace(/\D/g, "");
    if (ds.length < 8 || ds.length > 15) return null;
    /* a date range like 2015 - 2019 is not a phone number */
    if (/^(?:19|20)\d\d\s*[-\u2013]\s*(?:(?:19|20)\d\d)$/.test(m[0].trim())) return null;
    if (/^(?:19|20)\d\d\D{1,3}(?:19|20)\d\d$/.test(m[0].trim())) return null;
    return cleanPhone(m[0]);
  }
  function httpsify(u) {
    u = u.replace(/[),.;]+$/, "");
    return u.replace(/^https?:\/\//i, "").replace(/^\/\//, "");
  }

  /* ---------- helpers for entries ---------- */
  var TITLE_WORDS = /\b(developer|engineer|manager|analyst|designer|specialist|lead|director|intern|consultant|accountant|officer|assistant|executive|coordinator|administrator|architect|technician|teacher|instructor|supervisor|representative|associate|scientist|researcher|programmer|tester|qa|writer|editor|nurse|pharmacist|doctor|sales|marketing|trainee|freelancer?|head|chief|vp|president|ceo|cto|cfo|agent|clerk|auditor|planner|buyer|driver|chef|photographer|owner|founder|co-?founder|moderator|operator)\b|\u0645\u0637\u0648\u0631|\u0645\u0647\u0646\u062f\u0633|\u0645\u062f\u064a\u0631|\u0645\u062d\u0644\u0644|\u0645\u0635\u0645\u0645|\u0623\u062e\u0635\u0627\u0626\u064a|\u0627\u062e\u0635\u0627\u0626\u064a|\u0645\u062d\u0627\u0633\u0628|\u0645\u0633\u0627\u0639\u062f|\u0645\u0646\u0633\u0642|\u0645\u0634\u0631\u0641|\u0645\u062f\u0631\u0633|\u0641\u0646\u064a|\u0627\u0633\u062a\u0634\u0627\u0631\u064a|\u0645\u062a\u062f\u0631\u0628|\u0642\u0627\u0626\u062f|\u0645\u0645\u062b\u0644|\u0645\u0628\u0631\u0645\u062c|\u0628\u0627\u062d\u062b|\u0645\u062d\u0631\u0631|\u0645\u0648\u0638\u0641|\u0645\u0633\u0624\u0648\u0644|\u0633\u0643\u0631\u062a\u064a\u0631|\u0635\u064a\u062f\u0644\u064a|\u0637\u0628\u064a\u0628|\u0645\u0645\u0631\u0636|\u0645\u0633\u0648\u0642|\u0628\u0627\u0626\u0639|\u0645\u0624\u0633\u0633/i;
  var COMPANY_WORDS = /\b(inc|ltd|llc|co|corp|corporation|company|group|technologies|technology|solutions|systems|studio|labs?|agency|bank|university|institute|college|school|hospital|clinic|ministry|authority|foundation|holding|industries|enterprises|services|software|consulting|partners|media|telecom|airlines|pharma)\b\.?|\u0634\u0631\u0643\u0629|\u0645\u0624\u0633\u0633\u0629|\u0645\u062c\u0645\u0648\u0639\u0629|\u0628\u0646\u0643|\u062c\u0627\u0645\u0639\u0629|\u0645\u0633\u062a\u0634\u0641\u0649|\u0648\u0632\u0627\u0631\u0629|\u0645\u0635\u0646\u0639|\u0645\u0643\u062a\u0628|\u0647\u064a\u0626\u0629|\u0645\u0631\u0643\u0632|\u0645\u062f\u0631\u0633\u0629/i;
  var SCHOOL_WORDS = /\b(university|college|institute|school|academy|faculty|polytechnic|campus)\b|\u062c\u0627\u0645\u0639\u0629|\u0643\u0644\u064a\u0629|\u0645\u0639\u0647\u062f|\u0645\u062f\u0631\u0633\u0629|\u0623\u0643\u0627\u062f\u064a\u0645\u064a\u0629|\u0627\u0643\u0627\u062f\u064a\u0645\u064a\u0629|\u062b\u0627\u0646\u0648\u064a\u0629/i;
  var DEGREE_WORDS = /\b(bachelor|b\.?\s?sc|bsc|b\.?a\.?|b\.?eng|b\.?com|master|m\.?\s?sc|msc|mba|m\.?a\.?|phd|ph\.d|doctorate|diploma|degree|associate|certificate|high school|secondary|thanaweya|major|bs|ba)\b|\u0628\u0643\u0627\u0644\u0648\u0631\u064a\u0648\u0633|\u0644\u064a\u0633\u0627\u0646\u0633|\u0645\u0627\u062c\u0633\u062a\u064a\u0631|\u062f\u0643\u062a\u0648\u0631\u0627\u0647|\u062f\u0628\u0644\u0648\u0645|\u062f\u0628\u0644\u0648\u0645\u0629|\u062b\u0627\u0646\u0648\u064a\u0629 \u0639\u0627\u0645\u0629|\u0634\u0647\u0627\u062f\u0629/i;

  function scoreTitle(s) {
    return (TITLE_WORDS.test(s) ? 2 : 0) - (COMPANY_WORDS.test(s) ? 1 : 0);
  }
  function scoreCompany(s) {
    return (COMPANY_WORDS.test(s) ? 2 : 0) - (TITLE_WORDS.test(s) ? 1 : 0);
  }
  function splitParts(line) {
    /* "A | B | C", "A - B", "A — B", "A at B", "A @ B" (first separator style that gives 2+ parts) */
    var seps = [/\s+[|\u00a6\u2502]\s+|\s*\|\s*/, /\s+[\u2013\u2014]\s+/, /\s+-\s+/, /\s+(?:at|@)\s+/i, /\s+\u0641\u064a\s+/, /\s*\u2022\s*|\s*\u00b7\s*/];
    for (var i = 0; i < seps.length; i++) {
      var p = line
        .split(seps[i])
        .map(function (x) {
          return trimSep(x);
        })
        .filter(Boolean);
      if (p.length >= 2) return p;
    }
    return [line];
  }
  function lastPlace(s) {
    /* "Company, Cairo, Egypt" -> {name:"Company", place:"Cairo, Egypt"} when the tail looks like a place */
    var parts = s.split(/\s*[,\u060c]\s*/);
    if (parts.length >= 2) {
      for (var i = 1; i < parts.length; i++) {
        var tail = parts.slice(i).join(", ");
        if (PLACE.test(tail) && !/\d{3,}/.test(tail)) return { name: parts.slice(0, i).join(", "), place: tail };
      }
    }
    return { name: s, place: "" };
  }

  /* ---------- section body parsers ---------- */
  function isShortHeaderLine(l) {
    if (isBullet(l)) return false;
    if (l.length > 130) return false;
    if (/[.؟!]$/.test(l) && l.length > 60) return false;
    return true;
  }
  function startsLower(l) {
    return /^[a-z]/.test(l);
  }
  function mergeDesc(lines) {
    /* bullets become "- text", wrapped lines are glued onto the previous line */
    var out = [],
      lastBullet = false;
    lines.forEach(function (l) {
      if (!l.trim()) {
        lastBullet = false;
        if (out.length && out[out.length - 1] !== "") out.push("");
        return;
      }
      if (isBullet(l)) {
        out.push("- " + stripBullet(l));
        lastBullet = true;
      } else if (out.length && out[out.length - 1] !== "" && (lastBullet || startsLower(l) || /[,\u060c\-]$/.test(out[out.length - 1])) && !/[.!?\u061f]$/.test(out[out.length - 1])) {
        out[out.length - 1] += " " + l.trim();
      } else if (out.length && lastBullet && startsLower(l)) {
        out[out.length - 1] += " " + l.trim();
      } else {
        out.push(l.trim());
        lastBullet = false;
      }
    });
    while (out.length && out[out.length - 1] === "") out.pop();
    return out.join("\n").replace(/\n{2,}/g, "\n");
  }

  /* Splits experience/education lines into entries. Returns [{head:[lines], dates, desc:[lines]}] */
  function splitEntries(lines) {
    var n = lines.length,
      dateIdx = [];
    lines.forEach(function (l, i) {
      if (!l.trim() || isBullet(l) && l.length > 90) return;
      if (l.length <= 140 && (findRange(l) || (findSingle(l) && l.length <= 80 && !isBullet(l)))) dateIdx.push(i);
    });
    /* single years inside long description lines are not entry dates: only keep range lines and short single-year lines */
    var entries = [];
    if (!dateIdx.length) {
      /* no dates: split on blank lines, otherwise one entry */
      var cur = [];
      var groups = [];
      lines.forEach(function (l) {
        if (!l.trim()) {
          if (cur.length) groups.push(cur);
          cur = [];
        } else cur.push(l);
      });
      if (cur.length) groups.push(cur);
      groups.forEach(function (g) {
        var head = [],
          j = 0;
        while (j < g.length && j < 3 && isShortHeaderLine(g[j])) head.push(g[j++]);
        entries.push({ head: head, dates: null, desc: g.slice(j) });
      });
      return entries;
    }
    /* decide where each entry starts */
    var firstTxt = 0;
    while (firstTxt < n && !lines[firstTxt].trim()) firstTxt++;
    var combined = dateIdx.filter(function (i) {
      var dd = findRange(lines[i]) || findSingle(lines[i]);
      return dd && trimSep(cutText(lines[i], dd.text)).length >= 3;
    });
    var allCombined = combined.length === dateIdx.length;
    var dateFirst = !allCombined && dateIdx[0] === firstTxt;
    /* date line sits first only when the entry's header lines come after it */
    var starts = [];
    if (dateFirst) {
      starts = dateIdx.slice();
    } else if (allCombined) {
      dateIdx.forEach(function (di, k) {
        var s0 = di,
          floor = k ? dateIdx[k - 1] + 1 : 0;
        var pl = s0 - 1 >= floor ? lines[s0 - 1] : "";
        if (pl.trim() && pl.length <= 80 && !isBullet(pl) && !startsLower(pl) && !/[.!?\u061f]$/.test(pl) && !findSingle(pl) && (s0 - 1 === firstTxt || TITLE_WORDS.test(pl) || DEGREE_WORDS.test(pl) || SCHOOL_WORDS.test(pl))) s0--;
        starts.push(s0);
      });
    } else {
      dateIdx.forEach(function (di, k) {
        var s = di,
          floor = k ? dateIdx[k - 1] + 1 : 0,
          up = 0;
        while (s - 1 >= floor && up < 3) {
          var p = lines[s - 1];
          if (!p.trim()) break;
          if (!isShortHeaderLine(p) || isBullet(p)) break;
          if (startsLower(p)) break;
          /* a line that ends a sentence belongs to the previous entry's text */
          if (/[.!?\u061f]$/.test(p) && p.length > 40) break;
          s--;
          up++;
        }
        starts.push(s);
      });
      /* the first entry may have lines above the first date that are not header lines (stray text): they stay unplaced */
    }
    starts.forEach(function (s, k) {
      var end = k + 1 < starts.length ? starts[k + 1] : n;
      var seg = lines.slice(s, end);
      var di = dateIdx[k] - s;
      var head = [],
        desc = [],
        dates = null,
        i = 0;
      /* header = leading short non-bullet lines (including the date line) */
      var hdrMax = dateFirst ? di + 1 + 3 : di + 1;
      if (allCombined) hdrMax = di + 2;
      while (i < seg.length && i < hdrMax + (dateFirst ? 0 : 0)) {
        var l = seg[i];
        if (!l.trim()) {
          i++;
          continue;
        }
        if (i !== di && (isBullet(l) || !isShortHeaderLine(l))) break;
        if (i > di && !dateFirst && !allCombined) break;
        if (i > di && allCombined && !(l.length <= 50 && !/[.!?\u061f]$/.test(l) && (PLACE.test(l) || SCHOOL_WORDS.test(l) || COMPANY_WORDS.test(l)))) break;
        if (i > di && dateFirst && (startsLower(l) || findRange(l))) break;
        head.push(l);
        i++;
      }
      desc = seg.slice(i);
      entries.push({ head: head, dates: null, desc: desc, dateLine: seg[di] });
    });
    return entries;
  }
  function countHeaderAbove() {
    return 0;
  }
  function dateInfo(entry) {
    var dl = entry.dateLine,
      d = null;
    if (dl) {
      d = findRange(dl);
      if (!d) d = findSingle(dl);
    }
    return d;
  }
  function headerParts(entry, d) {
    /* header lines without the date text; returns list of text segments (lines) */
    var out = [];
    entry.head.forEach(function (l) {
      var t = l;
      if (d && l === entry.dateLine) t = cutText(l, d.text);
      t = trimSep(t.replace(/\(\s*\d+\s*(?:years?|yrs?|months?|mos?|\u0633\u0646\u0629|\u0633\u0646\u0648\u0627\u062a|\u0634\u0647\u0631|\u0623\u0634\u0647\u0631)[^)]*\)/gi, " "));
      if (t) out.push(t);
    });
    return out;
  }
  function parseExperience(lines) {
    var out = [];
    splitEntries(lines).forEach(function (e) {
      var d = dateInfo(e),
        hp = headerParts(e, d),
        title = "",
        company = "",
        place = "";
      if (hp.length === 1) {
        var parts = splitParts(hp[0]);
        if (parts.length === 1 && /[,\u060c]/.test(parts[0])) {
          var cs = parts[0].split(/\s*[,\u060c]\s*/).filter(Boolean);
          if (cs.length >= 2 && (scoreTitle(cs[0]) > 0 || scoreCompany(cs[1]) > 0 || e.dateLine === hp[0] || true) && !(PLACE.test(cs[1]) && cs.length === 2)) parts = cs.length > 3 ? [cs[0], cs[1], cs.slice(2).join(", ")] : cs;
        }
        if (parts.length === 1) {
          var lp0 = lastPlace(parts[0]);
          if (scoreCompany(lp0.name) > scoreTitle(lp0.name)) company = lp0.name;
          else title = lp0.name;
          place = lp0.place;
        } else {
          var tp = classifyJob(parts);
          title = tp.title;
          company = tp.company;
          place = tp.place;
        }
      } else if (hp.length >= 2) {
        var p1 = splitParts(hp[0]),
          p2 = splitParts(hp[1]);
        if (p1.length >= 2 && p2.length === 1) {
          var c0 = classifyJob(p1);
          title = c0.title;
          company = c0.company;
          place = c0.place || p2[0];
        } else if (p1.length === 1 && p2.length >= 2) {
          var c1 = classifyJob(p2);
          title = p1[0];
          company = c1.company || c1.title;
          place = c1.place;
        } else {
          var a = hp[0],
            b = hp[1];
          var swap = scoreCompany(a) > scoreCompany(b) && scoreTitle(b) >= scoreTitle(a) && scoreCompany(a) > 0;
          title = swap ? b : a;
          var cb = lastPlace(swap ? a : b);
          company = cb.name;
          place = cb.place;
          if (!place && hp[2]) place = hp[2];
          else if (hp[2]) e.desc.unshift(hp[2]);
        }
        if (hp.length > 3) e.desc = hp.slice(3).concat(e.desc);
      }
      var desc = mergeDesc(e.desc);
      if (!title && !company && !desc && !d) return;
      out.push({
        title: one(title, 150),
        company: one(company, 150),
        place: one(place, 100),
        start: d ? (d.single ? d.end : d.start) : "",
        end: d && !d.single ? d.end : "",
        current: !!(d && d.current),
        desc: clean(desc, 5000),
      });
    });
    return out.slice(0, 60);
  }
  function classifyJob(parts) {
    /* parts from one line: title | company | place in either order */
    var title = "",
      company = "",
      place = "";
    var ps = parts.slice();
    /* a short trailing part that looks like a place goes to place */
    if (ps.length >= 3 && (PLACE.test(ps[ps.length - 1]) || /,/.test(ps[ps.length - 1]))) place = ps.pop();
    else if (ps.length >= 3) place = ps.pop();
    if (ps.length >= 2) {
      var a = ps[0],
        b = ps.slice(1).join(" - ");
      if (scoreCompany(a) > 0 && scoreCompany(a) > scoreCompany(b) && scoreTitle(b) > scoreTitle(a)) {
        company = a;
        title = b;
      } else {
        title = a;
        company = b;
      }
    } else title = ps[0] || "";
    if (!place) {
      var lp = lastPlace(company);
      company = lp.name;
      place = lp.place;
    }
    return { title: title, company: company, place: place };
  }
  function parseEducation(lines) {
    var out = [];
    splitEntries(lines).forEach(function (e) {
      var d = dateInfo(e),
        hp = headerParts(e, d),
        degree = "",
        school = "",
        place = "";
      var all = [];
      hp.forEach(function (l) {
        var ps = splitParts(l);
        if (ps.length === 1 && /,/.test(l)) ps = l.split(/\s*,\s*/).filter(Boolean);
        ps.forEach(function (p) {
          all.push(trimSep(p));
        });
      });
      var extra = [],
        unk = [];
      all.forEach(function (p) {
        var isS = SCHOOL_WORDS.test(p),
          isD = DEGREE_WORDS.test(p);
        if (isS && !school) school = p;
        else if (isD && !degree && !(isS && school)) degree = p;
        else if (PLACE.test(p) && p.length <= 40 && !place && !isS) place = p;
        else unk.push(p);
      });
      unk.forEach(function (p) {
        if (!degree) degree = p;
        else if (!school && !/^(gpa|grade|\u062a\u0642\u062f\u064a\u0631|\u0627\u0644\u0645\u0639\u062f\u0644|cgpa)/i.test(p)) school = p;
        else if (/^(gpa|grade|\u062a\u0642\u062f\u064a\u0631|\u0627\u0644\u0645\u0639\u062f\u0644|cgpa)/i.test(p)) extra.push(p);
        else degree += " - " + p;
      });
      if (school) {
        var lp = lastPlace(school);
        school = lp.name;
        if (!place) place = lp.place;
      }
      var descLines = extra.concat(e.desc);
      var desc = mergeDesc(descLines);
      if (!degree && !school && !desc && !d) return;
      out.push({
        degree: one(degree, 150),
        school: one(school, 150),
        place: one(place, 100),
        start: d ? (d.single ? "" : d.start) : "",
        end: d ? d.end : "",
        current: !!(d && d.current),
        desc: clean(desc, 1000),
      });
    });
    return out.slice(0, 30);
  }
  function parseSkills(lines) {
    var seen = Object.create(null),
      out = [];
    lines.forEach(function (l) {
      if (!l.trim()) return;
      var t = stripBullet(l);
      /* "Category: a, b, c" keeps only the items */
      var m = /^([^:：]{2,40})[:：]\s*(.+)$/.exec(t);
      if (m && !/https?:/i.test(t)) t = m[2];
      t.split(/\s*[,\u060c;\u061b|\u2022\u00b7\u25aa\u25cf]\s*|\s{3,}|\t+/).forEach(function (s) {
        s = s.replace(/[\u2605\u2606\u25cf\u25cb\u25a0\u25a1]+/g, "").replace(/\s*[-\u2013:]?\s*\d{1,3}\s*%$/, "").replace(/^[-\u2013\u2014\s]+/, "").trim();
        s = one(s, 100);
        if (!s || s.length < 2) return;
        var k = s.toLowerCase();
        if (seen[k] || out.length >= 80) return;
        seen[k] = 1;
        out.push(s);
      });
    });
    return out;
  }
  function parseLanguages(lines) {
    var out = [],
      seen = Object.create(null);
    var items = [];
    lines.forEach(function (l) {
      if (!l.trim()) return;
      var t = stripBullet(l);
      /* split on commas that are not inside brackets */
      var depth = 0,
        cur = "",
        parts = [];
      for (var i = 0; i < t.length; i++) {
        var c = t[i];
        if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
        if ((c === "," || c === "\u060c" || c === ";" || c === "|" || c === "\u2022") && !depth) {
          parts.push(cur);
          cur = "";
        } else cur += c;
      }
      parts.push(cur);
      parts.forEach(function (p) {
        if (p.trim()) items.push(p.trim());
      });
    });
    items.forEach(function (p) {
      var name = p,
        level = "";
      var m = /^([^:\uff1a(\[]+?)\s*[:\uff1a\u2013\u2014]\s*(.+)$/.exec(p) || /^(.+?)\s*[(\[]\s*(.+?)\s*[)\]]\s*$/.exec(p) || /^(.+?)\s+-\s+(.+)$/.exec(p);
      if (m) {
        name = m[1];
        level = m[2];
      } else {
        var m2 = /^([A-Za-z\u0600-\u06ff]+)\s+(native|fluent|advanced|intermediate|beginner|basic|good|very good|excellent|professional|proficient|mother tongue|\u0627\u0644\u0644\u063a\u0629 \u0627\u0644\u0623\u0645|\u0644\u063a\u0629 \u0627\u0645|\u0645\u062a\u0642\u0646|\u062c\u064a\u062f|\u062c\u064a\u062f \u062c\u062f\u0627|\u0645\u0645\u062a\u0627\u0632|\u0645\u0628\u062a\u062f\u0626|\u0645\u062a\u0648\u0633\u0637|\u0645\u062a\u0642\u062f\u0645)$/i.exec(p);
        if (m2) {
          name = m2[1];
          level = m2[2];
        }
      }
      name = one(name.replace(/[\u2605\u2606\u25cf\u25cb\u25a0\u25a1]+/g, ""), 60);
      level = one(level.replace(/[\u2605\u2606\u25cf\u25cb\u25a0\u25a1]+/g, ""), 60);
      if (!name || name.length > 40 || seen[name.toLowerCase()] || out.length >= 20) return;
      seen[name.toLowerCase()] = 1;
      out.push({ name: name, level: level });
    });
    return out;
  }
  function parseCerts(lines) {
    var out = [];
    var rows = [];
    lines.forEach(function (l) {
      if (!l.trim()) return;
      if (isBullet(l) || !rows.length) rows.push(stripBullet(l));
      else if (startsLower(l) || /[,\-\u2013\u2014]$/.test(rows[rows.length - 1])) rows[rows.length - 1] += " " + l.trim();
      else rows.push(l.trim());
    });
    rows.forEach(function (r) {
      var L = digits(r),
        year = "";
      var ym = /\b((?:19|20)\d\d)\b/.exec(L);
      if (ym) {
        year = ym[1];
        /* a range like 2019 - 2021 keeps the later year */
        var r2 = /((?:19|20)\d\d)\s*[-\u2013\u2014]\s*((?:19|20)\d\d)/.exec(L);
        if (r2) year = r2[2];
        L = L.replace(new RegExp("\\(?\\s*(?:" + MONTHS_EN + ")?\\.?\\s*" + YEAR + "(?:\\s*[-\\u2013\\u2014]\\s*" + YEAR + ")?\\s*\\)?", "i"), " ");
      }
      L = L.replace(/\(\s*[,\-\u2013]*\s*/g, "(").replace(/\s*[,\-\u2013]*\s*\)/g, ")").replace(/\(\)/g, " ");
      if ((L.match(/\(/g) || []).length > (L.match(/\)/g) || []).length) L += ")";
      L = trimSep(L.replace(/\s+/g, " "));
      if (!L) return;
      var parts = splitParts(L);
      var pm = parts.length >= 2 ? /^(.*?)\s*\((.+)\)$/.exec(parts[parts.length - 1]) : null;
      if (pm) {
        var nm0 = parts.slice(0, -1).concat(pm[1] ? [pm[1]] : []).join(" - ");
        parts = [nm0, trimSep(pm[2])];
      }
      var name = parts[0],
        issuer = parts.slice(1).join(", ");
      if (parts.length === 1) {
        var m = /^(.+?)\s+(?:from|by|\u0645\u0646|\u0644\u062f\u0649)\s+(.+)$/i.exec(L) || /^(.+?)\s*\((.+)\)\s*$/.exec(L);
        if (m) {
          name = m[1];
          issuer = m[2];
        } else {
          var cp = L.split(/\s*,\s*/);
          if (cp.length === 2) {
            name = cp[0];
            issuer = cp[1];
          }
        }
      }
      if (!name) return;
      out.push({ name: one(name, 150), issuer: one(issuer, 100), year: year });
    });
    return out.slice(0, 40);
  }
  function parseProjects(lines) {
    var out = [],
      cur = null;
    function push() {
      if (cur && (cur.name || cur.descLines.length)) {
        out.push({ name: cur.name, link: cur.link, descLines: cur.descLines });
      }
      cur = null;
    }
    lines.forEach(function (l) {
      if (!l.trim()) return;
      var t = l;
      var u = URL_RE.exec(t);
      var isHead = !isBullet(t) && t.length <= 90 && !/[.\u061f!]$/.test(t) && !startsLower(t) && (!cur || cur.descLines.length || !cur.name);
      if (isHead && cur && cur.descLines.length === 0 && cur.name) isHead = false;
      if (!cur || (isHead && cur.descLines.length)) {
        push();
        cur = { name: "", link: "", descLines: [] };
        if (isHead || !cur.name) {
          /* "Name - description" on one line */
          var parts = !isBullet(t) ? splitParts(t) : [t];
          var nameLine = parts[0];
          if (u) nameLine = trimSep(nameLine.replace(URL_RE, " "));
          cur.name = stripBullet(nameLine);
          if (u) cur.link = httpsify(u[0]);
          if (parts.length > 1) cur.descLines.push(parts.slice(1).join(" - ").replace(URL_RE, "").trim());
          return;
        }
      }
      if (u && !cur.link) {
        cur.link = httpsify(u[0]);
        var rest = trimSep(t.replace(/(?:link|url|demo|github|repo|\u0627\u0644\u0631\u0627\u0628\u0637)\s*[:\-]?\s*/i, "").replace(URL_RE, " "));
        if (rest) cur.descLines.push(isBullet(t) ? t : rest);
        return;
      }
      cur.descLines.push(t);
    });
    push();
    return out.slice(0, 30).map(function (p) {
      return { name: one(p.name, 150), link: one(p.link, 200), desc: clean(mergeDesc(p.descLines).replace(/\(\s*\)/g, ""), 5000) };
    });
  }

  /* ---------- header block ---------- */
  function parseHeader(lines, res) {
    var used = Object.create(null);
    var d = res.data;
    var leftovers = [];
    lines.forEach(function (l, i) {
      var raw = l.trim();
      if (!raw) return;
      var segs = raw.split(/\s*[|\u00a6\u2022\u00b7\u25aa\u25cf]\s*|\s{3,}|\t+/).filter(Boolean);
      var rest = [];
      segs.forEach(function (sg) {
        var s = sg.replace(LABEL_PREFIX, "").trim();
        var labeled = LABEL_PREFIX.test(sg);
        var em = EMAIL_RE.exec(s);
        if (em) {
          if (!d.email) d.email = one(em[0], 120);
          s = s.replace(em[0], " ").trim();
          if (!s || LABELS.test(key(s))) return;
        }
        var li = LI_RE.exec(s);
        if (li) {
          if (!d.linkedin) d.linkedin = one(httpsify(li[0]), 150);
          s = s.replace(li[0], " ").trim();
          if (!s || LABELS.test(key(s))) return;
        }
        var ph = looksPhone(s);
        if (ph && (labeled || s.replace(/[\d\s+().\-]/g, "").length <= 2 || s.length <= 24)) {
          if (!d.phone) d.phone = ph;
          return;
        }
        var ur = URL_RE.exec(s);
        if (ur && !/@/.test(ur[0]) && ur[0].length >= 6) {
          if (!d.website) d.website = one(httpsify(ur[0]), 200);
          var rem = s.replace(ur[0], " ").trim();
          if (!rem || LABELS.test(key(rem))) return;
          s = rem;
        }
        if (labeled || PLACE.test(s)) {
          if (!d.location && s.length <= 80 && (labeled || !isNameLike(s))) {
            d.location = one(s, 100);
            return;
          }
        }
        rest.push(s);
      });
      if (rest.length) leftovers.push({ i: i, text: rest.join(" | ") });
    });
    /* name = first leftover that looks like a person's name; job title = next short leftover */
    var nameIdx = -1;
    for (var k = 0; k < leftovers.length; k++) {
      var t = leftovers[k].text;
      if (isNameLike(t)) {
        d.fullName = one(t, 100);
        nameIdx = k;
        break;
      }
    }
    if (nameIdx < 0 && leftovers.length) {
      d.fullName = one(leftovers[0].text, 100);
      nameIdx = 0;
    }
    var unplaced = [];
    for (var q = 0; q < leftovers.length; q++) {
      if (q === nameIdx) continue;
      var tx = leftovers[q].text;
      if (!d.jobTitle && q > nameIdx && tx.length <= 90 && !/\d{4}/.test(tx) && tx.split(/\s+/).length <= 10) {
        d.jobTitle = one(tx, 150);
        continue;
      }
      if (!d.location && PLACE.test(tx) && tx.length <= 60) {
        d.location = one(tx, 100);
        continue;
      }
      unplaced.push(tx);
    }
    /* "Name | Title" or "Name - Title" in one line */
    if (d.fullName && !d.jobTitle) {
      var sp = d.fullName.split(/\s+[|\u2013\u2014-]\s+/);
      if (sp.length === 2 && isNameLike(sp[0])) {
        d.fullName = sp[0];
        d.jobTitle = one(sp[1], 150);
      }
    }
    return unplaced;
  }
  function isNameLike(s) {
    s = s.trim();
    if (!s || s.length > 60 || /[@\d]/.test(s) || /https?:|www\./i.test(s)) return false;
    if (/[:|,]/.test(s) && !/^[^,]+$/.test(s)) return false;
    var w = s.split(/\s+/);
    if (w.length < 1 || w.length > 5) return false;
    if (TITLE_WORDS.test(s) && w.length > 1) return false;
    if (/^(curriculum vitae|resume|cv|r\u00e9sum\u00e9|\u0627\u0644\u0633\u064a\u0631\u0629 \u0627\u0644\u0630\u0627\u062a\u064a\u0629|\u0633\u064a\u0631\u0629 \u0630\u0627\u062a\u064a\u0629|\u0633\u064a\u0631\u062a\u064a)$/i.test(key(s))) return false;
    return /^[A-Za-z\u0600-\u06ff.'\u2019\-\s]+$/.test(s);
  }

  /* ---------- main ---------- */
  function paragraph(lines) {
    /* summary text: join wrapped lines, keep blank-line paragraphs and bullets */
    var out = [],
      cur = "";
    lines.forEach(function (l) {
      if (!l.trim()) {
        if (cur) out.push(cur);
        cur = "";
        return;
      }
      if (isBullet(l)) {
        if (cur) out.push(cur);
        out.push("- " + stripBullet(l));
        cur = "";
        return;
      }
      cur = cur ? cur + " " + l.trim() : l.trim();
    });
    if (cur) out.push(cur);
    return out.join("\n");
  }
  /* ChatGPT-style text: markdown marks, emoji icons and rule lines are noise for the parser */
  function prep(text) {
    var out = [];
    String(text).split("\n").forEach(function (l) {
      if (/^\s*[-*_=~]{3,}\s*$/.test(l)) {
        out.push("");
        return;
      }
      l = l.replace(/^(\s*)[\u2713\u2714\u2705\u2611\u27a4\u27a2\u2192\u25ba\u25b6]\s*/, "$1- ");
      l = l.replace(/[\u{1F000}-\u{1FFFF}\u2600-\u26ff\u2700-\u27bf\ufe0f\u200d\u20e3]/gu, " ");
      l = l.replace(/^(\s*)[*+]\s+/, "$1- ");
      l = l.replace(/^\s{0,3}#{1,6}\s*/, "").replace(/^\s*>\s?/, "");
      l = l.replace(/!?\[([^\]]*)\]\(([^)\s]*)\)/g, function (m, a, b) {
        return /^mailto:/i.test(b) ? a : a + (b && a.indexOf(b.replace(/^https?:\/\//, "")) < 0 ? " " + b : "");
      });
      l = l.replace(/(\*\*|__)(.+?)\1/g, "$2").replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s).,;:])/g, "$1$2").replace(/(^|[\s(])_([^_\n]+)_(?=$|[\s).,;:])/g, "$1$2").replace(/`/g, "");
      l = l.replace(/\*{2,}/g, "").replace(/^\s*\*\s*$/, "");
      out.push(l.replace(/[ \t]+$/, ""));
    });
    return out.join("\n");
  }
  var LANG_NAMES = /\b(arabic|english|french|german|spanish|italian|turkish|russian|chinese|japanese|korean|hindi|urdu|portuguese|dutch|persian|farsi|hebrew)\b|\u0639\u0631\u0628\u064a|\u0627\u0644\u0639\u0631\u0628\u064a\u0629|\u0627\u0646\u062c\u0644\u064a\u0632\u064a|\u0627\u0644\u0625\u0646\u062c\u0644\u064a\u0632\u064a\u0629|\u0627\u0644\u0627\u0646\u062c\u0644\u064a\u0632\u064a\u0629|\u0641\u0631\u0646\u0633\u064a|\u0627\u0644\u0641\u0631\u0646\u0633\u064a\u0629|\u0623\u0644\u0645\u0627\u0646\u064a|\u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a\u0629|\u0627\u0644\u0625\u0633\u0628\u0627\u0646\u064a\u0629|\u0625\u064a\u0637\u0627\u0644\u064a|\u062a\u0631\u0643\u064a/i;
  function parse(text) {
    text = prep(digits(String(text || "")).replace(/\r\n?/g, "\n"));
    var res = {
      data: { fullName: "", jobTitle: "", email: "", phone: "", location: "", website: "", linkedin: "", summary: "", experience: [], education: [], skills: "", languages: [], certs: [], projects: [] },
      found: {},
      unplaced: [],
      warnings: [],
      lang: "en",
    };
    var lines = text.split("\n").map(function (l) {
      return l.replace(/\t+/g, "   ").replace(/\s+$/g, "").replace(/^\s{1,}/, function (m) {
        return m.length > 6 ? "  " : "";
      });
    });
    var sample = text.slice(0, 3000),
      nAr = (sample.match(/[\u0600-\u06ff]/g) || []).length,
      nLat = (sample.match(/[A-Za-z]/g) || []).length;
    res.lang = nAr > nLat ? "ar" : "en";
    /* sections */
    var secs = [],
      head = [],
      curS = null;
    lines.forEach(function (l) {
      var h = headingOf(l);
      if (h) {
        curS = { sec: h.sec, title: l.trim(), lines: [] };
        if (h.inline) curS.lines.push(h.inline);
        secs.push(curS);
      } else if (curS) curS.lines.push(l);
      else head.push(l);
    });
    if (!secs.length) res.warnings.push("noHeadings");
    var un = parseHeader(head.slice(0, 14), res);
    head.slice(14).forEach(function (l) {
      if (l.trim()) un.push(l.trim());
    });
    un.forEach(function (x) {
      res.unplaced.push({ heading: "", text: x });
    });
    var d = res.data;
    /* no heading found at all: keep the body as summary text so nothing is lost */
    if (!secs.length) {
      var body = head.slice(3).join("\n");
      d.summary = clean(paragraph(head.slice(3)), 5000);
    }
    var skillsLines = [],
      langLines = [];
    secs.forEach(function (s) {
      var L = s.lines;
      while (L.length && !L[0].trim()) L.shift();
      while (L.length && !L[L.length - 1].trim()) L.pop();
      if (!L.length) return;
      if (s.sec === "summary") d.summary = clean((d.summary ? d.summary + "\n" : "") + paragraph(L), 5000);
      else if (s.sec === "experience") d.experience = d.experience.concat(parseExperience(L));
      else if (s.sec === "education") d.education = d.education.concat(parseEducation(L));
      else if (s.sec === "skills") skillsLines = skillsLines.concat(L);
      else if (s.sec === "languages") langLines = langLines.concat(L);
      else if (s.sec === "certs") d.certs = d.certs.concat(parseCerts(L));
      else if (s.sec === "projects") d.projects = d.projects.concat(parseProjects(L));
      else {
        /* contact/personal info sections still carry useful fields */
        if (/contact|personal|\u0627\u062a\u0635\u0627\u0644|\u0634\u062e\u0635|\u062a\u0648\u0627\u0635\u0644/i.test(key(s.title))) {
          var sub = { data: d };
          var u2 = parseHeader(L, sub);
          u2.forEach(function (x) {
            res.unplaced.push({ heading: s.title.replace(/[:：]\s*$/, ""), text: x });
          });
        } else
          res.unplaced.push({
            heading: s.title.replace(/[:：]\s*$/, ""),
            text: L.filter(function (x) {
              return x.trim();
            })
              .map(stripBullet)
              .join("\n"),
          });
      }
    });
    d.skills = parseSkills(skillsLines).join("\n");
    d.languages = parseLanguages(langLines);
    /* fall back: email/phone anywhere in the text when the header had none */
    if (!d.email) {
      var em = EMAIL_RE.exec(text);
      if (em) d.email = one(em[0], 120);
    }
    if (!d.phone) {
      var near = text.split("\n").slice(0, 25).join("\n");
      var rx = /(?:\+|00)?\d[\d\s().\-]{7,19}\d/g,
        pm;
      while ((pm = rx.exec(near))) {
        var pp = looksPhone(pm[0]);
        if (pp) {
          d.phone = pp;
          break;
        }
      }
    }
    if (!d.linkedin) {
      var li = LI_RE.exec(text);
      if (li) d.linkedin = one(httpsify(li[0]), 150);
    }
    ["experience", "education", "languages", "certs", "projects"].forEach(function (k) {
      if (d[k].length) res.found[k] = d[k].length;
    });
    var skN = d.skills ? d.skills.split("\n").length : 0;
    if (skN) res.found.skills = skN;
    if (d.summary) res.found.summary = 1;
    ["fullName", "jobTitle", "email", "phone", "location", "website", "linkedin"].forEach(function (k) {
      if (d[k]) res.found[k] = 1;
    });
    if (!d.fullName) res.warnings.push("noName");
    if (!d.experience.length && !d.education.length && !skN) res.warnings.push("fewFields");
    res.any = Object.keys(res.found).length > 0;
    return res;
  }

  var api = { parse: parse, findRange: findRange, headingOf: headingOf, clean: clean };
  root.CVPARSE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
