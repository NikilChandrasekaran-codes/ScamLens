# ScamLens

**Pause. Check. Stay safe.**

ScamLens is a calm, fast, multilingual AI scam detector web application. Users paste a suspicious SMS, email, WhatsApp message, or link and receive a clear risk percentage (`3%`–`97%`), risk level (`Low risk`, `Moderate risk`, or `High risk`), plain-language reasons, the detected scam tactic, highlighted suspicious phrases with explanations, and practical next steps.

---

## Problem Solved

Online fraud relies on panic, authority impersonation, and deceptive links. People often receive urgent messages claiming their bank KYC is suspended, a parcel is held at customs, or a cash prize is waiting—and click before verifying. Existing security tools are often noisy, overly technical, or hard to share with family members.

ScamLens gives everyday users a calm, readable second opinion in seconds across **English**, **Tamil**, and **Hindi**, including immediate recovery steps for users in India (`1930` helpline and `cybercrime.gov.in`).

---

## Features

- **Hybrid Scam Analysis**: Combines deterministic local rule checks (`lib/rules.js`) with Google Gemini Flash JSON-schema analysis (`lib/gemini.js`) within a strict 10-second execution budget.
- **Resilient Quick-Check Fallback**: If Gemini times out (7.5s hard timeout) or is unavailable, ScamLens automatically falls back to local rules and clearly informs the user that the quick local check was used.
- **Clamped Risk Scoring**: Scores are always clamped to `3%`–`97%` (never `0%` or `100%`) and paired with color + icon + text labels:
  - `0`–`34`: **Low risk** (green) — always paired with *"No tool can guarantee safety. Verify through the official app or website."*
  - `35`–`64`: **Moderate risk** (yellow)
  - `65`–`97`: **High risk** (red)
- **Interactive Phrase Highlighting**: Highlights suspicious parts directly inside the pasted message using safe DOM nodes (`textContent`, never `innerHTML`) alongside plain-language notes.
- **Actionable Next Steps**: Separate guidance for *"I haven't clicked"* and *"I already clicked, paid or shared an OTP"*, including India cyber fraud helpline `1930`, `cybercrime.gov.in`, and contacting the bank immediately.
- **Multilingual UI & Explanations**: Full support for **English**, **Tamil (தமிழ்)**, and **Hindi (हिन्दी)**.
- **Family Warning Copy**: One-click **"Copy warning message"** button generates a clean summary to warn family members.
- **Built-In Examples**: Includes several realistic scam examples and a genuine message under **"Try an example"**.
- **Accessible by Design**: Semantic HTML, visible keyboard focus, ARIA live regions for scan progress and results, and high-contrast light UI.

---

## Screenshots

> Add screenshots of the desktop and mobile views after deploying or running locally.

| Desktop View | Mobile View |
| --- | --- |
| `![ScamLens Desktop Placeholder](./docs/screenshot-desktop.png)` | `![ScamLens Mobile Placeholder](./docs/screenshot-mobile.png)` |

---

## Architecture

```mermaid
flowchart LR
    User["User Browser (public/index.html, app.js, i18n.js)"] -->|"POST /api/analyze { text, language }"| API["Vercel Serverless Function (api/analyze.js)"]
    API --> Validate["Input Validation & Rate Limiter (lib/validation.js)"]
    Validate --> Rules["Local Rule Engine (lib/rules.js)"]
    Validate --> Gemini["Gemini Flash Client (lib/gemini.js, 7.5s timeout)"]
    Rules --> Scoring["Hybrid Scoring & Response Builder (lib/scoring.js)"]
    Gemini -->|"Validated JSON or timeout fallback"| Scoring
    Scoring -->|"Clamped 3-97% JSON result"| User
```

### Project Structure

```text
Scamlens/
├── api/
│   └── analyze.js          # POST-only Vercel serverless endpoint
├── lib/
│   ├── rules.js            # 9 deterministic local scam rule groups + URL inspection
│   ├── scoring.js          # Score clamping [3..97], risk levels, hybrid merge, next steps
│   ├── validation.js       # Request & Gemini JSON schema validation
│   └── gemini.js           # Gemini Flash REST client with AbortController hard timeout
├── public/
│   ├── index.html          # Semantic, accessible HTML shell
│   ├── styles.css          # Calm light UI, responsive mobile-first CSS
│   ├── i18n.js             # English, Tamil, and Hindi translations & examples
│   └── app.js              # Safe DOM rendering (no innerHTML), state & relative /api/analyze fetch
├── scripts/
│   └── dev-server.js       # Zero-dependency local HTTP server for public/ and /api/analyze
├── tests/
│   ├── rules.test.js       # Rule coverage & genuine-message false-positive checks
│   ├── scoring.test.js     # Clamping, boundaries, notices, hybrid merge
│   ├── validation.test.js  # Request & Gemini response schema validation
│   ├── gemini.test.js      # Mocked fetch tests for success, timeout, and invalid schema
│   └── analyze.test.js     # Handler tests for method, validation, fallback, rate limiting
├── .env.example
├── .gitignore
├── eslint.config.js
├── package.json
└── vercel.json
```

---

## How Scoring Works

1. **Local Rule Engine (`lib/rules.js`)** evaluates 9 scam signal groups:
   - **Urgency** (`urgency`)
   - **OTP / PIN / password requests** (`otp_credentials`, with false-positive guards for genuine *"do not share your OTP"* advisories)
   - **Money / fee requests** (`money_requests`)
   - **Fake prizes / lotteries** (`fake_prizes`)
   - **Brand or authority impersonation** (`impersonation`)
   - **Shortened or lookalike links** (`shortened_or_lookalike_links`, excluding verified official brand domains)
   - **Suspicious TLDs** (`suspicious_tlds`)
   - **Raw IP address links** (`ip_links`)
   - **Unencrypted HTTP links** (`missing_https`)
2. **Gemini Flash Evaluation (`lib/gemini.js`)** returns a structured JSON assessment (`riskScore`, `scamTactic`, `reasons`, `suspiciousPhrases`, `nextSteps`) in the selected language, validated by `validateGeminiResponse`.
3. **Hybrid Combination (`lib/scoring.js`)**:
   - In normal mode: `0.45 * ruleScore + 0.55 * geminiScore`, with a safety floor when 2 or more deterministic scam rules fire so strong technical indicators are not masked.
   - In fallback mode (timeout or API unavailability): uses `ruleScore` alone and sets `usedQuickCheck: true`.
4. **Clamping & Levels**:
   - Every final score passes through `clampScore`, restricting output strictly to `3`–`97` (`0` and `100` are never returned).
   - `3`–`34`: **Low risk** (`green`)
   - `35`–`64`: **Moderate risk** (`yellow`)
   - `65`–`97`: **High risk** (`red`)

---

## Tech Stack

- **Frontend**: Plain HTML5, CSS3, and vanilla JavaScript (zero build step, `Inter` font, inline SVG line icons)
- **Backend**: Node.js (`>= 20`) Vercel Serverless Function using native `fetch` (zero runtime npm dependencies)
- **AI Model**: Google Gemini Flash (`gemini-2.5-flash` by default) with `responseMimeType: "application/json"` and `responseSchema`
- **Testing & Linting**: Node built-in test runner (`node --test`) and ESLint v9

---

## Setup

### Prerequisites

- Node.js `>= 20.0.0`
- A Google Gemini API key from Google AI Studio (for AI-assisted analysis; local quick checks still work without it)

### Install Dev Dependencies (for Linting)

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` for local development (never commit `.env`):

```bash
cp .env.example .env
```

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Yes (for AI mode) | — | Google Gemini API key. Store only in `.env` locally or Vercel Dashboard in production. |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` | Override the Gemini Flash model identifier if needed. |

---

## Run Locally

Start the built-in zero-dependency local server (serves `public/`, loads `.env` if present, and routes `/api/analyze` to `api/analyze.js`):

```bash
npm run dev
```

Then open `http://localhost:3000` in your browser.

Alternatively, you can use the Vercel CLI:

```bash
npx vercel dev
```

---

## Test & Lint

Run the full unit test suite (all Gemini calls are mocked):

```bash
npm test
```

Run ESLint across all JavaScript files:

```bash
npm run lint
```

---

## Deploy to Vercel (Step by Step)

1. Push this repository to GitHub, GitLab, or Bitbucket (confirm `.env` is **not** committed).
2. Sign in to [Vercel](https://vercel.com) and click **Add New Project**.
3. Import your `ScamLens` repository.
4. Leave the Framework Preset as **Other** (no build command needed; `public/` and `api/` are detected automatically via `vercel.json`).
5. Open **Environment Variables** in the project setup (or **Settings > Environment Variables**) and add:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: your Gemini API key
   - **Environments**: Production, Preview (and Development if desired)
6. Click **Deploy**.
7. Once deployed, test with both a scam example and the genuine message example to confirm `/api/analyze` responds with hybrid AI results.

---

## Security Decisions

- **No Secrets in Client or Repo**: `GEMINI_API_KEY` is read exclusively server-side from `process.env.GEMINI_API_KEY` and sent via the `x-goog-api-key` header (not URL query parameters). `.env` is excluded via `.gitignore`.
- **Zero `innerHTML` Usage**: All frontend text, AI explanations, and highlighted phrases are rendered via `textContent`, `createTextNode`, and safe DOM APIs. ESLint enforces `no-restricted-properties` against `innerHTML` and `outerHTML` in `public/`.
- **Strict Input & Schema Validation**: `POST` only (`405` otherwise), input capped at `4000` characters, language allowlisted to `en`/`ta`/`hi`, and Gemini JSON outputs strictly validated before reaching the UI.
- **No Message Logging**: Neither `api/analyze.js` nor `lib/gemini.js` logs user messages, request bodies, or API keys.
- **Prompt Injection Boundary**: User text is wrapped in `<untrusted_input>` delimiters with explicit system instructions treating it strictly as untrusted data.
- **Best-Effort Rate Limiting**: Per-IP sliding-window rate limiter (`20` requests/minute per warm serverless instance) with automatic stale-entry cleanup.

---

## Limitations

- **No Guaranteed Detection**: Scammers continuously invent new social engineering scripts; a `"Low risk"` result does not guarantee safety.
- **In-Memory Rate Limiting**: Serverless instances do not share memory across cold starts or regions, so the built-in rate limiter is best-effort rather than globally distributed.
- **Static Link Inspection**: ScamLens inspects URL structure (shorteners, lookalikes, IP hosts, TLDs, HTTP vs HTTPS) without fetching or crawling external links, protecting user privacy and keeping scans under 10 seconds.

---

## Future Work

- Optional distributed rate limiting (e.g., Upstash Redis) for high-traffic deployments.
- Support for additional Indian regional languages.
- Optional user-reported scam pattern feedback loop (privacy-preserving, opt-in only).

---

## Responsible-Use Note

ScamLens is an educational and defensive safety tool designed to help users pause and verify suspicious communications. Never rely solely on an automated score—always verify financial, account, or government requests directly through the official app, website, or printed helpline number.
