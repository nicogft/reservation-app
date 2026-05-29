import React from "react";
import { useReservation } from "../context/ReservationContext";

export default function Notification() {
  const { notification } = useReservation();
  if (!notification) return null;

  const icons = { success: "✓", error: "✗", info: "ℹ" };

  return (
    <div className={`notification notification-${notification.type}`}>
      <span className="notif-icon">{icons[notification.type] || "✓"}</span>
      <span>{notification.message}</span>
    </div>
  );
}
