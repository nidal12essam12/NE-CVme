/* Offline PDF export: one click, no print dialog.
   How it works:
   1. The CV is laid out by the browser in a hidden box (so every template looks the same as the preview).
   2. Every text line, background, border, bullet, photo and link is read from that layout.
   3. Text is shaped with real fonts (fontkit: Arabic joining, ligatures, marks) and re-ordered with the
      Unicode bidi algorithm (bidi-js), then written to the PDF as REAL TEXT (embedded font subsets,
      ToUnicode map and ActualText) so the PDF stays selectable and ATS-readable.
   Nothing is sent anywhere. Fonts are loaded from local fonts-pdf/*.js files. */
(function (root) {
  "use strict";
  var PX = 0.75; // CSS px -> PDF points
  var LOGICAL_ORDER = false; /* false = glyphs drawn left to right, like Chrome does */

  /* ---------- font loading (script tags only: fetch() is blocked by the CSP) ---------- */
  var FAM = {
    Cairo: ["cairo", 1],
    Tajawal: ["tajawal", 1],
    Amiri: ["amiri", 1],
    "Noto Naskh Arabic": ["noto-naskh-arabic", 1],
    "IBM Plex Sans Arabic": ["ibm-plex-sans-arabic", 1],
    Inter: ["inter", 0],
    Roboto: ["roboto", 0],
    Lora: ["lora", 0],
    Merriweather: ["merriweather", 0],
    "Open Sans": ["open-sans", 0],
  };
  var AR_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u200c-\u200e]/;
  var fontCache = {},
    scriptCache = {};
  function loadScript(src) {
    if (!scriptCache[src])
      scriptCache[src] = new Promise(function (res, rej) {
        var s = document.createElement("script");
        s.src = src;
        s.onload = function () {
          res();
        };
        s.onerror = function () {
          rej(new Error("font-missing:" + src));
        };
        document.head.appendChild(s);
      });
    return scriptCache[src];
  }
  function b64ToBytes(b64) {
    var bin = atob(b64),
      n = bin.length,
      u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  /* returns a font record or null when the family does not have that script */
  async function getFont(family, script, bold) {
    var f = FAM[family];
    if (!f || (script === "arabic" && !f[1])) return null;
    var name = f[0] + "-" + script + "-" + (bold ? 700 : 400) + "-normal";
    if (!fontCache[name]) {
      fontCache[name] = (async function () {
        await loadScript("fonts-pdf/" + name + ".js");
        var b64 = root.__PDFF && root.__PDFF[name];
        if (!b64) throw new Error("font-missing:" + name);
        var bytes = b64ToBytes(b64);
        var fk = root.CVVENDOR.fontkit.create(bytes);
        var os2 = fk["OS/2"];
        var rec = {
          name: name,
          fk: fk,
          upem: fk.unitsPerEm,
          asc: fk.ascent,
          desc: -fk.descent,
          sub: null,
          map: {},
          uni: {},
          adv: {},
          next: 1,
        };
        return rec;
      })();
    }
    return fontCache[name];
  }
  /* Each export starts with empty subsets (the parsed fonts themselves stay cached). */
  async function resetFonts() {
    for (var k in fontCache) {
      var r = await fontCache[k];
      r.sub = null;
      r.map = {};
      r.uni = {};
      r.adv = {};
    }
  }

  /* ---------- colours ---------- */
  var cctx = null,
    ccache = {};
  function parseColor(str) {
    if (!str || str === "transparent" || /^rgba\(\s*0,\s*0,\s*0,\s*0\s*\)$/.test(str)) return null;
    if (ccache[str] !== undefined) return ccache[str];
    if (!cctx) {
      var c = document.createElement("canvas");
      c.width = c.height = 1;
      cctx = c.getContext("2d", { willReadFrequently: true });
    }
    cctx.clearRect(0, 0, 1, 1);
    cctx.fillStyle = "#000000";
    cctx.fillStyle = str;
    cctx.fillRect(0, 0, 1, 1);
    var d = cctx.getImageData(0, 0, 1, 1).data;
    var out = d[3] < 8 ? null : [d[0] / 255, d[1] / 255, d[2] / 255];
    ccache[str] = out;
    return out;
  }
  function fmt(n) {
    return (Math.round(n * 1000) / 1000).toString();
  }
  function rgb(c, stroke) {
    return fmt(c[0]) + " " + fmt(c[1]) + " " + fmt(c[2]) + (stroke ? " RG" : " rg");
  }

  /* ---------- bidi ---------- */
  function levelRuns(levels, s, e) {
    var runs = [],
      st = s;
    for (var i = s + 1; i <= e; i++) {
      if (i === e || levels[i] !== levels[st]) {
        runs.push({ s: st, e: i, level: levels[st] });
        st = i;
      }
    }
    return runs;
  }
  function reorder(runs) {
    var max = 0,
      minOdd = 99;
    runs.forEach(function (r) {
      if (r.level > max) max = r.level;
      if (r.level % 2 && r.level < minOdd) minOdd = r.level;
    });
    for (var lvl = max; lvl >= minOdd && lvl > 0; lvl--) {
      for (var i = 0; i < runs.length; i++) {
        if (runs[i].level >= lvl) {
          var j = i;
          while (j + 1 < runs.length && runs[j + 1].level >= lvl) j++;
          var part = runs.slice(i, j + 1).reverse();
          for (var k = 0; k < part.length; k++) runs[i + k] = part[k];
          i = j;
        }
      }
    }
    return runs;
  }

  /* ---------- text shaping into glyph runs ---------- */
  function fontChain(family, bold) {
    var list = [family, "Cairo", "Inter"],
      seen = {},
      out = [];
    list.forEach(function (f) {
      if (FAM[f] && !seen[f]) {
        seen[f] = 1;
        out.push(f);
      }
    });
    return out;
  }
  async function pickFont(cp, chain, bold) {
    var ch = String.fromCodePoint(cp),
      ar = AR_RE.test(ch);
    var order = ar ? ["arabic", "latin"] : ["latin", "arabic"];
    for (var si = 0; si < order.length; si++) {
      for (var i = 0; i < chain.length; i++) {
        var f = await getFont(chain[i], order[si], bold);
        if (f && f.fk.hasGlyphForCodePoint(cp)) return f;
      }
    }
    return (
      (await getFont(chain[0], ar ? "arabic" : "latin", bold)) || (await getFont("Cairo", "latin", bold))
    );
  }
  function registerGlyph(rec, g) {
    if (!rec.sub) rec.sub = rec.fk.createSubset();
    var key = g.id;
    var nid = rec.map[key];
    if (nid === undefined) {
      nid = rec.sub.includeGlyph(g);
      rec.map[key] = nid;
      rec.adv[nid] = Math.round((g.advanceWidth * 1000) / rec.upem);
    }
    if (g.codePoints && g.codePoints.length && !rec.uni[nid]) rec.uni[nid] = g.codePoints.slice();
    return nid;
  }

  /* Shapes one line fragment. Returns {glyphs:[{rec,nid,x,y,adv}], width, rec(first)} laid out from x=0. */
  async function shapeFragment(str, levelsSlice, baseLevel, family, bold, size, nolig) {
    var chain = fontChain(family, bold);
    var cps = Array.from(str);
    var runs = reorder(levelRuns(levelsSlice, 0, cps.length));
    var out = [],
      pen = 0,
      firstRec = null;
    for (var ri = 0; ri < runs.length; ri++) {
      var r = runs[ri],
        rtl = r.level % 2 === 1;
      var segs = [],
        cur = null;
      for (var i = r.s; i < r.e; i++) {
        var ch = cps[i];
        if (rtl && root.CVVENDOR.bidi.getMirroredCharacter) {
          var m = root.CVVENDOR.bidi.getMirroredCharacter(ch);
          if (m) ch = m;
        }
        var cp = ch.codePointAt(0);
        if (cp === 0x200b || cp === 0xfeff || cp === 0x200e || cp === 0x200f) continue;
        var rec = await pickFont(cp, chain, bold);
        if (!rec) continue;
        if (!cur || cur.rec !== rec) {
          cur = { rec: rec, text: "" };
          segs.push(cur);
        }
        cur.text += ch;
      }
      if (rtl) segs.reverse();
      for (var si = 0; si < segs.length; si++) {
        var sg = segs[si],
          rec2 = sg.rec;
        var isAr = /arabic/.test(rec2.name);
        var feats = nolig ? { liga: false, clig: false, dlig: false, calt: false, rlig: false } : undefined;
        var run = rec2.fk.layout(sg.text, feats, isAr ? "arab" : "latn", undefined, rtl ? "rtl" : "ltr");
        var sc = size / rec2.upem;
        if (!firstRec) firstRec = rec2;
        for (var gi = 0; gi < run.glyphs.length; gi++) {
          var g = run.glyphs[gi],
            p = run.positions[gi];
          if (g.id === 0) {
            pen += p.xAdvance * sc;
            continue;
          }
          var nid = registerGlyph(rec2, g);
          out.push({
            rec: rec2,
            nid: nid,
            x: pen + p.xOffset * sc,
            y: p.yOffset * sc,
            def: g.advanceWidth * sc,
            run: ri,
            rtl: rtl,
          });
          pen += p.xAdvance * sc;
        }
      }
    }
    return { glyphs: out, width: pen, first: firstRec };
  }

  /* ---------- low level PDF writer ---------- */
  async function deflate(bytes) {
    var cs = new CompressionStream("deflate");
    var w = cs.writable.getWriter();
    w.write(bytes);
    w.close();
    var rd = cs.readable.getReader(),
      chunks = [],
      n = 0;
    for (;;) {
      var r = await rd.read();
      if (r.done) break;
      chunks.push(r.value);
      n += r.value.length;
    }
    var o = new Uint8Array(n),
      p = 0;
    chunks.forEach(function (c) {
      o.set(c, p);
      p += c.length;
    });
    return o;
  }
  function enc(s) {
    return new TextEncoder().encode(s);
  }
  function hex4(n) {
    return ("0000" + n.toString(16)).slice(-4);
  }
  function utf16hex(s) {
    var h = "FEFF";
    for (var i = 0; i < s.length; i++) h += hex4(s.charCodeAt(i));
    return h.toUpperCase();
  }
  function Writer() {
    this.objs = [null]; // 1-based
  }
  Writer.prototype.reserve = function () {
    this.objs.push(null);
    return this.objs.length - 1;
  };
  Writer.prototype.set = function (id, dict, stream) {
    this.objs[id] = { dict: dict, stream: stream || null };
  };
  Writer.prototype.add = function (dict, stream) {
    var id = this.reserve();
    this.set(id, dict, stream);
    return id;
  };
  Writer.prototype.build = function (rootId, infoId) {
    var parts = [],
      len = 0,
      offs = [];
    function push(b) {
      if (typeof b === "string") b = enc(b);
      parts.push(b);
      len += b.length;
    }
    push("%PDF-1.7\n%\xE2\xE3\xCF\xD3\n");
    for (var i = 1; i < this.objs.length; i++) {
      var o = this.objs[i];
      offs[i] = len;
      push(i + " 0 obj\n");
      if (o.stream) {
        push(o.dict.replace(/>>\s*$/, "") + " /Length " + o.stream.length + " >>\nstream\n");
        push(o.stream);
        push("\nendstream\nendobj\n");
      } else push(o.dict + "\nendobj\n");
    }
    var xr = len;
    var x = "xref\n0 " + this.objs.length + "\n0000000000 65535 f \n";
    for (var j = 1; j < this.objs.length; j++) x += ("0000000000" + offs[j]).slice(-10) + " 00000 n \n";
    x +=
      "trailer\n<< /Size " +
      this.objs.length +
      " /Root " +
      rootId +
      " 0 R /Info " +
      infoId +
      " 0 R >>\nstartxref\n" +
      xr +
      "\n%%EOF\n";
    push(x);
    var out = new Uint8Array(len),
      p = 0;
    parts.forEach(function (b) {
      out.set(b, p);
      p += b.length;
    });
    return out;
  };

  /* ---------- reading the laid-out CV ---------- */
  function px(v) {
    v = parseFloat(v);
    return isFinite(v) ? v : 0;
  }
  function firstFamily(ff) {
    var m = String(ff || "").match(/^\s*(?:"([^"]+)"|'([^']+)'|([^,]+))/);
    return m ? (m[1] || m[2] || m[3] || "").trim() : "Cairo";
  }
  function elementBoxes(el, cs, out, base) {
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    var x = r.left - base.x,
      y = r.top - base.y,
      w = r.width,
      h = r.height;
    var bg = parseColor(cs.backgroundColor);
    var rad = Math.min(px(cs.borderTopLeftRadius), w / 2, h / 2);
    if (bg) out.push({ t: "rect", x: x, y: y, w: w, h: h, r: rad, c: bg });
    var sides = [
      ["Top", x, y, w, null],
      ["Bottom", x, y + h, w, null],
      ["Left", x, y, null, h],
      ["Right", x + w, y, null, h],
    ];
    var bwT = px(cs.borderTopWidth),
      bwB = px(cs.borderBottomWidth),
      bwL = px(cs.borderLeftWidth),
      bwR = px(cs.borderRightWidth);
    function side(name, bw) {
      if (bw <= 0 || cs["border" + name + "Style"] === "none") return null;
      return parseColor(cs["border" + name + "Color"]);
    }
    var cT = side("Top", bwT),
      cB = side("Bottom", bwB),
      cL = side("Left", bwL),
      cR = side("Right", bwR);
    if (cT) out.push({ t: "rect", x: x, y: y, w: w, h: bwT, r: 0, c: cT });
    if (cB) out.push({ t: "rect", x: x, y: y + h - bwB, w: w, h: bwB, r: 0, c: cB });
    if (cL) out.push({ t: "rect", x: x, y: y + bwT, w: bwL, h: h - bwT - bwB, r: 0, c: cL });
    if (cR) out.push({ t: "rect", x: x + w - bwR, y: y + bwT, w: bwR, h: h - bwT - bwB, r: 0, c: cR });
  }

  function collect(rootEl, base) {
    var items = [],
      links = [],
      atoms = [];
    var range = document.createRange();
    function walk(el) {
      var cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") return;
      var tag = el.tagName;
      if (tag === "IMG") {
        var r = el.getBoundingClientRect();
        if (r.width > 0)
          items.push({
            t: "img",
            x: r.left - base.x,
            y: r.top - base.y,
            w: r.width,
            h: r.height,
            r: Math.min(px(cs.borderTopLeftRadius), r.width / 2, r.height / 2),
            src: el.currentSrc || el.src,
            el: el,
          });
        return;
      }
      elementBoxes(el, cs, items, base);
      if (el.classList && el.classList.contains("item")) {
        var ir = el.getBoundingClientRect();
        atoms.push({ lo: ir.top - base.y, hi: ir.bottom - base.y, item: true });
      }
      if (tag === "H2" && el.nextElementSibling) {
        var hr = el.getBoundingClientRect(),
          nr = el.nextElementSibling.getBoundingClientRect();
        atoms.push({ lo: hr.top - base.y, hi: nr.top - base.y + 0.5 });
      }
      if (cs.display === "list-item" && cs.listStyleType !== "none") {
        var lr = el.getBoundingClientRect(),
          fs = px(cs.fontSize),
          dirRtl = cs.direction === "rtl";
        var lh = px(cs.lineHeight) || fs * 1.4;
        var cx = dirRtl ? lr.right - base.x + fs * 0.62 : lr.left - base.x - fs * 0.62;
        items.push({
          t: "dot",
          x: cx,
          y: lr.top - base.y + lh / 2,
          d: fs * 0.34,
          c: parseColor(cs.color) || [0, 0, 0],
        });
      }
      for (var n = el.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 1) walk(n);
        else if (n.nodeType === 3 && n.nodeValue.trim()) textNode(n, el, cs);
      }
      if (tag === "A") {
        var href = el.getAttribute("href") || "";
        if (/^(https?:\/\/|mailto:)/i.test(href)) {
          var rs = el.getClientRects();
          for (var k = 0; k < rs.length; k++)
            links.push({
              x: rs[k].left - base.x,
              y: rs[k].top - base.y,
              w: rs[k].width,
              h: rs[k].height,
              href: href,
            });
        }
      }
    }
    function blockContext(node, el) {
      function isolated(e) {
        var c = getComputedStyle(e);
        return (
          e.tagName === "BDI" ||
          e.hasAttribute("dir") ||
          c.display.indexOf("inline") !== 0 ||
          /isolate|embed|override|plaintext/.test(c.unicodeBidi)
        );
      }
      var top = el;
      while (!isolated(top) && top.parentElement && top.parentElement.nodeType === 1) top = top.parentElement;
      var ts = getComputedStyle(top),
        txt = "",
        start = 0;
      (function collect(e) {
        for (var n = e.firstChild; n; n = n.nextSibling) {
          if (n === node) {
            start = txt.length;
            txt += shownText(n, e);
          } else if (n.nodeType === 3) txt += shownText(n, e);
          else if (n.nodeType === 1) {
            if (n.tagName === "BR") txt += " ";
            else if (isolated(n) || getComputedStyle(n).display === "none") txt += "\uFFFC";
            else collect(n);
          }
        }
      })(top);
      return { text: txt, start: start, dir: ts.direction === "rtl" ? "rtl" : "ltr" };
    }
    function shownText(n, e) {
      var t = getComputedStyle(e).textTransform,
        v = n.nodeValue;
      v = t === "uppercase" ? v.toUpperCase() : t === "lowercase" ? v.toLowerCase() : v;
      return Array.from(v)
        .map(function (c) {
          return /\s/.test(c) ? " " : c;
        })
        .join("");
    }
    function textNode(node, el, cs) {
      var text = node.nodeValue,
        lines = [],
        cur = null,
        idx = 0;
      var chars = Array.from(text);
      var tt = cs.textTransform;
      var shown = chars.map(function (c) {
        return tt === "uppercase" ? c.toUpperCase() : tt === "lowercase" ? c.toLowerCase() : c;
      });
      for (var ci = 0; ci < chars.length; ci++) {
        var len = chars[ci].length;
        range.setStart(node, idx);
        range.setEnd(node, idx + len);
        idx += len;
        var rs = range.getClientRects();
        if (!rs.length) continue;
        var rc = rs[0];
        var isSp = /\s/.test(chars[ci]);
        if (rc.width === 0 && isSp) continue;
        if (rc.height === 0) continue;
        var mid = (rc.top + rc.bottom) / 2;
        if (!cur || Math.abs(mid - cur.mid) > rc.height * 0.5) {
          cur = { mid: mid, items: [] };
          lines.push(cur);
        }
        cur.items.push({ ci: ci, ch: shown[ci], rc: rc, sp: isSp });
      }
      if (!lines.length) return;
      /* Resolve bidi over the WHOLE inline block (like the browser does), not this text node alone:
         neutrals such as " – " sit between runs in other text nodes (<b>name</b> – level). */
      var ctx = blockContext(node, el);
      var dirv = ctx.dir;
      var bidi = root.CVVENDOR.bidi;
      var lv = bidi.getEmbeddingLevels(ctx.text, dirv).levels.slice(ctx.start, ctx.start + chars.length);
      var style = {
        family: firstFamily(cs.fontFamily),
        bold: parseInt(cs.fontWeight, 10) >= 600 || cs.fontWeight === "bold",
        size: px(cs.fontSize),
        color: parseColor(cs.color) || [0, 0, 0],
        under: /underline/.test(cs.textDecorationLine),
        nolig: cs.fontVariantLigatures === "none" || /"rlig"\s*(0|off)/.test(cs.fontFeatureSettings),
        dir: dirv,
      };
      lines.forEach(function (ln) {
        var its = ln.items;
        while (its.length && its[0].sp) its = its.slice(1);
        while (its.length && its[its.length - 1].sp) its = its.slice(0, -1);
        if (!its.length) return;
        var str = "",
          levels = [],
          left = 1e9,
          right = -1e9,
          top = 1e9,
          bottom = -1e9,
          lastSp = false;
        its.forEach(function (it) {
          if (it.sp) {
            if (lastSp) return;
            lastSp = true;
          } else lastSp = false;
          var ch = it.sp ? " " : it.ch;
          str += ch;
          Array.from(ch).forEach(function () {
            levels.push(lv[it.ci] === undefined ? (dirv === "rtl" ? 1 : 0) : lv[it.ci]);
          });
          if (!it.sp) {
            left = Math.min(left, it.rc.left);
            right = Math.max(right, it.rc.right);
          }
          top = Math.min(top, it.rc.top);
          bottom = Math.max(bottom, it.rc.bottom);
        });
        if (left > right) return;
        items.push({
          t: "text",
          str: str,
          levels: levels,
          x: left - base.x,
          w: right - left,
          y: top - base.y,
          h: bottom - top,
          style: style,
        });
        atoms.push({ lo: top - base.y, hi: bottom - base.y });
      });
    }
    walk(rootEl);
    return { items: items, links: links, atoms: atoms };
  }

  /* ---------- page breaking ---------- */
  function paginate(col, total, ph) {
    var atoms = col.atoms.filter(function (a) {
      return !a.item || a.hi - a.lo <= ph;
    });
    var starts = [0],
      y0 = 0,
      guard = 0;
    while (y0 + ph < total - 0.5 && guard++ < 40) {
      var y = y0 + ph,
        moved = true,
        loops = 0;
      while (moved && loops++ < 200) {
        moved = false;
        for (var i = 0; i < atoms.length; i++) {
          if (y > atoms[i].lo + 0.01 && y < atoms[i].hi - 0.01) {
            y = atoms[i].lo;
            moved = true;
          }
        }
      }
      if (y <= y0 + ph * 0.15) y = y0 + ph;
      /* next page starts at the first thing that begins after the break */
      var nxt = 1e9;
      col.items.forEach(function (it) {
        if (it.y >= y - 0.5 && it.y < nxt) nxt = it.y;
      });
      if (nxt > total) break;
      starts.push(nxt);
      y0 = nxt;
    }
    return starts;
  }

  /* ---------- images ---------- */
  async function jpegFor(src) {
    /* returns {bytes,w,h,comps}. Non-JPEG (png/webp) is re-encoded through a canvas. */
    var data = src;
    if (!/^data:image\/jpeg;base64,/.test(data)) {
      data = await new Promise(function (res, rej) {
        var im = new Image();
        im.onload = function () {
          var c = document.createElement("canvas");
          c.width = im.naturalWidth;
          c.height = im.naturalHeight;
          var x = c.getContext("2d");
          x.fillStyle = "#fff";
          x.fillRect(0, 0, c.width, c.height);
          x.drawImage(im, 0, 0);
          res(c.toDataURL("image/jpeg", 0.9));
        };
        im.onerror = function () {
          rej(new Error("image"));
        };
        im.src = src;
      });
    }
    var b = b64ToBytes(data.replace(/^data:image\/jpeg;base64,/, ""));
    var w = 0,
      h = 0,
      comps = 3;
    for (var i = 2; i < b.length - 9;) {
      if (b[i] !== 0xff) {
        i++;
        continue;
      }
      var m = b[i + 1];
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
        h = (b[i + 5] << 8) | b[i + 6];
        w = (b[i + 7] << 8) | b[i + 8];
        comps = b[i + 9];
        break;
      }
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
    if (!w || !h) throw new Error("image");
    return { bytes: b, w: w, h: h, comps: comps };
  }

  /* ---------- main ---------- */
  function ascii(s) {
    return String(s).replace(/[^\x20-\x7e]/g, function (c) {
      return encodeURIComponent(c);
    });
  }
  function roundedPath(x, y, w, h, r) {
    if (r <= 0) return fmt(x) + " " + fmt(y) + " " + fmt(w) + " " + fmt(h) + " re";
    var k = 0.5523 * r;
    return (
      [
        [x + r, y, "m"],
        [x + w - r, y, "l"],
      ]
        .map(function (a) {
          return fmt(a[0]) + " " + fmt(a[1]) + " " + a[2];
        })
        .join("\n") +
      "\n" +
      [
        [x + w - r + k, y, x + w, y + r - k, x + w, y + r],
        [x + w, y + h - r, null],
        [x + w, y + h - r + k, x + w - r + k, y + h, x + w - r, y + h],
        [x + r, y + h, null],
        [x + r - k, y + h, x, y + h - r + k, x, y + h - r],
        [x, y + r, null],
        [x, y + r - k, x + r - k, y, x + r, y],
      ]
        .map(function (a) {
          if (a[2] === null) return fmt(a[0]) + " " + fmt(a[1]) + " l";
          return a.map(fmt).join(" ") + " c";
        })
        .join("\n") +
      "\nh"
    );
  }

  /* opts: {html, paperMm:[w,h], marginMm, title, author, lang, photo} -> Uint8Array */
  async function generate(opts) {
    var V = root.CVVENDOR;
    if (!V || !V.fontkit || typeof CompressionStream !== "function") throw new Error("unsupported");
    await resetFonts();
    var wpx = (opts.paperMm[0] * 96) / 25.4,
      hpx = (opts.paperMm[1] * 96) / 25.4,
      pm = (opts.marginMm * 96) / 25.4;
    var box = document.createElement("div");
    box.setAttribute("dir", "ltr");
    box.setAttribute("aria-hidden", "true");
    box.style.cssText =
      "position:fixed;left:0;top:0;width:" +
      opts.paperMm[0] +
      "mm;opacity:0;pointer-events:none;z-index:-1;background:#fff;--pm:" +
      opts.marginMm +
      "mm";
    box.innerHTML = opts.html; /* html comes from renderCV(), which escapes all CV text */
    document.body.appendChild(box);
    var pdfBytes;
    try {
      void box.offsetHeight;
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await new Promise(function (r) {
        setTimeout(r, 30);
      });
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      var cvEl = box.querySelector(".cv") || box;
      var br = box.getBoundingClientRect();
      var base = { x: br.left, y: br.top };
      var total = cvEl.getBoundingClientRect().height;
      var col = collect(box, base);
      var ph = hpx - 2 * pm;
      var starts = paginate(col, total, ph);

      /* shape all text first (this registers the glyphs that each font subset needs) */
      for (var i = 0; i < col.items.length; i++) {
        var it = col.items[i];
        if (it.t !== "text") continue;
        var sh = await shapeFragment(
          it.str,
          it.levels,
          it.style.dir === "rtl" ? 1 : 0,
          it.style.family,
          it.style.bold,
          it.style.size,
          it.style.nolig,
        );
        it.shaped = sh;
        var f = sh.first;
        var asc = f ? f.asc : 1000,
          desc = f ? f.desc : 300;
        it.base = it.y + (it.h * asc) / (asc + desc);
        /* keep the line where the browser put it, even if our width differs a little */
        it.px = it.x;
      }
      for (var ii = 0; ii < col.items.length; ii++) {
        var im = col.items[ii];
        if (im.t === "img") {
          try {
            im.jpg = await jpegFor(im.src);
          } catch (e) {
            im.jpg = null;
          }
        }
      }

      var W = new Writer();
      var catalog = W.reserve(),
        pages = W.reserve(),
        info = W.reserve();
      /* fonts */
      var fontIds = {},
        fontOrder = [];
      Object.keys(fontCache).forEach(function () {});
      var recs = [];
      for (var k in fontCache) recs.push(await fontCache[k]);
      for (var ri = 0; ri < recs.length; ri++) {
        var rec = recs[ri];
        if (!rec.sub) continue;
        var tag = "";
        for (var q = 0; q < 6; q++) tag += String.fromCharCode(65 + ((ri * 7 + q * 3 + rec.next) % 26));
        var ps = (rec.fk.postscriptName || "Font").replace(/[^A-Za-z0-9\-]/g, "");
        var ttf = rec.sub.encode ? await encodeSubset(rec.sub) : null;
        var fileId = W.add("<< /Length1 " + ttf.length + " /Filter /FlateDecode >>", await deflate(ttf));
        var bb = rec.fk.bbox;
        var sc = 1000 / rec.upem;
        var desc = W.add(
          "<< /Type /FontDescriptor /FontName /" +
            tag +
            "+" +
            ps +
            " /Flags 4 /FontBBox [" +
            [bb.minX * sc, bb.minY * sc, bb.maxX * sc, bb.maxY * sc]
              .map(function (v) {
                return Math.round(v);
              })
              .join(" ") +
            "] /ItalicAngle 0 /Ascent " +
            Math.round(rec.asc * sc) +
            " /Descent " +
            -Math.round(rec.desc * sc) +
            " /CapHeight " +
            Math.round((rec.fk.capHeight || rec.asc * 0.7) * sc) +
            " /StemV 80 /FontFile2 " +
            fileId +
            " 0 R >>",
        );
        var nids = Object.keys(rec.adv)
          .map(Number)
          .sort(function (a, b) {
            return a - b;
          });
        var wArr =
          "[" +
          nids
            .map(function (n) {
              return n + " [" + rec.adv[n] + "]";
            })
            .join(" ") +
          "]";
        var cid = W.add(
          "<< /Type /Font /Subtype /CIDFontType2 /BaseFont /" +
            tag +
            "+" +
            ps +
            " /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor " +
            desc +
            " 0 R /CIDToGIDMap /Identity /DW 1000 /W " +
            wArr +
            " >>",
        );
        var cm =
          "/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n";
        for (var a = 0; a < nids.length; a += 100) {
          var chunk = nids.slice(a, a + 100).filter(function (n) {
            return rec.uni[n];
          });
          if (!chunk.length) continue;
          cm += chunk.length + " beginbfchar\n";
          chunk.forEach(function (n) {
            var u = String.fromCodePoint.apply(null, rec.uni[n]);
            cm += "<" + hex4(n) + "> <" + utf16hex(u).slice(4) + ">\n";
          });
          cm += "endbfchar\n";
        }
        cm += "endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend";
        var tu = W.add("<< /Filter /FlateDecode >>", await deflate(enc(cm)));
        var fid = W.add(
          "<< /Type /Font /Subtype /Type0 /BaseFont /" +
            tag +
            "+" +
            ps +
            " /Encoding /Identity-H /DescendantFonts [" +
            cid +
            " 0 R] /ToUnicode " +
            tu +
            " 0 R >>",
        );
        fontIds[rec.name] = { id: fid, res: "F" + (fontOrder.length + 1) };
        fontOrder.push(rec.name);
      }
      /* images */
      var imgIds = {},
        imgN = 0;
      for (var m2 = 0; m2 < col.items.length; m2++) {
        var imi = col.items[m2];
        if (imi.t === "img" && imi.jpg) {
          var jid = W.add(
            "<< /Type /XObject /Subtype /Image /Width " +
              imi.jpg.w +
              " /Height " +
              imi.jpg.h +
              " /ColorSpace " +
              (imi.jpg.comps === 1 ? "/DeviceGray" : "/DeviceRGB") +
              " /BitsPerComponent 8 /Filter /DCTDecode >>",
            imi.jpg.bytes,
          );
          imi.res = "Im" + ++imgN;
          imi.rid = jid;
        }
      }

      /* pages */
      var pageIds = [];
      var pageH = hpx * PX,
        pageW = wpx * PX;
      for (var pi = 0; pi < starts.length; pi++) {
        var y0 = starts[pi],
          y1 = pi + 1 < starts.length ? starts[pi + 1] : 1e9;
        var ops = [];
        var used = { f: {}, i: {} };
        function Y(y) {
          return pageH - (y - y0 + pm) * PX;
        }
        function clipTo(ops) {
          ops.push(
            "q " +
              fmt(0) +
              " " +
              fmt(pageH - (pm + Math.min(y1 - y0, ph)) * PX) +
              " " +
              fmt(pageW) +
              " " +
              fmt(Math.min(y1 - y0, ph) * PX) +
              " re W n",
          );
        }
        var annots = [];
        col.items.forEach(function (it) {
          var top = it.y,
            bot = it.y + (it.h || it.d || 0);
          if (it.t === "dot") {
            top = it.y - it.d;
            bot = it.y + it.d;
          }
          if (bot <= y0 + 0.01 || top >= y1 - 0.01) return;
          if (it.t === "rect") {
            clipTo(ops);
            ops.push(rgb(it.c));
            ops.push(roundedPath(it.x * PX, Y(it.y + it.h), it.w * PX, it.h * PX, it.r * PX) + " f");
            ops.push("Q");
          } else if (it.t === "dot") {
            var rr = (it.d / 2) * PX,
              cx = it.x * PX,
              cy = Y(it.y),
              kk = 0.5523 * rr;
            ops.push(rgb(it.c));
            ops.push(
              [
                fmt(cx + rr) + " " + fmt(cy) + " m",
                [cx + rr, cy + kk, cx + kk, cy + rr, cx, cy + rr].map(fmt).join(" ") + " c",
                [cx - kk, cy + rr, cx - rr, cy + kk, cx - rr, cy].map(fmt).join(" ") + " c",
                [cx - rr, cy - kk, cx - kk, cy - rr, cx, cy - rr].map(fmt).join(" ") + " c",
                [cx + kk, cy - rr, cx + rr, cy - kk, cx + rr, cy].map(fmt).join(" ") + " c f",
              ].join("\n"),
            );
          } else if (it.t === "img" && it.jpg) {
            used.i[it.res] = it.rid;
            /* object-fit: cover */
            var iw = it.jpg.w,
              ih = it.jpg.h,
              s = Math.max(it.w / iw, it.h / ih),
              dw = iw * s,
              dh = ih * s,
              dx = it.x + (it.w - dw) / 2,
              dy = it.y + (it.h - dh) / 2;
            ops.push("q");
            ops.push(roundedPath(it.x * PX, Y(it.y + it.h), it.w * PX, it.h * PX, it.r * PX) + " W n");
            ops.push(
              [dw * PX, 0, 0, dh * PX, dx * PX, Y(dy + dh)].map(fmt).join(" ") + " cm /" + it.res + " Do",
            );
            ops.push("Q");
          } else if (it.t === "text" && it.shaped) {
            drawText(it, ops, used, Y, fontIds);
          }
        });
        col.links.forEach(function (lk) {
          if (lk.y + lk.h <= y0 || lk.y >= y1) return;
          var x1 = lk.x * PX,
            x2 = (lk.x + lk.w) * PX,
            yb = Y(lk.y + lk.h),
            yt = Y(lk.y);
          annots.push(
            W.add(
              "<< /Type /Annot /Subtype /Link /Rect [" +
                [x1, yb, x2, yt].map(fmt).join(" ") +
                "] /Border [0 0 0] /A << /S /URI /URI (" +
                ascii(lk.href).replace(/[\\()]/g, "\\$&") +
                ") >> >>",
            ),
          );
        });
        var content = await deflate(enc(ops.join("\n")));
        var cId = W.add("<< /Filter /FlateDecode >>", content);
        var fres = Object.keys(used.f)
          .map(function (n) {
            return "/" + fontIds[n].res + " " + fontIds[n].id + " 0 R";
          })
          .join(" ");
        var ires = Object.keys(used.i)
          .map(function (n) {
            return "/" + n + " " + used.i[n] + " 0 R";
          })
          .join(" ");
        var pid = W.add(
          "<< /Type /Page /Parent " +
            pages +
            " 0 R /MediaBox [0 0 " +
            fmt(pageW) +
            " " +
            fmt(pageH) +
            "] /Resources << /Font << " +
            fres +
            " >> /XObject << " +
            ires +
            " >> >> /Contents " +
            cId +
            " 0 R" +
            (annots.length
              ? " /Annots [" +
                annots
                  .map(function (a) {
                    return a + " 0 R";
                  })
                  .join(" ") +
                "]"
              : "") +
            " >>",
        );
        pageIds.push(pid);
      }
      W.set(
        pages,
        "<< /Type /Pages /Kids [" +
          pageIds
            .map(function (p) {
              return p + " 0 R";
            })
            .join(" ") +
          "] /Count " +
          pageIds.length +
          " >>",
      );
      W.set(
        catalog,
        "<< /Type /Catalog /Pages " +
          pages +
          " 0 R /Lang (" +
          (opts.lang === "ar" ? "ar" : "en") +
          ") /ViewerPreferences << /DisplayDocTitle true >> >>",
      );
      var now = new Date();
      var d =
        "D:" +
        now.getUTCFullYear() +
        ("0" + (now.getUTCMonth() + 1)).slice(-2) +
        ("0" + now.getUTCDate()).slice(-2) +
        ("0" + now.getUTCHours()).slice(-2) +
        ("0" + now.getUTCMinutes()).slice(-2) +
        "00Z";
      W.set(
        info,
        "<< /Title <" +
          utf16hex(String(opts.title || "CV").slice(0, 150)) +
          "> /Author <" +
          utf16hex(String(opts.author || "").slice(0, 150)) +
          "> /Producer (CVMe) /CreationDate (" +
          d +
          ") >>",
      );
      pdfBytes = W.build(catalog, info);
      pdfBytes.pageCount = pageIds.length;
    } finally {
      box.remove();
    }
    return pdfBytes;
  }

  async function encodeSubset(sub) {
    var out = sub.encode();
    if (out && typeof out.then === "function") out = await out;
    return out instanceof Uint8Array ? out : new Uint8Array(out);
  }

  function drawText(it, ops, used, Y, fontIds) {
    var st = it.style,
      sh = it.shaped;
    var gl = [];
    /* Draw RTL runs in LOGICAL order (right to left) so that text extractors read Arabic correctly. */
    for (var a0 = 0; a0 < sh.glyphs.length;) {
      var b0 = a0;
      while (b0 < sh.glyphs.length && sh.glyphs[b0].run === sh.glyphs[a0].run) b0++;
      var chunk = sh.glyphs.slice(a0, b0);
      if (LOGICAL_ORDER && chunk[0].rtl) chunk.reverse();
      gl = gl.concat(chunk);
      a0 = b0;
    }
    if (!gl.length) return;
    var baseY = it.base;
    /* when the browser's line is clearly wider/narrower, keep our own width (shaping is exact) */
    var x0 = it.px;
    if (st.dir === "rtl" && Math.abs(sh.width - it.w) > 0.5)
      x0 = it.px + it.w - sh.width; /* keep right edge */
    /* no ActualText: it confuses some extractors; ToUnicode is enough */
    ops.push(rgb(st.color));
    var i = 0;
    while (i < gl.length) {
      var rec = gl[i].rec,
        yo = gl[i].y;
      var j = i;
      while (j < gl.length && gl[j].rec === rec && Math.abs(gl[j].y - yo) < 0.001) j++;
      var fid = fontIds[rec.name];
      used.f[rec.name] = 1;
      var parts = [],
        pdfPen = gl[i].x,
        arr = "[";
      for (var k = i; k < j; k++) {
        var g = gl[k];
        var d = g.x - pdfPen; /* px to move right before drawing this glyph */
        if (Math.abs(d) > 0.002) arr += " " + fmt((-d / st.size) * 1000);
        arr += " <" + hex4(g.nid) + ">";
        pdfPen = g.x + g.def;
      }
      arr += " ] TJ";
      ops.push(
        "BT /" +
          fid.res +
          " " +
          fmt(st.size * PX) +
          " Tf 1 0 0 1 " +
          fmt((x0 + gl[i].x) * PX) +
          " " +
          fmt(Y(baseY - yo)) +
          " Tm " +
          arr +
          " ET",
      );
      i = j;
    }
    if (st.under) {
      var th = Math.max(0.5, st.size * 0.06);
      ops.push(
        "q " +
          rgb(st.color) +
          " " +
          fmt(x0 * PX) +
          " " +
          fmt(Y(baseY + st.size * 0.12 + th)) +
          " " +
          fmt(sh.width * PX) +
          " " +
          fmt(th * PX) +
          " re f Q",
      );
    }
    /* end */
  }

  root.CVPDF = { generate: generate };
})(typeof window !== "undefined" ? window : globalThis);
