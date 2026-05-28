import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { askClaude } from "../api/claudeApi";
import Navbar from "../components/Navbar";

export default function MatchPage() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);
  const [myProfile, setMyProfile] = useState(null);
  const [filters, setFilters] = useState({
    minAge: 18, maxAge: 60, minIncome: 0,
    minHeight: 140, maxHeight: 210,
    caste: "", education: "", jobLocation: "", sortBy: "score"
  });

  const userId = sessionStorage.getItem("userId");

  useEffect(() => {
    if (!userId) { navigate("/login"); return; }
    // Load my profile for AI context
    Promise.all([
      api.get(`/api/users/${userId}/personal-info`),
      api.get(`/api/users/${userId}/extra-info`),
      api.get(`/api/users/${userId}/education`),
    ]).then(([p, e, ed]) => {
      setMyProfile({ personal: p.data, extra: e.data, education: ed.data });
    }).catch(console.error);

    loadBasicMatches();
  }, []);

  const loadBasicMatches = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/api/matches/${userId}`);
      setMatches(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to load matches:", err);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const loadFilteredMatches = async (f) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (f.caste)         params.append("caste", f.caste);
      if (f.education)     params.append("education", f.education);
      if (f.jobLocation)   params.append("jobLocation", f.jobLocation);
      if (f.minAge !== 18)    params.append("minAge", f.minAge);
      if (f.maxAge !== 60)    params.append("maxAge", f.maxAge);
      if (f.minIncome > 0)    params.append("minIncome", f.minIncome);
      if (f.minHeight !== 140) params.append("minHeight", f.minHeight);
      if (f.maxHeight !== 210) params.append("maxHeight", f.maxHeight);
      params.append("sortBy", f.sortBy);
      const res = await api.get(`/api/matches/${userId}/filter?${params}`);
      setMatches(Array.isArray(res.data) ? res.data : []);
    } catch {
      await loadBasicMatches();
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => { loadFilteredMatches(filters); setShowFilter(false); };
  const resetFilters = () => {
    const reset = { minAge: 18, maxAge: 60, minIncome: 0, minHeight: 140, maxHeight: 210, caste: "", education: "", jobLocation: "", sortBy: "score" };
    setFilters(reset); loadBasicMatches(); setShowFilter(false);
  };

  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div>
            <div className="ornament" style={{ color: "rgba(255,255,255,0.7)" }}>Curated for you</div>
            <h1 style={styles.pageTitle}>Your Matches 💕</h1>
            <p style={styles.pageSub}>
              {loading
                ? "Finding your matches..."
                : matches.length > 0
                  ? `${matches.length} compatible profiles found`
                  : "No matches yet — ensure your profile is fully complete"}
            </p>
          </div>
          <button
            className="btn btn-sm"
            style={styles.filterToggleBtn}
            onClick={() => setShowFilter(!showFilter)}
          >
            ⚙ Filters {showFilter ? "▲" : "▼"}
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {showFilter && (
        <div style={styles.filterPanel}>
          <div style={styles.filterInner}>
            <div style={styles.filterGrid}>
              <FilterField label="Min Age" type="number" value={filters.minAge}
                onChange={v => setFilters(p => ({ ...p, minAge: v }))} />
              <FilterField label="Max Age" type="number" value={filters.maxAge}
                onChange={v => setFilters(p => ({ ...p, maxAge: v }))} />
              <FilterField label="Min Income (₹)" type="number" value={filters.minIncome}
                onChange={v => setFilters(p => ({ ...p, minIncome: v }))} />
              <FilterField label="Caste" value={filters.caste}
                onChange={v => setFilters(p => ({ ...p, caste: v }))} />
              <FilterField label="Education" value={filters.education}
                onChange={v => setFilters(p => ({ ...p, education: v }))} />
              <FilterField label="Job Location" value={filters.jobLocation}
                onChange={v => setFilters(p => ({ ...p, jobLocation: v }))} />
              <div className="form-group">
                <label className="form-label">Sort By</label>
                <select className="form-input form-select" value={filters.sortBy}
                  onChange={e => setFilters(p => ({ ...p, sortBy: e.target.value }))}>
                  <option value="score">Match Score</option>
                  <option value="age">Age</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              <button className="btn btn-primary" onClick={applyFilters}>Apply Filters</button>
              <button className="btn btn-ghost" onClick={resetFilters}>Reset</button>
            </div>
          </div>
        </div>
      )}

      {/* Match cards */}
      <div style={styles.body}>
        {/* AI tip banner */}
        {!loading && matches.length > 0 && (
          <div style={styles.aiBanner}>
            <span style={styles.aiBannerIcon}>✨</span>
            <span style={styles.aiBannerText}>
              Click <strong>"Why this match?"</strong> on any card to get an AI-powered explanation of your compatibility
            </span>
          </div>
        )}

        {loading ? (
          <div style={styles.matchGrid}>
            {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
          </div>
        ) : matches.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>💔</div>
            <h3 style={styles.emptyTitle}>No matches found</h3>
            <p style={styles.emptySub}>Try adjusting your filters or check back later</p>
            <button className="btn btn-outline" onClick={resetFilters}>Clear Filters</button>
          </div>
        ) : (
          <div style={styles.matchGrid}>
            {matches.map((m, i) => (
              <MatchCard
                key={m.userId || i}
                match={m}
                myProfile={myProfile}
                onView={() => navigate(`/profile/view/${m.userId}`)}
                onChat={() => navigate(`/chat/${m.userId}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Match Card  —  with AI Explainer
───────────────────────────────────────────── */
function MatchCard({ match, myProfile, onView, onChat }) {
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiShown, setAiShown] = useState(false);

  const scoreColor = match.score >= 8 ? "#2e7d32" : match.score >= 5 ? "#C9A84C" : "#A05A48";
  const scoreLabel = match.score >= 8 ? "Excellent" : match.score >= 5 ? "Good" : "Fair";

  const handleAiExplain = async () => {
    // Toggle off
    if (aiShown) { setAiShown(false); return; }
    setAiShown(true);
    if (aiText) return; // already fetched, just show

    setAiLoading(true);
    try {
      const myInfo = myProfile
        ? `My profile: ${myProfile.personal?.gender || "unknown gender"}, age ${myProfile.extra?.age || "unknown"}, religion ${myProfile.personal?.religion || "unknown"}, caste ${myProfile.personal?.caste || "unknown"}, occupation ${myProfile.education?.occupation || "unknown"}, hobbies: ${(myProfile.extra?.hobbies || []).join(", ") || "none listed"}, based in ${myProfile.education?.job_location || myProfile.education?.jobLocation || "unknown"}.`
        : "My profile details are unavailable.";

      const matchInfo = `Match: ${match.name || "Unknown"}, age ${match.age || "unknown"}, caste ${match.caste || "unknown"}, education ${match.education || "unknown"}, works in ${match.jobLocation || "unknown"}, annual income ₹${match.annualIncome || 0}, height ${match.height || "unknown"}cm, compatibility score ${match.score}/10.`;

      const prompt = `You are a warm, friendly Indian matrimony advisor. In exactly 2 short sentences (max 45 words total), explain why this match looks promising for the user. Be specific and personal — mention actual shared traits or complementary qualities from the data. Avoid generic phrases.

${myInfo}
${matchInfo}

Reply with only the 2 sentences, no preamble.`;

      const result = await askClaude(prompt, 150);
      setAiText(result.trim());
    } catch (err) {
      console.error("AI explainer error:", err);
      const msg = err?.response?.data?.error || err?.message || "Unknown error";
      setAiText("Error: " + msg);
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div style={mStyles.card}>

      {/* Score badge */}
      <div style={{ ...mStyles.scoreBadge, background: scoreColor + "18", color: scoreColor, border: `1px solid ${scoreColor}40` }}>
        <span style={mStyles.scoreNum}>{match.score}/10</span>
        <span style={mStyles.scoreLabel}>{scoreLabel} Match</span>
      </div>

      {/* Avatar */}
      <div style={mStyles.avatarWrap}>
        <div style={mStyles.avatar}>
          {(match.name || "?").charAt(0).toUpperCase()}
        </div>
      </div>

      <h3 style={mStyles.name}>{match.name || "—"}</h3>

      {/* Tags */}
      <div style={mStyles.tagRow}>
        {match.age > 0 && <span style={mStyles.tag}>🎂 {match.age} yrs</span>}
        {match.education && <span style={mStyles.tag}>🎓 {match.education}</span>}
        {match.jobLocation && <span style={mStyles.tag}>📍 {match.jobLocation}</span>}
      </div>

      {/* Details */}
      <div style={mStyles.detailRow}>
        {match.caste && (
          <div style={mStyles.detail}>
            <span style={mStyles.detailLabel}>Caste</span>
            <span style={mStyles.detailVal}>{match.caste}</span>
          </div>
        )}
        {match.annualIncome > 0 && (
          <div style={mStyles.detail}>
            <span style={mStyles.detailLabel}>Income</span>
            <span style={mStyles.detailVal}>₹{Number(match.annualIncome).toLocaleString("en-IN")}</span>
          </div>
        )}
        {match.height > 0 && (
          <div style={mStyles.detail}>
            <span style={mStyles.detailLabel}>Height</span>
            <span style={mStyles.detailVal}>{match.height} cm</span>
          </div>
        )}
      </div>

      {/* ✨ AI Insight box */}
      {aiShown && (
        <div style={mStyles.aiBox}>
          {aiLoading ? (
            <div style={mStyles.aiLoadingRow}>
              <LoadingDots />
              <span style={mStyles.aiLoadingText}>Analysing compatibility...</span>
            </div>
          ) : (
            <>
              <div style={mStyles.aiHeader}>
                <span style={mStyles.aiHeaderIcon}>✨</span>
                <span style={mStyles.aiHeaderLabel}>AI Insight</span>
              </div>
              <p style={mStyles.aiText}>{aiText}</p>
            </>
          )}
        </div>
      )}

      {/* AI toggle button */}
      <button style={mStyles.aiBtn} onClick={handleAiExplain}>
        {aiShown ? "▲ Hide AI Insight" : "✨ Why this match?"}
      </button>

      {/* Action buttons */}
      <div style={mStyles.btnRow}>
        <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={onView}>
          👤 View Profile
        </button>
        <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={onChat}>
          💬 Chat
        </button>
      </div>
    </div>
  );
}

function LoadingDots() {
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 6, height: 6, borderRadius: "50%", background: "#C9A84C",
          animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
      <style>{`@keyframes bounce { 0%,80%,100%{transform:scale(0.6);opacity:0.4} 40%{transform:scale(1);opacity:1} }`}</style>
    </div>
  );
}

function FilterField({ label, value, onChange, type = "text" }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input type={type} className="form-input" value={value}
        onChange={e => onChange(e.target.value)} placeholder={label} />
    </div>
  );
}

function SkeletonCard() {
  return (
    <div style={{ ...mStyles.card, cursor: "default" }}>
      <div className="skeleton" style={{ height: 22, width: 90, borderRadius: 50, marginBottom: 16 }} />
      <div className="skeleton" style={{ width: 72, height: 72, borderRadius: "50%", margin: "0 auto 16px" }} />
      <div className="skeleton" style={{ height: 18, width: "60%", margin: "0 auto 8px" }} />
      <div className="skeleton" style={{ height: 14, width: "80%", margin: "0 auto 24px" }} />
      <div className="skeleton" style={{ height: 36, borderRadius: 50, marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 36, borderRadius: 50 }} />
    </div>
  );
}

/* ── Styles ── */
const styles = {
  header: { background: "linear-gradient(135deg, #6B2D3E, #A05A48)", padding: "44px 40px" },
  headerInner: { maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  pageTitle: { fontFamily: "'Cormorant Garamond', serif", fontSize: "2.6rem", fontWeight: 600, color: "white", marginTop: 8, marginBottom: 6 },
  pageSub: { fontSize: "0.9rem", color: "rgba(255,255,255,0.7)" },
  filterToggleBtn: {
    background: "rgba(255,255,255,0.15)", color: "white",
    border: "1.5px solid rgba(255,255,255,0.4)",
    backdropFilter: "blur(8px)",
  },
  filterPanel: { background: "white", borderBottom: "1px solid #E8DDD6", boxShadow: "0 4px 16px rgba(107,45,62,0.08)" },
  filterInner: { maxWidth: 1100, margin: "0 auto", padding: "28px 40px" },
  filterGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0 20px" },
  body: { maxWidth: 1100, margin: "0 auto", padding: "32px 40px 60px" },
  aiBanner: {
    display: "flex", alignItems: "center", gap: 10,
    background: "linear-gradient(90deg, #FDF3E7, #FFF9F0)",
    border: "1px solid #E5C97A", borderRadius: 12,
    padding: "12px 18px", marginBottom: 28,
  },
  aiBannerIcon: { fontSize: "1.2rem" },
  aiBannerText: { fontSize: "0.85rem", color: "#6B4C10" },
  matchGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20 },
  emptyState: { textAlign: "center", padding: "80px 20px" },
  emptyIcon: { fontSize: "3rem", marginBottom: 16 },
  emptyTitle: { fontFamily: "'Cormorant Garamond', serif", fontSize: "1.8rem", color: "#2C2420", marginBottom: 8 },
  emptySub: { color: "#8B7D76", fontSize: "0.9rem", marginBottom: 24 },
};

const mStyles = {
  card: {
    background: "white", borderRadius: 16, padding: "22px 20px",
    border: "1px solid #E8DDD6", boxShadow: "0 2px 12px rgba(107,45,62,0.06)",
    display: "flex", flexDirection: "column", gap: 0,
    transition: "box-shadow 0.3s",
  },
  scoreBadge: {
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "4px 12px", borderRadius: 50, marginBottom: 16, alignSelf: "flex-start",
  },
  scoreNum: { fontSize: "0.9rem", fontWeight: 700 },
  scoreLabel: { fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.04em" },
  avatarWrap: { display: "flex", justifyContent: "center", marginBottom: 14 },
  avatar: {
    width: 72, height: 72, borderRadius: "50%",
    background: "linear-gradient(135deg, #E8C4B4, #C97D68)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Cormorant Garamond', serif", fontSize: "2rem", fontWeight: 600, color: "white",
    border: "3px solid white", boxShadow: "0 4px 12px rgba(201,125,104,0.3)",
  },
  name: { fontFamily: "'Cormorant Garamond', serif", fontSize: "1.3rem", fontWeight: 600, color: "#2C2420", textAlign: "center", marginBottom: 10 },
  tagRow: { display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", marginBottom: 14 },
  tag: { background: "rgba(107,45,62,0.07)", color: "#6B2D3E", padding: "3px 10px", borderRadius: 50, fontSize: "0.75rem", fontWeight: 500 },
  detailRow: { display: "flex", gap: 12, marginBottom: 14, paddingTop: 12, borderTop: "1px solid #E8DDD6" },
  detail: { flex: 1, display: "flex", flexDirection: "column", gap: 2 },
  detailLabel: { fontSize: "0.68rem", color: "#8B7D76", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 },
  detailVal: { fontSize: "0.82rem", color: "#2C2420", fontWeight: 500 },

  /* AI */
  aiBox: {
    background: "linear-gradient(135deg, #FFFBF0, #FFF8E8)",
    border: "1px solid #E5C97A", borderRadius: 10,
    padding: "12px 14px", marginBottom: 10,
  },
  aiHeader: { display: "flex", alignItems: "center", gap: 6, marginBottom: 6 },
  aiHeaderIcon: { fontSize: "0.9rem" },
  aiHeaderLabel: { fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8A6E20" },
  aiText: { fontSize: "0.83rem", color: "#4A3810", lineHeight: 1.65, margin: 0, fontStyle: "italic" },
  aiLoadingRow: { display: "flex", alignItems: "center", gap: 10 },
  aiLoadingText: { fontSize: "0.78rem", color: "#8B7D76" },
  aiBtn: {
    width: "100%", padding: "8px 0", marginBottom: 10,
    background: "transparent", border: "1.5px dashed #E5C97A",
    borderRadius: 50, cursor: "pointer",
    fontSize: "0.78rem", fontWeight: 600, color: "#8A6E20",
    letterSpacing: "0.01em", transition: "all 0.2s",
    fontFamily: "'DM Sans', sans-serif",
  },
  btnRow: { display: "flex", gap: 8 },
};