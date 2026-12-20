# TalentScout AI — End-to-End AI HR Recruiting Agent

Built for real recruiter workflows — not just a black-box resume classifier.

## What It Does
1. **Batch Resume Screening (Core Feature)**
   - Upload or paste a batch of resumes (`.txt`, `.md`, `.pdf`, or multi-resume paste separated by `---`).
   - Preloaded **7-candidate demo batch** crafted with realistic archetypes: *Clear Star*, *Hidden Gem* (non-traditional background), *Strong Near-Miss*, *Keyword Stuffer* (high buzzwords, zero metrics), *Backend-Heavy Specialist*, *Frontend Specialist*, and *Role Mismatch*.
   - **Evidence-backed reasoning:** exact quote citations tied to every rubric requirement (`matched` / `partial` / `missing`).
   - **Risk & Fairness flags:** automatically catches buzzword stuffing and warns against filtering out high-agency non-traditional talent.
   - **Live rubric weight sliders:** drag Must-Haves / Impact / Experience / Domain Fit weights to re-rank candidates instantaneously.
   - **Side-by-side comparison** for 2–3 shortlisted candidates.
   - **Blind Review toggle:** masks name, email, education, and location across the entire app to reduce bias.
   - **Recruiter action handoff:** Advance / Hold / Pass decisions, tailored **interview questions** (with "what to listen for"), and ready-to-copy **outreach / respectful rejection emails**.

2. **JD & Channel Studio (Additional Feature)**
   - Paste a rough Job Description → generates a **ready-to-publish job posting**, a **LinkedIn hiring manager post**, **ranked platform recommendations** (fit score, rationale, posting tip, estimated reach), and an **editable screening rubric** that feeds straight back into the Batch Screener.

## Quick Start
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

### Optional: Live Gemini 3.8 Flash Mode
Copy `.env.example` to `.env.local` and add your key:
```bash
GEMINI_API_KEY=your_key_here
```
Without a key, the app runs seamlessly in **Smart Local Mode** (both JD Studio generation and custom resume batch screening work live out of the box).

## Winning 3-Minute Demo Flow
1. **Open Batch Screener:** Point out the 7 ranked candidates and the top two picks:
   - *Ananya Deshmukh* (Clear Star — 61% error reduction via evals).
   - *Rohan Kulkarni* (Hidden Gem — Physics degree, solo-built ₹4.2L MRR SaaS — *explain how keyword ATS filters would reject him*).
2. **Click Kabir Malhotra (Keyword Stuffer):** Show the red **Keyword-stuffing risk flag** and missing metrics.
3. **Toggle Blind Review (top right):** Watch names, emails, colleges, and locations vanish instantly.
4. **Drag the "Quantified Impact" slider up:** Watch candidates re-rank live with zero latency.
5. **Check 2–3 boxes → Compare:** Show the side-by-side matrix with the "Top Pick" badge.
6. **Open Interview & Email tabs:** Show tailored interview probes + one-click outreach copy.
7. **Switch to JD & Channel Studio:** Show the polished job posting, ranked platforms, LinkedIn post, and editable rubric that links directly back to screening.
