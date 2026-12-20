let STATE = null;
let ACTIVE_ROLE = "admin";
let SEARCH_QUERY = "";

const $ = (id) => document.getElementById(id);

function showToast(msg, isError = false) {
  const t = $("toast");
  t.textContent = msg;
  t.style.borderColor = isError ? "rgba(244,63,94,0.7)" : "rgba(99,125,255,0.5)";
  t.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => t.classList.remove("show"), 3200);
}

function updateClock() {
  const now = new Date();
  $("opsClock").textContent = now.toLocaleTimeString("en-IN", { hour12: true });
}
setInterval(updateClock, 1000);
updateClock();

function switchView(name) {
  document.querySelectorAll(".rail-btn[data-view]").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === name);
  });
  document.querySelectorAll(".view").forEach((v) => {
    v.classList.toggle("active", v.id === `view-${name}`);
  });
}

function riskBadgeClass(level) {
  if (level === "Critical") return "rose";
  if (level === "High") return "amber";
  if (level === "Medium") return "blue";
  return "green";
}

function statusBadgeClass(status) {
  if (status === "Rejected") return "rose";
  if (status === "Suspicious") return "amber";
  return "green";
}

function renderDonut(containerId, slices, centerTop, centerSub) {
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const r = 52;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  const circles = slices
    .filter((s) => s.value > 0)
    .map((s) => {
      const len = (s.value / total) * circ;
      const svg = `<circle cx="70" cy="70" r="${r}" fill="none" stroke="${s.color}" stroke-width="14"
        stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" stroke-linecap="butt" />`;
      offset += len;
      return svg;
    })
    .join("");

  $(containerId).innerHTML = `
    <svg viewBox="0 0 140 140" width="144" height="144">
      <circle cx="70" cy="70" r="${r}" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="14"/>
      <g transform="rotate(-90 70 70)">${circles}</g>
      <text x="70" y="68" text-anchor="middle" fill="#eef2ff" font-size="22" font-weight="800">${centerTop}</text>
      <text x="70" y="84" text-anchor="middle" fill="#8b98c2" font-size="9" font-weight="700" letter-spacing="1">${centerSub}</text>
    </svg>`;
}

function renderBars(containerId, entries) {
  const colors = ["#3b82f6", "#6366f1", "#ec4899", "#f43f5e"];
  const maxVal = Math.max(1, ...entries.map((e) => e.value));
  $(containerId).innerHTML = entries
    .map((e, idx) => {
      const h = Math.max(8, Math.round((e.value / maxVal) * 115));
      return `
        <div class="bar-col">
          <div class="bar-count">${e.value}</div>
          <div class="bar-fill" style="height:${h}px;background:linear-gradient(180deg, ${colors[idx % colors.length]}, rgba(59,130,246,0.35))"></div>
          <div class="bar-name">${e.label}</div>
        </div>`;
    })
    .join("");
}

function renderTrend(series) {
  const w = 680;
  const h = 195;
  const padX = 32;
  const padY = 20;
  const vals = series.map((s) => s.safe + s.high * 2 + s.critical * 3);
  const maxV = Math.max(10, ...vals);
  const stepX = (w - padX * 2) / Math.max(1, series.length - 1);

  const pts = series.map((s, i) => ({
    x: padX + i * stepX,
    y: h - padY - ((s.safe + s.high * 2 + s.critical * 3) / maxV) * (h - padY * 2),
    label: s.label,
  }));

  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${h - padY} L ${pts[0].x} ${h - padY} Z`;

  $("trendChart").innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="none">
      <defs>
        <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.02" />
        </linearGradient>
      </defs>
      ${[0, 1, 2, 3].map((g) => {
        const y = padY + ((h - padY * 2) / 3) * g;
        return `<line x1="${padX}" y1="${y}" x2="${w - padX}" y2="${y}" stroke="rgba(255,255,255,0.06)" />`;
      }).join("")}
      <path d="${areaPath}" fill="url(#trendGrad)" />
      <path d="${linePath}" fill="none" stroke="#60a5fa" stroke-width="2.5" />
      ${pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#93c5fd" />`).join("")}
      ${pts.map((p) => `<text x="${p.x}" y="${h - 4}" text-anchor="middle" fill="#8b98c2" font-size="10">${p.label}</text>`).join("")}
    </svg>`;
}

function renderAll(data) {
  STATE = data;

  // Global Gauge
  const score = data.global_risk_score;
  const arc = $("globalGaugeArc");
  const circ = 163.36;
  arc.style.strokeDashoffset = String(circ - (score / 100) * circ);
  arc.style.stroke = score >= 65 ? "#f43f5e" : score >= 35 ? "#f59e0b" : "#10b981";
  $("globalRiskScore").textContent = score;
  const lbl = $("globalRiskLabel");
  lbl.textContent = data.global_risk_label;
  lbl.style.color = score >= 65 ? "#fb7185" : score >= 35 ? "#fbbf24" : "#34d399";

  $("adapterAuthMode").textContent = data.adapter.firebase_connected ? "FIREBASE LIVE" : "DEMO RBAC";
  $("chipBlocked").textContent = data.scanner.rejected;
  $("chipSuspicious").textContent = data.scanner.suspicious;
  $("chipAuthFail").textContent = data.access_security.failed_logins;
  const totalPii = (data.privacy?.emails_masked || 0) + (data.privacy?.phones_masked || 0);
  $("chipPii").textContent = `${totalPii} PII MASKED`;

  // Real-time Threat Alerts Bell
  const alerts = data.alerts || [];
  $("alertCount").textContent = alerts.length;
  $("alertDropCount").textContent = `${alerts.length} LIVE`;
  $("alertList").innerHTML = alerts.length
    ? alerts
        .map(
          (a) => `
          <div class="alert-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:3px">
              <strong>${a.title}</strong>
              <span class="badge ${riskBadgeClass(a.severity)}">${a.severity}</span>
            </div>
            <p>${a.message}</p>
          </div>`
        )
        .join("")
    : `<div class="alert-item"><p>No active alerts.</p></div>`;

  const totalThreats = Object.values(data.vector_breakdown).reduce((a, b) => a + b, 0);
  $("kpiTotal").textContent = data.scanner.total;
  $("kpiSafe").textContent = data.scanner.safe;
  $("kpiSuspicious").textContent = data.scanner.suspicious;
  $("kpiRejected").textContent = data.scanner.rejected;
  $("kpiThreats").textContent = totalThreats;
  $("kpiFailedLogins").textContent = data.access_security.failed_logins;
  $("kpiUnauth").textContent = data.access_security.unauthorized_attempts;

  renderDonut(
    "verdictDonut",
    [
      { color: "#10b981", value: data.scanner.safe },
      { color: "#f59e0b", value: data.scanner.suspicious },
      { color: "#f43f5e", value: data.scanner.rejected },
    ],
    data.scanner.total,
    "SCANNED"
  );

  renderBars("vectorBarChart", [
    { label: "Prompt\nInject", value: data.vector_breakdown["Prompt Injection"] || 0 },
    { label: "Hidden\nInstruct", value: data.vector_breakdown["Hidden Instruction"] || 0 },
    { label: "Resume\nManip", value: data.vector_breakdown["Resume Manipulation"] || 0 },
    { label: "Upload\nGate", value: data.vector_breakdown["Upload Validation"] || 0 },
  ]);

  renderDonut(
    "riskDonut",
    [
      { color: "#10b981", value: data.risk_breakdown.Low || 0 },
      { color: "#3b82f6", value: data.risk_breakdown.Medium || 0 },
      { color: "#f59e0b", value: data.risk_breakdown.High || 0 },
      { color: "#f43f5e", value: data.risk_breakdown.Critical || 0 },
    ],
    totalThreats,
    "SIGNALS"
  );

  const healthModules = [
    { name: "Flask Security API", pct: 99, status: "ONLINE", color: "#10b981" },
    { name: "Prompt Injection Firewall", pct: 96, status: "ARMED", color: "#3b82f6" },
    { name: `PyMuPDF Parser (${data.engines.pymupdf ? "Native" : "Fallback"})`, pct: data.engines.pymupdf ? 100 : 78, status: data.engines.pymupdf ? "ACTIVE" : "FALLBACK", color: data.engines.pymupdf ? "#10b981" : "#f59e0b" },
    { name: `DOCX Inspector (${data.engines.python_docx ? "Native" : "Fallback"})`, pct: data.engines.python_docx ? 100 : 80, status: data.engines.python_docx ? "ACTIVE" : "FALLBACK", color: data.engines.python_docx ? "#10b981" : "#f59e0b" },
    { name: `Firebase Auth & DB`, pct: data.adapter.firebase_connected ? 100 : 86, status: data.adapter.firebase_connected ? "SYNCED" : "LOCAL AUDIT", color: "#a855f7" },
  ];
  $("healthList").innerHTML = healthModules
    .map(
      (m) => `
      <div class="health-item">
        <div class="health-top">
          <span>${m.name}</span>
          <span style="color:${m.color};font-size:10px">${m.status}</span>
        </div>
        <div class="health-bar"><span style="width:${m.pct}%;background:${m.color}"></span></div>
      </div>`
    )
    .join("");

  renderTrend(data.trend_series);

  // Filter helper
  const q = SEARCH_QUERY.toLowerCase();
  const filteredScans = data.scans.filter(
    (s) =>
      !q ||
      s.filename.toLowerCase().includes(q) ||
      s.status.toLowerCase().includes(q) ||
      s.risk_level.toLowerCase().includes(q) ||
      s.findings.some((f) => f.label.toLowerCase().includes(q))
  );

  $("scanCountLabel").textContent = `${filteredScans.length} FILES`;
  $("scansTableBody").innerHTML = filteredScans
    .map((s) => {
      const hashCls = s.hash_status === "Modified" ? "rose" : s.hash_status === "Duplicate" ? "amber" : "green";
      const piiTotal = (s.pii_masked?.emails_masked || 0) + (s.pii_masked?.phones_masked || 0);
      return `
      <tr>
        <td style="font-family:monospace;color:#93c5fd">${s.id}</td>
        <td><strong>${s.filename}</strong><br><span style="font-size:10px;color:#8b98c2">${s.file_type} • ${s.file_size_kb} KB</span></td>
        <td>
          <span style="font-family:monospace;font-size:10px;color:#cbd5e1">${(s.sha256 || "").slice(0, 10)}</span><br>
          <span class="badge ${hashCls}">${(s.hash_status || "Unique").toUpperCase()}</span>
        </td>
        <td><span class="badge ${riskBadgeClass(s.risk_level)}">${s.risk_level} (${s.risk_score})</span></td>
        <td><span class="badge ${statusBadgeClass(s.status)}">${s.status}</span></td>
        <td><span class="badge ${piiTotal > 0 ? "violet" : "blue"}">${piiTotal > 0 ? `${piiTotal} Redacted` : "Clean"}</span></td>
        <td>${s.safe_for_agent ? '<span class="text-emerald">✓ Approved</span>' : '<span class="text-rose">✕ Blocked</span>'}</td>
        <td style="color:#cbd5e1;font-size:11px;max-width:260px">${s.ai_explanation || "Clean — zero threats"}</td>
      </tr>`;
    })
    .join("");

  // Threat Cards
  const threats = filteredScans.filter((s) => s.findings.length > 0);
  $("threatCards").innerHTML = threats.length
    ? threats
        .map(
          (s) => `
        <div class="threat-card ${s.risk_level.toLowerCase()}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <strong style="font-size:13px">${s.filename}</strong>
            <span class="badge ${riskBadgeClass(s.risk_level)}">${s.risk_level} • ${s.risk_score}</span>
          </div>
          <div class="ai-explain-box"><strong>AI Explanation:</strong> ${s.ai_explanation || ""}</div>
          ${s.findings
            .map(
              (f) => `
            <div>
              <div style="font-size:11px;font-weight:700;color:#e2e8f0;margin-bottom:4px">⚠ ${f.category}: ${f.label}</div>
              <div class="evidence-box">${f.evidence}</div>
            </div>`
            )
            .join("")}
        </div>`
        )
        .join("")
    : `<p style="color:#8b98c2;font-size:12px">No threats match your search.</p>`;

  // Access Logs
  const logs = data.access_logs.filter(
    (l) => !q || l.actor.toLowerCase().includes(q) || l.detail.toLowerCase().includes(q) || l.event_type.toLowerCase().includes(q)
  );
  $("accessTableBody").innerHTML = logs
    .map(
      (l) => `
      <tr>
        <td style="font-family:monospace;color:#93c5fd">${l.id}</td>
        <td><strong>${l.event_type}</strong></td>
        <td><span class="badge ${riskBadgeClass(l.severity)}">${l.severity}</span></td>
        <td>${l.actor}</td>
        <td><span class="badge violet">${l.role}</span></td>
        <td style="font-family:monospace;color:#8b98c2">${l.ip}</td>
        <td style="color:#cbd5e1;font-size:11px">${l.detail}</td>
      </tr>`
    )
    .join("");

  // Reports View
  $("reportSummary").innerHTML = [
    { label: "LOW RISK", val: data.risk_breakdown.Low || 0, cls: "text-emerald" },
    { label: "MEDIUM RISK", val: data.risk_breakdown.Medium || 0, cls: "text-violet" },
    { label: "HIGH RISK", val: data.risk_breakdown.High || 0, cls: "text-amber" },
    { label: "CRITICAL RISK", val: data.risk_breakdown.Critical || 0, cls: "text-rose" },
  ]
    .map((r) => `<div class="rep-stat"><span class="mini-label">${r.label}</span><strong class="${r.cls}">${r.val}</strong></div>`)
    .join("");

  $("reportTableBody").innerHTML = filteredScans
    .map(
      (s) => `
      <tr>
        <td style="font-family:monospace;color:#93c5fd">${s.id}</td>
        <td><strong>${s.filename}</strong></td>
        <td><span class="badge ${riskBadgeClass(s.risk_level)}">${s.risk_level}</span></td>
        <td>${s.risk_score}/100</td>
        <td><span class="badge ${statusBadgeClass(s.status)}">${s.status}</span></td>
        <td style="color:#cbd5e1;font-size:11px">${s.findings[0]?.label || "No threat detected"}</td>
      </tr>`
    )
    .join("");
}

async function fetchOverview() {
  try {
    const res = await fetch("/api/overview", { headers: { "X-Demo-Role": ACTIVE_ROLE } });
    const data = await res.json();
    renderAll(data);
  } catch {
    showToast("Could not connect to Flask security engine", true);
  }
}

async function uploadFiles(files) {
  if (!files || !files.length) return;
  const fd = new FormData();
  for (const f of files) fd.append("files", f);
  const res = await fetch("/api/scan", {
    method: "POST",
    headers: { "X-Demo-Role": ACTIVE_ROLE },
    body: fd,
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || "Scan failed", true);
  const rejected = data.results.filter((r) => r.status === "Rejected").length;
  showToast(`Scanned ${data.results.length} file(s) • ${rejected} blocked by HR Shield`);
  await fetchOverview();
}

async function simulateAttack(type) {
  const res = await fetch("/api/simulate-attack", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Demo-Role": ACTIVE_ROLE },
    body: JSON.stringify({ type }),
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || "Simulation failed", true);
  $("neuralMessage").textContent = `"BLOCKED ${data.result.filename}: ${data.result.findings[0]?.label || "Anomaly detected"} (Risk ${data.result.risk_score}/100 — quarantined before LLM)."`;
  showToast(`Caught ${data.result.filename} → ${data.result.status} (${data.result.risk_level})`);
  await fetchOverview();
}

async function exportReport(format) {
  const res = await fetch(`/api/reports/export?format=${format}`, {
    headers: { "X-Demo-Role": ACTIVE_ROLE },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Access denied" }));
    showToast(err.error || "RBAC Denied", true);
    await fetchOverview();
    return;
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `hr-shield-security-report.${format}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast(`Downloaded Security Report (${format.toUpperCase()})`);
  await fetchOverview();
}

// Event Bindings
document.querySelectorAll(".rail-btn[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});
$("openScanModalBtn").addEventListener("click", () => switchView("scanner"));
$("chooseFilesBtn").addEventListener("click", () => $("resumeFileInput").click());
$("resumeFileInput").addEventListener("change", (e) => uploadFiles(e.target.files));

const dz = $("dropzone");
dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
dz.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); uploadFiles(e.dataTransfer.files); });

$("scanTextBtn").addEventListener("click", async () => {
  const text = $("pasteText").value.trim();
  const filename = $("pasteFilename").value.trim() || "Pasted_Resume.txt";
  if (!text) return showToast("Paste resume text first", true);
  const res = await fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Demo-Role": ACTIVE_ROLE },
    body: JSON.stringify({ filename, text }),
  });
  const data = await res.json();
  if (!res.ok) return showToast(data.error || "Scan error", true);
  const r = data.results[0];
  showToast(`${r.filename} → ${r.status} (${r.risk_level}, ${r.risk_score}/100)`);
  $("pasteText").value = "";
  await fetchOverview();
});

document.querySelectorAll("[data-attack]").forEach((b) => {
  b.addEventListener("click", () => simulateAttack(b.dataset.attack));
});

$("globalSearch").addEventListener("input", (e) => {
  SEARCH_QUERY = e.target.value;
  if (STATE) renderAll(STATE);
});

$("rbacRoleSelect").addEventListener("change", (e) => {
  ACTIVE_ROLE = e.target.value;
  showToast(`RBAC role switched to ${ACTIVE_ROLE.toUpperCase()}`);
});

$("btnQuickExport").addEventListener("click", () => exportReport("pdf"));
$("exportPdfBtn").addEventListener("click", () => exportReport("pdf"));
$("exportCsvBtn").addEventListener("click", () => exportReport("csv"));
$("exportJsonBtn").addEventListener("click", () => exportReport("json"));

$("alertBellBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  $("alertDropdown").classList.toggle("open");
});
document.addEventListener("click", () => $("alertDropdown").classList.remove("open"));

$("btnSimulateAuthFail").addEventListener("click", async () => {
  await fetch("/api/simulate-auth-event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "failed_login" }),
  });
  showToast("Simulated Failed Login event logged");
  await fetchOverview();
});
$("simFailedLoginBtn").addEventListener("click", () => $("btnSimulateAuthFail").click());
$("simUnauthBtn").addEventListener("click", async () => {
  await fetch("/api/simulate-auth-event", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "unauthorized" }),
  });
  showToast("Simulated RBAC Unauthorized Access event logged");
  await fetchOverview();
});

fetchOverview();
