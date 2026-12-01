// Regression: mixed Arabic/English lines (language, certification, experience) must have the SAME
// visual word order in the generated PDF as in the on-screen preview. Bidi is resolved per text
// block, so " – " between a bold name and the next run must not jump to the other end.
// Usage: node tests/pdf-bidi.mjs
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { serve, launch, makeRunner } from "./lib.mjs";

const R = makeRunner("pdf-bidi");
const s = await serve();
const b = await launch(1100, 1300);
const p = await b.openPage(s.url);
try { execFileSync("pdftotext", ["-v"], { stdio: "ignore" }); } catch (e) { if (e.code === "ENOENT") { console.log("pdftotext (poppler-utils) is required"); process.exit(2); } }

// poppler returns Arabic words in visual glyph order (and splits lam-alef ligatures), so an Arabic word is compared by its letters only;
// the ORDER of words and dashes on the line is what this test checks.
const clean = (t) => { t = t.replace(/[\u202a-\u202e\u2066-\u2069\u200e\u200f\ufffc]/g, ""); return /[\u0600-\u06ff]/.test(t) ? Array.from(t).sort().join("") : t; };
const CASES = {
  ar: { dir: "rtl", font: "Cairo", data: {
    languages: [{ name: "English", level: "Fluent" }, { name: "العربية", level: "اللغة الأم" }, { name: "Deutsch", level: "B1" }],
    certs: [{ name: "Responsive Web Design", issuer: "freeCodeCamp", year: "2021" }, { name: "ISTQB", issuer: "Google", year: "2022" }, { name: "شهادة الويب", issuer: "Coursera", year: "2023" }] } },
  en: { dir: "ltr", font: "Inter", data: {
    languages: [{ name: "Arabic", level: "Native" }, { name: "English", level: "Fluent" }, { name: "العربية", level: "الأم" }],
    certs: [{ name: "شهادة تطوير الويب", issuer: "جامعة القاهرة", year: "2021" }, { name: "AWS Cloud Practitioner", issuer: "Amazon", year: "2022" }, { name: "Google شهادة", issuer: "Coursera", year: "2023" }] } },
};
const DOM_LINES = `(()=>{const out=[];const w=document.createTreeWalker(document.querySelector('.cv'),NodeFilter.SHOW_TEXT);const r=document.createRange();const rows=[];
  while(w.nextNode()){const n=w.currentNode;if(!n.parentElement.closest('li'))continue;const t=n.nodeValue;const re=/\\S+/g;let m;while((m=re.exec(t))){r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);const q=r.getClientRects();if(!q.length)continue;rows.push([m[0],q[0].top+q[0].height/2,q[0].left+q[0].width/2,q[0].height,[...document.querySelectorAll('li')].indexOf(n.parentElement.closest('li'))]);}}
  return JSON.stringify(rows)})()`;
function lines(rows, tol) {
  const ls = [];
  rows.sort((a, b) => a[1] - b[1]);
  for (const r of rows) { const l = ls.find((x) => x.k === r[4] && Math.abs(x.y - r[1]) < tol(r)); if (l) l.w.push(r); else ls.push({ y: r[1], k: r[4], w: [r] }); }
  return ls.map((l) => l.w.sort((a, b) => a[2] - b[2]).map((x) => clean(x[0])).join(" ")).filter(Boolean);
}
for (const [lang, c] of Object.entries(CASES)) {
  for (const id of ["t1", "t6", "t12", "t25", "t42"]) {
    await p.ev(`(()=>{const c=window.__cvb.state().cvs[0];c.photo='';window.__cvb.setTemplate('${id}','${c.dir}','${c.font}');const cv=window.__cvb.state().cvs[0];cv.data=window.__cvb.sample('${lang}');Object.assign(cv.data,${JSON.stringify(c.data)});window.__cvb.render();})()`);
    const dom = JSON.parse(await p.ev(DOM_LINES));
    const b64 = await p.ev(`(async()=>{const u=await window.__cvb.pdfBytes();let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)})()`);
    const f = `/tmp/cv-bidi-${lang}-${id}.pdf`;
    fs.writeFileSync(f, Buffer.from(b64, "base64"));
    const bb = execFileSync("pdftotext", ["-bbox", f, "-"], { encoding: "utf8" });
    const pdf = [...bb.matchAll(/xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</g)].map((m) => [m[5], (+m[2] + +m[4]) / 2, (+m[1] + +m[3]) / 2, +m[4] - +m[2]]);
    const pl = lines(pdf, (r) => r[3] * 0.5);
    const target = lines(dom, (r) => r[3] * 0.5).filter((l) => l.includes("–"));
    // a preview line must appear as a contiguous run of words on some PDF line (two-column templates put other columns on the same row)
    const bad = target.filter((l) => !pl.some((x) => x.includes(l)));
    R.ok(target.length >= 4 && bad.length === 0, `${lang}-${id}: ${target.length} mixed lines checked, ${bad.length} differ from preview ${bad.length ? JSON.stringify(bad.slice(0, 3)) : ""}`);
  }
}
b.close(); s.srv.close();
R.done();
process.exit(process.exitCode || 0);
