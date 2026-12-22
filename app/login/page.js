"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {
  ArrowLeft,
  Check,
  Eye,
  EyeOff,
  HeartPulse,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { auth } from "../../lib/firebase";

const DEMO_ROLES = [
  { role: "dispatcher", label: "Dispatcher", route: "/dashboard/dispatcher", email: "dispatcher@medisync360.in" },
  { role: "hospital", label: "Hospital Desk", route: "/dashboard/hospital", email: "hospital@medisync360.in" },
  { role: "ambulance", label: "Ambulance", route: "/dashboard/ambulance", email: "ambulance@medisync360.in" },
  { role: "admin", label: "Admin", route: "/dashboard/admin", email: "admin@medisync360.in" },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [selectedRole, setSelectedRole] = useState("dispatcher");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const pwdChecks = {
    len: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    num: /[0-9]/.test(password),
    spec: /[^A-Za-z0-9]/.test(password),
  };

  function routeForRole(role) {
    return DEMO_ROLES.find((r) => r.role === role)?.route || "/dashboard/dispatcher";
  }

  function enterDemoRole(item) {
    localStorage.setItem(
      "medisync_user",
      JSON.stringify({ email: item.email, role: item.role, name: item.label, demo: true })
    );
    router.push(item.route);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        if (fullName) {
          await updateProfile(cred.user, { displayName: fullName });
        }
      }
      localStorage.setItem(
        "medisync_user",
        JSON.stringify({
          email,
          role: selectedRole,
          name: fullName || email.split("@")[0],
          demo: false,
        })
      );
      router.push(routeForRole(selectedRole));
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      localStorage.setItem(
        "medisync_user",
        JSON.stringify({
          email: res.user.email,
          role: selectedRole,
          name: res.user.displayName || res.user.email,
          demo: false,
        })
      );
      router.push(routeForRole(selectedRole));
    } catch (err) {
      setError(err.message || "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
      }}
    >
      {/* Centered Auth Card matching InsightForge AI */}
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: 20,
          padding: "28px 28px 30px",
          boxShadow: "0 18px 50px -20px rgba(15, 23, 42, 0.12)",
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: "0.84rem",
            color: "#475569",
            fontWeight: 500,
            marginBottom: 20,
          }}
        >
          <ArrowLeft size={15} /> Back to Home
        </Link>

        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 18 }}>
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "#0f172a",
              color: "#ffffff",
              display: "grid",
              placeItems: "center",
            }}
          >
            <HeartPulse size={19} />
          </span>
          <span style={{ fontWeight: 800, fontSize: "1.12rem", color: "#0f172a" }}>MediSync 360</span>
        </div>

        <h1 style={{ textAlign: "center", fontSize: "1.45rem", fontWeight: 800, color: "#0f172a", marginBottom: 4 }}>
          {mode === "login" ? "Sign in to MediSync 360" : "Create your account"}
        </h1>
        <p style={{ textAlign: "center", fontSize: "0.85rem", color: "#64748b", marginBottom: 20 }}>
          {mode === "login"
            ? "Access your emergency coordination & hospital workspace"
            : "Start coordinating golden-hour ambulance & hospital readiness"}
        </p>

        {/* Segmented Login / Sign Up Tabs */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            padding: 4,
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: 12,
            marginBottom: 18,
          }}
        >
          {["login", "signup"].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setError("");
              }}
              style={{
                padding: "8px 12px",
                borderRadius: 9,
                border: "none",
                cursor: "pointer",
                fontSize: "0.86rem",
                fontWeight: 600,
                background: mode === m ? "#ffffff" : "transparent",
                color: mode === m ? "#0f172a" : "#64748b",
                boxShadow: mode === m ? "0 2px 6px rgba(15, 23, 42, 0.06)" : "none",
              }}
            >
              {m === "login" ? "Login" : "Sign Up"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {mode === "signup" && (
            <div style={{ position: "relative" }}>
              <User size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 14 }} />
              <input
                className="input"
                style={{ paddingLeft: 40, background: "#ffffff", height: 44 }}
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div style={{ position: "relative" }}>
            <Mail size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 14 }} />
            <input
              className="input"
              type="email"
              style={{ paddingLeft: 40, background: "#eef4ff", borderColor: "#dbeafe", height: 44 }}
              placeholder="name@hospital.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div style={{ position: "relative" }}>
            <Lock size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 14 }} />
            <input
              className="input"
              type={showPwd ? "text" : "password"}
              style={{ paddingLeft: 40, paddingRight: 40, background: "#eef4ff", borderColor: "#dbeafe", height: 44 }}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPwd((s) => !s)}
              aria-label="Toggle password visibility"
              style={{
                position: "absolute",
                right: 12,
                top: 12,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#64748b",
              }}
            >
              {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {/* Password strength checklist in Sign Up mode */}
          {mode === "signup" && (
            <div
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                border: "1px solid #e2e8f0",
                background: "#f8fafc",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "6px 10px",
                fontSize: "0.75rem",
              }}
            >
              {[
                [pwdChecks.len, "8+ characters"],
                [pwdChecks.upper, "1 uppercase (A-Z)"],
                [pwdChecks.lower, "1 lowercase (a-z)"],
                [pwdChecks.num, "1 number (0-9)"],
                [pwdChecks.spec, "1 special char (!@#$)"],
              ].map(([ok, lbl]) => (
                <div
                  key={lbl}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    color: ok ? "#059669" : "#64748b",
                    fontWeight: ok ? 600 : 500,
                  }}
                >
                  <Check size={13} /> {lbl}
                </div>
              ))}
            </div>
          )}

          <div>
            <select
              className="input"
              style={{ height: 42 }}
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="dispatcher">Role: Emergency Dispatcher</option>
              <option value="hospital">Role: Hospital Administrator</option>
              <option value="ambulance">Role: Ambulance Operator</option>
              <option value="admin">Role: System Administrator</option>
            </select>
          </div>

          {error && (
            <div style={{ padding: "9px 12px", borderRadius: 8, background: "#fef2f2", color: "#dc2626", fontSize: "0.8rem" }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              height: 44,
              borderRadius: 10,
              border: "none",
              background: "#1d4ed8",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "0.92rem",
              cursor: "pointer",
              marginTop: 4,
            }}
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            margin: "18px 0",
            color: "#94a3b8",
            fontSize: "0.8rem",
          }}
        >
          <span style={{ flex: 1, height: 1, background: "#e2e8f0" }} />
          <span>{mode === "login" ? "or sign in with" : "or sign up with"}</span>
          <span style={{ flex: 1, height: 1, background: "#e2e8f0" }} />
        </div>

        {/* Google Auth Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          style={{
            width: "100%",
            height: 44,
            borderRadius: 10,
            border: "1px solid #e2e8f0",
            background: "#ffffff",
            color: "#0f172a",
            fontWeight: 600,
            fontSize: "0.9rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
          </svg>
          Continue with Google
        </button>

        <div style={{ textAlign: "center", marginTop: 18, fontSize: "0.84rem", color: "#64748b" }}>
          {mode === "login" ? "Don't have an account? " : "Already have an account? "}
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            style={{ background: "none", border: "none", color: "#2563eb", fontWeight: 700, cursor: "pointer" }}
          >
            {mode === "login" ? "Sign Up" : "Sign In"}
          </button>
        </div>
      </div>

      {/* Quick Demo Role Pills */}
      <div style={{ marginTop: 18, textAlign: "center", maxWidth: 480 }}>
        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#64748b", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          Or jump directly into a Demo Role
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
          {DEMO_ROLES.map((item) => (
            <button
              key={item.role}
              type="button"
              onClick={() => enterDemoRole(item)}
              className="btn-outline btn-sm"
              style={{ borderRadius: 999 }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
