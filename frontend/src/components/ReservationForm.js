import React, { useState, useEffect } from "react";
import { useReservation } from "../context/ReservationContext";

export default function ReservationForm({ onSuccess }) {
  const { config, disponibilites, fetchDisponibilites, createReservation, loading } = useReservation();

  const [form, setForm] = useState({
    nom: "", email: "", date: "", heure: "",
    personnes: 1, service: "", notes: "",
  });
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);

  // Date minimale = aujourd'hui
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (form.date) fetchDisponibilites(form.date);
  }, [form.date, fetchDisponibilites]);

  const validate = () => {
    const e = {};
    if (!form.nom.trim()) e.nom = "Nom requis";
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Email invalide";
    if (!form.date) e.date = "Date requise";
    if (!form.heure) e.heure = "Créneau requis";
    if (!form.service) e.service = "Service requis";
    if (form.personnes < 1 || form.personnes > 20) e.personnes = "Entre 1 et 20";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: "" }));
    // Reset heure si la date change
    if (name === "date") setForm((f) => ({ ...f, date: value, heure: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const result = await createReservation(form);
    if (result.success) {
      setForm({ nom: "", email: "", date: "", heure: "", personnes: 1, service: "", notes: "" });
      setStep(1);
      if (onSuccess) onSuccess();
    }
  };

  const nextStep = () => {
    if (step === 1) {
      const e = {};
      if (!form.nom.trim()) e.nom = "Nom requis";
      if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = "Email invalide";
      setErrors(e);
      if (Object.keys(e).length === 0) setStep(2);
    } else if (step === 2) {
      const e = {};
      if (!form.date) e.date = "Date requise";
      if (!form.heure) e.heure = "Créneau requis";
      if (!form.service) e.service = "Service requis";
      setErrors(e);
      if (Object.keys(e).length === 0) setStep(3);
    }
  };

  return (
    <div className="form-card">
      <div className="form-header">
        <h2>Nouvelle réservation</h2>
        <div className="steps">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`step ${step >= s ? "active" : ""} ${step > s ? "done" : ""}`}>
              <span>{step > s ? "✓" : s}</span>
              <label>{s === 1 ? "Vos infos" : s === 2 ? "Date & heure" : "Confirmation"}</label>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Étape 1 : Infos personnelles */}
        {step === 1 && (
          <div className="step-content animate-in">
            <div className="field-group">
              <label>Nom complet *</label>
              <input
                type="text" name="nom" value={form.nom}
                onChange={handleChange} placeholder="Jean Dupont"
                className={errors.nom ? "error" : ""}
              />
              {errors.nom && <span className="field-error">{errors.nom}</span>}
            </div>
            <div className="field-group">
              <label>Adresse email *</label>
              <input
                type="email" name="email" value={form.email}
                onChange={handleChange} placeholder="jean@exemple.com"
                className={errors.email ? "error" : ""}
              />
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>
            <div className="field-group">
              <label>Nombre de personnes *</label>
              <div className="number-input">
                <button type="button" onClick={() => setForm((f) => ({ ...f, personnes: Math.max(1, f.personnes - 1) }))}>−</button>
                <span>{form.personnes}</span>
                <button type="button" onClick={() => setForm((f) => ({ ...f, personnes: Math.min(20, f.personnes + 1) }))}>+</button>
              </div>
            </div>
            <button type="button" className="btn-primary" onClick={nextStep}>
              Continuer →
            </button>
          </div>
        )}

        {/* Étape 2 : Date & service */}
        {step === 2 && (
          <div className="step-content animate-in">
            <div className="field-group">
              <label>Service *</label>
              <select name="service" value={form.service} onChange={handleChange} className={errors.service ? "error" : ""}>
                <option value="">Choisir un service…</option>
                {config.services.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              {errors.service && <span className="field-error">{errors.service}</span>}
            </div>
            <div className="field-group">
              <label>Date *</label>
              <input
                type="date" name="date" value={form.date}
                min={today} onChange={handleChange}
                className={errors.date ? "error" : ""}
              />
              {errors.date && <span className="field-error">{errors.date}</span>}
            </div>

            {form.date && (
              <div className="field-group">
                <label>Créneau horaire *</label>
                {disponibilites.length === 0 ? (
                  <p className="no-slot">Aucun créneau disponible pour cette date</p>
                ) : (
                  <div className="time-grid">
                    {disponibilites.map((h) => (
                      <button
                        key={h} type="button"
                        className={`time-slot ${form.heure === h ? "selected" : ""}`}
                        onClick={() => { setForm((f) => ({ ...f, heure: h })); setErrors((e) => ({ ...e, heure: "" })); }}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                )}
                {errors.heure && <span className="field-error">{errors.heure}</span>}
              </div>
            )}

            <div className="btn-row">
              <button type="button" className="btn-secondary" onClick={() => setStep(1)}>← Retour</button>
              <button type="button" className="btn-primary" onClick={nextStep}>Continuer →</button>
            </div>
          </div>
        )}

        {/* Étape 3 : Confirmation */}
        {step === 3 && (
          <div className="step-content animate-in">
            <div className="recap">
              <h3>Récapitulatif</h3>
              <div className="recap-grid">
                <div><span>👤 Nom</span><strong>{form.nom}</strong></div>
                <div><span>✉️ Email</span><strong>{form.email}</strong></div>
                <div><span>🗓 Date</span><strong>{new Date(form.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</strong></div>
                <div><span>🕐 Heure</span><strong>{form.heure}</strong></div>
                <div><span>👥 Personnes</span><strong>{form.personnes}</strong></div>
                <div><span>🏷 Service</span><strong>{form.service}</strong></div>
              </div>
            </div>

            <div className="field-group">
              <label>Notes additionnelles (optionnel)</label>
              <textarea
                name="notes" value={form.notes} onChange={handleChange}
                placeholder="Informations complémentaires…" rows={3}
              />
            </div>

            <div className="btn-row">
              <button type="button" className="btn-secondary" onClick={() => setStep(2)}>← Retour</button>
              <button type="submit" className="btn-confirm" disabled={loading}>
                {loading ? "⏳ En cours…" : "✓ Confirmer la réservation"}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
