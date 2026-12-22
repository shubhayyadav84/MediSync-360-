"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Activity,
  Ambulance,
  BarChart3,
  Building2,
  CheckCircle2,
  CloudRain,
  Compass,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  MapPin,
  PlusCircle,
  RefreshCw,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { apiFetch } from "../../../lib/api";

const LeafletMap = dynamic(() => import("../../../components/LeafletMap"), { ssr: false });

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "new", label: "New Emergency", icon: PlusCircle },
  { id: "emergencies", label: "Live Emergencies", icon: Activity },
  { id: "hospitals", label: "Hospital Network", icon: Building2 },
  { id: "tracking", label: "Ambulance Tracking", icon: Ambulance },
  { id: "routing", label: "Route Optimization", icon: CloudRain },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const CATEGORIES = [
  "Cardiac Emergency",
  "Stroke",
  "Road Accident / Trauma",
  "Respiratory Emergency",
  "Obstetric Emergency",
  "Other",
];

const MUMBAI_PRESETS = [
  { name: "Kurla (Demo Scenario)", lat: 19.0728, lng: 72.8826 },
  { name: "Sion Circle", lat: 19.043, lng: 72.862 },
  { name: "Dadar TT", lat: 19.0176, lng: 72.8562 },
  { name: "Andheri East", lat: 19.1136, lng: 72.8697 },
  { name: "Bandra West", lat: 19.0544, lng: 72.8302 },
  { name: "Ghatkopar", lat: 19.0865, lng: 72.908 },
  { name: "Thane", lat: 19.1943, lng: 72.9631 },
  { name: "Vashi, Navi Mumbai", lat: 19.075, lng: 72.999 },
];

const PIE_COLORS = ["#16C7A3", "#38BDF8", "#F59E0B", "#EF4444", "#A78BFA", "#EC4899"];

export default function DispatcherDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState("overview");
  const [emergencies, setEmergencies] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [requests, setRequests] = useState([]);
  const [preAlerts, setPreAlerts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [aiInsight, setAiInsight] = useState("");
  const [activeEmergency, setActiveEmergency] = useState(null);
  const [backupCandidates, setBackupCandidates] = useState([]);

  // Route state
  const [routeCoords, setRouteCoords] = useState([]);
  const [floodZones, setFloodZones] = useState([]);
  const [avoidFloods, setAvoidFloods] = useState(true);
  const [routeInfo, setRouteInfo] = useState(null);

  // New emergency form
  const [form, setForm] = useState({
    patient_name: "",
    age: "58",
    gender: "Male",
    category: "Cardiac Emergency",
    severity: "Critical",
    symptoms: "Acute chest pain, diaphoresis, radiating left arm pain",
    location_address: "Kurla West Station Rd, Mumbai",
    latitude: 19.0728,
    longitude: 72.8826,
    assigned_ambulance_id: "",
  });

  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  }

  async function loadAll() {
    try {
      const [em, ho, am, rq, pa, an, fz] = await Promise.all([
        apiFetch("/api/emergencies"),
        apiFetch("/api/hospitals"),
        apiFetch("/api/ambulances"),
        apiFetch("/api/acceptance/requests"),
        apiFetch("/api/pre-alerts"),
        apiFetch("/api/analytics/overview"),
        apiFetch("/api/routes/flood-zones"),
      ]);
      setEmergencies(em);
      setHospitals(ho);
      setAmbulances(am);
      setRequests(rq);
      setPreAlerts(pa);
      setAnalytics(an);
      setFloodZones(fz.flood_zones || []);

      if (!activeEmergency && em.length > 0) {
        setActiveEmergency(em[0]);
      }
    } catch (e) {
      notify("Backend unavailable: make sure FastAPI is running on port 8000.");
    }
  }

  useEffect(() => {
    if (!localStorage.getItem("medisync_user")) {
      router.replace("/login");
      return;
    }
    loadAll();
  }, []);

  async function runMatchingForEmergency(em) {
    if (!em) return;
    setActiveEmergency(em);
    setLoading(true);
    try {
      const res = await apiFetch("/api/hospitals/recommend", {
        method: "POST",
        body: JSON.stringify({
          emergency_id: em.id,
          category: em.category,
          latitude: em.latitude,
          longitude: em.longitude,
        }),
      });
      setRecommendations(res.recommendations || []);
      setAiInsight(res.ai_insight || "");
    } catch (e) {
      notify(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateEmergency(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch("/api/emergencies", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          age: form.age ? Number(form.age) : null,
          latitude: Number(form.latitude),
          longitude: Number(form.longitude),
          assigned_ambulance_id: form.assigned_ambulance_id ? Number(form.assigned_ambulance_id) : null,
        }),
      });
      setRecommendations(res.recommendations || []);
      notify(`Emergency ${res.emergency_code} logged & matched!`);
      await loadAll();
      setTab("emergencies");
    } catch (err) {
      notify(err.message);
    } finally {
      setLoading(false);
    }
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      notify("Geolocation not supported in this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          latitude: Number(pos.coords.latitude.toFixed(5)),
          longitude: Number(pos.coords.longitude.toFixed(5)),
          location_address: `GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
        }));
        notify("GPS location detected.");
      },
      () => notify("Location permission denied; using Mumbai preset.")
    );
  }

  async function sendHandshake(emergencyId, hospitalId) {
    try {
      const res = await apiFetch("/api/acceptance/request", {
        method: "POST",
        body: JSON.stringify({ emergency_id: emergencyId, hospital_id: hospitalId }),
      });
      notify(`Ready-to-Receive request sent to ${res.hospital_name}`);
      await loadAll();
    } catch (e) {
      notify(e.message);
    }
  }

  async function simulateResponse(reqId, status) {
    try {
      const res = await apiFetch(`/api/acceptance/${reqId}/respond`, {
        method: "PUT",
        body: JSON.stringify({
          status,
          rejection_reason: status.startsWith("Rejected") ? status : null,
        }),
      });
      if (res.backup_candidates && res.backup_candidates.length > 0) {
        setBackupCandidates(res.backup_candidates);
        notify(`Hospital rejected (${status}). Backup hospitals calculated!`);
      } else {
        setBackupCandidates([]);
        notify(`Hospital response recorded: ${status}`);
      }
      await loadAll();
    } catch (e) {
      notify(e.message);
    }
  }

  async function confirmBackup(emergencyId, hospitalId) {
    try {
      const res = await apiFetch(`/api/emergencies/${emergencyId}/confirm-backup`, {
        method: "POST",
        body: JSON.stringify({ hospital_id: hospitalId }),
      });
      setBackupCandidates([]);
      notify(`Destination updated to backup: ${res.new_hospital_name}`);
      await loadAll();
    } catch (e) {
      notify(e.message);
    }
  }

  async function sendGeminiPreAlert(em) {
    if (!em || !em.recommended_hospital_id) return;
    setLoading(true);
    try {
      const res = await apiFetch("/api/pre-alerts/send", {
        method: "POST",
        body: JSON.stringify({
          emergency_id: em.id,
          hospital_id: em.recommended_hospital_id,
          eta_minutes: 9,
        }),
      });
      notify(`Gemini Pre-Alert sent to ${res.hospital_name}`);
      await loadAll();
    } catch (e) {
      notify(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function calculateMonsoonRoute(em) {
    const targetEm = em || activeEmergency || emergencies[0];
    if (!targetEm) return;
    const destH = hospitals.find((h) => h.id === targetEm.recommended_hospital_id) || hospitals[1];
    if (!destH) return;
    setLoading(true);
    try {
      const res = await apiFetch("/api/routes/optimize", {
        method: "POST",
        body: JSON.stringify({
          emergency_id: targetEm.id,
          origin_lat: targetEm.latitude,
          origin_lng: targetEm.longitude,
          dest_lat: destH.latitude,
          dest_lng: destH.longitude,
          avoid_floods: avoidFloods,
        }),
      });
      setRouteCoords(res.coordinates || []);
      setRouteInfo(res);
      notify(`Route calculated (${res.distance_km} km, ~${res.eta_minutes} mins via ${res.source})`);
    } catch (e) {
      notify(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function simulateAmbulanceMove(amb) {
    const destH = hospitals[1] || hospitals[0];
    try {
      await apiFetch(
        `/api/ambulances/${amb.id}/simulate-move?dest_lat=${destH?.latitude || 19.0434}&dest_lng=${destH?.longitude || 72.8634}`,
        { method: "POST" }
      );
      notify(`Simulated GPS move for ${amb.vehicle_number}`);
      await loadAll();
    } catch (e) {
      notify(e.message);
    }
  }

  async function resetDemo() {
    setLoading(true);
    try {
      await apiFetch("/api/demo/reset", { method: "POST" });
      setBackupCandidates([]);
      setRecommendations([]);
      notify("Demo database reset with 8 Mumbai hospitals, 5 ambulances & 10 emergencies.");
      await loadAll();
    } catch (e) {
      notify(e.message);
    } finally {
      setLoading(false);
    }
  }

  const kpis = analytics?.kpis || {};
  const latestReq = requests.find((r) => activeEmergency && r.emergency_id === activeEmergency.id) || requests[0];

  return (
    <div className="dash-shell">
      {/* Sidebar */}
      <aside className="dash-sidebar">
        <div>
          <Link href="/" className="dash-brand">
            <span className="dash-brand-icon">
              <HeartPulse size={18} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.98rem" }}>MediSync 360</div>
              <div style={{ fontSize: "0.7rem", color: "#16C7A3", fontWeight: 700 }}>DISPATCH CONSOLE</div>
            </div>
          </Link>

          <nav className="dash-nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`dash-nav-btn ${tab === item.id ? "active" : ""}`}
                  onClick={() => setTab(item.id)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 14, borderTop: "1px solid rgba(148,163,184,0.14)" }}>
          <Link href="/dashboard/hospital" className="btn-outline btn-sm">
            Switch: Hospital Desk
          </Link>
          <Link href="/login" onClick={() => localStorage.removeItem("medisync_user")} className="dash-nav-btn" style={{ color: "#F87171" }}>
            <LogOut size={16} /> Logout
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <h1 style={{ fontSize: "1.45rem", fontWeight: 800 }}>Emergency Dispatch Dashboard</h1>
            <p style={{ fontSize: "0.84rem", color: "#94A3B8" }}>
              Simulated Mumbai Coordination Feed · PostgreSQL &amp; Gemini Pre-Alert Active
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn-outline btn-sm" onClick={loadAll}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button className="btn-outline btn-sm" onClick={resetDemo} disabled={loading}>
              Reset Demo Data
            </button>
            <button className="btn-teal btn-sm" onClick={() => setTab("new")}>
              <PlusCircle size={15} /> New Emergency
            </button>
          </div>
        </div>

        {toast && (
          <div
            style={{
              marginBottom: 18,
              padding: "12px 16px",
              borderRadius: 12,
              background: "rgba(22, 199, 163, 0.14)",
              border: "1px solid rgba(22, 199, 163, 0.38)",
              color: "#34D399",
              fontSize: "0.86rem",
              fontWeight: 600,
            }}
          >
            {toast}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === "overview" && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-label">Active Emergencies</div>
                <div className="kpi-value" style={{ color: "#EF4444" }}>{kpis.active_emergencies ?? 0}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Available Ambulances</div>
                <div className="kpi-value" style={{ color: "#38BDF8" }}>{kpis.available_ambulances ?? 0}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Ready Hospitals</div>
                <div className="kpi-value" style={{ color: "#16C7A3" }}>{kpis.ready_hospitals ?? 0}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Hospitals Needing Attention</div>
                <div className="kpi-value" style={{ color: "#F59E0B" }}>{kpis.hospitals_attention ?? 0}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Completed Journeys</div>
                <div className="kpi-value" style={{ color: "#F8FAFC" }}>{kpis.completed_journeys ?? 0}</div>
              </div>
            </div>

            {/* Handshake Status Banner */}
            {latestReq && (
              <div
                className="card"
                style={{
                  marginBottom: 22,
                  borderColor:
                    latestReq.status === "Accepted"
                      ? "rgba(22,199,163,0.5)"
                      : latestReq.status.startsWith("Rejected")
                      ? "rgba(239,68,68,0.5)"
                      : "rgba(245,158,11,0.45)",
                  background:
                    latestReq.status === "Accepted"
                      ? "rgba(22,199,163,0.08)"
                      : "var(--bg-card)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14 }}>
                  <div>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94A3B8", marginBottom: 4 }}>
                      READY-TO-RECEIVE HANDSHAKE · {latestReq.emergency_code}
                    </div>
                    <div style={{ fontSize: "1.1rem", fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
                      {latestReq.status === "Accepted" ? (
                        <span style={{ color: "#16C7A3" }}>✓ HOSPITAL READY TO RECEIVE — {latestReq.hospital_name}</span>
                      ) : (
                        <span>
                          {latestReq.hospital_name} · <span style={{ color: "#F59E0B" }}>{latestReq.status}</span>
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: "0.82rem", color: "#94A3B8", marginTop: 4 }}>
                      {latestReq.notes} · Contact: {latestReq.hospital_phone}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button className="btn-teal btn-sm" onClick={() => simulateResponse(latestReq.id, "Accepted")}>
                      Simulate Hospital Acceptance
                    </button>
                    <button
                      className="btn-danger"
                      onClick={() => simulateResponse(latestReq.id, "Rejected - ICU Unavailable")}
                    >
                      Simulate Hospital Rejection
                    </button>
                  </div>
                </div>

                {/* Dynamic Backup Hospital Panel */}
                {backupCandidates.length > 0 && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(148,163,184,0.18)" }}>
                    <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#F59E0B", marginBottom: 10 }}>
                      <ShieldAlert size={15} style={{ display: "inline", marginRight: 6 }} />
                      Dynamic Backup Hospital Recommendations (Confirm before updating ambulance):
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 10 }}>
                      {backupCandidates.map((b) => (
                        <div key={b.hospital_id} style={{ padding: 12, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                          <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>{b.hospital_name}</div>
                          <div style={{ fontSize: "0.78rem", color: "#94A3B8", margin: "4px 0 8px" }}>
                            Score: {b.readiness_score}/100 · {b.distance_km} km · {b.eta_minutes} min ETA · ICU Free: {b.icu_available}
                          </div>
                          <button
                            className="btn-teal btn-sm"
                            onClick={() => confirmBackup(latestReq.emergency_id, b.hospital_id)}
                          >
                            Confirm New Destination
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Activity Table */}
            <div className="card">
              <h2 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: 14 }}>Emergency Activity</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Emergency ID</th>
                      <th>Condition</th>
                      <th>Location</th>
                      <th>Ambulance</th>
                      <th>Recommended Hospital</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {emergencies.slice(0, 6).map((em) => (
                      <tr key={em.id}>
                        <td style={{ fontWeight: 700, fontFamily: "var(--font-mono)" }}>{em.emergency_code}</td>
                        <td>{em.category}</td>
                        <td style={{ color: "#94A3B8" }}>{em.location_address}</td>
                        <td>{em.assigned_ambulance_vehicle || "Unassigned"}</td>
                        <td>{em.recommended_hospital_name || "Pending"}</td>
                        <td>
                          <span className={`badge ${em.severity === "Critical" ? "badge-red" : "badge-amber"}`}>
                            {em.severity}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${em.status === "Hospital Ready" || em.status === "Completed" ? "badge-teal" : "badge-blue"}`}>
                            {em.status}
                          </span>
                        </td>
                        <td style={{ display: "flex", gap: 6 }}>
                          <button
                            className="btn-outline btn-sm"
                            onClick={() => {
                              runMatchingForEmergency(em);
                              setTab("emergencies");
                            }}
                          >
                            Find Hospital
                          </button>
                          <button
                            className="btn-outline btn-sm"
                            onClick={() => {
                              setActiveEmergency(em);
                              calculateMonsoonRoute(em);
                              setTab("routing");
                            }}
                          >
                            Route
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* NEW EMERGENCY TAB */}
        {tab === "new" && (
          <div className="card" style={{ maxWidth: 780 }}>
            <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: 6 }}>New Emergency Registration</h2>
            <p style={{ fontSize: "0.84rem", color: "#94A3B8", marginBottom: 18 }}>
              Log patient &amp; incident details. MediSync 360 immediately runs the Smart Hospital Readiness Engine.
            </p>

            <form onSubmit={handleCreateEmergency} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              <div>
                <label className="field-label">Patient Name (Optional)</label>
                <input className="input" value={form.patient_name} onChange={(e) => setForm({ ...form, patient_name: e.target.value })} placeholder="e.g. Ramesh Kulkarni" />
              </div>
              <div>
                <label className="field-label">Age</label>
                <input className="input" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Gender</label>
                <select className="input" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="field-label">Emergency Category</label>
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Severity</label>
                <select className="input" value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
                  <option>Critical</option>
                  <option>High</option>
                  <option>Moderate</option>
                </select>
              </div>
              <div>
                <label className="field-label">Assign Ambulance</label>
                <select className="input" value={form.assigned_ambulance_id} onChange={(e) => setForm({ ...form, assigned_ambulance_id: e.target.value })}>
                  <option value="">Auto-assign nearest available</option>
                  {ambulances.map((a) => (
                    <option key={a.id} value={a.id}>{a.vehicle_number} ({a.area} · {a.status})</option>
                  ))}
                </select>
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="field-label">Symptoms / Clinical Observations</label>
                <textarea className="input" rows={2} required value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
              </div>
              <div>
                <label className="field-label">Mumbai Location Preset</label>
                <select
                  className="input"
                  onChange={(e) => {
                    const p = MUMBAI_PRESETS.find((x) => x.name === e.target.value);
                    if (p) setForm({ ...form, location_address: p.name, latitude: p.lat, longitude: p.lng });
                  }}
                >
                  {MUMBAI_PRESETS.map((p) => <option key={p.name}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label">Address</label>
                <input className="input" required value={form.location_address} onChange={(e) => setForm({ ...form, location_address: e.target.value })} />
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
                <button type="button" className="btn-outline" onClick={detectLocation}>
                  <MapPin size={15} /> Detect My Location
                </button>
              </div>

              <div style={{ gridColumn: "1 / -1", display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn-teal" disabled={loading}>
                  {loading ? "Submitting..." : "Submit Emergency & Find Suitable Hospitals"}
                </button>
                <button type="button" className="btn-outline" onClick={() => setTab("overview")}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* LIVE EMERGENCIES & HOSPITAL MATCHING TAB */}
        {tab === "emergencies" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 14 }}>
                <div>
                  <h2 style={{ fontSize: "1.1rem", fontWeight: 800 }}>Smart Hospital Readiness Comparison</h2>
                  <p style={{ fontSize: "0.82rem", color: "#94A3B8" }}>
                    Active Case: <b>{activeEmergency?.emergency_code}</b> ({activeEmergency?.category} · {activeEmergency?.location_address})
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn-outline btn-sm" onClick={() => runMatchingForEmergency(activeEmergency)}>
                    Re-Run Readiness Engine
                  </button>
                  <button className="btn-teal btn-sm" onClick={() => sendGeminiPreAlert(activeEmergency)}>
                    <Sparkles size={14} /> Send Gemini Pre-Alert
                  </button>
                </div>
              </div>

              {aiInsight && (
                <div style={{ padding: 12, borderRadius: 10, background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.28)", color: "#BAE6FD", fontSize: "0.84rem", marginBottom: 14 }}>
                  <b>AI Recommendation Insight:</b> {aiInsight}
                </div>
              )}

              {recommendations.length === 0 ? (
                <p style={{ color: "#94A3B8", fontSize: "0.86rem" }}>
                  Click &quot;Re-Run Readiness Engine&quot; or select &quot;Find Hospital&quot; on any emergency to compare hospitals.
                </p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Rank</th>
                        <th>Hospital Name</th>
                        <th>Distance / ETA</th>
                        <th>ICU</th>
                        <th>Specialist</th>
                        <th>Readiness Score</th>
                        <th>Data Updated</th>
                        <th>Why / Missing</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recommendations.map((r) => (
                        <tr key={r.hospital_id}>
                          <td>#{r.rank_order}</td>
                          <td style={{ fontWeight: 700 }}>{r.hospital_name}</td>
                          <td>{r.distance_km} km · {r.eta_minutes}m</td>
                          <td>{r.icu_available}</td>
                          <td>{r.specialist_available ? "✓ Available" : "✕ Missing"}</td>
                          <td>
                            <span className={`badge ${r.mandatory_met && r.readiness_score >= 85 ? "badge-teal" : r.mandatory_met ? "badge-blue" : "badge-red"}`}>
                              {r.readiness_score}/100 · {r.readiness_label}
                            </span>
                          </td>
                          <td>
                            <span className="badge badge-muted">{r.confidence_label} ({r.minutes_ago}m)</span>
                          </td>
                          <td style={{ fontSize: "0.78rem", color: "#94A3B8", maxWidth: 240 }}>{r.explanation}</td>
                          <td>
                            <button
                              className="btn-teal btn-sm"
                              disabled={!r.mandatory_met}
                              style={{ opacity: r.mandatory_met ? 1 : 0.45 }}
                              onClick={() => sendHandshake(activeEmergency.id, r.hospital_id)}
                            >
                              <Send size={13} /> Request Acceptance
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Pre-Alerts Sent */}
            <div className="card">
              <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 12 }}>Emergency Pre-Alerts (Gemini Structured Handover)</h3>
              {preAlerts.length === 0 ? (
                <p style={{ color: "#94A3B8", fontSize: "0.84rem" }}>No pre-alerts sent yet. Click &quot;Send Gemini Pre-Alert&quot; above.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {preAlerts.map((pa) => (
                    <div key={pa.id} style={{ padding: 12, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: 6 }}>
                        <span style={{ fontWeight: 700, color: "#16C7A3" }}>{pa.emergency_code} → {pa.hospital_name}</span>
                        <span className="badge badge-teal">ETA {pa.eta_minutes}m · {pa.status}</span>
                      </div>
                      <p style={{ fontSize: "0.84rem", color: "#334155" }}>{pa.ai_summary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* HOSPITAL NETWORK TAB */}
        {tab === "hospitals" && (
          <div className="card">
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, marginBottom: 14 }}>Mumbai Hospital Network (Simulated Feed)</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Hospital</th>
                    <th>Area</th>
                    <th>ICU Free / Total</th>
                    <th>ER Beds</th>
                    <th>Ventilators</th>
                    <th>Cardio / Neuro / Trauma</th>
                    <th>Freshness Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {hospitals.map((h) => (
                    <tr key={h.id}>
                      <td style={{ fontWeight: 700 }}>{h.name}</td>
                      <td>{h.area}</td>
                      <td>{h.resources?.available_icu_beds} / {h.resources?.total_icu_beds}</td>
                      <td>{h.resources?.available_emergency_beds}</td>
                      <td>{h.resources?.ventilators_available}</td>
                      <td style={{ fontSize: "0.8rem" }}>
                        {h.specialists?.cardiologist ? "✓ Cardio " : "✕ Cardio "}
                        {h.specialists?.neurologist ? "✓ Neuro " : "✕ Neuro "}
                        {h.specialists?.trauma_surgeon ? "✓ Trauma" : "✕ Trauma"}
                      </td>
                      <td>
                        <span className={`badge ${h.confidence_label === "Verified" ? "badge-teal" : h.confidence_label === "Recently Updated" ? "badge-blue" : "badge-amber"}`}>
                          {h.confidence_label} ({h.minutes_ago}m ago)
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AMBULANCE TRACKING TAB */}
        {tab === "tracking" && (
          <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 18 }}>
            <div className="card">
              <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 12 }}>Live Fleet Map</h2>
              <LeafletMap hospitals={hospitals} ambulances={ambulances} floodZones={floodZones} height="420px" />
            </div>
            <div className="card">
              <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 12 }}>Active Ambulances</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {ambulances.map((a) => (
                  <div key={a.id} style={{ padding: 12, borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ fontSize: "0.92rem" }}>{a.vehicle_number}</strong>
                      <span className="badge badge-blue">{a.status}</span>
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "#94A3B8", margin: "4px 0 8px" }}>
                      {a.operator_name} · {a.area} ({a.latitude.toFixed(4)}, {a.longitude.toFixed(4)})
                    </div>
                    <button className="btn-outline btn-sm" onClick={() => simulateAmbulanceMove(a)}>
                      Simulate Ambulance Movement
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ROUTE OPTIMIZATION (MONSOONSHIELD) TAB */}
        {tab === "routing" && (
          <div className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 800 }}>MonsoonShield Mumbai Route Optimization</h2>
                <p style={{ fontSize: "0.82rem", color: "#94A3B8" }}>
                  OSRM routing with simulated Mumbai waterlogging zones (Saki Naka, Hindmata Dadar, Kurla LBS, Andheri Subway)
                </p>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.84rem" }}>
                  <input type="checkbox" checked={avoidFloods} onChange={(e) => setAvoidFloods(e.target.checked)} />
                  Avoid Flooded Roads
                </label>
                <button className="btn-teal btn-sm" onClick={() => calculateMonsoonRoute(activeEmergency)}>
                  <Compass size={14} /> Calculate Best Route
                </button>
              </div>
            </div>

            {routeInfo && (
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 14 }}>
                <span className="badge badge-teal">Distance: {routeInfo.distance_km} km</span>
                <span className="badge badge-blue">ETA: {routeInfo.eta_minutes} mins</span>
                <span className="badge badge-amber">
                  Avoided Flood Zones: {routeInfo.avoided_flood_zones?.join(", ") || "None"}
                </span>
              </div>
            )}

            <LeafletMap
              hospitals={hospitals}
              ambulances={ambulances}
              routeCoords={routeCoords}
              floodZones={floodZones}
              emergencyPoint={
                activeEmergency
                  ? { lat: activeEmergency.latitude, lng: activeEmergency.longitude, label: activeEmergency.location_address }
                  : null
              }
              height="440px"
            />
          </div>
        )}

        {/* ANALYTICS TAB */}
        {tab === "analytics" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 18 }}>
            <div className="card">
              <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 12 }}>Hospital ICU Utilization (Demo Feed)</h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={analytics?.hospital_utilization || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                    <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid #334155", borderRadius: 8 }} />
                    <Bar dataKey="icu_free" name="ICU Free" fill="#16C7A3" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="icu_used" name="ICU Used" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 12 }}>Emergency Category Distribution</h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={analytics?.category_distribution || []}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {(analytics?.category_distribution || []).map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: "#0B1120", border: "1px solid #334155", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === "settings" && (
          <div className="card" style={{ maxWidth: 640 }}>
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, marginBottom: 10 }}>System &amp; Simulation Settings</h2>
            <p style={{ color: "#94A3B8", fontSize: "0.86rem", marginBottom: 16 }}>
              This prototype is connected to Neon PostgreSQL and Google Gemini for structured pre-alerts.
              All Mumbai hospital capacities and flood zones are clearly labelled simulated data.
            </p>
            <button className="btn-teal" onClick={resetDemo} disabled={loading}>
              Reset &amp; Re-Seed Demo Database
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
