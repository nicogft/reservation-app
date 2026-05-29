# Reservalk — Système de réservation en ligne

Application full-stack de réservation en ligne construite avec **React** (frontend) et **Node.js/Express** (backend).

---

## Structure du projet

```
reservation-app/
├── backend/
│   ├── server.js          # Serveur Express + API REST
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js             # Composant principal + navigation
    │   ├── App.css            # Styles globaux
    │   ├── index.js           # Point d'entrée React
    │   ├── context/
    │   │   └── ReservationContext.js   # State global (useReducer)
    │   └── components/
    │       ├── ReservationForm.js      # Formulaire multi-étapes
    │       ├── ReservationList.js      # Liste + filtres + actions
    │       ├── Dashboard.js            # Statistiques visuelles
    │       └── Notification.js        # Toasts de notification
    └── package.json
```

---

## Installation & Démarrage

### 1. Backend (API REST)

```bash
cd backend
npm install
node server.js
# → Démarre sur http://localhost:3001
```

### 2. Frontend (React)

```bash
cd frontend
npm install
npm start
# → Démarre sur http://localhost:3000
```

---

## API Endpoints

| Méthode | Route                              | Description                        |
|---------|------------------------------------|------------------------------------|
| GET     | `/api/reservations`                | Liste toutes les réservations      |
| GET     | `/api/reservations?date=X`         | Filtre par date                    |
| GET     | `/api/reservations?statut=X`       | Filtre par statut                  |
| GET     | `/api/reservations/:id`            | Détail d'une réservation           |
| POST    | `/api/reservations`                | Créer une réservation              |
| PUT     | `/api/reservations/:id`            | Modifier une réservation           |
| PATCH   | `/api/reservations/:id/statut`     | Changer le statut                  |
| DELETE  | `/api/reservations/:id`            | Supprimer une réservation          |
| GET     | `/api/disponibilites/:date`        | Créneaux disponibles pour une date |
| GET     | `/api/stats`                       | Statistiques globales              |
| GET     | `/api/config`                      | Services et créneaux disponibles   |

---

## Corps de requête — POST /api/reservations

```json
{
  "nom": "Jean Dupont",
  "email": "jean@exemple.com",
  "date": "2026-07-01",
  "heure": "14:00",
  "personnes": 2,
  "service": "Consultation",
  "notes": "Texte optionnel"
}
```

---

## Fonctionnalités

- **Formulaire multi-étapes** : infos personnelles → date/heure → confirmation
- **Disponibilités en temps réel** : créneaux déjà pris masqués automatiquement
- **Gestion des statuts** : en attente / confirmé / annulé
- **Dashboard** : stats en direct, taux de confirmation, répartition par service
- **Recherche & filtres** sur la liste des réservations
- **Notifications** toast pour chaque action

---

## Technologies

- **Backend** : Node.js, Express, UUID (stockage en mémoire)
- **Frontend** : React 18, Context API, useReducer, CSS custom properties
- **Polices** : Playfair Display + DM Sans (Google Fonts)
