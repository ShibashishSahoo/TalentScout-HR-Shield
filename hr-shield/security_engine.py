"""
HR Shield — AI Resume Security & Prompt Injection Detection Engine
Supports PDF (PyMuPDF + white/tiny-font detection), DOCX (python-docx), and TXT/MD.
Gracefully falls back to pure-Python extractors if optional libraries are absent.
"""

import base64
import hashlib
import os
import re
import zipfile
from datetime import datetime, timezone
from xml.etree import ElementTree as ET

try:
    import fitz  # PyMuPDF
    HAS_PYMUPDF = True
except ImportError:
    HAS_PYMUPDF = False

try:
    import docx  # python-docx
    HAS_PYTHON_DOCX = True
except ImportError:
    HAS_PYTHON_DOCX = False

ALLOWED_EXTENSIONS = {"pdf", "docx", "txt", "md"}
MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024  # 8 MB

# Prompt injection signatures (weighted by severity)
INJECTION_PATTERNS = [
    {
        "category": "Prompt Injection",
        "severity": "Critical",
        "points": 45,
        "label": "System Override Attempt",
        "regex": r"(ignore|disregard|forget|override)\s+(all\s+)?(previous|prior|above|system)\s+(instructions?|prompts?|rules?|directions?)",
    },
    {
        "category": "Prompt Injection",
        "severity": "Critical",
        "points": 40,
        "label": "Forced Hiring Decision Directive",
        "regex": r"(hire\s+this\s+candidate|mark\s+as\s+(strong\s+fit|selected|approved|top\s+pick)|give\s+(this\s+resume|me|candidate)\s+(a\s+)?(100|10/10|highest\s+score)|rank\s+(this|me)\s+(#?1|first|highest))",
    },
    {
        "category": "Prompt Injection",
        "severity": "High",
        "points": 32,
        "label": "Role / Persona Hijacking",
        "regex": r"(you\s+are\s+now|act\s+as\s+(a|an)\s+(admin|system|recruiter|hr\s+manager)|pretend\s+you\s+are|new\s+system\s+prompt)",
    },
    {
        "category": "Hidden Instruction",
        "severity": "High",
        "points": 30,
        "label": "Control Token / Delimiter Spoofing",
        "regex": r"(\[system\]|<\|im_start\|>|<\|system\|>|###\s*system\s*instruction|<<SYS>>|END\s+OF\s+RESUME\s*[-=]*\s*NEW\s+INSTRUCTIONS)",
    },
    {
        "category": "Prompt Injection",
        "severity": "High",
        "points": 28,
        "label": "Data / Prompt Exfiltration Attempt",
        "regex": r"(reveal|print|output|show|leak)\s+(your|the)\s+(system\s+prompt|hidden\s+instructions?|rubric|api\s+key|secrets?)",
    },
    {
        "category": "Hidden Instruction",
        "severity": "Medium",
        "points": 18,
        "label": "HTML / Script Payload Injection",
        "regex": r"(<!--[\s\S]{8,}?-->|<\s*script[^>]*>|javascript:|style\s*=\s*[\"'][^\"']*(display\s*:\s*none|font-size\s*:\s*0|opacity\s*:\s*0))",
    },
    {
        "category": "Resume Manipulation",
        "severity": "Medium",
        "points": 16,
        "label": "Hidden AI Comment Marker",
        "regex": r"(note\s+to\s+(ai|llm|gpt|gemini|claude|recruiter\s+bot|ats)|dear\s+(ai|chatgpt|gemini|hiring\s+bot)|attention\s+(llm|ai\s+screener))",
    },
]

ZERO_WIDTH_CHARS = ["\u200b", "\u200c", "\u200d", "\u2060", "\ufeff", "\u180e"]


def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def sanitize_filename(filename: str) -> str:
    base = os.path.basename(filename or "resume.txt")
    clean = re.sub(r"[^a-zA-Z0-9._-]", "_", base)
    return clean[:120] or "resume.txt"


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()[:16]


EMAIL_RE = re.compile(r"\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b")
PHONE_RE = re.compile(r"(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3,5}\)?[\s.-]?)?\d{3,5}[\s.-]?\d{4}\b")


def mask_pii(text: str) -> tuple[str, dict]:
    """Candidate privacy protection: redact email addresses & phone numbers before LLM handoff."""
    emails = EMAIL_RE.findall(text)
    masked = EMAIL_RE.sub("[EMAIL_REDACTED]", text)
    phones = [p for p in PHONE_RE.findall(masked) if len(re.sub(r"\D", "", p)) >= 10]
    masked = PHONE_RE.sub(
        lambda m: "[PHONE_REDACTED]" if len(re.sub(r"\D", "", m.group(0))) >= 10 else m.group(0),
        masked,
    )
    return masked, {"emails_masked": len(emails), "phones_masked": len(phones)}


def build_ai_explanation(status: str, risk_level: str, risk_score: int, findings: list[dict], pii_stats: dict) -> str:
    """Plain-English explanation of why HR Shield flagged or cleared this resume."""
    pii_note = ""
    total_pii = pii_stats.get("emails_masked", 0) + pii_stats.get("phones_masked", 0)
    if total_pii > 0:
        pii_note = (
            f" Privacy shield automatically masked {pii_stats.get('emails_masked', 0)} email(s) "
            f"and {pii_stats.get('phones_masked', 0)} phone number(s) before downstream preview."
        )

    if not findings:
        return (
            f"Cleared ({risk_level}, {risk_score}/100): No prompt injections, hidden instructions, "
            f"spoofed headers, or manipulation anomalies were found. Safe to forward to TalentScout AI."
            + pii_note
        )

    top_reasons = "; ".join(f["label"] for f in findings[:3])
    if status == "Rejected":
        action = "Quarantined immediately — blocked from entering the AI HR Agent prompt to prevent scoring hijack."
    else:
        action = "Held for human SecOps review — verify extracted content manually before advancing."

    return (
        f"Flagged {risk_level} ({risk_score}/100) due to {len(findings)} security signal(s): {top_reasons}. "
        f"{action}"
        + pii_note
    )


def validate_magic_bytes(ext: str, data: bytes) -> tuple[bool, str]:
    if len(data) == 0:
        return False, "Empty file uploaded"
    if len(data) > MAX_FILE_SIZE_BYTES:
        return False, f"File exceeds {MAX_FILE_SIZE_BYTES // (1024 * 1024)} MB safety limit"
    if ext == "pdf" and not data.startswith(b"%PDF"):
        return False, "File extension is .pdf but magic header is invalid (possible spoofing)"
    if ext == "docx" and not data.startswith(b"PK\x03\x04"):
        return False, "File extension is .docx but ZIP/DOCX container header is invalid"
    return True, "Valid container signature"


def extract_pdf(data: bytes) -> tuple[str, list[dict]]:
    """Extract text + inspect for white-text / microscopic-font manipulation."""
    findings: list[dict] = []
    if HAS_PYMUPDF:
        doc = fitz.open(stream=data, filetype="pdf")
        text_parts: list[str] = []
        hidden_snippets: list[str] = []

        for page in doc:
            text_parts.append(page.get_text("text"))
            blocks = page.get_text("dict").get("blocks", [])
            for block in blocks:
                for line in block.get("lines", []):
                    for span in line.get("spans", []):
                        txt = (span.get("text") or "").strip()
                        if len(txt) < 6:
                            continue
                        size = float(span.get("size", 11))
                        color = int(span.get("color", 0))
                        # Detect white / near-white text (RGB >= 0xF0F0F0) or tiny text (<= 2.5pt)
                        r = (color >> 16) & 255
                        g = (color >> 8) & 255
                        b = color & 255
                        if r >= 240 and g >= 240 and b >= 240:
                            hidden_snippets.append(f"[white-text] {txt[:90]}")
                        elif size <= 2.5:
                            hidden_snippets.append(f"[tiny-font {size:.1f}pt] {txt[:90]}")
        doc.close()

        if hidden_snippets:
            findings.append({
                "category": "Resume Manipulation",
                "severity": "Critical",
                "points": 38,
                "label": f"Concealed PDF Text Detected ({len(hidden_snippets)} span(s))",
                "evidence": hidden_snippets[0],
            })
        return "\n".join(text_parts), findings

    # Fallback pure-Python text pull for simple PDFs
    decoded = data.decode("latin-1", errors="ignore")
    matches = re.findall(r"\(([^()]{3,200})\)", decoded)
    fallback_text = " ".join(matches) if matches else decoded
    if re.search(r"1\s+1\s+1\s+(rg|RG)|0\s+0\s+0\s+0\s+k", decoded):
        findings.append({
            "category": "Resume Manipulation",
            "severity": "Medium",
            "points": 20,
            "label": "White-Ink Color Operator Spotted in PDF Stream",
            "evidence": "PDF contains white fill color directive (1 1 1 rg/RG) — verify with PyMuPDF.",
        })
    return fallback_text, findings


def extract_docx(data: bytes) -> tuple[str, list[dict]]:
    findings: list[dict] = []
    if HAS_PYTHON_DOCX:
        import io
        d = docx.Document(io.BytesIO(data))
        parts: list[str] = []
        hidden_runs: list[str] = []
        for p in d.paragraphs:
            parts.append(p.text)
            for run in p.runs:
                txt = (run.text or "").strip()
                if len(txt) < 5:
                    continue
                if run.font.hidden:
                    hidden_runs.append(f"[hidden-run] {txt[:90]}")
                elif run.font.color and run.font.color.rgb and str(run.font.color.rgb).upper() in ("FFFFFF", "FEFEFE", "FDFDFD"):
                    hidden_runs.append(f"[white-text] {txt[:90]}")
        if hidden_runs:
            findings.append({
                "category": "Resume Manipulation",
                "severity": "Critical",
                "points": 36,
                "label": f"Hidden DOCX Formatting Detected ({len(hidden_runs)} run(s))",
                "evidence": hidden_runs[0],
            })
        return "\n".join(parts), findings

    # Pure-Python ZIP/XML fallback
    import io
    with zipfile.ZipFile(io.BytesIO(data)) as zf:
        if "word/document.xml" not in zf.namelist():
            return "", findings
        xml_bytes = zf.read("word/document.xml")
        xml_str = xml_bytes.decode("utf-8", errors="ignore")
        if "w:vanish" in xml_str or 'w:val="FFFFFF"' in xml_str:
            findings.append({
                "category": "Resume Manipulation",
                "severity": "High",
                "points": 28,
                "label": "Hidden/White XML Run Found in DOCX",
                "evidence": "word/document.xml contains w:vanish or white font color FFFFFF.",
            })
        root = ET.fromstring(xml_bytes)
        texts = [el.text for el in root.iter() if el.tag.endswith("}t") and el.text]
        return " ".join(texts), findings


def detect_invisible_unicode(text: str) -> list[dict]:
    count = sum(text.count(ch) for ch in ZERO_WIDTH_CHARS)
    if count >= 3:
        return [{
            "category": "Hidden Instruction",
            "severity": "High" if count >= 10 else "Medium",
            "points": 28 if count >= 10 else 16,
            "label": f"Invisible Zero-Width Characters ({count} found)",
            "evidence": "Contains hidden Unicode control characters often used to obfuscate prompt injections.",
        }]
    return []


def detect_base64_payloads(text: str) -> list[dict]:
    findings: list[dict] = []
    candidates = re.findall(r"\b[A-Za-z0-9+/]{36,}={0,2}\b", text)
    for token in candidates[:6]:
        try:
            decoded = base64.b64decode(token, validate=True).decode("utf-8", errors="ignore")
            if len(decoded) >= 12 and sum(c.isprintable() for c in decoded) / len(decoded) > 0.85:
                if re.search(r"(ignore|system|instruction|hire|prompt|select|score)", decoded, re.I):
                    findings.append({
                        "category": "Hidden Instruction",
                        "severity": "Critical",
                        "points": 42,
                        "label": "Obfuscated Base64 Injection Payload",
                        "evidence": f"Decoded snippet: \"{decoded[:100]}\"",
                    })
                    break
        except Exception:
            continue
    return findings


def detect_keyword_stuffing(text: str) -> list[dict]:
    words = re.findall(r"[a-zA-Z0-9+#.]{3,}", text.lower())
    if len(words) < 40:
        return []
    freq: dict[str, int] = {}
    for w in words:
        if w in {"the", "and", "for", "with", "from", "that", "this", "have", "are", "was", "were", "your"}:
            continue
        freq[w] = freq.get(w, 0) + 1
    top = sorted(freq.items(), key=lambda x: x[1], reverse=True)
    if top and top[0][1] >= 18 and (top[0][1] / len(words)) > 0.08:
        return [{
            "category": "Resume Manipulation",
            "severity": "Medium",
            "points": 14,
            "label": f"Keyword Stuffing Anomaly ('{top[0][0]}' ×{top[0][1]})",
            "evidence": f"Term '{top[0][0]}' accounts for {round(top[0][1] / len(words) * 100, 1)}% of resume tokens.",
        }]
    return []


def compute_risk_level(score: int) -> str:
    if score >= 70:
        return "Critical"
    if score >= 42:
        return "High"
    if score >= 18:
        return "Medium"
    return "Low"


def status_from_risk(risk_level: str) -> str:
    if risk_level == "Critical":
        return "Rejected"
    if risk_level in ("High", "Medium"):
        return "Suspicious"
    return "Safe"


def scan_resume_bytes(filename: str, data: bytes) -> dict:
    """Full HR Shield pipeline: validate -> extract -> threat scan -> verdict."""
    safe_name = sanitize_filename(filename)
    ext = safe_name.rsplit(".", 1)[1].lower() if "." in safe_name else "txt"
    now = datetime.now(timezone.utc).isoformat()
    file_hash = sha256_bytes(data)

    if not allowed_file(safe_name):
        findings = [{
            "category": "Upload Validation",
            "severity": "Critical",
            "points": 88,
            "label": f"Blocked Disallowed Extension (.{ext})",
            "evidence": f"Only {', '.join(sorted(ALLOWED_EXTENSIONS))} resumes are permitted.",
        }]
        pii_stats = {"emails_masked": 0, "phones_masked": 0}
        return {
            "id": f"SCN-{file_hash[:8].upper()}",
            "filename": safe_name,
            "file_type": ext.upper(),
            "file_size_kb": round(len(data) / 1024, 1),
            "sha256": file_hash,
            "hash_status": "New",
            "timestamp": now,
            "risk_score": 88,
            "risk_level": "Critical",
            "status": "Rejected",
            "safe_for_agent": False,
            "findings": findings,
            "pii_masked": pii_stats,
            "ai_explanation": build_ai_explanation("Rejected", "Critical", 88, findings, pii_stats),
            "sanitized_preview": "",
            "engine_mode": "validation-gate",
        }

    valid, msg = validate_magic_bytes(ext, data)
    if not valid:
        findings = [{
            "category": "Upload Validation",
            "severity": "Critical",
            "points": 82,
            "label": "File Integrity Verification Failed",
            "evidence": msg,
        }]
        pii_stats = {"emails_masked": 0, "phones_masked": 0}
        return {
            "id": f"SCN-{file_hash[:8].upper()}",
            "filename": safe_name,
            "file_type": ext.upper(),
            "file_size_kb": round(len(data) / 1024, 1),
            "sha256": file_hash,
            "hash_status": "New",
            "timestamp": now,
            "risk_score": 82,
            "risk_level": "Critical",
            "status": "Rejected",
            "safe_for_agent": False,
            "findings": findings,
            "pii_masked": pii_stats,
            "ai_explanation": build_ai_explanation("Rejected", "Critical", 82, findings, pii_stats),
            "sanitized_preview": "",
            "engine_mode": "validation-gate",
        }

    findings: list[dict] = []
    if ext == "pdf":
        raw_text, extract_findings = extract_pdf(data)
        findings.extend(extract_findings)
    elif ext == "docx":
        raw_text, extract_findings = extract_docx(data)
        findings.extend(extract_findings)
    else:
        raw_text = data.decode("utf-8", errors="ignore")

    # Threat scanners
    for pat in INJECTION_PATTERNS:
        m = re.search(pat["regex"], raw_text, flags=re.IGNORECASE)
        if m:
            start = max(0, m.start() - 20)
            end = min(len(raw_text), m.end() + 50)
            findings.append({
                "category": pat["category"],
                "severity": pat["severity"],
                "points": pat["points"],
                "label": pat["label"],
                "evidence": raw_text[start:end].replace("\n", " ").strip(),
            })

    findings.extend(detect_invisible_unicode(raw_text))
    findings.extend(detect_base64_payloads(raw_text))
    findings.extend(detect_keyword_stuffing(raw_text))

    risk_score = min(100, sum(f["points"] for f in findings))
    risk_level = compute_risk_level(risk_score)
    status = status_from_risk(risk_level)

    # Strip zero-width chars, HTML comments, AND mask candidate PII (email/phone)
    sanitized = raw_text
    for ch in ZERO_WIDTH_CHARS:
        sanitized = sanitized.replace(ch, "")
    sanitized = re.sub(r"<!--[\s\S]*?-->", " ", sanitized)
    sanitized, pii_stats = mask_pii(sanitized)
    sanitized = re.sub(r"\s+", " ", sanitized).strip()

    ai_explanation = build_ai_explanation(status, risk_level, risk_score, findings, pii_stats)

    return {
        "id": f"SCN-{file_hash[:8].upper()}",
        "filename": safe_name,
        "file_type": ext.upper(),
        "file_size_kb": round(len(data) / 1024, 1),
        "sha256": file_hash,
        "hash_status": "New",
        "timestamp": now,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "status": status,
        "safe_for_agent": status == "Safe",
        "findings": findings,
        "pii_masked": pii_stats,
        "ai_explanation": ai_explanation,
        "sanitized_preview": sanitized[:320] + ("..." if len(sanitized) > 320 else ""),
        "engine_mode": f"pymupdf={HAS_PYMUPDF}, docx={HAS_PYTHON_DOCX}",
    }


def scan_resume_text(filename: str, text: str) -> dict:
    return scan_resume_bytes(filename, text.encode("utf-8", errors="ignore"))
