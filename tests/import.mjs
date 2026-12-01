// CV file import in a real headless Chromium: upload -> preview -> edit -> apply. Usage: node tests/import.mjs [shotDir]
import fs from "node:fs";
import path from "node:path";
import { serve, launch, makeRunner, sleep, APP_DIR } from "./lib.mjs";
const shots = process.argv[2] || "/tmp/cv-shots"; fs.mkdirSync(shots, { recursive: true });
const FX = path.join(APP_DIR, "tests/fixtures");
const R = makeRunner("import-ui");
const s = await serve(), b = await launch();
const p = await b.openPage(s.url);
async function upload(file) {
  const doc = await p.send("DOM.getDocument", { depth: -1 });
  const q = await p.send("DOM.querySelector", { nodeId: doc.result.root.nodeId, selector: "#cvInput" });
  await p.send("DOM.setFileInputFiles", { nodeId: q.result.nodeId, files: [path.join(FX, file)] });
  for (let i = 0; i < 40; i++) { await sleep(150); if (await p.ev("!!document.querySelector('#ciForm') || !document.getElementById('banner').hidden")) break; }
  await sleep(300);
}
const val = (sel) => p.ev(`(document.querySelector('${sel}')||{}).value`);
R.ok(await p.ev("!!document.querySelector('[data-act=cvimport]')"), "import button is on the content tab");
R.ok(await p.ev("!!document.querySelector('[data-act=cvpaste]')"), "paste button is on the content tab");

// ---- Arabic PDF
await upload("cv_ar_chrome.pdf");
R.ok(await p.ev("!document.getElementById('impRoot').hidden"), "preview opens after choosing a PDF");
R.eq(await val('[data-cp="fullName"]'), "أحمد حسن محمود", "preview shows the name");
R.eq(await val('[data-cp="experience.0.title"]'), "مطور واجهات أمامية أول", "preview shows the job title");
R.ok((await p.ev("document.getElementById('ciPaper').innerText")).includes("أحمد حسن محمود"), "right side renders the CV with the name");
await p.shot(shots + "/60-import-preview-ar.png");
// edit in the preview -> right side updates
await p.ev(`(()=>{const e=document.querySelector('[data-cp="fullName"]');e.value='أحمد حسن (معدّل)';e.dispatchEvent(new Event('input',{bubbles:true}))})()`); await sleep(400);
R.ok((await p.ev("document.getElementById('ciPaper').innerText")).includes("معدّل"), "editing a field updates the preview");
// remove one skill-less entry: delete first language
const nLang = await p.ev("document.querySelectorAll('[data-ci=del][data-l=languages]').length");
await p.ev("document.querySelector('[data-ci=del][data-l=languages]').click()"); await sleep(200);
R.eq(await p.ev("document.querySelectorAll('[data-ci=del][data-l=languages]').length"), nLang - 1, "an extracted entry can be removed");
const before = await p.ev("window.__cvb.state().cvs.length");
await p.ev("document.querySelector('[data-ci=apply]').click()"); await sleep(500);
R.eq(await p.ev("window.__cvb.state().cvs.length"), before + 1, "apply adds a new CV");
R.eq(await p.ev("window.__cvb.state().cvs.at(-1).data.fullName"), "أحمد حسن (معدّل)", "the edited data is what was applied");
R.eq(await p.ev("window.__cvb.state().cvs.at(-1).dir"), "rtl", "Arabic CV gets RTL");
R.ok(await p.ev("document.getElementById('impRoot').hidden"), "preview closes after apply");
R.ok((await p.ev("document.getElementById('paper').innerText")).includes("معدّل"), "the main preview shows the applied CV");
await p.shot(shots + "/61-import-applied.png");

// ---- English docx, replace mode keeps the design
await p.ev("window.__cvb.setTemplate && window.__cvb.state()");
const tplBefore = await p.ev("window.__cvb.state().cvs.find(c=>c.id===window.__cvb.state().cur).tpl");
await upload("cv_en.docx");
R.eq(await val('[data-cp="fullName"]'), "Ahmed Hassan", "docx: name");
await p.ev("document.querySelector('[data-ci=mode][value=replace]').click(); document.querySelector('[data-ci=mode][value=replace]').dispatchEvent(new Event('input',{bubbles:true}))"); await sleep(300);
p.send("Page.enable"); 
await p.ev("window.confirm=()=>true"); 
await p.ev("document.querySelector('[data-ci=apply]').click()"); await sleep(500);
R.eq(await p.ev("window.__cvb.state().cvs.find(c=>c.id===window.__cvb.state().cur).data.fullName"), "Ahmed Hassan", "replace mode puts the data in the current CV");
R.eq(await p.ev("window.__cvb.state().cvs.find(c=>c.id===window.__cvb.state().cur).tpl"), tplBefore, "replace mode keeps the template");

// ---- paste text
await p.ev("document.querySelector('[data-act=cvpaste]').click()"); await sleep(200);
await p.ev(`(()=>{const e=document.getElementById('ciPasteBox');e.value=${JSON.stringify(fs.readFileSync(path.join(FX, "chatgpt-markdown.txt"), "utf8"))};document.querySelector('[data-ci=extract]').click()})()`); await sleep(500);
R.eq(await val('[data-cp="fullName"]'), "Mohamed Ali", "paste: name");
R.ok(await p.ev("document.querySelectorAll('[data-ci=tosum]').length") >= 1, "paste: unplaced text is shown with a button");
await p.shot(shots + "/62-import-paste-en.png");
await p.ev("document.querySelector('[data-ci=tosum]').click()"); await sleep(200);
R.ok((await val('[data-cp="summary"]')).includes("Chess"), "unplaced text can be added to the summary");
await p.ev("document.querySelector('[data-ci=close]').click()"); await sleep(200);
R.ok(await p.ev("document.getElementById('impRoot').hidden"), "cancel closes without changes");

// ---- errors
await upload("chatgpt-markdown.txt".replace(".txt", ".txt")); await p.ev("document.querySelector('[data-ci=close]').click()");
fs.writeFileSync("/tmp/cv-bad.pdf", "not a pdf at all"); fs.copyFileSync("/tmp/cv-bad.pdf", path.join(FX, "_bad.pdf"));
await upload("_bad.pdf"); fs.rmSync(path.join(FX, "_bad.pdf"));
R.ok(/PDF/.test(await p.ev("document.getElementById('banner').innerText")), "a fake PDF shows a clear error");
R.ok(await p.ev("document.getElementById('impRoot').hidden"), "no preview for a failed file");

// ---- no network, CSP unchanged
R.eq(s.seen.filter((u) => !/^\/(index\.html|[\w\-.]+\.(js|css|woff2))?$|^\/fonts|^\/favicon\.ico$/.test(u)).length, 0, "only local files were requested");
const csp = await p.ev("document.querySelector('meta[http-equiv=Content-Security-Policy]').content");
R.ok(/default-src 'none'/.test(csp) && /connect-src 'none'/.test(csp) && !/unsafe-eval/.test(csp) && !/script-src[^;]*unsafe-inline/.test(csp), "CSP is still strict");
R.eq(p.logs.filter((l) => !/Failed to load resource/.test(l)).length, 0, "no console errors: " + p.logs.join(" | ").slice(0, 200));
// mobile layout
const m = await b.openPage(s.url, { w: 390, h: 800, mobile: true });
m.ev("1");
await m.shot(shots + "/63-mobile-start.png");
p.close(); m.close(); b.close(); s.srv.close();
R.done();
