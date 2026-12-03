
import assert from "node:assert/strict";
import { test } from "node:test";
import path from "node:path";
import { replayLeanCorpus, verifyCapture } from "../scripts/check-lean-replay.mjs";
import { FORMAT_VERSION, SUPPORTED_LEAN } from "../skills/dev/dev-statechart/scripts/lean/ir.mjs";
import { parseFacts } from "../skills/dev/dev-statechart/scripts/lean/frontends/facts.mjs";
import { checkLeanView } from "../skills/dev/dev-statechart/scripts/lean/frontends/view.mjs";
import { budgetBlocks, budgetLemmas } from "../skills/dev/dev-statechart/scripts/lean/passes/budget.mjs";
import { compileLean } from "../skills/dev/dev-statechart/scripts/lean/pipeline.mjs";

const root = path.dirname(import.meta.dirname);

test("回放全部登记的 Lean 捕获，并区分项模式与证明树", async () => {
  const replay = await replayLeanCorpus({ materialsRoot: root, runtimeRoot: root, log() {} });
  assert.equal(replay.new_lean_run, false);
  assert.equal(replay.passed, 10);
  assert.equal(replay.results.filter(({ exit }) => exit === 0).length, 6);
  assert.equal(replay.results.filter(({ proof }) => proof).length, 9);
  assert.deepEqual(replay.results.find(({ case: name }) => name === "TermMode"), {
    case: "TermMode", theorem: "TermMode.main", exit: 0, proof: false,
  });
});

function makeFacts() {
  const targetSpan = { line: 1, column: 0, endLine: 2, endColumn: 10 };
  const decl = (name, uses = []) => ({
    name, userName: name, kind: "theorem", visible: true, isUserDef: false,
    module: "Example", line: 1, statement: "True", group: [name], uses, sorries: [],
  });
  return {
    format: FORMAT_VERSION, lean: SUPPORTED_LEAN, file: "Example.lean",
    module: "Example", target: "Example.main", targetSpan,
    axioms: ["propext"], messages: [],
    outside: [
      { name: "propext", kind: "axiom", home: "Init", axioms: ["propext"] },
      { name: "sorryAx", kind: "axiom", home: "Init", axioms: ["sorryAx"] },
    ],
    decls: [
      decl("Example.main", ["Example.helper"]),
      decl("Example.helper", ["Example.leaf"]),
      decl("Example.leaf", ["propext"]),
    ],
  };
}

test("坏事实、缺失公理及证明树不变量失败均被拒绝，开放目标保留为发现", () => {
  assert.throws(() => parseFacts("{"), /无法解析 Lean 事实 JSON/);
  assert.throws(() => parseFacts('{"format":99}'), /字段 format/);
  const raw = makeFacts();
  const clean = compileLean(parseFacts(JSON.stringify(raw)));
  assert.equal(clean.exit, 0);
  const corruptAxioms = { ...raw, axioms: [] };
  assert.throws(() => compileLean(parseFacts(JSON.stringify(corruptAxioms))), /公理一致性.*propext/);
  const script = {
    bodyText: "skip", roots: [{ goal: 0, where: "body" }], hyps: [], events: [],
    steps: [{ id: 0, kind: "tactic", text: "skip", span: raw.targetSpan, names: [] }],
    goals: [{ id: 0, hyps: [], target: "True", final: "open" }],
  };
  const open = compileLean(parseFacts(JSON.stringify({ ...raw, script })));
  assert.equal(open.exit, 1);
  assert.match(open.report, /审计发现：开放目标/);
  const corruptTree = { ...script, goals: [{ ...script.goals[0], final: "gone" }] };
  assert.throws(() => compileLean(parseFacts(JSON.stringify({ ...raw, script: corruptTree }))), /证明树一致性/);
});

test("默认视图保留依赖，合法视图桥接干净引理并维持公理与结论", () => {
  const facts = makeFacts();
  const full = compileLean(facts);
  const compact = compileLean(facts, { view: checkLeanView({
    lemma: ({ name }) => name === "Example.helper" ? null : undefined,
  }) });
  assert.match(full.files.get("lemmas.mmd"), /helper/);
  assert.doesNotMatch(compact.files.get("lemmas.mmd"), /helper/);
  assert.match(compact.files.get("lemmas.mmd"), /n0 --> n1/);
  assert.match(compact.report, /视图隐藏 1 个辅助引理/);
  assert.match(compact.report, /- `propext`/);
  assert.equal(compact.exit, full.exit);
  assert.throws(() => checkLeanView({ title: { unrelated: "无效" } }), /unrelated/);
  assert.throws(() => compileLean(facts, { view: checkLeanView({ lemma: () => null }) }), /视图试图隐藏 Example\.main/);
  facts.axioms = ["sorryAx"];
  facts.decls[2].uses = ["sorryAx"];
  assert.throws(() => compileLean(facts, { view: checkLeanView({
    lemma: ({ name }) => name === "Example.helper" ? null : undefined,
  }) }), /视图试图隐藏 Example\.helper/);
});

test("超预算时保留疑点引理和证明分支", () => {
  const names = Array.from({ length: 65 }, (_, index) => index === 64 ? "zzSuspect" : `aux${index}`);
  const graph = {
    target: "Root",
    lemmas: new Map([
      ["Root", { to: names.map((name) => ({ name })) }],
      ...names.map((name) => [name, { to: [] }]),
    ]),
  };
  const lemmaBudget = budgetLemmas({ graph, trust: {
    paths: [{ path: ["Root", "zzSuspect"] }], own: new Map(),
  } });
  assert.equal(lemmaBudget.kept.size, 60);
  assert.equal(lemmaBudget.cut, 6);
  assert.ok(lemmaBudget.kept.has("zzSuspect"));

  const block = (entry, into = [], marks = []) => ({
    entry, last: entry, steps: [entry], inlined: new Map(), into,
    marks: new Set(marks), tags: [], foldedEntries: [], times: 1,
  });
  const clean = block(1, Array.from({ length: 50 }, (_, i) => block(i + 2)));
  const suspect = block(52, [], ["sorry"]);
  const proofBudget = budgetBlocks({ roots: [{
    root: { goal: 0 }, block: block(0, [clean, suspect]),
  }] });
  assert.equal(proofBudget.hiddenBlocks, 50);
  assert.equal(proofBudget.shownBlocks, 3);
  assert.ok(proofBudget.roots[0].block.into[1].marks.has("sorry"));

  const allSuspect = Array.from({ length: 41 }, (_, i) => block(i + 1, [], ["open"]));
  const exceedsBudget = budgetBlocks({ roots: [{ root: { goal: 0 }, block: block(0, allSuspect) }] });
  assert.equal(exceedsBudget.shownBlocks, 42);
  assert.equal(exceedsBudget.hiddenBlocks, 0);
});

test("译文不影响回放，但证明边或信任类别变化会使验收失败", () => {
  const facts = makeFacts();
  const expected = `flowchart TD
  b0("theorem")
  b1("proof")
  b0 -->|"case"| b1
  class b0 goalRoot
  class b1 closed`;
  const saved = new Map([
    ["expected.exit", "0"],
    ["report.md", "# Example.main\n\n## Axioms\n- `propext` (standard)"],
    ["lemmas.mmd", expected],
  ]);
  const translate = expected.replace("theorem", "定理").replace("proof", "证明").replace("case", "分支");
  const current = { exit: 0, report: "# Example.main\n\n## 公理\n- `propext` (标准公理)", files: new Map([["lemmas.mmd", translate]]) };
  verifyCapture("Example", saved, facts, current);
  for (const regression of [
    translate.replace("-->", "==>"),
    translate.replace("class b1 closed", "class b1 error"),
  ]) {
    const changed = { ...current, files: new Map([["lemmas.mmd", regression]]) };
    assert.throws(() => verifyCapture("Example", saved, facts, changed), /形状、边和信任标记/);
  }
});
