
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { readMaterials, resolveMaterialPath } from "./materials-manifest.mjs";

const PREFIX = "claude-code/skills/statechart/scripts/test/lean-corpus/";
const REQUIRED_FILES = ["facts.json", "expected.exit", "report.md", "lemmas.mmd"];
const ALLOWED_FILES = new Set([...REQUIRED_FILES, "proof.mmd"]);

function copyLeanData(materialsRoot, target) {
  const project = readMaterials(materialsRoot).projects.find(({ project }) => project === "pstack");
  const cases = new Map();
  for (const { path: sourcePath, upstream_sha256: digest } of project?.rows ?? []) {
    if (!sourcePath.startsWith(PREFIX)) continue;
    const [name, file, nested] = sourcePath.slice(PREFIX.length).split("/");
    if (nested !== undefined || !ALLOWED_FILES.has(file)) continue;
    const source = resolveMaterialPath(materialsRoot, `materials/pstack/upstream/${sourcePath}`);
    const bytes = fs.readFileSync(source);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), digest, `${name}/${file} 与清单不一致`);
    const directory = path.join(target, name);
    fs.mkdirSync(directory, { recursive: true });
    fs.writeFileSync(path.join(directory, file), bytes);
    if (!cases.has(name)) cases.set(name, new Set());
    cases.get(name).add(file);
  }
  assert.ok(cases.size > 0, "没有找到登记的 Lean 捕获夹具");
  for (const [name, files] of cases) {
    for (const file of REQUIRED_FILES) assert.ok(files.has(file), `${name}: 缺少登记的 ${file}`);
  }
  return { revision: project.revision, cases };
}

// 保留有意义的图结构。翻译标签、标题和颜色 CSS 可单独维护。
export function graphStructure(chart) {
  return chart.split(/\r?\n/).flatMap((line) => {
    const entry = line.trim();
    if (!/^(?:flowchart\b|subgraph g\d+\b|[bn]\d+\b|class [bn]\d+\b)/.test(entry)) return [];
    return [line.trimEnd().replace(/"[^"]*"/g, '""')];
  });
}

function section(report, heading) {
  return report.split("\n").slice(1).join("\n").split(/^## /m)
    .find((part) => part.startsWith(heading + "\n")) ?? "";
}

function axioms(report, heading) {
  return [...section(report, heading).matchAll(/^- `([^`]+)` /gm)].map((match) => match[1]).sort();
}

function doubtPaths(report, heading) {
  return [...section(report, heading).matchAll(/^\d+\. .+?: (\S.*)$/gm)].map((match) => match[1]);
}

function readCapture(directory, files) {
  return new Map([...files].map((file) => [
    file,
    fs.readFileSync(path.join(directory, file), "utf8").replaceAll("\r\n", "\n"),
  ]));
}

export function verifyCapture(name, saved, facts, current) {
  const original = saved.get("report.md");
  const expectedExit = saved.get("expected.exit").trim();
  assert.match(expectedExit, /^[01]$/, `${name}: 预期退出码`);
  assert.equal(current.exit, Number(expectedExit), `${name}: 退出码`);
  assert.ok(original.startsWith(`# ${facts.target}\n`), `${name}: 捕获报告目标`);
  assert.ok(current.report.startsWith(`# ${facts.target}\n`), `${name}: 当前报告目标`);
  assert.ok(section(current.report, "公理"), `${name}: 当前报告缺少公理段落`);
  const expectedAxioms = [...facts.axioms].sort();
  assert.deepEqual(axioms(original, "Axioms"), expectedAxioms, `${name}: 捕获报告的完整公理`);
  assert.deepEqual(axioms(current.report, "公理"), expectedAxioms, `${name}: 当前报告的完整公理`);
  assert.deepEqual(doubtPaths(current.report, "疑点依赖路径"), doubtPaths(original, "Doubt paths"), `${name}: 疑点依赖路径`);
  const goalLines = (report) => [...report.matchAll(/^  `⊢ (.+)`$/gm)].map((match) => match[1]);
  assert.deepEqual(goalLines(current.report), goalLines(original), `${name}: 完整证明目标`);
  for (const file of ["lemmas.mmd", "proof.mmd"]) {
    assert.equal(current.files.has(file), saved.has(file), `${name}: ${file} 存在性`);
    if (saved.has(file)) {
      const expected = graphStructure(saved.get(file));
      assert.ok(expected.length > 1, `${name}: 捕获图缺少结构`);
      assert.deepEqual(graphStructure(current.files.get(file)), expected, `${name}: ${file} 的形状、边和信任标记`);
    }
  }
}

export async function replayLeanCorpus({ materialsRoot, runtimeRoot, log = console.log }) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "skills-hub-lean-replay-"));
  try {
    const { revision, cases } = copyLeanData(materialsRoot, base);
    const runtime = path.join(runtimeRoot, "skills/dev/dev-statechart/scripts/lean");
    const load = (relative) => import(pathToFileURL(path.join(runtime, relative)).href);
    const [{ FORMAT_VERSION, SUPPORTED_LEAN }, { parseFacts }, { compileLean }] = await Promise.all([
      load("ir.mjs"), load("frontends/facts.mjs"), load("pipeline.mjs"),
    ]);
    log(`Lean: 回放 ${cases.size} 组固定事实（pstack ${revision}），不会启动 Lean 或 Lake。`);
    const results = [];
    for (const name of [...cases.keys()].sort()) {
      const started = performance.now();
      const saved = readCapture(path.join(base, name), cases.get(name));
      const facts = parseFacts(saved.get("facts.json"));
      assert.equal(facts.format, FORMAT_VERSION, `${name}: 事实格式`);
      assert.equal(facts.lean, SUPPORTED_LEAN, `${name}: 捕获的 Lean 版本`);
      assert.equal(facts.file, `${name}.lean`, `${name}: 捕获的源文件`);
      const current = compileLean(facts);
      verifyCapture(name, saved, facts, current);
      results.push({ case: name, theorem: facts.target, exit: current.exit, proof: current.files.has("proof.mmd") });
      log(`Lean ${name} 回放完成（${results.length}/${cases.size}），耗时 ${Math.round(performance.now() - started)} ms。`);
    }
    return {
      kind: "captured-facts replay",
      new_lean_run: false,
      revision,
      cases: results.length,
      passed: results.length,
      results,
    };
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
}
