# BrightMind — Memory & Cognitive Companion
**By Tony Vision Labs**

![Platform](https://img.shields.io/badge/Platform-iOS%20%7C%20Android%20%7C%20Web%20PWA-065f46)
![Compliance](https://img.shields.io/badge/Google%20Compliance-Play%20Data%20Safety%20%26%20Lighthouse%20Ready-0f766e)
![Privacy](https://img.shields.io/badge/Privacy-Zero%20Ads%20%7C%20In--App%20Account%20Deletion-1e293b)
![License](https://img.shields.io/badge/License-Apache--2.0-b45309)

A supportive, installable iOS and Android Progressive Web App (PWA) designed to strengthen short-term and long-term memory for individuals experiencing memory loss—combining joyful, progressively challenging puzzles, a personal Memory & Recovery Journal, and secure caregiver sharing for players of all ages.

---

## Easy Download for iOS & Android

Install BrightMind directly on your phone or tablet—no app store password required, works full-screen and offline:

| Platform | Direct Download Link | Quick Setup |
| :--- | :--- | :--- |
| **iPhone & iPad (iOS)** | [**Download BrightMind for iOS**](https://ais-pre-enf2rya2evbwspbspiahxw-160672287165.us-west1.run.app/?install=ios) | Open in **Safari** → tap **Share** → **Add to Home Screen** |
| **Android Phones & Tablets** | [**Download BrightMind for Android**](https://ais-pre-enf2rya2evbwspbspiahxw-160672287165.us-west1.run.app/?install=android) | Open in **Chrome/Edge** → tap **Install App** |
| **Universal Link (Any Device)** | [**Open Direct Installer**](https://ais-pre-enf2rya2evbwspbspiahxw-160672287165.us-west1.run.app/?install=1) | Auto-detects your device; includes built-in **QR Code** & **Send Link** |

> Opening any link above launches BrightMind directly into the tailored iOS or Android installation guide. Once installed to your home screen, the download prompt automatically hides for a clean native feel.

---

## Features

### 6 Playful Memory Games for All Ages
- **Visual Pair Sanctuary** *(Short-Term Spatial Matching)* — Untimed card matching featuring subtle detail cues, visually similar look-alike card cousins at higher levels, warm near-miss coaching, and a 4-tier supportive hint system (Category Clue, Position Glow, Gentle Peek, and Assisted Match).
- **Melody & Lantern Echo** *(Short-Term Sequential Memory)* — Audio-visual pattern recall using soothing Web Audio API pentatonic chimes that progressively scale in tempo, sequence length (up to 8 notes), and chime pads (expanding to 8 pads on Levels 4–5).
- **Storybook Keepsake Recall** *(Long-Term Episodic Memory)* — Illustrated short stories with highlighted keepsakes, read-aloud narration, and guided detail retrieval.
- **Word & Category Garden** *(Long-Term Semantic Retrieval)* — Large-type word association puzzles with closer semantic distractors on higher levels and a 4-tier senior-friendly hint system.
- **Firefly Pattern Mosaic** *(All-Ages Glowing Grid Memory)* — Multi-round spatial pattern recall across 3×3 to 5×5 grids (3–4 rounds) with look-alike decoy tiles introduced on Levels 3–5.
- **Keepsake Tray: What's Missing?** *(All-Ages Family Observation)* — A warm twist on the classic tray observation game where players spot which themed treasure playfully vanished, with visually similar look-alike choices appearing as levels rise.

### Memory & Recovery Journal
- **Guided Recovery Questions** — 8 thoughtful memory-recovery reflection prompts (with prompt shuffling, quick picker, and Read Aloud) to help players notice small wins, helpful routines, and cognitive progress.
- **Free Writing Sanctuary** — A calm, open writing desk with gentle starter sparks, live word counter, **Speak to Write** voice dictation (Web Speech API), and **Read My Words Aloud** playback.
- **Clarity & Progress Check-Ins** — Self-rated **Memory Clarity Today (1–5)** and **How Much Progress I Feel (1–5)** scales saved with each reflection.
- **Personal Timeline & Keepsake Export** — Searchable, filterable journal history (`All`, `Recovery Q&A`, `Free Writing`) backed by strictly private owner-only cloud sync, local offline persistence, and one-click `.txt` keepsake download.

### Daily Goal & Positive Reinforcement
- **Daily Goal Tracker** — Tracks daily cognitive practice on the Play dashboard and celebrates completing at least one session each day with an animated checkmark and streak update.
- **Uplifting Encouragement** — Non-punitive feedback, warm harmonic chimes, optional spoken voice coaching (Web Speech API), and celebration confetti featuring encouraging affirmations (*"Great job! You've got this — you're doing wonderful!"*).

### Adaptive Difficulty, Look-Alike Challenges & Themes
- **5 Adaptive Difficulty Tiers** — Smoothly scales from **Level 1 (Gentle Start)** to **Level 5 (Master Sanctuary)**, progressively introducing visually similar look-alike card families (e.g., *Golden Sunflower vs. Meadow Daisy*, *Wooden Sailboat vs. Harbor Cruiser*), tighter preview timers, faster melody tempos, larger grids, and closer semantic choices.
- **4 Illustrated Storybook Themes** — Switch anytime between **Sunlit Botanical Garden**, **Cozy Cottage Parlor**, **Ocean Breeze Harbor**, and **Starlight Symphony**.
- **Accessibility First** — Senior Large Text toggle, Daylight/Twilight display modes, WCAG 2.1 AA contrast targets, keyboard skip-to-content navigation, and generous touch targets (≥ 44px).

### Progress Tracking & Secure Caregiver Sharing
- **Cognitive Progress Dashboard** — Tracks short-term working memory, long-term associative recall, daily streaks, accuracy, and session history.
- **Zero-PII Caregiver Share Code** — Players can share a private code with family members or clinicians to view live cognitive summaries without exposing email addresses, account credentials, or private journal entries.
- **Caregiver Encouragement Notes & CSV Export** — Family members can send warm notes directly to the player's dashboard and export session logs as CSV files.

---

## Google Compliance & Deployment Readiness

BrightMind is built to meet Google Play Policy, Google Lighthouse (PWA, SEO, Accessibility, Best Practices), and Firebase security standards:

| Compliance Area | Implementation in BrightMind |
| :--- | :--- |
| **Google Play User Data & Account Deletion** | In-app **Privacy Policy & Data Safety** modal, one-click **Export My Data (JSON)**, and confirmed **Delete All Data & Account** flow removing Firestore profiles, sessions, care shares, care notes, private journal entries, local storage, and Auth credentials. |
| **Health & Wellness Policy** | Clear in-app **Wellness & Non-Medical Disclaimer** stating BrightMind is a cognitive wellness and reflection companion—not a medical device. |
| **Families & All-Ages Safety** | Zero third-party ads, zero behavioral tracking or data sales, zero unmoderated public chat, and owner-only isolation for private journal entries. |
| **PWA & Mobile Installability** | Full Web App Manifest (`id`, `lang`, `categories`, `standalone`), verified PNG icons (`180×180`, `192×192`, `512×512`, `maskable`), Workbox offline caching, and in-app iOS/Android QR + direct link installer. |
| **SEO & Structured Data** | Synced `<title>` and `<meta description>`, OpenGraph & Twitter Cards, `robots.txt`, `<noscript>` fallback, and Schema.org `WebApplication` JSON-LD. |
| **Security & Reliability** | Top-level React `ErrorBoundary`, strict owner-verified Cloud Firestore security rules validated with `@firebase/eslint-plugin-security-rules`, and safe framework text rendering with zero hardcoded secrets. |

> **Wellness Disclaimer:** BrightMind is designed for supportive memory practice, cognitive wellness, and personal reflection. It is not a medical device and does not diagnose, treat, cure, or prevent dementia, Alzheimer's disease, or any medical condition. Always consult a qualified healthcare professional for medical advice.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide React, `qrcode.react`
- **Audio & Accessibility:** Web Audio API, Web Speech API (Read Aloud & Voice Dictation), Canvas Confetti
- **Backend & Persistence:** Firebase Authentication (Google Sign-In) & Cloud Firestore with hardened owner-only & caregiver-scoped security rules
- **Offline & Mobile:** `vite-plugin-pwa` (Workbox service worker + Web App Manifest)

---

## Getting Started & Deployment

### Prerequisites
- Node.js 20+
- npm

### Local Development

```bash
# Install dependencies
npm install

# Start the development server on http://localhost:3000
npm run dev
```

### Pre-Deployment Verification

```bash
# Type-check with TypeScript
npm run lint

# Validate Firestore security rules
npx eslint firestore.rules

# Build production bundle & PWA service worker
npm run build
```

### Firebase Configuration
1. Keep the public Firebase project identifiers in `firebase-applet-config.json`.
2. Set your Firebase **web API key** as the `VITE_FIREBASE_API_KEY` environment variable (copy `.env.example` to `.env` for local development, and add it to your host's environment variables). Never commit the key; the app fails fast at startup when it is missing.
3. Review, test, and deploy `firestore.rules` in your Firebase console before publishing broadly.

---

## License

Apache-2.0 · Created by **Tony Vision Labs**
