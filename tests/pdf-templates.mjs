// Generates a real PDF for every template (42) in Arabic and English, short and long (multi-page),
// then checks with poppler (pdftotext / pdffonts / pdfinfo) that text is real, selectable and correct.
// Usage: node tests/pdf-templates.mjs [outDir]
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { serve, launch, makeRunner } from "./lib.mjs";

const out = process.argv[2] || "/tmp/cv-pdf-tests";
fs.mkdirSync(out, { recursive: true });
const R = makeRunner("pdf-templates");
const s = await serve();
const b = await launch();
const p = await b.openPage(s.url);

const have = (cmd) => { try { execFileSync(cmd, ["-v"], { stdio: "ignore" }); return true; } catch (e) { return e.code !== "ENOENT"; } };
if (!have("pdftotext")) { console.log("pdftotext (poppler-utils) is required for this test"); process.exit(2); }

const norm = (t) => t.replace(/[\u202a-\u202e\u2066-\u2069\u200e\u200f]/g, "").replace(/\s+/g, " ");
const ids = await p.ev("Array.from({length:42},(_,i)=>'t'+(i+1))");
for (const lang of ["ar", "en"]) {
  for (const long of [false, true]) {
    for (const id of ids) {
      if (long && ![ "t1", "t6", "t12", "t18", "t25", "t30", "t42"].includes(id)) continue; // multi-page on a sample of templates
      await p.ev(`(()=>{const c=window.__cvb.state().cvs[0];c.photo='';window.__cvb.setTemplate('${id}','${lang === "ar" ? "rtl" : "ltr"}','${lang === "ar" ? "Cairo" : "Inter"}');
        const cv=window.__cvb.state().cvs[0];cv.data=window.__cvb.sample('${lang}');
        if(${long}){const e=cv.data.experience;for(let i=0;i<6;i++)e.push(JSON.parse(JSON.stringify(e[i%2])));}
        window.__cvb.render();})()`);
      const name = `${lang}-${long ? "long" : "short"}-${id}`;
      const b64 = await p.ev(`(async()=>{try{const u=await window.__cvb.pdfBytes();let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)}catch(e){return 'ERR '+e.stack}})()`);
      if (b64.startsWith("ERR")) { R.ok(false, `${name}: generation failed ${b64.slice(0, 200)}`); continue; }
      const f = `${out}/${name}.pdf`;
      fs.writeFileSync(f, Buffer.from(b64, "base64"));
      const text = norm(execFileSync("pdftotext", [f, "-"], { encoding: "utf8" }));
      const info = execFileSync("pdfinfo", [f], { encoding: "utf8" });
      const fonts = execFileSync("pdffonts", [f], { encoding: "utf8" });
      const d = lang === "ar" ? { n: "أحمد محمد علي", j: "مطور واجهات أمامية", k: "الملخص المهني" } : { n: "Sara Ahmed", j: "Frontend Developer", k: "Professional Summary" };
      const pages = +/Pages:\s+(\d+)/.exec(info)[1];
      const tl = text.toLowerCase();
      const okText = tl.includes(d.n.toLowerCase()) && tl.includes(d.j.toLowerCase()) && tl.includes(d.k.toLowerCase());
      const okFonts = /yes\s+yes\s+yes/.test(fonts) && !/\bno\s+no\s+/.test(fonts.split("\n").slice(2).join("\n"));
      const noCredit = !/Nidal|نضال|nidal-portfolio/.test(text);
      R.ok(okText && okFonts && noCredit && pages >= (long ? 2 : 1), `${name}: ${pages} page(s), text ${okText ? "ok" : "MISSING"}, fonts embedded ${okFonts}, no credit ${noCredit}`);
    }
  }
}
R.ok(p.logs.filter((l) => !/favicon/.test(l)).length === 0, "no console errors: " + JSON.stringify(p.logs.filter((l) => !/favicon/.test(l))));
b.close(); s.srv.close();
R.done();
process.exit(process.exitCode || 0);
