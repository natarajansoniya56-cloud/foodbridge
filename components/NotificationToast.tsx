
"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function NotificationToast() {
  const pathname = usePathname();
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"success" | "error">("success");

  useEffect(() => {
    const savedMessage = sessionStorage.getItem("foodbridge-notification");
    const savedType = sessionStorage.getItem("foodbridge-notification-type");

    if (savedMessage) {
      setMessage(savedMessage);
      setType(savedType === "error" ? "error" : "success");

      sessionStorage.removeItem("foodbridge-notification");
      sessionStorage.removeItem("foodbridge-notification-type");

      const timer = window.setTimeout(() => {
        setMessage("");
      }, 4000);

      return () => window.clearTimeout(timer);
    }
  }, [pathname]);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        top: "85px",
        right: "20px",
        zIndex: 1000,
        maxWidth: "min(90vw, 360px)",
        padding: "14px 20px",
        borderRadius: "10px",
        backgroundColor: type === "success" ? "#dcfce7" : "#fee2e2",
        color: type === "success" ? "#166534" : "#991b1b",
        border: `1px solid ${type === "success" ? "#86efac" : "#fca5a5"}`,
        boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
        fontWeight: 600,
      }}
    >
      {type === "success" ? "✓ " : "⚠ "}
      {message}
      <button
        type="button"
        onClick={() => setMessage("")}
        aria-label="Dismiss notification"
        style={{
          marginLeft: "12px",
          border: "none",
          background: "transparent",
          cursor: "pointer",
          fontSize: "16px",
        }}
      >
        ×
      </button>
    </div>
  );
}
