"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import JobCard from "./components/JobCard";
import JobModal from "./components/JobModal";
import FiltersPanel from "./components/FiltersPanel";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001";

export interface Job {
  _id: string; title: string; role: string; company: string; location: string;
  country: string; experience_min: number; experience_max: number;
  salary_min: number; salary_max: number; job_type: string; company_size: number;
  posted_date: string; skills: string[]; description: string;
  responsibilities: string; benefits: string; latitude: number; longitude: number; popularity: number;
}
export interface FilterState {
  location: string; minSalary: string; maxSalary: string;
  minExp: string; maxExp: string; jobType: string; sort: string; order: string;
}

const LIMIT = 18;
const SECTIONS = ["All Positions", "Technology", "Finance", "Design", "Marketing", "Remote", "Executive"];

export default function Home() {
  const [query, setQuery] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSugg, setShowSugg] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const [filters, setFilters] = useState<FilterState>({
    location: "", minSalary: "", maxSalary: "",
    minExp: "", maxExp: "", jobType: "", sort: "", order: "desc",
  });
  const autoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dateStr = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  const editionNum = Math.floor((Date.now() - new Date("2024-01-01").getTime()) / 86400000);

  const buildParams = (p: number, q: string, f: FilterState) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (f.location) params.set("location", f.location);
    if (f.minSalary) params.set("minSalary", f.minSalary);
    if (f.maxSalary) params.set("maxSalary", f.maxSalary);
    if (f.minExp) params.set("minExp", f.minExp);
    if (f.maxExp) params.set("maxExp", f.maxExp);
    if (f.jobType) params.set("jobType", f.jobType);
    if (f.sort) params.set("sort", f.sort);
    if (f.order) params.set("order", f.order);
    params.set("page", String(p));
    params.set("limit", String(LIMIT));
    return params.toString();
  };

  const fetchJobs = useCallback(async (p: number, q: string, f: FilterState, reset = false) => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/jobs/search?${buildParams(p, q, f)}`);
      const data: Job[] = await res.json();
      setJobs(prev => reset ? data : [...prev, ...data]);
      setHasMore(data.length === LIMIT);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => { setPage(1); fetchJobs(1, query, filters, true); }, 380);
  }, [query, filters]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    if (autoTimer.current) clearTimeout(autoTimer.current);
    if (val.length < 2) { setSuggestions([]); setShowSugg(false); return; }
    autoTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`${API}/jobs/autocomplete?q=${encodeURIComponent(val)}`);
        setSuggestions(await res.json()); setShowSugg(true);
      } catch {}
    }, 200);
  };

  const fetchById = async (id: string) => {
    const res = await fetch(`${API}/jobs/${id}`);
    setSelectedJob(await res.json());
  };

  const loadMore = () => { const next = page + 1; setPage(next); fetchJobs(next, query, filters, false); };
  const activeFilters = [filters.location, filters.minSalary, filters.maxSalary, filters.minExp, filters.maxExp, filters.jobType, filters.sort].filter(Boolean).length;
  const featured = jobs.slice(0, 2);
  const rest = jobs.slice(2);

  return (
    <>
      <div className="min-h-screen" style={{ background: "var(--paper)", color: "var(--ink)" }}>

        {/* ── TOP TICKER RIBBON ── */}
        <div style={{ background: "var(--ink)", color: "var(--paper)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "5px 24px", borderBottom: "2px solid var(--accent)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(232,223,200,0.6)" }}>
              Est. MMXXIV
            </span>
            <span style={{ color: "var(--accent)", fontSize: "0.7rem" }}>◆</span>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(232,223,200,0.6)" }}>
              Premier Employment Gazette
            </span>
            <span style={{ color: "var(--accent)", fontSize: "0.7rem" }}>◆</span>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(232,223,200,0.5)" }}>
              No. {editionNum}
            </span>
          </div>
          <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(232,223,200,0.6)" }}>
            {dateStr}
          </span>
        </div>

        {/* ── MASTHEAD ── */}
        <div style={{ background: "var(--paper)", padding: "0 24px" }}>

          {/* Top rule group */}
          <div style={{ height: "6px", background: "var(--rule)", marginBottom: "1px" }} />
          <div style={{ height: "1px", background: "var(--rule)", marginBottom: "14px" }} />

          {/* Pre-title row */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--faint)" }}>
                Vol. I
              </span>
              <span style={{ color: "var(--faint)", fontSize: "0.6rem" }}>—</span>
              <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "var(--faint)" }}>
                The World's Foremost Career Publication
              </span>
            </div>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--faint)" }}>
              Price: Free
            </span>
          </div>

          {/* Big title */}
          <div style={{ textAlign: "center", paddingBottom: "10px" }}>
            <h1 className="masthead-title" style={{ fontSize: "clamp(4rem, 11vw, 9.5rem)", display: "block" }}>
              The Career Post
            </h1>
          </div>

          {/* Tagline row between rules */}
          <div style={{ height: "1px", background: "var(--rule)" }} />
          <div style={{ height: "4px", background: "var(--rule)", marginTop: "2px", marginBottom: "2px" }} />
          <div style={{ height: "1px", background: "var(--rule)", marginBottom: "10px" }} />

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "24px", paddingBottom: "14px" }}>
            <span style={{ fontFamily: "'IM Fell English', serif", fontStyle: "italic", fontSize: "0.85rem", color: "var(--muted)" }}>
              "All the Positions Fit to Print"
            </span>
            <span style={{ color: "var(--faint)" }}>·</span>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.6rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--muted)" }}>
              Classifieds, Careers & Opportunities
            </span>
            <span style={{ color: "var(--faint)" }}>·</span>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.6rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--muted)" }}>
              Est. 2024
            </span>
          </div>

          {/* Bottom rule */}
          <div style={{ height: "1px", background: "var(--rule)" }} />
          <div style={{ height: "4px", background: "var(--rule)", marginTop: "2px" }} />
        </div>

        {/* ── SECTION NAV ── */}
        <div style={{ background: "var(--paper-dark)", borderBottom: "2px solid var(--rule)", display: "flex", alignItems: "stretch", overflowX: "auto" }}>
          {SECTIONS.map((sec, i) => (
            <button
              key={sec}
              className={`nav-item ${activeSection === i ? "active" : ""}`}
              onClick={() => setActiveSection(i)}
            >
              {sec}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <div style={{ display: "flex", alignItems: "center", padding: "0 16px", borderLeft: "1px solid rgba(30,22,10,0.2)" }}>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--faint)" }}>
              {jobs.length > 0 ? `${jobs.length}${hasMore ? "+" : ""} Listings` : "Loading…"}
            </span>
          </div>
        </div>

        {/* ── SEARCH BAR ── */}
        <div style={{ background: "var(--paper-light)", borderBottom: "1px solid rgba(30,22,10,0.25)", padding: "12px 24px" }}>
          <div style={{ maxWidth: "64rem", margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "stretch", gap: "0", position: "relative" }}>
              <div style={{ position: "relative", flex: 1 }}>
                <input
                  type="text"
                  value={query}
                  onChange={e => handleQueryChange(e.target.value)}
                  onFocus={() => suggestions.length > 0 && setShowSugg(true)}
                  onBlur={() => setTimeout(() => setShowSugg(false), 160)}
                  placeholder="Search positions, companies, skills…"
                  className="search-input w-full px-4 py-3"
                  style={{ borderRight: "none" }}
                />
                {showSugg && suggestions.length > 0 && (
                  <div className="autocomplete-drop">
                    {suggestions.map((s, i) => (
                      <div key={i} className="autocomplete-item" onMouseDown={() => { setQuery(s); setShowSugg(false); }}>{s}</div>
                    ))}
                  </div>
                )}
              </div>
              <button className="search-btn px-7 py-3">Search</button>
              <button
                onClick={() => setShowFilters(v => !v)}
                className="search-btn px-4 py-3 flex items-center gap-2"
                style={{ background: showFilters ? "var(--accent)" : undefined, borderLeft: "1px solid rgba(232,223,200,0.2)", marginLeft: "1px" }}
              >
                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4h18M7 12h10M11 20h2"/>
                </svg>
                {activeFilters > 0 && (
                  <span style={{ background: "var(--accent)", color: "var(--paper)", borderRadius: "50%", width: "16px", height: "16px", fontSize: "0.55rem", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>
                    {activeFilters}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* ── FILTERS PANEL ── */}
        {showFilters && (
          <FiltersPanel filters={filters} setFilters={f => { setFilters(f); setPage(1); }} />
        )}

        {/* ── MAIN CONTENT ── */}
        <div style={{ maxWidth: "64rem", margin: "0 auto", padding: "1.5rem 24px" }}>

          {/* Section heading */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span className="section-label">Positions Available</span>
              {query && (
                <span style={{ fontFamily: "'IM Fell English', serif", fontStyle: "italic", fontSize: "0.8rem", color: "var(--faint)" }}>
                  — results for "<em>{query}</em>"
                </span>
              )}
            </div>
            <span style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.6rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "var(--faint)" }}>
              {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
          </div>

          {/* Top double rule */}
          <div style={{ height: "1px", background: "var(--rule)", marginBottom: "2px" }} />
          <div style={{ height: "3px", background: "var(--rule)", marginBottom: "1.5rem" }} />

          {/* Content */}
          {loading && jobs.length === 0 ? (
            <div>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: "88px", marginBottom: "1px" }} />
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div style={{ textAlign: "center", padding: "5rem 0" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "2rem", fontWeight: 700, color: "var(--faint)", marginBottom: "0.5rem" }}>
                No Listings Found
              </div>
              <p className="deck">Adjust your search terms or filters and try again.</p>
            </div>
          ) : (
            <>
              {/* FEATURED 2-column */}
              {featured.length > 0 && (
                <div className="newspaper-grid-2" style={{ marginBottom: "0" }}>
                  {featured.map((job, i) => (
                    <div key={job._id} style={{
                      borderRight: i === 0 && featured.length > 1 ? "1px solid var(--rule)" : "none",
                      paddingRight: i === 0 ? "1.5rem" : 0,
                      paddingLeft: i === 1 ? "1.5rem" : 0,
                    }}>
                      <JobCard job={job} onClick={() => fetchById(job._id)} variant="featured" />
                    </div>
                  ))}
                </div>
              )}

              {/* Pull quote divider */}
              {featured.length > 0 && rest.length > 0 && (
                <div style={{ margin: "1.5rem 0" }}>
                  <div style={{ height: "3px", background: "var(--rule)", marginBottom: "2px" }} />
                  <div style={{ height: "1px", background: "var(--rule)", marginBottom: "12px" }} />
                  <blockquote className="pull-quote">
                    Discover your next chapter — today's finest opportunities await.
                  </blockquote>
                  <div style={{ height: "1px", background: "var(--rule)", marginTop: "12px", marginBottom: "2px" }} />
                  <div style={{ height: "3px", background: "var(--rule)" }} />
                </div>
              )}

              {/* MORE LISTINGS compact grid */}
              {rest.length > 0 && (
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "0.75rem", paddingBottom: "5px", borderBottom: "1px solid var(--rule)" }}>
                    <span className="section-label">More Listings</span>
                    <div style={{ flex: 1, height: "1px", background: "linear-gradient(to right, rgba(30,22,10,0.2), transparent)" }} />
                  </div>
                  <div className="newspaper-grid-2">
                    {rest.map(job => (
                      <JobCard key={job._id} job={job} onClick={() => fetchById(job._id)} variant="compact" />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Load more */}
          {hasMore && jobs.length > 0 && (
            <div style={{ textAlign: "center", marginTop: "2.5rem", paddingTop: "1.5rem", borderTop: "1px solid var(--rule)" }}>
              <button className="load-more-btn" onClick={loadMore} disabled={loading}>
                {loading ? "Typesetting…" : "Continue Reading — More Positions"}
              </button>
            </div>
          )}

          {/* Footer colophon */}
          <div style={{ marginTop: "3.5rem", paddingTop: "1rem", borderTop: "4px solid var(--rule)", textAlign: "center" }}>
            <div style={{ height: "1px", background: "var(--rule)", marginBottom: "12px", marginTop: "2px" }} />
            <p style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.58rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--faint)" }}>
              The Career Post &nbsp;◆&nbsp; All Positions Fit to Print &nbsp;◆&nbsp; Est. MMXXIV &nbsp;◆&nbsp; All Rights Reserved
            </p>
          </div>
        </div>
      </div>

      {selectedJob && <JobModal job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </>
  );
}