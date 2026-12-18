/* 코드 실행 검사.  node tools/verify.js [객체 id...]   (인자가 없으면 전부)
   객체 하나의 모듈 코드를 위에서 아래로 이어 붙여 파이썬 스크립트 하나로 돌린다.
   예외 없이 끝나야 통과다. 파이썬 3.10+ 와 cryptography 패키지가 있어야 한다. */
const fs = require("fs"), path = require("path"), os = require("os"), vm = require("vm");
const { spawnSync } = require("child_process");
const root = path.join(__dirname, "..");
const ctx = { console, document: { addEventListener() {} }, navigator: {} };
vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f });
run(path.join(root, "assets/core.js"));
vm.runInContext("this.LAB = LAB;", ctx);
fs.readdirSync(path.join(root, "data")).filter(f => f.endsWith(".js")).sort().forEach(f => run(path.join(root, "data", f)));

const want = process.argv.slice(2);
const py = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "crypto-dict-"));
let bad = 0, ok = 0;
for (const o of ctx.LAB.objs) {
  if (want.length && !want.includes(o.id)) continue;
  const src = "# -*- coding: utf-8 -*-\n" + o.mods.map(m => "# --- " + m.id + "\n" + (m.code || []).map(([c]) => String(c).replace(/^\n+|\s+$/g, "")).join("\n")).join("\n") + "\n";
  const f = path.join(dir, o.id.replace(/-/g, "_") + ".py");
  fs.writeFileSync(f, src, "utf8");
  const r = spawnSync(py, [f], { encoding: "utf8", timeout: 120000, env: Object.assign({}, process.env, { PYTHONIOENCODING: "utf-8" }) });
  if (r.status === 0) { ok++; console.log("통과  " + o.id); }
  else {
    bad++;
    console.log("실패  " + o.id + "  (" + f + ")");
    console.log(String(r.stderr || r.error || "").trim().split("\n").slice(-6).map(l => "      " + l).join("\n"));
  }
}
console.log(bad ? "\n실패 " + bad + "건 · 통과 " + ok + "건" : "\n전부 통과 · 객체 " + ok + "개");
process.exit(bad ? 1 : 0);
