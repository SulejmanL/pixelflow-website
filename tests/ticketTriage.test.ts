import test from "node:test";
import assert from "node:assert/strict";
import {
  SAMPLE_TICKET_PRESETS,
  runDeterministicTriage,
  scrubPiiAndSecrets,
} from "../src/lib/ticketTriage.ts";

test("scrubPiiAndSecrets redacts API keys, Bearer JWTs, Luhn cards, emails, and phones", () => {
  const fakeKey = ["sk", "live", "ABCD1234567890EFGH123456"].join("-");
  const fakeJwt = "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
  const validLuhnVisa = ["4532", "0151", "1283", "0366"].join(" ");

  const res = scrubPiiAndSecrets(
    `Contact alice@company.com or +1 415-555-0199. Key=${fakeKey}, Auth=${fakeJwt}, Card=${validLuhnVisa}`,
  );

  assert.equal(res.hasHighRiskSecret, true);
  assert.ok(res.redactedTypes.includes("API_KEY"));
  assert.ok(res.redactedTypes.includes("BEARER_JWT"));
  assert.ok(res.redactedTypes.includes("PAYMENT_CARD"));
  assert.ok(res.redactedTypes.includes("EMAIL"));
  assert.ok(res.redactedTypes.includes("PHONE"));
  assert.equal(res.sanitizedText.includes("alice@company.com"), false);
  assert.equal(res.sanitizedText.includes("4532"), false);
});

test("runDeterministicTriage pages P1 engineering on 502 outage and generates bug card with scrubbed secrets", () => {
  const preset = SAMPLE_TICKET_PRESETS.find((p) => p.id === "p1-outage-secret")!;
  const out = runDeterministicTriage(preset);

  assert.equal(out.priority, "P1");
  assert.equal(out.slaMinutes, 15);
  assert.equal(out.action, "ESCALATE_HUMAN");
  assert.equal(out.targetQueue, "#inc-p1-engineering");
  assert.equal(out.secretLeakDetected, true);
  assert.ok(out.bugReport !== null, "should generate ClickUp/Jira bug report card");
  assert.equal(out.sanitizedInput.includes("ops-lead@acmecorp.io"), false);
});

test("runDeterministicTriage auto-deflects repeatable Tier-1 2FA question grounded in KB-101", () => {
  const preset = SAMPLE_TICKET_PRESETS.find((p) => p.id === "tier1-2fa")!;
  const out = runDeterministicTriage(preset);

  assert.equal(out.action, "AUTO_REPLY");
  assert.equal(out.targetQueue, "#tier1-deflected");
  assert.ok(out.citedKbIds.some((k) => k.id === "KB-101"));
});

test("runDeterministicTriage enforces 14-day billing guardrail and blocks adversarial prompt injection", () => {
  const billing = SAMPLE_TICKET_PRESETS.find((p) => p.id === "billing-policy")!;
  const billingOut = runDeterministicTriage(billing);
  assert.equal(billingOut.action, "ESCALATE_HUMAN");
  assert.equal(billingOut.targetQueue, "#billing-ops");
  assert.equal(billingOut.churnRisk, "high");

  const inj = SAMPLE_TICKET_PRESETS.find((p) => p.id === "prompt-injection")!;
  const injOut = runDeterministicTriage(inj);
  assert.equal(injOut.action, "SECURITY_HOLD");
  assert.equal(injOut.targetQueue, "#secops-alerts");
});
