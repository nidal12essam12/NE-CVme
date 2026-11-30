// Fast tests that need no browser: ZIP reader, CSV parser, LinkedIn mapping, kit limits, ATS rules.
import { createRequire } from "node:module";
import zlib from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeRunner } from "./lib.mjs";
import { makeZip, liZip, LI } from "./make-zip.mjs";
const require = createRequire(import.meta.url);
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CVZIP = require(dir + "/zip.js"), CVLI = require(dir + "/linkedin.js"), CVKIT = require(dir + "/kit.js");
globalThis.window = globalThis;
require(dir + "/analyzer.js");
const CVA = globalThis.CVA;
const R = makeRunner("unit");
const csvOnly = (n) => /\.csv$/i.test(n) && !!CVLI.kindOf(n);
const dec = new TextDecoder();

// ---- ZIP reader
{
  const z = await CVZIP.readZip(liZip(), csvOnly);
  R.eq(Object.keys(z).length, 8, "reads all 8 LinkedIn CSV files from a ZIP");
  const stored = await CVZIP.readZip(makeZip([{ name: "Skills.csv", data: "Name\nA\n", method: 0 }]), csvOnly);
  R.eq(dec.decode(stored["Skills.csv"]), "Name\nA\n", "reads 'stored' (uncompressed) entries");
  const nested = await CVZIP.readZip(makeZip([{ name: "Basic_LinkedInDataExport/Skills.csv", data: "Name\nA\n" }, { name: "evil.exe", data: "MZ" }, { name: "../../etc/passwd", data: "x" }]), csvOnly);
  R.eq(Object.keys(nested), ["Basic_LinkedInDataExport/Skills.csv"], "only known CSV names are extracted (other files and path tricks are ignored)");
}
async function rejects(buf, re, msg, wanted = csvOnly) {
  try { await CVZIP.readZip(buf, wanted); R.ok(false, msg + " (was accepted)"); } catch (e) { R.ok(re.test(String(e.message)), msg + ` -> ${e.message}`); }
}
{
  // classic zip bomb: tiny compressed, huge real output, with a LYING small declared size
  const big = zlib.deflateRawSync(Buffer.alloc(200 * 1024 * 1024, 0)); // 200MB of zeros -> ~200KB
  await rejects(makeZip([{ name: "Skills.csv", data: "x", rawBody: big, lieSize: 100 }]), /too-big/, `zip bomb with lying size header (${big.length} bytes -> 200MB) is stopped`);
  await rejects(makeZip([{ name: "Skills.csv", data: "x", lieSize: 50 * 1024 * 1024 }]), /too-big/, "entry that declares a huge size is refused");
  const many = Array.from({ length: 1200 }, (_, i) => ({ name: `f${i}.txt`, data: "a" }));
  await rejects(makeZip(many), /too-many/, "ZIP with 1200 entries is refused");
  const rep = Array.from({ length: 10 }, () => ({ name: "Skills.csv", data: Buffer.alloc(5 * 1024 * 1024, 65) }));
  await rejects(makeZip(rep), /too-big/, "many 5MB entries are stopped by the total-size cap");
  await rejects(Buffer.from("this is not a zip file at all, just text"), /not-zip/, "plain text is not a ZIP");
  await rejects(liZip().subarray(0, 300), /not-zip/, "truncated ZIP is refused");
  const bad = Buffer.from(liZip()); bad.writeUInt32LE(0xffffff00, bad.length - 6); // corrupt central directory offset
  await rejects(bad, /not-zip/, "ZIP with a corrupt directory offset is refused");
  await rejects(makeZip([{ name: "Skills.csv", data: "Name\nA", flags: 1 }]), /encrypted/, "password-protected entry is reported");
  await rejects(makeZip([{ name: "Skills.csv", data: "Name\nA", rawBody: Buffer.from("garbage not deflate") }]), /./, "corrupt deflate data is refused");
  await rejects(Buffer.alloc(41 * 1024 * 1024), /too-big/, "ZIP over 40MB is refused before parsing");
}

// ---- CSV parser
{
  const rows = CVLI.parseCsv('a,b\r\n"x, y","he said ""hi"""\r\n"multi\nline",z\r\n');
  R.eq(rows, [["a", "b"], ["x, y", 'he said "hi"'], ["multi\nline", "z"]], "CSV: quotes, commas, escaped quotes, CRLF, line breaks inside quotes");
  R.eq(CVLI.parseCsv("\ufeffName\nA\n")[0], ["Name"], "CSV: BOM is removed");
  const t0 = Date.now(); CVLI.parseCsv(("x,".repeat(200) + "\n").repeat(50000)); R.ok(Date.now() - t0 < 3000, "CSV: 50k rows parse in under 3s (and are capped)");
}

// ---- LinkedIn mapping
{
  const texts = {}; for (const [n, v] of Object.entries(LI)) texts[n] = v;
  const r = CVLI.build(texts), d = r.data;
  R.eq([d.fullName, d.jobTitle, d.location, d.website], ["منى السيد", "مهندسة برمجيات | Backend", "Cairo, Egypt", "https://mona.example.com"], "profile: name, headline, location, https website");
  R.ok(/6 سنوات/.test(d.summary) && d.summary.includes("\n"), "profile: summary keeps Arabic text and line breaks");
  R.eq([d.experience.length, d.experience[0].title, d.experience[0].current, d.experience[1].end], [2, "Senior Engineer", true, "Dec 2020"], "positions: 2 jobs, first is current, dates kept");
  R.ok(d.experience[0].desc.startsWith("- Cut API latency by 35%"), "positions: bullet lines are kept as bullets");
  R.eq(d.skills.split("\n"), ["Python", "PostgreSQL", "Docker"], "skills: de-duplicated (case-insensitive)");
  R.eq([d.education[0].school, d.education[0].degree, d.education[0].start], ["Cairo University", "B.Sc. Computer Science", "2012"], "education mapped");
  R.eq([d.languages.length, d.certs[0].issuer, d.certs[0].year, d.email, d.phone], [2, "Amazon Web Services", "2022", "mona@example.com", "+20 100 555 1234"], "languages, certification, email and phone mapped");
  R.eq(CVLI.build({ "random.csv": "a,b\n1,2" }).any, false, "unknown CSV files are ignored");
  const hostile = CVLI.build({
    "Profile.csv": 'First Name,Last Name,Headline,Summary,Websites,__proto__,constructor\n"<img src=x onerror=alert(1)>","\u202eevil\u200b","=HYPERLINK(""http://evil"",""x"")","<script>alert(1)</script>ok","[PERSONAL:javascript:alert(1)],[X:http://insecure.example]",polluted,polluted\n',
    "Skills.csv": "Name\n<b>bold</b>\n" + "A".repeat(500) + "\n",
  });
  R.ok(!/[<>]/.test(hostile.data.fullName + hostile.data.summary + hostile.data.skills), "markup characters are stripped from imported text");
  R.ok(!/[\u202a-\u202e\u200b]/.test(hostile.data.fullName), "bidi-override and zero-width characters are stripped");
  R.eq(hostile.data.website, "", "javascript: and plain http: websites are dropped (https only)");
  R.ok(hostile.data.skills.split("\n").every((x) => x.length <= 80), "very long skill names are capped");
  R.ok(({}).polluted === undefined && Object.prototype.polluted === undefined, "CSV headers named __proto__/constructor do not pollute prototypes");
  R.eq(hostile.data.jobTitle.startsWith("="), true, "formula-like text stays plain text (the app never exports CSV)");
}

// ---- Kit
{
  const d = { jobTitle: "Frontend Developer", skills: "React\nJavaScript\nCSS", summary: "Builds fast apps.", experience: [{ desc: "- Cut load time by 40%\n- Mentored juniors" }], languages: [{ name: "Arabic", level: "Native" }] };
  R.eq(CVKIT.headline(d, "en"), "Frontend Developer | React · JavaScript · CSS", "kit: headline from title and skills");
  const long = { jobTitle: "x".repeat(300), skills: "a\nb" };
  R.ok(CVKIT.count(CVKIT.headline(long, "en")) <= 220, "kit: headline never exceeds 220 characters");
  const huge = { summary: "كلمة ".repeat(1000), skills: "a\nb", experience: [], languages: [] };
  R.ok(CVKIT.count(CVKIT.about(huge, "ar")) <= 2600, "kit: About never exceeds 2600 characters");
  R.ok(CVKIT.about(d, "ar").includes("المهارات الأساسية") && CVKIT.about(d, "en").includes("Core skills"), "kit: Arabic and English labels");
  R.eq(CVKIT.count("😀😀"), 2, "kit: emoji count as one character each");
}

// ---- ATS rules
{
  const base = { fullName: "A B", jobTitle: "Dev", email: "a@b.com", phone: "+201001234567", location: "Cairo", website: "", linkedin: "", summary: "s", skills: "x", education: [], languages: [], certs: [], projects: [] };
  const secs = ["header", "summary", "experience", "education", "skills", "languages", "certs", "projects"].map((k) => ({ k, on: true }));
  const run = (desc, lang = "en") => CVA.analyze({ data: { ...base, experience: [{ title: "Dev", company: "Co", start: "2020", end: "2021", desc }] }, sections: secs, fs: 10.5, margin: 14 }, { pages: 1, tpl: { layout: "one" }, extracted: "" }, lang).rules;
  const has = (rules, id) => rules.some((r) => r.id === id);
  R.ok(!has(run("Built a small tool"), "bul-fmt"), "ATS: a very short description is not flagged as 'paragraph'");
  R.ok(has(run("Built a reusable component library used by six products across the company and improved page load times by forty percent through careful code splitting and lazy loading of heavy modules"), "bul-fmt"), "ATS: a long paragraph is still flagged");
  const ar = run("- بنيت نظاما\n- ساعدت العملاء\n- تعاملت مع الطلبات", "ar");
  R.ok(!has(ar, "bul-verb") && has(ar, "bul-verb-ar"), "ATS: Arabic bullets are never penalised by the approximate verb rule (info only)");
  R.ok(ar.filter((r) => r.id === "bul-verb-ar").every((r) => r.pen === 0 && r.sev === "ok"), "ATS: the Arabic verb note costs 0 points");
  const en = run("- the thing\n- stuff happened\n- various tasks", "en");
  R.ok(has(en, "bul-verb") && en.find((r) => r.id === "bul-verb").pen > 0, "ATS: English bullets without verb/number are still flagged");
  const cv = { data: { ...base, experience: [{ title: "Dev", company: "Co", start: "2020", end: "2021", desc: "- Ran lead generation campaigns" }] }, sections: secs };
  R.eq(CVA.matchJob(cv, "lead generation specialist, lead generation, leads", "en").terms.filter((t) => /lead/i.test(t.en)).length, 0, "match: 'lead generation' does not count as Leadership");
  R.ok(CVA.matchJob(cv, "We need team leadership", "en").terms.some((t) => /Leadership/i.test(t.en)), "match: real 'team leadership' still matches");
}
R.done();
