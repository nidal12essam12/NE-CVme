/* Offline text extraction for CV files: PDF, DOCX, ODT, RTF, HTML, MD, TXT and ZIP.
   No libraries, no network. Everything is read on the device and nothing is uploaded.
   Output of extract(): { text, kind, file, files:[{name,kind,chars}], warnings:[codes] }
   Hard limits everywhere so a hostile file cannot exhaust memory or hang the page. */
(function (root) {
  "use strict";
  var LIM = {
    file: 25 * 1024 * 1024, // one input file
    objects: 60000, // PDF objects scanned
    pages: 60, // PDF pages read
    stream: 20 * 1024 * 1024, // one decoded PDF stream
    totalDecoded: 60 * 1024 * 1024, // all decoded PDF streams together
    ops: 1500000, // content-stream tokens
    chars: 400000, // extracted text kept
    cmap: 40000, // CMap entries per font
    zipFiles: 12, // candidate CV files read from one ZIP
  };
  function fail(code) {
    var e = new Error(code);
    e.code = code;
    return e;
  }
  function u8(b) {
    return b instanceof Uint8Array ? b : new Uint8Array(b);
  }
  function latin1(bytes, from, to) {
    var out = [],
      CH = 8192;
    from = from || 0;
    to = to == null ? bytes.length : to;
    for (var i = from; i < to; i += CH) out.push(String.fromCharCode.apply(null, bytes.subarray(i, Math.min(to, i + CH))));
    return out.join("");
  }

  /* ---------- text decoding for plain files ---------- */
  function decodeText(bytes) {
    bytes = u8(bytes);
    if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes.subarray(2));
    if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes.subarray(2));
    if (bytes.length >= 4 && bytes[1] === 0 && bytes[3] === 0 && bytes[0] !== 0) return new TextDecoder("utf-16le").decode(bytes);
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch (e) {}
    /* not UTF-8: old Arabic files are usually windows-1256, everything else windows-1252 */
    var hi = 0,
      ar = 0;
    for (var i = 0; i < bytes.length && i < 200000; i++) {
      if (bytes[i] >= 0x80) {
        hi++;
        if (bytes[i] >= 0xc1 && bytes[i] <= 0xed) ar++;
      }
    }
    var enc = hi > 8 && ar / hi > 0.6 ? "windows-1256" : "windows-1252";
    try {
      return new TextDecoder(enc).decode(bytes);
    } catch (e2) {
      return latin1(bytes);
    }
  }

  /* ---------- XML helpers (DOCX / ODT), regex tokenizer so it also runs in Node ---------- */
  var ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  function unent(s) {
    return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, function (m, e) {
      if (e[0] === "#") {
        var c = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return c > 0 && c < 0x110000 ? String.fromCodePoint(c) : "";
      }
      return ENT[e.toLowerCase()] != null ? ENT[e.toLowerCase()] : m;
    });
  }
  function docxXml(xml) {
    var out = [],
      re = /<(\/?)([A-Za-z0-9_:.-]+)([^>]*?)(\/?)>|([^<]+)/g,
      m,
      skip = 0,
      inT = false,
      pBullet = false,
      pStart = 0,
      guard = 0,
      stack = [];
    var line = "";
    function endPara() {
      if (pBullet && line.trim() && !/^\s*[•\-–*▪●·]/.test(line)) line = "• " + line.replace(/^\s+/, "");
      out.push(line);
      line = "";
      pBullet = false;
    }
    while ((m = re.exec(xml)) && guard++ < 3000000) {
      if (m[5] != null) {
        if (inT && !skip) line += unent(m[5]);
        continue;
      }
      var close = m[1] === "/",
        name = m[2],
        selfc = m[4] === "/";
      if (name === "mc:Fallback") {
        if (close) skip = Math.max(0, skip - 1);
        else if (!selfc) skip++;
        continue;
      }
      if (name === "w:delText" || name === "w:instrText") continue;
      if (skip) continue;
      if (name === "w:t") {
        inT = !close && !selfc;
        continue;
      }
      if (close) {
        if (name === "w:p") endPara();
        else if (name === "w:tc") line += "\t";
        else if (name === "w:tr") {
          if (line) endPara();
        }
        continue;
      }
      if (name === "w:tab" || name === "w:ptab") line += "\t";
      else if (name === "w:br" || name === "w:cr") {
        if (!/w:type="page"/.test(m[3])) line += "\n";
      } else if (name === "w:numPr") pBullet = true;
      else if (name === "w:p" && !selfc) {
        line = line && /\S/.test(line) ? line : "";
        pBullet = false;
      } else if (name === "w:p" && selfc) out.push("");
    }
    return out.join("\n").replace(/\t+\n/g, "\n").replace(/[ \t]+\n/g, "\n");
  }
  function odtXml(xml) {
    var out = "",
      re = /<(\/?)([A-Za-z0-9_:.-]+)([^>]*?)(\/?)>|([^<]+)/g,
      m,
      guard = 0,
      liDepth = 0,
      fresh = false;
    while ((m = re.exec(xml)) && guard++ < 3000000) {
      if (m[5] != null) {
        out += unent(m[5]);
        continue;
      }
      var close = m[1] === "/",
        name = m[2];
      if (name === "text:list-item") {
        if (!close) {
          liDepth++;
          fresh = true;
        } else liDepth = Math.max(0, liDepth - 1);
      } else if (name === "text:p" || name === "text:h") {
        if (close) out += "\n";
        else if (fresh) {
          out += "• ";
          fresh = false;
        }
      } else if (!close && name === "text:line-break") out += "\n";
      else if (!close && name === "text:tab") out += "\t";
      else if (!close && name === "text:s") {
        var c = (m[3].match(/text:c="(\d+)"/) || [])[1];
        out += " ".repeat(Math.min(50, c ? +c : 1));
      } else if (close && (name === "table:table-cell" || name === "table:covered-table-cell")) out += "\t";
      else if (close && name === "table:table-row") out += "\n";
    }
    return out.replace(/\t+\n/g, "\n");
  }
  function htmlText(h) {
    h = String(h)
      .replace(/<(script|style|head|svg|template)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ");
    h = h.replace(/<li[^>]*>/gi, "\n• ").replace(/<(br|\/p|\/div|\/h[1-6]|\/tr|\/li|\/section|\/ul|\/ol|\/table)[^>]*>/gi, "\n");
    h = h.replace(/<\/t[dh]>/gi, "\t").replace(/<[^>]*>/g, " ");
    return unent(h);
  }
  function mdText(s) {
    return String(s)
      .replace(/^```.*$/gm, "")
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\(([^)]*)\)/g, function (m, a, b) {
        return /^mailto:|^tel:/i.test(b) ? a : a + (/^https?:/i.test(b) && a.indexOf(b) < 0 ? " " + b : "");
      })
      .replace(/^\s{0,3}#{1,6}\s*/gm, "")
      .replace(/(\*\*|__)(.*?)\1/g, "$2")
      .replace(/(^|[^*\w])\*(?!\s)([^*\n]+)\*(?=[^*\w]|$)/g, "$1$2")
      .replace(/^\s*[*+]\s+/gm, "- ")
      .replace(/^\s*[-*_]{3,}\s*$/gm, "");
  }
  /* ---------- RTF ---------- */
  function rtfText(s) {
    var out = "",
      i = 0,
      n = s.length,
      depth = 0,
      skipDepth = -1,
      uc = 1,
      stack = [],
      cp = (s.match(/\\ansicpg(\d+)/) || [])[1] || "1252",
      dec = null,
      pend = [];
    try {
      dec = new TextDecoder("windows-" + cp);
    } catch (e) {
      try {
        dec = new TextDecoder("windows-1252");
      } catch (e2) {}
    }
    function flush() {
      if (pend.length) {
        out += dec ? dec.decode(new Uint8Array(pend)) : String.fromCharCode.apply(null, pend);
        pend = [];
      }
    }
    var SKIP = /^(fonttbl|colortbl|stylesheet|info|pict|object|header|footer|footnote|themedata|colorschememapping|latentstyles|datastore|listtable|listoverridetable|rsidtbl|generator|xmlnstbl|fldinst|\*)$/;
    while (i < n && out.length < LIM.chars * 2) {
      var c = s[i];
      if (c === "{") {
        flush();
        stack.push(uc);
        depth++;
        i++;
        if (s[i] === "\\" && s[i + 1] === "*") {
          if (skipDepth < 0) skipDepth = depth;
        }
      } else if (c === "}") {
        flush();
        if (depth === skipDepth) skipDepth = -1;
        depth--;
        uc = stack.pop() || 1;
        i++;
      } else if (c === "\\") {
        var nx = s[i + 1];
        if (nx === "'") {
          var hx = parseInt(s.substr(i + 2, 2), 16);
          if (skipDepth < 0 && !isNaN(hx)) pend.push(hx);
          i += 4;
          continue;
        }
        flush();
        if (nx === "\\" || nx === "{" || nx === "}") {
          if (skipDepth < 0) out += nx;
          i += 2;
          continue;
        }
        var m = /^\\([a-zA-Z]+)(-?\d+)? ?/.exec(s.substr(i, 40));
        if (!m) {
          i += 2;
          continue;
        }
        i += m[0].length;
        var w = m[1],
          arg = m[2] == null ? null : parseInt(m[2], 10);
        if (SKIP.test(w) && skipDepth < 0 && w !== "*") skipDepth = depth;
        if (skipDepth >= 0) continue;
        if (w === "par" || w === "line" || w === "row" || w === "sect") out += "\n";
        else if (w === "tab" || w === "cell") out += "\t";
        else if (w === "u" && arg != null) {
          out += String.fromCharCode(arg < 0 ? arg + 65536 : arg);
          i += uc; /* skip the ASCII fallback characters */
        } else if (w === "uc" && arg != null) uc = arg;
        else if (w === "bullet") out += "•";
        else if (w === "endash" || w === "emdash") out += "-";
      } else {
        if (skipDepth < 0 && c !== "\r" && c !== "\n") {
          flush();
          out += c;
        }
        i++;
      }
    }
    flush();
    return out;
  }

  /* ---------- PDF ---------- */
  var NAME_UNI = {
    space: " ", exclam: "!", quotedbl: '"', numbersign: "#", dollar: "$", percent: "%", ampersand: "&", quotesingle: "'", quoteright: "\u2019", quoteleft: "\u2018",
    parenleft: "(", parenright: ")", asterisk: "*", plus: "+", comma: ",", hyphen: "-", minus: "-", period: ".", slash: "/", colon: ":", semicolon: ";",
    less: "<", equal: "=", greater: ">", question: "?", at: "@", bracketleft: "[", backslash: "\\", bracketright: "]", underscore: "_", grave: "`",
    braceleft: "{", bar: "|", braceright: "}", asciitilde: "~", bullet: "\u2022", endash: "\u2013", emdash: "\u2014", fi: "fi", fl: "fl", ff: "ff", ffi: "ffi", ffl: "ffl",
    zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", periodcentered: "\u00b7", ellipsis: "\u2026",
    quotedblleft: "\u201c", quotedblright: "\u201d", copyright: "\u00a9", registered: "\u00ae", degree: "\u00b0", eacute: "\u00e9", egrave: "\u00e8", agrave: "\u00e0",
    aacute: "\u00e1", ntilde: "\u00f1", udieresis: "\u00fc", odieresis: "\u00f6", adieresis: "\u00e4", germandbls: "\u00df", ccedilla: "\u00e7", Euro: "\u20ac", nbspace: " ",
  };
  function glyphToUni(g) {
    if (!g) return "";
    if (NAME_UNI[g] != null) return NAME_UNI[g];
    var m = /^uni([0-9A-Fa-f]{4})/.exec(g) || /^u([0-9A-Fa-f]{4,6})$/.exec(g);
    if (m) return String.fromCodePoint(parseInt(m[1], 16));
    if (/^[A-Za-z]$/.test(g)) return g;
    if (/^[A-Za-z]+$/.test(g) && g.length > 1 && /^(ae|oe|AE|OE)$/.test(g)) return g;
    return "";
  }
  var WIN1252_HI = "\u20ac\u0081\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u008d\u017d\u008f\u0090\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u009d\u017e\u0178";
  function winAnsi(c) {
    if (c >= 0x80 && c <= 0x9f) return WIN1252_HI[c - 0x80];
    return String.fromCharCode(c);
  }

  /* tiny PDF object tokenizer */
  function isWs(c) {
    return c === 32 || c === 10 || c === 13 || c === 9 || c === 12 || c === 0;
  }
  function isDelim(c) {
    return c === 40 || c === 41 || c === 60 || c === 62 || c === 91 || c === 93 || c === 123 || c === 125 || c === 47 || c === 37;
  }
  /* Reads one value from string s at pos. Returns [value, newPos].
     Values: number, {n:"Name"}, {ref:[num]}, string (as {s:"..."}), array, object (map), bool/null as JS, operator {op:"Tj"} */
  function readVal(s, p, depth) {
    depth = depth || 0;
    var n = s.length;
    for (;;) {
      while (p < n && isWs(s.charCodeAt(p))) p++;
      if (s[p] === "%") {
        while (p < n && s[p] !== "\n" && s[p] !== "\r") p++;
        continue;
      }
      break;
    }
    if (p >= n) return [undefined, p];
    var c = s[p];
    if (depth > 40) throw fail("bad-pdf");
    if (c === "/") {
      var q = p + 1,
        nm = "";
      while (q < n && !isWs(s.charCodeAt(q)) && !isDelim(s.charCodeAt(q))) {
        if (s[q] === "#" && /^[0-9A-Fa-f]{2}$/.test(s.substr(q + 1, 2))) {
          nm += String.fromCharCode(parseInt(s.substr(q + 1, 2), 16));
          q += 3;
        } else nm += s[q++];
      }
      return [{ n: nm }, q];
    }
    if (c === "(") {
      var d = 1,
        o = [];
      p++;
      while (p < n && d > 0) {
        var ch = s[p];
        if (ch === "\\") {
          var e = s[p + 1];
          if (e === "n") o.push("\n"), (p += 2);
          else if (e === "r") o.push("\r"), (p += 2);
          else if (e === "t") o.push("\t"), (p += 2);
          else if (e === "b") o.push("\b"), (p += 2);
          else if (e === "f") o.push("\f"), (p += 2);
          else if (e >= "0" && e <= "7") {
            var oc = /^[0-7]{1,3}/.exec(s.substr(p + 1, 3))[0];
            o.push(String.fromCharCode(parseInt(oc, 8) & 255));
            p += 1 + oc.length;
          } else if (e === "\r") p += s[p + 2] === "\n" ? 3 : 2;
          else if (e === "\n") p += 2;
          else {
            o.push(e || "");
            p += 2;
          }
          continue;
        }
        if (ch === "(") d++;
        else if (ch === ")") {
          d--;
          if (d === 0) {
            p++;
            break;
          }
        }
        o.push(ch);
        p++;
      }
      return [{ s: o.join("") }, p];
    }
    if (c === "<" && s[p + 1] === "<") {
      p += 2;
      var obj = Object.create(null);
      for (;;) {
        var k = readVal(s, p, depth + 1);
        p = k[1];
        if (k[0] === undefined) break;
        if (k[0] && k[0].op === ">>") break;
        if (!k[0] || k[0].n == null) continue;
        var v = readVal(s, p, depth + 1);
        p = v[1];
        if (v[0] && v[0].op === ">>") break;
        obj[k[0].n] = v[0];
      }
      return [obj, p];
    }
    if (c === ">" && s[p + 1] === ">") return [{ op: ">>" }, p + 2];
    if (c === "<") {
      var e2 = s.indexOf(">", p);
      if (e2 < 0) e2 = n;
      var hx = s.slice(p + 1, e2).replace(/[^0-9A-Fa-f]/g, "");
      if (hx.length % 2) hx += "0";
      var o2 = [];
      for (var i = 0; i < hx.length; i += 2) o2.push(String.fromCharCode(parseInt(hx.substr(i, 2), 16)));
      return [{ s: o2.join("") }, e2 + 1];
    }
    if (c === "[") {
      p++;
      var arr = [];
      for (;;) {
        var x = readVal(s, p, depth + 1);
        p = x[1];
        if (x[0] === undefined) break;
        if (x[0] && x[0].op === "]") break;
        arr.push(x[0]);
        if (arr.length > 200000) throw fail("bad-pdf");
      }
      return [arr, p];
    }
    if (c === "]") return [{ op: "]" }, p + 1];
    if (c === "{" || c === "}" || c === ")") return [{ op: c }, p + 1];
    var q2 = p;
    while (q2 < n && !isWs(s.charCodeAt(q2)) && !isDelim(s.charCodeAt(q2))) q2++;
    var tok = s.slice(p, q2);
    if (!tok) return [{ op: s[p] }, p + 1];
    if (/^[+-]?(\d+\.?\d*|\.\d+)$/.test(tok)) {
      var num = parseFloat(tok);
      /* indirect reference "N G R" */
      if (/^\d+$/.test(tok)) {
        var m = /^\s+(\d+)\s+R(?![A-Za-z0-9])/.exec(s.substr(q2, 24));
        if (m) return [{ ref: num }, q2 + m[0].length];
      }
      return [num, q2];
    }
    if (tok === "true") return [true, q2];
    if (tok === "false") return [false, q2];
    if (tok === "null") return [null, q2];
    return [{ op: tok }, q2];
  }

  async function inflate(bytes, cap, state) {
    if (typeof DecompressionStream !== "function") throw fail("no-decompress");
    var ds = new DecompressionStream("deflate");
    var writer = ds.writable.getWriter(),
      reader = ds.readable.getReader();
    writer.write(bytes).then(
      function () {
        return writer.close();
      },
      function () {}
    );
    var chunks = [],
      total = 0;
    try {
      for (;;) {
        var r = await reader.read();
        if (r.done) break;
        total += r.value.length;
        if (total > cap) {
          try {
            await reader.cancel();
          } catch (e) {}
          break;
        }
        chunks.push(r.value);
      }
    } catch (e2) {
      /* damaged tail: keep what we have */
    }
    if (state) {
      state.decoded += total;
      if (state.decoded > LIM.totalDecoded) throw fail("too-big");
    }
    var out = new Uint8Array(chunks.reduce(function (a, c) {
      return a + c.length;
    }, 0)),
      p = 0;
    chunks.forEach(function (c) {
      out.set(c, p);
      p += c.length;
    });
    return out;
  }
  function a85(str) {
    var out = [],
      grp = [];
    str = str.replace(/^\s*<~/, "").replace(/~>[\s\S]*$/, "");
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (isWs(c)) continue;
      if (c === 122 && !grp.length) {
        out.push(0, 0, 0, 0);
        continue;
      }
      grp.push(c - 33);
      if (grp.length === 5) {
        var v = grp.reduce(function (a, b) {
          return a * 85 + b;
        }, 0);
        out.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
        grp = [];
      }
    }
    if (grp.length > 1) {
      var k = grp.length;
      while (grp.length < 5) grp.push(84);
      var v2 = grp.reduce(function (a, b) {
        return a * 85 + b;
      }, 0);
      var bs = [(v2 >>> 24) & 255, (v2 >>> 16) & 255, (v2 >>> 8) & 255, v2 & 255];
      out = out.concat(bs.slice(0, k - 1));
    }
    return new Uint8Array(out);
  }
  function ahx(str) {
    var h = str.replace(/>[\s\S]*$/, "").replace(/[^0-9A-Fa-f]/g, "");
    if (h.length % 2) h += "0";
    var o = new Uint8Array(h.length / 2);
    for (var i = 0; i < o.length; i++) o[i] = parseInt(h.substr(i * 2, 2), 16);
    return o;
  }
  function pngPredict(data, cols, bpp) {
    var rowLen = cols * bpp,
      rows = Math.floor(data.length / (rowLen + 1)),
      out = new Uint8Array(rows * rowLen),
      prev = new Uint8Array(rowLen);
    for (var r = 0; r < rows; r++) {
      var f = data[r * (rowLen + 1)],
        src = r * (rowLen + 1) + 1,
        dst = r * rowLen;
      for (var i = 0; i < rowLen; i++) {
        var x = data[src + i],
          a = i >= bpp ? out[dst + i - bpp] : 0,
          b = prev[i],
          c = i >= bpp ? prev[i - bpp] : 0,
          v;
        if (f === 0) v = x;
        else if (f === 1) v = x + a;
        else if (f === 2) v = x + b;
        else if (f === 3) v = x + ((a + b) >> 1);
        else {
          var pp = a + b - c,
            pa = Math.abs(pp - a),
            pb = Math.abs(pp - b),
            pc = Math.abs(pp - c);
          v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
        }
        out[dst + i] = v & 255;
      }
      prev = out.subarray(dst, dst + rowLen);
    }
    return out;
  }

  /* CMap parser: ToUnicode -> {map:{code:string}, bytes:1|2} */
  function hexUni(h) {
    var o = "";
    for (var i = 0; i + 3 < h.length + 1; i += 4) {
      var u = parseInt(h.substr(i, 4), 16);
      if (isNaN(u)) break;
      /* surrogate pairs fall out naturally because we join UTF-16 units */
      o += String.fromCharCode(u);
    }
    if (h.length === 2) o = String.fromCharCode(parseInt(h, 16));
    return o;
  }
  function parseCMap(text) {
    var map = Object.create(null),
      count = 0,
      bytes = 0;
    var cs = /begincodespacerange([\s\S]*?)endcodespacerange/g,
      m;
    while ((m = cs.exec(text))) {
      var hs = m[1].match(/<([0-9A-Fa-f]+)>/g) || [];
      if (hs.length) bytes = Math.max(bytes, (hs[0].length - 2) / 2);
    }
    var bc = /beginbfchar([\s\S]*?)endbfchar/g;
    while ((m = bc.exec(text))) {
      var re = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>/g,
        x;
      while ((x = re.exec(m[1])) && count++ < LIM.cmap) map[parseInt(x[1], 16)] = hexUni(x[2]);
    }
    var br = /beginbfrange([\s\S]*?)endbfrange/g;
    while ((m = br.exec(text))) {
      var re2 = /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(\[[^\]]*\]|<[0-9A-Fa-f]*>)/g,
        y;
      while ((y = re2.exec(m[1])) && count < LIM.cmap) {
        var lo = parseInt(y[1], 16),
          hi = Math.min(parseInt(y[2], 16), lo + 65535);
        if (y[3][0] === "[") {
          var items = y[3].match(/<([0-9A-Fa-f]*)>/g) || [];
          for (var k = 0; k < items.length && lo + k <= hi; k++) {
            map[lo + k] = hexUni(items[k].slice(1, -1));
            count++;
          }
        } else {
          var base = y[3].slice(1, -1);
          for (var c2 = lo; c2 <= hi && count < LIM.cmap; c2++, count++) {
            var u = parseInt(base.slice(-4), 16) + (c2 - lo);
            map[c2] = hexUni(base.slice(0, -4)) + String.fromCharCode(u);
          }
        }
      }
    }
    return { map: map, bytes: bytes };
  }

  async function pdfText(bytes0) {
    var bytes = u8(bytes0);
    if (bytes.length > LIM.file) throw fail("too-big");
    var head = latin1(bytes, 0, Math.min(bytes.length, 1024));
    if (head.indexOf("%PDF-") < 0) throw fail("bad-pdf");
    var S = latin1(bytes);
    var state = { decoded: 0 };
    var objs = Object.create(null),
      warnings = [];
    /* 1. scan every "N G obj" ... "endobj" */
    var re = /(\d{1,9})\s+(\d{1,5})\s+obj\b/g,
      m,
      count = 0,
      starts = [];
    while ((m = re.exec(S))) {
      if (++count > LIM.objects) throw fail("too-big");
      starts.push([+m[1], m.index + m[0].length]);
    }
    for (var si = 0; si < starts.length; si++) {
      var num = starts[si][0],
        bodyStart = starts[si][1];
      var limit = si + 1 < starts.length ? starts[si + 1][1] : S.length;
      var v;
      try {
        v = readVal(S, bodyStart);
      } catch (e) {
        continue;
      }
      var o = { v: v[0], stream: null };
      if (o.v && typeof o.v === "object" && !Array.isArray(o.v) && o.v.n == null && o.v.ref == null && o.v.s == null && o.v.op == null) {
        var sp = v[1];
        while (sp < limit && isWs(S.charCodeAt(sp))) sp++;
        if (S.substr(sp, 6) === "stream") {
          sp += 6;
          if (S[sp] === "\r") sp++;
          if (S[sp] === "\n") sp++;
          var len = o.v.Length,
            end = -1;
          if (typeof len === "number" && len >= 0 && sp + len <= S.length && /^\s*endstream/.test(S.substr(sp + len, 20))) end = sp + len;
          else {
            end = S.indexOf("endstream", sp);
            if (end < 0) end = Math.min(limit, S.length);
            else {
              if (S[end - 1] === "\n") end--;
              if (S[end - 1] === "\r") end--;
            }
          }
          o.stream = [sp, end];
        }
      }
      objs[num] = o;
    }
    function get(x) {
      var g = 0;
      while (x && typeof x === "object" && x.ref != null && g++ < 20) x = objs[x.ref] ? objs[x.ref].v : undefined;
      return x;
    }
    function dictOf(x) {
      x = get(x);
      return x && typeof x === "object" && !Array.isArray(x) && x.n == null && x.s == null ? x : null;
    }
    function nameOf(x) {
      x = get(x);
      return x && x.n != null ? x.n : null;
    }
    var streamCache = Object.create(null);
    async function decode(num) {
      if (streamCache[num]) return streamCache[num];
      var o = objs[num];
      if (!o || !o.stream) return null;
      var d = dictOf(o.v),
        data = bytes.subarray(o.stream[0], o.stream[1]),
        f = get(d.Filter),
        parms = get(d.DecodeParms);
      var fl = Array.isArray(f) ? f.map(get) : f ? [f] : [];
      var pl = Array.isArray(parms) ? parms.map(get) : parms ? [parms] : [];
      for (var i = 0; i < fl.length; i++) {
        var fn = fl[i] && fl[i].n;
        if (fn === "FlateDecode" || fn === "Fl") {
          data = await inflate(data, LIM.stream, state);
          var pr = dictOf(pl[i]);
          if (pr && get(pr.Predictor) >= 10) data = pngPredict(data, get(pr.Columns) || 1, Math.max(1, Math.ceil(((get(pr.Colors) || 1) * (get(pr.BitsPerComponent) || 8)) / 8)));
        } else if (fn === "ASCII85Decode" || fn === "A85") data = a85(latin1(data));
        else if (fn === "ASCIIHexDecode" || fn === "AHx") data = ahx(latin1(data));
        else {
          streamCache[num] = null;
          return null; /* LZW, DCT, CCITT... */
        }
      }
      streamCache[num] = data;
      return data;
    }
    /* 2. encryption check, object streams */
    if (/\/Encrypt\s+(\d+\s+\d+\s+R|<<)/.test(S)) throw fail("encrypted");
    var nums = Object.keys(objs);
    for (var ni = 0; ni < nums.length; ni++) {
      var ob = objs[nums[ni]],
        dd = dictOf(ob.v);
      if (dd && nameOf(dd.Type) === "ObjStm" && ob.stream) {
        var dat = await decode(+nums[ni]);
        if (!dat) continue;
        var txt = latin1(dat),
          N = get(dd.N) | 0,
          First = get(dd.First) | 0,
          hdr = txt.slice(0, First).trim().split(/\s+/).map(Number);
        for (var k = 0; k < N && k < 20000; k++) {
          var onum = hdr[k * 2],
            off = hdr[k * 2 + 1];
          if (isNaN(onum) || isNaN(off) || objs[onum]) continue;
          try {
            objs[onum] = { v: readVal(txt, First + off)[0], stream: null };
          } catch (e) {}
        }
      }
    }
    /* 3. page list */
    var pages = [];
    var root = null,
      tr = /trailer\s*(<<[\s\S]*?>>)\s*(startxref|%%EOF|$)/g,
      tm;
    while ((tm = tr.exec(S))) {
      try {
        var td = readVal(tm[1], 0)[0];
        if (td && td.Root) root = td.Root;
      } catch (e) {}
    }
    if (!root)
      nums.forEach(function (k) {
        var d = dictOf(objs[k].v);
        if (d && d.Root && nameOf(d.Type) === "XRef") root = d.Root;
      });
    function walk(node, inh, depth) {
      var d = dictOf(node);
      if (!d || depth > 30 || pages.length >= LIM.pages) return;
      var res = d.Resources ? d.Resources : inh;
      var ty = nameOf(d.Type);
      if (ty === "Pages" || (d.Kids && ty !== "Page")) {
        var kids = get(d.Kids);
        if (Array.isArray(kids)) kids.forEach(function (kid) {
          walk(kid, res, depth + 1);
        });
      } else pages.push({ d: d, res: res });
    }
    var cat = dictOf(root);
    if (cat && cat.Pages) walk(cat.Pages, null, 0);
    if (!pages.length) {
      nums
        .map(Number)
        .sort(function (a, b) {
          return a - b;
        })
        .forEach(function (k) {
          var d = dictOf(objs[k].v);
          if (d && nameOf(d.Type) === "Page" && pages.length < LIM.pages) pages.push({ d: d, res: d.Resources });
        });
    }
    if (!pages.length) throw fail("no-text");

    /* 4. fonts */
    var fontCache = Object.create(null);
    async function loadFont(ref, key) {
      if (fontCache[key] !== undefined) return fontCache[key];
      var fd = dictOf(ref),
        info = { map: null, bytes: 1, enc: null, widths: null, first: 0, dw: 500, cid: false, cw: null, bad: false };
      fontCache[key] = info;
      if (!fd) return info;
      var sub = nameOf(fd.Subtype);
      if (sub === "Type0") {
        info.cid = true;
        info.bytes = 2;
        info.dw = 1000;
        var df = get(fd.DescendantFonts);
        df = dictOf(Array.isArray(df) ? df[0] : df);
        if (df) {
          if (typeof get(df.DW) === "number") info.dw = get(df.DW);
          var W = get(df.W);
          if (Array.isArray(W)) {
            info.cw = Object.create(null);
            for (var i = 0; i < W.length; ) {
              var c1 = get(W[i]),
                nx = get(W[i + 1]);
              if (Array.isArray(nx)) {
                for (var j = 0; j < nx.length && j < 5000; j++) info.cw[c1 + j] = get(nx[j]);
                i += 2;
              } else {
                var w = get(W[i + 2]);
                for (var c = c1; c <= nx && c - c1 < 5000; c++) info.cw[c] = w;
                i += 3;
              }
            }
          }
        }
      } else {
        info.first = get(fd.FirstChar) | 0;
        var Wd = get(fd.Widths);
        if (Array.isArray(Wd)) info.widths = Wd.map(get);
        var encd = get(fd.Encoding);
        var base = null;
        if (encd && encd.n) base = encd.n;
        var ed = dictOf(encd);
        info.enc = Object.create(null);
        if (ed) {
          base = nameOf(ed.BaseEncoding) || base;
          var diff = get(ed.Differences);
          if (Array.isArray(diff)) {
            var code = 0;
            diff.forEach(function (x) {
              x = get(x);
              if (typeof x === "number") code = x;
              else if (x && x.n) info.enc[code++] = glyphToUni(x.n);
            });
          }
        }
        info.base = base;
      }
      var tu = fd.ToUnicode && objs[fd.ToUnicode.ref] ? await decode(fd.ToUnicode.ref) : null;
      if (tu) {
        var cm = parseCMap(latin1(tu));
        info.map = cm.map;
        if (info.cid && cm.bytes === 1) info.bytes = 1;
      } else if (info.cid) info.bad = true; /* glyph ids without a Unicode table: unreadable */
      return info;
    }
    function glyphText(f, code) {
      if (f.map && f.map[code] != null) return f.map[code];
      if (f.cid) return "";
      if (f.enc && f.enc[code]) return f.enc[code];
      if (f.base === "MacRomanEncoding" && code < 128) return String.fromCharCode(code);
      return code >= 32 || code === 9 ? winAnsi(code) : "";
    }
    function glyphWidth(f, code) {
      if (f.cid) return f.cw && f.cw[code] != null ? f.cw[code] : f.dw;
      if (f.widths) {
        var w = f.widths[code - f.first];
        if (typeof w === "number") return w;
      }
      return 500;
    }

    /* 5. content streams -> positioned glyphs */
    var allPages = [],
      ops = 0;
    function mul(a, b) {
      /* a * b for PDF matrices [a b c d e f]: apply a first, then b */
      return [
        a[0] * b[0] + a[1] * b[2],
        a[0] * b[1] + a[1] * b[3],
        a[2] * b[0] + a[3] * b[2],
        a[2] * b[1] + a[3] * b[3],
        a[4] * b[0] + a[5] * b[2] + b[4],
        a[4] * b[1] + a[5] * b[3] + b[5],
      ];
    }
    async function runContent(txt, res, items, st, depth) {
      var fonts = dictOf(res && dictOf(res).Font),
        xobjs = dictOf(res && dictOf(res).XObject);
      var p = 0,
        stack = [],
        gs = st.gs;
      var actual = null; /* active ActualText */
      var mc = []; /* marked-content stack of ActualText strings or null */
      function curFont() {
        return gs.font;
      }
      async function setFont(name, size) {
        gs.size = size;
        gs.font = null;
        if (fonts && fonts[name]) {
          var ref = fonts[name];
          gs.font = await loadFont(ref, ref && ref.ref != null ? "r" + ref.ref : "i" + depth + name + Math.random());
        }
      }
      function show(str) {
        var f = gs.font;
        if (!f) return;
        var glyphs = [],
          i = 0,
          adv = 0;
        var w = f.bytes;
        while (i < str.length) {
          var code = 0;
          for (var b = 0; b < w && i < str.length; b++) code = code * 256 + (str.charCodeAt(i++) & 255);
          var gw = glyphWidth(f, code);
          var tx = ((gw / 1000) * gs.size + gs.tc + (w === 1 && code === 32 ? gs.tw : 0)) * gs.th;
          var ctm = mul(gs.tm, gs.ctm),
            sz = Math.abs(gs.size * Math.sqrt(ctm[2] * ctm[2] + ctm[3] * ctm[3])) || Math.abs(gs.size) || 10;
          var pos = [gs.tm[4], gs.tm[5]];
          var xy = [pos[0] * gs.ctm[0] + pos[1] * gs.ctm[2] + gs.ctm[4], pos[0] * gs.ctm[1] + pos[1] * gs.ctm[3] + gs.ctm[5]];
          var tchar = f.bad ? "" : glyphText(f, code);
          var wDev = (tx * gs.tm[0]) * gs.ctm[0] + (tx * gs.tm[1]) * gs.ctm[2];
          if (f.bad) st.bad++;
          if (mc.length && mc[mc.length - 1] && mc[mc.length - 1].text != null) {
            var am = mc[mc.length - 1];
            if (!am.done) {
              items.push({ x: xy[0], y: xy[1], w: 0, s: sz, t: am.text, at: 1 });
              am.done = true;
              am.idx = items.length - 1;
            }
            items[am.idx].w += wDev;
          } else items.push({ x: xy[0], y: xy[1], w: wDev, s: sz, t: tchar });
          gs.tm = mul([1, 0, 0, 1, tx, 0], gs.tm);
        }
      }
      var operands = [];
      var guard = 0;
      while (p < txt.length) {
        if (++ops > LIM.ops || guard++ > LIM.ops) throw fail("too-big");
        var rv;
        try {
          rv = readVal(txt, p);
        } catch (e) {
          break;
        }
        p = rv[1];
        var tok = rv[0];
        if (tok === undefined) break;
        if (tok && typeof tok === "object" && tok.op != null) {
          var op = tok.op;
          if (op === "BI") {
            var ei = txt.indexOf("EI", p);
            p = ei < 0 ? txt.length : ei + 2;
            operands = [];
            continue;
          }
          var a = operands;
          if (op === "q") stack.push({ ctm: gs.ctm, tm: gs.tm, tlm: gs.tlm, font: gs.font, size: gs.size, tc: gs.tc, tw: gs.tw, th: gs.th, tl: gs.tl });
          else if (op === "Q") {
            var sv = stack.pop();
            if (sv) {
              gs.ctm = sv.ctm;
              gs.font = sv.font;
              gs.size = sv.size;
              gs.tc = sv.tc;
              gs.tw = sv.tw;
              gs.th = sv.th;
              gs.tl = sv.tl;
            }
          } else if (op === "cm" && a.length >= 6) gs.ctm = mul(a.slice(-6).map(Number), gs.ctm);
          else if (op === "BT") {
            gs.tm = [1, 0, 0, 1, 0, 0];
            gs.tlm = gs.tm;
          } else if (op === "Tf" && a.length >= 2) await setFont(a[a.length - 2] && a[a.length - 2].n, +a[a.length - 1] || 0);
          else if (op === "Tc") gs.tc = +a[0] || 0;
          else if (op === "Tw") gs.tw = +a[0] || 0;
          else if (op === "Tz") gs.th = (+a[0] || 100) / 100;
          else if (op === "TL") gs.tl = +a[0] || 0;
          else if (op === "Tm" && a.length >= 6) {
            gs.tm = a.slice(-6).map(Number);
            gs.tlm = gs.tm;
          } else if ((op === "Td" || op === "TD") && a.length >= 2) {
            var tx2 = +a[a.length - 2] || 0,
              ty2 = +a[a.length - 1] || 0;
            if (op === "TD") gs.tl = -ty2;
            gs.tlm = mul([1, 0, 0, 1, tx2, ty2], gs.tlm);
            gs.tm = gs.tlm;
          } else if (op === "T*") {
            gs.tlm = mul([1, 0, 0, 1, 0, -gs.tl], gs.tlm);
            gs.tm = gs.tlm;
          } else if (op === "Tj") {
            if (a[0] && a[0].s != null) show(a[0].s);
          } else if (op === "'" || op === '"') {
            gs.tlm = mul([1, 0, 0, 1, 0, -gs.tl], gs.tlm);
            gs.tm = gs.tlm;
            var sx = a[a.length - 1];
            if (sx && sx.s != null) show(sx.s);
          } else if (op === "TJ") {
            var arr = a[0];
            if (Array.isArray(arr))
              for (var q = 0; q < arr.length; q++) {
                var it = arr[q];
                if (it && it.s != null) show(it.s);
                else if (typeof it === "number") {
                  var shift = (-it / 1000) * gs.size * gs.th;
                  gs.tm = mul([1, 0, 0, 1, shift, 0], gs.tm);
                  if (it < -250) items.push({ x: 0, y: 0, w: 0, s: 0, t: " ", gap: 1, ref: items.length ? items.length - 1 : -1 });
                }
              }
          } else if (op === "BDC") {
            var props = a[1],
              at = null;
            if (props && typeof props === "object" && props.n != null && res) {
              var pd = dictOf(dictOf(res).Properties);
              props = pd ? get(pd[props.n]) : null;
            }
            if (props && typeof props === "object" && props.ActualText && props.ActualText.s != null) {
              var raw = props.ActualText.s;
              if (raw.charCodeAt(0) === 0xfe && raw.charCodeAt(1) === 0xff) {
                var u16 = "";
                for (var z = 2; z + 1 < raw.length; z += 2) u16 += String.fromCharCode(raw.charCodeAt(z) * 256 + raw.charCodeAt(z + 1));
                at = { text: u16 };
              } else at = { text: raw };
            }
            mc.push(at);
          } else if (op === "BMC") mc.push(null);
          else if (op === "EMC") mc.pop();
          else if (op === "Do" && xobjs && a[0] && a[0].n && depth < 3) {
            var xo = xobjs[a[0].n];
            var xd = dictOf(xo);
            if (xd && nameOf(xd.Subtype) === "Form" && xo.ref != null) {
              var xdat = await decode(xo.ref);
              if (xdat) {
                var saved = { ctm: gs.ctm, tm: gs.tm, tlm: gs.tlm, font: gs.font, size: gs.size };
                var mtx = get(xd.Matrix);
                if (Array.isArray(mtx) && mtx.length === 6) gs.ctm = mul(mtx.map(get).map(Number), gs.ctm);
                await runContent(latin1(xdat), xd.Resources || res, items, st, depth + 1);
                gs.ctm = saved.ctm;
                gs.tm = saved.tm;
                gs.tlm = saved.tlm;
                gs.font = saved.font;
                gs.size = saved.size;
              }
            }
          }
          operands = [];
        } else {
          operands.push(tok);
          if (operands.length > 600) operands = operands.slice(-50);
        }
      }
    }
    var st = { bad: 0 };
    for (var pi = 0; pi < pages.length; pi++) {
      var pg = pages[pi],
        cont = get(pg.d.Contents),
        refs = [];
      if (pg.d.Contents && pg.d.Contents.ref != null && Array.isArray(cont)) refs = cont.map(function (x) {
        return x && x.ref;
      });
      else if (Array.isArray(pg.d.Contents)) refs = pg.d.Contents.map(function (x) {
        return x && x.ref;
      });
      else if (pg.d.Contents && pg.d.Contents.ref != null) refs = [pg.d.Contents.ref];
      var txt = "";
      for (var ri = 0; ri < refs.length; ri++) {
        if (refs[ri] == null) continue;
        var dd2 = await decode(refs[ri]);
        if (dd2) txt += latin1(dd2) + "\n";
      }
      var items = [];
      st.gs = { ctm: [1, 0, 0, 1, 0, 0], tm: [1, 0, 0, 1, 0, 0], tlm: [1, 0, 0, 1, 0, 0], font: null, size: 10, tc: 0, tw: 0, th: 1, tl: 0 };
      try {
        await runContent(txt, pg.res, items, st, 0);
      } catch (e) {
        if (e && e.code === "too-big") throw e;
      }
      allPages.push(items);
    }
    if (st.bad > 20) warnings.push("pdf-fonts");
    return { pages: allPages, warnings: warnings };
  }

  /* ---------- layout: glyph items -> lines (with column and Arabic handling) ---------- */
  var AR = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/;
  var AR_LETTER = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufeff\u0590-\u05ff]/;
  function unitsOf(glyphs) {
    /* groups glyphs into units: runs of Latin letters/digits stay together, everything else is one unit */
    var out = [],
      cur = "";
    glyphs.forEach(function (g) {
      if (/^[A-Za-z0-9\u00c0-\u024f\u0660-\u0669.,:%+\/@#&_-]+$/.test(g) && !/^[.,:%+\/@#&_-]+$/.test(g)) cur += g;
      else if (cur && /^[.,:\/@#&_%+-]$/.test(g) && /[A-Za-z0-9]/.test(cur)) cur += g;
      else {
        if (cur) out.push(cur);
        cur = "";
        out.push(g);
      }
    });
    if (cur) out.push(cur);
    /* A Latin run with commas/spaces between Latin words is one left-to-right block, keep it whole */
    var merged = [],
      i = 0;
    while (i < out.length) {
      var u = out[i];
      if (/^[A-Za-z0-9]/.test(u)) {
        var j = i,
          acc = u;
        while (true) {
          var k = j + 1;
          while (k < out.length && /^[\s\u060c,;:.\-\u2013\/&()+|]$/.test(out[k])) k++;
          if (k < out.length && k > j + 1 && /^[A-Za-z0-9]/.test(out[k])) {
            acc += out.slice(j + 1, k + 1).join("");
            j = k;
          } else break;
        }
        merged.push(acc);
        i = j + 1;
      } else {
        merged.push(u);
        i++;
      }
    }
    return merged;
  }
  function visualToLogical(glyphs) {
    /* glyphs come left-to-right as drawn. Reverse right-to-left stretches into logical order. */
    var arCount = 0,
      other = 0;
    glyphs.forEach(function (g) {
      if (AR_LETTER.test(g)) arCount++;
      else if (/[A-Za-z]/.test(g)) other++;
    });
    if (!arCount) return glyphs.join("");
    var units = unitsOf(glyphs);
    var isAr = units.map(function (u) {
      return AR_LETTER.test(u);
    });
    var first = isAr.indexOf(true),
      last = isAr.lastIndexOf(true);
    var rtlPara = arCount >= other;
    var a = rtlPara ? 0 : first,
      b = rtlPara ? units.length - 1 : last;
    var mid = units.slice(a, b + 1).reverse();
    /* brackets and quotes mirror when reversed */
    var MIR = { "(": ")", ")": "(", "[": "]", "]": "[", "{": "}", "}": "{", "<": ">", ">": "<", "\u00ab": "\u00bb", "\u00bb": "\u00ab" };
    mid = mid.map(function (u) {
      return MIR[u] || u;
    });
    return units.slice(0, a).concat(mid, units.slice(b + 1)).join("");
  }
  function layoutPage(items) {
    var gl = [],
      i;
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.gap) {
        if (it.ref >= 0 && items[it.ref]) items[it.ref].gapAfter = 1;
        continue;
      }
      if (it.t === "" || it.t == null) continue;
      gl.push(it);
    }
    if (!gl.length) return "";
    /* group into lines by y */
    gl.sort(function (a, b) {
      return b.y - a.y || a.x - b.x;
    });
    var lines = [],
      curL = null;
    gl.forEach(function (g) {
      var tol = Math.max(1.5, g.s * 0.45);
      if (curL && Math.abs(curL.y - g.y) <= tol) {
        curL.g.push(g);
        curL.n++;
        curL.y = (curL.y * (curL.n - 1) + g.y) / curL.n;
      } else {
        curL = { y: g.y, g: [g], n: 1 };
        lines.push(curL);
      }
    });
    lines.forEach(function (L) {
      L.g.sort(function (a, b) {
        return a.x - b.x;
      });
      L.size = L.g.reduce(function (a, g) {
        return Math.max(a, g.s);
      }, 0);
      /* split into segments at big gaps */
      var segs = [],
        sg = null,
        prevEnd = null;
      L.g.forEach(function (g) {
        var gap = prevEnd == null ? 0 : g.x - prevEnd;
        if (!sg || gap > Math.max(g.s, L.size) * 2.2) {
          sg = { x0: g.x, x1: g.x + Math.max(g.w, 0), g: [] };
          segs.push(sg);
        }
        var sp = sg.g.length && gap > g.s * 0.18 && !/^\s/.test(g.t) ? " " : "";
        sg.g.push({ t: g.t, sp: sp, at: g.at });
        sg.x1 = Math.max(sg.x1, g.x + Math.max(g.w, 0));
        prevEnd = Math.max(prevEnd == null ? -1e9 : prevEnd, g.x + Math.max(g.w, 0));
      });
      L.segs = segs;
    });
    /* column detection: find an x where almost no segment crosses and both sides have many lines */
    var cand = {};
    lines.forEach(function (L) {
      if (L.segs.length > 1) L.segs.slice(1).forEach(function (s) {
        cand[Math.round(s.x0 / 4) * 4] = 1;
      });
    });
    var best = null;
    Object.keys(cand).forEach(function (k) {
      var x = +k - 2,
        left = 0,
        right = 0,
        cross = 0;
      lines.forEach(function (L) {
        var l = false,
          r = false,
          c = false;
        L.segs.forEach(function (s) {
          if (s.x1 <= x + 1) l = true;
          else if (s.x0 >= x) r = true;
          else c = true;
        });
        if (c) cross++;
        if (l) left++;
        if (r) right++;
      });
      if (left >= 6 && right >= 6 && cross <= Math.max(3, lines.length * 0.2)) {
        var score = Math.min(left, right) - cross * 2;
        if (!best || score > best.score) best = { x: x, score: score };
      }
    });
    function segText(sg) {
      var glyphs = [];
      sg.g.forEach(function (g) {
        if (g.sp) glyphs.push(g.sp);
        glyphs.push(g.t);
      });
      return glyphs;
    }
    function lineText(L, only) {
      var parts = [];
      L.segs.forEach(function (sg) {
        if (only && !only(sg)) return;
        var glyphs = [];
        sg.g.forEach(function (g) {
          if (g.sp) glyphs.push(g.sp);
          glyphs.push(g.t); /* ActualText chunks are atomic strings, ordered like glyphs */
        });
        /* ActualText chunks are already logical: only reorder plain glyph runs */
        var buf = [],
          out = "";
        glyphs.forEach(function (g) {
          if (g && typeof g === "object") {
            if (buf.length) {
              out += visualToLogical(buf);
              buf = [];
            }
            out += g.at;
          } else buf.push(g);
        });
        if (buf.length) out += visualToLogical(buf);
        parts.push(out);
      });
      return parts;
    }
    var out = [];
    function emit(Ls) {
      Ls.forEach(function (L) {
        var p = lineText(L);
        var t = p.join(best ? " " : "   ").replace(/[ \u00a0]+$/g, "");
        out.push({ y: L.y, text: t });
      });
    }
    if (!best) {
      emit(lines);
    } else {
      var block = [];
      var flush = function () {
        if (!block.length) return;
        var left = block.map(function (L) {
          return lineText(L, function (s) {
            return s.x1 <= best.x + 1;
          }).join(" ");
        }),
          right = block.map(function (L) {
            return lineText(L, function (s) {
              return s.x0 >= best.x;
            }).join(" ");
          });
        /* right-to-left pages: Arabic sidebar on the right is read first */
        var arCt = 0,
          laCt = 0;
        block.forEach(function (L) {
          L.segs.forEach(function (s) {
            s.g.forEach(function (g) {
              if (AR_LETTER.test(g.t)) arCt++;
              else if (/[A-Za-z]/.test(g.t)) laCt++;
            });
          });
        });
        var firstCol = arCt > laCt ? right : left,
          second = arCt > laCt ? left : right;
        firstCol.concat([""], second).forEach(function (t) {
          out.push({ text: t.replace(/[ \u00a0]+$/g, "") });
        });
        block = [];
      };
      lines.forEach(function (L) {
        var wide = L.segs.some(function (s) {
          return s.x0 < best.x - 1 && s.x1 > best.x + 1;
        });
        var onlyOne = L.segs.length === 1 && L.segs[0].x0 < best.x && L.segs[0].x1 > best.x;
        if (wide || onlyOne) {
          flush();
          emit([L]);
        } else block.push(L);
      });
      flush();
    }
    /* paragraph breaks: bigger vertical gap than usual */
    var res = [],
      prevY = null;
    for (i = 0; i < out.length; i++) {
      if (!best && prevY != null && out[i].y != null && lines[i]) {
        var dy = prevY - out[i].y;
        if (dy > lines[i].size * 2.1) res.push("");
      }
      res.push(out[i].text);
      prevY = out[i].y != null ? out[i].y : prevY;
    }
    return res.join("\n");
  }

  /* ---------- top-level extraction ---------- */
  function clip(t) {
    t = String(t || "")
      .replace(/\r\n?/g, "\n")
      .replace(/\u0000/g, "");
    t = t.replace(/[\u2028\u2029]/g, "\n").replace(/\u00a0/g, " ");
    t = t.replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u200b-\u200d\u2060\ufeff\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "");
    try {
      t = t.normalize("NFKC"); /* turns Arabic presentation forms and ligatures into plain letters */
    } catch (e) {}
    /* private-use bullets (Symbol/Wingdings) */
    t = t.replace(/^([ \t]*)[\ue000-\uf8ff\u25aa\u25cf\u25a0\u2756\u27a4\u2023\u25e6]\s*/gm, "$1• ").replace(/[\ue000-\uf8ff]/g, "");
    t = t.replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n");
    return t.trim().slice(0, LIM.chars);
  }
  function kindOfName(n) {
    n = String(n || "").toLowerCase();
    var m = /\.([a-z0-9]+)$/.exec(n);
    return m ? m[1] : "";
  }
  function sniff(bytes, name) {
    var b = u8(bytes);
    if (b.length > 4 && b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) return "pdf";
    if (b.length > 3 && b[0] === 0x50 && b[1] === 0x4b && (b[2] === 3 || b[2] === 5)) return "zip";
    if (b.length > 4 && b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0) return "doc";
    if (b.length > 5 && latin1(b, 0, 6) === "{\\rtf1") return "rtf";
    if (b.length > 3 && ((b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b[1] === 0x50) || (b[0] === 0x47 && b[1] === 0x49) || (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46) || (b[0] === 0x49 && b[1] === 0x49) || (b[0] === 0x4d && b[1] === 0x4d))) return "image";
    var ext = kindOfName(name);
    if (/^(txt|text|md|markdown|html|htm|rtf|tex|cv|log)$/.test(ext)) return ext === "htm" ? "html" : ext === "markdown" ? "md" : ext;
    if (/^(doc|pdf|docx|odt|zip)$/.test(ext)) return ext === "docx" || ext === "odt" ? "zip" : ext === "pdf" ? "badpdf" : ext;
    if (/^(jpe?g|png|gif|webp|bmp|tiff?|heic)$/.test(ext)) return "image";
    /* binary guess */
    var bin = 0;
    for (var i = 0; i < Math.min(b.length, 2000); i++) if (b[i] === 0) bin++;
    return bin > 20 && !(b[1] === 0 || b[0] === 0xff) ? "unknown" : "txt";
  }
  var CAND_RE = /\.(pdf|docx|odt|rtf|txt|md|markdown|html?|doc)$/i;
  async function extractOne(name, buf, depth, ctx) {
    var bytes = u8(buf);
    if (bytes.length > LIM.file) throw fail("too-big");
    if (!bytes.length) throw fail("empty");
    var k = sniff(bytes, name);
    if (k === "pdf") {
      var r = await pdfText(bytes);
      var pagesTxt = r.pages.map(layoutPage).filter(function (x) {
        return x.trim();
      });
      var text = clip(pagesTxt.join("\n\n"));
      r.warnings.forEach(function (w) {
        ctx.warnings.push(w);
      });
      if (text.replace(/\s/g, "").length < 20) throw fail(r.warnings.indexOf("pdf-fonts") > -1 ? "pdf-fonts" : "no-text");
      return { kind: "pdf", text: text };
    }
    if (k === "badpdf") throw fail("bad-pdf");
    if (k === "zip") {
      if (depth > 2) throw fail("nested");
      var files;
      try {
        files = await root.CVZIP.readZip(bytes, function (n) {
          if (/^__MACOSX\//.test(n) || /(^|\/)(\.|~\$)/.test(n.split("/").pop())) return false;
          return /^word\/(document|header\d*)\.xml$/.test(n) || n === "content.xml" || n === "mimetype" || (CAND_RE.test(n) && !/^(word|xl|ppt|META-INF)\//.test(n));
        });
      } catch (e) {
        throw fail(e && e.message === "encrypted" ? "encrypted" : e && /too-big|too-many/.test(e.message) ? "too-big" : "bad-zip");
      }
      var names = Object.keys(files);
      if (files["word/document.xml"]) {
        var hdrs = names
          .filter(function (n) {
            return /^word\/header\d*\.xml$/.test(n);
          })
          .map(function (n) {
            return docxXml(decodeText(files[n]));
          })
          .join("\n");
        var body = docxXml(decodeText(files["word/document.xml"]));
        var t1 = clip((hdrs.trim() ? hdrs + "\n" : "") + body);
        if (t1.length < 10) throw fail("no-text");
        return { kind: "docx", text: t1 };
      }
      if (files["content.xml"] && files["mimetype"] && /opendocument/.test(decodeText(files["mimetype"]))) {
        var t2 = clip(odtXml(decodeText(files["content.xml"])));
        if (t2.length < 10) throw fail("no-text");
        return { kind: "odt", text: t2 };
      }
      /* an ordinary archive: read every CV-like file inside (limited) */
      var cands = names.filter(function (n) {
        return CAND_RE.test(n);
      });
      if (!cands.length) throw fail("zip-empty");
      var found = [];
      for (var ci = 0; ci < cands.length && ci < LIM.zipFiles; ci++) {
        try {
          var sub = await extractOne(cands[ci], files[cands[ci]], depth + 1, ctx);
          found.push({ name: cands[ci], kind: sub.kind, text: sub.text });
        } catch (e) {
          ctx.skipped.push({ name: cands[ci], code: e && e.code ? e.code : "bad" });
        }
      }
      if (!found.length) throw fail(ctx.skipped.length ? ctx.skipped[0].code : "zip-empty");
      /* the CV is most likely the one with the best mix of text and a CV-like name */
      found.sort(function (a, b) {
        var sa = Math.min(a.text.length, 12000) + (/cv|resume|سيرة|سيره/i.test(a.name) ? 6000 : 0),
          sb = Math.min(b.text.length, 12000) + (/cv|resume|سيرة|سيره/i.test(b.name) ? 6000 : 0);
        return sb - sa;
      });
      ctx.many = found;
      return { kind: "zip", text: found[0].text, pick: found[0].name };
    }
    if (k === "doc") throw fail("old-doc");
    if (k === "image") throw fail("image");
    if (k === "unknown") throw fail("unsupported");
    var raw = decodeText(bytes);
    if (k === "rtf") return { kind: "rtf", text: clip(rtfText(raw)) };
    if (k === "html") return { kind: "html", text: clip(htmlText(raw)) };
    if (k === "md") return { kind: "md", text: clip(mdText(raw)) };
    return { kind: "txt", text: clip(raw) };
  }
  /* Main entry. Returns {text, kind, file, files:[{name,kind,chars,text}], warnings, skipped} */
  async function extract(name, buf) {
    var ctx = { warnings: [], skipped: [], many: null };
    var r = await extractOne(String(name || ""), buf, 0, ctx);
    var text = r.text;
    if (text.replace(/\s/g, "").length < 15) throw fail("no-text");
    var files = ctx.many
      ? ctx.many.map(function (f) {
          return { name: f.name, kind: f.kind, chars: f.text.length, text: f.text };
        })
      : [{ name: String(name || ""), kind: r.kind, chars: text.length, text: text }];
    return { text: text, kind: r.kind, file: r.pick || String(name || ""), files: files, warnings: ctx.warnings, skipped: ctx.skipped };
  }

  var api = { extract: extract, decodeText: decodeText, docxXml: docxXml, odtXml: odtXml, rtfText: rtfText, htmlText: htmlText, mdText: mdText, clip: clip, _layoutPage: layoutPage, _pdfText: pdfText, _vtl: visualToLogical, LIM: LIM };
  root.CVTEXT = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
