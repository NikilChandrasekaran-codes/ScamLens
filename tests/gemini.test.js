import test from "node:test";
import assert from "node:assert/strict";
import { analyzeWithGemini } from "../lib/gemini.js";

test("analyzeWithGemini returns validated data on valid API response", async () => {
  const mockPayload = {
    candidates: [
      {
        content: {
          parts: [
            {
              text: JSON.stringify({
                riskScore: 88,
                scamTactic: "Bank KYC Phishing",
                reasons: ["Threatens account block", "Uses suspicious link"],
                suspiciousPhrases: [{ phrase: "account blocked", reason: "Urgency tactic" }],
                nextSteps: {
                  notClicked: ["Do not tap the link."],
                  alreadyActed: ["Contact bank, call 1930, report at cybercrime.gov.in."]
                }
              })
            }
          ]
        }
      }
    ]
  };

  const result = await analyzeWithGemini({
    text: "Your account blocked unless you verify",
    language: "en",
    apiKey: "test-key",
    fetchImpl: async () => ({
      ok: true,
      json: async () => mockPayload
    })
  });

  assert.equal(result.ok, true);
  assert.equal(result.data.riskScore, 88);
  assert.equal(result.data.scamTactic, "Bank KYC Phishing");
});

test("analyzeWithGemini falls back cleanly on timeout", async () => {
  const slowFetch = (_url, options) =>
    new Promise((_resolve, reject) => {
      options.signal.addEventListener("abort", () => {
        const err = new Error("Aborted");
        err.name = "AbortError";
        reject(err);
      });
    });

  const result = await analyzeWithGemini({
    text: "Check this urgent link http://example.xyz",
    language: "en",
    apiKey: "test-key",
    timeoutMs: 25,
    fetchImpl: slowFetch
  });

  assert.equal(result.ok, false);
  assert.equal(result.reason, "timeout");
});

test("analyzeWithGemini falls back when API key is missing or response schema is invalid", async () => {
  const missingKey = await analyzeWithGemini({
    text: "Some message to check",
    apiKey: ""
  });
  assert.equal(missingKey.ok, false);
  assert.equal(missingKey.reason, "missing_api_key");

  const badSchema = await analyzeWithGemini({
    text: "Some message to check",
    apiKey: "test-key",
    fetchImpl: async () => ({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: '{"riskScore": 999}' }] } }]
      })
    })
  });
  assert.equal(badSchema.ok, false);
  assert.equal(badSchema.reason, "schema_validation_failed");
});
