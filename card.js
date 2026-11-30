/* Shareable ATS score card: drawn on a canvas, so it works offline and Arabic is shaped by the browser.
   opts: {lang, score, band, rules:[{sev,msg}], name, brand, labels:{...}} */
(function (root) {
  "use strict";
  var W = 1200,
    H = 675;
  var COL = {
    good: ["#15803d", "#dcfce7"],
    mid: ["#b45309", "#fef3c7"],
    low: ["#b91c1c", "#fee2e2"],
  };
  var FONT = '"Cairo","Inter","Tajawal",sans-serif';

  function wrap(ctx, text, maxW, maxLines) {
    var words = String(text).split(/\s+/),
      lines = [],
      cur = "";
    words.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (ctx.measureText(t).width <= maxW || !cur) cur = t;
      else {
        lines.push(cur);
        cur = w;
      }
    });
    if (cur) lines.push(cur);
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…";
    }
    return lines;
  }

  function draw(canvas, o) {
    var rtl = o.lang === "ar",
      L = o.labels,
      c = COL[o.band] || COL.mid;
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext("2d");
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.textBaseline = "alphabetic";
    var edge = rtl ? W - 64 : 64,
      al = rtl ? "right" : "left";

    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = c[0];
    ctx.fillRect(0, 0, W, 14);

    /* brand */
    ctx.textAlign = al;
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 34px " + FONT;
    ctx.fillText(o.brand, edge, 78);
    ctx.fillStyle = "#475569";
    ctx.font = "600 24px " + FONT;
    ctx.fillText(L.title, edge, 118);
    if (o.name) {
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 28px " + FONT;
      ctx.fillText(o.name, edge, 164);
    }

    /* score ring */
    var cx = rtl ? 250 : W - 250,
      cy = 300,
      R = 130;
    ctx.lineWidth = 26;
    ctx.strokeStyle = "#e2e8f0";
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = c[0];
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.max(0, Math.min(100, o.score))) / 100);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.direction = "ltr";
    ctx.fillStyle = c[0];
    ctx.font = "800 96px " + FONT;
    ctx.fillText(String(o.score), cx, cy + 32);
    ctx.fillStyle = "#64748b";
    ctx.font = "600 24px " + FONT;
    ctx.fillText("/ 100", cx, cy + 72);
    ctx.direction = rtl ? "rtl" : "ltr";
    /* band pill */
    ctx.font = "700 28px " + FONT;
    var bw = Math.max(180, ctx.measureText(o.bandText).width + 56);
    ctx.fillStyle = c[1];
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(cx - bw / 2, cy + 130, bw, 56, 28);
    else ctx.rect(cx - bw / 2, cy + 130, bw, 56);
    ctx.fill();
    ctx.fillStyle = c[0];
    ctx.fillText(o.bandText, cx, cy + 169);

    /* counts + top issues */
    ctx.textAlign = al;
    var textW = W - 64 - 64 - 2 * 130 - 160;
    var n = { ok: 0, warn: 0, bad: 0 };
    o.rules.forEach(function (r) {
      n[r.sev === "bad" ? "bad" : r.sev === "warn" ? "warn" : "ok"]++;
    });
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 28px " + FONT;
    ctx.fillText(L.counts.replace("{ok}", n.ok).replace("{warn}", n.warn).replace("{bad}", n.bad), edge, 232);
    var issues = o.rules.filter(function (r) {
      return r.sev === "bad" || r.sev === "warn";
    });
    var y = 292;
    ctx.font = "600 25px " + FONT;
    if (!issues.length) {
      ctx.fillStyle = "#15803d";
      ctx.fillText(L.none, edge, y);
    }
    issues.slice(0, 5).forEach(function (r) {
      var lines = wrap(ctx, r.msg, textW - 40, 2);
      ctx.fillStyle = r.sev === "bad" ? "#b91c1c" : "#b45309";
      ctx.fillText("●", edge, y);
      ctx.fillStyle = "#1e293b";
      lines.forEach(function (ln, i) {
        ctx.fillText(ln, rtl ? edge - 40 : edge + 40, y + i * 32);
      });
      y += lines.length * 32 + 18;
    });
    if (issues.length > 5) {
      ctx.fillStyle = "#64748b";
      ctx.fillText(L.more.replace("{n}", issues.length - 5), edge, y);
    }

    /* footer */
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(64, H - 84, W - 128, 2);
    ctx.fillStyle = "#64748b";
    ctx.font = "600 21px " + FONT;
    ctx.fillText(L.disclaimer, edge, H - 40);
    return canvas;
  }

  var api = { draw: draw, W: W, H: H };
  root.CVCARD = api;
})(typeof window !== "undefined" ? window : globalThis);
