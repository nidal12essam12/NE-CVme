// Browser-level security tests with hostile input. Usage: node tests/security.mjs
import fs from "node:fs";
import { serve, launch, makeRunner, sleep, APP_DIR } from "./lib.mjs";
import { makeZip } from "./make-zip.mjs";
import zlib from "node:zlib";
const R = makeRunner("security");
const s = await serve(), b = await launch();
const p = await b.openPage(s.url);
const XSS = ['<img src=x onerror="window.__x=1">', '<script>window.__x=1</script>', '"><svg onload=window.__x=1>', "javascript:window.__x=1", "{{constructor.constructor('window.__x=1')()}}"];

// CSP
const html = fs.readFileSync(APP_DIR + "/index.html", "utf8");
const csp = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
R.eq(csp, "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'", "CSP is the strict policy (no unsafe-eval, no remote sources, connect-src none)");
R.ok(!/<script(?![^>]*\bsrc=)[^>]*>/i.test(html), "no inline scripts in index.html");
const own = ["app.js", "zip.js", "linkedin.js", "kit.js", "card.js", "pdf.js", "analyzer.js"].map((f) => fs.readFileSync(APP_DIR + "/" + f, "utf8")).join("\n");
R.ok(!/\beval\s*\(|new Function\s*\(|document\.write\s*\(/.test(own), "app code has no eval, new Function or document.write");

// hostile CV fields through JSON-like state, then render everywhere
for (const x of XSS) {
  await p.ev(`(()=>{const c=window.__cvb.state().cvs[0];const d=c.data;const X=${JSON.stringify(x)};
    d.fullName=X;d.jobTitle=X;d.summary=X;d.website=X;d.linkedin=X;d.email=X;d.skills=X;d.experience[0].title=X;d.experience[0].company=X;d.experience[0].desc=X;d.projects&&d.projects[0]&&(d.projects[0].link=X);
    window.__cvb.render();})()`);
  for (const t of ["content", "design", "ats", "match", "linkedin", "files"]) { await p.ev(`window.__cvb.setTab('${t}')`); }
  await sleep(100);
  R.eq(await p.ev("window.__x"), undefined, "XSS payload does not execute: " + x.slice(0, 30));
}
R.eq(await p.ev("document.querySelectorAll('#preview img[onerror],#preview script,#preview svg,#preview [onload],[onerror]').length"), 0, "no injected elements or handlers anywhere in the DOM");
R.eq(await p.ev("Array.from(document.querySelectorAll('a[href]')).filter(a=>/^\\s*(javascript|data|vbscript):/i.test(a.getAttribute('href'))).length"), 0, "no javascript:/data: links rendered");
R.eq(await p.ev("Array.from(document.querySelectorAll('a[target=_blank]')).filter(a=>!/noopener/.test(a.rel)).length"), 0, "every target=_blank link has noopener");
// sanitizeCv on hostile storage content
const pol = await p.ev(`(()=>{const c=window.__cvb.sanitizeCv(JSON.parse('{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":2}},"data":{"__proto__":{"polluted":3},"fullName":"x"}}'));return [({}).polluted,Object.prototype.polluted,typeof c.data.fullName]})()`);
R.eq(pol, [null, null, "string"].map((v, i) => (i < 2 ? undefined : v)).map((v) => (v === undefined ? null : v)), "prototype pollution via imported JSON has no effect");
// huge values are capped when sanitising
const lens = await p.ev(`(()=>{const c=window.__cvb.sanitizeCv({data:{fullName:'A'.repeat(5e6),summary:'B'.repeat(5e6),skills:'C'.repeat(5e6)}});return [c.data.fullName.length,c.data.summary.length,c.data.skills.length]})()`);
R.ok(lens.every((n) => n < 100000), "huge field values are truncated on load: " + lens.join(","));

// corrupt / hostile localStorage
for (const [label, val] of [["invalid JSON", "{not json"], ["wrong type", "123"], ["null cvs", '{"cvs":null}'], ["array of junk", '{"cvs":[1,"a",null,{"data":5}]}'], ["huge", JSON.stringify({ cvs: [{ data: { fullName: "x".repeat(3e6) } }] })]]) {
  const q = await b.openPage(s.url);
  await q.ev(`localStorage.setItem('cvbuilder.v1',${JSON.stringify(val)})`); await q.goto(s.url);
  const ok = await q.ev("!!window.__cvb && window.__cvb.state().cvs.length>=1 && document.querySelector('.paper,#paper')!==null");
  R.ok(ok && q.logs.filter((l) => !/favicon|404/.test(l)).length === 0, `corrupt localStorage (${label}) does not break the app`);
  q.close();
}

// filenames
const names = ["../../etc/passwd", 'a/b\\c:d*e?f"g<h>i|j', "\u202eexe.fdp", "x".repeat(300), "", "   ", "CON", "نضال عصام"];
for (const n of names) {
  const f = await p.ev(`(()=>{const c=window.__cvb.state().cvs[0];c.data.fullName=${JSON.stringify(n)};return window.__cvb.pdfFileName()})()`);
  R.ok(f.endsWith(".pdf") && !/[\/\\:*?"<>|\u202a-\u202e\u2066-\u2069\x00-\x1f]/.test(f) && f.length <= 100 && !f.startsWith("."), `PDF filename is safe for ${JSON.stringify(n.slice(0, 20))} -> ${JSON.stringify(f.slice(0, 30))}`);
}

// hostile import through the real import path
const evil = (rows) => makeZip([{ name: "Profile.csv", data: rows }]).toString("base64");
const imp = (z, nm = "x.zip") => p.ev(`(async()=>{const u=Uint8Array.from(atob('${z}'),c=>c.charCodeAt(0));const n=window.__cvb.state().cvs.length;await window.__cvb.importLinkedIn([new File([u],${JSON.stringify(nm)})]);return window.__cvb.state().cvs.length-n})()`);
const before = await p.ev("window.__cvb.state().cvs.length");
const added = await imp(evil('First Name,Last Name,Headline,Summary,Websites\n"<img src=x onerror=window.__x=1>","=cmd|\' /C calc\'!A0","@SUM(1+1)","<script>window.__x=1</script>","[A:javascript:window.__x=1]"\n'));
R.eq(added, 1, "hostile CSV imports as plain text");
const cv = await p.ev("(()=>{const s=window.__cvb.state();const d=s.cvs.find(x=>x.id===s.cur).data;return [d.fullName,d.website,d.summary]})()");
R.ok(!/[<>]/.test(cv.join("")) && cv[1] === "", "imported CV contains no markup and no unsafe link: " + JSON.stringify(cv).slice(0, 80));
R.eq(await p.ev("window.__x"), undefined, "import payload did not execute");
// zip bomb through the UI path
const bomb = makeZip([{ name: "Skills.csv", data: "x", rawBody: zlib.deflateRawSync(Buffer.alloc(120 * 1024 * 1024)), lieSize: 10 }]).toString("base64");
const t0 = Date.now(); const n2 = await imp(bomb);
R.ok(n2 === 0 && Date.now() - t0 < 15000, `zip bomb rejected in the page in ${Date.now() - t0}ms, no CV created`);
R.eq(await imp(Buffer.from("garbage").toString("base64")), 0, "garbage ZIP rejected");
R.eq(await imp(evil("a".repeat(9 * 1024 * 1024))), 0, "9MB CSV cell rejected or ignored without hanging/creating a CV");
R.eq(await p.ev("(async()=>{const n=window.__cvb.state().cvs.length;await window.__cvb.importLinkedIn([new File(['x'],'../../evil.zip')]);return window.__cvb.state().cvs.length-n})()"), 0, "odd file names are rejected");

// score card never contains the credit, name is opt-in
const png = await p.ev("window.__cvb.cardDataUrl()");
R.ok(png.startsWith("data:image/png"), "score card export works with hostile data present");

// network: only app files were ever requested
const bad = s.seen.filter((u) => !/^\/(?:$|index\.html|[\w.-]+\.(?:js|css)|fonts\/[\w.-]+|fonts-pdf\/[\w.-]+|favicon\.ico|\?.*)/.test(u.split("?")[0] === "/" ? "/" : u));
R.eq(bad, [], "the browser requested only local app files (no external requests): " + s.seen.length + " requests");
R.eq(await p.ev("(()=>{try{return typeof fetch('https://example.com').then}catch(e){return 'blocked'}})()") && await p.ev("fetch('https://example.com').then(()=>'LOADED',()=>'BLOCKED')"), "BLOCKED", "fetch() to the internet is blocked by the CSP");
b.close(); s.srv.close(); R.done();
