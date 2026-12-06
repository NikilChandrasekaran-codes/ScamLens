const URL_REGEX = /\b(?:https?:\/\/[^\s<>"')]+|(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s<>"')]*)?)/gi;

const SHORTENER_HOSTS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "rb.gy",
  "is.gd",
  "cutt.ly",
  "shorturl.at",
  "ow.ly",
  "tiny.cc",
  "surl.li",
  "rebrand.ly"
]);

const SUSPICIOUS_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "buzz",
  "icu",
  "cam",
  "rest",
  "work",
  "support",
  "loan",
  "win",
  "bid",
  "zip"
]);

const OFFICIAL_BRAND_DOMAINS = new Set([
  "paypal.com",
  "amazon.com",
  "amazon.in",
  "google.com",
  "microsoft.com",
  "apple.com",
  "sbi.co.in",
  "onlinesbi.sbi",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com"
]);

const LOOKALIKE_HOST_PATTERNS = [
  /paypa1/i,
  /amaz0n|arnazon/i,
  /g00gle|go0gle|g0ogle/i,
  /micr0soft|micros0ft|rnicrosoft/i,
  /app1e/i,
  /sb1/i,
  /\b(?:sbi|hdfc|icici|axis|rbi|paypal|amazon|apple|google|microsoft)-?(?:kyc|verify|login|secure|online|update|refund|support)\b/i,
  /\b(?:kyc|pan|aadhaar|upi|npci|parcel|customs|refund|account)-?(?:verify|update|claim|support|login|desk)\b/i,
  /^xn--/i
];

// Genuine security advisories often warn users NOT to share codes.
const BENIGN_OTP_WARNING_REGEX = /\b(?:do\s+not|never|don't)\s+share\s+(?:this\s+|your\s+|the\s+)?(?:otp|pin|code|password|cvv)\b/i;

export const RULE_TRANSLATIONS = {
  en: {
    urgency: {
      tactic: "Urgency and Fear Pressure",
      reason: "Uses urgent deadlines or threats (such as account suspension or disconnection) to rush your decision.",
      phraseNote: "Creates artificial urgency to make you act before verifying."
    },
    otp_credentials: {
      tactic: "OTP or Password Harvesting",
      reason: "Asks for an OTP, PIN, CVV, or password. Legitimate banks and services never ask you to share these.",
      phraseNote: "Requests sensitive security codes or login credentials."
    },
    money_requests: {
      tactic: "Advance-Fee or Payment Trap",
      reason: "Asks you to pay a fee, send money, or approve a payment to claim funds or avoid a penalty.",
      phraseNote: "Requests payment, fee, or financial transfer."
    },
    fake_prizes: {
      tactic: "Fake Prize or Lottery Lure",
      reason: "Claims you have won an unexpected prize, lottery, or reward.",
      phraseNote: "Promises an unexpected prize or reward to gain your trust."
    },
    impersonation: {
      tactic: "Brand or Authority Impersonation",
      reason: "Appears to impersonate a bank, government body, courier, or major company alongside an urgent account or delivery claim.",
      phraseNote: "References a trusted organization in a high-pressure or unverified context."
    },
    shortened_or_lookalike_links: {
      tactic: "Deceptive or Shortened Link",
      reason: "Contains a shortened URL or lookalike web address that hides the real destination.",
      phraseNote: "Shortened or lookalike link that masks where it actually leads."
    },
    suspicious_tlds: {
      tactic: "Suspicious Web Domain",
      reason: "Uses a domain extension frequently abused in phishing campaigns.",
      phraseNote: "Domain uses a high-risk top-level extension."
    },
    ip_links: {
      tactic: "Direct IP Address Link",
      reason: "Links directly to a numeric IP address instead of an official organization domain.",
      phraseNote: "Uses a raw IP address instead of a verified domain name."
    },
    missing_https: {
      tactic: "Unencrypted HTTP Link",
      reason: "Includes an unencrypted http:// link that does not protect data in transit.",
      phraseNote: "Link uses unencrypted HTTP instead of HTTPS."
    }
  },
  ta: {
    urgency: {
      tactic: "அவசரமும் அச்சமும் ஏற்படுத்தும் தந்திரம்",
      reason: "கணக்கு முடக்கப்படும் அல்லது சேவை துண்டிக்கப்படும் என்ற அச்சுறுத்தலுடன் உடனே செயல்பட அவசரப்படுத்துகிறது.",
      phraseNote: "சரிபார்க்காமல் உடனே செயல்பட அவசர அழுத்தம் தருகிறது."
    },
    otp_credentials: {
      tactic: "OTP அல்லது கடவுச்சொல் திருட்டு முயற்சி",
      reason: "OTP, PIN, CVV அல்லது கடவுச்சொல்லைப் பகிருமாறு கேட்கிறது. உண்மையான வங்கிகள் இவற்றை ஒருபோதும் கேட்காது.",
      phraseNote: "ரகசிய OTP, PIN அல்லது உள்நுழைவுத் தகவல்களைக் கேட்கிறது."
    },
    money_requests: {
      tactic: "பணம் அல்லது கட்டணம் வசூலிக்கும் மோசடி",
      reason: "பரிசு பெறவோ அபராதம் தவிர்க்கவோ கட்டணம் செலுத்த அல்லது பணம் அனுப்பக் கேட்கிறது.",
      phraseNote: "பணம் அல்லது செயலாக்கக் கட்டணம் செலுத்தக் கேட்கிறது."
    },
    fake_prizes: {
      tactic: "போலி பரிசு அல்லது லாட்டரி ஆசை",
      reason: "நீங்கள் எதிர்பாராத பரிசு அல்லது லாட்டரி வென்றதாகக் கூறுகிறது.",
      phraseNote: "நம்பிக்கையைப் பெற போலி பரிசு அல்லது வெகுமதியை வாக்களிக்கிறது."
    },
    impersonation: {
      tactic: "வங்கி அல்லது அரசு நிறுவன ஆள்மாறாட்டம்",
      reason: "வங்கி, அரசு துறை, கூரியர் அல்லது பிரபல நிறுவனத்தின் பெயரில் கணக்கு/டெலிவரி பிரச்சினை என நம்ப வைக்கிறது.",
      phraseNote: "நம்பகமான நிறுவனத்தின் பெயரை சந்தேகத்திற்குரிய சூழலில் பயன்படுத்துகிறது."
    },
    shortened_or_lookalike_links: {
      tactic: "மறைக்கப்பட்ட அல்லது போலி இணைப்பு",
      reason: "உண்மையான இணையதள முகவரியை மறைக்கும் சுருக்கப்பட்ட அல்லது போலி இணைப்பைக் கொண்டுள்ளது.",
      phraseNote: "உண்மையான தளத்தை மறைக்கும் சுருக்கப்பட்ட அல்லது போலி இணைப்பு."
    },
    suspicious_tlds: {
      tactic: "சந்தேகத்திற்குரிய இணையதள முகவரி",
      reason: "மோசடி தளங்களில் அடிக்கடி பயன்படுத்தப்படும் டொமைன் முடிவைக் கொண்டுள்ளது.",
      phraseNote: "அதிக ஆபத்து உள்ள டொமைன் முடிவைப் பயன்படுத்துகிறது."
    },
    ip_links: {
      tactic: "நேரடி IP முகவரி இணைப்பு",
      reason: "அதிகாரப்பூர்வ டொமைனுக்கு பதிலாக எண் IP முகவரிக்கு இணைக்கிறது.",
      phraseNote: "நம்பகமான டொமைனுக்கு பதிலாக எண் IP முகவரியைப் பயன்படுத்துகிறது."
    },
    missing_https: {
      tactic: "பாதுகாப்பற்ற HTTP இணைப்பு",
      reason: "தரவைப் பாதுகாக்காத http:// இணைப்பைப் பயன்படுத்துகிறது.",
      phraseNote: "HTTPS இல்லாத பாதுகாப்பற்ற HTTP இணைப்பு."
    }
  },
  hi: {
    urgency: {
      tactic: "जल्दबाज़ी और डर दिखाने की चाल",
      reason: "खाता बंद होने या सेवा रुकने की धमकी देकर तुरंत कदम उठाने का दबाव बनाता है।",
      phraseNote: "जांच करने से पहले तुरंत कार्रवाई करवाने के लिए दबाव डालता है।"
    },
    otp_credentials: {
      tactic: "OTP या पासवर्ड चुराने की कोशिश",
      reason: "OTP, PIN, CVV या पासवर्ड मांगता है। असली बैंक या सेवाएं कभी इन्हें साझा करने को नहीं कहतीं।",
      phraseNote: "संवेदनशील सुरक्षा कोड या लॉगिन जानकारी मांगता है।"
    },
    money_requests: {
      tactic: "पैसे या शुल्क मांगने का जाल",
      reason: "रकम पाने या जुर्माना टालने के लिए शुल्क, पैसे भेजने या भुगतान करने को कहता है।",
      phraseNote: "भुगतान, शुल्क या पैसे ट्रांसफर करने की मांग करता है।"
    },
    fake_prizes: {
      tactic: "नकली इनाम या लॉटरी का लालच",
      reason: "दावा करता है कि आपने अचानक कोई इनाम, लॉटरी या पुरस्कार जीता है।",
      phraseNote: "भरोसा जीतने के लिए झूठे इनाम या पुरस्कार का वादा करता है।"
    },
    impersonation: {
      tactic: "बैंक या सरकारी संस्था का नकली रूप",
      reason: "किसी बैंक, सरकारी विभाग, कूरियर या बड़ी कंपनी के नाम पर खाता या डिलीवरी समस्या का दावा करता है।",
      phraseNote: "संदिग्ध या दबाव वाले संदर्भ में किसी भरोसेमंद संस्था का नाम इस्तेमाल करता है।"
    },
    shortened_or_lookalike_links: {
      tactic: "धोखाधड़ी वाला या छोटा किया गया लिंक",
      reason: "इसमें एक छोटा किया गया (shortened) या मिलता-जुलता नकली लिंक है जो असली वेबसाइट को छिपाता है।",
      phraseNote: "असली गंतव्य छिपाने वाला छोटा या नकली वेब लिंक।"
    },
    suspicious_tlds: {
      tactic: "संदिग्ध वेब डोमेन",
      reason: "ऐसा डोमेन एक्सटेंशन इस्तेमाल करता है जिसका उपयोग अक्सर फ़िशिंग अभियानों में होता है।",
      phraseNote: "उच्च जोखिम वाले डोमेन एक्सटेंशन का उपयोग करता है।"
    },
    ip_links: {
      tactic: "सीधा IP एड्रेस लिंक",
      reason: "आधिकारिक वेबसाइट नाम के बजाय सीधे संख्यात्मक IP पते से जोड़ता है।",
      phraseNote: "सत्यापित डोमेन के बजाय सीधे IP पते का उपयोग करता है।"
    },
    missing_https: {
      tactic: "असुरक्षित HTTP लिंक",
      reason: "इसमें बिना एन्क्रिप्शन वाला http:// लिंक है जो डेटा की सुरक्षा नहीं करता।",
      phraseNote: "लिंक HTTPS के बजाय असुरक्षित HTTP का उपयोग करता है।"
    }
  }
};

export const RULE_WEIGHTS = Object.freeze({
  urgency: 20,
  otp_credentials: 32,
  money_requests: 26,
  fake_prizes: 24,
  impersonation: 20,
  shortened_or_lookalike_links: 25,
  suspicious_tlds: 20,
  ip_links: 26,
  missing_https: 12
});

const TEXT_RULE_PATTERNS = [
  {
    id: "urgency",
    patterns: [
      /\b(?:act\s+now|urgent(?:ly)?|immediately|final\s+warning|last\s+chance|expire[sd]?\s+(?:today|soon|in\s+\d+)|within\s+\d+\s*(?:hours?|hrs?|minutes?|mins?)|account\s+(?:will\s+be\s+|has\s+been\s+)?(?:blocked|suspended|frozen|deactivated|closed)|disconnected\s+(?:today|tonight|soon)|avoid\s+(?:suspension|disconnection|legal\s+action)|kyc\s+(?:pending|expired|suspended))\b/gi
    ]
  },
  {
    id: "otp_credentials",
    guard: (text) => !BENIGN_OTP_WARNING_REGEX.test(text),
    patterns: [
      /\b(?:share|send|provide|enter|confirm|verify|submit|tell\s+(?:me|us)|reply\s+with)\s+(?:your\s+|the\s+)?(?:otp|one[- ]time\s+password|pin|mpin|atm\s+pin|upi\s+pin|cvv|password|passcode|login\s+(?:details|credentials))\b/gi,
      /\b(?:otp|pin|cvv|password)\s+(?:is\s+required|needed)\s+(?:to|for)\s+(?:claim|receive|verify|unlock|complete|refund)\b/gi
    ]
  },
  {
    id: "money_requests",
    patterns: [
      /\b(?:pay|send|transfer|deposit)\s+(?:a\s+)?(?:small\s+)?(?:processing\s+|registration\s+|customs\s+|verification\s+|delivery\s+|clearance\s+)?(?:fee|charge|amount|rs\.?|inr|usd|\$|₹)\b/gi,
      /\b(?:rs\.?|inr|₹|\$)\s*\d[\d,]*(?:\.\d{1,2})?\s*(?:fee|charge|deposit|penalty|fine)\b/gi,
      /\b(?:approve|accept)\s+(?:the\s+)?(?:upi\s+)?(?:collect\s+)?request\s+to\s+receive\b/gi,
      /\b(?:buy|send)\s+(?:a\s+)?gift\s+card\b/gi
    ]
  },
  {
    id: "fake_prizes",
    patterns: [
      /\b(?:congratulations[,!]?\s+you(?:'ve|\s+have)?\s+won|you\s+(?:have\s+)?won\s+(?:a|an|the)?\s*(?:prize|lottery|jackpot|iphone|cash|reward)|lucky\s+draw\s+winner|claim\s+your\s+(?:free\s+)?(?:prize|reward|winnings|bonus)|unclaimed\s+(?:prize|reward|lottery))\b/gi
    ]
  },
  {
    id: "impersonation",
    patterns: [
      /\b(?:sbi|hdfc|icici|axis|rbi|income\s+tax|customs|trai|cyber\s+cell|police|fedex|dhl|india\s+post|bluedart|epfo|aadhaar|pan\s+card|amazon|paypal|netflix|microsoft)\b[^.!?\n]{0,80}\b(?:kyc|account|suspended|blocked|verify|update|parcel|seized|arrest|warrant|fine|penalty|refund|disconnection|click)\b/gi,
      /\b(?:kyc|account|parcel|refund|electricity|power)\b[^.!?\n]{0,80}\b(?:sbi|hdfc|icici|axis|rbi|customs|trai|fedex|dhl|india\s+post|electricity\s+board)\b/gi
    ]
  }
];

function stripTrailingPunctuation(rawUrl) {
  return rawUrl.replace(/[.,!?;:)\]]+$/, "");
}

function parseUrlSafely(rawCandidate) {
  const cleaned = stripTrailingPunctuation(rawCandidate);
  const withScheme = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
  try {
    const parsed = new URL(withScheme);
    if (!parsed.hostname || (!parsed.hostname.includes(".") && !parsed.hostname.includes(":"))) {
      return null;
    }
    return {
      raw: cleaned,
      hasExplicitHttp: /^http:\/\//i.test(cleaned),
      hasExplicitHttps: /^https:\/\//i.test(cleaned),
      hostname: parsed.hostname.toLowerCase(),
      hasCredentialsTrick: cleaned.includes("@") && /^https?:\/\/[^/]*@/i.test(withScheme)
    };
  } catch {
    return null;
  }
}

function isIpHostname(hostname) {
  const bare = hostname.replace(/^\[|\]$/g, "");
  const ipv4Regex = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Regex.test(bare)) {
    const octets = bare.split(".").map(Number);
    return octets.every((n) => n >= 0 && n <= 255);
  }
  return bare.includes(":");
}

/**
 * Extracts URLs and domain-like references from text.
 */
export function extractUrls(text) {
  const found = [];
  const seen = new Set();
  const matches = text.match(URL_REGEX) || [];

  for (const rawMatch of matches) {
    const parsed = parseUrlSafely(rawMatch);
    if (!parsed) {
      continue;
    }
    const key = parsed.raw.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      found.push(parsed);
    }
  }
  return found;
}

function addMatch(matchesByGroup, groupId, phrase) {
  if (!phrase) {
    return;
  }
  if (!matchesByGroup.has(groupId)) {
    matchesByGroup.set(groupId, new Set());
  }
  matchesByGroup.get(groupId).add(phrase);
}

function isOfficialBrandHost(hostname) {
  for (const domain of OFFICIAL_BRAND_DOMAINS) {
    if (hostname === domain || hostname.endsWith(`.${domain}`)) {
      return true;
    }
  }
  return false;
}

/**
 * Runs deterministic local scam detection rules across text and extracted links.
 */
export function analyzeRules(text, language = "en") {
  const lang = RULE_TRANSLATIONS[language] ? language : "en";
  const dictionary = RULE_TRANSLATIONS[lang];
  const matchesByGroup = new Map();

  for (const rule of TEXT_RULE_PATTERNS) {
    if (typeof rule.guard === "function" && !rule.guard(text)) {
      continue;
    }
    for (const pattern of rule.patterns) {
      const regex = new RegExp(pattern.source, pattern.flags);
      let match = regex.exec(text);
      while (match !== null) {
        addMatch(matchesByGroup, rule.id, match[0].trim());
        match = regex.exec(text);
      }
    }
  }

  const detectedUrls = extractUrls(text);
  for (const urlInfo of detectedUrls) {
    const { raw, hostname, hasExplicitHttp, hasCredentialsTrick } = urlInfo;
    const tld = hostname.split(".").pop() || "";

    if (isIpHostname(hostname)) {
      addMatch(matchesByGroup, "ip_links", raw);
    }

    if (hasExplicitHttp) {
      addMatch(matchesByGroup, "missing_https", raw);
    }

    if (SUSPICIOUS_TLDS.has(tld)) {
      addMatch(matchesByGroup, "suspicious_tlds", raw);
    }

    const isShortener = SHORTENER_HOSTS.has(hostname) || SHORTENER_HOSTS.has(hostname.replace(/^www\./, ""));
    const isLookalike =
      !isOfficialBrandHost(hostname) && LOOKALIKE_HOST_PATTERNS.some((pat) => pat.test(hostname));

    if (isShortener || isLookalike || hasCredentialsTrick) {
      addMatch(matchesByGroup, "shortened_or_lookalike_links", raw);
    }
  }

  const matchedGroups = Array.from(matchesByGroup.keys());
  const matches = [];
  let rawWeightSum = 0;

  // Sort matched groups by weight descending so the primary tactic reflects the strongest signal.
  matchedGroups.sort((a, b) => (RULE_WEIGHTS[b] || 0) - (RULE_WEIGHTS[a] || 0));

  for (const groupId of matchedGroups) {
    const weight = RULE_WEIGHTS[groupId] || 0;
    rawWeightSum += weight;
    const phrases = Array.from(matchesByGroup.get(groupId));
    const meta = dictionary[groupId];

    matches.push({
      group: groupId,
      weight,
      tactic: meta.tactic,
      reason: meta.reason,
      phrases: phrases.map((phrase) => ({
        phrase,
        reason: meta.phraseNote
      }))
    });
  }

  // Baseline 5 when zero rules match (no tool guarantees 0% risk); soft cap below 97.
  const score = matchedGroups.length === 0 ? 5 : Math.min(95, rawWeightSum);

  return {
    score,
    matchedGroups,
    matches,
    detectedUrls: detectedUrls.map((u) => u.raw)
  };
}
