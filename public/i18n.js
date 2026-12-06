(function (globalScope) {
  const TRANSLATIONS = {
  en: {
    appName: "ScamLens",
    tagline: "Pause. Check. Stay safe.",
    languageLabel: "Language",
    inputHeading: "Check a suspicious message or link",
    inputLabel: "Paste the SMS, email, WhatsApp message, or link you want to check",
    inputPlaceholder:
      "Example: Urgent! Your bank KYC has expired. Update within 2 hours at http://sbi-kyc-update.xyz or your account will be blocked.",
    charCount: "{count} / {max}",
    clearButton: "Clear",
    checkButton: "Check message",
    checkingButton: "Checking...",
    tryExampleButton: "Try an example",
    exampleTrayLabel: "Sample messages to test",
    scanningStatuses: [
      "Reading the message...",
      "Checking links...",
      "Looking for pressure tactics..."
    ],
    validationEmpty: "Please paste a message, email, or link before checking.",
    validationTooShort: "Please enter at least 5 characters so we can analyze it.",
    validationTooLong: "Message is too long. Please keep it under 4000 characters.",
    networkError: "Could not complete the check right now. Please try again in a moment.",
    quickCheckBanner:
      "The AI check took too long or was unavailable, so the quick local check was used.",
    resultHeading: "Scan result",
    riskMeterLabel: "Estimated scam risk",
    scamTacticLabel: "Scam tactic",
    reasonsHeading: "Why it may be risky",
    showMoreReasons: "Show more ({count})",
    showFewerReasons: "Show fewer",
    highlightedHeading: "Message breakdown",
    highlightedSubheading: "Suspicious parts are highlighted below with plain-language notes.",
    noPhrasesFlagged: "No specific suspicious phrases were flagged in this text.",
    nextStepsHeading: "What to do",
    notClickedHeading: "I haven't clicked",
    alreadyActedHeading: "I already clicked, paid or shared an OTP",
    indiaHelpNote: "India cyber fraud helpline: call 1930, report at cybercrime.gov.in, and contact your bank immediately.",
    copyWarningButton: "Copy warning message",
    copiedWarningButton: "Copied warning message",
    copyFailedMessage: "Could not copy automatically. Please copy the text manually.",
    lowRiskReminder: "No tool can guarantee safety. Verify through the official app or website.",
    warningTemplate: [
      "Scam Alert from ScamLens ({level}, {score}% risk)",
      "Please be careful with this message. Do not click links, send money, or share any OTP, PIN, or password.",
      "Detected tactic: {tactic}",
      "If anyone already clicked, paid, or shared an OTP: contact the bank immediately, call 1930 (India Cyber Crime Helpline), and report at cybercrime.gov.in."
    ].join("\n\n"),
    examples: [
      {
        id: "scam-kyc",
        label: "Scam: Bank KYC & OTP",
        kind: "scam",
        text: "URGENT: Your SBI bank account will be blocked today due to pending KYC. Verify immediately at http://sbi-kyc-update.xyz and share the OTP sent to your phone."
      },
      {
        id: "scam-prize",
        label: "Scam: Fake Prize",
        kind: "scam",
        text: "Congratulations! You have won a Rs. 50,000 lucky draw cash prize! Pay a Rs. 499 processing fee via https://bit.ly/claim-bonus-now within 30 minutes to claim your reward."
      },
      {
        id: "scam-parcel",
        label: "Scam: Courier Link",
        kind: "scam",
        text: "India Post: Your parcel is held at customs due to incomplete address. Confirm details now at http://192.168.45.12/parcel-verify or it will be returned today."
      },
      {
        id: "scam-utility",
        label: "Scam: Power Cut Threat",
        kind: "scam",
        text: "Final warning: Your electricity power will be disconnected tonight at 9:30 PM because last month bill was not updated. Pay fee immediately at https://cutt.ly/bill-desk-pay."
      },
      {
        id: "genuine-alert",
        label: "Genuine: Normal Message",
        kind: "genuine",
        text: "Hi Anita, I reached Chennai safely and checked into the hotel. Let us meet at the office lobby tomorrow morning at 9:30 AM. Call me if your train is delayed."
      }
    ]
  },
  ta: {
    appName: "ScamLens",
    tagline: "நிறுத்து. சரிபார். பாதுகாப்பாக இரு.",
    languageLabel: "மொழி",
    inputHeading: "சந்தேகத்திற்குரிய செய்தி அல்லது இணைப்பைச் சரிபார்க்கவும்",
    inputLabel: "நீங்கள் சரிபார்க்க விரும்பும் SMS, மின்னஞ்சல், WhatsApp செய்தி அல்லது இணைப்பை இங்கே ஒட்டவும்",
    inputPlaceholder:
      "உதாரணம்: அவசரம்! உங்கள் வங்கி KYC காலாவதியாகிவிட்டது. 2 மணி நேரத்திற்குள் http://sbi-kyc-update.xyz இல் புதுப்பிக்கவும்.",
    charCount: "{count} / {max}",
    clearButton: "அழி",
    checkButton: "செய்தியைச் சரிபார்",
    checkingButton: "சரிபார்க்கிறது...",
    tryExampleButton: "உதாரணத்தை முயற்சி செய்",
    exampleTrayLabel: "சோதனைக்கான மாதிரி செய்திகள்",
    scanningStatuses: [
      "செய்தியைப் படிக்கிறது...",
      "இணைப்புகளைச் சரிபார்க்கிறது...",
      "அழுத்தத் தந்திரங்களைத் தேடுகிறது..."
    ],
    validationEmpty: "சரிபார்க்கும் முன் ஒரு செய்தி, மின்னஞ்சல் அல்லது இணைப்பை ஒட்டவும்.",
    validationTooShort: "பகுப்பாய்வு செய்ய குறைந்தது 5 எழுத்துகளையாவது உள்ளிடவும்.",
    validationTooLong: "செய்தி மிக நீளமாக உள்ளது. 4000 எழுத்துகளுக்குள் வைக்கவும்.",
    networkError: "இப்போது சோதனையை முடிக்க முடியவில்லை. சற்று நேரத்தில் மீண்டும் முயற்சிக்கவும்.",
    quickCheckBanner:
      "AI சோதனை அதிக நேரம் எடுத்ததால் அல்லது கிடைக்காததால், விரைவு உள்ளூர் சோதனை பயன்படுத்தப்பட்டது.",
    resultHeading: "சோதனை முடிவு",
    riskMeterLabel: "மதிப்பிடப்பட்ட மோசடி ஆபத்து",
    scamTacticLabel: "மோசடி தந்திரம்",
    reasonsHeading: "இது ஏன் ஆபத்தானதாக இருக்கலாம்",
    showMoreReasons: "மேலும் காட்டு ({count})",
    showFewerReasons: "குறைவாகக் காட்டு",
    highlightedHeading: "செய்தி விளக்கம்",
    highlightedSubheading: "சந்தேகத்திற்குரிய பகுதிகள் கீழே எளிய விளக்கத்துடன் முன்னிலைப்படுத்தப்பட்டுள்ளன.",
    noPhrasesFlagged: "இந்த உரையில் குறிப்பிட்ட சந்தேகத்திற்குரிய சொற்றொடர்கள் எதுவும் கண்டறியப்படவில்லை.",
    nextStepsHeading: "அடுத்து என்ன செய்ய வேண்டும்",
    notClickedHeading: "நான் இன்னும் கிளிக் செய்யவில்லை",
    alreadyActedHeading: "நான் ஏற்கனவே கிளிக் செய்துவிட்டேன், பணம் செலுத்தினேன் அல்லது OTP பகிர்ந்தேன்",
    indiaHelpNote: "இந்தியா சைபர் மோசடி உதவி: 1930 எண்ணுக்கு அழைக்கவும், cybercrime.gov.in இல் புகார் அளிக்கவும், உடனே வங்கியைத் தொடர்பு கொள்ளவும்.",
    copyWarningButton: "எச்சரிக்கை செய்தியை நகலெடு",
    copiedWarningButton: "எச்சரிக்கை செய்தி நகலெடுக்கப்பட்டது",
    copyFailedMessage: "தானாக நகலெடுக்க முடியவில்லை. உரையை கைமுறையாக நகலெடுக்கவும்.",
    lowRiskReminder: "எந்தக் கருவியும் 100% பாதுகாப்பை உறுதிப்படுத்த முடியாது. அதிகாரப்பூர்வ செயலி அல்லது இணையதளம் வழியாக சரிபார்க்கவும்.",
    warningTemplate: [
      "ScamLens எச்சரிக்கை ({level}, {score}% ஆபத்து)",
      "இந்தச் செய்தியில் கவனமாக இருக்கவும். இணைப்புகளை அழுத்தாதீர்கள், பணம் அனுப்பாதீர்கள், OTP, PIN அல்லது கடவுச்சொல்லைப் பகிராதீர்கள்.",
      "கண்டறியப்பட்ட தந்திரம்: {tactic}",
      "யாராவது ஏற்கனவே கிளிக் செய்திருந்தால், பணம் அனுப்பியிருந்தால் அல்லது OTP பகிர்ந்திருந்தால்: உடனே வங்கியைத் தொடர்பு கொள்ளவும், 1930 எண்ணுக்கு அழைக்கவும், cybercrime.gov.in தளத்தில் புகார் அளிக்கவும்."
    ].join("\n\n"),
    examples: [
      {
        id: "scam-kyc",
        label: "மோசடி: வங்கி KYC & OTP",
        kind: "scam",
        text: "URGENT: Your SBI bank account will be blocked today due to pending KYC. Verify immediately at http://sbi-kyc-update.xyz and share the OTP sent to your phone."
      },
      {
        id: "scam-prize",
        label: "மோசடி: போலி பரிசு",
        kind: "scam",
        text: "Congratulations! You have won a Rs. 50,000 lucky draw cash prize! Pay a Rs. 499 processing fee via https://bit.ly/claim-bonus-now within 30 minutes to claim your reward."
      },
      {
        id: "scam-parcel",
        label: "மோசடி: கூரியர் இணைப்பு",
        kind: "scam",
        text: "India Post: Your parcel is held at customs due to incomplete address. Confirm details now at http://192.168.45.12/parcel-verify or it will be returned today."
      },
      {
        id: "scam-utility",
        label: "மோசடி: மின் இணைப்பு துண்டிப்பு",
        kind: "scam",
        text: "Final warning: Your electricity power will be disconnected tonight at 9:30 PM because last month bill was not updated. Pay fee immediately at https://cutt.ly/bill-desk-pay."
      },
      {
        id: "genuine-alert",
        label: "உண்மையானது: சாதாரண செய்தி",
        kind: "genuine",
        text: "Hi Anita, I reached Chennai safely and checked into the hotel. Let us meet at the office lobby tomorrow morning at 9:30 AM. Call me if your train is delayed."
      }
    ]
  },
  hi: {
    appName: "ScamLens",
    tagline: "रुकें। जांचें। सुरक्षित रहें।",
    languageLabel: "भाषा",
    inputHeading: "संदिग्ध संदेश या लिंक जांचें",
    inputLabel: "वह SMS, ईमेल, WhatsApp संदेश या लिंक पेस्ट करें जिसे आप जांचना चाहते हैं",
    inputPlaceholder:
      "उदाहरण: जरूरी! आपका बैंक KYC समाप्त हो गया है। 2 घंटे में http://sbi-kyc-update.xyz पर अपडेट करें वरना खाता बंद हो जाएगा।",
    charCount: "{count} / {max}",
    clearButton: "साफ़ करें",
    checkButton: "संदेश जांचें",
    checkingButton: "जांच हो रही है...",
    tryExampleButton: "उदाहरण आज़माएं",
    exampleTrayLabel: "जांच के लिए नमूना संदेश",
    scanningStatuses: [
      "संदेश पढ़ा जा रहा है...",
      "लिंक की जांच हो रही है...",
      "दबाव डालने वाली चालें देखी जा रही हैं..."
    ],
    validationEmpty: "कृपया जांचने से पहले कोई संदेश, ईमेल या लिंक पेस्ट करें।",
    validationTooShort: "विश्लेषण के लिए कृपया कम से कम 5 अक्षर दर्ज करें।",
    validationTooLong: "संदेश बहुत लंबा है। कृपया इसे 4000 अक्षरों से कम रखें।",
    networkError: "अभी जांच पूरी नहीं हो सकी। कृपया कुछ देर बाद फिर प्रयास करें।",
    quickCheckBanner:
      "AI जांच में अधिक समय लगने या उपलब्ध न होने के कारण त्वरित स्थानीय जांच का उपयोग किया गया।",
    resultHeading: "जांच परिणाम",
    riskMeterLabel: "अनुमानित धोखाधड़ी जोखिम",
    scamTacticLabel: "धोखाधड़ी की चाल",
    reasonsHeading: "यह जोखिम भरा क्यों हो सकता है",
    showMoreReasons: "और दिखाएं ({count})",
    showFewerReasons: "कम दिखाएं",
    highlightedHeading: "संदेश का विश्लेषण",
    highlightedSubheading: "संदिग्ध हिस्सों को नीचे सरल व्याख्या के साथ चिह्नित किया गया है।",
    noPhrasesFlagged: "इस पाठ में कोई विशेष संदिग्ध वाक्यांश नहीं मिला।",
    nextStepsHeading: "आगे क्या करें",
    notClickedHeading: "मैंने अभी क्लिक नहीं किया है",
    alreadyActedHeading: "मैंने पहले ही क्लिक कर दिया, पैसे दे दिए या OTP साझा कर दिया",
    indiaHelpNote: "भारत साइबर धोखाधड़ी सहायता: 1930 पर कॉल करें, cybercrime.gov.in पर रिपोर्ट करें और तुरंत बैंक से संपर्क करें।",
    copyWarningButton: "चेतावनी संदेश कॉपी करें",
    copiedWarningButton: "चेतावनी संदेश कॉपी हो गया",
    copyFailedMessage: "अपने आप कॉपी नहीं हो सका। कृपया टेक्स्ट मैन्युअल रूप से कॉपी करें।",
    lowRiskReminder: "कोई भी टूल पूरी सुरक्षा की गारंटी नहीं दे सकता। आधिकारिक ऐप या वेबसाइट के ज़रिए सत्यापित करें।",
    warningTemplate: [
      "ScamLens चेतावनी ({level}, {score}% जोखिम)",
      "कृपया इस संदेश से सावधान रहें। किसी लिंक पर क्लिक न करें, पैसे न भेजें और OTP, PIN या पासवर्ड साझा न करें।",
      "पहचानी गई चाल: {tactic}",
      "अगर किसी ने क्लिक कर दिया, पैसे भेज दिए या OTP बता दिया हो: तुरंत बैंक से संपर्क करें, 1930 (भारत साइबर क्राइम हेल्पलाइन) पर कॉल करें और cybercrime.gov.in पर रिपोर्ट करें।"
    ].join("\n\n"),
    examples: [
      {
        id: "scam-kyc",
        label: "धोखाधड़ी: बैंक KYC व OTP",
        kind: "scam",
        text: "URGENT: Your SBI bank account will be blocked today due to pending KYC. Verify immediately at http://sbi-kyc-update.xyz and share the OTP sent to your phone."
      },
      {
        id: "scam-prize",
        label: "धोखाधड़ी: नकली इनाम",
        kind: "scam",
        text: "Congratulations! You have won a Rs. 50,000 lucky draw cash prize! Pay a Rs. 499 processing fee via https://bit.ly/claim-bonus-now within 30 minutes to claim your reward."
      },
      {
        id: "scam-parcel",
        label: "धोखाधड़ी: कूरियर लिंक",
        kind: "scam",
        text: "India Post: Your parcel is held at customs due to incomplete address. Confirm details now at http://192.168.45.12/parcel-verify or it will be returned today."
      },
      {
        id: "scam-utility",
        label: "धोखाधड़ी: बिजली कटौती धमकी",
        kind: "scam",
        text: "Final warning: Your electricity power will be disconnected tonight at 9:30 PM because last month bill was not updated. Pay fee immediately at https://cutt.ly/bill-desk-pay."
      },
      {
        id: "genuine-alert",
        label: "सही संदेश: सामान्य बातचीत",
        kind: "genuine",
        text: "Hi Anita, I reached Chennai safely and checked into the hotel. Let us meet at the office lobby tomorrow morning at 9:30 AM. Call me if your train is delayed."
      }
    ]
  }
};

  function getTranslations(language) {
    return TRANSLATIONS[language] || TRANSLATIONS.en;
  }

  globalScope.ScamLensI18n = {
    TRANSLATIONS,
    getTranslations
  };
})(window);
