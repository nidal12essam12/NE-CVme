// Builds ZIP files in memory for tests (including deliberately hostile ones).
import zlib from "node:zlib";
function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
// entries: [{name, data(Buffer|string), method: 0|8, lieSize?: number, flags?: number}]
export function makeZip(entries) {
  const locals = [], centrals = [];
  let off = 0;
  for (const e of entries) {
    const raw = Buffer.from(e.data ?? "");
    const method = e.method ?? 8;
    const body = e.rawBody ?? (method === 8 ? zlib.deflateRawSync(raw) : raw);
    const name = Buffer.from(e.name);
    const usize = e.lieSize ?? raw.length;
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(e.flags ?? 0, 6); lh.writeUInt16LE(method, 8);
    lh.writeUInt32LE(crc32(raw), 14); lh.writeUInt32LE(body.length, 18); lh.writeUInt32LE(usize, 22); lh.writeUInt16LE(name.length, 26);
    const local = Buffer.concat([lh, name, body]);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(e.flags ?? 0, 8); ch.writeUInt16LE(method, 10);
    ch.writeUInt32LE(crc32(raw), 16); ch.writeUInt32LE(body.length, 20); ch.writeUInt32LE(usize, 24); ch.writeUInt16LE(name.length, 28); ch.writeUInt32LE(off, 42);
    centrals.push(Buffer.concat([ch, name]));
    locals.push(local);
    off += local.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, end]);
}

// A realistic LinkedIn export (small), as CSV text.
export const LI = {
  "Profile.csv": 'First Name,Last Name,Maiden Name,Address,Birth Date,Headline,Summary,Industry,Zip Code,Geo Location,Twitter Handles,Websites,Instant Messengers\nمنى,"السيد",,"",,مهندسة برمجيات | Backend,"خبرة 6 سنوات في بناء الأنظمة.\nأحب الحلول البسيطة.",Software,,"Cairo, Egypt",,"[PERSONAL:https://mona.example.com]",\n',
  "Positions.csv": 'Company Name,Title,Description,Location,Started On,Finished On\nAcme Corp,Senior Engineer,"- Cut API latency by 35%\n- Led a team of 4",Cairo,Jan 2021,\nBeta LLC,Engineer,Built billing service,Giza,Mar 2018,Dec 2020\n',
  "Education.csv": "School Name,Start Date,End Date,Notes,Degree Name,Activities\nCairo University,2012,2016,GPA 3.7,B.Sc. Computer Science,\n",
  "Skills.csv": "Name\nPython\nPostgreSQL\npython\nDocker\n",
  "Languages.csv": "Name,Proficiency\nArabic,Native or bilingual proficiency\nEnglish,Full professional proficiency\n",
  "Certifications.csv": "Name,Url,Authority,Started On,Finished On,License Number\nAWS Solutions Architect,https://aws.example,Amazon Web Services,Mar 2022,,ABC123\n",
  "Email Addresses.csv": "Email Address,Confirmed,Primary,Updated On\nmona@example.com,Yes,Yes,2024-01-01\n",
  "PhoneNumbers.csv": "Extension,Number,Type\n,+20 100 555 1234,Mobile\n",
};
export function liZip() {
  return makeZip(Object.entries(LI).map(([name, data]) => ({ name, data })));
}
