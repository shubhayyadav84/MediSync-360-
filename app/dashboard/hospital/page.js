"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, CheckCircle2, HeartPulse, LogOut, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import SidebarAccountFooter from "../../../components/SidebarAccountFooter";
import ProfileSettingsView from "../../../components/ProfileSettingsView";

export default function HospitalDashboard() {
  const router = useRouter();
  const [hospitals, setHospitals] = useState([]);
  const [selectedId, setSelectedId] = useState(2); // Hospital B default
  const [requests, setRequests] = useState([]);
  const [preAlerts, setPreAlerts] = useState([]);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState(null);
  const [showSettings, setShowSettings] = useState(false);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  }

  async function loadData(hospId = selectedId) {
    try {
      const [ho, rq, pa] = await Promise.all([
        apiFetch("/api/hospitals"),
        apiFetch(`/api/acceptance/requests?hospital_id=${hospId}`),
        apiFetch("/api/pre-alerts"),
      ]);
      setHospitals(ho);
      setRequests(rq);
      setPreAlerts(pa.filter((p) => p.hospital_id === Number(hospId)));

      const current = ho.find((h) => h.id === Number(hospId)) || ho[0];
      if (current && current.resources && current.specialists) {
        setForm({
          ...current.resources,
          ...current.specialists,
        });
      }
    } catch (e) {
      notify("Could not load hospital data from backend.");
    }
  }

  useEffect(() => {
    if (!localStorage.getItem("medisync_user")) {
      router.replace("/login");
      return;
    }
    loadData(selectedId);
  }, [selectedId]);

  const currentHosp = hospitals.find((h) => h.id === Number(selectedId));

  async function handleSaveResources(e) {
    e.preventDefault();
    try {
      await apiFetch(`/api/hospitals/${selectedId}/resources`, {
        method: "PUT",
        body: JSON.stringify(form),
      });
      notify("Hospital resources & specialists updated in PostgreSQL (Freshness: Verified).");
      await loadData(selectedId);
    } catch (err) {
      notify(err.message);
    }
  }

  async function respondRequest(reqId, status) {
    try {
      await apiFetch(`/api/acceptance/${reqId}/respond`, {
        method: "PUT",
        body: JSON.stringify({
          status,
          rejection_reason: status.startsWith("Rejected") ? status : null,
        }),
      });
      notify(`Response recorded: ${status}`);
      await loadData(selectedId);
    } catch (err) {
      notify(err.message);
    }
  }

  return (
    <div className="dash-shell">
      <aside className="dash-sidebar">
        <div>
          <Link href="/" className="dash-brand">
            <span className="dash-brand-icon">
              <HeartPulse size={18} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.98rem" }}>MediSync 360</div>
              <div style={{ fontSize: "0.7rem", color: "#38BDF8", fontWeight: 700 }}>HOSPITAL DESK</div>
            </div>
          </Link>

          <div style={{ padding: "0 6px", marginBottom: 16 }}>
            <label className="field-label">Active Hospital Account</label>
            <select
              className="input"
              value={selectedId}
              onChange={(e) => setSelectedId(Number(e.target.value))}
            >
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link href="/dashboard/dispatcher" className="btn-outline btn-sm">Switch: Dispatcher</Link>
          <Link href="/dashboard/ambulance" className="btn-outline btn-sm">Switch: Ambulance</Link>
          <SidebarAccountFooter onOpenSettings={() => setShowSettings((s) => !s)} />
        </div>
      </aside>

      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <h1 style={{ fontSize: "1.45rem", fontWeight: 800 }}>
              {currentHosp?.name || "Hospital Admin Dashboard"}
            </h1>
            <p style={{ fontSize: "0.84rem", color: "#94A3B8" }}>
              {currentHosp?.address} · Confidence:{" "}
              <b style={{ color: "#16C7A3" }}>{currentHosp?.confidence_label}</b> ({currentHosp?.minutes_ago} mins ago)
            </p>
          </div>
          <button className="btn-outline btn-sm" onClick={() => loadData(selectedId)}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {toast && (
          <div style={{ marginBottom: 16, padding: 12, borderRadius: 10, background: "rgba(22,199,163,0.15)", color: "#34D399", fontWeight: 600, fontSize: "0.86rem" }}>
            {toast}
          </div>
        )}

        {showSettings ? (
          <ProfileSettingsView />
        ) : (
        <>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Available ICU Beds</div>
            <div className="kpi-value" style={{ color: "#16C7A3" }}>
              {currentHosp?.resources?.available_icu_beds ?? 0} / {currentHosp?.resources?.total_icu_beds ?? 0}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Available Emergency Beds</div>
            <div className="kpi-value" style={{ color: "#38BDF8" }}>
              {currentHosp?.resources?.available_emergency_beds ?? 0}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Ventilators Free</div>
            <div className="kpi-value" style={{ color: "#F59E0B" }}>
              {currentHosp?.resources?.ventilators_available ?? 0}
            </div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Pending Handshake Requests</div>
            <div className="kpi-value" style={{ color: "#EF4444" }}>
              {requests.filter((r) => r.status === "Pending").length}
            </div>
          </div>
        </div>

        {/* Incoming Handshake Requests */}
        <div className="card" style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 14 }}>
            Incoming Ready-to-Receive Requests
          </h2>
          {requests.length === 0 ? (
            <p style={{ color: "#94A3B8", fontSize: "0.86rem" }}>No incoming emergency requests for this hospital.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {requests.map((r) => (
                <div key={r.id} style={{ padding: 16, borderRadius: 12, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 8 }}>
                    <div>
                      <span style={{ fontWeight: 800, fontFamily: "var(--font-mono)", marginRight: 10 }}>{r.emergency_code}</span>
                      <span className="badge badge-red">{r.category} · {r.severity}</span>
                    </div>
                    <span className={`badge ${r.status === "Accepted" ? "badge-teal" : r.status === "Pending" ? "badge-amber" : "badge-red"}`}>
                      {r.status}
                    </span>
                  </div>
                  <p style={{ fontSize: "0.84rem", color: "#475569", marginBottom: 6 }}>
                    <b>Symptoms:</b> {r.symptoms} · <b>Location:</b> {r.location_address}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                    <button className="btn-teal btn-sm" onClick={() => respondRequest(r.id, "Accepted")}>
                      <CheckCircle2 size={14} /> Accept Emergency
                    </button>
                    <button className="btn-danger" onClick={() => respondRequest(r.id, "Rejected - ICU Unavailable")}>
                      Reject – ICU Unavailable
                    </button>
                    <button className="btn-danger" onClick={() => respondRequest(r.id, "Rejected - Specialist Unavailable")}>
                      Reject – Specialist Unavailable
                    </button>
                    <button className="btn-outline btn-sm" onClick={() => respondRequest(r.id, "Request More Information")}>
                      Request More Info
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Resource & Specialist Update Form */}
        {form && (
          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 14 }}>
              Update Beds, Specialists &amp; Equipment
            </h2>
            <form onSubmit={handleSaveResources} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 }}>
              <div>
                <label className="field-label">Available ICU Beds</label>
                <input className="input" type="number" min={0} value={form.available_icu_beds} onChange={(e) => setForm({ ...form, available_icu_beds: Number(e.target.value) })} />
              </div>
              <div>
                <label className="field-label">Total ICU Beds</label>
                <input className="input" type="number" min={0} value={form.total_icu_beds} onChange={(e) => setForm({ ...form, total_icu_beds: Number(e.target.value) })} />
              </div>
              <div>
                <label className="field-label">Available Emergency Beds</label>
                <input className="input" type="number" min={0} value={form.available_emergency_beds} onChange={(e) => setForm({ ...form, available_emergency_beds: Number(e.target.value) })} />
              </div>
              <div>
                <label className="field-label">Available Ventilators</label>
                <input className="input" type="number" min={0} value={form.ventilators_available} onChange={(e) => setForm({ ...form, ventilators_available: Number(e.target.value) })} />
              </div>

              <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", gap: 16, paddingTop: 6 }}>
                {[
                  ["cardiologist", "Cardiologist"],
                  ["neurologist", "Neurologist"],
                  ["trauma_surgeon", "Trauma Surgeon"],
                  ["obstetrician", "Obstetrician"],
                  ["respiratory_specialist", "Respiratory Specialist"],
                  ["cath_lab_ready", "Cath Lab Ready"],
                  ["trauma_ot_ready", "Trauma OT Ready"],
                  ["ct_scan_ready", "CT Scan Ready"],
                ].map(([key, label]) => (
                  <label key={key} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.84rem", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={!!form[key]}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <button type="submit" className="btn-teal">Save Changes &amp; Verify Readiness</button>
              </div>
            </form>
          </div>
        )}

        {/* Pre-Alerts */}
        {preAlerts.length > 0 && (
          <div className="card">
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: 10 }}>Received ER Pre-Alerts</h2>
            {preAlerts.map((pa) => (
              <div key={pa.id} style={{ padding: 12, borderRadius: 10, background: "#f8fafc", marginBottom: 8 }}>
                <div style={{ fontWeight: 700, color: "#16C7A3", fontSize: "0.84rem" }}>
                  {pa.emergency_code} · ETA {pa.eta_minutes} mins
                </div>
                <div style={{ fontSize: "0.84rem", marginTop: 4 }}>{pa.ai_summary}</div>
              </div>
            ))}
          </div>
        )}
        </>
        )}
      </main>
    </div>
  );
}
