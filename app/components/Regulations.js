"use client";
import { useState, useEffect } from "react";

const severityColors = {
  high: { bg: "#ffebee", color: "#c62828", border: "#ef9a9a", icon: "🔴" },
  medium: { bg: "#fff3e0", color: "#e65100", border: "#ffcc80", icon: "🟡" },
  low: { bg: "#e8f5e9", color: "#2e7d32", border: "#a5d6a7", icon: "🟢" },
};

const categoryIcons = {
  GST: "🧾",
  "Income Tax": "💰",
  "Digital Payments": "📱",
  MSME: "🏭",
  Credit: "🏦",
};

export default function Regulations() {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [categories, setCategories] = useState([]);
  const [lastChecked, setLastChecked] = useState(null);
  const [nextCheck, setNextCheck] = useState(null);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRegulations() {
      try {
        const params = new URLSearchParams();
        if (filter !== "all") params.set("category", filter);
        if (severityFilter !== "all") params.set("severity", severityFilter);

        const res = await fetch(`/api/regulations?${params.toString()}`, { signal: controller.signal });
        const data = await res.json();
        if (!controller.signal.aborted && data.success) {
          setUpdates(data.data.updates);
          setCategories(data.data.categories);
          setLastChecked(data.data.last_checked);
          setNextCheck(data.data.next_check);
        }
      } catch (err) {
        if (!controller.signal.aborted) console.error("Failed to fetch regulations:", err);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    fetchRegulations();
    return () => controller.abort();
  }, [filter, severityFilter]);

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };

  const daysAgo = (dateStr) => {
    const diff = Math.floor((new Date() - new Date(dateStr)) / (1000 * 60 * 60 * 24));
    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";
    if (diff < 30) return `${diff} days ago`;
    if (diff < 365) return `${Math.floor(diff / 30)} months ago`;
    return `${Math.floor(diff / 365)} years ago`;
  };

  const highCount = updates.filter(u => u.severity === "high").length;

  return (
    <div>
      {/* Status Banner */}
      <div className="card animate-in" style={{ marginBottom: 20, background: "linear-gradient(135deg, #002970 0%, #003a8c 100%)", border: "none", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(0,186,242,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>📋</div>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Financial Regulation Monitor</h3>
              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.7)" }}>
                Tracking changes in GST, Income Tax, MSME policies & more
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#00BAF2" }}>{updates.length}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>Updates</div>
            </div>
            {highCount > 0 && (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 800, color: "#ef4444" }}>{highCount}</div>
                <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", fontWeight: 500 }}>High Priority</div>
              </div>
            )}
            <div style={{ textAlign: "center", padding: "8px 14px", background: "rgba(0,186,242,0.15)", borderRadius: 10 }}>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginBottom: 2 }}>Last Checked</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: "#00BAF2" }}>
                {lastChecked ? formatDate(lastChecked) : "—"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginRight: 4 }}>Category:</span>
        {["all", ...categories].map(cat => (
          <button key={cat} onClick={() => {
            if (filter === cat) return;
            setLoading(true);
            setFilter(cat);
          }}
            style={{
              padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600,
              border: `1px solid ${filter === cat ? "var(--paytm-blue)" : "var(--border)"}`,
              background: filter === cat ? "rgba(0,186,242,0.1)" : "#fff",
              color: filter === cat ? "var(--paytm-blue)" : "var(--text-secondary)",
              cursor: "pointer", transition: "all 0.2s ease",
            }}>
            {cat === "all" ? "All" : `${categoryIcons[cat] || "📄"} ${cat}`}
          </button>
        ))}

        <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginLeft: 12, marginRight: 4 }}>Priority:</span>
        {["all", "high", "medium", "low"].map(sev => (
          <button key={sev} onClick={() => {
            if (severityFilter === sev) return;
            setLoading(true);
            setSeverityFilter(sev);
          }}
            style={{
              padding: "5px 12px", borderRadius: 20, fontSize: 11, fontWeight: 600,
              border: `1px solid ${severityFilter === sev ? (sev === "all" ? "var(--paytm-blue)" : severityColors[sev]?.border) : "var(--border)"}`,
              background: severityFilter === sev ? (sev === "all" ? "rgba(0,186,242,0.1)" : severityColors[sev]?.bg) : "#fff",
              color: severityFilter === sev ? (sev === "all" ? "var(--paytm-blue)" : severityColors[sev]?.color) : "var(--text-secondary)",
              cursor: "pointer", transition: "all 0.2s ease", textTransform: "capitalize",
            }}>
            {sev === "all" ? "All" : `${severityColors[sev]?.icon} ${sev}`}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
          <div className="spinner" />
        </div>
      )}

      {/* Updates list */}
      {!loading && updates.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "var(--paytm-navy)", marginBottom: 6 }}>No updates found</h3>
          <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Try adjusting your filters to see regulation updates.</p>
        </div>
      )}

      {!loading && updates.map((update, i) => {
        const sev = severityColors[update.severity];
        const isExpanded = expanded === update.id;
        return (
          <div key={update.id} className={`card animate-in delay-${Math.min(i + 1, 4)}`}
            onClick={() => setExpanded(isExpanded ? null : update.id)}
            style={{
              marginBottom: 12, cursor: "pointer",
              borderLeft: `4px solid ${sev.color}`,
              transition: "all 0.25s ease",
              transform: isExpanded ? "scale(1.005)" : "scale(1)",
            }}>
            {/* Header Row */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 16 }}>{categoryIcons[update.category] || "📄"}</span>
                  <h4 style={{ fontSize: 14, fontWeight: 700, color: "var(--paytm-navy)", lineHeight: 1.3 }}>
                    {update.title}
                  </h4>
                </div>
                <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                  <span className={`tag tag-${update.severity === "high" ? "danger" : update.severity === "medium" ? "warning" : "success"}`}>
                    {sev.icon} {update.severity.toUpperCase()}
                  </span>
                  <span className="tag tag-info">{update.category}</span>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                    📅 {formatDate(update.date)} · {daysAgo(update.date)}
                  </span>
                </div>
              </div>
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: "var(--bg-surface)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, color: "var(--text-muted)", flexShrink: 0,
                transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                transition: "transform 0.25s ease",
              }}>▼</div>
            </div>

            {/* Summary */}
            <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6, marginTop: 10 }}>
              {update.summary}
            </p>

            {/* Expanded Details */}
            {isExpanded && (
              <div style={{
                marginTop: 14, padding: 16, background: "var(--bg-surface)", borderRadius: 10,
                animation: "fadeIn 0.25s ease",
              }}>
                {/* Impact */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--paytm-navy)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>
                    📊 Impact on Your Business
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{update.impact}</p>
                </div>

                {/* Action Required */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "var(--paytm-navy)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 }}>
                    ✅ Action Required
                  </div>
                  <p style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.6 }}>{update.action_required}</p>
                </div>

                {/* Source & Link */}
                <div style={{ display: "flex", gap: 10, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                  <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Source: {update.source}</span>
                  <a href={update.url} target="_blank" rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
                      background: "var(--paytm-blue)", color: "#fff", textDecoration: "none",
                      display: "inline-flex", alignItems: "center", gap: 4,
                      transition: "all 0.2s ease",
                    }}>
                    🔗 Visit Official Portal
                  </a>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* Disclaimer */}
      <div className="disclaimer" style={{ marginTop: 20 }}>
        <span>⚠️</span>
        <span>
          Regulation updates are curated from official government sources (CBIC, CBDT, RBI, MoF). Always verify with official portals before taking action.
          Updates are checked periodically — next check on {nextCheck ? formatDate(nextCheck) : "1st of next month"}.
        </span>
      </div>
    </div>
  );
}
