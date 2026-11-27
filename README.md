# BrightMind — Memory & Cognitive Companion

A supportive, installable iOS and Android Progressive Web App (PWA) designed to strengthen short-term and long-term memory for individuals experiencing memory loss—combining joyful, progressively challenging puzzles, a personal Memory & Recovery Journal, and secure caregiver sharing for players of all ages.

---

## Features

### 6 Playful Memory Games for All Ages
- **Visual Pair Sanctuary** *(Short-Term Spatial Matching)* — Untimed card matching featuring subtle detail cues, look-alike card cousins at higher levels, gentle near-miss coaching, and a 4-tier supportive hint system (Category Clue, Position Glow, Gentle Peek, and Assisted Match).
- **Melody & Lantern Echo** *(Short-Term Sequential Memory)* — Audio-visual pattern recall using soothing Web Audio API pentatonic chimes that progressively scale in tempo, sequence length (up to 8 notes), and chime pads (expanding to 8 pads on Levels 4–5).
- **Storybook Keepsake Recall** *(Long-Term Episodic Memory)* — Illustrated short stories with highlighted keepsakes, read-aloud narration, and guided detail retrieval.
- **Word & Category Garden** *(Long-Term Semantic Retrieval)* — Large-type word association puzzles with closer semantic distractors on higher levels and a 4-tier senior-friendly hint system.
- **Firefly Pattern Mosaic** *(All-Ages Glowing Grid Memory)* — Multi-round spatial pattern recall across 3×3 to 5×5 grids (3–4 rounds) with look-alike decoy tiles introduced on Levels 3–5.
- **Keepsake Tray: What's Missing?** *(All-Ages Family Observation)* — A warm twist on the classic tray observation game where players spot which themed treasure playfully vanished, with visually similar look-alike choices appearing as levels rise.

### Memory & Recovery Journal
- **Guided Recovery Questions** — Thoughtful memory-recovery reflection prompts (with prompt shuffling, quick picker, and Read Aloud) to help players notice small wins, helpful routines, and cognitive progress.
- **Free Writing Sanctuary** — A calm, open writing desk with gentle starter sparks, live word counter, **Speak to Write** voice dictation (Web Speech API), and **Read My Words Aloud** playback.
- **Clarity & Progress Check-Ins** — Self-rated **Memory Clarity Today (1–5)** and **How Much Progress I Feel (1–5)** scales saved with each reflection.
- **Personal Timeline & Keepsake Export** — Searchable, filterable journal history (`All`, `Recovery Q&A`, `Free Writing`) backed by private owner-only cloud sync, local offline persistence, and one-click `.txt` keepsake download.

### Daily Goal & Positive Reinforcement
- **Daily Goal Tracker** — Tracks daily cognitive practice on the Play dashboard and celebrates completing at least one session each day with an animated checkmark and streak update.
- **Uplifting Encouragement** — Non-punitive feedback, warm harmonic chimes, optional spoken voice coaching (Web Speech API), and celebration confetti featuring encouraging affirmations (*"Great job! You've got this — you're doing wonderful!"*).

### Adaptive Difficulty, Look-Alike Challenges & Themes
- **5 Adaptive Difficulty Tiers** — Smoothly scales from **Level 1 (Gentle Start)** to **Level 5 (Master Sanctuary)**, progressively introducing visually similar look-alike card families (e.g., *Golden Sunflower vs. Meadow Daisy*, *Wooden Sailboat vs. Harbor Cruiser*), tighter preview timers, faster melody tempos, larger grids, and closer semantic choices.
- **4 Illustrated Storybook Themes** — Switch anytime between **Sunlit Botanical Garden**, **Cozy Cottage Parlor**, **Ocean Breeze Harbor**, and **Starlight Symphony**.
- **Accessibility First** — Senior Large Text toggle, Daylight/Twilight display modes, WCAG-friendly contrast, and generous touch targets (≥ 44px).

### Progress Tracking & Secure Caregiver Sharing
- **Cognitive Progress Dashboard** — Tracks short-term working memory, long-term associative recall, daily streaks, accuracy, and session history.
- **Zero-PII Caregiver Share Code** — Players can share a private code with family members or clinicians to view live cognitive summaries without exposing personal contact details or private journal entries.
- **Caregiver Encouragement Notes & CSV Export** — Family members can send warm notes directly to the player's dashboard and export session logs as CSV files.

### Installable iOS & Android PWA
- Supports full-screen home screen installation on iOS Safari and Android Chrome/Edge with offline asset caching via `vite-plugin-pwa`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide React
- **Audio & Accessibility:** Web Audio API, Web Speech API (Read Aloud & Voice Dictation), Canvas Confetti
- **Backend & Persistence:** Firebase Authentication (Google Sign-In) & Cloud Firestore with hardened owner-only & caregiver-scoped security rules
- **Offline & Mobile:** `vite-plugin-pwa` (Workbox service worker + Web App Manifest)

---

## Getting Started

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

### Build & Type Check

```bash
# Type-check with TypeScript
npm run lint

# Build for production
npm run build
```

### Firebase Configuration
1. Provide your Firebase project credentials in `firebase-applet-config.json`.
2. Review and deploy `firestore.rules` (covering user profiles, game sessions, caregiver sharing summaries, encouragement notes, and private owner-only journal entries) before sharing broadly.

---

## License

Apache-2.0
