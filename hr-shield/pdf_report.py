"""
Zero-dependency pure-Python PDF generator for HR Shield Security Reports.
Produces a clean, standards-compliant PDF 1.4 document readable in any browser / Acrobat.
"""


def _pdf_escape(text: str) -> str:
    safe = text.encode("latin-1", errors="replace").decode("latin-1")
    return safe.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")


def generate_security_report_pdf(scans: list[dict], access_logs: list[dict], role_label: str, generated_at: str) -> bytes:
    lines: list[tuple[str, int, str]] = []  # (font_key, size, text)
    lines.append(("F2", 16, "HR SHIELD SENTINEL - SECURITY AUDIT REPORT"))
    lines.append(("F1", 9, f"Generated: {generated_at}  |  Exported by: {role_label}"))
    lines.append(("F1", 9, "-" * 92))

    total = len(scans)
    safe = sum(1 for s in scans if s["status"] == "Safe")
    suspicious = sum(1 for s in scans if s["status"] == "Suspicious")
    rejected = sum(1 for s in scans if s["status"] == "Rejected")
    emails = sum(s.get("pii_masked", {}).get("emails_masked", 0) for s in scans)
    phones = sum(s.get("pii_masked", {}).get("phones_masked", 0) for s in scans)

    lines.append(("F2", 11, "1. EXECUTIVE SUMMARY"))
    lines.append(("F1", 9, f"Total Resumes Scanned: {total}   |   Safe: {safe}   |   Suspicious: {suspicious}   |   Rejected: {rejected}"))
    lines.append(("F1", 9, f"Privacy Shield Redactions: {emails} email(s), {phones} phone number(s) masked"))
    lines.append(("F1", 9, ""))

    lines.append(("F2", 11, "2. RESUME SCAN & THREAT HISTORY"))
    for s in scans[:18]:
        status_line = (
            f"[{s['id']}] {s['filename'][:30]} | {s['status']} | {s['risk_level']} ({s['risk_score']}/100) | Hash: {s.get('hash_status', 'Unique')}"
        )
        lines.append(("F2", 8, status_line))
        expl = (s.get("ai_explanation") or "No threat detected.")[:108]
        lines.append(("F1", 8, f"    {expl}"))

    lines.append(("F1", 9, ""))
    lines.append(("F2", 11, "3. RECENT ACCESS & RBAC AUDIT LOGS"))
    for l in access_logs[:10]:
        lines.append(("F1", 8, f"[{l['id']}] {l['event_type']} ({l['severity']}) - {l['actor']} - {l['detail'][:65]}"))

    # Build PDF content stream (single page fits crisp summary + up to 18 scans + 10 logs)
    y = 760
    stream_parts = ["BT"]
    for font_key, size, text in lines:
        if y < 42:
            break
        stream_parts.append(f"/{font_key} {size} Tf")
        stream_parts.append(f"1 0 0 1 40 {y} Tm")
        stream_parts.append(f"({_pdf_escape(text)}) Tj")
        y -= size + (5 if size >= 11 else 3.8)
    stream_parts.append("ET")
    content_bytes = "\n".join(stream_parts).encode("latin-1", errors="replace")

    objects = []
    objects.append(b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    objects.append(b"2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n")
    objects.append(
        b"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        b"/Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n"
    )
    objects.append(b"4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n")
    objects.append(b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n")
    objects.append(
        f"6 0 obj\n<< /Length {len(content_bytes)} >>\nstream\n".encode("ascii")
        + content_bytes
        + b"\nendstream\nendobj\n"
    )

    out = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for obj in objects:
        offsets.append(len(out))
        out.extend(obj)
    xref_pos = len(out)
    out.extend(f"xref\n0 {len(offsets)}\n".encode("ascii"))
    out.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        out.extend(f"{off:010d} 00000 n \n".encode("ascii"))
    out.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_pos}\n%%EOF\n".encode("ascii")
    )
    return bytes(out)
