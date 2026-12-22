"use client";

import { useEffect, useState } from "react";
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
  Timer,
  WifiOff,
} from "lucide-react";
import { apiFetch } from "../lib/api";

const DEMO_HOSPITAL_CARDS = [
  {
    name: "Kurla Care & Trauma Centre (Hospital A)",
    area: "Kurla · 2.5 km",
    icu: 0,
    spec: "Cardiologist: Available",
    score: "Unfit (No ICU)",
    tone: "red",
  },
  {
    name: "Sion Apex Heart & Critical Care (Hospital B)",
    area: "Sion · 4.8 km",
    icu: 5,
    spec: "Cardiologist: Available",
    score: "96 / 100 · Ready",
    tone: "teal",
  },
  {
    name: "Ghatkopar Metro General (Hospital C)",
    area: "Ghatkopar · 6.9 km",
    icu: 3,
    spec: "Cardiologist: Unavailable",
    score: "Unfit (No Specialist)",
    tone: "amber",
  },
];

const FEATURES = [
  {
    icon: ShieldCheck,
    color: "#16C7A3",
    title: "Ready-to-Receive Handshake",
    desc: "Hospital administrators explicitly accept or reject incoming emergencies before the ambulance commits.",
  },
  {
    icon: Activity,
    color: "#38BDF8",
    title: "Smart Readiness Engine",
    desc: "Deterministic weighted scoring across specialists (25%), ICU beds (25%), ER beds, equipment, and freshness.",
  },
  {
    icon: CloudRain,
    color: "#F59E0B",
    title: "MonsoonShield Routing",
    desc: "OSRM-powered Mumbai corridors engineered to avoid simulated waterlogging hotspots and road closures.",
  },
  {
    icon: Sparkles,
    color: "#A78BFA",
    title: "Gemini ER Pre-Alerts",
    desc: "Generates structured, minimum-necessary clinical handover summaries for receiving ER teams.",
  },
  {
    icon: Building2,
    color: "#16C7A3",
    title: "Dynamic Backup Hospital",
    desc: "If a primary hospital rejects or loses capacity, the next best facility is immediately proposed.",
  },
  {
    icon: WifiOff,
    color: "#EF4444",
    title: "Freshness & Offline Guard",
    desc: "Tracks data staleness (Verified / Stale / Unverified) and caches critical routes during network drops.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Log Emergency in Seconds",
    desc: "Dispatcher captures location (GPS/manual), category, and severity while dispatching the nearest available ambulance.",
  },
  {
    step: "02",
    title: "Deterministic Readiness Match",
    desc: "Mandatory specialist, ICU, and equipment checks filter out unfit nearby hospitals like Hospital A.",
  },
  {
    step: "03",
    title: "Two-Way Hospital Handshake",
    desc: "Hospital B confirms 'HOSPITAL READY TO RECEIVE' while Hospital D is locked as an automatic backup.",
  },
  {
    step: "04",
    title: "MonsoonShield Route & Pre-Alert",
    desc: "Ambulance follows a flood-safe OSRM corridor while Gemini sends a structured ER pre-alert.",
  },
];

export default function HomePage() {
  const [liveHospitals, setLiveHospitals] = useState([]);
  const [activePulse, setActivePulse] = useState(0);

  useEffect(() => {
    apiFetch("/api/hospitals")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setLiveHospitals(data.slice(0, 3));
      })
      .catch(() => {});

    const iv = setInterval(() => setActivePulse((p) => (p + 1) % 3), 2400);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ background: "#080D18", color: "#F8FAFC", minHeight: "100vh" }}>
      {/* Navbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(8, 13, 24, 0.86)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(148, 163, 184, 0.14)",
        }}
      >
        <div
          style={{
            maxWidth: 1220,
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: "1.1rem" }}>
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg, #16C7A3, #38BDF8)",
                color: "#06131A",
                display: "grid",
                placeItems: "center",
              }}
            >
              <HeartPulse size={20} />
            </span>
            <span>
              MediSync <span style={{ color: "#16C7A3" }}>360</span>
            </span>
          </Link>

          <nav style={{ display: "flex", gap: 26, fontSize: "0.9rem", color: "#94A3B8", fontWeight: 500 }} className="hide-mobile">
            <a href="#top">Home</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#features">Features</a>
            <a href="#hospitals">Hospitals</a>
            <a href="#about">About</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link href="/login" className="btn-outline btn-sm">
              Login
            </Link>
            <Link href="/dashboard/dispatcher" className="btn-teal btn-sm">
              Get Started <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        id="top"
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "72px 20px 84px",
          background:
            "radial-gradient(circle at 18% 20%, rgba(22, 199, 163, 0.14), transparent 42%), radial-gradient(circle at 82% 28%, rgba(56, 189, 248, 0.14), transparent 42%)",
        }}
      >
        <div
          style={{
            maxWidth: 1220,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 44,
            alignItems: "center",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="badge badge-teal" style={{ marginBottom: 18 }}>
              <span className="pulse-dot" /> GOLDEN-HOUR HOSPITAL COORDINATION · MUMBAI DEMO
            </div>

            <h1
              style={{
                fontSize: "clamp(2.2rem, 4.4vw, 3.6rem)",
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: "-0.03em",
                marginBottom: 18,
              }}
            >
              Every Second Matters.{" "}
              <span
                style={{
                  background: "linear-gradient(90deg, #16C7A3, #38BDF8)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Every Hospital Must Be Ready.
              </span>
            </h1>

            <p style={{ color: "#94A3B8", fontSize: "1.06rem", maxWidth: 560, marginBottom: 28 }}>
              Intelligent ambulance routing and real-time hospital coordination for faster, smarter
              emergency response. Don&apos;t just find the nearest hospital — find the one ready to save a life.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 34 }}>
              <Link href="/dashboard/dispatcher" className="btn-teal">
                Start Emergency Coordination <ArrowRight size={17} />
              </Link>
              <Link href="/login" className="btn-outline">
                Explore Live Dashboard
              </Link>
            </div>

            {/* Demo Stats */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 14,
                paddingTop: 20,
                borderTop: "1px solid rgba(148, 163, 184, 0.14)",
              }}
            >
              {[
                ["8 Hospitals", "Simulated Mumbai Feed"],
                ["< 5 sec", "Readiness & Handshake"],
                ["100% Failover", "Dynamic Backup Lock"],
              ].map(([val, lbl]) => (
                <div key={lbl}>
                  <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#16C7A3" }}>{val}</div>
                  <div style={{ fontSize: "0.76rem", color: "#94A3B8" }}>{lbl}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Animated Ambulance & Readiness Radar Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="card"
            style={{
              background: "linear-gradient(160deg, #111827, #0B1120)",
              border: "1px solid rgba(56, 189, 248, 0.25)",
              boxShadow: "0 24px 70px rgba(0, 0, 0, 0.55)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 700, fontSize: "0.9rem" }}>
                <Ambulance size={18} color="#38BDF8" /> Live Kurla Cardiac Simulation
              </div>
              <span className="badge badge-teal">Demo Data</span>
            </div>

            {/* Animated SVG Map */}
            <div style={{ background: "#080D18", borderRadius: 12, padding: 12, border: "1px solid rgba(148,163,184,0.12)", marginBottom: 16 }}>
              <svg viewBox="0 0 460 220" style={{ width: "100%", height: "auto", display: "block" }}>
                <defs>
                  <radialGradient id="radarGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#16C7A3" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#16C7A3" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Grid streets */}
                <path d="M0 55H460M0 115H460M0 175H460M95 0V220M230 0V220M365 0V220" stroke="#1E293B" strokeWidth="7" />

                {/* Flooded road hazard */}
                <circle cx="230" cy="115" r="26" fill="rgba(245, 158, 11, 0.16)" stroke="#F59E0B" strokeWidth="1.5" strokeDasharray="4 4" />
                <text x="230" y="152" textAnchor="middle" fill="#FBBF24" fontSize="9.5" fontWeight="600">
                  🌧️ Flooded Zone Avoided
                </text>

                {/* MonsoonShield Route */}
                <path
                  id="heroRoute"
                  d="M75 175 L95 175 L95 55 L365 55"
                  fill="none"
                  stroke="#16C7A3"
                  strokeWidth="4.5"
                  className="animated-route"
                />

                {/* Hospital A (Nearest but No ICU) */}
                <circle cx="230" cy="175" r="14" fill="#EF4444" opacity="0.9" />
                <text x="230" y="179" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="800">✕</text>
                <text x="230" y="202" textAnchor="middle" fill="#FCA5A5" fontSize="9.5">Hospital A · No ICU</text>

                {/* Hospital B (Ready) */}
                <circle cx="365" cy="55" r="38" fill="url(#radarGlow)" />
                <circle cx="365" cy="55" r="17" fill="#16C7A3" />
                <text x="365" y="61" textAnchor="middle" fill="#041218" fontSize="19" fontWeight="800">+</text>
                <text x="365" y="86" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="700">
                  Hospital B · READY (96%)
                </text>

                {/* Animated Ambulance Marker */}
                <circle r="9" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5">
                  <animateMotion dur="4.2s" repeatCount="indefinite">
                    <mpath href="#heroRoute" />
                  </animateMotion>
                </circle>
              </svg>
            </div>

            {/* Live Readiness Mini-Cards */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(liveHospitals.length > 0 ? liveHospitals : DEMO_HOSPITAL_CARDS).map((h, idx) => {
                const isLive = !!h.resources;
                const icu = isLive ? h.resources.available_icu_beds : h.icu;
                const badgeClass =
                  icu > 0 && (isLive ? h.specialists?.cardiologist : h.tone === "teal")
                    ? "badge-teal"
                    : icu === 0
                    ? "badge-red"
                    : "badge-amber";
                return (
                  <motion.div
                    key={h.name}
                    animate={{ borderColor: activePulse === idx ? "rgba(22,199,163,0.45)" : "rgba(148,163,184,0.12)" }}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 12px",
                      borderRadius: 10,
                      background: "#080D18",
                      border: "1px solid rgba(148,163,184,0.12)",
                      fontSize: "0.82rem",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700 }}>{h.name}</div>
                      <div style={{ color: "#94A3B8", fontSize: "0.75rem" }}>
                        {h.area} · ICU Free: {icu}
                      </div>
                    </div>
                    <span className={`badge ${badgeClass}`}>
                      {isLive ? h.confidence_label : h.score}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" style={{ padding: "72px 20px", background: "#0B1120", borderTop: "1px solid rgba(148,163,184,0.1)" }}>
        <div style={{ maxWidth: 1220, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 42 }}>
            <span className="badge badge-blue" style={{ marginBottom: 10 }}>WORKFLOW</span>
            <h2 style={{ fontSize: "2rem", fontWeight: 800 }}>Four Steps to Confirmed Readiness</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 18 }}>
            {STEPS.map((s) => (
              <motion.div
                key={s.step}
                whileHover={{ y: -4 }}
                className="card"
                style={{ background: "#111827" }}
              >
                <div style={{ fontSize: "0.78rem", fontWeight: 800, color: "#16C7A3", marginBottom: 8 }}>
                  STEP {s.step}
                </div>
                <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: 8 }}>{s.title}</h3>
                <p style={{ fontSize: "0.86rem", color: "#94A3B8" }}>{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" style={{ padding: "76px 20px" }}>
        <div style={{ maxWidth: 1220, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 42 }}>
            <span className="badge badge-teal" style={{ marginBottom: 10 }}>CORE INNOVATIONS</span>
            <h2 style={{ fontSize: "2rem", fontWeight: 800 }}>Built for Golden-Hour Coordination</h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 18 }}>
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="card">
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.04)",
                      display: "grid",
                      placeItems: "center",
                      marginBottom: 14,
                    }}
                  >
                    <Icon size={20} color={f.color} />
                  </div>
                  <h3 style={{ fontSize: "1.02rem", fontWeight: 700, marginBottom: 6 }}>{f.title}</h3>
                  <p style={{ fontSize: "0.86rem", color: "#94A3B8" }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hospitals Preview & About */}
      <section id="hospitals" style={{ padding: "64px 20px", background: "#0B1120", borderTop: "1px solid rgba(148,163,184,0.1)" }}>
        <div style={{ maxWidth: 1220, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ fontSize: "1.85rem", fontWeight: 800, marginBottom: 10 }}>
            Ready to test the full multi-role platform?
          </h2>
          <p style={{ color: "#94A3B8", maxWidth: 620, margin: "0 auto 26px" }}>
            Sign in with any of the 4 role dashboards — Emergency Dispatcher, Hospital Administrator,
            Ambulance Operator, or System Administrator.
          </p>
          <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
            <Link href="/login" className="btn-teal">
              Launch Demo Role Login <ArrowRight size={16} />
            </Link>
            <Link href="/dashboard/dispatcher" className="btn-outline">
              Open Dispatcher Console
            </Link>
          </div>
        </div>
      </section>

      <footer id="about" style={{ padding: "36px 20px", borderTop: "1px solid rgba(148,163,184,0.12)", textAlign: "center", color: "#94A3B8", fontSize: "0.82rem" }}>
        <div style={{ fontWeight: 700, color: "#F8FAFC", marginBottom: 6 }}>
          MediSync 360 · Team Rock&amp;Roll · Lokmanya Tilak College of Engineering · Singularity 2.0
        </div>
        <div>
          Demonstration prototype using simulated Mumbai hospital &amp; traffic feeds. In a real emergency in Maharashtra, call 108.
        </div>
      </footer>
    </div>
  );
}
