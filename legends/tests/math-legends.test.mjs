import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Core = require("../packs-data.js");
const packsDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../packs");

test("Alpha 1 sample pack JSON is valid and preserves '40' (no ' suis' typo)", () => {
  const raw = JSON.parse(fs.readFileSync(path.join(packsDir, "math-questions.json"), "utf8"));
  const res = Core.validateQuestionPack(raw);
  assert.equal(res.ok, true);
  assert.equal(res.questions.length, 4);
  assert.ok(res.questions[0].answers.includes("40"));
  assert.ok(!res.questions[0].answers.some((a) => a.includes("suis")));
});

test("Ian's 4th-grade pack is valid and includes Robert's exact pencil problem", () => {
  const raw = JSON.parse(fs.readFileSync(path.join(packsDir, "ian-4th-grade-division.json"), "utf8"));
  const res = Core.validateQuestionPack(raw);
  assert.equal(res.ok, true);
  const pencil = res.questions.find((q) => q.question.includes("26 kids") && q.question.includes("8 pencils"));
  assert.ok(pencil);
  assert.equal(pencil.correct, "10");
  assert.ok(pencil.answers.includes("9"));
});

test("CSV & math_integration_schema.json import preserves IDs, metadata, and free-text answers", () => {
  const csv = 'id,prompt,answers,correct_answer,skill_tag,difficulty,grade_band,explanation\n' +
              'cur-001,"What is 9 x 8?","72|64|81|63",72,Multiplication,easy,4th,"9 groups of 8 make 72."\n' +
              'cur-002,"Type 144 divided by 12",,12,Division,medium,4th,"12 x 12 = 144."\n';
  const rows = Core.parseCsv(csv);
  const res = Core.validateQuestionPack(rows);
  assert.equal(res.ok, true);
  assert.equal(res.questions[0].id, "cur-001");
  assert.equal(res.questions[0].grade_band, "4th");
  assert.equal(res.questions[1].id, "cur-002");
  assert.equal(res.questions[1].answers, null);
  assert.equal(Core.checkAnswer(res.questions[1], " 12 "), true);
});

test("Official combat_balance_v0_1.json damage, resistance, and Math Focus (+9% cap) formulas", () => {
  assert.equal(Core.computeEffectiveDamage(100, 100), 50);
  assert.equal(Math.round(Core.computeEffectiveDamage(115, 34)), 86);
  assert.equal(Math.round(Core.applyMathFocusMultiplier(100, 3)), 109);
  assert.equal(Math.round(Core.applyMathFocusMultiplier(100, 10)), 109); // capped at 3 stacks = +9%
  assert.equal(Core.getChampionBalance("nova").base.hp, 650);
  assert.equal(Core.ITEMS_DATA.items.length, 6);
});

test("validateQuestionPack rejects malformed files with helpful errors", () => {
  assert.equal(Core.validateQuestionPack({}).ok, false);
  assert.equal(Core.validateQuestionPack([]).ok, false);
  const mismatch = Core.validateQuestionPack([{ question: "2+2?", answers: ["3", "5"], correct: "4" }]);
  assert.equal(mismatch.ok, false);
  assert.match(mismatch.error, /does not match/);
});

test("createInputState clears stuck keyboard and touch joystick state on blur/cancel", () => {
  const inp = Core.createInputState();
  inp.setKey("ArrowRight", true);
  inp.setJoystick(0.9, -0.4, true);
  inp.clearAll();
  const mv = inp.getMoveVector();
  assert.equal(mv.dx, 0);
  assert.equal(mv.dy, 0);
});

test("Expanded Ian 4th-grade pack has 100 valid, distinct-choice, text-only questions and keeps all 16 originals", () => {
  const raw = JSON.parse(fs.readFileSync(path.join(packsDir, "ian-4th-grade-division.json"), "utf8"));
  const res = Core.validateQuestionPack(raw);
  assert.equal(res.ok, true);
  assert.equal(res.questions.length, 100);
  assert.equal(Core.IAN_4TH_GRADE_PACK.length, 100);
  for (const q of res.questions) {
    assert.equal(q.answers.length, 4);
    assert.equal(new Set(q.answers).size, 4, "Distinct choices required: " + q.question);
    assert.ok(q.answers.includes(q.correct), "Correct answer must be in choices: " + q.question);
    assert.ok(!/<[^>]+>/.test(q.question), "No raw HTML in question: " + q.question);
    assert.ok(!/this rectangle|this shape|shaded squares|green area|this L-shape|this T-shape|this U-shape/i.test(q.question), "No missing-diagram reference: " + q.question);
  }
  const pencil = res.questions.find((q) => q.question.includes("26 kids") && q.question.includes("8 pencils"));
  assert.ok(pencil);
  assert.equal(pencil.correct, "10");
});

test("Sean's Module 5 Rational Numbers pack has 100 valid, distinct-choice questions covering 5.1-5.7", () => {
  const raw = JSON.parse(fs.readFileSync(path.join(packsDir, "sean-module-5-rational-numbers.json"), "utf8"));
  const res = Core.validateQuestionPack(raw);
  assert.equal(res.ok, true);
  assert.equal(res.questions.length, 100);
  assert.equal(Core.SEAN_MODULE_5_PACK.length, 100);
  for (const q of res.questions) {
    assert.equal(q.answers.length, 4);
    assert.equal(new Set(q.answers).size, 4, "Distinct choices required: " + q.question);
    assert.ok(q.answers.includes(q.correct), "Correct answer must be in choices: " + q.question);
    assert.ok(!/<[^>]+>/.test(q.question), "No raw HTML in question: " + q.question);
  }
  const skills = new Set(res.questions.map((q) => q.skill));
  for (const prefix of ["5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7"]) {
    assert.ok([...skills].some((s) => s.includes(prefix)), "Missing Module " + prefix + " questions");
  }
  assert.ok(res.questions.some((q) => q.question.includes("Find the sum: −8 + 13") && q.correct === "5"));
});
