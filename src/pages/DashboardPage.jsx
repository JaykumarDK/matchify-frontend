import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import Navbar from "../components/Navbar";

export default function DashboardPage() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = sessionStorage.getItem("token");
    const userId = sessionStorage.getItem("userId");
    if (!token) { navigate("/login"); return; }

    Promise.all([
      api.get(`/api/users/${userId}/personal-info`),
      api.get(`/api/users/${userId}/extra-info`),
    ]).then(([personal, extra]) => {
      setProfile({ ...personal.data, ...extra.data });
    }).catch(console.error).finally(() => setLoading(false));
  }, [navigate]);

  const userName = profile?.name || "Welcome";
  const firstLetter = userName.charAt(0).toUpperCase();

  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Hero banner */}
      <div style={styles.hero}>
        <div style={styles.heroInner}>
          <div style={styles.greeting}>
            <div className="ornament" style={{ color: "#E5C97A" }}>Your Journey</div>
            <h1 style={styles.heroTitle}>
              {loading ? "Welcome back" : `Namaste, ${userName.split(" ")[0]}`} 🙏
            </h1>
            <p style={styles.heroSub}>
              Your path to finding your perfect match continues. Let's explore today.
            </p>
          </div>
          <div style={styles.avatarBlock}>
            {profile?.image ? (
              <img src={`data:image/jpeg;base64,${profile.image}`}
                style={styles.avatarImg} alt="Profile" />
            ) : (
              <div style={styles.avatarPlaceholder}>{firstLetter}</div>
            )}
            <div style={styles.avatarInfo}>
              {!loading && <div style={styles.avatarName}>{userName}</div>}
              <div style={styles.avatarBadge}>Active Profile</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>What would you like to do?</h2>
        <div style={styles.actionGrid}>
          {[
            {
              icon: "💕", title: "Find Matches", subtitle: "Discover profiles tailored to you",
              color: "#6B2D3E", route: "/matches", btnLabel: "Explore Matches"
            },
            {
              icon: "👤", title: "View Profile", subtitle: "Review and showcase your profile",
              color: "#C9A84C", route: "/profile", btnLabel: "My Profile"
            },
            {
              icon: "✏️", title: "Edit Profile", subtitle: "Keep your information up to date",
              color: "#A05A48", route: "/edit-profile", btnLabel: "Update Profile"
            },
          ].map((item) => (
            <div key={item.title} style={styles.actionCard}>
              <div style={{ ...styles.actionIcon, background: item.color + "15" }}>
                <span style={{ fontSize: "2rem" }}>{item.icon}</span>
              </div>
              <h3 style={styles.actionTitle}>{item.title}</h3>
              <p style={styles.actionSub}>{item.subtitle}</p>
              <button
                className="btn btn-outline btn-sm"
                style={{ marginTop: "auto", borderColor: item.color, color: item.color }}
                onClick={() => navigate(item.route)}
              >
                {item.btnLabel} →
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Profile completion tip */}
      <div style={styles.section}>
        <div style={styles.tipCard}>
          <div style={styles.tipLeft}>
            <span style={styles.tipIcon}>✨</span>
            <div>
              <div style={styles.tipTitle}>Complete your profile for better matches</div>
              <div style={styles.tipSub}>Profiles with photos receive 5× more connections</div>
            </div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => navigate("/edit-profile")}>
            Complete Profile
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  hero: {
    background: "linear-gradient(135deg, #6B2D3E 0%, #8B3A4E 50%, #A05A48 100%)",
    padding: "52px 40px",
    color: "white",
  },
  heroInner: {
    maxWidth: 1100, margin: "0 auto",
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24,
    flexWrap: "wrap",
  },
  greeting: { flex: 1 },
  heroTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2.8rem", fontWeight: 600, lineHeight: 1.2,
    marginTop: 10, marginBottom: 12,
  },
  heroSub: { fontSize: "0.95rem", color: "rgba(255,255,255,0.75)", lineHeight: 1.6, maxWidth: 400 },
  avatarBlock: {
    display: "flex", flexDirection: "column", alignItems: "center", gap: 12,
  },
  avatarImg: {
    width: 90, height: 90, borderRadius: "50%", objectFit: "cover",
    border: "3px solid rgba(255,255,255,0.6)",
  },
  avatarPlaceholder: {
    width: 90, height: 90, borderRadius: "50%",
    background: "rgba(255,255,255,0.2)",
    backdropFilter: "blur(8px)",
    border: "3px solid rgba(255,255,255,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2.2rem", fontWeight: 600, color: "white",
  },
  avatarName: { fontSize: "0.95rem", fontWeight: 600, color: "white", textAlign: "center" },
  avatarBadge: {
    background: "rgba(255,255,255,0.15)", borderRadius: "50px",
    padding: "3px 12px", fontSize: "0.72rem", color: "rgba(255,255,255,0.85)",
    border: "1px solid rgba(255,255,255,0.2)",
  },
  section: { maxWidth: 1100, margin: "0 auto", padding: "40px 40px 0" },
  sectionTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.8rem", fontWeight: 600, color: "#2C2420", marginBottom: 24,
  },
  actionGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 20, marginBottom: 40 },
  actionCard: {
    background: "white", borderRadius: 16, padding: "28px 24px",
    border: "1px solid #E8DDD6", boxShadow: "0 2px 12px rgba(107,45,62,0.06)",
    display: "flex", flexDirection: "column", gap: 8,
    transition: "all 0.3s ease", cursor: "default",
    minHeight: 220,
  },
  actionIcon: {
    width: 56, height: 56, borderRadius: 14,
    display: "flex", alignItems: "center", justifyContent: "center",
    marginBottom: 8,
  },
  actionTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.3rem", fontWeight: 600, color: "#2C2420",
  },
  actionSub: { fontSize: "0.85rem", color: "#8B7D76", lineHeight: 1.5 },
  tipCard: {
    background: "linear-gradient(135deg, #FDF3E7, #FAF6F0)",
    border: "1px solid #E5C97A",
    borderRadius: 14, padding: "20px 24px",
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16,
    marginBottom: 60, flexWrap: "wrap",
  },
  tipLeft: { display: "flex", alignItems: "center", gap: 14 },
  tipIcon: { fontSize: "1.8rem" },
  tipTitle: { fontSize: "0.95rem", fontWeight: 600, color: "#2C2420" },
  tipSub: { fontSize: "0.82rem", color: "#8B7D76", marginTop: 2 },
};
