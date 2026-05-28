import React, { useState } from "react";
import api from "../api/axiosConfig";
import { useNavigate, Link } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/api/auth/login", { email, password });
      sessionStorage.setItem("token", res.data.token);
      sessionStorage.setItem("userId", res.data.userId);
      navigate("/dashboard");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Left decorative panel */}
      <div style={styles.leftPanel}>
        <div style={styles.leftContent}>
          <div style={styles.ornamentRow}>
            <span style={styles.ornLine}></span>
            <span style={styles.ornText}>EST. 2024</span>
            <span style={styles.ornLine}></span>
          </div>
          <h1 style={styles.heroTitle}>
            Find Your<br />
            <em style={styles.heroItalic}>Perfect Match</em>
          </h1>
          <p style={styles.heroSub}>
            Where tradition meets modernity. Connect with compatible souls who share your values and vision.
          </p>
          <div style={styles.statsRow}>
            {[["10K+", "Profiles"], ["98%", "Success Rate"], ["50+", "Communities"]].map(([n, l]) => (
              <div key={l} style={styles.statItem}>
                <span style={styles.statNum}>{n}</span>
                <span style={styles.statLabel}>{l}</span>
              </div>
            ))}
          </div>
          <div style={styles.floatingCard}>
            <span style={styles.floatEmoji}>💍</span>
            <div>
              <div style={styles.floatTitle}>Priya & Arjun</div>
              <div style={styles.floatSub}>Matched 3 months ago · Now engaged</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={styles.rightPanel}>
        <div style={styles.formBox}>
          <div style={styles.logoArea}>
            <span style={styles.logoText}>Match<span style={styles.logoAccent}>ify</span></span>
          </div>

          <h2 style={styles.formTitle}>Welcome Back</h2>
          <p style={styles.formSub}>Sign in to continue your journey</p>

          {error && (
            <div style={styles.errorBox}>{error}</div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              style={{ marginTop: 8 }}
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="divider">or</div>

          <p style={styles.registerPrompt}>
            New to Matchify?{" "}
            <Link to="/register" style={styles.registerLink}>Create your profile →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: {
    display: "flex",
    minHeight: "100vh",
  },
  leftPanel: {
    flex: 1,
    background: "linear-gradient(150deg, #6B2D3E 0%, #8B3A4E 40%, #A05A48 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 50px",
    position: "relative",
    overflow: "hidden",
  },
  leftContent: {
    position: "relative",
    zIndex: 1,
    color: "white",
    maxWidth: 420,
  },
  ornamentRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    marginBottom: 28,
  },
  ornLine: {
    flex: 1,
    height: 1,
    background: "rgba(255,255,255,0.3)",
  },
  ornText: {
    fontSize: "0.7rem",
    letterSpacing: "0.15em",
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.7)",
    fontWeight: 600,
  },
  heroTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "3.2rem",
    fontWeight: 600,
    lineHeight: 1.15,
    marginBottom: 18,
  },
  heroItalic: {
    fontStyle: "italic",
    color: "#E5C97A",
  },
  heroSub: {
    fontSize: "0.95rem",
    lineHeight: 1.7,
    color: "rgba(255,255,255,0.75)",
    marginBottom: 40,
  },
  statsRow: {
    display: "flex",
    gap: 32,
    marginBottom: 40,
  },
  statItem: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  statNum: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.8rem",
    fontWeight: 600,
    color: "#E5C97A",
  },
  statLabel: {
    fontSize: "0.75rem",
    color: "rgba(255,255,255,0.6)",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
  },
  floatingCard: {
    background: "rgba(255,255,255,0.12)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255,255,255,0.2)",
    borderRadius: 14,
    padding: "16px 20px",
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  floatEmoji: { fontSize: "1.8rem" },
  floatTitle: { fontSize: "0.9rem", fontWeight: 600, color: "white" },
  floatSub: { fontSize: "0.78rem", color: "rgba(255,255,255,0.65)", marginTop: 2 },
  rightPanel: {
    width: "44%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px",
    background: "#FAF6F0",
  },
  formBox: {
    width: "100%",
    maxWidth: 400,
    animation: "fadeUp 0.5s ease",
  },
  logoArea: {
    marginBottom: 32,
  },
  logoText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "1.9rem",
    fontWeight: 600,
    color: "#6B2D3E",
  },
  logoAccent: { color: "#C9A84C" },
  formTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2rem",
    fontWeight: 600,
    color: "#2C2420",
    marginBottom: 6,
  },
  formSub: {
    fontSize: "0.88rem",
    color: "#8B7D76",
    marginBottom: 28,
  },
  errorBox: {
    background: "rgba(160,90,72,0.1)",
    border: "1px solid rgba(160,90,72,0.3)",
    color: "#A05A48",
    padding: "12px 16px",
    borderRadius: 10,
    fontSize: "0.85rem",
    marginBottom: 18,
  },
  registerPrompt: {
    fontSize: "0.87rem",
    color: "#8B7D76",
    textAlign: "center",
    marginTop: 16,
  },
  registerLink: {
    color: "#6B2D3E",
    fontWeight: 600,
    textDecoration: "none",
  },
};
