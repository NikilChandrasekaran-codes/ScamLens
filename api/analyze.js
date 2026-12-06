import { analyzeRules } from "../lib/rules.js";
import { buildAnalysisResponse } from "../lib/scoring.js";
import { analyzeWithGemini } from "../lib/gemini.js";
import { validateAnalyzeRequest } from "../lib/validation.js";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MAX_TRACKED_IPS = 1000;

function getClientIp(req) {
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = req.headers?.["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function createRateLimiter({ windowMs = RATE_LIMIT_WINDOW_MS, maxRequests = RATE_LIMIT_MAX_REQUESTS } = {}) {
  const store = new Map();

  return function checkRateLimit(ip, now = Date.now()) {
    if (store.size > MAX_TRACKED_IPS) {
      for (const [key, entry] of store.entries()) {
        if (now - entry.windowStart >= windowMs) {
          store.delete(key);
        }
      }
    }

    const existing = store.get(ip);
    if (!existing || now - existing.windowStart >= windowMs) {
      store.set(ip, { windowStart: now, count: 1 });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (existing.count >= maxRequests) {
      const remainingMs = Math.max(1000, windowMs - (now - existing.windowStart));
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil(remainingMs / 1000)
      };
    }

    existing.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  };
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  for (const [key, value] of Object.entries(extraHeaders)) {
    res.setHeader(key, value);
  }
  res.end(JSON.stringify(payload));
}

const MAX_RAW_BODY_BYTES = 32_768;

async function readRequestBody(req) {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "string") {
      try {
        return { ok: true, value: JSON.parse(req.body) };
      } catch {
        return { ok: false, error: "Request body must be valid JSON." };
      }
    }
    return { ok: true, value: req.body };
  }

  if (typeof req.on !== "function") {
    return { ok: false, error: "Request body is required." };
  }

  return new Promise((resolve) => {
    let totalBytes = 0;
    const chunks = [];
    let settled = false;

    const finish = (result) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_RAW_BODY_BYTES) {
        finish({ ok: false, error: "Request payload is too large." });
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        finish({ ok: false, error: "Request body is required." });
        return;
      }
      try {
        finish({ ok: true, value: JSON.parse(raw) });
      } catch {
        finish({ ok: false, error: "Request body must be valid JSON." });
      }
    });

    req.on("error", () => {
      finish({ ok: false, error: "Could not read request body." });
    });
  });
}

/**
 * Creates the POST /api/analyze request handler with injectable dependencies for testing.
 */
export function createAnalyzeHandler({
  geminiAnalyzer = analyzeWithGemini,
  ruleAnalyzer = analyzeRules,
  rateLimitOptions
} = {}) {
  const checkRateLimit = createRateLimiter(rateLimitOptions);

  return async function analyzeHandler(req, res) {
    if (req.method !== "POST") {
      return sendJson(
        res,
        405,
        { error: "Method not allowed. Use POST." },
        { Allow: "POST" }
      );
    }

    const clientIp = getClientIp(req);
    const rateStatus = checkRateLimit(clientIp);
    if (!rateStatus.allowed) {
      return sendJson(
        res,
        429,
        { error: "Too many requests. Please wait a moment and try again." },
        { "Retry-After": String(rateStatus.retryAfterSeconds) }
      );
    }

    const parsedBody = await readRequestBody(req);
    if (!parsedBody.ok) {
      return sendJson(res, 400, { error: parsedBody.error });
    }

    const validation = validateAnalyzeRequest(parsedBody.value);
    if (!validation.ok) {
      return sendJson(res, validation.status, { error: validation.error });
    }

    const { text, language } = validation.data;

    try {
      const ruleResult = ruleAnalyzer(text, language);
      const geminiOutcome = await geminiAnalyzer({
        text,
        language,
        matchedGroups: ruleResult.matchedGroups
      });

      const usedFallback = !geminiOutcome || !geminiOutcome.ok;
      const result = buildAnalysisResponse({
        text,
        language,
        ruleResult,
        geminiResult: usedFallback ? null : geminiOutcome.data,
        usedFallback
      });

      return sendJson(res, 200, result);
    } catch {
      // Never log user message content or return internal error details.
      return sendJson(res, 500, {
        error: "Unable to complete analysis right now. Please try again shortly."
      });
    }
  };
}

export default createAnalyzeHandler();
