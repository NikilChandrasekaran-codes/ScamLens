import test from "node:test";
import assert from "node:assert/strict";
import { createAnalyzeHandler } from "../api/analyze.js";

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: "",
    setHeader(key, value) {
      this.headers[key] = value;
    },
    end(payload) {
      this.body = payload;
    }
  };
}

test("rejects non-POST requests with 405", async () => {
  const handler = createAnalyzeHandler();
  const res = createMockRes();
  await handler({ method: "GET", headers: {} }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, "POST");
});

test("returns 400 for invalid input", async () => {
  const handler = createAnalyzeHandler();
  const res = createMockRes();
  await handler({ method: "POST", headers: {}, body: { text: "hi" } }, res);
  assert.equal(res.statusCode, 400);
});

test("combines rule analysis with mocked Gemini response", async () => {
  const handler = createAnalyzeHandler({
    geminiAnalyzer: async () => ({
      ok: true,
      data: {
        riskScore: 90,
        scamTactic: "KYC Phishing",
        reasons: ["Asks for OTP", "Uses lookalike link", "Creates false urgency"],
        suspiciousPhrases: [{ phrase: "share OTP", reason: "Never share an OTP." }],
        nextSteps: {
          notClicked: ["Delete the message."],
          alreadyActed: ["Call 1930 and report at cybercrime.gov.in."]
        }
      }
    })
  });

  const res = createMockRes();
  await handler(
    {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.10" },
      body: {
        text: "URGENT: share OTP at http://sbi-kyc-update.xyz or account blocked",
        language: "en"
      }
    },
    res
  );

  assert.equal(res.statusCode, 200);
  const parsed = JSON.parse(res.body);
  assert.equal(parsed.riskLevel, "High risk");
  assert.equal(parsed.usedQuickCheck, false);
  assert.ok(parsed.riskPercentage >= 65 && parsed.riskPercentage <= 97);
});

test("falls back to quick local check when Gemini fails or times out", async () => {
  const handler = createAnalyzeHandler({
    geminiAnalyzer: async () => ({ ok: false, reason: "timeout" })
  });

  const res = createMockRes();
  await handler(
    {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.11" },
      body: {
        text: "Congratulations! You have won a cash prize! Pay fee at https://bit.ly/win-now",
        language: "en"
      }
    },
    res
  );

  assert.equal(res.statusCode, 200);
  const parsed = JSON.parse(res.body);
  assert.equal(parsed.usedQuickCheck, true);
  assert.ok(parsed.quickCheckNotice.includes("quick local check"));
  assert.ok(parsed.riskPercentage >= 3 && parsed.riskPercentage <= 97);
});

test("enforces best-effort rate limiting", async () => {
  const handler = createAnalyzeHandler({
    geminiAnalyzer: async () => ({ ok: false, reason: "timeout" }),
    rateLimitOptions: { windowMs: 60_000, maxRequests: 2 }
  });

  const req = {
    method: "POST",
    headers: { "x-forwarded-for": "198.51.100.5" },
    body: { text: "Hello friend, let us catch up tomorrow evening.", language: "en" }
  };

  const res1 = createMockRes();
  await handler(req, res1);
  assert.equal(res1.statusCode, 200);

  const res2 = createMockRes();
  await handler(req, res2);
  assert.equal(res2.statusCode, 200);

  const res3 = createMockRes();
  await handler(req, res3);
  assert.equal(res3.statusCode, 429);
  assert.ok(res3.headers["Retry-After"]);
});
