import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import { askClaude } from "../api/claudeApi";
import Navbar from "../components/Navbar";

export default function ViewProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // AI Icebreaker
  const [icebreaker, setIcebreaker] = useState("");
  const [iceLoading, setIceLoading] = useState(false);
  const [iceShown, setIceShown] = useState(false);
  const myUserId = sessionStorage.getItem("userId");

  useEffect(() => {
    if (!sessionStorage.getItem("token")) { navigate("/login"); return; }
    if (!id) { navigate("/matches"); return; }
    loadProfile();
  }, [id]);

  const generateIcebreaker = async () => {
    if (iceShown && icebreaker) { setIceShown(false); return; }
    setIceShown(true);
    if (icebreaker) return;
    setIceLoading(true);
    try {
      // Load both profiles for context
      const [myPersonal, myExtra, myEdu] = await Promise.all([
        api.get(`/api/users/${myUserId}/personal-info`),
        api.get(`/api/users/${myUserId}/extra-info`),
        api.get(`/api/users/${myUserId}/education`),
      ]);
      const me = { personal: myPersonal.data, extra: myExtra.data, education: myEdu.data };
      const them = data;

      const prompt = `You are a friendly Indian matrimony advisor. Write a warm, natural opening chat message that one person would send to a match on a matrimony app. It should feel personal, not generic.

Sender: ${me.personal?.name || "User"}, ${me.personal?.gender || ""}, ${me.extra?.age || ""}yrs, ${me.personal?.religion || ""}, ${me.education?.occupation || ""}, hobbies: ${(me.extra?.hobbies || []).join(", ") || "none"}, from ${me.education?.job_location || me.education?.jobLocation || "unknown"}.

Recipient: ${them?.personal?.name || "the match"}, ${them?.extra?.age || ""}yrs, ${them?.personal?.religion || ""}, ${them?.education?.occupation || ""}, hobbies: ${(them?.extra?.hobbies || []).join(", ") || "none"}, from ${them?.education?.job_location || them?.education?.jobLocation || "unknown"}.

Write ONE short, warm opening message (2-3 sentences max, under 50 words). Make it conversational. Reference something specific from the recipient's profile. Do NOT use "I hope this message finds you well" or generic greetings. Write only the message text, nothing else.`;

      const result = await askClaude(prompt, 150);
      setIcebreaker(result.trim());
    } catch {
      setIcebreaker("Could not generate a message right now. Please try again.");
    } finally {
      setIceLoading(false);
    }
  };

  const copyIcebreaker = () => {
    navigator.clipboard.writeText(icebreaker);
  };

  const loadProfile = async () => {
    setLoading(true);
    setError("");
    try {
      const [personal, extra, education, family] = await Promise.all([
        api.get(`/api/users/${id}/personal-info`),
        api.get(`/api/users/${id}/extra-info`),
        api.get(`/api/users/${id}/education`),
        api.get(`/api/users/${id}/family-details`),
      ]);
      setData({
        personal: personal.data,
        extra: extra.data,
        education: education.data,
        family: family.data,
      });
    } catch (err) {
      console.error(err);
      setError("Could not load this profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="page-wrapper">
      <Navbar />
      <div style={styles.loadingPage}>
        <div style={styles.loadingInner}>
          <div className="skeleton" style={styles.skeletonHero} />
          <div style={styles.skeletonBody}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="skeleton" style={styles.skeletonCard} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="page-wrapper">
      <Navbar />
      <div style={styles.errorPage}>
        <div style={styles.errorIcon}>😕</div>
        <h3 style={styles.errorTitle}>Profile Unavailable</h3>
        <p style={styles.errorSub}>{error}</p>
        <button className="btn btn-outline" onClick={() => navigate("/matches")}>← Back to Matches</button>
      </div>
    </div>
  );

  const { personal, extra, education, family } = data;
  const name = personal?.name || "Unknown";
  const firstLetter = name.charAt(0).toUpperCase();

  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.heroInner}>
          {/* Back button */}
          <button
            className="btn btn-ghost btn-sm"
            style={styles.backBtn}
            onClick={() => navigate("/matches")}
          >
            ← Back to Matches
          </button>

          <div style={styles.heroContent}>
            {/* Avatar */}
            {extra?.image ? (
              <img
                src={`data:image/jpeg;base64,${extra.image}`}
                style={styles.avatar}
                alt={name}
              />
            ) : (
              <div style={styles.avatarFallback}>{firstLetter}</div>
            )}

            {/* Core info */}
            <div style={styles.heroInfo}>
              <h1 style={styles.heroName}>{name}</h1>

              <div style={styles.heroBadges}>
                {extra?.age && (
                  <span style={styles.badge}>🎂 {extra.age} years</span>
                )}
                {personal?.religion && (
                  <span style={styles.badge}>🛐 {personal.religion}</span>
                )}
                {personal?.caste && (
                  <span style={styles.badge}>👪 {personal.caste}</span>
                )}
                {education?.job_location || education?.jobLocation ? (
                  <span style={styles.badge}>
                    📍 {education.job_location || education.jobLocation}
                  </span>
                ) : null}
                {personal?.maritalStatus && (
                  <span style={styles.badge}>💍 {personal.maritalStatus}</span>
                )}
              </div>

              {education?.occupation && (
                <p style={styles.heroOccupation}>
                  💼 {education.occupation}
                  {education?.higherEducation ? ` · ${education.higherEducation}` : ""}
                </p>
              )}
            </div>

            {/* Action button */}
            <button
              className="btn btn-gold btn-lg"
              style={{ alignSelf: "flex-start", flexShrink: 0 }}
              onClick={() => navigate(`/chat/${id}`)}
            >
              💬 Send Message
            </button>
          </div>
        </div>
      </div>

      {/* Hobbies ribbon — only if present */}
      {extra?.hobbies?.length > 0 && (
        <div style={styles.hobbiesRibbon}>
          <div style={styles.hobbiesInner}>
            <span style={styles.hobbiesLabel}>Interests & Hobbies</span>
            <div style={styles.hobbiesTags}>
              {extra.hobbies.map(h => (
                <span key={h} style={styles.hobbyTag}>{h}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ✨ AI Icebreaker Section */}
      <div style={aiStyles.section}>
        <div style={aiStyles.inner}>
          <div style={aiStyles.left}>
            <div style={aiStyles.labelRow}>
              <span style={aiStyles.sparkle}>✨</span>
              <span style={aiStyles.label}>AI Icebreaker Generator</span>
            </div>
            <p style={aiStyles.desc}>
              Not sure what to say? Let AI craft a personalised opening message based on both your profiles.
            </p>
          </div>
          <button
            style={aiStyles.generateBtn}
            onClick={generateIcebreaker}
            disabled={iceLoading}
          >
            {iceLoading ? "Crafting..." : iceShown && icebreaker ? "✨ Regenerate" : "✨ Generate Message"}
          </button>
        </div>

        {iceShown && (
          <div style={aiStyles.messageBox}>
            {iceLoading ? (
              <div style={aiStyles.loadingRow}>
                {[0,1,2].map(i => (
                  <div key={i} style={{
                    width: 8, height: 8, borderRadius: "50%", background: "#C9A84C",
                    animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                  }} />
                ))}
                <span style={aiStyles.loadingText}>Crafting your icebreaker...</span>
                <style>{`@keyframes bounce{0%,80%,100%{transform:scale(0.6);opacity:0.4}40%{transform:scale(1);opacity:1}}`}</style>
              </div>
            ) : (
              <>
                <div style={aiStyles.messageHeader}>
                  <span style={aiStyles.messageLabel}>Suggested opening message</span>
                  <button style={aiStyles.copyBtn} onClick={copyIcebreaker}>📋 Copy</button>
                </div>
                <p style={aiStyles.messageText}>"{icebreaker}"</p>
                <div style={aiStyles.messageFoot}>
                  <button className="btn btn-primary btn-sm" onClick={() => navigate(`/chat/${id}`)}>
                    Send this in Chat →
                  </button>
                  <button style={aiStyles.regenBtn} onClick={() => { setIcebreaker(""); generateIcebreaker(); }}>
                    🔄 Try another
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Profile sections */}
      <div style={styles.body}>
        <div style={styles.grid}>

          {/* Personal */}
          <Section title="Personal Information" icon="👤">
            <InfoRow label="Full Name"      value={personal?.name} />
            <InfoRow label="Date of Birth"  value={personal?.dob} />
            <InfoRow label="Gender"         value={personal?.gender} />
            <InfoRow label="Religion"       value={personal?.religion} />
            <InfoRow label="Caste"          value={personal?.caste} />
            <InfoRow label="Marital Status" value={personal?.maritalStatus} />
            <InfoRow label="Mother Tongue"  value={extra?.motherTongue} />
          </Section>

          {/* Education & Career */}
          <Section title="Education & Career" icon="🎓">
            <InfoRow label="Education"    value={education?.higherEducation} />
            <InfoRow label="Occupation"   value={education?.occupation} />
            <InfoRow label="Annual Income"
              value={education?.annualIncome
                ? `₹${Number(education.annualIncome).toLocaleString("en-IN")}`
                : null}
            />
            <InfoRow label="Job Location"
              value={education?.job_location || education?.jobLocation}
            />
          </Section>

          {/* Physical */}
          <Section title="Physical Details" icon="📏">
            <InfoRow label="Age"    value={extra?.age    ? `${extra.age} years`  : null} />
            <InfoRow label="Height" value={extra?.height ? `${extra.height} cm`  : null} />
            <InfoRow label="Weight" value={extra?.weight ? `${extra.weight} kg`  : null} />
            <InfoRow label="Address" value={extra?.address} />
          </Section>

          {/* Family */}
          <Section title="Family Background" icon="🏠">
            <InfoRow label="Father's Occupation" value={family?.fatherOccupation} />
            <InfoRow label="Mother's Occupation" value={family?.motherOccupation} />
            <InfoRow label="Family Type"         value={family?.familyType} />
            <InfoRow label="Family Status"       value={family?.familyStatus} />
            <InfoRow label="Siblings"
              value={family?.siblingCount != null ? family.siblingCount : null}
            />
          </Section>
        </div>

        {/* Bottom CTA */}
        <div style={styles.cta}>
          <div style={styles.ctaText}>
            <h3 style={styles.ctaTitle}>Interested in {name.split(" ")[0]}?</h3>
            <p style={styles.ctaSub}>Start a conversation and take the first step 💌</p>
          </div>
          <div style={styles.ctaBtns}>
            <button className="btn btn-outline" onClick={() => navigate("/matches")}>
              ← Browse More
            </button>
            <button className="btn btn-primary btn-lg" onClick={() => navigate(`/chat/${id}`)}>
              💬 Start Chatting
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Reusable sub-components ── */
function Section({ title, icon, children }) {
  return (
    <div style={secStyles.card}>
      <div style={secStyles.header}>
        <span style={secStyles.icon}>{icon}</span>
        <h3 style={secStyles.title}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, value }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      <span className="info-value">{value}</span>
    </div>
  );
}

/* ── Styles ── */
const secStyles = {
  card: {
    background: "white", borderRadius: 16, padding: "24px",
    border: "1px solid #E8DDD6",
    boxShadow: "0 2px 12px rgba(107,45,62,0.06)",
  },
  header: {
    display: "flex", alignItems: "center", gap: 10,
    marginBottom: 18, paddingBottom: 16, borderBottom: "1px solid #E8DDD6",
  },
  icon: { fontSize: "1.3rem" },
  title: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.3rem", fontWeight: 600, color: "#6B2D3E",
  },
};

const styles = {
  hero: {
    background: "linear-gradient(135deg, #6B2D3E 0%, #8B3A4E 50%, #A05A48 100%)",
    padding: "0 40px 44px",
  },
  heroInner: { maxWidth: 1100, margin: "0 auto" },
  backBtn: {
    display: "inline-flex", marginTop: 24, marginBottom: 28,
    color: "rgba(255,255,255,0.75)", background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.2)",
  },
  heroContent: {
    display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap",
  },
  avatar: {
    width: 110, height: 110, borderRadius: "50%", objectFit: "cover",
    border: "4px solid rgba(255,255,255,0.5)",
    flexShrink: 0,
  },
  avatarFallback: {
    width: 110, height: 110, borderRadius: "50%",
    background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)",
    border: "4px solid rgba(255,255,255,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "3rem", fontWeight: 600, color: "white",
    flexShrink: 0,
  },
  heroInfo: { flex: 1 },
  heroName: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2.6rem", fontWeight: 600, color: "white",
    marginBottom: 12, lineHeight: 1.15,
  },
  heroBadges: {
    display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12,
  },
  badge: {
    background: "rgba(255,255,255,0.15)", backdropFilter: "blur(4px)",
    border: "1px solid rgba(255,255,255,0.25)",
    color: "white", padding: "4px 12px",
    borderRadius: 50, fontSize: "0.8rem", fontWeight: 500,
  },
  heroOccupation: {
    fontSize: "0.9rem", color: "rgba(255,255,255,0.75)", marginTop: 4,
  },
  hobbiesRibbon: {
    background: "white",
    borderBottom: "1px solid #E8DDD6",
    padding: "16px 40px",
  },
  hobbiesInner: {
    maxWidth: 1100, margin: "0 auto",
    display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap",
  },
  hobbiesLabel: {
    fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase",
    letterSpacing: "0.08em", color: "#8B7D76", whiteSpace: "nowrap",
  },
  hobbiesTags: { display: "flex", flexWrap: "wrap", gap: 8 },
  hobbyTag: {
    background: "rgba(107,45,62,0.07)", color: "#6B2D3E",
    padding: "5px 14px", borderRadius: 50, fontSize: "0.82rem", fontWeight: 500,
  },
  body: {
    maxWidth: 1100, margin: "0 auto", padding: "36px 40px 60px",
  },
  grid: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 40,
  },
  cta: {
    background: "linear-gradient(135deg, #FDF3E7, #FAF6F0)",
    border: "1px solid #E5C97A", borderRadius: 16,
    padding: "28px 32px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: 20, flexWrap: "wrap",
  },
  ctaText: {},
  ctaTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.5rem", fontWeight: 600, color: "#6B2D3E", marginBottom: 4,
  },
  ctaSub: { fontSize: "0.88rem", color: "#8B7D76" },
  ctaBtns: { display: "flex", gap: 12, flexWrap: "wrap" },
  loadingPage: { padding: "0 40px" },
  loadingInner: { maxWidth: 1100, margin: "0 auto" },
  skeletonHero: { height: 240, borderRadius: 0, marginBottom: 32 },
  skeletonBody: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20,
  },
  skeletonCard: { height: 200, borderRadius: 16 },
  errorPage: {
    display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    minHeight: 400, textAlign: "center", padding: 40,
  },
  errorIcon: { fontSize: "3rem", marginBottom: 16 },
  errorTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.8rem", color: "#2C2420", marginBottom: 8,
  },
  errorSub: { color: "#8B7D76", marginBottom: 24 },
};

const aiStyles = {
  section: {
    background: "linear-gradient(135deg, #FFFBF0, #FFF8E8)",
    borderTop: "1px solid #E5C97A",
    borderBottom: "1px solid #E5C97A",
    padding: "28px 40px",
  },
  inner: {
    maxWidth: 1100, margin: "0 auto",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    gap: 20, flexWrap: "wrap", marginBottom: 0,
  },
  left: { flex: 1 },
  labelRow: { display: "flex", alignItems: "center", gap: 8, marginBottom: 6 },
  sparkle: { fontSize: "1.2rem" },
  label: { fontSize: "0.85rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8A6E20" },
  desc: { fontSize: "0.88rem", color: "#6B4C10", lineHeight: 1.5, maxWidth: 500 },
  generateBtn: {
    padding: "12px 24px", borderRadius: 50,
    background: "linear-gradient(135deg, #C9A84C, #E5C97A)",
    border: "none", cursor: "pointer",
    fontSize: "0.88rem", fontWeight: 600, color: "#3A2800",
    boxShadow: "0 4px 16px rgba(201,168,76,0.35)",
    fontFamily: "'DM Sans', sans-serif",
    transition: "all 0.2s", flexShrink: 0,
  },
  messageBox: {
    maxWidth: 1100, margin: "20px auto 0",
    background: "white", borderRadius: 14,
    border: "1px solid #E5C97A", padding: "20px 24px",
    boxShadow: "0 4px 16px rgba(201,168,76,0.12)",
  },
  messageHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  messageLabel: { fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#8A6E20" },
  copyBtn: {
    padding: "4px 12px", borderRadius: 50, border: "1px solid #E5C97A",
    background: "transparent", cursor: "pointer", fontSize: "0.75rem",
    color: "#8A6E20", fontFamily: "'DM Sans', sans-serif",
  },
  messageText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.15rem", color: "#3A2800", lineHeight: 1.7,
    fontStyle: "italic", margin: "0 0 16px",
  },
  messageFoot: { display: "flex", alignItems: "center", gap: 12 },
  regenBtn: {
    padding: "8px 16px", borderRadius: 50,
    background: "transparent", border: "1px dashed #C9A84C",
    cursor: "pointer", fontSize: "0.78rem", color: "#8A6E20",
    fontFamily: "'DM Sans', sans-serif",
  },
  loadingRow: { display: "flex", alignItems: "center", gap: 6 },
  loadingText: { fontSize: "0.82rem", color: "#8B7D76", marginLeft: 6 },
};
