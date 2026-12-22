"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  CloudRain,
  HeartPulse,
  Pause,
  Play,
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
    gradient: "linear-gradient(155deg, #059669 0%, #047857 100%)",
    title: "Log emergency in seconds",
    desc: "Dispatcher captures pickup location, clinical urgency, and required specialty while assigning an ambulance.",
  },
  {
    step: "STEP 02",
    gradient: "linear-gradient(155deg, #6d28d9 0%, #4f46e5 100%)",
    title: "Score hospital readiness",
    desc: "Mandatory specialist, ICU, and equipment checks filter out unfit nearby hospitals automatically.",
  },
  {
    step: "STEP 03",
    gradient: "linear-gradient(155deg, #2563eb 0%, #1d4ed8 100%)",
    title: "Confirm handshake & backup",
    desc: "Target hospital confirms Ready-to-Receive while a verified backup facility is locked on standby.",
  },
  {
    step: "STEP 04",
    gradient: "linear-gradient(155deg, #0284c7 0%, #1e40af 100%)",
    title: "MonsoonShield route & pre-alert",
    desc: "Ambulance follows a flood-free OSRM corridor while Gemini delivers a structured ER pre-alert.",
  },
];

const FAQS = [
  {
    cat: "DATA & SIMULATION",
    q: "Is the hospital availability data live?",
    a: "No. This prototype uses a simulated Mumbai hospital availability feed stored in Neon PostgreSQL for demonstration at Singularity 2.0.",
  },
  {
    cat: "HOSPITAL MATCHING",
    q: "Why not just route to the nearest hospital?",
    a: "The nearest hospital often lacks the required ICU bed, cath lab, or on-duty specialist. MediSync 360 ranks by verified treatment readiness first.",
  },
  {
    cat: "FAILOVER & BACKUP",
    q: "What happens if the chosen hospital declines or loses capacity?",
    a: "MediSync 360 automatically calculates and proposes the next suitable backup hospital, updating the ambulance only after dispatcher confirmation.",
  },
  {
    cat: "CLINICAL SUPPORT",
    q: "Does MediSync 360 replace medical judgement?",
    a: "No. It is a coordination and decision-support platform for ambulance crews, hospital desks, and dispatchers, who always make the final call.",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [liveHospitals, setLiveHospitals] = useState([]);
  const [activeStage, setActiveStage] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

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
    } catch { }
    router.push("/login");
  }

  useEffect(() => {
    apiFetch("/api/hospitals")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setLiveHospitals(data.slice(0, 4));
      })
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (!autoPlay) return;
    const iv = setInterval(() => setActiveStage((s) => (s + 1) % 4), 2400);
    return () => clearInterval(iv);
  }, [autoPlay]);

  return (
    <div style={{ background: "#ffffff", color: "#0f172a", minHeight: "100vh" }}>
      {/* Floating Navbar */}
      <div style={{ position: "sticky", top: 14, zIndex: 40, padding: "0 20px" }}>
        <header
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "10px 16px 10px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            background: "rgba(255, 255, 255, 0.92)",
            backdropFilter: "blur(14px)",
            border: "1px solid #e2e8f0",
            borderRadius: 16,
            boxShadow: "0 10px 30px -12px rgba(15, 23, 42, 0.12)",
          }}
        >
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 800, fontSize: "1.05rem" }}>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "#0f172a",
                color: "#ffffff",
                display: "grid",
                placeItems: "center",
              }}
            >
              <HeartPulse size={18} />
            </span>
            <span>MediSync 360</span>
          </Link>

          <nav style={{ display: "flex", gap: 26, fontSize: "0.88rem", color: "#64748b", fontWeight: 500 }}>
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#hospitals">Hospitals</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Link href="/login" style={{ fontSize: "0.88rem", fontWeight: 600, color: "#475569" }}>
              Log in
            </Link>
            <button
              type="button"
              onClick={handleLaunchDashboard}
              className="btn-teal btn-sm"
              style={{ borderRadius: 10, padding: "8px 16px" }}
            >
              Get Started
            </button>
          </div>
        </header>
      </div>

      {/* Hero Section */}
      <section
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "136px 20px 72px",
          marginTop: -64,
          background:
            "radial-gradient(circle at 50% 0%, rgba(37, 99, 235, 0.09), transparent 55%), linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
          textAlign: "center",
        }}
      >
        {/* Subtle Animated Ambient Orbs */}
        <motion.div
          animate={{ x: [0, 24, 0], y: [0, -16, 0], opacity: [0.35, 0.55, 0.35] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: 80,
            left: "12%",
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(37,99,235,0.16), transparent 70%)",
            pointerEvents: "none",
          }}
        />
        <motion.div
          animate={{ x: [0, -24, 0], y: [0, 18, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute",
            top: 120,
            right: "10%",
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(5,150,105,0.14), transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ maxWidth: 1000, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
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
                border: "1px solid #dbeafe",
                fontSize: "0.76rem",
                fontWeight: 700,
                color: "#2563eb",
                marginBottom: 22,
                boxShadow: "0 2px 10px rgba(37,99,235,0.08)",
              }}
            >
              <span className="pulse-dot" />
              GOLDEN-HOUR HOSPITAL COORDINATION · MUMBAI DEMO
            </div>

            <h1
              style={{
                fontSize: "clamp(2.4rem, 5.2vw, 4rem)",
                fontWeight: 800,
                lineHeight: 1.07,
                letterSpacing: "-0.035em",
                color: "#0f172a",
                maxWidth: 790,
                margin: "0 auto 18px",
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
                margin: "0 auto 28px",
                lineHeight: 1.6,
              }}
            >
              MediSync 360 orchestrates ambulance dispatch, deterministic hospital readiness scoring,
              Ready-to-Receive handshakes, and MonsoonShield routing — one intelligent platform.
            </p>

            <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap", marginBottom: 46 }}>
              <motion.button
                type="button"
                onClick={handleLaunchDashboard}
                className="btn-dark"
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
              >
                Launch Dashboard <ArrowRight size={16} />
              </motion.button>
              <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link href="/login" className="btn-outline" style={{ borderRadius: 999, padding: "11px 22px" }}>
                  Get Started / Sign In
                </Link>
              </motion.div>
            </div>
          </motion.div>

          {/* Interactive Animated 3-Pane Workspace Window */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{
              background: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: 20,
              boxShadow: "0 24px 60px -18px rgba(15, 23, 42, 0.14)",
              overflow: "hidden",
              textAlign: "left",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 10,
                padding: "12px 18px",
                borderBottom: "1px solid #f1f5f9",
                background: "#fafcff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ display: "flex", gap: 6 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ff5f56" }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ffbd2e" }} />
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#27c93f" }} />
                </div>
                <span style={{ fontSize: "0.78rem", fontFamily: "var(--font-mono)", color: "#64748b" }}>
                  case_id: EMG-2026-101 · Kurla Cardiac
                </span>
              </div>

              <button
                type="button"
                onClick={() => setAutoPlay((p) => !p)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 12px",
                  borderRadius: 999,
                  border: "1px solid #a7f3d0",
                  background: "#ecfdf5",
                  color: "#059669",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {autoPlay ? <Pause size={12} /> : <Play size={12} />}
                {autoPlay ? "Live Simulation" : "Paused"}
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "180px 1fr 240px", minHeight: 280 }}>
              {/* Left Sidebar */}
              <div style={{ padding: 16, borderRight: "1px solid #f1f5f9", background: "#fcfdff" }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#94a3b8", letterSpacing: "0.08em", marginBottom: 10 }}>
                  WORKSPACE
                </div>
                {["1. Emergency Call", "2. Readiness Match", "3. Handshake", "4. Route & Pre-Alert"].map((label, i) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveStage(i);
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.78rem",
                      fontWeight: 600,
                      marginBottom: 4,
                      background: activeStage === i ? "#eff6ff" : "transparent",
                      color: activeStage === i ? "#2563eb" : "#64748b",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {/* Center Live Feed + Animated Route */}
              <div style={{ padding: 18, borderRight: "1px solid #f1f5f9" }}>
                <div
                  style={{
                    padding: "9px 12px",
                    borderRadius: 10,
                    border: "1px solid #e2e8f0",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    marginBottom: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <span className="badge badge-red">CRITICAL</span>
                  <span>Cardiac emergency in Kurla West · Unit MH-02-AMB-101</span>
                </div>

                {/* Animated SVG Map */}
                <div style={{ background: "#f8fafc", borderRadius: 12, padding: 10, border: "1px solid #e2e8f0", marginBottom: 12 }}>
                  <svg viewBox="0 0 460 140" style={{ width: "100%", height: "auto", display: "block" }}>
                    <path d="M0 35H460M0 95H460M85 0V140M230 0V140M375 0V140" stroke="#e2e8f0" strokeWidth="6" />
                    <circle cx="230" cy="95" r="18" fill="rgba(245, 158, 11, 0.2)" stroke="#d97706" strokeWidth="1.5" strokeDasharray="3 3" />
                    <text x="230" y="126" textAnchor="middle" fill="#b45309" fontSize="9" fontWeight="600">Flooded Zone Avoided</text>

                    <path
                      id="heroMiniRoute"
                      d="M65 95 L85 95 L85 35 L375 35"
                      fill="none"
                      stroke="#2563eb"
                      strokeWidth="4"
                      className="animated-route"
                    />
                    <circle cx="230" cy="35" r="10" fill="#ef4444" />
                    <text x="230" y="39" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">✕</text>
                    <circle cx="375" cy="35" r="13" fill="#059669" />
                    <text x="375" y="40" textAnchor="middle" fill="#fff" fontSize="15" fontWeight="800">+</text>
                    <text x="375" y="62" textAnchor="middle" fill="#059669" fontSize="9.5" fontWeight="700">Hospital B · READY</text>

                    <circle r="7" fill="#2563eb" stroke="#ffffff" strokeWidth="2.5">
                      <animateMotion dur="3.8s" repeatCount="indefinite">
                        <mpath href="#heroMiniRoute" />
                      </animateMotion>
                    </circle>
                  </svg>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: "0.8rem" }}>
                  {[
                    ["Emergency Logged:", "STEMI Cardiac alert captured in Kurla West."],
                    ["Readiness Match:", "Hospital B (Sion Apex) scored 96/100; Hospital A excluded (No ICU)."],
                    ["Handshake Confirmed:", "Hospital B Desk accepted Ready-to-Receive in 3.4s."],
                    ["MonsoonShield:", "Flood-free corridor + Gemini ER pre-alert delivered."],
                  ].map(([title, desc], idx) => (
                    <motion.div
                      key={title}
                      animate={{ opacity: idx <= activeStage ? 1 : 0.35, x: idx === activeStage ? 4 : 0 }}
                      transition={{ duration: 0.25 }}
                      style={{ display: "flex", gap: 7, alignItems: "center", color: "#334155" }}
                    >
                      <CheckCircle2 size={14} color={idx <= activeStage ? "#059669" : "#cbd5e1"} />
                      <span><b style={{ color: "#0f172a" }}>{title}</b> {desc}</span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Right Status */}
              <div style={{ padding: 16, background: "#fcfdff" }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 700, color: "#94a3b8", letterSpacing: "0.08em", marginBottom: 12 }}>
                  LIVE TELEMETRY
                </div>
                {[
                  ["Readiness Engine", activeStage >= 1 ? "96 / 100" : "scanning", "#059669", 1],
                  ["Hospital B Desk", activeStage >= 2 ? "accepted" : "pending", "#2563eb", 2],
                  ["Backup Lock", activeStage >= 2 ? "standby" : "queued", "#d97706", 2],
                  ["Pre-Alert AI", activeStage >= 3 ? "sent" : "waiting", "#059669", 3],
                ].map(([k, v, c, stageIdx]) => (
                  <motion.div
                    key={k}
                    animate={{
                      scale: activeStage === stageIdx ? 1.03 : 1,
                      borderColor: activeStage === stageIdx ? c : "#f1f5f9",
                    }}
                    transition={{ duration: 0.3 }}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "9px 10px",
                      borderRadius: 8,
                      border: "1px solid #f1f5f9",
                      background: "#ffffff",
                      marginBottom: 8,
                      fontSize: "0.78rem",
                    }}
                  >
                    <span style={{ fontWeight: 600, color: "#334155" }}>{k}</span>
                    <span style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: c }}>{v}</span>
                  </motion.div>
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
            {FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="card"
                >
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
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4 Colorful Gradient Constellation Step Cards (matching screenshot 2) */}
      <section id="how-it-works" style={{ padding: "76px 20px", background: "#f8fafc", borderTop: "1px solid #f1f5f9" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 42 }}>
            <span className="badge badge-teal" style={{ marginBottom: 10 }}>UP AND RUNNING IN MINUTES</span>
            <h2 style={{ fontSize: "2.1rem", fontWeight: 800, letterSpacing: "-0.025em" }}>
              Four steps to smarter emergency routing
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 18 }}>
            {STEPS.map((s, idx) => {
              const isHighlighted = activeStage === idx;
              return (
                <motion.article
                  key={s.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  animate={{
                    y: isHighlighted ? -6 : 0,
                    boxShadow: isHighlighted
                      ? "0 22px 44px -12px rgba(37, 99, 235, 0.42)"
                      : "0 16px 36px -14px rgba(15, 23, 42, 0.25)",
                  }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  onClick={() => {
                    setAutoPlay(false);
                    setActiveStage(idx);
                  }}
                  style={{
                    position: "relative",
                    borderRadius: 18,
                    padding: "28px 22px",
                    minHeight: 235,
                    color: "#ffffff",
                    background: s.gradient,
                    overflow: "hidden",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    border: isHighlighted ? "2px solid rgba(255,255,255,0.65)" : "2px solid transparent",
                  }}
                >
                  <motion.svg
                    animate={{ opacity: [0.22, 0.42, 0.22], scale: [1, 1.04, 1] }}
                    transition={{ duration: 3.5 + idx * 0.5, repeat: Infinity, ease: "easeInOut" }}
                    style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
                    viewBox="0 0 240 160"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="40" cy="36" r="3" fill="#fff" />
                    <circle cx="110" cy="24" r="2.5" fill="#fff" />
                    <circle cx="185" cy="48" r="3" fill="#fff" />
                    <circle cx="80" cy="90" r="2.5" fill="#fff" />
                    <circle cx="155" cy="100" r="2.5" fill="#fff" />
                    <path d="M40 36L110 24L185 48M110 24L80 90L155 100L185 48" stroke="#fff" strokeWidth="1.2" />
                  </motion.svg>
                  <span
                    style={{
                      position: "relative",
                      alignSelf: "flex-start",
                      padding: "4px 10px",
                      borderRadius: 999,
                      background: isHighlighted ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.18)",
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      letterSpacing: "0.08em",
                      marginBottom: 12,
                    }}
                  >
                    {s.step}
                  </span>
                  <h3 style={{ position: "relative", fontSize: "1.15rem", fontWeight: 700, marginBottom: 8 }}>{s.title}</h3>
                  <p style={{ position: "relative", fontSize: "0.84rem", color: "rgba(255,255,255,0.9)" }}>{s.desc}</p>
                </motion.article>
              );
            })}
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
            <button type="button" onClick={handleLaunchDashboard} className="btn-teal">
              Launch Dashboard <ArrowRight size={15} />
            </button>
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

      {/* Categorized FAQ Accordion (matching screenshot 1 & 2) */}
      <section id="faq" style={{ padding: "76px 20px", background: "#ffffff", borderTop: "1px solid #f1f5f9" }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          <h2 style={{ textAlign: "center", fontSize: "2.1rem", fontWeight: 800, letterSpacing: "-0.025em", marginBottom: 8 }}>
            Frequently Asked Questions
          </h2>
          <p style={{ textAlign: "center", color: "#64748b", fontSize: "0.95rem", marginBottom: 34 }}>
            Everything you need to know about MediSync 360.
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setOpenFaq(isOpen ? -1 : idx);
                    }
                  }}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: 16,
                    padding: "20px 24px",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
                    <div>
                      <div style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.08em", color: "#059669", marginBottom: 4 }}>
                        {item.cat}
                      </div>
                      <div style={{ fontSize: "1rem", fontWeight: 700, color: "#0f172a" }}>{item.q}</div>
                    </div>
                    <span style={{ fontSize: "0.82rem", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>
                      {isOpen ? "Close ∧" : "Open ∨"}
                    </span>
                  </div>
                  {isOpen && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #f1f5f9", fontSize: "0.9rem", color: "#475569" }}>
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clean Multi-Column Footer (matching screenshot 1) */}
      <footer style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", padding: "64px 20px 36px" }}>
        <div
          style={{
            maxWidth: 1080,
            margin: "0 auto 44px",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 36,
          }}
        >
          <div>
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
            <p style={{ marginTop: 12, fontSize: "0.85rem", color: "#64748b", maxWidth: 260 }}>
              Emergency hospital coordination connecting ambulances, hospitals, and dispatchers for
              faster golden-hour decisions.
            </p>
          </div>

          <div>
            <h5 style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "#94a3b8", marginBottom: 14 }}>
              PLATFORM
            </h5>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: "0.88rem", color: "#475569" }}>
              <li><a href="#features">Features</a></li>
              <li><a href="#hospitals">Live Hospitals</a></li>
              <li><a href="#how-it-works">Four Steps</a></li>
            </ul>
          </div>

          <div>
            <h5 style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "#94a3b8", marginBottom: 14 }}>
              OVERVIEW
            </h5>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: "0.88rem", color: "#475569" }}>
              <li><a href="#how-it-works">Coordination Flow</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h5 style={{ fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.08em", color: "#94a3b8", marginBottom: 14 }}>
              ACCESS
            </h5>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, fontSize: "0.88rem", color: "#475569" }}>
              <li><Link href="/login">Log In</Link></li>
              <li><Link href="/login">Create Account</Link></li>
            </ul>
          </div>
        </div>

        <div
          style={{
            maxWidth: 1080,
            margin: "0 auto",
            paddingTop: 24,
            borderTop: "1px solid #e2e8f0",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: 12,
            fontSize: "0.8rem",
            color: "#64748b",
          }}
        >
          <span>© 2026 MediSync 360 · Team Rock&amp;Roll · Lokmanya Tilak College of Engineering · Singularity 2.0</span>
          <span>Prototype only. In a real emergency in Maharashtra, call 108.</span>
        </div>
      </footer>
    </div>
  );
}
