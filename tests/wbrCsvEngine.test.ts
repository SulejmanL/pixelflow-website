import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeWbrCsv,
  generatePresetCsv,
  parseCsvTable,
  percentile,
} from "../src/lib/wbrCsvEngine.ts";

test("parseCsvTable handles quoted commas, UTF-8 BOM, and semicolon European exports", () => {
  const commaCsv = '\uFEFFid,subject,priority\n1,"Webhook 502, urgent",P1\n2,"Normal ""quoted"" text",P3';
  const parsed = parseCsvTable(commaCsv);
  assert.deepEqual(parsed.headers, ["id", "subject", "priority"]);
  assert.equal(parsed.rows.length, 2);
  assert.equal(parsed.rows[0][1], "Webhook 502, urgent");
  assert.equal(parsed.rows[1][1], 'Normal "quoted" text');

  const semiCsv = "ticket_id;priority;first_response_minutes\n10;High;25\n11;Low;120";
  const parsedSemi = parseCsvTable(semiCsv);
  assert.deepEqual(parsedSemi.headers, ["ticket_id", "priority", "first_response_minutes"]);
  assert.equal(parsedSemi.rows.length, 2);
});

test("percentile computes accurate P50 median and P90 tail", () => {
  const sorted = [10, 20, 30, 40, 100];
  assert.equal(percentile(sorted, 50), 30);
  assert.equal(percentile(sorted, 90), 76);
});

test("analyzeWbrCsv computes SLA breaches, WoW trends, Pareto drivers, and Markdown brief across presets", () => {
  const sample = generatePresetCsv("release-regression");
  const report = analyzeWbrCsv(sample.csv, { datasetLabel: sample.label });

  assert.equal(report.totalTickets, 170);
  assert.equal(report.wow.hasTwoPeriods, true);
  assert.ok(report.wow.volumeDeltaPct > 30, "release regression preset should reflect positive WoW volume spike");
  assert.ok(report.p90FrtMin > report.p50FrtMin, "P90 FRT should exceed P50 FRT");
  assert.equal(report.byPriority.length, 4);
  assert.ok(report.topDrivers.length >= 4);
  assert.ok(report.markdownBrief.includes("### ✅ Key Wins"));
  assert.ok(report.markdownBrief.includes("### ⚠️ Queue Risks"));
  assert.ok(report.markdownBrief.includes("### 🎯 Next-Week Actions"));
});
