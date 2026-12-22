"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { HeartPulse, LogOut, PlusCircle, RefreshCw, Shield } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import SidebarAccountFooter from "../../../components/SidebarAccountFooter";
import ProfileSettingsView from "../../../components/ProfileSettingsView";

export default function AdminDashboard() {
  const router = useRouter();
  const [hospitals, setHospitals] = useState([]);
  const [ambulances, setAmbulances] = useState([]);
  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [newHosp, setNewHosp] = useState({
    name: "",
    area: "Powai",
    address: "",
    latitude: "19.1197",
    longitude: "72.9051",
    phone: "+91-22-2570-0000",
    tier: "Tertiary Care",
  });
  const [toast, setToast] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  }

  async function loadAll() {
    try {
      const [ho, am, lg, an] = await Promise.all([
        apiFetch("/api/hospitals"),
        apiFetch("/api/ambulances"),
        apiFetch("/api/audit-logs"),
        apiFetch("/api/analytics/overview"),
      ]);
      setHospitals(ho);
      setAmbulances(am);
      setLogs(lg);
      setAnalytics(an);
    } catch (e) {
      notify("Backend unavailable.");
    }
  }

  useEffect(() => {
    if (!localStorage.getItem("medisync_user")) {
      router.replace("/login");
      return;
    }
    loadAll();
  }, []);

  async function handleAddHospital(e) {
    e.preventDefault();
    try {
      await apiFetch("/api/hospitals", {
        method: "POST",
        body: JSON.stringify({
          ...newHosp,
          latitude: Number(newHosp.latitude),
          longitude: Number(newHosp.longitude),
        }),
      });
      notify(`Hospital "${newHosp.name}" registered in PostgreSQL.`);
      setNewHosp({ ...newHosp, name: "", address: "" });
      await loadAll();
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
              <div style={{ fontSize: "0.7rem", color: "#A78BFA", fontWeight: 700 }}>SYSTEM ADMIN</div>
            </div>
          </Link>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link href="/dashboard/dispatcher" className="btn-outline btn-sm">Switch: Dispatcher</Link>
          <Link href="/dashboard/hospital" className="btn-outline btn-sm">Switch: Hospital Desk</Link>
          <Link href="/dashboard/ambulance" className="btn-outline btn-sm">Switch: Ambulance</Link>
          <SidebarAccountFooter onOpenSettings={() => setShowSettings((s) => !s)} />
        </div>
      </aside>

      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <h1 style={{ fontSize: "1.45rem", fontWeight: 800 }}>System Administrator Console</h1>
            <p style={{ fontSize: "0.84rem", color: "#94A3B8" }}>
              Manage registered hospitals, ambulance fleet, and DPDP 2023 audit logs
            </p>
          </div>
          <button className="btn-outline btn-sm" onClick={loadAll}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {toast && (
          <div style={{ marginBottom: 16, padding: 12, borderRadius: 10, background: "#ecfdf5", color: "#059669", fontWeight: 600 }}>
            {toast}
          </div>
        )}

        {showSettings ? (
          <ProfileSettingsView />
        ) : (
        <>
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Registered Hospitals</div>
            <div className="kpi-value" style={{ color: "#16C7A3" }}>{hospitals.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Ambulance Fleet</div>
            <div className="kpi-value" style={{ color: "#38BDF8" }}>{ambulances.length}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total Emergencies</div>
            <div className="kpi-value" style={{ color: "#F59E0B" }}>{analytics?.kpis?.total_emergencies ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Acceptance Rate</div>
            <div className="kpi-value" style={{ color: "#A78BFA" }}>{analytics?.kpis?.acceptance_rate_pct ?? 84}%</div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 22 }}>
          <h2 style={{ fontSize: "1.08rem", fontWeight: 800, marginBottom: 12 }}>Register New Hospital</h2>
          <form onSubmit={handleAddHospital} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 12 }}>
            <input className="input" required placeholder="Hospital Name" value={newHosp.name} onChange={(e) => setNewHosp({ ...newHosp, name: e.target.value })} />
            <input className="input" required placeholder="Area (e.g. Powai)" value={newHosp.area} onChange={(e) => setNewHosp({ ...newHosp, area: e.target.value })} />
            <input className="input" required placeholder="Address" value={newHosp.address} onChange={(e) => setNewHosp({ ...newHosp, address: e.target.value })} />
            <input className="input" required placeholder="Phone" value={newHosp.phone} onChange={(e) => setNewHosp({ ...newHosp, phone: e.target.value })} />
            <button type="submit" className="btn-teal btn-sm">
              <PlusCircle size={14} /> Add Hospital
            </button>
          </form>
        </div>

        <div className="card">
          <h2 style={{ fontSize: "1.08rem", fontWeight: 800, marginBottom: 12 }}>Audit Trail (Recent Actions)</h2>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Actor</th>
                  <th>Role</th>
                  <th>Action</th>
                  <th>Entity</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.slice(0, 15).map((l) => (
                  <tr key={l.id}>
                    <td style={{ fontWeight: 700 }}>{l.actor_name}</td>
                    <td><span className="badge badge-blue">{l.actor_role}</span></td>
                    <td style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem" }}>{l.action}</td>
                    <td>{l.entity_type} #{l.entity_id}</td>
                    <td style={{ color: "#94A3B8", fontSize: "0.8rem" }}>{l.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        </>
        )}
      </main>
    </div>
  );
}
