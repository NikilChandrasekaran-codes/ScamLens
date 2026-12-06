(function () {
  const { getTranslations } = window.ScamLensI18n;

const MAX_INPUT_LENGTH = 4000;
const MIN_INPUT_LENGTH = 5;
const INITIAL_VISIBLE_REASONS = 3;
const SUBMIT_COOLDOWN_MS = 600;
const CLIENT_TIMEOUT_MS = 12000;

const state = {
  language: "en",
  isScanning: false,
  lastSubmitAt: 0,
  lastResult: null,
  lastAnalyzedText: "",
  showAllReasons: false,
  statusTimerId: null
};

const elements = {
  brandTitle: document.getElementById("brand-title"),
  brandTagline: document.getElementById("brand-tagline"),
  langGroupLabel: document.getElementById("language-group-label"),
  langButtons: Array.from(document.querySelectorAll(".lang-btn")),
  inputHeading: document.getElementById("input-heading"),
  inputLabel: document.getElementById("input-label"),
  messageInput: document.getElementById("message-input"),
  charCounter: document.getElementById("char-counter"),
  clearBtn: document.getElementById("clear-btn"),
  inputError: document.getElementById("input-error"),
  analyzeForm: document.getElementById("analyze-form"),
  checkBtn: document.getElementById("check-btn"),
  checkBtnText: document.getElementById("check-btn-text"),
  tryExampleBtn: document.getElementById("try-example-btn"),
  tryExampleText: document.getElementById("try-example-text"),
  exampleTray: document.getElementById("example-tray"),
  exampleTrayLabel: document.getElementById("example-tray-label"),
  exampleList: document.getElementById("example-list"),
  scanStatusRegion: document.getElementById("scan-status-region"),
  progressFill: document.getElementById("progress-fill"),
  scanStatusText: document.getElementById("scan-status-text"),
  resultCard: document.getElementById("result-card"),
  quickCheckBanner: document.getElementById("quick-check-banner"),
  quickCheckText: document.getElementById("quick-check-text"),
  resultHeading: document.getElementById("result-heading"),
  copyWarningBtn: document.getElementById("copy-warning-btn"),
  copyWarningText: document.getElementById("copy-warning-text"),
  copyFeedback: document.getElementById("copy-feedback"),
  riskSummaryBox: document.getElementById("risk-summary-box"),
  riskMeterLabel: document.getElementById("risk-meter-label"),
  riskPercentage: document.getElementById("risk-percentage"),
  riskBadge: document.getElementById("risk-badge"),
  riskBadgeIcon: document.getElementById("risk-badge-icon"),
  riskLevelText: document.getElementById("risk-level-text"),
  riskProgressbar: document.getElementById("risk-progressbar"),
  riskMeterFill: document.getElementById("risk-meter-fill"),
  scamTacticLabel: document.getElementById("scam-tactic-label"),
  scamTacticValue: document.getElementById("scam-tactic-value"),
  lowRiskBanner: document.getElementById("low-risk-banner"),
  lowRiskText: document.getElementById("low-risk-text"),
  reasonsHeading: document.getElementById("reasons-heading"),
  reasonsList: document.getElementById("reasons-list"),
  toggleReasonsBtn: document.getElementById("toggle-reasons-btn"),
  highlightedHeading: document.getElementById("highlighted-heading"),
  highlightedSubheading: document.getElementById("highlighted-subheading"),
  highlightedTextBox: document.getElementById("highlighted-text-box"),
  noPhrasesMsg: document.getElementById("no-phrases-msg"),
  phraseNotesList: document.getElementById("phrase-notes-list"),
  nextStepsHeading: document.getElementById("next-steps-heading"),
  notClickedHeading: document.getElementById("not-clicked-heading"),
  notClickedList: document.getElementById("not-clicked-list"),
  alreadyActedHeading: document.getElementById("already-acted-heading"),
  alreadyActedList: document.getElementById("already-acted-list"),
  indiaHelpNote: document.getElementById("india-help-note")
};

function formatTemplate(template, vars) {
  let output = template;
  for (const [key, value] of Object.entries(vars)) {
    output = output.replaceAll(`{${key}}`, String(value));
  }
  return output;
}

function updateCharCounter() {
  const t = getTranslations(state.language);
  const length = elements.messageInput.value.length;
  elements.charCounter.textContent = formatTemplate(t.charCount, {
    count: length,
    max: MAX_INPUT_LENGTH
  });
  elements.clearBtn.hidden = length === 0;
}

function showInputError(message) {
  elements.inputError.textContent = message;
  elements.inputError.hidden = false;
}

function clearInputError() {
  elements.inputError.textContent = "";
  elements.inputError.hidden = true;
}

function renderExamples() {
  const t = getTranslations(state.language);
  elements.exampleTrayLabel.textContent = t.exampleTrayLabel;
  const chips = t.examples.map((example) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "example-chip";
    button.dataset.kind = example.kind;
    button.textContent = example.label;
    button.addEventListener("click", () => {
      elements.messageInput.value = example.text;
      clearInputError();
      updateCharCounter();
      elements.exampleTray.hidden = true;
      elements.tryExampleBtn.setAttribute("aria-expanded", "false");
      elements.messageInput.focus();
    });
    return button;
  });
  elements.exampleList.replaceChildren(...chips);
}

function applyLanguageStrings() {
  const t = getTranslations(state.language);
  document.documentElement.lang = state.language;

  elements.brandTitle.textContent = t.appName;
  elements.brandTagline.textContent = t.tagline;
  elements.langGroupLabel.textContent = t.languageLabel;
  elements.inputHeading.textContent = t.inputHeading;
  elements.inputLabel.textContent = t.inputLabel;
  elements.messageInput.placeholder = t.inputPlaceholder;
  elements.clearBtn.textContent = t.clearButton;
  elements.checkBtnText.textContent = state.isScanning ? t.checkingButton : t.checkButton;
  elements.tryExampleText.textContent = t.tryExampleButton;
  elements.resultHeading.textContent = t.resultHeading;
  elements.copyWarningText.textContent = t.copyWarningButton;
  elements.riskMeterLabel.textContent = t.riskMeterLabel;
  elements.scamTacticLabel.textContent = t.scamTacticLabel;
  elements.reasonsHeading.textContent = t.reasonsHeading;
  elements.highlightedHeading.textContent = t.highlightedHeading;
  elements.highlightedSubheading.textContent = t.highlightedSubheading;
  elements.nextStepsHeading.textContent = t.nextStepsHeading;
  elements.notClickedHeading.textContent = t.notClickedHeading;
  elements.alreadyActedHeading.textContent = t.alreadyActedHeading;
  elements.indiaHelpNote.textContent = t.indiaHelpNote;

  for (const btn of elements.langButtons) {
    btn.setAttribute("aria-pressed", String(btn.dataset.lang === state.language));
  }

  updateCharCounter();
  renderExamples();
}

function stopScanningProgress() {
  if (state.statusTimerId !== null) {
    clearInterval(state.statusTimerId);
    state.statusTimerId = null;
  }
}

function setScanningState(scanning) {
  const t = getTranslations(state.language);
  state.isScanning = scanning;
  elements.checkBtn.disabled = scanning;
  elements.checkBtn.setAttribute("aria-busy", String(scanning));
  elements.checkBtnText.textContent = scanning ? t.checkingButton : t.checkButton;

  stopScanningProgress();

  if (scanning) {
    let stepIndex = 0;
    const steps = t.scanningStatuses;
    elements.scanStatusText.textContent = steps[0];
    elements.progressFill.style.width = "32%";
    elements.scanStatusRegion.hidden = false;

    state.statusTimerId = setInterval(() => {
      stepIndex = (stepIndex + 1) % steps.length;
      elements.scanStatusText.textContent = steps[stepIndex];
      const widths = ["38%", "68%", "90%"];
      elements.progressFill.style.width = widths[stepIndex];
    }, 1800);
  } else {
    elements.scanStatusRegion.hidden = true;
    elements.progressFill.style.width = "0%";
  }
}

function updateRiskBadgeIcon(riskKey) {
  const svgNs = "http://www.w3.org/2000/svg";
  const nodes = [];

  if (riskKey === "low") {
    const circle = document.createElementNS(svgNs, "circle");
    circle.setAttribute("cx", "12");
    circle.setAttribute("cy", "12");
    circle.setAttribute("r", "9");
    const path = document.createElementNS(svgNs, "path");
    path.setAttribute("d", "M9 12l2 2 4-4");
    nodes.push(circle, path);
  } else if (riskKey === "moderate") {
    const tri = document.createElementNS(svgNs, "path");
    tri.setAttribute("d", "M10.3 4.3L2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z");
    const line = document.createElementNS(svgNs, "path");
    line.setAttribute("d", "M12 9v4");
    const dot = document.createElementNS(svgNs, "path");
    dot.setAttribute("d", "M12 17h.01");
    nodes.push(tri, line, dot);
  } else {
    const oct = document.createElementNS(svgNs, "circle");
    oct.setAttribute("cx", "12");
    oct.setAttribute("cy", "12");
    oct.setAttribute("r", "9");
    const line = document.createElementNS(svgNs, "path");
    line.setAttribute("d", "M12 8v5");
    const dot = document.createElementNS(svgNs, "path");
    dot.setAttribute("d", "M12 16h.01");
    nodes.push(oct, line, dot);
  }

  elements.riskBadgeIcon.replaceChildren(...nodes);
}

function renderReasons(reasons) {
  const t = getTranslations(state.language);
  const visibleCount = state.showAllReasons
    ? reasons.length
    : Math.min(INITIAL_VISIBLE_REASONS, reasons.length);

  const items = reasons.slice(0, visibleCount).map((reason) => {
    const li = document.createElement("li");
    li.textContent = reason;
    return li;
  });
  elements.reasonsList.replaceChildren(...items);

  if (reasons.length > INITIAL_VISIBLE_REASONS) {
    const remaining = reasons.length - INITIAL_VISIBLE_REASONS;
    elements.toggleReasonsBtn.hidden = false;
    elements.toggleReasonsBtn.textContent = state.showAllReasons
      ? t.showFewerReasons
      : formatTemplate(t.showMoreReasons, { count: remaining });
  } else {
    elements.toggleReasonsBtn.hidden = true;
  }
}

function collectNonOverlappingRanges(text, suspiciousPhrases) {
  const lowerText = text.toLowerCase();
  const candidates = [];

  for (const item of suspiciousPhrases) {
    const phrase = item.phrase;
    if (!phrase) {
      continue;
    }
    const lowerPhrase = phrase.toLowerCase();
    let searchFrom = 0;

    while (searchFrom < lowerText.length) {
      const idx = lowerText.indexOf(lowerPhrase, searchFrom);
      if (idx === -1) {
        break;
      }
      candidates.push({
        start: idx,
        end: idx + phrase.length,
        reason: item.reason
      });
      searchFrom = idx + phrase.length;
    }
  }

  candidates.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));

  const accepted = [];
  let cursor = 0;
  for (const range of candidates) {
    if (range.start >= cursor) {
      accepted.push(range);
      cursor = range.end;
    }
  }
  return accepted;
}

function renderHighlightedText(text, suspiciousPhrases) {
  const t = getTranslations(state.language);
  const ranges = collectNonOverlappingRanges(text, suspiciousPhrases);

  if (ranges.length === 0) {
    elements.highlightedTextBox.textContent = text;
  } else {
    const fragmentNodes = [];
    let pointer = 0;

    for (const range of ranges) {
      if (range.start > pointer) {
        fragmentNodes.push(document.createTextNode(text.slice(pointer, range.start)));
      }
      const mark = document.createElement("mark");
      mark.className = "phrase-highlight";
      mark.title = range.reason;
      mark.textContent = text.slice(range.start, range.end);
      fragmentNodes.push(mark);
      pointer = range.end;
    }

    if (pointer < text.length) {
      fragmentNodes.push(document.createTextNode(text.slice(pointer)));
    }

    elements.highlightedTextBox.replaceChildren(...fragmentNodes);
  }

  if (!Array.isArray(suspiciousPhrases) || suspiciousPhrases.length === 0) {
    elements.noPhrasesMsg.textContent = t.noPhrasesFlagged;
    elements.noPhrasesMsg.hidden = false;
    elements.phraseNotesList.replaceChildren();
    return;
  }

  elements.noPhrasesMsg.hidden = true;
  const noteItems = suspiciousPhrases.map((entry) => {
    const li = document.createElement("li");
    li.className = "phrase-note-item";

    const quote = document.createElement("span");
    quote.className = "phrase-quote";
    quote.textContent = `"${entry.phrase}"`;

    const explanation = document.createElement("span");
    explanation.className = "phrase-explanation";
    explanation.textContent = entry.reason;

    li.appendChild(quote);
    li.appendChild(explanation);
    return li;
  });
  elements.phraseNotesList.replaceChildren(...noteItems);
}

function renderStepList(listElement, steps) {
  const items = (steps || []).map((step) => {
    const li = document.createElement("li");
    li.textContent = step;
    return li;
  });
  listElement.replaceChildren(...items);
}

function renderResult(result, originalText) {
  const t = getTranslations(state.language);
  state.lastResult = result;
  state.showAllReasons = false;

  if (result.usedQuickCheck) {
    elements.quickCheckText.textContent = result.quickCheckNotice || t.quickCheckBanner;
    elements.quickCheckBanner.hidden = false;
  } else {
    elements.quickCheckBanner.hidden = true;
  }

  const tone = result.riskTone || "green";
  elements.riskSummaryBox.dataset.tone = tone;
  elements.riskBadge.dataset.tone = tone;
  elements.riskPercentage.textContent = `${result.riskPercentage}%`;
  elements.riskLevelText.textContent = result.riskLevelLabel || result.riskLevel;
  elements.riskMeterFill.style.width = `${result.riskPercentage}%`;
  elements.riskProgressbar.setAttribute("aria-valuenow", String(result.riskPercentage));
  updateRiskBadgeIcon(result.riskKey);

  elements.scamTacticValue.textContent = result.scamTactic;

  if (result.riskKey === "low") {
    elements.lowRiskText.textContent = result.safetyNotice || t.lowRiskReminder;
    elements.lowRiskBanner.hidden = false;
  } else {
    elements.lowRiskBanner.hidden = true;
  }

  renderReasons(result.reasons || []);
  renderHighlightedText(originalText, result.suspiciousPhrases || []);
  renderStepList(elements.notClickedList, result.nextSteps?.notClicked || []);
  renderStepList(elements.alreadyActedList, result.nextSteps?.alreadyActed || []);

  elements.copyFeedback.hidden = true;
  elements.copyWarningText.textContent = t.copyWarningButton;
  elements.resultCard.hidden = false;
}

async function runAnalysis(text) {
  const t = getTranslations(state.language);
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), CLIENT_TIMEOUT_MS);

  clearInputError();
  setScanningState(true);

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        language: state.language
      }),
      signal: controller.signal
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
      const errorMessage = data?.error || t.networkError;
      showInputError(errorMessage);
      return;
    }

    state.lastAnalyzedText = text;
    renderResult(data, text);
  } catch {
    showInputError(t.networkError);
  } finally {
    clearTimeout(timeoutId);
    setScanningState(false);
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();
  if (state.isScanning) {
    return;
  }

  const now = Date.now();
  if (now - state.lastSubmitAt < SUBMIT_COOLDOWN_MS) {
    return;
  }
  state.lastSubmitAt = now;

  const t = getTranslations(state.language);
  const trimmed = elements.messageInput.value.trim();

  if (!trimmed) {
    showInputError(t.validationEmpty);
    elements.messageInput.focus();
    return;
  }
  if (trimmed.length < MIN_INPUT_LENGTH) {
    showInputError(t.validationTooShort);
    elements.messageInput.focus();
    return;
  }
  if (trimmed.length > MAX_INPUT_LENGTH) {
    showInputError(t.validationTooLong);
    elements.messageInput.focus();
    return;
  }

  await runAnalysis(trimmed);
}

async function copyWarningToClipboard() {
  if (!state.lastResult) {
    return;
  }
  const t = getTranslations(state.language);
  const message = formatTemplate(t.warningTemplate, {
    level: state.lastResult.riskLevelLabel || state.lastResult.riskLevel,
    score: state.lastResult.riskPercentage,
    tactic: state.lastResult.scamTactic
  });

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(message);
    } else {
      const helper = document.createElement("textarea");
      helper.value = message;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      document.execCommand("copy");
      document.body.removeChild(helper);
    }
    elements.copyWarningText.textContent = t.copiedWarningButton;
    elements.copyFeedback.textContent = t.copiedWarningButton;
    elements.copyFeedback.hidden = false;
  } catch {
    elements.copyFeedback.textContent = t.copyFailedMessage;
    elements.copyFeedback.hidden = false;
  }
}

function attachEvents() {
  elements.messageInput.addEventListener("input", () => {
    clearInputError();
    updateCharCounter();
  });

  elements.clearBtn.addEventListener("click", () => {
    elements.messageInput.value = "";
    clearInputError();
    updateCharCounter();
    elements.resultCard.hidden = true;
    state.lastResult = null;
    state.lastAnalyzedText = "";
    elements.messageInput.focus();
  });

  elements.tryExampleBtn.addEventListener("click", () => {
    const isHidden = elements.exampleTray.hidden;
    elements.exampleTray.hidden = !isHidden;
    elements.tryExampleBtn.setAttribute("aria-expanded", String(isHidden));
  });

  elements.analyzeForm.addEventListener("submit", handleFormSubmit);

  elements.toggleReasonsBtn.addEventListener("click", () => {
    if (!state.lastResult) {
      return;
    }
    state.showAllReasons = !state.showAllReasons;
    renderReasons(state.lastResult.reasons || []);
  });

  elements.copyWarningBtn.addEventListener("click", copyWarningToClipboard);

  for (const btn of elements.langButtons) {
    btn.addEventListener("click", async () => {
      const nextLang = btn.dataset.lang;
      if (!nextLang || nextLang === state.language || state.isScanning) {
        return;
      }
      state.language = nextLang;
      applyLanguageStrings();

      const currentTrimmed = elements.messageInput.value.trim();
      if (state.lastResult && currentTrimmed && currentTrimmed === state.lastAnalyzedText) {
        await runAnalysis(currentTrimmed);
      }
    });
  }
}

  applyLanguageStrings();
  attachEvents();
})();
