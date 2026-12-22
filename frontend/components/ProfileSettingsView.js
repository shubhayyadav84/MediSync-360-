"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteUser } from "firebase/auth";
import { Globe, Lock, Palette, Save, Sliders, Trash2, Upload, User } from "lucide-react";
import { auth } from "../lib/firebase";

const LABELS = {
  English: {
    heading: "Profile & Settings",
    sub: "Manage your profile details, workspace preferences, and system configuration.",
    profileTitle: "Profile Information",
    prefTitle: "Workspace Preferences",
    appTitle: "Appearance & Theme",
    langTitle: "Workspace Language",
    save: "Save Changes",
  },
  Hindi: {
    heading: "प्रोफ़ाइल और सेटिंग्स",
    sub: "अपनी प्रोफ़ाइल, कार्यक्षेत्र प्राथमिकताएं और सिस्टम कॉन्फ़िगरेशन प्रबंधित करें।",
    profileTitle: "प्रोफ़ाइल जानकारी",
    prefTitle: "कार्यक्षेत्र प्राथमिकताएं",
    appTitle: "थीम और दिखावट",
    langTitle: "कार्यक्षेत्र भाषा",
    save: "परिवर्तन सहेजें",
  },
  Marathi: {
    heading: "प्रोफाइल आणि सेटिंग्ज",
    sub: "तुमची प्रोफाइल माहिती, कार्यक्षेत्र प्राधान्ये आणि सिस्टम सेटिंग्ज व्यवस्थापित करा.",
    profileTitle: "प्रोफाइल माहिती",
    prefTitle: "कार्यक्षेत्र प्राधान्ये",
    appTitle: "थीम आणि स्वरूप",
    langTitle: "कार्यक्षेत्र भाषा",
    save: "बदल जतन करा",
  },
};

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
  const [theme, setTheme] = useState("light");
  const [compactMode, setCompactMode] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [monsoonDefault, setMonsoonDefault] = useState(true);
  const [autoRefreshSecs, setAutoRefreshSecs] = useState("15");
  const [savedMsg, setSavedMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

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
        setTheme(u.theme || "light");
        setCompactMode(!!u.compactMode);
        setSoundAlerts(u.soundAlerts !== undefined ? !!u.soundAlerts : true);
        setMonsoonDefault(u.monsoonDefault !== undefined ? !!u.monsoonDefault : true);
        setAutoRefreshSecs(u.autoRefreshSecs || "15");
      }
    } catch {}
  }, []);

  function persistSettings(overrides = {}, msg = "Settings saved.") {
    const fullName = `${firstName} ${lastName}`.trim() || email.split("@")[0];
    const nextTheme = overrides.theme ?? theme;
    const nextCompact = overrides.compactMode ?? compactMode;

    document.documentElement.setAttribute("data-theme", nextTheme);
    document.documentElement.setAttribute("data-density", nextCompact ? "compact" : "comfortable");

    try {
      const raw = localStorage.getItem("medisync_user");
      const prev = raw ? JSON.parse(raw) : {};
      const updated = {
        ...prev,
        name: fullName,
        avatarUrl,
        language,
        theme: nextTheme,
        compactMode: nextCompact,
        soundAlerts,
        monsoonDefault,
        autoRefreshSecs,
        ...overrides,
      };
      localStorage.setItem("medisync_user", JSON.stringify(updated));
      window.dispatchEvent(new Event("medisync_user_updated"));
      setSavedMsg(msg);
      setTimeout(() => setSavedMsg(""), 3500);
    } catch {}
  }

  function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function handleConfirmDelete() {
    try {
      if (auth.currentUser) {
        await deleteUser(auth.currentUser).catch(() => {});
      }
    } finally {
      localStorage.removeItem("medisync_user");
      document.documentElement.removeAttribute("data-theme");
      document.documentElement.removeAttribute("data-density");
      setConfirmDelete(false);
      router.push("/login");
    }
  }

  const t = LABELS[language] || LABELS.English;
  const initial = (firstName || email || "U").charAt(0).toUpperCase();

  return (
    <div>
      <div style={{ marginBottom: 22 }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800 }}>{t.heading}</h2>
        <p style={{ fontSize: "0.86rem", color: "#64748b" }}>{t.sub}</p>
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
            <div style={{ fontWeight: 700, fontSize: "0.96rem" }}>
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
            onClick={() => setConfirmDelete(true)}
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
            <form onSubmit={(e) => { e.preventDefault(); persistSettings({}, "Profile details saved."); }}>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 4 }}>{t.profileTitle}</h3>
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
                <input className="input" disabled value={email} style={{ opacity: 0.75 }} />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
                <button type="submit" className="btn-teal btn-sm">
                  <Save size={14} /> {t.save}
                </button>
              </div>
            </form>
          )}

          {subTab === "preferences" && (
            <form onSubmit={(e) => { e.preventDefault(); persistSettings({}, "Workspace preferences saved."); }}>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 6 }}>{t.prefTitle}</h3>
              <p style={{ fontSize: "0.84rem", color: "#64748b", marginBottom: 18 }}>
                Active Role: <b style={{ color: "#2563eb", textTransform: "capitalize" }}>{role}</b> · Connected to Neon PostgreSQL &amp; Gemini Pre-Alert.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 20 }}>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={soundAlerts} onChange={(e) => setSoundAlerts(e.target.checked)} />
                  Enable emergency dispatch alert notifications
                </label>
                <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={monsoonDefault} onChange={(e) => setMonsoonDefault(e.target.checked)} />
                  Enable MonsoonShield flood-avoidance routing by default
                </label>
                <div style={{ maxWidth: 240 }}>
                  <label className="field-label">Telemetry Poll Interval (seconds)</label>
                  <select className="input" value={autoRefreshSecs} onChange={(e) => setAutoRefreshSecs(e.target.value)}>
                    <option value="5">Every 5 seconds</option>
                    <option value="15">Every 15 seconds</option>
                    <option value="30">Every 30 seconds</option>
                  </select>
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button type="submit" className="btn-teal btn-sm">
                  <Save size={14} /> Save Preferences
                </button>
                {onResetDemo && (
                  <button type="button" className="btn-outline btn-sm" onClick={onResetDemo} disabled={loading}>
                    Reset &amp; Re-Seed Demo Database
                  </button>
                )}
              </div>
            </form>
          )}

          {subTab === "appearance" && (
            <form onSubmit={(e) => { e.preventDefault(); persistSettings({ theme, compactMode }, "Appearance applied across dashboard."); }}>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 6 }}>{t.appTitle}</h3>
              <p style={{ fontSize: "0.84rem", color: "#64748b", marginBottom: 18 }}>
                Switch between Light SaaS and Dark Clinical themes, or toggle compact table density.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18, maxWidth: 420 }}>
                {[
                  ["light", "Light SaaS", "#ffffff", "#0f172a"],
                  ["dark", "Dark Clinical", "#080d18", "#f8fafc"],
                ].map(([val, lbl, bg, fg]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => {
                      setTheme(val);
                      persistSettings({ theme: val, compactMode }, `Switched to ${lbl} theme.`);
                    }}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      border: theme === val ? "2px solid #2563eb" : "1px solid #cbd5e1",
                      background: bg,
                      color: fg,
                      fontWeight: 700,
                      fontSize: "0.88rem",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    {lbl} {theme === val ? "✓" : ""}
                  </button>
                ))}
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.88rem", cursor: "pointer", marginBottom: 18 }}>
                <input
                  type="checkbox"
                  checked={compactMode}
                  onChange={(e) => {
                    setCompactMode(e.target.checked);
                    persistSettings({ theme, compactMode: e.target.checked }, "Table density updated.");
                  }}
                />
                Compact table row spacing
              </label>

              <button type="submit" className="btn-teal btn-sm">
                <Save size={14} /> Apply Appearance
              </button>
            </form>
          )}

          {subTab === "language" && (
            <form onSubmit={(e) => { e.preventDefault(); persistSettings({ language }, `Language updated to ${language}.`); }}>
              <h3 style={{ fontSize: "1.12rem", fontWeight: 800, marginBottom: 6 }}>{t.langTitle}</h3>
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

      {/* Delete Account Confirmation Modal */}
      {confirmDelete && (
        <div
          onClick={() => setConfirmDelete(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 130,
            background: "rgba(15, 23, 42, 0.5)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 400,
              background: "#ffffff",
              color: "#0f172a",
              borderRadius: 18,
              padding: 24,
              border: "1px solid #e2e8f0",
              boxShadow: "0 24px 60px rgba(15, 23, 42, 0.2)",
            }}
          >
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 6 }}>Delete Account?</h3>
            <p style={{ fontSize: "0.86rem", color: "#64748b", marginBottom: 20 }}>
              This will remove your local workspace session and delete your Firebase account (if signed in via email/Google).
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="btn-outline btn-sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                style={{
                  padding: "7px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "#dc2626",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  cursor: "pointer",
                }}
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
