// Minimal CDP driver: phone-sized screenshots of the app in demo mode.
// usage: node shoot.mjs <outDir> <plan.json>
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const [outDir, planPath] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(planPath, "utf8"));
mkdirSync(outDir, { recursive: true });

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const port = 9333;
const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${port}`, "--no-first-run",
  "--no-default-browser-check", `--user-data-dir=${outDir}/profile`, "about:blank",
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const page = list.find((t) => t.type === "page");
    if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break; }
  } catch {}
  await sleep(250);
}
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) =>
  new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  return r.result?.result?.value ?? r.result?.exceptionDetails?.text;
};

const { width = 375, height = 812 } = plan;
await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: true });
await send("Emulation.setTouchEmulationEnabled", { enabled: true });

const results = [];
for (const step of plan.steps) {
  if (step.goto) { await send("Page.navigate", { url: step.goto }); await sleep(step.wait ?? 1800); }
  if (step.js) { results.push({ js: step.js.slice(0, 60), value: await evaluate(step.js) }); await sleep(step.wait ?? 500); }
  if (step.type) { await send("Input.insertText", { text: step.type }); await sleep(150); }
  if (step.key) {
    for (const type of ["keyDown", "keyUp"])
      await send("Input.dispatchKeyEvent", { type, key: step.key, code: step.key, windowsVirtualKeyCode: step.key === "Enter" ? 13 : 0 });
    await sleep(300);
  }
  if (step.shot) {
    const r = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(`${outDir}/${step.shot}.png`, Buffer.from(r.result.data, "base64"));
    results.push({ shot: step.shot });
  }
}
console.log(JSON.stringify(results, null, 1));
ws.close();
chrome.kill();
process.exit(0);
