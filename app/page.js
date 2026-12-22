"use client";
import { useState } from "react";

const demo = [
  ["Emergency call", "Dispatcher logs the location and the type of emergency.", [["Incident", "Chest pain"], ["Area", "Andheri East"], ["Priority", "Critical"]]],
  ["Hospital match", "Hospitals are ranked by readiness, not only distance.", [["Hospital A · 2 km", "Cardiologist unavailable"], ["Hospital B · 4 km", "Ready · best match"], ["Hospital C · 6 km", "Backup"]]],
  ["Handshake", "The chosen hospital confirms it can receive the patient.", [["Request", "Sent to Hospital B"], ["Status", "Accepted"], ["Backup", "Hospital C on standby"]]],
  ["Route & pre-alert", "The ambulance gets a route and the team prepares.", [["Route", "Waterlogged road avoided"], ["Pre-alert", "Delivered"], ["Team", "Preparing cath lab"]]],
];
const features = [
  ["🤝", "Ready-to-Receive Handshake", "The hospital confirms before the ambulance commits."],
  ["📊", "Readiness confidence score", "Weighs beds, specialists and how fresh the data is."],
  ["🔁", "Automatic backup hospital", "Switches and recalculates if a hospital becomes unavailable."],
  ["🌧️", "Monsoon-aware routing", "Designed to steer around flooded roads."],
  ["🔔", "Hospital pre-alert", "Medical teams hear about the patient before arrival."],
  ["📶", "Offline fallback", "Keeps essential information during network drops."],
];
const roles = [
  ["Ambulance crew", "One clear destination, a route and a backup."],
  ["Hospital desk", "Accept or decline requests and update readiness."],
  ["Dispatcher", "See every active case and step in when needed."],
];
const faqs = [
  ["Is the hospital data live?", "No. This prototype uses a simulated hospital availability feed."],
  ["Why not just go to the nearest hospital?", "The nearest one may lack the bed, equipment or specialist the patient needs."],
  ["What if the chosen hospital declines?", "The next best match is selected and the route is recalculated."],
  ["Does it replace medical judgement?", "No. It supports crews and dispatchers, who make the final decision."],
];

export default function Home() {
  const [tab, setTab] = useState(0);
  return (
    <>
      <nav>
        <b className="logo"><i>+</i> MediSync 360</b>
        <div className="links"><a href="#demo">Walkthrough</a><a href="#features">Features</a><a href="#steps">How it works</a><a href="#faq">FAQ</a></div>
        <a className="btn" href="#demo">View demo</a>
      </nav>

      <header>
        <div>
          <span className="pill">● Prototype · Mumbai emergency response</span>
          <h1>Don’t just find the nearest hospital. <em>Find the one ready to save a life.</em></h1>
          <p>MediSync 360 connects ambulances, hospitals and dispatchers so patients are routed to a hospital that has confirmed it can treat them.</p>
          <a className="btn" href="#demo">See how it works →</a> <a className="btn ghost" href="#features">Explore features</a>
        </div>
        <svg viewBox="0 0 420 340" role="img" aria-label="Illustrative map of an ambulance routed to a ready hospital">
          <rect width="420" height="340" rx="24" fill="#0b3b3c" />
          <path d="M0 80H420M0 190H420M0 280H420M90 0V340M220 0V340M340 0V340" stroke="#1c5657" strokeWidth="10" />
          <path id="r" d="M90 280V190H220V80H340" fill="none" stroke="#ff5a5f" strokeWidth="7" strokeDasharray="14 8" />
          <circle r="13" fill="#fff"><animateMotion dur="5s" repeatCount="indefinite"><mpath href="#r" /></animateMotion></circle>
          <circle cx="340" cy="80" r="25" fill="#2dd4a7" /><text x="340" y="90" textAnchor="middle" fontSize="30" fill="#06292a">+</text>
          <circle cx="220" cy="280" r="17" fill="#7a8f90" /><text x="220" y="286" textAnchor="middle" fill="#fff">✕</text>
          <text x="398" y="130" textAnchor="end" fill="#fff" fontSize="15">Ready to receive</text>
        </svg>
      </header>

      <div className="stats">
        {[["3", "connected roles"], ["8", "workflow stages"], ["1", "handshake before routing"], ["Backup", "hospital built into the flow"]].map(([a, b]) => (<div key={b}><b>{a}</b><span>{b}</span></div>))}
      </div>

      <section id="demo" className="dark">
        <h2>Walk through an emergency</h2>
        <div className="tabs">{demo.map((d, i) => (<button key={d[0]} className={i === tab ? "on" : ""} aria-pressed={i === tab} onClick={() => setTab(i)}>{i + 1}. {d[0]}</button>))}</div>
        <div className="panel">
          <p>{demo[tab][1]}</p>
          {demo[tab][2].map(([k, v]) => (<div className="row" key={k}><span>{k}</span><b>{v}</b></div>))}
          <small>Simulated example data</small>
        </div>
      </section>

      <section id="features">
        <h2>Built for the minutes that matter</h2>
        <div className="grid">{features.map(([i, t, d]) => (<article key={t}><span className="icon">{i}</span><h3>{t}</h3><p>{d}</p></article>))}</div>
      </section>

      <section id="steps" className="tint">
        <h2>Four steps to the right hospital</h2>
        <div className="grid four">{demo.map((d, i) => (<article className="step" key={d[0]}><small>STEP 0{i + 1}</small><h3>{d[0]}</h3><p>{d[1]}</p></article>))}</div>
        <h2 className="gap">One platform, three views</h2>
        <div className="grid">{roles.map(([t, d]) => (<article key={t}><h3>{t}</h3><p>{d}</p></article>))}</div>
      </section>

      <section id="faq">
        <h2>Questions</h2>
        <div className="faq">{faqs.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}</div>
      </section>

      <footer>
        <b>MediSync 360</b>
        <p>Team Rock&amp;Roll · Lokmanya Tilak College of Engineering · Singularity 2.0</p>
        <p>Prototype only. In a real emergency in Maharashtra, call 108.</p>
      </footer>
    </>
  );
}
