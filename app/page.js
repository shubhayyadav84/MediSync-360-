"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  Ambulance,
  ArrowRight,
  Building2,
  CheckCircle2,
  CloudRain,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { apiFetch } from "../lib/api";

const FEATURES = [
  {
    icon: ShieldCheck,
    color: "#059669",
    bg: "#ecfdf5",
    title: "Ready-to-Receive Handshake",
    desc: "Hospital administrators explicitly accept or reject incoming emergencies before the ambulance commits.",
  },
  {
    icon: Activity,
    color: "#2563eb",
    bg: "#eff6ff",
    title: "Smart Readiness Engine",
    desc: "Deterministic weighted scoring across specialists (25%), ICU beds (25%), ER beds, equipment, and freshness.",
  },
  {
    icon: CloudRain,
    color: "#d97706",
    bg: "#fffbeb",
    title: "MonsoonShield Routing",
    desc: "OSRM-powered Mumbai corridors engineered to avoid simulated waterlogging hotspots and road closures.",
  },
  {
    icon: Sparkles,
    color: "#7c3aed",
    bg: "#f5f3ff",
    title: "Gemini ER Pre-Alerts",
    desc: "Generates structured, minimum-necessary clinical handover summaries for receiving ER teams.",
  },
  {
    icon: Building2,
    color: "#0284c7",
    bg: "#f0f9ff",
    title: "Dynamic Backup Hospital",
    desc: "If a primary hospital rejects or loses capacity, the next best facility is immediately proposed.",
  },
  {
    icon: WifiOff,
    color: "#dc2626",
    bg: "#fef2f2",
    title: "Freshness & Offline Guard",
    desc: "Tracks data staleness (Verified / Stale / Unverified) and caches critical routes during network drops.",
  },
];

const STEPS = [
  {
    step: "STEP 01",
    title: "Log Emergency in Seconds",
    desc: "Dispatcher captures location (GPS/manual), category, and severity while dispatching the nearest available ambulance.",
  },
  {
    step: "STEP 02",
    title: "Deterministic Readiness Match",
    desc: "Mandatory specialist, ICU, and equipment checks filter out unfit nearby hospitals like Hospital A.",
  },
  {
    step: "STEP 03",
    title: "Two-Way Hospital Handshake",
    desc: "Hospital B confirms 'HOSPITAL READY TO RECEIVE' while a backup facility is locked on standby.",
  },
  {
    step: "STEP 04",
    title: "MonsoonShield Route & Pre-Alert",
    desc: "Ambulance follows a flood-safe OSRM corridor while Gemini sends a structured ER pre-alert.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [liveHospitals, setLiveHospitals] = useState([]);
  const [activeStage, setActiveStage] = useState(0);

  function handleLaunchDashboard() {
    try {
      const raw = localStorage.getItem("medisync_user");
      if (raw) {
        const user = JSON.parse(raw);
        const roleRoutes = {
          dispatcher: "/dashboard/dispatcher",
          hospital: "/dashboard/hospital",
          ambulance: "/dashboard/ambulance",
          admin: "/dashboard/admin",
        };
        router.push(roleRoutes[user?.role] || "/dashboard/dispatcher");
        return;
      }
    } catch {}
    router.push("/login");
  }

  useEffect(() => {
    apiFetch("/api/hospitals")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setLiveHospitals(data.slice(0, 4));
      })
      .catch(() => {});

    const iv = setInterval(() => setActiveStage((s) => (s + 1) % 4), 2600);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ background: "#ffffff", color: "#0f172a", minHeight: "100vh" }}>
      {/* Clean Top Navbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(255, 255, 255, 0.9)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #f1f5f9",
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: "1.05rem" }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 9,
                  background: "#0f172a",
                  color: "#ffffff",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <HeartPulse size={17} />
              </span>
              <span>MediSync 360</span>
            </Link>

            <nav style={{ display: "flex", gap: 24, fontSize: "0.88rem", color: "#64748b", fontWeight: 500 }}>
              <a href="#features">Features</a>
              <a href="#how-it-works">How It Works</a>
              <a href="#hospitals">Hospitals</a>
              <a href="#about">About</a>
            </nav>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <a
              href="https://github.com/shubhayyadav84/MediSync-360-"
              target="_blank"
              rel="noreferrer"
              className="btn-outline btn-sm"
              style={{ borderRadius: 999 }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.1.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.4-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.66.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg> GitHub
            </a>
            <Link href="/login" className="btn-dark" style={{ padding: "8px 18px", fontSize: "0.84rem" }}>
              Login <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* InsightFlow-Style Hero */}
      <section
        style={{
          padding: "76px 20px 64px",
          background:
            "radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.06), transparent 55%), linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: 980, margin: "0 auto" }}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 14px",
                borderRadius: 999,
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                fontSize: "0.78rem",
                fontWeight: 600,
                color: "#475569",
                marginBottom: 24,
                boxShadow: "0 2px 8px rgba(15,23,42,0.04)",
              }}
            >
              <Sparkles size={14} color="#2563eb" />
              Golden-Hour Hospital Coordination · Mumbai Demo
            </div>

            <h1
              style={{
                fontSize: "clamp(2.4rem, 5.2vw, 4rem)",
                fontWeight: 800,
                lineHeight: 1.07,
                letterSpacing: "-0.035em",
                color: "#0f172a",
                maxWidth: 780,
                margin: "0 auto 20px",
              }}
            >
              Every Second Matters.{" "}
              <span style={{ color: "#2563eb" }}>Every Hospital Must Be Ready.</span>
            </h1>

            <p
              style={{
                fontSize: "1.05rem",
                color: "#64748b",
                maxWidth: 620,
                margin: "0 auto 30px",
                lineHeight: 1.6,
              }}
            >
              MediSync 360 orchestrates ambulance dispatch, deterministic hospital readiness scoring,
              Ready-to-Receive handshakes, and MonsoonShield routing — one intelligent platform.
            </p>

            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", marginBottom: 48 }}>
              <button type="button" onClick={handleLaunchDashboard} className="btn-dark">
                Launch Dashboard <ArrowRight size={16} />
              </button>
              <Link href="/login" className="btn-outline" style={{ borderRadius: 999, padding: "11px 22px" }}>
                Get Started / Sign In
              </Link>
            </div>
          </motion.div>

          {/* macOS 3-Pane Workspace Preview Window (like InsightFlow AI) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 18,
              boxShadow: "0 24px 60px -18px rgba(15, 23, 42, 0.12)",
              overflow: "hidden",
              textAlign: "left",
            }}
          >
            {/* Window Top Bar */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 18px",
                borderBottom: "1px solid #f1f5f9",
                background: "#fafcff",
              }}
            >
              <div style={{ display: "flex", gap: 6 }}>
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f56" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffbd2e" }} />
                <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#27c93f" }} />
              </div>
              <span style={{ fontSize: "0.75rem", fontFamily: "var(--font-mono)", color: "#94a3b8" }}>
                case_id: EMG-2026-101 · Kurla Cardiac
              </span>
              <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>medisync360.in</span>
            </div>

            {/* 3-Pane Content */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "190px 1fr 220px",
                minHeight: 280,
              }}
            >
              {/* Left Sidebar */}
              <div style={{ padding: 16, borderRight: "1px solid #f1f5f9", background: "#fcfdff" }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#94a3b8", letterSpacing: "0.08em", marginBottom: 10 }}>
                  WORKSPACE
                </div>
                {[
                  ["Live Dispatch", true],
                  ["Hospital Network", false],
                  ["MonsoonShield", false],
                  ["ER Pre-Alerts", false],
                ].map(([label, active]) => (
                  <div
                    key={label}
                    style={{
                      padding: "8px 10px",
                      borderRadius: 8,
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      marginBottom: 4,
                      background: active ? "#f1f5f9" : "transparent",
                      color: active ? "#0f172a" : "#64748b",
                    }}
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Center Live Feed */}
              <div style={{ padding: 20, borderRight: "1px solid #f1f5f9" }}>
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: 10,
                    border: "1px solid #e2e8f0",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                    marginBottom: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span className="badge badge-red">CRITICAL</span>
                  <span>Cardiac emergency logged in Kurla West · Dispatching MH-02-AMB-101</span>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: "0.82rem" }}>
                  {[
                    ["Readiness Engine:", "Hospital A (2.5 km) excluded — ICU Unavailable."],
                    ["Best Match:", "Hospital B (Sion Apex · 4.8 km) scored 96/100 (ICU + Cardiologist Ready)."],
                    ["Handshake:", "Ready-to-Receive confirmed by Hospital B Desk in 3.4s."],
                    ["MonsoonShield:", "Flood-free corridor + Gemini ER pre-alert delivered."],
                  ].map(([title, desc], idx) => (
                    <motion.div
                      key={title}
                      animate={{ opacity: idx <= activeStage ? 1 : 0.4 }}
                      style={{ display: "flex", gap: 8, alignItems: "flex-start", color: "#334155" }}
                    >
                      <CheckCircle2 size={15} color={idx <= activeStage ? "#059669" : "#cbd5e1"} style={{ marginTop: 2, flexShrink: 0 }} />
                      <div>
                        <b style={{ color: "#0f172a" }}>{title}</b> {desc}
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Right Status */}
              <div style={{ padding: 16, background: "#fcfdff" }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#94a3b8", letterSpacing: "0.08em", marginBottom: 12 }}>
                  COORDINATION STATUS
                </div>
                {[
                  ["Readiness Engine", "verified", "#059669"],
                  ["Hospital B Desk", "ready", "#2563eb"],
                  ["Backup Lock", "standby", "#d97706"],
                  ["Pre-Alert AI", "sent", "#059669"],
                ].map(([k, v, c]) => (
                  <div
                    key={k}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: "1px solid #f1f5f9",
                      background: "#ffffff",
                      marginBottom: 8,
                      fontSize: "0.78rem",
                    }}
                  >
                    <span style={{ fontWeight: 600, color: "#334155" }}>{k}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: c }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: "72px 20px", background: "#ffffff" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 42 }}>
            <span className="badge badge-blue" style={{ marginBottom: 10 }}>CAPABILITIES</span>
            <h2 style={{ fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
              Built for Golden-Hour Coordination
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 18 }}>
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card">
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: f.bg,
                      display: "grid",
                      placeItems: "center",
                      marginBottom: 14,
                    }}
                  >
                    <Icon size={19} color={f.color} />
                  </div>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 700, marginBottom: 6 }}>{f.title}</h3>
                  <p style={{ fontSize: "0.86rem", color: "#64748b" }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: "72px 20px", background: "#f8fafc", borderTop: "1px solid #f1f5f9" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 42 }}>
            <span className="badge badge-teal" style={{ marginBottom: 10 }}>WORKFLOW</span>
            <h2 style={{ fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
              Four Steps to Confirmed Readiness
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 18 }}>
            {STEPS.map((s) => (
              <div key={s.step} className="card">
                <div style={{ fontSize: "0.75rem", fontWeight: 800, color: "#2563eb", marginBottom: 8 }}>{s.step}</div>
                <h3 style={{ fontSize: "1.02rem", fontWeight: 700, marginBottom: 8 }}>{s.title}</h3>
                <p style={{ fontSize: "0.85rem", color: "#64748b" }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Hospitals Preview */}
      <section id="hospitals" style={{ padding: "72px 20px", background: "#ffffff" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 24 }}>
            <div>
              <h2 style={{ fontSize: "1.65rem", fontWeight: 800 }}>Live Mumbai Hospital Feed (Demo)</h2>
              <p style={{ fontSize: "0.88rem", color: "#64748b" }}>
                Real-time simulated readiness fetched directly from Neon PostgreSQL
              </p>
            </div>
            <Link href="/login" className="btn-teal">
              Open Role Workspace <ArrowRight size={15} />
            </Link>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            {liveHospitals.map((h) => (
              <div key={h.id} className="card">
                <div style={{ fontWeight: 700, fontSize: "0.95rem", marginBottom: 4 }}>{h.name}</div>
                <div style={{ fontSize: "0.78rem", color: "#64748b", marginBottom: 12 }}>{h.area} · {h.tier}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.82rem", fontWeight: 600 }}>
                    ICU Free: {h.resources?.available_icu_beds ?? 0}
                  </span>
                  <span className={`badge ${h.confidence_label === "Verified" ? "badge-teal" : "badge-amber"}`}>
                    {h.confidence_label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer id="about" style={{ padding: "36px 20px", background: "#f8fafc", borderTop: "1px solid #e2e8f0", textAlign: "center", color: "#64748b", fontSize: "0.82rem" }}>
        <div style={{ fontWeight: 700, color: "#0f172a", marginBottom: 6 }}>
          MediSync 360 · Team Rock&amp;Roll · Lokmanya Tilak College of Engineering · Singularity 2.0
        </div>
        <div>
          Demonstration prototype using simulated Mumbai hospital &amp; traffic feeds. In a real emergency in Maharashtra, call 108.
        </div>
      </footer>
    </div>
  );
}
