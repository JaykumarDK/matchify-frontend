import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import Navbar from "../components/Navbar";

export default function ProfilePage() {
  const navigate = useNavigate();
  const [data, setData] = useState({ login: {}, personal: {}, extra: {}, education: {}, family: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = sessionStorage.getItem("userId");
    if (!userId) { navigate("/login"); return; }

    Promise.all([
      api.get(`/api/users/${userId}/login`),
      api.get(`/api/users/${userId}/personal-info`),
      api.get(`/api/users/${userId}/extra-info`),
      api.get(`/api/users/${userId}/education`),
      api.get(`/api/users/${userId}/family-details`),
    ]).then(([login, personal, extra, education, family]) => {
      setData({ login: login.data, personal: personal.data, extra: extra.data, education: education.data, family: family.data });
    }).catch(console.error).finally(() => setLoading(false));
  }, [navigate]);

  const name = data.personal?.name || "—";
  const firstLetter = name.charAt(0).toUpperCase();

  if (loading) return (
    <div className="page-wrapper">
      <Navbar />
      <div style={styles.loadingWrap}>
        <div style={styles.skeletonAvatar} className="skeleton" />
        <div style={{ marginTop: 16 }}>
          {[180, 120, 220].map(w => (
            <div key={w} className="skeleton" style={{ width: w, height: 16, borderRadius: 8, marginBottom: 10 }} />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Profile hero */}
      <div style={styles.hero}>
        <div style={styles.heroInner}>
          {data.extra?.image ? (
            <img src={`data:image/jpeg;base64,${data.extra.image}`} style={styles.avatar} alt="profile" />
          ) : (
            <div style={styles.avatarFallback}>{firstLetter}</div>
          )}
          <div style={styles.heroInfo}>
            <h1 style={styles.heroName}>{name}</h1>
            <div style={styles.heroBadges}>
              {data.personal?.age && <span className="badge badge-rose">{data.extra?.age} yrs</span>}
              {data.personal?.religion && <span className="badge badge-gold">{data.personal.religion}</span>}
              {data.education?.jobLocation && <span className="badge badge-green">📍 {data.education.job_location || data.education.jobLocation}</span>}
            </div>
            <p style={styles.heroEmail}>✉ {data.login?.email}</p>
          </div>
          <button className="btn btn-gold" style={{ alignSelf: "flex-start" }} onClick={() => navigate("/edit-profile")}>
            Edit Profile ✏️
          </button>
        </div>
      </div>

      {/* Profile sections */}
      <div style={styles.body}>
        <div style={styles.grid}>
          {/* Personal */}
          <Section title="Personal Information" icon="👤">
            <InfoRow label="Full Name" value={data.personal?.name} />
            <InfoRow label="Date of Birth" value={data.personal?.dob} />
            <InfoRow label="Gender" value={data.personal?.gender} />
            <InfoRow label="Religion" value={data.personal?.religion} />
            <InfoRow label="Caste" value={data.personal?.caste} />
            <InfoRow label="Marital Status" value={data.personal?.maritalStatus} />
            <InfoRow label="Mobile" value={data.personal?.mobileNo} />
          </Section>

          {/* Education */}
          <Section title="Education & Career" icon="🎓">
            <InfoRow label="Education" value={data.education?.higherEducation} />
            <InfoRow label="Occupation" value={data.education?.occupation} />
            <InfoRow label="Annual Income" value={data.education?.annualIncome ? `₹${Number(data.education.annualIncome).toLocaleString()}` : null} />
            <InfoRow label="Job Location" value={data.education?.job_location || data.education?.jobLocation} />
          </Section>

          {/* Extra Info */}
          <Section title="Additional Details" icon="📋">
            <InfoRow label="Age" value={data.extra?.age ? `${data.extra.age} years` : null} />
            <InfoRow label="Height" value={data.extra?.height ? `${data.extra.height} cm` : null} />
            <InfoRow label="Weight" value={data.extra?.weight ? `${data.extra.weight} kg` : null} />
            <InfoRow label="Mother Tongue" value={data.extra?.motherTongue} />
            <InfoRow label="Address" value={data.extra?.address} />
            {data.extra?.hobbies?.length > 0 && (
              <div style={styles.hobbiesRow}>
                <span style={styles.infoLabel}>Hobbies</span>
                <div style={styles.hobbiesTags}>
                  {data.extra.hobbies.map(h => (
                    <span key={h} style={styles.hobbyTag}>{h}</span>
                  ))}
                </div>
              </div>
            )}
          </Section>

          {/* Family */}
          <Section title="Family Details" icon="🏠">
            <InfoRow label="Father's Occupation" value={data.family?.fatherOccupation} />
            <InfoRow label="Mother's Occupation" value={data.family?.motherOccupation} />
            <InfoRow label="Family Type" value={data.family?.familyType} />
            <InfoRow label="Family Status" value={data.family?.familyStatus} />
            <InfoRow label="Siblings" value={data.family?.siblingCount !== undefined ? data.family.siblingCount : null} />
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div style={sStyles.card}>
      <div style={sStyles.cardHeader}>
        <span style={sStyles.cardIcon}>{icon}</span>
        <h3 style={sStyles.cardTitle}>{title}</h3>
      </div>
      <div>{children}</div>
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

const sStyles = {
  card: {
    background: "white", borderRadius: 16, padding: "24px",
    border: "1px solid #E8DDD6", boxShadow: "0 2px 12px rgba(107,45,62,0.06)",
  },
  cardHeader: {
    display: "flex", alignItems: "center", gap: 10, marginBottom: 18,
    paddingBottom: 16, borderBottom: "1px solid #E8DDD6",
  },
  cardIcon: { fontSize: "1.3rem" },
  cardTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.3rem", fontWeight: 600, color: "#6B2D3E",
  },
};

const styles = {
  hero: {
    background: "linear-gradient(135deg, #6B2D3E, #A05A48)",
    padding: "44px 40px",
  },
  heroInner: {
    maxWidth: 1100, margin: "0 auto",
    display: "flex", alignItems: "center", gap: 28, flexWrap: "wrap",
  },
  avatar: {
    width: 100, height: 100, borderRadius: "50%", objectFit: "cover",
    border: "4px solid rgba(255,255,255,0.5)",
  },
  avatarFallback: {
    width: 100, height: 100, borderRadius: "50%",
    background: "rgba(255,255,255,0.2)", backdropFilter: "blur(8px)",
    border: "4px solid rgba(255,255,255,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2.8rem", fontWeight: 600, color: "white",
  },
  heroInfo: { flex: 1 },
  heroName: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2.4rem", fontWeight: 600, color: "white", marginBottom: 10,
  },
  heroBadges: { display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 },
  heroEmail: { fontSize: "0.88rem", color: "rgba(255,255,255,0.7)" },
  body: { maxWidth: 1100, margin: "0 auto", padding: "36px 40px 60px" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 },
  loadingWrap: { display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 80 },
  skeletonAvatar: { width: 100, height: 100, borderRadius: "50%" },
  hobbiesRow: { paddingTop: 10 },
  infoLabel: { fontSize: "0.78rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "#8B7D76", display: "block", marginBottom: 8 },
  hobbiesTags: { display: "flex", flexWrap: "wrap", gap: 6 },
  hobbyTag: {
    background: "rgba(107,45,62,0.08)", color: "#6B2D3E",
    padding: "4px 12px", borderRadius: 50, fontSize: "0.8rem", fontWeight: 500,
  },
};
