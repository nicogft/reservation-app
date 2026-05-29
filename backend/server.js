const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// simulation de DB en mémoire
let reservations = [
  {
    id: uuidv4(),
    nom: "Martin Dupont",
    email: "martin@example.com",
    date: "2026-06-15",
    heure: "14:00",
    personnes: 2,
    service: "Consultation",
    statut: "confirmé",
    createdAt: new Date().toISOString(),
  },
  {
    id: uuidv4(),
    nom: "Sophie Lambert",
    email: "sophie@example.com",
    date: "2026-06-16",
    heure: "10:00",
    personnes: 1,
    service: "Réunion",
    statut: "en attente",
    createdAt: new Date().toISOString(),
  },
];

// Créneaux horaires disponibles
const CRENEAUX = [
  "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00",
];

const SERVICES = ["Consultation", "Réunion", "Atelier", "Formation", "Autre"];

// Routes API 

// GET toutes les réservations
app.get("/api/reservations", (req, res) => {
  const { date, statut } = req.query;
  let result = [...reservations];

  if (date) result = result.filter((r) => r.date === date);
  if (statut) result = result.filter((r) => r.statut === statut);

  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ success: true, data: result, total: result.length });
});

// GET créneaux disponibles pour une date
app.get("/api/disponibilites/:date", (req, res) => {
  const { date } = req.params;
  const reserveesDate = reservations
    .filter((r) => r.date === date && r.statut !== "annulé")
    .map((r) => r.heure);

  const disponibles = CRENEAUX.filter((c) => !reserveesDate.includes(c));
  res.json({ success: true, date, disponibles, reserves: reserveesDate });
});

// GET une réservation par ID
app.get("/api/reservations/:id", (req, res) => {
  const reservation = reservations.find((r) => r.id === req.params.id);
  if (!reservation)
    return res.status(404).json({ success: false, message: "Réservation introuvable" });
  res.json({ success: true, data: reservation });
});

// POST créer une réservation
app.post("/api/reservations", (req, res) => {
  const { nom, email, date, heure, personnes, service, notes } = req.body;

  // Validation
  if (!nom || !email || !date || !heure || !personnes || !service) {
    return res.status(400).json({
      success: false,
      message: "Tous les champs obligatoires doivent être remplis",
    });
  }

  // Vérifier disponibilité
  const conflit = reservations.find(
    (r) => r.date === date && r.heure === heure && r.statut !== "annulé"
  );
  if (conflit) {
    return res.status(409).json({
      success: false,
      message: "Ce créneau est déjà réservé",
    });
  }

  // Vérifier format email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, message: "Email invalide" });
  }

  const nouvelle = {
    id: uuidv4(),
    nom: nom.trim(),
    email: email.trim().toLowerCase(),
    date,
    heure,
    personnes: parseInt(personnes),
    service,
    notes: notes || "",
    statut: "en attente",
    createdAt: new Date().toISOString(),
  };

  reservations.push(nouvelle);
  res.status(201).json({ success: true, data: nouvelle, message: "Réservation créée avec succès" });
});

// PATCH mettre à jour le statut
app.patch("/api/reservations/:id/statut", (req, res) => {
  const { statut } = req.body;
  const statutsValides = ["en attente", "confirmé", "annulé"];

  if (!statutsValides.includes(statut)) {
    return res.status(400).json({ success: false, message: "Statut invalide" });
  }

  const idx = reservations.findIndex((r) => r.id === req.params.id);
  if (idx === -1)
    return res.status(404).json({ success: false, message: "Réservation introuvable" });

  reservations[idx] = { ...reservations[idx], statut, updatedAt: new Date().toISOString() };
  res.json({ success: true, data: reservations[idx], message: "Statut mis à jour" });
});

// PUT modifier une réservation
app.put("/api/reservations/:id", (req, res) => {
  const idx = reservations.findIndex((r) => r.id === req.params.id);
  if (idx === -1)
    return res.status(404).json({ success: false, message: "Réservation introuvable" });

  const { nom, email, date, heure, personnes, service, notes } = req.body;

  // Vérifier conflit si date/heure changent
  if (date && heure) {
    const conflit = reservations.find(
      (r) => r.id !== req.params.id && r.date === date && r.heure === heure && r.statut !== "annulé"
    );
    if (conflit) {
      return res.status(409).json({ success: false, message: "Ce créneau est déjà réservé" });
    }
  }

  reservations[idx] = {
    ...reservations[idx],
    ...(nom && { nom }),
    ...(email && { email }),
    ...(date && { date }),
    ...(heure && { heure }),
    ...(personnes && { personnes: parseInt(personnes) }),
    ...(service && { service }),
    ...(notes !== undefined && { notes }),
    updatedAt: new Date().toISOString(),
  };

  res.json({ success: true, data: reservations[idx], message: "Réservation modifiée" });
});

// DELETE supprimer une réservation
app.delete("/api/reservations/:id", (req, res) => {
  const idx = reservations.findIndex((r) => r.id === req.params.id);
  if (idx === -1)
    return res.status(404).json({ success: false, message: "Réservation introuvable" });

  const supprimée = reservations.splice(idx, 1)[0];
  res.json({ success: true, data: supprimée, message: "Réservation supprimée" });
});

// GET statistiques
app.get("/api/stats", (req, res) => {
  const stats = {
    total: reservations.length,
    confirmées: reservations.filter((r) => r.statut === "confirmé").length,
    enAttente: reservations.filter((r) => r.statut === "en attente").length,
    annulées: reservations.filter((r) => r.statut === "annulé").length,
    parService: SERVICES.reduce((acc, s) => {
      acc[s] = reservations.filter((r) => r.service === s).length;
      return acc;
    }, {}),
  };
  res.json({ success: true, data: stats });
});

// GET config (services, créneaux)
app.get("/api/config", (req, res) => {
  res.json({ success: true, data: { services: SERVICES, creneaux: CRENEAUX } });
});

// Démarrage
app.listen(PORT, () => {
  console.log(`\n🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`📋 API disponible:`);
  console.log(`   GET    /api/reservations`);
  console.log(`   POST   /api/reservations`);
  console.log(`   GET    /api/reservations/:id`);
  console.log(`   PUT    /api/reservations/:id`);
  console.log(`   PATCH  /api/reservations/:id/statut`);
  console.log(`   DELETE /api/reservations/:id`);
  console.log(`   GET    /api/disponibilites/:date`);
  console.log(`   GET    /api/stats`);
  console.log(`   GET    /api/config\n`);
});
