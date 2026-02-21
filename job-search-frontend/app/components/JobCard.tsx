import { Job } from "../page";

function timeAgo(dateStr: string) {
  const d = new Date(dateStr);
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  const days = Math.floor(diff / 86400);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function formatSalary(min?: number, max?: number) {
  if (!min && !max) return null;
  const fmt = (n: number) => `$${(n / 1000).toFixed(0)}K`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `From ${fmt(min)}`;
  return `Up to ${fmt(max!)}`;
}

const TYPE_META: Record<string, { label: string; color: string; bg: string }> = {
  "full-time":  { label: "Full-Time",  color: "#6b1414", bg: "rgba(107,20,20,0.08)"  },
  "part-time":  { label: "Part-Time",  color: "#6b4c11", bg: "rgba(107,76,17,0.08)"  },
  "contract":   { label: "Contract",   color: "#1a4a2e", bg: "rgba(26,74,46,0.08)"   },
  "remote":     { label: "Remote",     color: "#1a3a5c", bg: "rgba(26,58,92,0.08)"   },
  "internship": { label: "Internship", color: "#4a1a5c", bg: "rgba(74,26,92,0.08)"   },
  "temporary":  { label: "Temporary",  color: "#5a3a0a", bg: "rgba(90,58,10,0.08)"   },
};

function getTypeMeta(type: string) {
  const key = type?.toLowerCase();
  for (const k of Object.keys(TYPE_META)) {
    if (key?.includes(k.split("-")[0])) return TYPE_META[k];
  }
  return { label: type, color: "var(--muted)", bg: "rgba(0,0,0,0.04)" };
}

interface Props { job: Job; onClick: () => void; variant: "featured" | "compact"; }

/* ─── FEATURED CARD ─── */
function FeaturedCard({ job, onClick }: { job: Job; onClick: () => void }) {
  const salary = formatSalary(job.salary_min, job.salary_max);
  const typeMeta = job.job_type ? getTypeMeta(job.job_type) : null;

  return (
    <div
      onClick={onClick}
      className="job-card"
      style={{ padding: "1.5rem 1.5rem 1.25rem", cursor: "pointer", position: "relative" }}
    >
      {/* Top meta row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.9rem" }}>
        {typeMeta && (
          <span style={{
            fontFamily: "'Libre Baskerville', serif",
            fontSize: "0.6rem",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: typeMeta.color,
            background: typeMeta.bg,
            border: `1px solid ${typeMeta.color}`,
            padding: "3px 9px",
            fontWeight: 700,
          }}>
            {typeMeta.label}
          </span>
        )}
        <span style={{
          fontFamily: "'Libre Baskerville', serif",
          fontSize: "0.62rem",
          letterSpacing: "0.07em",
          color: "var(--faint)",
          fontStyle: "italic",
        }}>
          {job.posted_date ? timeAgo(job.posted_date) : ""}
        </span>
      </div>

      {/* Title */}
      <h2 style={{
        fontFamily: "'Playfair Display', Georgia, serif",
        fontSize: "clamp(1.5rem, 2.5vw, 2rem)",
        fontWeight: 900,
        lineHeight: 1.05,
        letterSpacing: "-0.5px",
        color: "var(--ink)",
        marginBottom: "0.4rem",
      }}>
        {job.title}
      </h2>

      {/* Byline */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "6px",
        marginBottom: "0.9rem",
        paddingBottom: "0.9rem",
        borderBottom: "1px solid var(--paper-dark)",
      }}>
        <span style={{ fontFamily: "'IM Fell English', serif", fontSize: "0.9rem", color: "var(--muted)", fontStyle: "italic" }}>
          {job.company}
        </span>
        {job.location && (
          <>
            <span style={{ color: "var(--faint)", fontSize: "0.75rem" }}>·</span>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.68rem", letterSpacing: "0.06em", color: "var(--faint)", textTransform: "uppercase" }}>
              {job.location}
            </span>
          </>
        )}
      </div>

      {/* Description */}
      {job.description && (
        <p style={{
          fontFamily: "'IM Fell English', serif",
          fontSize: "0.875rem",
          lineHeight: 1.75,
          color: "var(--ink)",
          marginBottom: "1rem",
          display: "-webkit-box",
          WebkitLineClamp: 3,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}>
          {job.description}
        </p>
      )}

      {/* Stats row */}
      <div style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "stretch",
        gap: "0",
        marginBottom: job.skills?.length > 0 ? "1rem" : "0",
        border: "1px solid var(--rule)",
      }}>
        {salary && (
          <StatCell label="Salary" value={salary} accent />
        )}
        {job.experience_min != null && (
          <StatCell label="Experience" value={`${job.experience_min}–${job.experience_max ?? "∞"} yrs`} />
        )}
        {job.company_size != null && (
          <StatCell label="Company Size" value={`${job.company_size.toLocaleString()} emp.`} />
        )}
      </div>

      {/* Skills */}
      {job.skills?.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
          {job.skills.slice(0, 5).map(s => (
            <span key={s} style={{
              fontFamily: "'Libre Baskerville', serif",
              fontSize: "0.58rem",
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--muted)",
              border: "1px solid var(--paper-dark)",
              padding: "3px 8px",
              background: "var(--paper-dark)",
            }}>
              {s}
            </span>
          ))}
          {job.skills.length > 5 && (
            <span style={{ fontSize: "0.72rem", color: "var(--faint)", alignSelf: "center", fontStyle: "italic" }}>
              +{job.skills.length - 5} more
            </span>
          )}
        </div>
      )}

      {/* Read more */}
      <div style={{
        marginTop: "1rem",
        paddingTop: "0.75rem",
        borderTop: "1px solid var(--paper-dark)",
        display: "flex",
        justifyContent: "flex-end",
      }}>
        <span style={{
          fontFamily: "'Libre Baskerville', serif",
          fontSize: "0.62rem",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          color: "var(--accent)",
        }}>
          Read Full Posting →
        </span>
      </div>
    </div>
  );
}

/* ─── STAT CELL ─── */
function StatCell({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{
      padding: "6px 12px",
      borderRight: "1px solid var(--rule)",
      background: accent ? "var(--ink)" : "transparent",
    }}>
      <div style={{
        fontFamily: "'Libre Baskerville', serif",
        fontSize: "0.52rem",
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: accent ? "rgba(245,240,232,0.5)" : "var(--faint)",
        marginBottom: "1px",
      }}>
        {label}
      </div>
      <div style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: "0.82rem",
        fontWeight: 700,
        color: accent ? "var(--paper)" : "var(--ink)",
        whiteSpace: "nowrap",
      }}>
        {value}
      </div>
    </div>
  );
}

/* ─── COMPACT CARD ─── */
function CompactCard({ job, onClick }: { job: Job; onClick: () => void }) {
  const salary = formatSalary(job.salary_min, job.salary_max);
  const typeMeta = job.job_type ? getTypeMeta(job.job_type) : null;

  return (
    <div
      onClick={onClick}
      className="job-card"
      style={{ padding: "1rem 1rem 1rem 1.25rem", cursor: "pointer" }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ flex: 1, minWidth: 0 }}>

          {/* Title */}
          <h3 style={{
            fontFamily: "'Playfair Display', Georgia, serif",
            fontSize: "1.05rem",
            fontWeight: 700,
            lineHeight: 1.15,
            color: "var(--ink)",
            marginBottom: "0.25rem",
            letterSpacing: "-0.2px",
          }}>
            {job.title}
          </h3>

          {/* Company / location */}
          <div style={{
            fontFamily: "'IM Fell English', serif",
            fontSize: "0.8rem",
            color: "var(--muted)",
            fontStyle: "italic",
            marginBottom: "0.6rem",
          }}>
            {job.company}
            {job.location && (
              <span style={{ fontStyle: "normal", color: "var(--faint)", fontSize: "0.72rem", letterSpacing: "0.05em" }}>
                {" · "}{job.location}
              </span>
            )}
          </div>

          {/* Bottom pills row */}
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px" }}>
            {typeMeta && (
              <span style={{
                fontFamily: "'Libre Baskerville', serif",
                fontSize: "0.55rem",
                letterSpacing: "0.15em",
                textTransform: "uppercase",
                color: typeMeta.color,
                border: `1px solid ${typeMeta.color}`,
                padding: "2px 7px",
                fontWeight: 700,
              }}>
                {typeMeta.label}
              </span>
            )}
            {salary && (
              <span style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "0.72rem",
                fontWeight: 700,
                color: "var(--paper)",
                background: "var(--ink)",
                padding: "2px 7px",
                letterSpacing: "0.02em",
              }}>
                {salary}
              </span>
            )}
            {job.experience_min != null && (
              <span style={{
                fontFamily: "'Libre Baskerville', serif",
                fontSize: "0.58rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--faint)",
              }}>
                {job.experience_min}–{job.experience_max ?? "∞"} yrs
              </span>
            )}
          </div>
        </div>

        {/* Right side — date + arrow */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", flexShrink: 0 }}>
          <span style={{
            fontFamily: "'Libre Baskerville', serif",
            fontSize: "0.58rem",
            color: "var(--faint)",
            fontStyle: "italic",
            whiteSpace: "nowrap",
          }}>
            {job.posted_date ? timeAgo(job.posted_date) : ""}
          </span>
          <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}
            style={{ color: "var(--accent)", marginTop: "4px" }}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

/* ─── EXPORT ─── */
export default function JobCard({ job, onClick, variant }: Props) {
  if (variant === "featured") return <FeaturedCard job={job} onClick={onClick} />;
  return <CompactCard job={job} onClick={onClick} />;
}