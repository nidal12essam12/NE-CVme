/* Minimal offline ZIP reader (no libraries, nothing is uploaded).
   Reads the central directory, supports "stored" and "deflate" entries,
   and enforces hard size limits so a malicious ZIP cannot exhaust memory. */
(function (root) {
  "use strict";
  var LIMITS = {
    zipBytes: 40 * 1024 * 1024, // whole file
    entries: 1000, // number of entries we are willing to scan
    entryBytes: 8 * 1024 * 1024, // one extracted CSV
    totalBytes: 30 * 1024 * 1024, // all extracted CSVs together
  };

  function u16(v, o) {
    return v.getUint16(o, true);
  }
  function u32(v, o) {
    return v.getUint32(o, true);
  }

  /* Reads one entry with a hard cap on the real output size (declared sizes can lie). */
  async function inflateCapped(bytes, cap) {
    if (typeof DecompressionStream !== "function") throw new Error("no-decompress");
    var ds = new DecompressionStream("deflate-raw");
    var writer = ds.writable.getWriter();
    var reader = ds.readable.getReader();
    var chunks = [],
      total = 0;
    var feed = writer.write(bytes).then(function () {
      return writer.close();
    });
    feed.catch(function () {});
    for (;;) {
      var r = await reader.read();
      if (r.done) break;
      total += r.value.length;
      if (total > cap) {
        try {
          await reader.cancel();
        } catch (e) {}
        throw new Error("too-big");
      }
      chunks.push(r.value);
    }
    var out = new Uint8Array(total),
      p = 0;
    chunks.forEach(function (c) {
      out.set(c, p);
      p += c.length;
    });
    return out;
  }

  /* wanted(name) -> true for the entries to extract. Returns {name: Uint8Array}. */
  async function readZip(buf, wanted) {
    var bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    if (bytes.length > LIMITS.zipBytes) throw new Error("too-big");
    if (bytes.length < 22) throw new Error("not-zip");
    var v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var eocd = -1;
    for (var i = bytes.length - 22; i >= Math.max(0, bytes.length - 22 - 65535); i--) {
      if (u32(v, i) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error("not-zip");
    var count = u16(v, eocd + 10),
      cdOff = u32(v, eocd + 16);
    if (count > LIMITS.entries) throw new Error("too-many");
    var out = Object.create(null),
      total = 0,
      p = cdOff;
    for (var n = 0; n < count; n++) {
      if (p + 46 > bytes.length || u32(v, p) !== 0x02014b50) throw new Error("not-zip");
      var flags = u16(v, p + 8),
        method = u16(v, p + 10),
        csize = u32(v, p + 20),
        usize = u32(v, p + 24),
        nl = u16(v, p + 28),
        el = u16(v, p + 30),
        cl = u16(v, p + 32),
        lho = u32(v, p + 42);
      var name = new TextDecoder("utf-8").decode(bytes.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (/\/$/.test(name) || !wanted(name)) continue;
      if (flags & 1) throw new Error("encrypted");
      if (usize > LIMITS.entryBytes) throw new Error("too-big");
      if (lho + 30 > bytes.length || u32(v, lho) !== 0x04034b50) throw new Error("not-zip");
      var start = lho + 30 + u16(v, lho + 26) + u16(v, lho + 28);
      if (start + csize > bytes.length) throw new Error("not-zip");
      var raw = bytes.subarray(start, start + csize),
        data;
      if (method === 0) {
        if (raw.length > LIMITS.entryBytes) throw new Error("too-big");
        data = raw;
      } else if (method === 8) {
        try {
          data = await inflateCapped(raw, LIMITS.entryBytes);
        } catch (e) {
          throw new Error(e && e.message === "too-big" ? "too-big" : "corrupt");
        }
      } else throw new Error("method");
      total += data.length;
      if (total > LIMITS.totalBytes) throw new Error("too-big");
      out[name] = data;
    }
    return out;
  }

  var api = { readZip: readZip, LIMITS: LIMITS };
  root.CVZIP = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
