"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { Ambulance, Building2, HeartPulse, Shield, UserCheck } from "lucide-react";
import { auth } from "../../lib/firebase";

const DEMO_ROLES = [
  {
    role: "dispatcher",
    title: "Emergency Dispatcher",
    email: "dispatcher@medisync360.in",
    route: "/dashboard/dispatcher",
    icon: UserCheck,
    color: "#16C7A3",
    desc: "Create emergencies, run Smart Hospital Readiness scoring, send Ready-to-Receive handshakes & MonsoonShield routes.",
  },
  {
    role: "hospital",
    title: "Hospital Administrator",
    email: "hospital@medisync360.in",
    route: "/dashboard/hospital",
    icon: Building2,
    color: "#38BDF8",
    desc: "Update ICU beds, specialists, ventilators & accept or reject incoming Ready-to-Receive emergency requests.",
  },
  {
    role: "ambulance",
    title: "Ambulance Operator",
    email: "ambulance@medisync360.in",
    route: "/dashboard/ambulance",
    icon: Ambulance,
    color: "#F59E0B",
    desc: "View assigned emergency, accept dispatch, simulate GPS movement & update patient journey status.",
  },
  {
    role: "admin",
    title: "System Administrator",
    email: "admin@medisync360.in",
    route: "/dashboard/admin",
    icon: Shield,
    color: "#A78BFA",
    desc: "Manage registered hospitals, ambulance fleet, audit logs, and system-wide analytics.",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("dispatcher");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function enterDemoRole(item) {
    localStorage.setItem(
      "medisync_user",
      JSON.stringify({ email: item.email, role: item.role, name: item.title, demo: true })
    );
    router.push(item.route);
  }

  async function handleFirebaseSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      const target = DEMO_ROLES.find((r) => r.role === selectedRole)?.route || "/dashboard/dispatcher";
      localStorage.setItem(
        "medisync_user",
        JSON.stringify({ email, role: selectedRole, name: email.split("@")[0], demo: false })
      );
      router.push(target);
    } catch (err) {
      setError(err.message || "Authentication failed. Use Demo Mode below for instant access.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#080D18", color: "#F8FAFC", padding: "32px 20px" }}>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: "1.1rem" }}>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "linear-gradient(135deg, #16C7A3, #38BDF8)",
                color: "#06131A",
                display: "grid",
                placeItems: "center",
              }}
            >
              <HeartPulse size={18} />
            </span>
            <span>MediSync 360</span>
          </Link>
          <Link href="/" className="btn-outline btn-sm">
            ← Back to Home
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 28 }}>
          {/* Demo Mode Role Cards */}
          <div className="card">
            <span className="badge badge-teal" style={{ marginBottom: 12 }}>INSTANT DEMO MODE</span>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: 6 }}>
              Choose a Role Workspace
            </h1>
            <p style={{ color: "#94A3B8", fontSize: "0.88rem", marginBottom: 18 }}>
              Click any role below to enter the live PostgreSQL-backed dashboard immediately.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {DEMO_ROLES.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.role}
                    onClick={() => enterDemoRole(item)}
                    style={{
                      textAlign: "left",
                      padding: 14,
                      borderRadius: 12,
                      background: "#0B1120",
                      border: "1px solid rgba(148,163,184,0.18)",
                      color: "#F8FAFC",
                      cursor: "pointer",
                      display: "flex",
                      gap: 12,
                      alignItems: "flex-start",
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: "rgba(255,255,255,0.05)",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={18} color={item.color} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>{item.title}</div>
                      <div style={{ fontSize: "0.78rem", color: "#94A3B8", marginTop: 2 }}>{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Firebase Auth Form */}
          <div className="card">
            <span className="badge badge-blue" style={{ marginBottom: 12 }}>FIREBASE AUTHENTICATION</span>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: 6 }}>
              {mode === "login" ? "Sign in with Email" : "Create Account"}
            </h2>
            <p style={{ color: "#94A3B8", fontSize: "0.86rem", marginBottom: 18 }}>
              Authenticate with Firebase and select your role workspace.
            </p>

            <form onSubmit={handleFirebaseSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label className="field-label">Email Address</label>
                <input
                  className="input"
                  type="email"
                  required
                  placeholder="name@hospital.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label">Password</label>
                <input
                  className="input"
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              <div>
                <label className="field-label">Workspace Role</label>
                <select
                  className="input"
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                >
                  <option value="dispatcher">Emergency Dispatcher</option>
                  <option value="hospital">Hospital Administrator</option>
                  <option value="ambulance">Ambulance Operator</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>

              {error && (
                <div style={{ padding: 10, borderRadius: 8, background: "rgba(239,68,68,0.14)", color: "#FCA5A5", fontSize: "0.82rem" }}>
                  {error}
                </div>
              )}

              <button type="submit" className="btn-teal" disabled={loading}>
                {loading ? "Authenticating..." : mode === "login" ? "Sign In" : "Register Account"}
              </button>
            </form>

            <div style={{ marginTop: 16, fontSize: "0.84rem", color: "#94A3B8" }}>
              {mode === "login" ? "New to MediSync 360?" : "Already have an account?"}{" "}
              <button
                onClick={() => setMode(mode === "login" ? "register" : "login")}
                style={{ background: "none", border: "none", color: "#16C7A3", fontWeight: 700, cursor: "pointer" }}
              >
                {mode === "login" ? "Create an account" : "Sign in"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
