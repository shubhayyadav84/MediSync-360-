"use client";

import { useEffect, useState } from "react";

const walkthroughSteps = [
  {
    id: 0,
    tab: "1. Emergency Call",
    stepTitle: "Log incident location, severity & clinical need",
    rows: [
      { label: "Incident Type", value: "Acute Chest Pain (STEMI)", tone: "warn" },
      { label: "Pickup Zone", value: "Andheri East, Mumbai", tone: "" },
      { label: "Priority Level", value: "Critical · Golden Hour", tone: "warn" },
      { label: "Assigned Unit", value: "MH-02-AMB-108", tone: "good" },
    ],
  },
  {
    id: 1,
    tab: "2. Hospital Match",
    stepTitle: "Rank hospitals by readiness confidence, not just distance",
    rows: [
      { label: "Hospital A · 2.1 km", value: "Cath Lab Busy · 38% Match", tone: "warn" },
      { label: "Hospital B · 4.0 km", value: "Ready · 96% Confidence", tone: "good" },
      { label: "Hospital C · 5.8 km", value: "Standby Backup · 89%", tone: "" },
      { label: "Data Freshness", value: "Verified 42s ago", tone: "good" },
    ],
  },
  {
    id: 2,
    tab: "3. Handshake",
    stepTitle: "Hospital confirms bed, specialist & equipment before routing",
    rows: [
      { label: "Handshake Request", value: "Sent to Hospital B Desk", tone: "" },
      { label: "Hospital Response", value: "Accepted · Bed + Cardiologist", tone: "good" },
      { label: "Backup Failover", value: "Hospital C Locked on Standby", tone: "good" },
      { label: "Handshake Latency", value: "3.4 Seconds", tone: "good" },
    ],
  },
  {
    id: 3,
    tab: "4. Route & Pre-Alert",
    stepTitle: "Monsoon-aware corridor & ER pre-alert delivered ahead of arrival",
    rows: [
      { label: "Selected Corridor", value: "WEH Flyover (Flood-Free)", tone: "good" },
      { label: "Avoided Hazard", value: "Saki Naka Waterlogging", tone: "warn" },
      { label: "Pre-Alert Status", value: "Cath Lab Team Notified", tone: "good" },
      { label: "Estimated Arrival", value: "8 mins · Ready Bay #2", tone: "good" },
    ],
  },
];

const telemetryTabs = [
  {
    name: "Readiness & Matching",
    endpoint: "api.medisync360.in/v1/hospitals/readiness-score",
    summary: "Evaluated 12 nearby Mumbai hospitals across ICU beds, specialists & feed freshness",
    logs: [
      ["[09:41:02]", "Ingesting incident: STEMI_CRITICAL at Andheri East (19.1136° N, 72.8697° E)"],
      ["[09:41:03]", "Filtering 12 facilities -> Hospital A excluded (Cardiologist unavailable)"],
      ["[09:41:04]", "Scoring Hospital B -> ICU Beds: 3 | Cath Lab: Open | Freshness: 42s -> 96/100"],
      ["[09:41:05]", "Match complete. Primary: Hospital B (4.0 km) | Backup: Hospital C (5.8 km)"],
    ],
  },
  {
    name: "Ready-to-Receive Handshake",
    endpoint: "api.medisync360.in/v1/dispatch/handshake",
    summary: "Two-way hospital desk confirmation before ambulance commits to destination",
    logs: [
      ["[09:41:06]", "Dispatching Ready-to-Receive token #HS-8841 to Hospital B Emergency Desk"],
      ["[09:41:08]", "Hospital B Desk ACK -> Reserved Trauma Bay #2 + Dr. Mehta on standby"],
      ["[09:41:09]", "Locking Hospital C as automatic failover if capacity changes en route"],
      ["[09:41:09]", "Handshake verified in 3.4s. Ambulance MH-02-AMB-108 cleared to proceed."],
    ],
  },
  {
    name: "Monsoon-Aware Routing",
    endpoint: "api.medisync360.in/v1/routing/monsoon-corridor",
    summary: "Real-time flood hazard avoidance & green-corridor ETA calculation",
    logs: [
      ["[09:41:10]", "Checking BMC flood sensors & traffic telemetry along 3 candidate routes"],
      ["[09:41:11]", "Hazard detected: Saki Naka Junction (+18 min delay, waterlogging > 1.2 ft)"],
      ["[09:41:12]", "Rerouting via Western Express Highway -> Optimal ETA: 8 mins 15 secs"],
      ["[09:41:12]", "Turn-by-turn corridor pushed to Ambulance Crew tablet."],
    ],
  },
  {
    name: "Offline & Backup Fallback",
    endpoint: "api.medisync360.in/v1/resilience/offline-sync",
    summary: "Automatic backup hospital promotion & cached route persistence on network drops",
    logs: [
      ["[09:41:14]", "Snapshotting patient vitals, handshake ID & offline map tiles to crew device"],
      ["[09:41:15]", "Pre-alert SMS + telemetry packet queued with offline retry guarantee"],
      ["[09:41:16]", "Backup Hospital C pre-warmed with anonymized case summary"],
      ["[09:41:16]", "Failover readiness: 100% | Zero single-point-of-failure."],
    ],
  },
];

const capabilities = [
  {
    icon: "🤝",
    bg: "#ecfdf5",
    color: "#059669",
    title: "Ready-to-Receive Handshake",
    desc: "The receiving hospital explicitly confirms bed and specialist readiness before the ambulance commits.",
  },
  {
    icon: "📊",
    bg: "#eff6ff",
    color: "#2563eb",
    title: "Readiness Confidence Score",
    desc: "Ranks hospitals by live ICU beds, specialist availability, equipment status, and data freshness.",
  },
  {
    icon: "🔁",
    bg: "#f5f3ff",
    color: "#7c3aed",
    title: "Automatic Backup Hospital",
    desc: "Locks a verified secondary facility and recalculates routes instantly if primary status shifts.",
  },
  {
    icon: "🌧️",
    bg: "#ecfeff",
    color: "#0891b2",
    title: "Monsoon-Aware Routing",
    desc: "Steers ambulances around Mumbai waterlogging hotspots and flooded junctions during heavy rains.",
  },
  {
    icon: "🔔",
    bg: "#fff7ed",
    color: "#ea580c",
    title: "Hospital Pre-Alert",
    desc: "ER and cath-lab teams receive patient vitals and ETA ahead of arrival to eliminate handover delays.",
  },
  {
    icon: "📶",
    bg: "#fef2f2",
    color: "#dc2626",
    title: "Offline Fallback Mode",
    desc: "Caches critical case packets, destination details, and route guidance when cellular coverage drops.",
  },
  {
    icon: "🚑",
    bg: "#f0fdf4",
    color: "#16a34a",
    title: "3 Role-Based Views",
    desc: "Tailored interfaces for Ambulance Crews, Hospital Desks, and Central Dispatchers in one workspace.",
  },
  {
    icon: "🗺️",
    bg: "#eef2ff",
    color: "#4f46e5",
    title: "Simulated Mumbai Feed",
    desc: "Built for Singularity 2.0 with realistic simulated hospital capacity and incident telemetry.",
  },
];

const stepsData = [
  {
    cls: "s1",
    num: "STEP 01",
    title: "Log emergency call",
    desc: "Dispatcher captures pickup location, clinical urgency, and required specialty in seconds.",
  },
  {
    cls: "s2",
    num: "STEP 02",
    title: "Score hospital readiness",
    desc: "Engine ranks nearby hospitals by live bed, equipment, and specialist readiness confidence.",
  },
  {
    cls: "s3",
    num: "STEP 03",
    title: "Confirm handshake & backup",
    desc: "Target hospital accepts the patient while a backup facility is locked on standby.",
  },
  {
    cls: "s4",
    num: "STEP 04",
    title: "Route & pre-alert ER",
    desc: "Crew receives a flood-free route while the hospital team prepares before arrival.",
  },
];

const faqs = [
  {
    cat: "DATA & SIMULATION",
    q: "Is the hospital availability data live?",
    a: "No. This prototype uses a simulated Mumbai hospital availability feed built for demonstration at Singularity 2.0.",
  },
  {
    cat: "HOSPITAL MATCHING",
    q: "Why not just route to the nearest hospital?",
    a: "The nearest hospital often lacks the required ICU bed, cath lab, or on-duty specialist—leading to dangerous secondary transfers. MediSync 360 ranks by actual readiness.",
  },
  {
    cat: "FAILOVER & BACKUP",
    q: "What happens if the chosen hospital declines or loses capacity?",
    a: "MediSync 360 automatically promotes the pre-locked backup hospital and recalculates the ambulance route without losing golden-hour time.",
  },
  {
    cat: "CLINICAL SUPPORT",
    q: "Does MediSync 360 replace medical judgement?",
    a: "No. It is a decision-support and coordination tool for ambulance crews, hospital desks, and dispatchers, who always make the final clinical call.",
  },
];

export default function Home() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [telemetryTab, setTelemetryTab] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [activeRole, setActiveRole] = useState(null);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStep((prev) => (prev + 1) % walkthroughSteps.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [playing]);

  const currentStep = walkthroughSteps[step];
  const currentTelemetry = telemetryTabs[telemetryTab];

  return (
    <>
      {/* Floating Navbar */}
      <div className="nav-wrap">
        <nav className="navbar">
          <a href="#" className="brand">
            <span className="brand-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <span>MediSync 360</span>
          </a>

          <div className="nav-links">
            <a href="#walkthrough">Walkthrough</a>
            <a href="#telemetry">Engine</a>
            <a href="#capabilities">Capabilities</a>
            <a href="#steps">How It Works</a>
            <a href="#faq">FAQ</a>
          </div>

          <div className="nav-actions">
            <button className="nav-login" onClick={() => setShowRoleModal(true)}>
              {activeRole ? activeRole : "Log in"}
            </button>
            <a href="#walkthrough" className="btn-primary" onClick={() => setPlaying(true)}>
              Get Started
            </a>
          </div>
        </nav>
      </div>

      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-inner">
          <div className="hero-badge">
            <span className="hero-badge-dot" />
            LIVE EMERGENCY COORDINATION · MUMBAI PROTOTYPE
          </div>

          <h1 className="hero-title">
            Don’t just find the nearest hospital.{" "}
            <span className="accent">Find the one ready to save a life.</span>
          </h1>

          <p className="hero-subtitle">
            Zero guesswork for <span className="accent">critical golden-hour routing</span>
          </p>
          <p className="hero-desc">
            MediSync 360 connects ambulances, hospitals, and dispatchers with readiness confidence
            scoring, a Ready-to-Receive Handshake, and monsoon-aware routing — all in one unified workspace.
          </p>

          <div className="hero-ctas">
            <a href="#walkthrough" className="btn-primary" onClick={() => setPlaying(true)}>
              Get Started ↗
            </a>
            <a href="#telemetry" className="btn-secondary">
              ▷ View Engine Telemetry
            </a>
          </div>

          <div className="hero-metrics">
            <div>
              <div className="metric-val">3 Roles</div>
              <div className="metric-label">Unified Workspace</div>
            </div>
            <div>
              <div className="metric-val">&lt; 5s</div>
              <div className="metric-label">Hospital Matching</div>
            </div>
            <div>
              <div className="metric-val">1 Handshake</div>
              <div className="metric-label">Before Routing</div>
            </div>
            <div>
              <div className="metric-val">100%</div>
              <div className="metric-label">Backup Coverage</div>
            </div>
          </div>

          {/* Interactive Live Walkthrough Card */}
          <div id="walkthrough" className="walkthrough-frame">
            <div className="walkthrough-card">
              <div className="walkthrough-header">
                <div className="walkthrough-left">
                  <div className="mac-dots" aria-hidden="true">
                    <span style={{ background: "#ff5f56" }} />
                    <span style={{ background: "#ffbd2e" }} />
                    <span style={{ background: "#27c93f" }} />
                  </div>
                  <span className="walkthrough-title">MediSync 360 — Live Walkthrough</span>
                  <button
                    className={`play-pill ${playing ? "playing" : ""}`}
                    onClick={() => setPlaying((p) => !p)}
                  >
                    {playing ? "❚❚ Pause Demo" : "▷ Play Demo"}
                  </button>
                </div>

                <div className="walkthrough-tabs">
                  {walkthroughSteps.map((s, i) => (
                    <button
                      key={s.id}
                      className={`walkthrough-tab ${i === step ? "active" : ""}`}
                      onClick={() => {
                        setPlaying(false);
                        setStep(i);
                      }}
                    >
                      {s.tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="walkthrough-body">
                <div className="walkthrough-bar">
                  <div className="walkthrough-step-desc">
                    <strong>Step {step + 1}:</strong> {currentStep.stepTitle}
                  </div>
                  <div className="progress-dots" aria-hidden="true">
                    {walkthroughSteps.map((s, i) => (
                      <span key={s.id} className={i === step ? "active" : ""} />
                    ))}
                  </div>
                </div>

                <div className="walkthrough-grid">
                  <div className="walkthrough-data">
                    {currentStep.rows.map((r) => (
                      <div className="kv-row" key={r.label}>
                        <span>{r.label}</span>
                        <strong className={r.tone}>{r.value}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="walkthrough-map">
                    <svg viewBox="0 0 420 260" role="img" aria-label="Live ambulance route to ready hospital">
                      <rect width="420" height="260" rx="12" fill="#0b1220" />
                      <path
                        d="M0 60H420M0 140H420M0 215H420M85 0V260M210 0V260M335 0V260"
                        stroke="#1e293b"
                        strokeWidth="8"
                      />
                      <path
                        id="ambRoute"
                        d="M85 215V140H210V60H335"
                        fill="none"
                        stroke="#2563eb"
                        strokeWidth="5"
                        strokeDasharray="10 7"
                      />
                      {/* Flooded / Busy Hospital A */}
                      <circle cx="210" cy="215" r="14" fill="#ef4444" opacity="0.9" />
                      <text x="210" y="220" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">
                        ✕
                      </text>
                      <text x="210" y="244" textAnchor="middle" fill="#94a3b8" fontSize="10">
                        Hospital A (Unavailable)
                      </text>

                      {/* Ready Hospital B */}
                      <circle cx="335" cy="60" r="20" fill="#10b981" />
                      <text x="335" y="67" textAnchor="middle" fill="#06292a" fontSize="22" fontWeight="800">
                        +
                      </text>
                      <text x="335" y="96" textAnchor="middle" fill="#34d399" fontSize="11" fontWeight="600">
                        Hospital B · Ready
                      </text>

                      {/* Animated Ambulance */}
                      <circle r="10" fill="#ffffff" stroke="#38bdf8" strokeWidth="3">
                        <animateMotion dur="4.5s" repeatCount="indefinite">
                          <mpath href="#ambRoute" />
                        </animateMotion>
                      </circle>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Dark Telemetry Showcase */}
      <section id="telemetry" className="dark-section">
        <div className="container">
          <div className="eyebrow-green">Add certainty to every golden-hour decision</div>
          <h2 className="section-heading-dark">Your Emergency Coordination Engine</h2>

          <div className="dark-tabs">
            {telemetryTabs.map((t, i) => (
              <button
                key={t.name}
                className={`dark-tab ${i === telemetryTab ? "active" : ""}`}
                onClick={() => setTelemetryTab(i)}
              >
                {t.name}
              </button>
            ))}
          </div>

          <div className="telemetry-card">
            <div className="telemetry-title">Pipeline Execution Telemetry</div>
            <div className="telemetry-meta">
              Active Endpoint:{" "}
              <span className="telemetry-endpoint">{currentTelemetry.endpoint}</span>
            </div>
            <div className="telemetry-meta">Step Summary: {currentTelemetry.summary}</div>

            <div className="logs-label">Logs / Output Window</div>
            <div className="logs-window">
              {currentTelemetry.logs.map(([time, msg], idx) => (
                <div key={idx}>
                  <span className="log-time">{time}</span> {msg}
                </div>
              ))}
            </div>
          </div>

          <div className="dark-cards-3">
            <div className="glow-card emerald">
              <div className="glow-stat">&lt; 5 Seconds</div>
              <h4>Instant Readiness Scoring</h4>
              <p>
                Automated scoring across ICU beds, specialist rosters, and feed freshness before
                dispatch commits.
              </p>
            </div>
            <div className="glow-card indigo">
              <div className="glow-stat">3 Roles</div>
              <h4>Unified Dispatch Pipeline</h4>
              <p>
                Ambulance Crew, Hospital Desk, and Central Dispatcher stay synchronized on every
                active case.
              </p>
            </div>
            <div className="glow-card purple">
              <div className="glow-stat">100%</div>
              <h4>Handshake &amp; Backup Guarantee</h4>
              <p>
                Every dispatch locks a confirmed primary hospital plus an automatic failover backup
                facility.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section id="capabilities" className="light-section">
        <div className="container">
          <div className="eyebrow-teal">BUILT FOR THE MINUTES THAT MATTER</div>
          <h2 className="section-heading">Everything needed for golden-hour coordination</h2>
          <p className="section-sub">
            Replace blind nearest-hospital routing with verified readiness, two-way handshakes, and
            flood-aware navigation.
          </p>

          <div className="cap-grid">
            {capabilities.map((c) => (
              <div className="cap-cell" key={c.title}>
                <div className="cap-icon" style={{ background: c.bg, color: c.color }}>
                  {c.icon}
                </div>
                <h3>{c.title}</h3>
                <p>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Steps Gradient Cards */}
      <section id="steps" className="steps-section">
        <div className="container">
          <div className="eyebrow-teal">UP AND RUNNING IN MINUTES</div>
          <h2 className="section-heading">Four steps to the right hospital</h2>
          <p className="section-sub">
            No complex setup. Log the emergency and move from raw dispatch to a confirmed hospital
            handover.
          </p>

          <div className="steps-grid">
            {stepsData.map((s) => (
              <article className={`step-card ${s.cls}`} key={s.num}>
                <svg
                  className="step-pattern"
                  viewBox="0 0 240 160"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="40" cy="36" r="2.5" fill="#fff" />
                  <circle cx="110" cy="24" r="2" fill="#fff" />
                  <circle cx="185" cy="48" r="2.5" fill="#fff" />
                  <circle cx="80" cy="90" r="2" fill="#fff" />
                  <circle cx="155" cy="100" r="2" fill="#fff" />
                  <path
                    d="M40 36L110 24L185 48M110 24L80 90L155 100L185 48"
                    stroke="#fff"
                    strokeWidth="1"
                  />
                </svg>
                <span className="step-pill">{s.num}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="faq-section">
        <div className="container">
          <div className="eyebrow-teal">QUESTIONS &amp; ANSWERS</div>
          <h2 className="section-heading">Frequently asked questions</h2>
          <p className="section-sub">
            Clear answers about how the MediSync 360 prototype works and what it simulates.
          </p>

          <div className="faq-list">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="faq-item"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setOpenFaq(isOpen ? -1 : idx);
                    }
                  }}
                >
                  <div className="faq-top">
                    <div>
                      <div className="faq-cat">{item.cat}</div>
                      <div className="faq-q">{item.q}</div>
                    </div>
                    <div className="faq-toggle">{isOpen ? "Close ∧" : "Open ∨"}</div>
                  </div>
                  {isOpen && <div className="faq-a">{item.a}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href="#" className="brand">
              <span className="brand-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
              <span>MediSync 360</span>
            </a>
            <p>
              Emergency hospital coordination connecting ambulances, hospitals, and dispatchers for
              faster golden-hour decisions.
            </p>
          </div>

          <div className="footer-col">
            <h5>Platform</h5>
            <ul>
              <li><a href="#telemetry">Coordination Engine</a></li>
              <li><a href="#capabilities">Capabilities</a></li>
              <li><a href="#steps">Four Steps</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Overview</h5>
            <ul>
              <li><a href="#walkthrough">Live Walkthrough</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h5>Access</h5>
            <ul>
              <li>
                <a href="#walkthrough" onClick={() => setShowRoleModal(true)}>
                  Switch Role View
                </a>
              </li>
              <li>
                <a href="#walkthrough" onClick={() => setPlaying(true)}>
                  Run Interactive Demo
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            © 2026 MediSync 360 · Team Rock&amp;Roll · Lokmanya Tilak College of Engineering ·
            Singularity 2.0
          </span>
          <span>Prototype only. In a real emergency in Maharashtra, call 108.</span>
        </div>
      </footer>

      {/* Role Selector Modal */}
      {showRoleModal && (
        <div className="modal-backdrop" onClick={() => setShowRoleModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Choose Workspace Role</h3>
            <p>Preview MediSync 360 from any of the three connected emergency roles:</p>
            <div className="role-list">
              {[
                ["Ambulance Crew", "One clear destination, flood-free route & backup hospital."],
                ["Hospital Desk", "Accept or decline Ready-to-Receive requests & update beds."],
                ["Central Dispatcher", "Monitor every active case & override routing if needed."],
              ].map(([role, desc]) => (
                <button
                  key={role}
                  className="role-btn"
                  onClick={() => {
                    setActiveRole(role);
                    setShowRoleModal(false);
                  }}
                >
                  <strong>{role}</strong>
                  <span>{desc}</span>
                </button>
              ))}
            </div>
            <button className="btn-secondary" onClick={() => setShowRoleModal(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
