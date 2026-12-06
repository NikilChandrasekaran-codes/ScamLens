import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_INPUT_LENGTH,
  safeJsonParse,
  validateAnalyzeRequest,
  validateGeminiResponse
} from "../lib/validation.js";

test("validateAnalyzeRequest accepts valid text and defaults language to en", () => {
  const res = validateAnalyzeRequest({ text: "  Check this message please  " });
  assert.equal(res.ok, true);
  assert.deepEqual(res.data, { text: "Check this message please", language: "en" });
});

test("validateAnalyzeRequest rejects empty, short, oversized, and invalid payloads", () => {
  assert.equal(validateAnalyzeRequest(null).ok, false);
  assert.equal(validateAnalyzeRequest([]).ok, false);
  assert.equal(validateAnalyzeRequest({ text: "   " }).ok, false);
  assert.equal(validateAnalyzeRequest({ text: "hi" }).ok, false);
  assert.equal(validateAnalyzeRequest({ text: "a".repeat(MAX_INPUT_LENGTH + 1) }).ok, false);
  assert.equal(validateAnalyzeRequest({ text: "Valid message", language: "fr" }).ok, false);
});

test("safeJsonParse strips markdown fences and rejects invalid JSON", () => {
  const parsed = safeJsonParse('```json\n{"riskScore": 12}\n```');
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.value, { riskScore: 12 });

  const bad = safeJsonParse("{not valid json");
  assert.equal(bad.ok, false);
});

test("validateGeminiResponse validates schema strictly", () => {
  const valid = validateGeminiResponse({
    riskScore: 82,
    scamTactic: "Phishing",
    reasons: ["Asks for OTP", "Uses suspicious link"],
    suspiciousPhrases: [{ phrase: "share OTP", reason: "Legitimate banks never ask for OTP." }],
    nextSteps: {
      notClicked: ["Ignore the message."],
      alreadyActed: ["Call 1930 and report at cybercrime.gov.in."]
    }
  });
  assert.equal(valid.ok, true);

  const outOfRange = validateGeminiResponse({
    riskScore: 120,
    scamTactic: "Phishing",
    reasons: ["Reason"],
    suspiciousPhrases: [],
    nextSteps: { notClicked: ["Step"], alreadyActed: ["Step"] }
  });
  assert.equal(outOfRange.ok, false);

  const missingSteps = validateGeminiResponse({
    riskScore: 40,
    scamTactic: "Unknown",
    reasons: ["Reason"],
    suspiciousPhrases: [],
    nextSteps: { notClicked: [], alreadyActed: ["Step"] }
  });
  assert.equal(missingSteps.ok, false);
});
