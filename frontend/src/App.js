import React, { useState, useEffect } from "react";
import { ReservationProvider, useReservation } from "./context/ReservationContext";
import ReservationForm from "./components/ReservationForm";
import ReservationList from "./components/ReservationList";
import Dashboard from "./components/Dashboard";
import Notification from "./components/Notification";
import "./App.css";

function AppContent() {
  const [page, setPage] = useState("accueil");
  const { fetchReservations, fetchStats, fetchConfig } = useReservation();

  useEffect(() => {
    fetchConfig();
    fetchReservations();
    fetchStats();
  }, [fetchConfig, fetchReservations, fetchStats]);

  const handleReservationSuccess = () => {
    fetchReservations();
    fetchStats();
    setPage("reservations");
  };

  return (
    <div className="app">
      <Notification />

      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="logo">
            <span className="logo-mark">◈</span>
            <div>
              <h1>ReservaApp</h1>
              <p>Système de réservation</p>
            </div>
          </div>
          <nav className="nav">
            {[
              { id: "accueil", label: "Accueil", icon: "⌂" },
              { id: "reserver", label: "Réserver", icon: "+" },
              { id: "reservations", label: "Réservations", icon: "≡" },
            ].map(({ id, label, icon }) => (
              <button
                key={id}
                className={`nav-btn ${page === id ? "active" : ""}`}
                onClick={() => setPage(id)}
              >
                <span>{icon}</span> {label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Contenu principal */}
      <main className="app-main">
        {page === "accueil" && (
          <div className="page animate-in">
            <div className="hero">
              <h2>Gérez vos réservations <span className="accent">facilement</span></h2>
              <p>Planifiez, confirmez et suivez toutes vos réservations en un seul endroit.</p>
              <div className="hero-btns">
                <button className="btn-primary" onClick={() => setPage("reserver")}>
                  + Nouvelle réservation
                </button>
                <button className="btn-secondary" onClick={() => setPage("reservations")}>
                  Voir les réservations
                </button>
              </div>
            </div>
            <Dashboard />
          </div>
        )}

        {page === "reserver" && (
          <div className="page animate-in">
            <div className="page-header">
              <h2>Nouvelle réservation</h2>
              <p>Remplissez le formulaire pour réserver un créneau</p>
            </div>
            <ReservationForm onSuccess={handleReservationSuccess} />
          </div>
        )}

        {page === "reservations" && (
          <div className="page animate-in">
            <div className="page-header">
              <h2>Toutes les réservations</h2>
              <p>Consultez et gérez vos réservations</p>
            </div>
            <ReservationList />
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Reservalk © 2026 — Système de réservation en ligne</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ReservationProvider>
      <AppContent />
    </ReservationProvider>
  );
}
