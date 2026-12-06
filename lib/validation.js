export const SUPPORTED_LANGUAGES = Object.freeze(["en", "ta", "hi"]);
export const MIN_INPUT_LENGTH = 5;
export const MAX_INPUT_LENGTH = 4000;

function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeCleanString(value, maxLength) {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) {
    return null;
  }
  return trimmed;
}

function validateStringArray(value, { minItems, maxItems, maxItemLength }) {
  if (!Array.isArray(value)) {
    return null;
  }
  if (value.length < minItems || value.length > maxItems) {
    return null;
  }
  const normalized = [];
  for (const item of value) {
    const clean = normalizeCleanString(item, maxItemLength);
    if (!clean) {
      return null;
    }
    normalized.push(clean);
  }
  return normalized;
}

/**
 * Validates and normalizes incoming POST /api/analyze request payloads.
 */
export function validateAnalyzeRequest(body) {
  if (!isPlainObject(body)) {
    return {
      ok: false,
      status: 400,
      error: "Request body must be a JSON object."
    };
  }

  if (typeof body.text !== "string") {
    return {
      ok: false,
      status: 400,
      error: "Please provide a message, email, or link as text."
    };
  }

  const text = body.text.trim();
  if (text.length < MIN_INPUT_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Message must be at least ${MIN_INPUT_LENGTH} characters.`
    };
  }

  if (text.length > MAX_INPUT_LENGTH) {
    return {
      ok: false,
      status: 400,
      error: `Message must not exceed ${MAX_INPUT_LENGTH} characters.`
    };
  }

  let language = "en";
  if (body.language !== undefined && body.language !== null && body.language !== "") {
    if (typeof body.language !== "string" || !SUPPORTED_LANGUAGES.includes(body.language)) {
      return {
        ok: false,
        status: 400,
        error: "Unsupported language. Choose English (en), Tamil (ta), or Hindi (hi)."
      };
    }
    language = body.language;
  }

  return {
    ok: true,
    data: {
      text,
      language
    }
  };
}

/**
 * Safely parses JSON returned by the model, stripping optional markdown fences.
 */
export function safeJsonParse(rawText) {
  if (typeof rawText !== "string") {
    return { ok: false, error: "Response content is not text." };
  }

  let candidate = rawText.trim();
  if (candidate.startsWith("```")) {
    candidate = candidate.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }

  try {
    return { ok: true, value: JSON.parse(candidate) };
  } catch {
    return { ok: false, error: "Model output was not valid JSON." };
  }
}

/**
 * Validates the structured JSON schema returned by Gemini.
 */
export function validateGeminiResponse(payload) {
  if (!isPlainObject(payload)) {
    return { ok: false, error: "AI response must be a JSON object." };
  }

  if (
    typeof payload.riskScore !== "number" ||
    !Number.isFinite(payload.riskScore) ||
    payload.riskScore < 0 ||
    payload.riskScore > 100
  ) {
    return { ok: false, error: "Invalid riskScore in AI response." };
  }

  const scamTactic = normalizeCleanString(payload.scamTactic, 100);
  if (!scamTactic) {
    return { ok: false, error: "Invalid scamTactic in AI response." };
  }

  const reasons = validateStringArray(payload.reasons, {
    minItems: 1,
    maxItems: 8,
    maxItemLength: 320
  });
  if (!reasons) {
    return { ok: false, error: "Invalid reasons list in AI response." };
  }

  if (!Array.isArray(payload.suspiciousPhrases) || payload.suspiciousPhrases.length > 15) {
    return { ok: false, error: "Invalid suspiciousPhrases in AI response." };
  }

  const suspiciousPhrases = [];
  for (const entry of payload.suspiciousPhrases) {
    if (!isPlainObject(entry)) {
      return { ok: false, error: "Invalid phrase entry in AI response." };
    }
    const phrase = normalizeCleanString(entry.phrase, 220);
    const reason = normalizeCleanString(entry.reason, 260);
    if (!phrase || !reason) {
      return { ok: false, error: "Suspicious phrase entry must have phrase and reason." };
    }
    suspiciousPhrases.push({ phrase, reason });
  }

  if (!isPlainObject(payload.nextSteps)) {
    return { ok: false, error: "Invalid nextSteps object in AI response." };
  }

  const notClicked = validateStringArray(payload.nextSteps.notClicked, {
    minItems: 1,
    maxItems: 6,
    maxItemLength: 260
  });
  const alreadyActed = validateStringArray(payload.nextSteps.alreadyActed, {
    minItems: 1,
    maxItems: 6,
    maxItemLength: 260
  });

  if (!notClicked || !alreadyActed) {
    return { ok: false, error: "Invalid nextSteps arrays in AI response." };
  }

  return {
    ok: true,
    data: {
      riskScore: payload.riskScore,
      scamTactic,
      reasons,
      suspiciousPhrases,
      nextSteps: {
        notClicked,
        alreadyActed
      }
    }
  };
}
