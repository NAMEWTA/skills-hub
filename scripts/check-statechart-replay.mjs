#!/usr/bin/env node
// 回放仓库内的 TLC 输出与 Lean 事实。
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { readMaterials, queryMaterials, resolveMaterialPath } from "./materials-manifest.mjs";
import { replayLeanCorpus } from "./check-lean-replay.mjs";

const ROOT = path.dirname(import.meta.dirname);
const PREFIX = "claude-code/skills/statechart/scripts/test/corpus/";
const CASE_TIMEOUT_MS = process.platform === "win32" ? 120_000 : 45_000;
const run = promisify(execFile);

// Explicit repository root injection keeps tests independent of an in-progress materials migration.
export function copyCorpus(materialsRoot, corpus) {
  const rows = queryMaterials(readMaterials(materialsRoot), { project: "pstack" })
    .filter(row => row.path.startsWith(PREFIX));
  if (!rows.length) throw new Error("没有找到完整捕获夹具");
  for (const row of rows) {
    const relative = row.path.slice(PREFIX.length);
    const source = resolveMaterialPath(materialsRoot, `materials/pstack/upstream/${row.path}`);
    const target = path.join(corpus, ...relative.split("/"));
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.copyFileSync(source, target);
  }
  return rows.length;
}

// 只保留原适配器的捕获输出回放行为；明确不提供真实 Java 或模型证明。
const REPLAY_JAVA = String.raw`
import fs from "node:fs";
import path from "node:path";
const args = process.argv.slice(2);
const config = args.includes("-config") ? args[args.indexOf("-config") + 1] : undefined;
const name = config ? path.basename(config, ".cfg") : "sany";
const dump = args.includes("-dump") ? args[args.indexOf("-dump") + 2] + ".dot" : undefined;
const replay = process.env.STATECHART_REPLAY;
if (!replay) throw new Error("缺少明确的捕获夹具目录");
if (dump && fs.existsSync(path.join(replay, "graph.dot"))) fs.copyFileSync(path.join(replay, "graph.dot"), dump);
const tag = fs.existsSync("ChartRun.tla") ? fs.readFileSync("ChartRun.tla", "utf8").match(/"chart-[0-9a-f]{32}"/)?.[0] : undefined;
const saved = fs.readFileSync(path.join(replay, name + ".out"), "utf8");
process.stdout.write(tag ? saved.replace(/(<<\s*)"chart"(?=,)/g, "$1" + tag) : saved);
const status = path.join(replay, name + ".exit");
process.exit(fs.existsSync(status) ? Number(fs.readFileSync(status, "utf8")) : 0);
`;

export async function main({ materialsRoot = ROOT, runtimeRoot = ROOT } = {}) {
  console.log("回放已捕获的 TLC 输出，检查解析、图与报告；不是新的 TLC 模型求解。");
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "skills-hub-statechart-replay-"));
  try {
    const corpus = path.join(base, "corpus");
    copyCorpus(materialsRoot, corpus);
    const replay = path.join(base, "replay-java.mjs");
    fs.writeFileSync(replay, REPLAY_JAVA);
    const adapter = path.join(base, "adapter.mjs");
    fs.writeFileSync(adapter, `import childProcess from "node:child_process";\nimport { syncBuiltinESMExports } from "node:module";\nconst file = ${JSON.stringify(replay)};\nfor (const method of ["spawn", "execFile"]) {\n  const original = childProcess[method];\n  childProcess[method] = (command, args, ...rest) => command === "captured-output-replay" ? original(process.execPath, [file, ...args], { ...rest[0], windowsHide: true }, ...rest.slice(1)) : original(command, args, ...rest);\n}\nsyncBuiltinESMExports();\n`);
    const placeholder = path.join(base, "not-a-real-tlc.jar");
    fs.writeFileSync(placeholder, "");
    const entry = path.join(runtimeRoot, "skills/dev/dev-statechart/scripts/statechart.mjs");
    const cases = fs.readdirSync(corpus, { withFileTypes: true }).filter((item) => item.isDirectory()).map((item) => item.name).sort();
    if (cases.length === 0) throw new Error("没有找到完整捕获夹具");
    const results = [];
    let next = 0;
    let completed = 0;
    let failure;
    async function worker() {
      while (!failure && next < cases.length) {
        const index = next++;
        const name = cases[index];
        const startedAt = performance.now();
        console.log(`${name}: 开始回放（子进程超时上限 ${CASE_TIMEOUT_MS} ms）。`);
        try {
          const directory = path.join(corpus, name);
          const output = path.join(base, "output", name);
          // 既检查全新目标，也覆盖支持的“已有空目录”发布路径。
          if (index === 0) fs.mkdirSync(output, { recursive: true });
          const args = ["--import", pathToFileURL(adapter).href, entry, path.join(directory, `${name}.tla`), "--out", output];
          if (fs.existsSync(path.join(directory, "view.mjs"))) args.push("--view", path.join(directory, "view.mjs"));
          const env = { ...process.env, JAVA: "captured-output-replay", TLA2TOOLS: placeholder, STATECHART_REPLAY: directory };
          let result;
          try { result = { ...(await run(process.execPath, args, { env, windowsHide: true, encoding: "utf8", timeout: CASE_TIMEOUT_MS, maxBuffer: 8 * 1024 * 1024 })), code: 0 }; }
          catch (error) {
            if (error.killed && error.signal === "SIGTERM") throw new Error("子进程回放超时", { cause: error });
            if (typeof error.code !== "number") throw error;
            result = error;
          }
          const savedExit = path.join(directory, "verdict-1.exit");
          const code = fs.existsSync(savedExit) ? Number(fs.readFileSync(savedExit, "utf8")) : 0;
          const expected = code === 0 ? 0 : [11, 12, 13].includes(code) ? 1 : 2;
          assert.equal(result.code, expected, `${name}: 退出码；${result.stderr}`);
          assert.equal(result.stderr, "", `${name}: stderr`);
          const report = fs.readFileSync(path.join(output, "report.md"), "utf8");
          const chart = fs.readFileSync(path.join(output, "chart.mmd"), "utf8");
          const original = fs.readFileSync(path.join(directory, "report.md"), "utf8");
          const originalChart = fs.readFileSync(path.join(directory, "chart.mmd"), "utf8");
          const matches = (text, regex) => [...text.matchAll(regex)].map((match) => match.slice(1));
          const rules = matches(report, /^## 违反 (.+)$/gm).flat();
          assert.deepEqual(rules, matches(original, /^## (.+) breaks$/gm).flat(), `${name}: 违反规则`);
          for (const pattern of [/^\s*(\[\*\]|s\d+) --> (s\d+)/gm, /^\s*class (s\d+) (\w+)/gm])
            assert.deepEqual(matches(chart, pattern), matches(originalChart, pattern), `${name}: 图边或节点标记`);
          assert.equal([...report.matchAll(/^\d+\. /gm)].length, [...original.matchAll(/^\d+\. /gm)].length, `${name}: 反例轨迹长度`);
          assert.equal(fs.readFileSync(path.join(output, "tlc.out"), "utf8").includes("@!@!@"), false, `${name}: 工具协议清理`);
          results[index] = { case: name, exit: result.code, rules };
          console.log(`${name}: 回放完成（${++completed}/${cases.length}），耗时 ${Math.round(performance.now() - startedAt)} ms。`);
        } catch (error) {
          // 首次失败后不派发新用例。等已运行的子进程退出，再删除共用夹具。
          failure ??= new Error(`${name}: 回放失败，耗时 ${Math.round(performance.now() - startedAt)} ms，子进程超时上限 ${CASE_TIMEOUT_MS} ms；${error instanceof Error ? error.message : String(error)}`, { cause: error });
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(4, cases.length) }, worker));
    if (failure) throw failure;
    const lean = await replayLeanCorpus({ materialsRoot, runtimeRoot });
    console.log(JSON.stringify({ kind: "captured-output replay", new_tlc_run: false, cases: results.length, passed: results.length, results, lean }, null, 2));
    return 0;
  } finally { fs.rmSync(base, { recursive: true, force: true }); }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try { process.exitCode = await main(); }
  catch (error) { console.error(error); process.exitCode = 1; }
}
