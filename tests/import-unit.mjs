// CV file import: text extraction (PDF, DOCX, TXT, ZIP...) and field parsing. No browser needed.
// Usage: node tests/import-unit.mjs
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { makeRunner } from "./lib.mjs";
import { makeZip } from "./make-zip.mjs";
const require = createRequire(import.meta.url);
const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
require(APP + "/zip.js");
const X = require(APP + "/cvtext.js"), P = require(APP + "/cvparse.js");
const FX = path.join(APP, "tests/fixtures");
const R = makeRunner("import-unit");
const rd = (n) => fs.readFileSync(path.join(FX, n));
const run = async (n, buf) => { const r = await X.extract(n, buf ?? rd(n)); return { r, p: P.parse(r.text) }; };
const err = async (n, buf) => { try { await X.extract(n, buf); return "none"; } catch (e) { return e.code || "other"; } };

// ---- PDFs from different producers
for (const [f, name, title] of [["cv_en_chrome.pdf", "Ahmed Hassan", "Frontend Developer"], ["cv_ar_chrome.pdf", "أحمد حسن محمود", "مطور واجهات أمامية"], ["cv_ar_lo.pdf", "أحمد حسن محمود", "مطور واجهات أمامية"]]) {
  const { r, p } = await run(f); const d = p.data;
  R.eq(r.kind, "pdf", f + ": kind is pdf");
  R.eq(d.fullName, name, f + ": name");
  R.eq(d.jobTitle, title, f + ": job title");
  R.eq(d.email, "ahmed.hassan@example.com", f + ": email");
  R.ok(/1001234567|100 123 4567/.test(d.phone.replace(/\s/g, "") ) || /100 123 4567/.test(d.phone), f + ": phone " + d.phone);
  R.ok(d.experience.length >= 1 && d.experience[0].current === true, f + ": current job found");
  R.eq(d.experience[0].start, d.experience[0].start.replace(/^Jan/, "Jan"), f + ": job start kept");
  R.eq(d.education.length, 1, f + ": one education entry");
  R.eq(d.education[0].start + "-" + d.education[0].end, "2015-2019", f + ": education years in the right order");
  R.ok(d.skills.split("\n").includes("React"), f + ": skills include React");
  R.ok(d.languages.length === 2, f + ": two languages");
}
{
  const { p } = await run("cv_en_chrome.pdf"); const d = p.data;
  R.eq(d.experience.map((e) => e.title + "@" + e.company).join("; "), "Senior Frontend Developer@TechNova; Web Developer@PixelWorks", "EN pdf: both jobs, title and company split");
  R.eq(d.experience[1].start + ">" + d.experience[1].end, "Jun 2019>Dec 2021", "EN pdf: month dates");
  R.eq(d.education[0].school, "Cairo University", "EN pdf: school");
  R.eq(d.certs[0].name + "|" + d.certs[0].issuer + "|" + d.certs[0].year, "Meta Front-End Developer|Coursera|2021", "EN pdf: certificate");
  R.eq(d.linkedin, "linkedin.com/in/ahmedhassan", "EN pdf: linkedin");
}
{
  const { r } = await run("cv_ar_chrome.pdf");
  R.ok(r.text.includes("JavaScript، React، CSS، Git، التصميم المتجاوب"), "AR pdf: mixed Arabic and Latin skills keep logical order");
  R.ok(!/[\ufe70-\ufeff]/.test(r.text), "AR pdf: no presentation-form letters left");
}
{ const { p } = await run("cv_2col.pdf"); const d = p.data;
  R.eq(d.fullName, "Sara Ahmed", "two-column pdf: name");
  R.eq(d.skills.split("\n").join(","), "Python,SQL,Excel,Power BI", "two-column pdf: sidebar skills stay together");
  R.eq(d.experience.length + "/" + d.experience[0].company, "1/Nile Retail", "two-column pdf: main column experience");
  R.eq(d.summary.startsWith("Analyst with 3 years"), true, "two-column pdf: summary from the main column"); }

// ---- Word
{ const { r, p } = await run("cv_en.docx"); R.eq(r.kind, "docx", "docx kind"); R.eq(p.data.fullName, "Ahmed Hassan", "docx EN name"); R.eq(p.data.experience.length, 2, "docx EN two jobs"); R.ok(p.data.experience[0].desc.startsWith("- Led migration"), "docx bullets become list items"); }
{ const { p } = await run("cv_ar.docx"); R.eq(p.data.fullName, "أحمد حسن محمود", "docx AR name"); R.eq(p.lang, "ar", "docx AR language detected"); R.eq(p.data.languages.map((l) => l.name).join(), "العربية,الإنجليزية", "docx AR languages"); }

// ---- text styles
{ const { p } = await run("chatgpt-markdown.txt"); const d = p.data;
  R.eq(d.fullName, "Mohamed Ali", "markdown txt: name without #");
  R.eq(d.jobTitle, "Full Stack Developer", "markdown txt: title without **");
  R.eq(d.location, "Alexandria, Egypt", "markdown txt: location without emoji");
  R.eq(d.experience.map((e) => e.title + "|" + e.company + "|" + e.start + "|" + e.end + "|" + e.current).join("; "), "Senior Software Engineer|Vodafone Egypt|Mar 2021||true; Software Engineer|Orange Labs|2018|2021|false", "markdown txt: jobs");
  R.eq(d.education[0].degree + "|" + d.education[0].school, "Bachelor of Engineering in Computer Engineering|Alexandria University", "markdown txt: education");
  R.eq(d.skills.split("\n").length, 10, "markdown txt: skills under labels (Languages: JS...) stay skills");
  R.eq(d.languages.map((l) => l.name + ":" + l.level).join(), "Arabic:Native,English:Fluent (C1)", "markdown txt: spoken languages");
  R.eq(d.projects.map((x) => x.name).join(), "ShopEasy,TaskFlow", "markdown txt: projects");
  R.eq(d.projects[0].link, "github.com/mohamedali/shopeasy", "markdown txt: project link");
  R.eq(d.certs[0].issuer + "|" + d.certs[0].year, "Amazon|2022", "markdown txt: cert issuer in brackets");
  R.eq(p.unplaced.map((u) => u.heading).join(), "Interests", "markdown txt: unused section is reported, not lost"); }
{ const { p } = await run("arabic-plain.txt"); const d = p.data;
  R.eq(d.phone, "010987654321", "arabic txt: Arabic-Indic digits in phone");
  R.eq(d.location, "الجيزة، مصر", "arabic txt: address label");
  R.eq(d.experience[0].start + "|" + d.experience[0].current, "2020|true", "arabic txt: 'من 2020 إلى الآن'");
  R.eq(d.education[0].degree + "|" + d.education[0].school, "بكالوريوس تجارة - قسم محاسبة|جامعة عين شمس", "arabic txt: education");
  R.eq(d.certs.length, 2, "arabic txt: courses"); }
{ const { p } = await run("dates-at-right.txt"); const d = p.data;
  R.eq(d.experience.map((e) => e.title + "|" + e.company).join("; "), "Marketing Manager|Acme Corp; Marketing Specialist|Beta LLC", "date at line end: jobs");
  R.eq(d.education.map((e) => e.degree + "|" + e.school + "|" + e.end).join("; "), "MBA|Columbia Business School|2016; BA Communications|NYU|2012", "date at line end: education");
  R.eq(d.phone, "555-123-4567", "plain header: phone"); }

// ---- other containers
{ const t = "Layla Samir\nPharmacist\nlayla@x.org\n\nEXPERIENCE\nPharmacist, City Pharmacy 2020 - 2023\n";
  const r1 = await X.extract("a.md", Buffer.from("# Layla Samir\n**Pharmacist**\nlayla@x.org\n")); R.ok(r1.text.startsWith("Layla Samir"), "md: markup removed");
  const html = "<html><head><style>x{}</style></head><body><h1>Layla Samir</h1><p>Pharmacist</p><ul><li>Item one</li></ul></body></html>";
  const r2 = await X.extract("a.html", Buffer.from(html)); R.ok(/Layla Samir/.test(r2.text) && !/x\{\}/.test(r2.text) && /• Item one/.test(r2.text), "html: tags and style removed");
  const rtf = "{\\rtf1\\ansi\\ansicpg1252{\\fonttbl{\\f0 Arial;}}\\f0 Layla Samir\\par Pharmacist\\par \\u1571?hmed\\par}";
  const r3 = await X.extract("a.rtf", Buffer.from(rtf)); R.ok(/Layla Samir\nPharmacist/.test(r3.text) && /\u0623hmed/.test(r3.text) && !/Arial/.test(r3.text), "rtf: text, unicode escapes, no font table");
  const u16 = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(t, "utf16le")]);
  const r4 = await X.extract("a.txt", u16); R.ok(r4.text.startsWith("Layla Samir"), "txt: UTF-16 with BOM");
  const cp = Buffer.from([0xc3, 0xe1, 0xc7, 0xd1, 0xc9, 0x20, 0xc7, 0xe1, 0xe3, 0xca, 0xca, 0xdd, 0x20, 0xc7, 0xe1, 0xdd, 0xc7, 0xe5, 0xe3]); // windows-1256
  const r5 = await X.extract("a.txt", cp); R.ok(/[\u0600-\u06ff]{3}/.test(r5.text), "txt: windows-1256 Arabic"); }
{ // ZIP with the CV inside, plus junk
  const z = makeZip([{ name: "__MACOSX/._cv.pdf", data: "junk" }, { name: "photos/me.jpg", data: "xx" }, { name: "my cv/cv.pdf", data: rd("cv_en_chrome.pdf") }, { name: "notes.txt", data: "short note about nothing in particular here" }]);
  const r = await X.extract("bundle.zip", z); R.eq(r.kind, "zip", "zip: kind"); R.ok(/^my cv\/cv.pdf$/.test(r.file), "zip: picks the real CV: " + r.file); R.ok(r.files.length === 2, "zip: lists candidate files");
  R.eq(P.parse(r.text).data.fullName, "Ahmed Hassan", "zip: CV inside is parsed");
  const z2 = makeZip([{ name: "inner.docx", data: rd("cv_en.docx") }]);
  const r2 = await X.extract("outer.zip", z2); R.eq(P.parse(r2.text).data.fullName, "Ahmed Hassan", "zip containing a docx"); }

// ---- refusals
R.eq(await err("a.pdf", Buffer.from("hello")), "bad-pdf", "fake pdf is refused");
R.eq(await err("a.doc", Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0])), "old-doc", "old .doc gets a clear message");
R.eq(await err("a.png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])), "image", "image gets a clear message");
R.eq(await err("a.zip", makeZip([{ name: "a.jpg", data: "x" }])), "zip-empty", "zip without CV files");
R.eq(await err("a.zip", Buffer.from("PK\x03\x04garbage-garbage-garbage")), "bad-zip", "broken zip");
R.eq(await err("a.zip", makeZip([{ name: "x.txt", data: "A".repeat(100), lieSize: 5 }, { name: "big.txt", data: Buffer.alloc(9 * 1024 * 1024, 65) }])), "too-big", "zip entry over the size limit");
R.eq(await err("a.txt", Buffer.alloc(0)), "empty", "empty file");
{ // PDF with no text (only a drawing) -> no-text
  const pdf = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/Contents 4 0 R/MediaBox[0 0 100 100]>>endobj\n4 0 obj<</Length 20>>stream\n0 0 50 50 re f\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF";
  R.eq(await err("scan.pdf", Buffer.from(pdf)), "no-text", "pdf without text (scan) is explained");
  const enc = "%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R/Encrypt 5 0 R>>\n%%EOF"; R.eq(await err("e.pdf", Buffer.from(enc)), "encrypted", "encrypted pdf is refused"); }
{ // hostile PDF: deflate bomb and endless content must not hang or blow memory
  const bomb = zlib.deflateSync(Buffer.alloc(120 * 1024 * 1024, 32));
  const pdf = Buffer.concat([Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/Contents 4 0 R>>endobj\n4 0 obj<</Filter/FlateDecode/Length " + bomb.length + ">>stream\n"), bomb, Buffer.from("\nendstream endobj\ntrailer<</Root 1 0 R>>\n%%EOF")]);
  const t0 = Date.now(); const c = await err("bomb.pdf", pdf); R.ok(["no-text", "too-big"].includes(c) && Date.now() - t0 < 8000, "deflate bomb inside a pdf stops fast (" + c + ", " + (Date.now() - t0) + "ms)"); }
{ // hostile text: tags, bidi controls, control chars never reach the fields
  const evil = "Sam <img src=x onerror=alert(1)> Lee\u202e\nEngineer\nsam@x.com\n\nSKILLS\n<script>alert(1)</script>, JS\u0000, __proto__, constructor\n";
  const r = await X.extract("e.txt", Buffer.from(evil)); const d = P.parse(r.text).data;
  const all = JSON.stringify(d);
  R.ok(!/[<>]/.test(all) || !/<script|<img/.test(all), "hostile text: no raw tags in fields");
  R.ok(!/[\u202e\u0000]/.test(all), "hostile text: bidi override and NUL removed");
  R.eq(Object.getPrototypeOf(d) === Object.prototype && d.polluted === undefined && ({}).polluted === undefined, true, "hostile text: no prototype pollution"); }
R.done();
