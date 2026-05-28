import React, { useState } from "react";
import api from "../api/axiosConfig";
import { useNavigate, Link } from "react-router-dom";

const STEPS = ["Account", "Personal", "Family", "Education", "Extra Info"];

const INIT = {
  email: "", password: "",
  name: "", dob: "", gender: "", religion: "", caste: "", maritalStatus: "", mobileNo: "",
  fatherOccupation: "", motherOccupation: "", familyType: "", familyStatus: "", siblingCount: "",
  higherEducation: "", occupation: "", annualIncome: "", jobLocation: "",
  age: "", address: "", motherTongue: "", height: "", weight: "", hobbies: ""
};

export default function RegisterPage() {
  const navigate = useNavigate();

  // ── state ──
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INIT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      const payload = {
        ...form,
        mobileNo:    Number(form.mobileNo),
        siblingCount: Number(form.siblingCount),
        annualIncome: Number(form.annualIncome),
        age:    Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        hobbies: form.hobbies.split(",").map(h => h.trim()).filter(Boolean)
      };
      await api.post("/api/users/register", payload);
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── success screen ──
  if (success) return (
    <div style={styles.successPage}>
      <div style={styles.successCard}>
        <div style={styles.successIcon}>💍</div>
        <h2 style={styles.successTitle}>Profile Created!</h2>
        <p style={styles.successText}>
          Welcome to Matchify. Your journey to finding the perfect match begins now.
        </p>
        <button className="btn btn-primary btn-lg" onClick={() => navigate("/login")}>
          Sign In to Continue →
        </button>
      </div>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <Link to="/login" style={styles.backLink}>← Back to Login</Link>
          <div style={styles.logoText}>
            Match<span style={{ color: "#C9A84C" }}>ify</span>
          </div>
        </div>

        <div style={styles.content}>

          {/* Step indicator */}
          <div style={styles.stepBar}>
            {STEPS.map((s, i) => (
              <React.Fragment key={s}>
                <div style={styles.stepItem}>
                  <div style={{
                    ...styles.stepCircle,
                    ...(i < step ? styles.stepDone : i === step ? styles.stepActive : styles.stepInactive)
                  }}>
                    {i < step ? "✓" : i + 1}
                  </div>
                  <span style={{ ...styles.stepLabel, color: i <= step ? "#6B2D3E" : "#8B7D76" }}>
                    {s}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ ...styles.stepLine, background: i < step ? "#6B2D3E" : "#E8DDD6" }} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Form card */}
          <div style={styles.formCard}>
            <div style={styles.stepTitle}>
              <div className="ornament">{STEPS[step]}</div>
              <h2 style={styles.sectionHeading}>{getSectionTitle(step)}</h2>
            </div>

            {error && <div style={styles.errorBox}>{error}</div>}

            <div style={styles.fieldsGrid}>
              {renderStep(step, form, handleChange)}
            </div>

            <div style={styles.btnRow}>
              {step > 0 && (
                <button className="btn btn-ghost" onClick={() => setStep(s => s - 1)}>
                  ← Back
                </button>
              )}
              <div style={{ flex: 1 }} />
              {step < STEPS.length - 1 ? (
                <button className="btn btn-primary" onClick={() => setStep(s => s + 1)}>
                  Continue →
                </button>
              ) : (
                <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
                  {loading ? "Creating Profile..." : "Create Profile 💍"}
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// ── helpers ──

function getSectionTitle(step) {
  return [
    "Create your account",
    "Tell us about yourself",
    "Share your family background",
    "Your education & career",
    "Additional details"
  ][step];
}

function Field({ label, name, value, onChange, type = "text", placeholder, options }) {
  if (options) return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <select name={name} value={value} onChange={onChange} className="form-input form-select">
        <option value="">Select {label}</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <input
        type={type} name={name} value={value} onChange={onChange}
        className="form-input" placeholder={placeholder || label}
      />
    </div>
  );
}

function renderStep(step, form, handleChange) {
  const F = (p) => <Field {...p} value={form[p.name]} onChange={handleChange} />;

  switch (step) {
    case 0: return <>
      <F label="Email Address" name="email" type="email" placeholder="you@example.com" />
      <F label="Password"      name="password" type="password" placeholder="Min 8 characters" />
    </>;

    case 1: return <>
      <F label="Full Name"      name="name"          placeholder="Your full name" />
      <F label="Date of Birth"  name="dob"           type="date" />
      <F label="Gender"         name="gender"        options={["Male", "Female"]} />
      <F label="Religion"       name="religion"      options={["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Other"]} />
      <F label="Caste"          name="caste"         placeholder="Enter your caste" />
      <F label="Marital Status" name="maritalStatus" options={["Never Married", "Divorced", "Widowed", "Awaiting Divorce"]} />
      <F label="Mobile Number"  name="mobileNo"      type="number" placeholder="10-digit mobile number" />
    </>;

    case 2: return <>
      <F label="Father's Occupation" name="fatherOccupation" placeholder="e.g. Business, Service" />
      <F label="Mother's Occupation" name="motherOccupation" placeholder="e.g. Homemaker, Teacher" />
      <F label="Family Type"         name="familyType"   options={["Nuclear", "Joint", "Extended"]} />
      <F label="Family Status"       name="familyStatus" options={["Middle Class", "Upper Middle Class", "Rich", "Affluent"]} />
      <F label="Sibling Count"       name="siblingCount" type="number" placeholder="0" />
    </>;

    case 3: return <>
      <F label="Highest Education" name="higherEducation" options={["High School", "Diploma", "Bachelor's", "Master's", "PhD", "Other"]} />
      <F label="Occupation"        name="occupation"    placeholder="e.g. Software Engineer" />
      <F label="Annual Income (₹)" name="annualIncome"  type="number" placeholder="e.g. 800000" />
      <F label="Job Location"      name="jobLocation"   placeholder="e.g. Mumbai, Delhi" />
    </>;

    case 4: return <>
      <F label="Age"          name="age"         type="number" placeholder="Your age" />
      <F label="Height (cm)"  name="height"      type="number" placeholder="e.g. 165" />
      <F label="Weight (kg)"  name="weight"      type="number" placeholder="e.g. 60" />
      <F label="Mother Tongue" name="motherTongue" options={["Hindi", "Marathi", "Tamil", "Telugu", "Kannada", "Malayalam", "Bengali", "Gujarati", "Punjabi", "Other"]} />
      <F label="Address / City" name="address"   placeholder="Your city or full address" />
      <div className="form-group" style={{ gridColumn: "1 / -1" }}>
        <label className="form-label">
          Hobbies <span style={{ color: "#8B7D76", fontSize: "0.7rem" }}>(comma separated)</span>
        </label>
        <input
          type="text" name="hobbies" value={form.hobbies} onChange={handleChange}
          className="form-input" placeholder="Reading, Cooking, Travelling"
        />
      </div>
    </>;

    default: return null;
  }
}

// ── styles ──
const styles = {
  page: { minHeight: "100vh", background: "#FAF6F0", padding: "0 0 60px" },
  container: { maxWidth: 780, margin: "0 auto", padding: "0 24px" },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "24px 0", marginBottom: 8,
  },
  backLink: { fontSize: "0.85rem", color: "#8B7D76", textDecoration: "none" },
  logoText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.6rem", fontWeight: 600, color: "#6B2D3E",
  },
  content: {},
  stepBar: {
    display: "flex", alignItems: "center", marginBottom: 32,
    overflowX: "auto", paddingBottom: 4,
  },
  stepItem: { display: "flex", flexDirection: "column", alignItems: "center", gap: 6 },
  stepCircle: {
    width: 36, height: 36, borderRadius: "50%",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "0.82rem", fontWeight: 700, transition: "all 0.2s",
  },
  stepActive:   { background: "#6B2D3E", color: "white", boxShadow: "0 4px 12px rgba(107,45,62,0.3)" },
  stepDone:     { background: "#C9A84C", color: "white" },
  stepInactive: { background: "#E8DDD6", color: "#8B7D76" },
  stepLabel: { fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.04em", whiteSpace: "nowrap" },
  stepLine:  { flex: 1, height: 2, margin: "0 8px", marginBottom: 24, transition: "background 0.3s" },
  formCard: {
    background: "white", borderRadius: 20, padding: "36px 40px",
    boxShadow: "0 8px 40px rgba(107,45,62,0.1)", border: "1px solid #E8DDD6",
  },
  stepTitle:      { marginBottom: 28 },
  sectionHeading: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.8rem", fontWeight: 600, color: "#2C2420", marginTop: 8,
  },
  fieldsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px" },
  errorBox: {
    background: "rgba(160,90,72,0.1)", border: "1px solid rgba(160,90,72,0.25)",
    color: "#A05A48", padding: "12px 16px", borderRadius: 10,
    fontSize: "0.85rem", marginBottom: 20,
  },
  btnRow: {
    display: "flex", alignItems: "center", gap: 12,
    marginTop: 32, paddingTop: 24, borderTop: "1px solid #E8DDD6",
  },
  successPage: {
    minHeight: "100vh",
    background: "linear-gradient(150deg, #6B2D3E 0%, #A05A48 100%)",
    display: "flex", alignItems: "center", justifyContent: "center",
  },
  successCard: {
    background: "white", borderRadius: 24, padding: "52px 48px",
    textAlign: "center", maxWidth: 440,
    boxShadow: "0 24px 80px rgba(0,0,0,0.2)",
  },
  successIcon:  { fontSize: "3.5rem", marginBottom: 20 },
  successTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2.2rem", fontWeight: 600, color: "#6B2D3E", marginBottom: 12,
  },
  successText: { color: "#8B7D76", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: 32 },
};