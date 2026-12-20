# TalentScout AI × HR Shield Sentinel

**An End-to-End, Security-First AI Recruiting Platform**

Most hackathon HR tools are black-box resume scorers vulnerable to prompt injection, keyword stuffing, and hiring bias. **TalentScout AI × HR Shield Sentinel** solves the entire recruiter workflow—from Job Description creation to safe, bias-aware shortlisting and interview handoff—protected by a real Python security firewall.

## System Architecture

```text
TalentScout AI (Next.js 15 · React 19 · TypeScript)  [:3000]
   │  Resume Upload / Paste + Job Description
   ▼
HR Shield Sentinel (Flask 3.1.3 · Python Security Engine)  [:5050]
   │  File Validation • Prompt Injection • Hidden Unicode/PDF • SHA-256 Hash • PII Masking • RBAC
   ▼
Security Gateway (/api/agent/screen-safe)
   ├── Approved       ──► Google Gemini 3.8 Flash (safe, PII-masked text → ranking + evidence)
   ├── Manual Review  ──► Flagged & held for human SecOps / recruiter review
   └── Blocked        ──► Quarantined immediately (never reaches LLM) + Real-time Alert logged
   ▼
Recruiter Workspace (TalentScout AI)
   Shortlist • Evidence Citations • Live Weight Sliders • Blind Review • Compare • Interviews • Emails
```

## Key Features

### 1. TalentScout AI (`talentscout-ai/`)
- **JD & Channel Studio:** Paste a rough Job Description → generates a ready-to-publish posting, LinkedIn announcement post, ranked platform recommendations (fit score, rationale, reach), and an editable screening rubric.
- **Batch Resume Screening:** Tiered shortlist (`Strong Fit`, `Worth a Look`, `Pass`) with **exact quote citations** tied to every rubric requirement.
- **Bias-Aware & Product-Builder Controls:** Live rubric weight sliders (instant re-ranking), **Blind Review** toggle (hides name/email/college/location), side-by-side comparison, private auto-saved recruiter notes, and **Ask TalentScout AI Copilot**.
- **Recruiter Action Handoff:** One-click Advance / Hold / Pass, tailored interview questions, ready-to-copy outreach & rejection emails, CSV export, and Executive Hiring Brief.

### 2. HR Shield Sentinel (`hr-shield/`)
- **Secure Resume Scanner:** Extension whitelist (`.pdf`, `.docx`, `.txt`, `.md`), size check, filename sanitization, and magic-byte header verification (blocks spoofed PDFs).
- **AI Threat Detection:** Detects prompt injection overrides, forced hiring directives, zero-width Unicode, Base64 payloads, white-ink/tiny-font PDFs (PyMuPDF), hidden DOCX XML runs (`python-docx`), and keyword stuffing.
- **Privacy & Integrity:** Automatic **PII masking** (emails & phone numbers) before LLM handoff + **SHA-256 hash verification** (`Unique` / `Duplicate` / `Modified`).
- **Real-Time Alerts, RBAC & Audit Reports:** Live alert bell, Firebase Auth/Firestore adapter (with local JSON audit fallback), live RBAC role switcher (`Admin L3`, `Analyst L2`, `Recruiter L1` — demo 403 block), and downloadable **PDF / CSV / JSON** security reports.

## Quick Start

### Option 1 — One-Click (Windows)
Double-click `Start-All.bat` to start both services and open both dashboards.

### Option 2 — Manual
```bash
# Terminal 1: HR Shield Sentinel (Flask)
cd hr-shield
pip install -r requirements.txt
python app.py

# Terminal 2: TalentScout AI (Next.js)
cd talentscout-ai
npm install
npm run build && npm run start
```

### Optional Live Cloud Keys
- **Gemini 3.8 Flash:** Copy `talentscout-ai/.env.example` → `talentscout-ai/.env.local` and set `GEMINI_API_KEY`.
- **Firebase Auth & Firestore:** Set `FIREBASE_CREDENTIALS_PATH=/path/to/serviceAccount.json` before running `hr-shield/app.py`.

Both apps run cleanly out of the box in zero-setup demo mode if no keys are configured.
