// Checks every screen in demo mode. No packages needed, only Chrome.
//   node docs/mobile-handoff/phone-check.mjs baseline   save how desktop looks today (once)
//   node docs/mobile-handoff/phone-check.mjs check      desktop must match, phone must fit
// Add words to check only some screens: node docs/mobile-handoff/phone-check.mjs check drafts
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [mode = "check", ...only] = process.argv.slice(2);
const SITE = process.env.SITE || "http://localhost:5179";
const OUT = "phone-review";
const DESKTOP = [[768, 900], [1024, 800], [1280, 800]];
const PHONE = [[320, 640], [375, 812]];
const click = (sel, text = "") =>
  `[...document.querySelectorAll(${JSON.stringify(sel)})].find(e=>e.getClientRects().length&&e.textContent.includes(${JSON.stringify(text)})).click()`;
const clickRow = (text) => click("main tbody tr, main li > button", text);

// [name, path, clicks before the screenshot, signed out?]
const SCREENS = [
  ["dashboard", "/dashboard"],
  // "Replied" picks the first Recent outreach row; on phones the follow-up rows come first.
  ["email-popup", "/dashboard", [clickRow("Replied")]],
  ["email-reply", "/dashboard", [clickRow("Sent"), click("[role=dialog] button", "Write follow-up")]],
  ["compose", "/send_mail"],
  // Dev-only ?data= fixtures (src/dev/) reach the personalization table, preview and missing-values dialog in demo mode.
  ["personalize", "/send_mail?data=worst", ['document.querySelector("[aria-label=\'New column name\']").scrollIntoView({block:"center"})']],
  ["personalize-preview", "/send_mail?data=worst", [click("button", "Preview as")]],
  ["personalize-missing", "/send_mail?data=huge&dialog=missing"],
  ["scheduled", "/send_mail", [click("[role=tab]", "Scheduled")]],
  ["sent", "/send_mail", [click("[role=tab]", "Conversations")]],
  ["drafts", "/drafts"],
  ["drafts-new", "/drafts", [click("button", "New draft")]],
  ["drafts-open", "/drafts", [click("main tbody tr, main li > button")]],
  ["drafts-edit", "/drafts", [click("main tbody tr, main li > button"), click("[role=dialog] button", "Edit")]],
  ["followups", "/followups"],
  ["contacts", "/contacts"],
  ["settings", "/settings"],
  ["login", "/login", [], true],
  ["signup", "/signup", [], true],
  ["landing", "/landing", [], true],
  ["privacy", "/privacy", [], true],
  ["terms", "/terms", [], true],
].filter(([name]) => !only.length || only.some((w) => name.includes(w)));

const CHROME = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  `${process.env.LOCALAPPDATA}/Google/Chrome/Application/chrome.exe`,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => p && existsSync(p));
if (!CHROME) { console.error("Chrome not found. Set CHROME to its path."); process.exit(2); }
if (!(await fetch(SITE).catch(() => null))) { console.error(`${SITE} is not running.`); process.exit(2); }

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const chromes = [];
const quit = async (code) => {
  await Promise.all(chromes.map((c) => { const gone = new Promise((r) => c.once("exit", r)); c.kill(); return Promise.race([gone, sleep(3000)]); }));
  process.exit(code);
};
const startChrome = async () => {
  const profile = mkdtempSync(join(tmpdir(), "phone-check-"));
  chromes.push(spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", "--no-first-run",
    "--no-default-browser-check", "--hide-scrollbars", `--user-data-dir=${profile}`,
    ...(process.env.CHROME_ARGS?.split(" ") ?? []), "about:blank"], { stdio: "ignore" }));
  for (let i = 0; i < 80; i++) {
    await sleep(250);
    try {
      const port = readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0];
      const tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page");
      if (tab) return tab.webSocketDebuggerUrl;
    } catch { /* not up yet */ }
  }
  console.error("Chrome did not start."); await quit(2);
};
const connect = async (url) => {
  const ws = new WebSocket(url);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let id = 0;
  const waiting = new Map();
  ws.addEventListener("message", ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { waiting.get(m.id)(m); waiting.delete(m.id); }
  });
  return (method, params = {}) => new Promise((resolve, reject) => {
    waiting.set(++id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
};

mkdirSync(`${OUT}/desktop-before`, { recursive: true });
mkdirSync(`${OUT}/desktop-now`, { recursive: true });
mkdirSync(`${OUT}/phone`, { recursive: true });
// The clock is frozen at the baseline time, so "2 days ago" can't cause a false alarm.
const clockFile = `${OUT}/desktop-before/clock.txt`;
if (mode === "baseline" && !existsSync(clockFile)) writeFileSync(clockFile, String(Date.now()));
if (!existsSync(clockFile)) { console.error("Run the baseline first."); await quit(2); }
const now = Number(readFileSync(clockFile, "utf8"));

// Three Chrome windows share the screens between them.
const newTab = async () => {
  const send = await connect(await startChrome());
  const run = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.split("\n")[0] || r.exceptionDetails.text);
    return r.result.value;
  };
  await send("Page.enable");
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `
    { const D = Date; const now = ${now};
      globalThis.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(now); } static now() { return now; } };
      if (location.protocol.startsWith("http")) {
        sessionStorage.setItem("mailtracker-demo-walkthrough-seen", "true");
        if (location.hash === "#signed-out") localStorage.removeItem("mailtracker-demo");
        else localStorage.setItem("mailtracker-demo", "true");
      } }` });

  const open = async ([, path, clicks = [], signedOut], [width, height], phone) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: phone });
    await send("Emulation.setTouchEmulationEnabled", { enabled: phone });
    await send("Page.navigate", { url: "about:blank" });
    await send("Page.navigate", { url: `${SITE}${path}${signedOut ? "#signed-out" : ""}` });
    for (let i = 0; i < 60; i++) {
      await sleep(150);
      if (await run(`document.readyState==="complete" && !!document.querySelector("#root")?.children.length`).catch(() => false)) break;
    }
    await run("document.fonts.ready.then(()=>1)");
    await sleep(500);
    for (const c of clicks) { await run(`${c};1`); await sleep(500); }
  };
  // Waits until the screen stops moving, then saves it.
  const shoot = async (file) => {
    let last, data;
    for (let i = 0; i < 15; i++) {
      ({ data } = await send("Page.captureScreenshot", { format: "png" }));
      if (data === last) break;
      last = data;
      await sleep(300);
    }
    writeFileSync(file, Buffer.from(data, "base64"));
    return data;
  };
  const differentPixels = (a, b) => run(`(async()=>{
    const px=async d=>{const i=new Image();i.src="data:image/png;base64,"+d;await i.decode();
      const c=new OffscreenCanvas(i.width,i.height).getContext("2d");c.drawImage(i,0,0);return c.getImageData(0,0,i.width,i.height).data};
    const [x,y]=await Promise.all([px(${JSON.stringify(a)}),px(${JSON.stringify(b)})]);
    if(x.length!==y.length)return -1;let n=0;
    for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>24)n++;return n})()`);
  // Text or buttons past the right edge that no sideways scroller can bring back.
  const cutOff = () => run(`(()=>{const w=innerWidth,bad=new Set();
    if(document.documentElement.scrollWidth>w)bad.add("the whole page scrolls sideways");
    for(const e of document.querySelectorAll("button,a,input,textarea,select,h1,h2,h3,p,span,label,td")){
      const r=e.getBoundingClientRect();if(!r.width||!r.height||r.right<=w+1||r.left<0||!e.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;
      let p=e.parentElement,ok=false;while(p&&!ok){const o=getComputedStyle(p);
        ok=/(auto|scroll)/.test(o.overflowX)&&p.scrollWidth>p.clientWidth&&p.getBoundingClientRect().right<=w+1||(o.textOverflow==="ellipsis"&&p.getBoundingClientRect().right<=w+1);p=p.parentElement}
      if(!ok)bad.add(e.tagName.toLowerCase()+' "'+(e.textContent||e.placeholder||e.ariaLabel||"").trim().slice(0,40)+'"')}
    return [...bad].slice(0,6)})()`);
  const testScreen = async (screen) => {
    const lines = [];
    const say = (ok, text) => lines.push(`${ok ? "ok  " : "FAIL"} ${text}`);
    const [name] = screen;
    for (const size of DESKTOP) {
      const label = `${name} desktop ${size[0]}`;
      const before = `${OUT}/desktop-before/${name}-${size[0]}.png`;
      try {
        await open(screen, size, false);
        if (mode === "baseline") { await shoot(before); say(true, `${label} saved`); continue; }
        if (!existsSync(before)) { say(false, `${label}: no baseline`); continue; }
        const now = `${OUT}/desktop-now/${name}-${size[0]}.png`;
        let n = await differentPixels(readFileSync(before, "base64"), await shoot(now));
        if (n) { await open(screen, size, false); n = await differentPixels(readFileSync(before, "base64"), await shoot(now)); }
        say(n === 0, n ? `${label}: changed (${n} pixels)` : label);
      } catch (e) { say(false, `${label}: ${e.message}`); }
    }
    if (mode === "baseline") return lines;
    for (const size of PHONE) {
      const label = `${name} phone ${size[0]}`;
      try {
        await open(screen, size, true);
        await shoot(`${OUT}/phone/${name}-${size[0]}.png`);
        const bad = await cutOff();
        say(!bad.length, bad.length ? `${label}: cut off: ${bad.join(", ")}` : label);
      } catch (e) { say(false, `${label}: ${e.message}`); }
    }
    return lines;
  };
  return testScreen;
};

const queue = [...SCREENS];
let problems = 0;
await Promise.all(Array.from({ length: Math.min(3, queue.length) }, async () => {
  const testScreen = await newTab();
  while (queue.length) {
    const lines = await testScreen(queue.shift());
    problems += lines.filter((l) => l.startsWith("FAIL")).length;
    console.log(lines.join("\n"));
  }
}));
console.log(problems ? `${problems} problem(s)` : "All good");
await quit(problems ? 1 : 0);
