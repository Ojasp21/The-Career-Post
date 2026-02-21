import { useEffect } from "react";
import { Job } from "../page";

function formatSalary(min?: number, max?: number) {
  if (!min && !max) return "Not Disclosed";
  const fmt = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(0)},000` : `$${n}`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

function tagClass(type: string) {
  const t = type?.toLowerCase();
  if (t?.includes("full")) return "full-time";
  if (t?.includes("part")) return "part-time";
  if (t?.includes("contract")) return "contract";
  if (t?.includes("remote")) return "remote";
  if (t?.includes("intern")) return "internship";
  return "";
}

export default function JobModal({ job, onClose }: { job: Job; onClose: () => void }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-paper">

        {/* Modal masthead */}
        <div style={{ borderBottom: "3px double var(--rule)", padding: "1.25rem 1.5rem 1rem", position: "sticky", top: 0, background: "var(--paper)", zIndex: 10 }}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="section-label mb-1">Position Available</div>
              <h2 className="headline headline-lg" style={{ fontSize: "clamp(1.4rem, 3vw, 2rem)", lineHeight: 1.08 }}>
                {job.title}
              </h2>
              <div className="deck" style={{ fontSize: "0.9rem", marginTop: "0.25rem" }}>
                {job.company}{job.location ? ` — ${job.location}` : ""}
              </div>
            </div>
            <button onClick={onClose} style={{ color: "var(--faint)", background: "none", border: "1px solid var(--faint)", cursor: "pointer", padding: "4px 8px", fontFamily: "'Libre Baskerville', serif", fontSize: "0.65rem", letterSpacing: "0.08em", textTransform: "uppercase", flexShrink: 0, marginTop: "4px" }}>
              Close ✕
            </button>
          </div>
        </div>

        <div style={{ padding: "1.5rem" }}>

          {/* Meta row */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", alignItems: "center", marginBottom: "1.25rem", paddingBottom: "1rem", borderBottom: "1px solid var(--rule)" }}>
            {job.job_type && <span className={`job-tag ${tagClass(job.job_type)}`}>{job.job_type}</span>}
            {job.country && (
              <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.65rem", letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--muted)" }}>
                📍 {job.country}
              </span>
            )}
            {job.posted_date && (
              <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.65rem", letterSpacing: "0.08em", color: "var(--faint)" }}>
                Published {new Date(job.posted_date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
              </span>
            )}
          </div>

          {/* Key details — newspaper column */}
          <div className="newspaper-grid-2" style={{ gap: "0", marginBottom: "1.5rem" }}>
            <DetailItem label="Compensation" value={formatSalary(job.salary_min, job.salary_max)} />
            <DetailItem label="Experience Required"
              value={job.experience_min != null ? `${job.experience_min}–${job.experience_max ?? "∞"} Years` : "Open"} />
            <DetailItem label="Employment Type" value={job.job_type || "—"} />
            <DetailItem label="Company Size" value={job.company_size ? `${job.company_size.toLocaleString()} Employees` : "—"} />
          </div>

          {/* Skills */}
          {job.skills?.length > 0 && (
            <div style={{ marginBottom: "1.5rem", paddingBottom: "1.25rem", borderBottom: "1px solid var(--rule)" }}>
              <div className="section-label mb-2">Required Skills</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {job.skills.map(s => (
                  <span key={s} style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.65rem", letterSpacing: "0.1em",
                    textTransform: "uppercase", border: "1px solid var(--rule)", color: "var(--ink)", padding: "3px 8px" }}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {job.description && (
            <Section label="About This Role" content={job.description} />
          )}

          {/* Responsibilities */}
          {job.responsibilities && (
            <Section label="Responsibilities" content={job.responsibilities} />
          )}

          {/* Benefits */}
          {job.benefits && (
            <Section label="Benefits & Perks" content={job.benefits} />
          )}
        </div>

        {/* Apply footer */}
        <div style={{ position: "sticky", bottom: 0, background: "var(--paper)", borderTop: "3px double var(--rule)", padding: "1rem 1.5rem", display: "flex", gap: "12px", alignItems: "center" }}>
          <button style={{ flex: 1, background: "var(--ink)", color: "var(--paper)", fontFamily: "'Libre Baskerville', serif",
            fontSize: "0.75rem", letterSpacing: "0.15em", textTransform: "uppercase", border: "none", padding: "13px 24px", cursor: "pointer" }}>
            Submit Application
          </button>
          <button onClick={onClose} style={{ background: "transparent", color: "var(--muted)", fontFamily: "'Libre Baskerville', serif",
            fontSize: "0.7rem", letterSpacing: "0.1em", textTransform: "uppercase", border: "1px solid var(--rule)", padding: "12px 20px", cursor: "pointer" }}>
            Save for Later
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--paper-dark)", borderRight: "1px solid var(--paper-dark)" }}>
      <div className="section-label" style={{ marginBottom: "3px" }}>{label}</div>
      <div style={{ fontFamily: "'IM Fell English', serif", fontSize: "0.9rem", color: "var(--ink)" }}>{value}</div>
    </div>
  );
}

function Section({ label, content }: { label: string; content: string }) {
  return (
    <div style={{ marginBottom: "1.5rem", paddingBottom: "1.25rem", borderBottom: "1px solid var(--rule)" }}>
      <div className="section-label mb-2">{label}</div>
      <p className="body-text" style={{ whiteSpace: "pre-wrap" }}>{content}</p>
    </div>
  );
}