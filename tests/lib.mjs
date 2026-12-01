// Shared helpers: a tiny static server + headless Chrome driven over the DevTools protocol.
// No npm packages needed. Requires Node 22+ and Google Chrome / Chromium.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

export const APP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".txt": "text/plain" };

export function chromePath() {
  for (const p of [process.env.CHROME_PATH, process.env.CHROME, "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"]) {
    if (p && fs.existsSync(p)) return p;
  }
  throw new Error("Chrome/Chromium not found. Set CHROME_PATH=/path/to/chrome");
}

export function serve(dir = APP_DIR, extraHeaders = {}) {
  const seen = [];
  const srv = http.createServer((req, res) => {
    const u = decodeURIComponent(req.url.split("?")[0]);
    seen.push(u);
    const f = path.join(dir, u === "/" ? "index.html" : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      res.writeHead(404);
      return res.end("nf");
    }
    res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", ...extraHeaders });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, "127.0.0.1", () => r({ srv, port: srv.address().port, seen, url: `http://127.0.0.1:${srv.address().port}/` })));
}

let portCounter = 9400 + Math.floor(Math.random() * 400);
export async function launch({ width = 1400, height = 900, downloadDir } = {}) {
  const port = portCounter++;
  const prof = fs.mkdtempSync("/tmp/cvprof-");
  const ch = spawn(chromePath(), ["--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${width},${height}`, "about:blank"], { stdio: "ignore" });
  let tabs;
  for (let i = 0; i < 50; i++) {
    try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); break; } catch { await sleep(200); }
  }
  if (!tabs) throw new Error("Chrome did not start");
  const browserWs = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl;
  async function openPage(url, { w = width, h = height, mobile = false } = {}) {
    const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
    const ws = new WebSocket(t.webSocketDebuggerUrl);
    await new Promise((r) => (ws.onopen = r));
    let id = 0;
    const pend = {}, events = [], logs = [];
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.id && pend[m.id]) pend[m.id](m);
      else if (m.method) {
        events.push(m);
        if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
        if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") logs.push("ERR " + m.params.args.map((a) => a.value ?? a.description).join(" "));
        if (m.method === "Log.entryAdded" && m.params.entry.level === "error") logs.push("LOG " + m.params.entry.text + " " + (m.params.entry.url || ""));
      }
    };
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
    const page = {
      send, logs, events,
      async ev(expr) {
        const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
        if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
        return r.result.result.value;
      },
      async shot(file, clip) {
        const r = await send("Page.captureScreenshot", { format: "png", ...(clip ? { clip: { ...clip, scale: 1 } } : {}) });
        fs.writeFileSync(file, Buffer.from(r.result.data, "base64"));
      },
      async goto(u) { await send("Page.navigate", { url: u }); await sleep(1500); },
      close() { try { ws.close(); } catch {} fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {}); },
    };
    await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile });
    if (downloadDir) { fs.mkdirSync(downloadDir, { recursive: true }); await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloadDir, eventsEnabled: true }).catch(() => {}); }
    await page.goto(url);
    return page;
  }
  return { openPage, port, browserWs, close() { ch.kill(); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {} } };
}
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// tiny assertion runner
export function makeRunner(name) {
  let pass = 0, fail = 0;
  return {
    ok(cond, msg) { if (cond) { pass++; console.log("  ok   " + msg); } else { fail++; console.log("  FAIL " + msg); } },
    eq(a, b, msg) { this.ok(JSON.stringify(a) === JSON.stringify(b), msg + (JSON.stringify(a) === JSON.stringify(b) ? "" : `  (got ${JSON.stringify(a)}, expected ${JSON.stringify(b)})`)); },
    done() { console.log(`${name}: ${pass} passed, ${fail} failed`); if (fail) process.exitCode = 1; return fail === 0; },
  };
}
