"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Ambulance, HeartPulse, LogOut, Navigation, RefreshCw } from "lucide-react";
import { apiFetch } from "../../../lib/api";
import SidebarAccountFooter from "../../../components/SidebarAccountFooter";
import ProfileSettingsView from "../../../components/ProfileSettingsView";

const LeafletMap = dynamic(() => import("../../../components/LeafletMap"), { ssr: false });

const JOURNEY_STEPS = [
  "Available",
  "Assigned",
  "En Route to Patient",
  "Patient Picked Up",
  "En Route to Hospital",
  "Arrived at Hospital",
  "Completed",
];

export default function AmbulanceDashboard() {
  const router = useRouter();
  const [ambulances, setAmbulances] = useState([]);
  const [selectedAmbId, setSelectedAmbId] = useState(1);
  const [emergencies, setEmergencies] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [floodZones, setFloodZones] = useState([]);
  const [routeCoords, setRouteCoords] = useState([]);
  const [toast, setToast] = useState("");
  const [showSettings, setShowSettings] = useState(false);

  function notify(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  }

  async function loadAll() {
    try {
      const [am, em, ho, fz] = await Promise.all([
        apiFetch("/api/ambulances"),
        apiFetch("/api/emergencies"),
        apiFetch("/api/hospitals"),
        apiFetch("/api/routes/flood-zones"),
      ]);
      setAmbulances(am);
      setEmergencies(em);
      setHospitals(ho);
      setFloodZones(fz.flood_zones || []);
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

  const currentAmb = ambulances.find((a) => a.id === Number(selectedAmbId)) || ambulances[0];
  const assignedEm =
    emergencies.find((e) => e.id === currentAmb?.current_emergency_id) ||
    emergencies.find((e) => e.assigned_ambulance_id === currentAmb?.id) ||
    emergencies[0];
  const destHosp = hospitals.find((h) => h.id === assignedEm?.recommended_hospital_id) || hospitals[1];

  async function updateStatus(status) {
    if (!currentAmb) return;
    try {
      await apiFetch(`/api/ambulances/${currentAmb.id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status, current_emergency_id: assignedEm?.id }),
      });
      notify(`Journey status updated to: ${status}`);
      await loadAll();
    } catch (e) {
      notify(e.message);
    }
  }

  async function simulateMove() {
    if (!currentAmb || !destHosp) return;
    try {
      await apiFetch(
        `/api/ambulances/${currentAmb.id}/simulate-move?dest_lat=${destHosp.latitude}&dest_lng=${destHosp.longitude}`,
        { method: "POST" }
      );
      const routeRes = await apiFetch("/api/routes/optimize", {
        method: "POST",
        body: JSON.stringify({
          emergency_id: assignedEm?.id,
          origin_lat: currentAmb.latitude,
          origin_lng: currentAmb.longitude,
          dest_lat: destHosp.latitude,
          dest_lng: destHosp.longitude,
          avoid_floods: true,
        }),
      });
      setRouteCoords(routeRes.coordinates || []);
      notify("Simulated GPS position moved closer to confirmed hospital.");
      await loadAll();
    } catch (e) {
      notify(e.message);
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
              <div style={{ fontSize: "0.7rem", color: "#F59E0B", fontWeight: 700 }}>AMBULANCE CREW</div>
            </div>
          </Link>

          <div style={{ padding: "0 6px" }}>
            <label className="field-label">Select Ambulance Unit</label>
            <select
              className="input"
              value={selectedAmbId}
              onChange={(e) => setSelectedAmbId(Number(e.target.value))}
            >
              {ambulances.map((a) => (
                <option key={a.id} value={a.id}>{a.vehicle_number} ({a.area})</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Link href="/dashboard/dispatcher" className="btn-outline btn-sm">Switch: Dispatcher</Link>
          <Link href="/dashboard/hospital" className="btn-outline btn-sm">Switch: Hospital Desk</Link>
          <SidebarAccountFooter onOpenSettings={() => setShowSettings((s) => !s)} />
        </div>
      </aside>

      <main className="dash-main">
        <div className="dash-topbar">
          <div>
            <h1 style={{ fontSize: "1.45rem", fontWeight: 800 }}>
              {currentAmb?.vehicle_number || "Ambulance Operator"} — {currentAmb?.operator_name}
            </h1>
            <p style={{ fontSize: "0.84rem", color: "#94A3B8" }}>
              Current Status: <b style={{ color: "#38BDF8" }}>{currentAmb?.status}</b> · GPS:{" "}
              {currentAmb?.latitude?.toFixed(4)}, {currentAmb?.longitude?.toFixed(4)}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn-teal btn-sm" onClick={simulateMove}>
              <Navigation size={14} /> Simulate GPS Movement
            </button>
            <button className="btn-outline btn-sm" onClick={loadAll}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {toast && (
          <div style={{ marginBottom: 16, padding: 12, borderRadius: 10, background: "#eff6ff", color: "#2563eb", fontWeight: 600, fontSize: "0.86rem" }}>
            {toast}
          </div>
        )}

        {showSettings ? (
          <ProfileSettingsView />
        ) : (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card">
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: 10 }}>Assigned Emergency</h2>
              {assignedEm ? (
                <div style={{ fontSize: "0.86rem", display: "flex", flexDirection: "column", gap: 8 }}>
                  <div><b>Code:</b> {assignedEm.emergency_code}</div>
                  <div><b>Category:</b> <span className="badge badge-red">{assignedEm.category}</span></div>
                  <div><b>Pickup:</b> {assignedEm.location_address}</div>
                  <div><b>Destination Hospital:</b> <span style={{ color: "#16C7A3", fontWeight: 700 }}>{destHosp?.name || "Pending"}</span></div>
                  <div><b>Backup Hospital:</b> {assignedEm.backup_hospital_name || "Standby"}</div>
                </div>
              ) : (
                <p style={{ color: "#94A3B8", fontSize: "0.84rem" }}>No active emergency assigned.</p>
              )}
            </div>

            <div className="card">
              <h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: 12 }}>Update Journey Status</h2>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {JOURNEY_STEPS.map((st) => (
                  <button
                    key={st}
                    onClick={() => updateStatus(st)}
                    className={currentAmb?.status === st ? "btn-teal btn-sm" : "btn-outline btn-sm"}
                    style={{ justifyContent: "flex-start" }}
                  >
                    {currentAmb?.status === st ? "● " : "○ "} {st}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: 12 }}>
              MonsoonShield Navigation Map
            </h2>
            <LeafletMap
              hospitals={hospitals}
              ambulances={currentAmb ? [currentAmb] : []}
              routeCoords={routeCoords}
              floodZones={floodZones}
              emergencyPoint={
                assignedEm ? { lat: assignedEm.latitude, lng: assignedEm.longitude, label: assignedEm.location_address } : null
              }
              height="480px"
            />
          </div>
        </div>
        )}
      </main>
    </div>
  );
}
