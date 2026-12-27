/* 自动校验算法/基础综合题库的参考代码与样例输出（需要先启动 `node server.mjs`，本机有 Chrome/Edge）。
   用法：node tools/verify_refs.mjs
   原理：用页面里的 Clang 21 真编译 Worker 逐题编译运行；从题干解析“样例输入/样例输出（或期望输出）”，从答案提取 c 代码围栏。
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const CHROME = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9355; const BASE = process.env.C_SPRINT_BASE || 'http://localhost:8789';
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'c-verify-'));
const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--disable-gpu', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (let i = 0; i < 80; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}/json/version`)).ok) break; } catch (e) {} await sleep(150); }
const target = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' }).then(r => r.json());
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let id = 1; const pending = new Map(); const errs = [];
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id) { const p = pending.get(m.id); if (p) { pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); } } else if (m.method === 'Runtime.exceptionThrown') errs.push((m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description) || m.params.exceptionDetails.text); };
const send = (method, params = {}) => new Promise((resolve, reject) => { const i = id++; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (expression, awaitPromise = true) => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise }); if (r.exceptionDetails) throw new Error((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text); return r.result.value; };

try {
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.navigate', { url: BASE + '/#/' }); await sleep(1200);
  const res = await ev(`(async () => {
    const qs = (C_DATA.algQuestions || []).concat(C_DATA.labQuestions || []);
    function extractInput(stem) {
      let m = stem.match(/(?:样例输入|输入)[：:]\\s*\\n?\`\`\`(?:text|c)?\\r?\\n([\\s\\S]*?)\`\`\`/);
      return m ? m[1] : null;
    }
    function extractOutput(stem) {
      let m = stem.match(/(?:样例输出|期望输出)[：:]\\s*\\n?\`\`\`(?:text|c)?\\r?\\n([\\s\\S]*?)\`\`\`/);
      return m ? m[1] : null;
    }
    function extractCode(answer) {
      const all = [...String(answer || '').matchAll(/\`\`\`c\\r?\\n([\\s\\S]*?)\`\`\`/g)];
      return all.length ? all[all.length - 1][1] : null;
    }
    function norm(s) {
      return String(s == null ? '' : s).replace(/\\r\\n/g, '\\n').split('\\n').map(x => x.replace(/[ \\t]+$/g, '')).join('\\n').replace(/\\n+$/g, '');
    }
    let worker = null, current = null, out = '', err = '', timer = 0;
    function newWorker() {
      if (worker) { try { worker.terminate(); } catch (e) {} }
      worker = new Worker('/assets/vendor/clang/clang-worker.mjs', { type: 'module' });
      worker.onmessage = ev => {
        const d = ev.data || {};
        if (!current) return;
        if (d.type === 'status' && d.status === 'ready') {
          clearTimeout(timer);
          timer = setTimeout(() => failCurrent('run timeout (>4s)'), 4500);
        } else if (d.type === 'output') {
          if (d.stream === 'stderr') err += d.text || ''; else if (d.stream === 'stdout') out += d.text || '';
        } else if (d.type === 'done') {
          clearTimeout(timer);
          const c = current; current = null;
          if (d.exitCode === 0) c.resolve({ out, err });
          else c.reject(new Error('exit ' + d.exitCode + ': ' + err.slice(-300)));
        }
      };
      worker.onerror = ev => failCurrent('worker: ' + (ev.message || 'error'));
    }
    function failCurrent(msg) {
      if (!current) return;
      const c = current; current = null; clearTimeout(timer);
      newWorker();
      c.reject(new Error(msg));
    }
    newWorker();
    function runOne(code, input) {
      return new Promise((resolve, reject) => {
        current = { resolve, reject }; out = ''; err = '';
        clearTimeout(timer);
        timer = setTimeout(() => failCurrent('load/compile timeout (>120s)'), 120000);
        worker.postMessage({ type: 'run', language: 'c', standard: 'c17', code, stdin: input || '' });
      });
    }
    const results = [];
    for (const q of qs) {
      const code = extractCode(q.answer);
      const inp = extractInput(q.stem);
      const exp = extractOutput(q.stem);
      if (!code || exp == null) { results.push({ id: q.id, skip: true, why: !code ? 'no code' : 'no sample output' }); continue; }
      try {
        const r = await runOne(code, inp == null ? '' : inp);
        const got = norm(r.out), want = norm(exp);
        results.push({ id: q.id, ok: got === want, inp: inp == null ? '' : inp, got, want });
      } catch (e) { results.push({ id: q.id, ok: false, error: String(e.message || e) }); }
    }
    worker.terminate();
    return results;
  })()`, true);
  let pass = 0, fail = 0, skip = 0;
  for (const r of res) {
    if (r.skip) { skip++; console.log('SKIP', r.id, r.why); continue; }
    if (r.ok) { pass++; console.log('PASS', r.id); }
    else { fail++; console.log('FAIL', r.id, r.error ? r.error : '\\n  input=' + JSON.stringify(r.inp) + '\\n  got =' + JSON.stringify(r.got) + '\\n  want=' + JSON.stringify(r.want)); }
  }
  console.log(`==== ${pass} passed, ${fail} failed, ${skip} skipped, total ${res.length} ====`);
  if (errs.length) console.log('PAGE ERRORS', errs.slice(0, 3));
  process.exitCode = fail ? 1 : 0;
} catch (e) { console.error('VERIFY CRASH', e && e.stack || e); process.exitCode = 2; }
finally { try { ws.close(); } catch (e) {} try { proc.kill(); } catch (e) {} setTimeout(() => process.exit(process.exitCode || 0), 400); }
