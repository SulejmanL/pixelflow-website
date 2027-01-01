import test from "node:test";
import assert from "node:assert/strict";
import {
  getSampleHardenedWorkflowJson,
  getSampleVulnerableWorkflowJson,
  lintN8nWorkflow,
  parseWorkflowJson,
  sanitizeWorkflowForGit,
} from "../src/lib/n8nWorkflowLint.ts";

test("parseWorkflowJson rejects empty or malformed inputs cleanly", () => {
  assert.equal(parseWorkflowJson("").ok, false);
  assert.equal(parseWorkflowJson("{not-json").ok, false);
  assert.equal(parseWorkflowJson('{"name":"No nodes"}').ok, false);
});

test("lintN8nWorkflow flags hardcoded secrets, SSRF, wildcard CORS, spoofed IP, broken refs, and pinData", () => {
  const report = lintN8nWorkflow(getSampleVulnerableWorkflowJson());
  const ruleIds = new Set(report.findings.map((f) => f.ruleId));

  assert.equal(report.grade, "HIGH RISK");
  assert.ok(report.overallScore < 65, `expected score < 65, got ${report.overallScore}`);
  assert.ok(ruleIds.has("SEC-001"), "should detect inline API key");
  assert.ok(ruleIds.has("SEC-003"), "should detect wildcard webhook CORS");
  assert.ok(ruleIds.has("SEC-004"), "should detect dynamic SSRF URL without followRedirect: false");
  assert.ok(ruleIds.has("SEC-005"), "should detect spoofable cf-connecting-ip");
  assert.ok(ruleIds.has("SEC-006"), "should detect raw upstream error leakage");
  assert.ok(ruleIds.has("SEC-007"), "should detect exported pinData");
  assert.ok(ruleIds.has("OPS-004"), "should detect broken $('Old Enrichment Node') reference");
  assert.ok(ruleIds.has("OPS-005"), "should detect disconnected orphan node");
});

test("lintN8nWorkflow scores hardened production blueprint as PRODUCTION READY with 0 criticals", () => {
  const report = lintN8nWorkflow(getSampleHardenedWorkflowJson());
  assert.equal(report.counts.fail, 0);
  assert.equal(report.grade, "PRODUCTION READY");
  assert.ok(report.overallScore >= 90, `expected score >= 90, got ${report.overallScore}`);
});

test("lintN8nWorkflow does not false-positive SSRF on fixed trusted API origins with path expressions", () => {
  const wf = {
    name: "Trusted Fixed Host Expression",
    nodes: [
      {
        name: "Manual Trigger",
        type: "n8n-nodes-base.manualTrigger",
      },
      {
        name: "Call Gemini Model",
        type: "n8n-nodes-base.httpRequest",
        retryOnFail: true,
        parameters: {
          url: "={{ 'https://generativelanguage.googleapis.com/v1beta/models/' + $json.model + ':generateContent' }}",
          options: { timeout: 15000 },
        },
      },
    ],
    connections: {
      "Manual Trigger": { main: [[{ node: "Call Gemini Model", type: "main", index: 0 }]] },
    },
    settings: {
      errorWorkflow: "central-errors",
      saveDataSuccessExecution: "none",
    },
  };
  // Note: string concatenation starting with ={{ 'https://...' -> check static https:// URL too
  const wf2 = {
    ...wf,
    nodes: [
      wf.nodes[0],
      {
        ...wf.nodes[1],
        parameters: {
          url: "=https://generativelanguage.googleapis.com/v1beta/models/{{ $json.model }}:generateContent",
          options: { timeout: 15000 },
        },
      },
    ],
  };
  const report = lintN8nWorkflow(wf2);
  assert.equal(
    report.findings.some((f) => f.ruleId === "SEC-004"),
    false,
    "fixed HTTPS domain with path expression must not trigger SSRF",
  );
});

test("sanitizeWorkflowForGit strips pinData, workflow IDs, credential IDs, and inline secrets", () => {
  const sanitized = sanitizeWorkflowForGit(getSampleVulnerableWorkflowJson());
  const parsed = JSON.parse(sanitized);

  assert.equal(parsed.pinData, undefined);
  assert.equal(sanitized.includes("vip-buyer@acmecorp.com"), false);
  assert.equal(sanitized.includes("DEMO0123"), false);
  assert.equal(sanitized.includes("[REDACTED_SECRET]"), true);
});
