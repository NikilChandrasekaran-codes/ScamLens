import test from "node:test";
import assert from "node:assert/strict";
import {
  clampScore,
  getRiskLevel,
  combineScores,
  buildAnalysisResponse,
  LOW_RISK_NOTICE
} from "../lib/scoring.js";
import { analyzeRules } from "../lib/rules.js";

test("clampScore never returns 0 or 100 and clamps to [3, 97]", () => {
  assert.equal(clampScore(0), 3);
  assert.equal(clampScore(-25), 3);
  assert.equal(clampScore(2.4), 3);
  assert.equal(clampScore(100), 97);
  assert.equal(clampScore(150), 97);
  assert.equal(clampScore(97.8), 97);
  assert.equal(clampScore(Number.NaN), 3);
  assert.equal(clampScore(50), 50);
});

test("getRiskLevel respects exact boundary values", () => {
  assert.deepEqual(getRiskLevel(3), { key: "low", level: "Low risk", tone: "green" });
  assert.deepEqual(getRiskLevel(34), { key: "low", level: "Low risk", tone: "green" });
  assert.deepEqual(getRiskLevel(35), { key: "moderate", level: "Moderate risk", tone: "yellow" });
  assert.deepEqual(getRiskLevel(64), { key: "moderate", level: "Moderate risk", tone: "yellow" });
  assert.deepEqual(getRiskLevel(65), { key: "high", level: "High risk", tone: "red" });
  assert.deepEqual(getRiskLevel(97), { key: "high", level: "High risk", tone: "red" });
});

test("combineScores blends rules and AI and stays within [3, 97]", () => {
  const lowScore = combineScores({
    ruleResult: { score: 5, matchedGroups: [] },
    geminiResult: { riskScore: 0 }
  });
  assert.equal(lowScore, 3);

  const highScore = combineScores({
    ruleResult: { score: 95, matchedGroups: ["urgency", "otp_credentials", "ip_links"] },
    geminiResult: { riskScore: 100 }
  });
  assert.equal(highScore, 97);

  const fallbackScore = combineScores({
    ruleResult: { score: 42, matchedGroups: ["urgency", "missing_https"] },
    geminiResult: null
  });
  assert.equal(fallbackScore, 42);
});

test("buildAnalysisResponse includes low-risk safety reminder and India next steps", () => {
  const text = "Hi Priya, dinner is at 8 PM tonight near MG Road.";
  const ruleResult = analyzeRules(text, "en");
  const result = buildAnalysisResponse({
    text,
    language: "en",
    ruleResult,
    geminiResult: {
      riskScore: 4,
      scamTactic: "No obvious scam tactic detected",
      reasons: ["Normal personal message with no links or requests."],
      suspiciousPhrases: [],
      nextSteps: {
        notClicked: ["No action needed."],
        alreadyActed: ["Monitor your account if anything unexpected arrives."]
      }
    },
    usedFallback: false
  });

  assert.equal(result.riskLevel, "Low risk");
  assert.equal(result.safetyNotice, LOW_RISK_NOTICE.en);
  assert.ok(result.reasons.length >= 3);
  assert.ok(result.nextSteps.alreadyActed.some((s) => s.includes("1930")));
  assert.ok(result.nextSteps.alreadyActed.some((s) => s.includes("cybercrime.gov.in")));
});
