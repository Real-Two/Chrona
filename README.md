<p align="center">
  <img src="https://img.shields.io/badge/CHRONA-Magistrate_Intelligence_Suite-0F172A?style=for-the-badge&labelColor=0F172A&color=1D9E75" alt="CHRONA" />
</p>

<h1 align="center">CHRONA</h1>
<h3 align="center">Trauma-informed legal documentation for survivors of sexual violence, trafficking, and abuse in India.</h3>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-98.2%25-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img src="https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Privacy-100%25_Client--Side-1D9E75?style=flat-square" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" />
</p>

<p align="center">
  <strong>Zero data leaves the device. Ever.</strong><br/>
  Every voice recording, every camera frame, every piece of evidence — stays on the lawyer's machine.<br/>
  Not because we couldn't build a backend. Because we chose not to.
</p>

---

## The Problem

In India, **over 31,000 rape cases** are registered annually. For every case filed, an estimated 99 go unreported.

When a survivor finally speaks — to a lawyer, to a magistrate, to anyone — that moment is fragile. The current documentation process re-traumatizes them: repeating their story multiple times, watching it get written down wrong, knowing their most painful words are sitting on someone's unsecured computer.

The legal system needs better tools. The survivors deserve them.

---

## What CHRONA Does

CHRONA is a **secure, browser-based legal intelligence suite** that helps lawyers document, organize, and present cases involving sexual violence, trafficking, and abuse — while actively protecting the survivor's emotional well-being during testimony.

### 🎙️ Real-Time Voice Transcription
The survivor speaks once. CHRONA listens, transcribes, and timestamps every word using the browser's native **Web Speech API** — no audio ever leaves the device. Each transcript segment is tagged with a confidence score from the speech recognition engine.

### 📹 Biometric Distress Monitoring
While testimony is being recorded, CHRONA's biometric engine passively monitors the survivor through the webcam and microphone:

- **Facial analysis** — reads skin flushing (red-channel variance) and movement patterns via the **Canvas API**
- **Vocal analysis** — detects pitch elevation, tremor, and volume spikes via the **Web Audio API** (FFT frequency decomposition)
- **Keyword detection** — scans live transcript for distress-associated language

If the distress score stays above 80% for 12+ consecutive seconds, a gentle **"Safe Haven" break prompt** appears — not a warning, not an interruption. A suggestion that it's okay to pause. With a 2-minute cooldown so it doesn't nag.

**This is not surveillance. This is protection.**

### 🔐 Evidence Chain of Custody
Every uploaded file (documents, photos, videos) is hashed with **SHA-256** on upload. The hash, filename, type, and exact timestamp are logged in an append-only evidence ledger. Nothing can be modified or deleted after submission.

This mirrors **Section 65B of the Indian Evidence Act** (now Section 63, BSA 2023) — the standard for digital evidence admissibility in Indian courts. In production, these hashes would be anchored to the **Polygon blockchain** for immutable, court-verifiable proof.

### 📄 Auto-Generated Legal Documents
CHRONA generates three court-ready documents, auto-populated from case data:

| Document | Standard |
|---|---|
| **Judicial Report** | Honourable Judicial Magistrate First Class — Indian court format |
| **Affidavit** | Verification on oath — 6-clause deponent format |
| **FIR Report** | Section 154 CrPC / Section 173 BNSS compliant |

All documents are printable and downloadable. Every piece of evidence, every witness statement, every transcript excerpt is automatically embedded with SHA-256 integrity hashes.

### ⚖️ BNS/BNSS/BSA Legal Mapping
Comprehensive mapping of criminal provisions under India's new legal codes:
- **BNS** (Bharatiya Nyaya Sanhita) — replaced IPC
- **BNSS** (Bharatiya Nagarik Suraksha Sanhita) — replaced CrPC
- **BSA** (Bharatiya Sakshya Adhiniyam) — replaced Indian Evidence Act

### 🛡️ Case Timeline Reconstruction
A unified visual timeline that stitches together evidence uploads, transcript segments, witness depositions, and distress events — giving the lawyer a complete, chronological picture of the case.

---

## Privacy Architecture

> *A trauma survivor's most painful testimony should never travel through someone else's server.*

| Layer | Implementation |
|---|---|
| **Voice processing** | Web Speech API — runs in the browser, no cloud upload |
| **Camera analysis** | Canvas API pixel math — no frames stored, no video recorded |
| **Vocal analysis** | Web Audio API AnalyserNode — local FFT, no audio transmitted |
| **Data storage** | Browser `localStorage` via Zustand — physically on the user's hard drive |
| **Evidence hashing** | SHA-256 — mathematical function, not a service |
| **External API calls** | **Zero.** None. Not one. |

You can unplug the internet after loading the page. Everything still works.

### Why No External APIs?

1. **Data sovereignty** — Under India's **DPDPA 2023**, sensitive personal data should not leave Indian jurisdiction without explicit consent
2. **Chain of custody** — If evidence passes through a third-party server, a defense lawyer can argue tampering. Evidence gets thrown out.
3. **Attack surface** — No API keys, no auth tokens, no network requests = nothing to hack
4. **We don't need them** — The browser already has speech recognition, camera access, audio analysis, and cryptographic hashing built in

### Scaling Roadmap

| Phase | Architecture | Privacy Model |
|---|---|---|
| **Phase 1** (current) | 100% client-side, localStorage | Zero risk — no server exists |
| **Phase 2** (pilot) | Self-hosted PostgreSQL + E2EE | Server stores encrypted blobs it cannot read |
| **Phase 3** (production) | Zero-knowledge cloud + blockchain anchoring | Same architecture as Signal — server is a dumb relay |

---

## Tech Stack

| Category | Technology |
|---|---|
| **Language** | TypeScript |
| **Framework** | Next.js 14 (React 18) |
| **Styling** | Tailwind CSS 3.4 |
| **UI Components** | shadcn/ui + Base UI |
| **Animations** | Framer Motion |
| **State Management** | Zustand (with localStorage persistence) |
| **Voice Transcription** | Web Speech API (browser-native) |
| **Facial Analysis** | Canvas API + getUserMedia |
| **Vocal Analysis** | Web Audio API (AnalyserNode + FFT) |
| **Evidence Integrity** | SHA-256 hashing |
| **Icons** | Lucide React |
| **Notifications** | Sonner |

### Browser APIs Used

| API | Purpose |
|---|---|
| `SpeechRecognition` | Real-time speech-to-text |
| `MediaDevices.getUserMedia()` | Camera and microphone access |
| `CanvasRenderingContext2D.getImageData()` | Facial pixel analysis |
| `AudioContext + AnalyserNode` | Voice frequency decomposition |
| `localStorage` | Persistent data storage |
| `Blob + URL.createObjectURL()` | Document export/download |

---

## Getting Started

### Prerequisites
- **Node.js** 18 or higher
- **npm** (comes with Node.js)
- A modern browser (Chrome or Edge recommended for Web Speech API support)

### Installation

```bash
git clone https://github.com/Real-Two/Chrona.git
cd Chrona
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quick Start
1. **Sign up** on the landing page (credentials are stored locally — use anything)
2. Navigate to **Cases** → Click **"Open a new case"**
3. Enter a survivor name and case title → Click **Create case**
4. Click the new case card → You're in the **Intake Dashboard**
5. Toggle the **Docket lifecycle** switch to **Active**
6. Hit the **Record** button → Speak into your microphone → Watch live transcription appear
7. Switch to **Evidence Vault** → Upload a file → See the SHA-256 hash generated
8. Check the **Report** tab → View auto-generated Judicial Report, Affidavit, FIR
9. Click **Export PDF** to download the legal document

---

## Project Structure

```
chrona/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Login / Signup
│   │   └── lawyer/
│   │       ├── page.tsx                # Dashboard — Judicial Overview
│   │       ├── layout.tsx              # Shared navigation layout
│   │       ├── cases/page.tsx          # Case Catalog
│   │       └── intake/page.tsx         # Case Protocol (tabbed workspace)
│   ├── components/
│   │   ├── ingestion/
│   │   │   ├── AudioRecorder.tsx       # Voice recording + live transcription
│   │   │   ├── EvidenceUploader.tsx    # File upload + SHA-256 hashing
│   │   │   ├── MediaPipeTracker.tsx    # Biometric distress monitoring
│   │   │   └── WitnessForm.tsx         # Witness testimony intake
│   │   ├── legal/
│   │   │   ├── BNSMappingPanel.tsx     # Legal code reference
│   │   │   └── CaseReportPanel.tsx     # Report / Affidavit / FIR generator
│   │   ├── timeline/
│   │   │   └── UnifiedTimeline.tsx     # Case event timeline
│   │   └── ui/                         # Reusable UI components
│   └── lib/
│       └── store.ts                    # Zustand state management
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── next.config.mjs
```

---

## Legal Compliance

| Regulation | Status |
|---|---|
| **DPDPA 2023** (Digital Personal Data Protection Act) | ✅ Compliant — zero data collection, zero external transmission |
| **Section 65B / BSA Section 63** (Digital Evidence) | ✅ SHA-256 hashing with timestamps for admissibility |
| **BNS 2023** (Bharatiya Nyaya Sanhita) | ✅ Mapped provisions for sexual offenses, trafficking, abuse |
| **BNSS 2023** (Bharatiya Nagarik Suraksha Sanhita) | ✅ FIR format compliant with Section 173 |
| **Identity Protection (Section 228A IPC / BNS)** | ✅ Survivor identity protected in all generated documents |

---

## Design Philosophy

CHRONA is used by people navigating the worst moments of their lives. Every design decision reflects that:

- **Calm authority** — Teal accent on warm off-white. Slow, deliberate animations. No bouncing, no flashing.
- **Human language** — "Open a new case", not "Initialize New Docket". "Evidence secured", not "Artifacts Committed to Chain Ledger".
- **Passive protection** — The distress monitor works silently. It never asks questions. It only speaks up when it matters.
- **Privacy as a feature** — The absence of a backend isn't a limitation. It's the most important feature we built.

---

## Team

Built for [Hackathon Name] 2026.

---

<p align="center">
  <sub>Built with the belief that technology should protect the vulnerable, not exploit them.</sub>
</p>
