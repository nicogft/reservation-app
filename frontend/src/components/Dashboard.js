import React from "react";
import { useReservation } from "../context/ReservationContext";

export default function Dashboard() {
  const { stats, reservations } = useReservation();

  if (!stats) return null;

  const tauxConfirmation = stats.total > 0
    ? Math.round((stats.confirmées / stats.total) * 100)
    : 0;

  // Prochaines réservations (7 jours)
  const today = new Date().toISOString().split("T")[0];
  const in7 = new Date(Date.now() + 7 * 86400000).toISOString().split("T")[0];
  const prochaines = reservations.filter(
    (r) => r.date >= today && r.date <= in7 && r.statut !== "annulé"
  ).length;

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">📋</div>
          <div className="stat-body">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
        <div className="stat-card confirmed">
          <div className="stat-icon">✅</div>
          <div className="stat-body">
            <span className="stat-value">{stats.confirmées}</span>
            <span className="stat-label">Confirmées</span>
          </div>
        </div>
        <div className="stat-card pending">
          <div className="stat-icon">⏳</div>
          <div className="stat-body">
            <span className="stat-value">{stats.enAttente}</span>
            <span className="stat-label">En attente</span>
          </div>
        </div>
        <div className="stat-card upcoming">
          <div className="stat-icon">🗓</div>
          <div className="stat-body">
            <span className="stat-value">{prochaines}</span>
            <span className="stat-label">7 prochains jours</span>
          </div>
        </div>
      </div>

      {stats.total > 0 && (
        <div className="mini-stats">
          <div className="progress-card">
            <div className="progress-header">
              <span>Taux de confirmation</span>
              <strong>{tauxConfirmation}%</strong>
            </div>
            <div className="progress-bar">
              <div className="progress-fill confirmed-fill" style={{ width: `${tauxConfirmation}%` }} />
            </div>
          </div>

          {Object.entries(stats.parService).some(([, v]) => v > 0) && (
            <div className="services-breakdown">
              <h4>Par service</h4>
              {Object.entries(stats.parService)
                .filter(([, v]) => v > 0)
                .sort(([, a], [, b]) => b - a)
                .map(([service, count]) => (
                  <div key={service} className="service-row">
                    <span>{service}</span>
                    <div className="service-bar">
                      <div
                        className="service-fill"
                        style={{ width: `${(count / stats.total) * 100}%` }}
                      />
                    </div>
                    <strong>{count}</strong>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
