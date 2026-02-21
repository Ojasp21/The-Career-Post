import { FilterState } from "../page";

const JOB_TYPES = ["Full-time", "Part-time", "Contract", "Remote", "Intern"];
const SORT_OPT = [{ v: "", l: "Newest" }, { v: "salary", l: "Salary" }, { v: "popularity", l: "Popularity" }];

interface Props { filters: FilterState; setFilters: (f: FilterState) => void; }

export default function FiltersPanel({ filters, setFilters }: Props) {
  const set = (key: keyof FilterState, val: string) => setFilters({ ...filters, [key]: val });
  const clear = () => setFilters({ location: "", minSalary: "", maxSalary: "", minExp: "", maxExp: "", jobType: "", sort: "", order: "desc" });
  const active = [filters.location, filters.minSalary, filters.maxSalary, filters.minExp, filters.maxExp, filters.jobType, filters.sort].filter(Boolean).length;

  return (
    <div style={{ background: "var(--paper-dark)", borderBottom: "3px double var(--rule)", padding: "1rem 1.5rem" }}>
      <div style={{ maxWidth: "64rem", margin: "0 auto" }}>
        <div className="flex items-center justify-between mb-3">
          <div className="section-label">
            Filter Listings {active > 0 && <span style={{ color: "var(--accent)" }}>— {active} Active</span>}
          </div>
          {active > 0 && (
            <button onClick={clear} style={{ fontFamily: "'Libre Baskerville', serif", fontSize: "0.65rem",
              letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--accent)", background: "none",
              border: "none", cursor: "pointer", textDecoration: "underline" }}>
              Clear All
            </button>
          )}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "8px", marginBottom: "12px" }}>
          <Field label="Location" placeholder="City or country" value={filters.location} onChange={v => set("location", v)} />
          <Field label="Min. Salary ($)" placeholder="50000" value={filters.minSalary} onChange={v => set("minSalary", v)} type="number" />
          <Field label="Max. Salary ($)" placeholder="150000" value={filters.maxSalary} onChange={v => set("maxSalary", v)} type="number" />
          <Field label="Min. Experience (yrs)" placeholder="0" value={filters.minExp} onChange={v => set("minExp", v)} type="number" />
          <Field label="Max. Experience (yrs)" placeholder="10" value={filters.maxExp} onChange={v => set("maxExp", v)} type="number" />
        </div>

        <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "10px", display: "flex", flexWrap: "wrap", gap: "16px", alignItems: "flex-start" }}>
          {/* Job type */}
          <div>
            <div className="section-label mb-1.5">Employment Type</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
              {JOB_TYPES.map(t => (
                <button key={t} className={`filter-btn ${filters.jobType === t ? "active" : ""}`}
                  onClick={() => set("jobType", filters.jobType === t ? "" : t)}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div>
            <div className="section-label mb-1.5">Sort By</div>
            <div style={{ display: "flex", gap: "5px" }}>
              {SORT_OPT.map(o => (
                <button key={o.v} className={`filter-btn ${filters.sort === o.v ? "active" : ""}`}
                  onClick={() => set("sort", o.v)}>
                  {o.l}
                </button>
              ))}
            </div>
          </div>

          {/* Order */}
          {filters.sort && (
            <div>
              <div className="section-label mb-1.5">Order</div>
              <div style={{ display: "flex", gap: "5px" }}>
                {[{ v: "desc", l: "↓ High–Low" }, { v: "asc", l: "↑ Low–High" }].map(o => (
                  <button key={o.v} className={`filter-btn ${filters.order === o.v ? "active" : ""}`}
                    onClick={() => set("order", o.v)}>
                    {o.l}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, placeholder, value, onChange, type = "text" }: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void; type?: string;
}) {
  return (
    <div>
      <div className="section-label" style={{ marginBottom: "4px" }}>{label}</div>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="search-input w-full px-3 py-2" style={{ fontSize: "0.8rem" }} />
    </div>
  );
}