## System Architecture

TalentScout AI × HR Shield Sentinel consists of two complementary applications that currently run independently.

### 1. TalentScout AI — Recruitment Intelligence
- Built with Next.js, React and TypeScript.
- Supports job description creation and resume screening.
- Provides candidate evaluation, evidence-based results and recruiter tools.
- Uses Google Gemini when an API key is configured, with a local demo fallback.

### 2. HR Shield Sentinel — Resume Security
- Built with Python and Flask.
- Scans uploaded documents for malicious or suspicious content.
- Detects prompt injection, hidden Unicode, concealed PDF/DOCX content and suspicious payloads.
- Provides PII masking, file integrity checks, role-based access and audit reports.

### Planned Integration

The intended architecture is to connect TalentScout AI with HR Shield Sentinel so that resumes are security-screened before being submitted for AI-based candidate evaluation. This integration is a planned development step, not a currently completed workflow.
