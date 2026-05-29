import React, { useState } from "react";
import { useReservation } from "../context/ReservationContext";

const STATUT_CONFIG = {
  "confirmé":   { color: "#10b981", bg: "#d1fae5", icon: "✓" },
  "en attente": { color: "#f59e0b", bg: "#fef3c7", icon: "⏳" },
  "annulé":     { color: "#ef4444", bg: "#fee2e2", icon: "✗" },
};

export default function ReservationList() {
  const { reservations, updateStatut, deleteReservation, loading } = useReservation();
  const [filtre, setFiltre] = useState("tous");
  const [search, setSearch] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtrees = reservations.filter((r) => {
    const matchStatut = filtre === "tous" || r.statut === filtre;
    const matchSearch =
      !search ||
      r.nom.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase()) ||
      r.service.toLowerCase().includes(search.toLowerCase());
    return matchStatut && matchSearch;
  });

  const handleDelete = async (id) => {
    await deleteReservation(id);
    setConfirmDelete(null);
  };

  return (
    <div className="list-container">
      {/* Barre de contrôle */}
      <div className="list-controls">
        <input
          type="search" placeholder="🔍 Rechercher par nom, email, service…"
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="filter-tabs">
          {["tous", "en attente", "confirmé", "annulé"].map((f) => (
            <button
              key={f} className={`filter-tab ${filtre === f ? "active" : ""}`}
              onClick={() => setFiltre(f)}
            >
              {f === "tous" ? `Tous (${reservations.length})` : (
                <>
                  <span style={{ color: STATUT_CONFIG[f]?.color }}>{STATUT_CONFIG[f]?.icon}</span>
                  {f.charAt(0).toUpperCase() + f.slice(1)} ({reservations.filter(r => r.statut === f).length})
                </>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Liste */}
      {loading && <div className="loading-bar" />}

      {filtrees.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <p>Aucune réservation trouvée</p>
        </div>
      ) : (
        <div className="reservation-grid">
          {filtrees.map((r) => (
            <div key={r.id} className="resa-card">
              <div className="resa-card-header">
                <div className="resa-avatar">{r.nom.charAt(0).toUpperCase()}</div>
                <div className="resa-info">
                  <h4>{r.nom}</h4>
                  <span>{r.email}</span>
                </div>
                <span
                  className="resa-statut"
                  style={{ color: STATUT_CONFIG[r.statut]?.color, background: STATUT_CONFIG[r.statut]?.bg }}
                >
                  {STATUT_CONFIG[r.statut]?.icon} {r.statut}
                </span>
              </div>

              <div className="resa-details">
                <div className="resa-detail">
                  <span>🗓</span>
                  <strong>{new Date(r.date + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" })}</strong>
                </div>
                <div className="resa-detail">
                  <span>🕐</span>
                  <strong>{r.heure}</strong>
                </div>
                <div className="resa-detail">
                  <span>👥</span>
                  <strong>{r.personnes} pers.</strong>
                </div>
                <div className="resa-detail">
                  <span>🏷</span>
                  <strong>{r.service}</strong>
                </div>
              </div>

              {r.notes && <p className="resa-notes">💬 {r.notes}</p>}

              <div className="resa-actions">
                {r.statut !== "confirmé" && (
                  <button
                    className="action-btn confirm"
                    onClick={() => updateStatut(r.id, "confirmé")}
                  >
                    ✓ Confirmer
                  </button>
                )}
                {r.statut !== "annulé" && (
                  <button
                    className="action-btn cancel"
                    onClick={() => updateStatut(r.id, "annulé")}
                  >
                    ✗ Annuler
                  </button>
                )}
                <button
                  className="action-btn delete"
                  onClick={() => setConfirmDelete(r.id)}
                >
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de confirmation suppression */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Confirmer la suppression</h3>
            <p>Cette action est irréversible. Supprimer cette réservation ?</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setConfirmDelete(null)}>Annuler</button>
              <button className="btn-danger" onClick={() => handleDelete(confirmDelete)}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
