/* LinkedIn Kit: builds a Headline (max 220 characters) and an About section (max 2600 characters)
   from the CV data. Only facts that are already in the CV are used, nothing is invented. */
(function (root) {
  "use strict";
  var LIMITS = { headline: 220, about: 2600 };

  /* LinkedIn counts characters, not UTF-16 units, so emoji and Arabic count once. */
  function count(s) {
    return Array.from(String(s || "")).length;
  }
  function cut(s, max) {
    var a = Array.from(String(s || ""));
    if (a.length <= max) return a.join("");
    var t = a.slice(0, max - 1).join("");
    var sp = t.lastIndexOf(" ");
    if (sp > max * 0.6) t = t.slice(0, sp);
    return t.replace(/[\s,;:|·\-]+$/, "") + "…";
  }
  function skillList(d) {
    var seen = {},
      out = [];
    String(d.skills || "")
      .split(/[\n,؛;،]+/)
      .forEach(function (x) {
        x = x.trim();
        if (x && !seen[x.toLowerCase()]) {
          seen[x.toLowerCase()] = 1;
          out.push(x);
        }
      });
    return out;
  }
  function latestTitle(d) {
    if (d.jobTitle && d.jobTitle.trim()) return d.jobTitle.trim();
    var e = (d.experience || [])[0];
    return e && e.title ? e.title.trim() : "";
  }
  function headline(d, lang, max) {
    max = max || LIMITS.headline;
    var title = latestTitle(d),
      sk = skillList(d).slice(0, 6);
    var sep = " | ",
      dot = " · ";
    function make(n) {
      var tail = sk.slice(0, n).join(dot);
      return title && tail ? title + sep + tail : title || tail;
    }
    var out = "";
    for (var n = sk.length; n >= 0; n--) {
      out = make(n);
      if (count(out) <= max) return out;
    }
    return cut(out, max);
  }

  function topBullets(d, n) {
    var all = [];
    (d.experience || []).slice(0, 3).forEach(function (e, ei) {
      String(e.desc || "")
        .split(/\r?\n/)
        .forEach(function (l) {
          var m = l.match(/^\s*[-•*–]\s+(.*)$/);
          var t = (m ? m[1] : "").trim();
          if (t) all.push({ t: t, score: (/[0-9%]/.test(t) ? 10 : 0) - ei });
        });
    });
    all.sort(function (a, b) {
      return b.score - a.score;
    });
    return all.slice(0, n).map(function (x) {
      return x.t;
    });
  }

  var LAB = {
    en: { hi: "Highlights", sk: "Core skills", lg: "Languages" },
    ar: { hi: "أبرز الإنجازات", sk: "المهارات الأساسية", lg: "اللغات" },
  };
  function about(d, lang, max) {
    max = max || LIMITS.about;
    var L = LAB[lang === "ar" ? "ar" : "en"];
    var blocks = [];
    var sum = String(d.summary || "").trim();
    if (sum) blocks.push(sum);
    var hl = topBullets(d, 4);
    if (hl.length)
      blocks.push(
        L.hi +
          ":\n" +
          hl
            .map(function (x) {
              return "• " + x;
            })
            .join("\n"),
      );
    var sk = skillList(d).slice(0, 15);
    if (sk.length) blocks.push(L.sk + ": " + sk.join(" · "));
    var lg = (d.languages || [])
      .filter(function (x) {
        return x.name;
      })
      .map(function (x) {
        return x.name + (x.level ? " (" + x.level + ")" : "");
      });
    if (lg.length) blocks.push(L.lg + ": " + lg.join(" · "));
    var out = blocks.join("\n\n");
    while (count(out) > max && blocks.length > 1) {
      blocks.pop();
      out = blocks.join("\n\n");
    }
    return count(out) > max ? cut(out, max) : out;
  }

  var api = { LIMITS: LIMITS, count: count, headline: headline, about: about, skillList: skillList };
  root.CVKIT = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
