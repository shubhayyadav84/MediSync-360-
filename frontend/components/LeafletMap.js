"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

export default function LeafletMap({
  center = [19.0728, 72.8826],
  zoom = 12,
  hospitals = [],
  ambulances = [],
  routeCoords = [],
  floodZones = [],
  emergencyPoint = null,
  height = "380px",
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: true,
    });

    // Standard OpenStreetMap tiles (free, no API key required)
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    floodZones.forEach((z) => {
      L.circle([z.lat, z.lng], {
        color: "#d97706",
        fillColor: "#f59e0b",
        fillOpacity: 0.22,
        radius: z.radius_m || 380,
        weight: 2,
      })
        .bindPopup(`<b>🌧️ ${z.name}</b><br/>${z.severity}<br/><small>Simulated MonsoonShield Zone</small>`)
        .addTo(group);
    });

    hospitals.forEach((h) => {
      const ready = h.resources && h.resources.available_icu_beds > 0 && h.resources.confirmation_status === "Confirmed";
      const color = ready ? "#059669" : "#dc2626";
      L.circleMarker([h.latitude, h.longitude], {
        radius: 9,
        color: "#ffffff",
        weight: 2.5,
        fillColor: color,
        fillOpacity: 0.95,
      })
        .bindPopup(
          `<b>🏥 ${h.name}</b><br/>Area: ${h.area}<br/>ICU Free: ${h.resources?.available_icu_beds ?? 0}<br/>Status: ${
            h.confidence_label || "Verified"
          }`
        )
        .addTo(group);
    });

    ambulances.forEach((a) => {
      L.circleMarker([a.latitude, a.longitude], {
        radius: 8,
        color: "#ffffff",
        weight: 2.5,
        fillColor: "#2563eb",
        fillOpacity: 1,
      })
        .bindPopup(`<b>🚑 ${a.vehicle_number}</b><br/>Operator: ${a.operator_name}<br/>Status: ${a.status}`)
        .addTo(group);
    });

    if (emergencyPoint) {
      L.circleMarker([emergencyPoint.lat, emergencyPoint.lng], {
        radius: 10,
        color: "#ffffff",
        weight: 2.5,
        fillColor: "#dc2626",
        fillOpacity: 0.95,
      })
        .bindPopup(`<b>🚨 Emergency Location</b><br/>${emergencyPoint.label || "Active Incident"}`)
        .addTo(group);
    }

    if (routeCoords && routeCoords.length > 1) {
      const poly = L.polyline(routeCoords, {
        color: "#2563eb",
        weight: 5,
        opacity: 0.9,
        dashArray: "10, 6",
      }).addTo(group);
      map.fitBounds(poly.getBounds(), { padding: [36, 36] });
    } else if (center) {
      map.setView(center, zoom);
    }
  }, [center, zoom, hospitals, ambulances, routeCoords, floodZones, emergencyPoint]);

  return (
    <div
      ref={containerRef}
      style={{
        width: "100%",
        height,
        borderRadius: "14px",
        overflow: "hidden",
        border: "1px solid #e2e8f0",
        background: "#f1f5f9",
      }}
    />
  );
}
