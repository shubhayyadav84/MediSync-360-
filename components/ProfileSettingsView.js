"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Lock, Palette, Save, Sliders, Trash2, Upload, User } from "lucide-react";

export default function ProfileSettingsView({ onResetDemo, loading }) {
  const router = useRouter();
  const fileRef = useRef(null);
  const [subTab, setSubTab] = useState("profile");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("dispatcher");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [language, setLanguage] = useState("English");
  const [compactMode, setCompactMode] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("medisync_user");
      if (raw) {
        const u = JSON.parse(raw);
        const parts = (u.name || "MediSync User").trim().split(" ");
        setFirstName(parts[0] || "");
        setLastName(parts.slice(1).join(" "));
        setEmail(u.email || "user@medisync360.in");
        setRole(u.role || "dispatcher");
        setAvatarUrl(u.avatarUrl || "");
        setLanguage(u.language || "English");
      }
    } catch {}
  }, []);

  function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(String(reader.result || ""));
    };
    reader.readAsDataURL(file);
  }

  function handleSave(e) {
    e.preventDefault();
    const fullName = `${firstName} ${lastName}`.trim() || email.split("@")[0];
    try {
      const raw = localStorage.getItem("medisync_user");
      const prev = raw ? JSON.parse(raw) : {};
      const updated = { ...prev, name: fullName, avatarUrl, language };
      localStorage.setItem("medisync_user", JSON.stringify(updated));
      window.dispatchEvent(new Event("medisync_user_updated"));
      setSavedMsg("Profile & settings saved.");
      setTimeout(() => setSavedMsg(""), 3500);
    } catch {}
  }

  function handleDeleteAccount() {
    localStorage.removeItem("medisync_user");
    router.push("/login");
  }

  const initial = (firstName || email || "U").charAt(0).toUpperCase();

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "#0f172a" }}>Profile &amp; Settings</h2>
        <p style={{ fontSize: "0.86rem", color: "#64748b" }}>
          Manage your profile details, workspace preferences, and system configuration.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 22, alignItems: "start" }}>
        {/* Left Profile Card */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ textAlign: "center", paddingBottom: 18, borderBottom: "1px solid #f1f5f9", marginBottom: 14 }}>
            <div style={{ position: "relative", width: 64, height: 64, margin: "0 auto 12px" }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover" }} />
              ) : (
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "#0f766e",
                    color: "#ffffff",
                    display: "grid",
                    placeItems: "center",
                    fontSize: "1.6rem",
                    fontWeight: 700,
                  }}
                >
                  {initial}
                </div>
              )}
              <span
                style={{
                  position: "absolute",
                  right: 2,
                  bottom: 2,
                  width: 14,
                  height: 14,
                  borderRadius: "50%",
                  background: "#10b981",
                  border: "2.5px solid #ffffff",
                }}
              />
            </div>
            <div style={{ fontWeight: 700, fontSize: "0.96rem", color: "#0f172a" }}>
              {`${firstName} ${lastName}`.trim() || "MediSync User"}
            </div>
            <div style={{ fontSize: "0.78rem", color: "#64748b", wordBreak: "break-all" }}>{email}</div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 16 }}>
            {[
              ["profile", "Profile", User],
              ["preferences", "Preferences", Sliders],
              ["appearance", "Appearance", Palette],
              ["language", "Language", Globe],
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSubTab(id)}
                className={`dash-nav-btn ${subTab === id ? "active" : ""}`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleDeleteAccount}
            className="btn-danger"
            style={{ width: "100%", justifyContent: "flex-start", padding: "10px 12px" }}
          >
            <Trash2 size={15} /> Delete Account
          </button>
        </div>

        {/* Right Details Card */}
        <div className="card" style={{ padding: 26 }}>
          {savedMsg && (
            <div style={{ marginBottom: 16, padding: "10px 14px", borderRadius: 10, background: "#ecfdf5", color: "#059669", fontSize: "0.84rem", fontWeight: 600 }}>
              {savedMsg}
            </div>
          )}

          {subTab === "profile" && (
            <form onSubmit={handleSave}>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 4 }}>Profile Information</h3>
              <p style={{ fontSize: "0.84rem", color: "#64748b", marginBottom: 18 }}>
                Update your personal details and avatar photo.
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 16,
                  padding: 16,
                  borderRadius: 14,
                  border: "1px solid #e2e8f0",
                  background: "#fafcff",
                  marginBottom: 20,
                }}
              >
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Preview" style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover" }} />
                ) : (
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: "50%",
                      background: "#0f766e",
                      color: "#ffffff",
                      display: "grid",
                      placeItems: "center",
                      fontSize: "1.25rem",
                      fontWeight: 700,
                    }}
                  >
                    {initial}
                  </div>
                )}
                <div>
                  <div style={{ display: "flex", gap: 10, marginBottom: 6 }}>
                    <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleUpload} />
                    <button type="button" className="btn-teal btn-sm" onClick={() => fileRef.current?.click()}>
                      <Upload size={14} /> Upload Picture
                    </button>
                    <button type="button" className="btn-outline btn-sm" onClick={() => setAvatarUrl("")}>
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                  <div style={{ fontSize: "0.74rem", color: "#64748b" }}>
                    Supports JPG, PNG or WEBP formats up to 5MB.
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                <div>
                  <label className="field-label">First Name *</label>
                  <input className="input" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Last Name</label>
                  <input className="input" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                </div>
              </div>

              <div style={{ marginBottom: 22 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <label className="field-label" style={{ marginBottom: 0 }}>Email Address</label>
                  <span style={{ fontSize: "0.74rem", color: "#64748b", display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Lock size={12} /> Managed by Authentication (Read-only)
                  </span>
                </div>
                <input className="input" disabled value={email} style={{ background: "#f1f5f9", color: "#64748b" }} />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
                <button type="button" className="btn-outline btn-sm" onClick={() => setSubTab("profile")}>
                  Cancel
                </button>
                <button type="submit" className="btn-teal btn-sm">
                  <Save size={14} /> Save Changes
                </button>
              </div>
            </form>
          )}

          {subTab === "preferences" && (
            <div>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 6 }}>Workspace Preferences</h3>
              <p style={{ fontSize: "0.84rem", color: "#64748b", marginBottom: 18 }}>
                Active Role: <b style={{ color: "#2563eb", textTransform: "capitalize" }}>{role}</b> · Connected to Neon PostgreSQL &amp; Gemini Pre-Alert.
              </p>
              {onResetDemo && (
                <button type="button" className="btn-teal" onClick={onResetDemo} disabled={loading}>
                  Reset &amp; Re-Seed Demo Database
                </button>
              )}
            </div>
          )}

          {subTab === "appearance" && (
            <div>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 6 }}>Appearance</h3>
              <p style={{ fontSize: "0.84rem", color: "#64748b", marginBottom: 16 }}>
                Clean SaaS Light Theme active across MediSync 360.
              </p>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", cursor: "pointer" }}>
                <input type="checkbox" checked={compactMode} onChange={(e) => setCompactMode(e.target.checked)} />
                Compact table row spacing
              </label>
            </div>
          )}

          {subTab === "language" && (
            <form onSubmit={handleSave}>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 6 }}>Workspace Language</h3>
              <p style={{ fontSize: "0.84rem", color: "#64748b", marginBottom: 14 }}>
                Select your preferred display language for dispatch alerts.
              </p>
              <select className="input" style={{ maxWidth: 260, marginBottom: 16 }} value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option>English</option>
                <option>Hindi</option>
                <option>Marathi</option>
              </select>
              <div>
                <button type="submit" className="btn-teal btn-sm">Save Language</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
