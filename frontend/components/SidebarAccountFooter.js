"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { LogOut } from "lucide-react";
import { auth } from "../lib/firebase";

export default function SidebarAccountFooter({ onOpenSettings }) {
  const router = useRouter();
  const [user, setUser] = useState({ name: "User", email: "user@medisync360.in", avatarUrl: "" });
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    function syncUser() {
      try {
        const raw = localStorage.getItem("medisync_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          setUser({
            name: parsed.name || parsed.email?.split("@")[0] || "User",
            email: parsed.email || "user@medisync360.in",
            avatarUrl: parsed.avatarUrl || "",
          });
          if (parsed.theme) {
            document.documentElement.setAttribute("data-theme", parsed.theme);
          }
          if (parsed.compactMode !== undefined) {
            document.documentElement.setAttribute("data-density", parsed.compactMode ? "compact" : "comfortable");
          }
        }
      } catch {}
    }
    syncUser();
    window.addEventListener("medisync_user_updated", syncUser);
    return () => window.removeEventListener("medisync_user_updated", syncUser);
  }, []);

  async function handleConfirmLogout() {
    try {
      await signOut(auth).catch(() => {});
    } finally {
      localStorage.removeItem("medisync_user");
      setConfirmLogout(false);
      router.push("/login");
    }
  }

  const initial = (user.name || "U").trim().charAt(0).toUpperCase();

  return (
    <>
      <div style={{ paddingBottom: 38, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 16,
            background: "#ffffff",
            border: "1px solid #e2e8f0",
            boxShadow: "0 4px 12px -6px rgba(15, 23, 42, 0.08)",
          }}
        >
          <button
            type="button"
            onClick={() => onOpenSettings && onOpenSettings()}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "none",
              border: "none",
              cursor: onOpenSettings ? "pointer" : "default",
              textAlign: "left",
              minWidth: 0,
              flex: 1,
            }}
            title="Open Profile & Settings"
          >
            <div style={{ position: "relative", flexShrink: 0 }}>
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
                />
              ) : (
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background: "#0f766e",
                    color: "#ffffff",
                    display: "grid",
                    placeItems: "center",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                  }}
                >
                  {initial}
                </div>
              )}
              <span
                style={{
                  position: "absolute",
                  right: -1,
                  bottom: -1,
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "#10b981",
                  border: "2px solid #ffffff",
                }}
              />
            </div>

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: "0.84rem",
                  color: "#0f172a",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user.name}
              </div>
              <div
                style={{
                  fontSize: "0.73rem",
                  color: "#64748b",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {user.email}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            aria-label="Log out"
            title="Log out"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#64748b",
              padding: 4,
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {confirmLogout && (
        <div
          onClick={() => setConfirmLogout(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 120,
            background: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(4px)",
            display: "grid",
            placeItems: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 380,
              background: "#ffffff",
              borderRadius: 18,
              padding: 24,
              border: "1px solid #e2e8f0",
              boxShadow: "0 24px 60px rgba(15, 23, 42, 0.2)",
            }}
          >
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>
              Confirm Log Out
            </h3>
            <p style={{ fontSize: "0.86rem", color: "#64748b", marginBottom: 20 }}>
              Are you sure you want to log out of <b>{user.email}</b>? You will need to sign in again to access dashboards.
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="btn-outline btn-sm" onClick={() => setConfirmLogout(false)}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                style={{
                  padding: "7px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "#dc2626",
                  color: "#ffffff",
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  cursor: "pointer",
                }}
              >
                Yes, Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
