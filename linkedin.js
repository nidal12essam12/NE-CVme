/* LinkedIn data-export import. Everything runs offline in the browser.
   Input: the CSV files from LinkedIn's "Get a copy of your data" export.
   Output: plain CV data (strings only). The app still runs it through sanitizeCv(). */
(function (root) {
  "use strict";

  /* ---------- text cleaning ---------- */
  /* Removes control characters, zero-width and bidi-override characters, and tags/markup. */
  function clean(s, max) {
    s = String(s == null ? "" : s);
    s = s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g, "");
    s = s.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "");
    s = s.replace(/<[^>]*>/g, " ");
    s = s.replace(/[ \t]+/g, " ").replace(/\r\n?/g, "\n");
    s = s.replace(/\n{3,}/g, "\n\n").trim();
    return max ? s.slice(0, max) : s;
  }
  function oneLine(s, max) {
    return clean(s, max).replace(/\s*\n\s*/g, " ");
  }

  /* ---------- CSV (RFC 4180: quotes, commas and line breaks inside quotes) ---------- */
  function parseCsv(text) {
    text = String(text || "").replace(/^\ufeff/, "");
    var rows = [],
      row = [],
      f = "",
      q = false,
      i = 0,
      n = text.length;
    while (i < n) {
      var c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') {
            f += '"';
            i += 2;
            continue;
          }
          q = false;
          i++;
          continue;
        }
        f += c;
        i++;
        continue;
      }
      if (c === '"') {
        q = true;
        i++;
      } else if (c === ",") {
        row.push(f);
        f = "";
        i++;
      } else if (c === "\r" || c === "\n") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(f);
        f = "";
        rows.push(row);
        row = [];
        i++;
      } else {
        f += c;
        i++;
      }
      if (rows.length > 20000) break;
    }
    if (f !== "" || row.length) {
      row.push(f);
      rows.push(row);
    }
    return rows.filter(function (r) {
      return r.some(function (x) {
        return String(x).trim() !== "";
      });
    });
  }

  /* Turns rows into objects keyed by lower-case header. Skips LinkedIn "Notes:" preambles
     by looking for the first row that contains one of the expected header names. */
  function table(text, expect) {
    var rows = parseCsv(text),
      h = -1;
    for (var i = 0; i < Math.min(rows.length, 12); i++) {
      var low = rows[i].map(function (x) {
        return String(x).trim().toLowerCase();
      });
      if (
        expect.some(function (e) {
          return low.indexOf(e) > -1;
        })
      ) {
        h = i;
        break;
      }
    }
    if (h < 0) return [];
    var head = rows[h].map(function (x) {
      return String(x).trim().toLowerCase();
    });
    return rows.slice(h + 1).map(function (r) {
      var o = Object.create(null); /* no prototype: a CSV header called __proto__ cannot do anything */
      head.forEach(function (k, j) {
        if (k) o[k] = r[j] == null ? "" : r[j];
      });
      return o;
    });
  }
  function pick(o, names) {
    for (var i = 0; i < names.length; i++)
      if (o[names[i]] != null && String(o[names[i]]).trim()) return o[names[i]];
    return "";
  }

  /* ---------- field mapping ---------- */
  function dateOut(s) {
    /* LinkedIn gives "Jan 2020" or "2020". Keep it short and plain. */
    s = oneLine(s, 20);
    var m = s.match(/^([A-Za-z]{3,9})\.?\s+((?:19|20)\d\d)$/);
    if (m) return m[1].slice(0, 3) + " " + m[2];
    m = s.match(/((?:19|20)\d\d)/);
    return m ? (s.length <= 12 ? s : m[1]) : "";
  }
  function bullets(desc) {
    var t = clean(desc, 5000);
    if (!t) return "";
    var lines = t
      .split("\n")
      .map(function (l) {
        return l.trim();
      })
      .filter(Boolean);
    var any = lines.some(function (l) {
      return /^[-•*–·▪●]\s*/.test(l);
    });
    if (!any) return lines.join("\n");
    return lines
      .map(function (l) {
        var m = l.match(/^[-•*–·▪●]\s*(.*)$/);
        return m ? "- " + m[1] : l;
      })
      .join("\n");
  }
  function webLink(s) {
    /* Websites column looks like "[PERSONAL:https://example.com],[OTHER:...]". Only https is kept. */
    var m = String(s || "").match(/https:\/\/[^\s\]\[,"'<>]+/i);
    return m ? m[0].slice(0, 200) : "";
  }

  var FILES = {
    profile: /(^|\/)profile\.csv$/i,
    positions: /(^|\/)positions\.csv$/i,
    education: /(^|\/)education\.csv$/i,
    skills: /(^|\/)skills\.csv$/i,
    languages: /(^|\/)languages\.csv$/i,
    certs: /(^|\/)certifications\.csv$/i,
    projects: /(^|\/)projects\.csv$/i,
    emails: /(^|\/)email addresses\.csv$/i,
    phones: /(^|\/)phonenumbers\.csv$/i,
  };
  function kindOf(name) {
    for (var k in FILES) if (FILES[k].test(name)) return k;
    return null;
  }

  /* files: {fileName: textContent}. Returns {data, found:{kind:count}, missing:[kinds]} */
  function build(files) {
    var by = Object.create(null);
    Object.keys(files).forEach(function (n) {
      var k = kindOf(n);
      if (k) by[k] = files[n];
    });
    var d = {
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
    var found = {};
    if (by.profile) {
      var p = table(by.profile, ["first name", "headline", "summary"])[0];
      if (p) {
        found.profile = 1;
        d.fullName = oneLine((pick(p, ["first name"]) + " " + pick(p, ["last name"])).trim(), 100);
        d.jobTitle = oneLine(pick(p, ["headline"]), 150);
        d.summary = clean(pick(p, ["summary"]), 5000);
        d.location = oneLine(pick(p, ["geo location", "address"]), 100);
        d.website = webLink(pick(p, ["websites"]));
      }
    }
    if (by.emails) {
      var er = table(by.emails, ["email address"]);
      var best =
        er.filter(function (r) {
          return /^yes$/i.test(String(r["primary"] || "").trim());
        })[0] || er[0];
      if (best) {
        var em = oneLine(pick(best, ["email address"]), 120);
        if (/^[^\s@<>"'`]+@[^\s@<>"'`]+\.[^\s@<>"'`]+$/.test(em)) {
          d.email = em;
          found.emails = 1;
        }
      }
    }
    if (by.phones) {
      var pr = table(by.phones, ["number"])[0];
      if (pr) {
        var ph = oneLine(pick(pr, ["number"]), 30);
        if (/^[0-9+()\-.\s]{5,30}$/.test(ph)) {
          d.phone = ph;
          found.phones = 1;
        }
      }
    }
    if (by.positions) {
      d.experience = table(by.positions, ["company name", "title"])
        .slice(0, 60)
        .map(function (r) {
          var fin = dateOut(pick(r, ["finished on"]));
          return {
            title: oneLine(pick(r, ["title"]), 150),
            company: oneLine(pick(r, ["company name"]), 150),
            place: oneLine(pick(r, ["location"]), 100),
            start: dateOut(pick(r, ["started on"])),
            end: fin,
            current: !fin,
            desc: bullets(pick(r, ["description"])),
          };
        })
        .filter(function (x) {
          return x.title || x.company;
        });
      found.positions = d.experience.length;
    }
    if (by.education) {
      d.education = table(by.education, ["school name", "degree name"])
        .slice(0, 30)
        .map(function (r) {
          var fin = dateOut(pick(r, ["end date"]));
          return {
            degree: oneLine(pick(r, ["degree name"]), 150),
            school: oneLine(pick(r, ["school name"]), 150),
            place: "",
            start: dateOut(pick(r, ["start date"])),
            end: fin,
            current: false,
            desc: oneLine(pick(r, ["notes"]), 500),
          };
        })
        .filter(function (x) {
          return x.degree || x.school;
        });
      found.education = d.education.length;
    }
    if (by.skills) {
      var seen = {},
        sk = [];
      table(by.skills, ["name"]).forEach(function (r) {
        var s = oneLine(pick(r, ["name"]), 80);
        if (s && !seen[s.toLowerCase()] && sk.length < 60) {
          seen[s.toLowerCase()] = 1;
          sk.push(s);
        }
      });
      d.skills = sk.join("\n");
      found.skills = sk.length;
    }
    if (by.languages) {
      d.languages = table(by.languages, ["name"])
        .slice(0, 20)
        .map(function (r) {
          return { name: oneLine(pick(r, ["name"]), 60), level: oneLine(pick(r, ["proficiency"]), 60) };
        })
        .filter(function (x) {
          return x.name;
        });
      found.languages = d.languages.length;
    }
    if (by.certs) {
      d.certs = table(by.certs, ["name"])
        .slice(0, 40)
        .map(function (r) {
          var y = dateOut(pick(r, ["started on"])).match(/(19|20)\d\d/);
          return {
            name: oneLine(pick(r, ["name"]), 150),
            issuer: oneLine(pick(r, ["authority"]), 100),
            year: y ? y[0] : "",
          };
        })
        .filter(function (x) {
          return x.name;
        });
      found.certs = d.certs.length;
    }
    if (by.projects) {
      d.projects = table(by.projects, ["title"])
        .slice(0, 30)
        .map(function (r) {
          return {
            name: oneLine(pick(r, ["title"]), 150),
            link: webLink(pick(r, ["url"])),
            desc: bullets(pick(r, ["description"])),
          };
        })
        .filter(function (x) {
          return x.name;
        });
      found.projects = d.projects.length;
    }
    return { data: d, found: found, any: Object.keys(found).length > 0 };
  }

  var api = { parseCsv: parseCsv, build: build, kindOf: kindOf, clean: clean };
  root.CVLI = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
