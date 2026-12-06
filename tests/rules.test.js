import test from "node:test";
import assert from "node:assert/strict";
import { analyzeRules } from "../lib/rules.js";

test("detects urgency rule group", () => {
  const res = analyzeRules("URGENT: Your account will be blocked within 2 hours. Act now.");
  assert.ok(res.matchedGroups.includes("urgency"));
});

test("detects OTP/PIN/password requests", () => {
  const res = analyzeRules("Please share your OTP and ATM PIN to complete verification.");
  assert.ok(res.matchedGroups.includes("otp_credentials"));
});

test("detects money requests", () => {
  const res = analyzeRules("Pay a processing fee of Rs. 499 to unlock your transfer.");
  assert.ok(res.matchedGroups.includes("money_requests"));
});

test("detects fake prizes", () => {
  const res = analyzeRules("Congratulations! You have won a Rs. 50,000 lucky draw cash prize!");
  assert.ok(res.matchedGroups.includes("fake_prizes"));
});

test("detects impersonation in suspicious context", () => {
  const res = analyzeRules("SBI warning: your KYC is suspended and your account will be blocked.");
  assert.ok(res.matchedGroups.includes("impersonation"));
});

test("detects shortened and lookalike links", () => {
  const shortRes = analyzeRules("Verify details at https://bit.ly/3xFakeLink");
  assert.ok(shortRes.matchedGroups.includes("shortened_or_lookalike_links"));

  const lookalikeRes = analyzeRules("Log in at https://paypa1-security-check.com/login");
  assert.ok(lookalikeRes.matchedGroups.includes("shortened_or_lookalike_links"));
});

test("detects suspicious TLDs", () => {
  const res = analyzeRules("Update your details at https://account-portal.xyz/login");
  assert.ok(res.matchedGroups.includes("suspicious_tlds"));
});

test("detects raw IP links", () => {
  const res = analyzeRules("Confirm delivery at http://192.168.10.25/parcel");
  assert.ok(res.matchedGroups.includes("ip_links"));
});

test("detects missing HTTPS on http:// links", () => {
  const res = analyzeRules("Check status at http://example-portal.com/status");
  assert.ok(res.matchedGroups.includes("missing_https"));
});

test("avoids false positives on genuine personal message", () => {
  const res = analyzeRules(
    "Hi Anita, I reached Chennai safely and checked into the hotel. Let us meet at 9:30 AM tomorrow."
  );
  assert.deepEqual(res.matchedGroups, []);
  assert.ok(res.score <= 34);
});

test("avoids false positives on genuine bank do-not-share OTP advisory", () => {
  const res = analyzeRules(
    "Your OTP for logging into Acme Bank is 482910. Do not share this OTP with anyone."
  );
  assert.ok(!res.matchedGroups.includes("otp_credentials"));
  assert.ok(res.score <= 34);
});

test("avoids false positives on official brand HTTPS URLs", () => {
  const res = analyzeRules(
    "Track your order on https://www.amazon.in/orders or check https://support.apple.com for help."
  );
  assert.ok(!res.matchedGroups.includes("shortened_or_lookalike_links"));
  assert.ok(!res.matchedGroups.includes("missing_https"));
  assert.ok(res.score <= 34);
});
