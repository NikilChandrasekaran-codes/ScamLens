export const MIN_SCORE = 3;
export const MAX_SCORE = 97;

export const LOW_RISK_NOTICE = Object.freeze({
  en: "No tool can guarantee safety. Verify through the official app or website.",
  ta: "எந்தக் கருவியும் 100% பாதுகாப்பை உறுதிப்படுத்த முடியாது. அதிகாரப்பூர்வ செயலி அல்லது இணையதளம் வழியாக சரிபார்க்கவும்.",
  hi: "कोई भी टूल पूरी सुरक्षा की गारंटी नहीं दे सकता। आधिकारिक ऐप या वेबसाइट के ज़रिए सत्यापित करें।"
});

const RISK_LEVEL_LABELS = {
  en: {
    low: "Low risk",
    moderate: "Moderate risk",
    high: "High risk"
  },
  ta: {
    low: "குறைந்த ஆபத்து",
    moderate: "மிதமான ஆபத்து",
    high: "அதிக ஆபத்து"
  },
  hi: {
    low: "कम जोखिम",
    moderate: "मध्यम जोखिम",
    high: "उच्च जोखिम"
  }
};

const QUICK_CHECK_NOTICE = {
  en: "AI analysis took too long or was unavailable, so the quick local check was used.",
  ta: "AI பகுப்பாய்வு தாமதமானதால் அல்லது கிடைக்காததால், விரைவு உள்ளூர் சோதனை பயன்படுத்தப்பட்டது.",
  hi: "AI विश्लेषण में समय लगने या उपलब्ध न होने के कारण त्वरित स्थानीय जांच का उपयोग किया गया।"
};

const NO_TACTIC_LABELS = {
  en: "No obvious scam tactic detected",
  ta: "தெளிவான மோசடி தந்திரம் எதுவும் கண்டறியப்படவில்லை",
  hi: "कोई स्पष्ट धोखाधड़ी रणनीति नहीं मिली"
};

const BASELINE_CHECK_REASONS = {
  en: {
    low: [
      "No urgent threats or artificial countdown deadlines were detected.",
      "No request for an OTP, PIN, CVV, or account password was found.",
      "No shortened, IP-based, or known lookalike scam links were detected.",
      "Even when a message looks normal, unexpected links or requests should still be verified independently."
    ],
    generic: [
      "Always compare the sender address or phone number against the organization's official contact details.",
      "Be cautious of any unsolicited message asking you to click a link or confirm personal information."
    ]
  },
  ta: {
    low: [
      "உடனடி அச்சுறுத்தல்கள் அல்லது அவசர காலக்கெடு எதுவும் கண்டறியப்படவில்லை.",
      "OTP, PIN, CVV அல்லது கடவுச்சொல் கோரிக்கை எதுவும் காணப்படவில்லை.",
      "சுருக்கப்பட்ட, IP முகவரி அல்லது போலி இணையதள இணைப்புகள் எதுவும் கண்டறியப்படவில்லை.",
      "செய்தி சாதாரணமாகத் தோன்றினாலும், எதிர்பாராத இணைப்புகளை அதிகாரப்பூர்வ தளத்தில் சரிபார்க்கவும்."
    ],
    generic: [
      "அனுப்புநரின் முகவரி அல்லது எண்ணை நிறுவனத்தின் அதிகாரப்பூர்வ விவரங்களுடன் ஒப்பிட்டுப் பார்க்கவும்.",
      "தனிப்பட்ட தகவலை உறுதிப்படுத்தவோ இணைப்பை அழுத்தவோ கேட்கும் எதிர்பாராத செய்திகளில் கவனமாக இருங்கள்."
    ]
  },
  hi: {
    low: [
      "कोई तत्काल धमकी या नकली समय-सीमा नहीं पाई गई।",
      "OTP, PIN, CVV या पासवर्ड की कोई मांग नहीं मिली।",
      "कोई छोटा किया गया, IP-आधारित या नकली लिंक नहीं पाया गया।",
      "संदेश सामान्य लगने पर भी किसी अनपेक्षित लिंक या अनुरोध को आधिकारिक ऐप से जांचें।"
    ],
    generic: [
      "भेजने वाले के नंबर या ईमेल पते का मिलान संस्था की आधिकारिक वेबसाइट से करें।",
      "लिंक पर क्लिक करने या निजी जानकारी देने वाले अनचाहे संदेशों से सावधान रहें।"
    ]
  }
};

const DEFAULT_NEXT_STEPS = {
  en: {
    notClicked: [
      "Do not click any links, download attachments, or call numbers listed inside the message.",
      "Do not share an OTP, PIN, password, CVV, or approve any payment request.",
      "Verify directly by opening the official app or typing the organization's website yourself."
    ],
    alreadyActed: [
      "Contact your bank immediately using the official number on your card or bank app to freeze accounts or cards.",
      "In India, call the National Cyber Crime Helpline 1930 immediately and report at cybercrime.gov.in.",
      "Change your banking, email, and UPI passwords or PINs from a safe device and enable two-factor authentication."
    ]
  },
  ta: {
    notClicked: [
      "செய்தியில் உள்ள இணைப்புகளை அழுத்தாதீர்கள், கோப்புகளைப் பதிவிறக்காதீர்கள் அல்லது அதில் உள்ள எண்ணுக்கு அழைக்காதீர்கள்.",
      "OTP, PIN, கடவுச்சொல், CVV ஆகியவற்றைப் பகிராதீர்கள்; எந்தக் கட்டணக் கோரிக்கையையும் ஏற்காதீர்கள்.",
      "நிறுவனத்தின் அதிகாரப்பூர்வ செயலி அல்லது இணையதளத்தை நீங்களே திறந்து நேரடியாகச் சரிபார்க்கவும்."
    ],
    alreadyActed: [
      "உங்கள் வங்கியின் அதிகாரப்பூர்வ எண்ணுக்கு உடனே அழைத்து கணக்கு அல்லது கார்டை முடக்கவும்.",
      "இந்தியாவில் உடனடியாக 1930 என்ற சைபர் குற்ற உதவி எண்ணுக்கு அழைக்கவும் மற்றும் cybercrime.gov.in தளத்தில் புகார் அளிக்கவும்.",
      "பாதுகாப்பான சாதனத்தில் இருந்து வங்கி, மின்னஞ்சல் மற்றும் UPI கடவுச்சொற்களை உடனே மாற்றவும்."
    ]
  },
  hi: {
    notClicked: [
      "संदेश में दिए गए किसी भी लिंक पर क्लिक न करें, अटैचमेंट डाउनलोड न करें और दिए गए नंबर पर कॉल न करें।",
      "OTP, PIN, पासवर्ड या CVV साझा न करें और किसी भी भुगतान अनुरोध को स्वीकार न करें।",
      "आधिकारिक ऐप खोलकर या स्वयं सही वेबसाइट टाइप करके सीधे जांच करें।"
    ],
    alreadyActed: [
      "खाता या कार्ड तुरंत ब्लॉक कराने के लिए अपने बैंक के आधिकारिक नंबर पर तुरंत संपर्क करें।",
      "भारत में तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें और cybercrime.gov.in पर शिकायत दर्ज करें।",
      "किसी सुरक्षित डिवाइस से अपने बैंकिंग, ईमेल और UPI पासवर्ड या PIN तुरंत बदलें।"
    ]
  }
};

/**
 * Clamps any numeric risk score strictly to [3, 97] so 0 and 100 are never shown.
 */
export function clampScore(score) {
  if (typeof score !== "number" || !Number.isFinite(score)) {
    return MIN_SCORE;
  }
  return Math.min(MAX_SCORE, Math.max(MIN_SCORE, Math.round(score)));
}

/**
 * Maps a risk percentage to its canonical risk level and visual tone.
 * Boundaries: 0-34 Low risk (green), 35-64 Moderate risk (yellow), 65-97 High risk (red).
 */
export function getRiskLevel(score) {
  const safeScore = clampScore(score);
  if (safeScore <= 34) {
    return { key: "low", level: "Low risk", tone: "green" };
  }
  if (safeScore <= 64) {
    return { key: "moderate", level: "Moderate risk", tone: "yellow" };
  }
  return { key: "high", level: "High risk", tone: "red" };
}

/**
 * Combines deterministic rule score with Gemini AI risk score.
 */
export function combineScores({ ruleResult, geminiResult }) {
  const ruleScore = typeof ruleResult?.score === "number" ? ruleResult.score : MIN_SCORE;

  if (!geminiResult) {
    return clampScore(ruleScore);
  }

  const aiScore = typeof geminiResult.riskScore === "number" ? geminiResult.riskScore : ruleScore;
  let combined = 0.45 * ruleScore + 0.55 * aiScore;

  // Prevent a lenient AI score from masking multiple strong deterministic scam indicators.
  const matchedCount = Array.isArray(ruleResult?.matchedGroups) ? ruleResult.matchedGroups.length : 0;
  if (matchedCount >= 2 && ruleScore >= 45) {
    combined = Math.max(combined, Math.min(ruleScore, 72));
  } else if (matchedCount === 1 && ruleScore >= 25) {
    combined = Math.max(combined, ruleScore * 0.85);
  }

  return clampScore(combined);
}

function mergeUniqueStrings(primaryList, secondaryList, maxItems) {
  const result = [];
  const seen = new Set();

  for (const item of [...primaryList, ...secondaryList]) {
    if (typeof item !== "string") {
      continue;
    }
    const trimmed = item.trim();
    const key = trimmed.toLowerCase();
    if (!trimmed || seen.has(key)) {
      continue;
    }
    seen.add(key);
    result.push(trimmed);
    if (result.length >= maxItems) {
      break;
    }
  }
  return result;
}

function mergeSuspiciousPhrases(text, ruleMatches, geminiPhrases) {
  const lowerText = text.toLowerCase();
  const candidates = [];

  if (Array.isArray(geminiPhrases)) {
    for (const item of geminiPhrases) {
      candidates.push(item);
    }
  }

  if (Array.isArray(ruleMatches)) {
    for (const match of ruleMatches) {
      for (const item of match.phrases || []) {
        candidates.push(item);
      }
    }
  }

  const result = [];
  const seen = new Set();

  for (const item of candidates) {
    if (!item || typeof item.phrase !== "string" || typeof item.reason !== "string") {
      continue;
    }
    const phrase = item.phrase.trim();
    const reason = item.reason.trim();
    if (!phrase || !reason) {
      continue;
    }
    const key = phrase.toLowerCase();
    if (seen.has(key) || !lowerText.includes(key)) {
      continue;
    }
    seen.add(key);
    result.push({ phrase, reason });
    if (result.length >= 12) {
      break;
    }
  }

  return result;
}

function buildNextSteps(language, geminiNextSteps) {
  const defaults = DEFAULT_NEXT_STEPS[language] || DEFAULT_NEXT_STEPS.en;

  const notClicked = mergeUniqueStrings(
    geminiNextSteps?.notClicked || [],
    defaults.notClicked,
    5
  );

  // Always guarantee India cybercrime helpline guidance (1930 & cybercrime.gov.in) is present.
  const indiaStep = defaults.alreadyActed[1];
  const bankStep = defaults.alreadyActed[0];
  const aiActed = Array.isArray(geminiNextSteps?.alreadyActed) ? geminiNextSteps.alreadyActed : [];
  const has1930 = aiActed.some((s) => s.includes("1930") && s.toLowerCase().includes("cybercrime.gov.in"));
  const prioritizedDefaults = has1930 ? defaults.alreadyActed : [bankStep, indiaStep, ...defaults.alreadyActed.slice(2)];

  const alreadyActed = mergeUniqueStrings(
    has1930 ? aiActed : [bankStep, indiaStep, ...aiActed],
    prioritizedDefaults,
    5
  );

  return { notClicked, alreadyActed };
}

/**
 * Builds the complete API response payload from rule and Gemini results.
 */
export function buildAnalysisResponse({ text, language = "en", ruleResult, geminiResult, usedFallback = false }) {
  const lang = RISK_LEVEL_LABELS[language] ? language : "en";
  const riskPercentage = combineScores({ ruleResult, geminiResult });
  const riskMeta = getRiskLevel(riskPercentage);

  const ruleReasons = (ruleResult?.matches || []).map((m) => m.reason);
  const aiReasons = Array.isArray(geminiResult?.reasons) ? geminiResult.reasons : [];
  const baseline = BASELINE_CHECK_REASONS[lang] || BASELINE_CHECK_REASONS.en;

  let reasons = mergeUniqueStrings(aiReasons, ruleReasons, 7);
  if (reasons.length < 3) {
    const padding = riskMeta.key === "low" ? baseline.low : baseline.generic;
    reasons = mergeUniqueStrings(reasons, padding, 6);
  }
  if (reasons.length < 4 && riskMeta.key !== "low") {
    reasons = mergeUniqueStrings(reasons, baseline.generic, 6);
  }

  const scamTactic =
    geminiResult?.scamTactic ||
    ruleResult?.matches?.[0]?.tactic ||
    NO_TACTIC_LABELS[lang];

  const suspiciousPhrases = mergeSuspiciousPhrases(
    text,
    ruleResult?.matches,
    geminiResult?.suspiciousPhrases
  );

  const nextSteps = buildNextSteps(lang, geminiResult?.nextSteps);
  const safetyNotice = riskMeta.key === "low" ? LOW_RISK_NOTICE[lang] : null;
  const quickCheckNotice = usedFallback ? QUICK_CHECK_NOTICE[lang] : null;

  return {
    riskPercentage,
    riskLevel: riskMeta.level,
    riskLevelLabel: RISK_LEVEL_LABELS[lang][riskMeta.key],
    riskKey: riskMeta.key,
    riskTone: riskMeta.tone,
    scamTactic,
    reasons,
    suspiciousPhrases,
    nextSteps,
    safetyNotice,
    usedQuickCheck: Boolean(usedFallback),
    quickCheckNotice,
    matchedRuleGroups: ruleResult?.matchedGroups || []
  };
}
