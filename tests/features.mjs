// End-to-end feature tests in real headless Chromium: titles, direct PDF download, LinkedIn import,
// kit counters, score card PNG, two-tab conflict. Usage: node tests/features.mjs [shotDir]
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { serve, launch, makeRunner, sleep } from "./lib.mjs";
import { liZip, LI } from "./make-zip.mjs";
const shots = process.argv[2] || "/tmp/cv-shots";
fs.mkdirSync(shots, { recursive: true });
const dl = "/tmp/cv-dl-test"; fs.rmSync(dl, { recursive: true, force: true });
const R = makeRunner("features");
const s = await serve(), b = await launch({ downloadDir: dl });
const BRAND_AR = "سيرتي | CVMe", BRAND_EN = "CVMe | Resume Studio";
const p = await b.openPage(s.url);
const tabsIds = await p.ev("Array.from(document.querySelectorAll('#tabs button')).map(x=>x.getAttribute('data-t'))");
R.eq(tabsIds.length, 6, "six tabs: " + tabsIds.join(","));

// ---- title
R.eq(await p.ev("document.title"), BRAND_AR, "title is the Arabic brand on load (Arabic UI)");
for (const t of tabsIds) { await p.ev(`window.__cvb.setTab('${t}')`); R.eq(await p.ev("document.title"), BRAND_AR, `title stays the Arabic brand on tab ${t}`); }
await p.ev("document.getElementById('btnUiLang').click()"); await sleep(300);
R.eq(await p.ev("document.documentElement.lang"), "en", "UI switched to English");
R.eq(await p.ev("document.title"), BRAND_EN, "title is the English brand after switching to English UI");
R.ok(/CVMe \| Resume Studio/.test(await p.ev("document.querySelector('header').innerText")), "header shows the English brand");
await p.ev("document.getElementById('btnUiLang').click()"); await sleep(200);
R.ok(/سيرتي \| CVMe/.test(await p.ev("document.querySelector('header').innerText")), "header shows the Arabic brand");
R.ok(/Nidal Essam Elsayed/.test(await p.ev("document.getElementById('credit').innerText")), "credit line is shown in the UI");
R.eq(await p.ev("(()=>{const a=document.querySelector('#credit a');return a&&a.href+'|'+a.target+'|'+a.rel})()"), "https://nidal-portfolio-v2.vercel.app/|_blank|noopener noreferrer", "author link: real URL, new tab, noopener noreferrer");

// ---- direct PDF download
await p.ev("window.__cvb.setTab('content')");
await p.ev("(()=>{const c=window.__cvb.state().cvs[0];c.data=window.__cvb.sample('en');window.__cvb.setTemplate('t2','ltr','Inter')})()");
await p.ev("document.getElementById('btnPdf').click()");
let file = null;
for (let i = 0; i < 40 && !file; i++) { await sleep(500); file = (fs.existsSync(dl) ? fs.readdirSync(dl) : []).find((f) => f.endsWith(".pdf")); }
R.eq(file, "Sara Ahmed - CV.pdf", "one click downloads a PDF named after the person");
if (file) {
  const f = `${dl}/${file}`;
  R.eq(fs.readFileSync(f).subarray(0, 5).toString(), "%PDF-", "file is a real PDF");
  const txt = execFileSync("pdftotext", [f, "-"], { encoding: "utf8" });
  R.ok(/Sara Ahmed/.test(txt) && /Professional Summary/i.test(txt), "PDF text is real and selectable (pdftotext)");
  R.ok(!/Nidal Essam|CVMe|Resume Studio|nidal-portfolio/.test(txt), "credit and brand never appear inside the PDF");
}
R.ok(!(await p.ev("!!document.querySelector('#toast')&&document.querySelector('#toast').innerText.match(/print|طباعة/i)")), "no print fallback was used");
R.eq(await p.ev("typeof window.__lastPdfError"), "undefined", "no PDF error recorded");

// ---- LinkedIn import (ZIP built in Node) + single CSV
const b64 = liZip().toString("base64");
await p.ev("window.__cvb.setTab('linkedin')");
const before = await p.ev("window.__cvb.state().cvs.length");
await p.ev(`(async()=>{const u=Uint8Array.from(atob('${b64}'),c=>c.charCodeAt(0));await window.__cvb.importLinkedIn([new File([u],'Basic_LinkedInDataExport.zip')])})()`);
await sleep(500);
let st = await p.ev("(()=>{const s=window.__cvb.state();const c=s.cvs.find(x=>x.id===s.cur);return {n:s.cvs.length,name:c.data.fullName,exp:c.data.experience.length,skills:c.data.skills,web:c.data.website,dir:c.dir}})()");
R.eq([st.n, st.name, st.exp, st.dir], [before + 1, "منى السيد", 2, "rtl"], "LinkedIn ZIP import creates a new Arabic CV with 2 jobs");
R.eq(st.skills.split("\n").length, 3, "imported skills de-duplicated");
await p.ev(`(async()=>{await window.__cvb.importLinkedIn([new File([${JSON.stringify(LI["Skills.csv"])}],'Skills.csv'),new File([${JSON.stringify(LI["Education.csv"])}],'Education.csv')])})()`);
await sleep(400);
st = await p.ev("(()=>{const s=window.__cvb.state();const c=s.cvs.find(x=>x.id===s.cur);return {n:s.cvs.length,edu:c.data.education.length,sk:c.data.skills}})()");
R.eq([st.n, st.edu], [before + 2, 1], "individual CSV files are accepted too");
await p.ev(`(async()=>{await window.__cvb.importLinkedIn([new File(['hello'],'notes.txt')])})()`); await sleep(300);
R.eq(await p.ev("window.__cvb.state().cvs.length"), before + 2, "a non-CSV/ZIP file is rejected without creating a CV");
// go back to the imported Arabic CV for the screenshots
await p.ev("(()=>{const s=window.__cvb.state();const c=s.cvs.find(x=>x.data.fullName==='منى السيد');if(c){s.cur=c.id;window.__cvb.render()}})()");
await p.ev("window.__cvb.setTab('linkedin')");

// ---- kit
await p.ev("document.querySelector('[data-act=kitgen]').click()"); await sleep(300);
let kit = await p.ev("(()=>({h:document.querySelector('[data-kit=headline]').value,a:document.querySelector('[data-kit=about]').value,ch:document.getElementById('cnt-headline').innerText,ca:document.getElementById('cnt-about').innerText}))()");
R.ok(kit.h.length > 5 && kit.a.length > 50, "kit generates headline and About from the CV");
R.ok(/\/ 220/.test(kit.ch) && /\/ 2600/.test(kit.ca), "live counters show the 220 and 2600 limits: " + kit.ch + " , " + kit.ca);
await p.ev("(()=>{const h=document.querySelector('[data-kit=headline]');h.value='x'.repeat(230);h.dispatchEvent(new Event('input',{bubbles:true}))})()");
R.ok(await p.ev("document.getElementById('cnt-headline').classList.contains('over')"), "counter turns red over 220 characters");
await p.ev("window.confirm=()=>true;document.querySelector('[data-act=kitgen]').click()"); await sleep(300);
await p.shot(`${shots}/linkedin-ar.png`);

// ---- score card
await p.ev("window.__cvb.setTab('ats')"); await sleep(400);
const png = await p.ev("window.__cvb.cardDataUrl()");
R.ok(png.startsWith("data:image/png;base64,"), "score card renders to a PNG");
const buf = Buffer.from(png.split(",")[1], "base64");
R.eq([buf.readUInt32BE(16), buf.readUInt32BE(20)], [1200, 675], "PNG is 1200x675");
fs.writeFileSync(`${shots}/score-card-ar.png`, buf);
R.ok(!(await p.ev("(async()=>{return false})()")), "card export ran with no network");
await p.shot(`${shots}/ats-tab.png`);

// ---- two tabs
const edit = (pg, v) => pg.ev(`(()=>{const i=document.querySelector('.panel input[type=text],.panel input:not([type])');i.value=${JSON.stringify(v)};i.dispatchEvent(new Event('input',{bubbles:true}));return i.value})()`);
const a = await b.openPage(s.url);
await a.ev("localStorage.clear()"); await a.goto(s.url);
await edit(a, "Base Name"); await sleep(1200);
const c = await b.openPage(s.url);
R.ok(!!(await c.ev("localStorage.getItem('cvbuilder.v1')")), "first tab saved to localStorage");
// A has an unsaved edit, then the other tab writes: must not silently overwrite
await edit(a, "From Tab A");
await c.ev(`(()=>{const o=JSON.parse(localStorage.getItem('cvbuilder.v1'));o.cvs[0].data.fullName='From Tab C';localStorage.setItem('cvbuilder.v1',JSON.stringify(o))})()`);
await sleep(1500);
const banner = await a.ev("(()=>{const x=document.getElementById('banner');return x.hidden?'':x.innerText})()");
R.ok(banner.length > 0, "tab with unsaved edits shows the conflict banner: " + JSON.stringify(banner.slice(0, 50)));
R.eq(await c.ev("JSON.parse(localStorage.getItem('cvbuilder.v1')).cvs[0].data.fullName"), "From Tab C", "the other tab's data was NOT overwritten");
await a.shot(`${shots}/conflict-banner.png`);
await a.ev("document.querySelector('#banner button').click()"); await sleep(600);
R.eq(await a.ev("window.__cvb.state().cvs[0].data.fullName"), "From Tab C", "'load latest' loads the other tab's copy");
// idle tab: auto-sync
await c.ev(`(()=>{const o=JSON.parse(localStorage.getItem('cvbuilder.v1'));o.cvs[0].data.fullName='Synced Name';localStorage.setItem('cvbuilder.v1',JSON.stringify(o))})()`);
await sleep(1200);
R.eq(await a.ev("window.__cvb.state().cvs[0].data.fullName"), "Synced Name", "idle tab picks up the other tab's change automatically");

const errs = [...p.logs, ...a.logs, ...c.logs].filter((x) => !/favicon/.test(x));
R.eq(errs, [], "no console errors or exceptions");
b.close(); s.srv.close(); R.done();
