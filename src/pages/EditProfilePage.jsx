import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

const TABS = ["Personal", "Career", "Family", "Extra"];

export default function EditProfilePage() {
  const navigate = useNavigate();
  const userId = sessionStorage.getItem("userId");
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const [form, setForm] = useState({
    email: "", name: "", gender: "", religion: "", caste: "", mobileNo: "",
    maritalStatus: "", dob: "",
    education: "", occupation: "", annualIncome: "", jobLocation: "",
    fatherOccupation: "", motherOccupation: "", familyType: "", familyStatus: "",
    age: "", height: "", weight: "", motherTongue: "", address: "",
    hobbies: ""
  });

  useEffect(() => {
    if (!userId) { navigate("/login"); return; }
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [login, personal, edu, extra, family] = await Promise.all([
        api.get(`/api/users/${userId}/login`),
        api.get(`/api/users/${userId}/personal-info`),
        api.get(`/api/users/${userId}/education`),
        api.get(`/api/users/${userId}/extra-info`),
        api.get(`/api/users/${userId}/family-details`),
      ]);
      setForm({
        email: login.data.email || "",
        name: personal.data.name || "",
        gender: personal.data.gender || "",
        religion: personal.data.religion || "",
        caste: personal.data.caste || "",
        mobileNo: personal.data.mobileNo || "",
        maritalStatus: personal.data.maritalStatus || "",
        dob: personal.data.dob || "",
        education: edu.data.higherEducation || "",
        occupation: edu.data.occupation || "",
        annualIncome: edu.data.annualIncome || "",
        jobLocation: edu.data.job_location || edu.data.jobLocation || "",
        fatherOccupation: family.data.fatherOccupation || "",
        motherOccupation: family.data.motherOccupation || "",
        familyType: family.data.familyType || "",
        familyStatus: family.data.familyStatus || "",
        age: extra.data.age || "",
        height: extra.data.height || "",
        weight: extra.data.weight || "",
        motherTongue: extra.data.motherTongue || "",
        address: extra.data.address || "",
        hobbies: (extra.data.hobbies || []).join(", "),
      });
      if (extra.data.image) setPreview(`data:image/jpeg;base64,${extra.data.image}`);
    } catch (err) {
      console.error("Load failed", err);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = e => {
    const file = e.target.files[0];
    if (file) { setImageFile(file); setPreview(URL.createObjectURL(file)); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...form,
        mobileNo: form.mobileNo ? Number(form.mobileNo) : undefined,
        annualIncome: form.annualIncome ? Number(form.annualIncome) : undefined,
        age: form.age ? Number(form.age) : undefined,
        height: form.height ? Number(form.height) : undefined,
        weight: form.weight ? Number(form.weight) : undefined,
        hobbies: form.hobbies ? form.hobbies.split(",").map(h => h.trim()).filter(Boolean) : [],
      };
      await api.put(`/api/users/${userId}/profile`, payload);

      if (imageFile) {
        const fd = new FormData();
        fd.append("image", imageFile);
        await api.post(`/api/users/${userId}/image`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      setToast({ msg: "Profile updated successfully!", type: "success" });
    } catch (err) {
      console.error(err);
      setToast({ msg: "Update failed. Please try again.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const F = (props) => (
    <div className="form-group">
      <label className="form-label">{props.label}</label>
      {props.options ? (
        <select name={props.name} value={form[props.name]} onChange={handleChange}
          className="form-input form-select">
          <option value="">Select {props.label}</option>
          {props.options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={props.type || "text"} name={props.name} value={form[props.name]}
          onChange={handleChange} className="form-input" placeholder={props.placeholder || props.label} />
      )}
    </div>
  );

  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/profile")}
              style={{ marginBottom: 10, color: "rgba(255,255,255,0.8)" }}>
              ← Back to Profile
            </button>
            <h1 style={styles.pageTitle}>Edit Profile ✏️</h1>
            <p style={styles.pageSub}>Keep your information accurate for better matches</p>
          </div>
          {preview && (
            <div style={styles.previewWrap}>
              <img src={preview} alt="Profile" style={styles.previewImg} />
              <label style={styles.changePhotoBtn}>
                📷 Change Photo
                <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
              </label>
            </div>
          )}
        </div>
      </div>

      {!preview && (
        <div style={styles.uploadBanner}>
          <span>📷 Add a profile photo to get more matches</span>
          <label className="btn btn-gold btn-sm" style={{ cursor: "pointer" }}>
            Upload Photo
            <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: "none" }} />
          </label>
        </div>
      )}

      {/* Tab navigation */}
      <div style={styles.tabBar}>
        {TABS.map((t, i) => (
          <button key={t} style={{ ...styles.tabBtn, ...(i === tab ? styles.tabActive : {}) }}
            onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </div>

      {/* Form */}
      <div style={styles.body}>
        {loading ? (
          <div style={{ padding: 40 }}>
            {[1,2,3,4].map(i => (
              <div key={i} className="skeleton" style={{ height: 48, borderRadius: 10, marginBottom: 16 }} />
            ))}
          </div>
        ) : (
          <div style={styles.formCard}>
            <div style={styles.fieldsGrid}>
              {tab === 0 && <>
                <F label="Full Name" name="name" />
                <F label="Email" name="email" type="email" />
                <F label="Mobile Number" name="mobileNo" type="number" />
                <F label="Date of Birth" name="dob" type="date" />
                <F label="Gender" name="gender" options={["Male", "Female"]} />
                <F label="Religion" name="religion" options={["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Other"]} />
                <F label="Caste" name="caste" />
                <F label="Marital Status" name="maritalStatus" options={["Never Married", "Divorced", "Widowed", "Awaiting Divorce"]} />
              </>}
              {tab === 1 && <>
                <F label="Highest Education" name="education" options={["High School", "Diploma", "Bachelor's", "Master's", "PhD", "Other"]} />
                <F label="Occupation" name="occupation" />
                <F label="Annual Income (₹)" name="annualIncome" type="number" />
                <F label="Job Location" name="jobLocation" />
              </>}
              {tab === 2 && <>
                <F label="Father's Occupation" name="fatherOccupation" />
                <F label="Mother's Occupation" name="motherOccupation" />
                <F label="Family Type" name="familyType" options={["Nuclear", "Joint", "Extended"]} />
                <F label="Family Status" name="familyStatus" options={["Middle Class", "Upper Middle Class", "Rich", "Affluent"]} />
              </>}
              {tab === 3 && <>
                <F label="Age" name="age" type="number" />
                <F label="Height (cm)" name="height" type="number" />
                <F label="Weight (kg)" name="weight" type="number" />
                <F label="Mother Tongue" name="motherTongue" options={["Hindi", "Marathi", "Tamil", "Telugu", "Kannada", "Malayalam", "Bengali", "Gujarati", "Punjabi", "Other"]} />
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">Address / City</label>
                  <input name="address" value={form.address} onChange={handleChange}
                    className="form-input" placeholder="Your city or address" />
                </div>
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label className="form-label">Hobbies <span style={{ color: "#8B7D76", fontSize: "0.7rem" }}>(comma separated)</span></label>
                  <input name="hobbies" value={form.hobbies} onChange={handleChange}
                    className="form-input" placeholder="Reading, Cooking, Travelling" />
                </div>
              </>}
            </div>

            <div style={styles.btnRow}>
              <div style={{ display: "flex", gap: 10 }}>
                {tab > 0 && <button className="btn btn-ghost" onClick={() => setTab(t => t - 1)}>← Previous</button>}
                {tab < TABS.length - 1 && <button className="btn btn-outline" onClick={() => setTab(t => t + 1)}>Next →</button>}
              </div>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Changes ✓"}
              </button>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

const styles = {
  header: {
    background: "linear-gradient(135deg, #6B2D3E, #A05A48)",
    padding: "40px 40px 32px",
  },
  headerInner: {
    maxWidth: 900, margin: "0 auto",
    display: "flex", justifyContent: "space-between", alignItems: "flex-start",
  },
  pageTitle: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: "2.4rem", fontWeight: 600, color: "white",
  },
  pageSub: { fontSize: "0.88rem", color: "rgba(255,255,255,0.7)", marginTop: 6 },
  previewWrap: { display: "flex", flexDirection: "column", alignItems: "center", gap: 10 },
  previewImg: {
    width: 90, height: 90, borderRadius: "50%", objectFit: "cover",
    border: "3px solid rgba(255,255,255,0.5)",
  },
  changePhotoBtn: {
    fontSize: "0.78rem", color: "rgba(255,255,255,0.8)",
    cursor: "pointer", background: "rgba(255,255,255,0.15)",
    padding: "5px 12px", borderRadius: 50,
    border: "1px solid rgba(255,255,255,0.2)",
  },
  uploadBanner: {
    background: "linear-gradient(90deg, #FDF3E7, #FAF6F0)",
    border: "1px solid #E5C97A", borderTop: "none",
    padding: "12px 40px",
    display: "flex", alignItems: "center", justifyContent: "space-between",
    fontSize: "0.88rem", color: "#8A6E20",
  },
  tabBar: {
    display: "flex",
    background: "white",
    borderBottom: "1px solid #E8DDD6",
    padding: "0 40px",
    maxWidth: "none",
    gap: 4,
  },
  tabBtn: {
    padding: "14px 22px", border: "none", background: "transparent",
    cursor: "pointer", fontSize: "0.88rem", fontWeight: 500,
    color: "#8B7D76", borderBottom: "2.5px solid transparent",
    transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif",
  },
  tabActive: {
    color: "#6B2D3E", borderBottomColor: "#6B2D3E",
    fontWeight: 600,
  },
  body: { maxWidth: 900, margin: "32px auto", padding: "0 40px 60px" },
  formCard: {
    background: "white", borderRadius: 20, padding: "36px 40px",
    border: "1px solid #E8DDD6",
    boxShadow: "0 4px 24px rgba(107,45,62,0.08)",
  },
  fieldsGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 28px" },
  btnRow: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    marginTop: 32, paddingTop: 24, borderTop: "1px solid #E8DDD6",
  },
};
