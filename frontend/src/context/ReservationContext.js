import React, { createContext, useContext, useReducer, useCallback } from "react";

const API = "http://localhost:3001/api";

const ReservationContext = createContext(null);

const initialState = {
  reservations: [],
  stats: null,
  config: { services: [], creneaux: [] },
  disponibilites: [],
  loading: false,
  error: null,
  notification: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_LOADING": return { ...state, loading: action.payload };
    case "SET_ERROR": return { ...state, error: action.payload, loading: false };
    case "SET_NOTIFICATION": return { ...state, notification: action.payload };
    case "CLEAR_NOTIFICATION": return { ...state, notification: null };
    case "SET_RESERVATIONS": return { ...state, reservations: action.payload, loading: false };
    case "SET_STATS": return { ...state, stats: action.payload };
    case "SET_CONFIG": return { ...state, config: action.payload };
    case "SET_DISPONIBILITES": return { ...state, disponibilites: action.payload };
    case "ADD_RESERVATION":
      return { ...state, reservations: [action.payload, ...state.reservations], loading: false };
    case "UPDATE_RESERVATION":
      return {
        ...state,
        loading: false,
        reservations: state.reservations.map((r) =>
          r.id === action.payload.id ? action.payload : r
        ),
      };
    case "DELETE_RESERVATION":
      return {
        ...state,
        loading: false,
        reservations: state.reservations.filter((r) => r.id !== action.payload),
      };
    default: return state;
  }
}

export function ReservationProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const notify = useCallback((message, type = "success") => {
    dispatch({ type: "SET_NOTIFICATION", payload: { message, type } });
    setTimeout(() => dispatch({ type: "CLEAR_NOTIFICATION" }), 3500);
  }, []);

  const fetchReservations = useCallback(async (filters = {}) => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const params = new URLSearchParams(filters).toString();
      const res = await fetch(`${API}/reservations${params ? "?" + params : ""}`);
      const data = await res.json();
      dispatch({ type: "SET_RESERVATIONS", payload: data.data });
    } catch {
      dispatch({ type: "SET_ERROR", payload: "Impossible de charger les réservations" });
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(`${API}/stats`);
      const data = await res.json();
      dispatch({ type: "SET_STATS", payload: data.data });
    } catch {}
  }, []);

  const fetchConfig = useCallback(async () => {
    try {
      const res = await fetch(`${API}/config`);
      const data = await res.json();
      dispatch({ type: "SET_CONFIG", payload: data.data });
    } catch {}
  }, []);

  const fetchDisponibilites = useCallback(async (date) => {
    if (!date) return;
    try {
      const res = await fetch(`${API}/disponibilites/${date}`);
      const data = await res.json();
      dispatch({ type: "SET_DISPONIBILITES", payload: data.disponibles });
    } catch {}
  }, []);

  const createReservation = useCallback(async (formData) => {
    dispatch({ type: "SET_LOADING", payload: true });
    try {
      const res = await fetch(`${API}/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      dispatch({ type: "ADD_RESERVATION", payload: data.data });
      notify("Réservation créée avec succès !", "success");
      return { success: true };
    } catch (err) {
      dispatch({ type: "SET_ERROR", payload: err.message });
      notify(err.message, "error");
      return { success: false, error: err.message };
    }
  }, [notify]);

  const updateStatut = useCallback(async (id, statut) => {
    try {
      const res = await fetch(`${API}/reservations/${id}/statut`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statut }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      dispatch({ type: "UPDATE_RESERVATION", payload: data.data });
      notify(`Statut mis à jour : ${statut}`, "success");
    } catch (err) {
      notify(err.message, "error");
    }
  }, [notify]);

  const deleteReservation = useCallback(async (id) => {
    try {
      const res = await fetch(`${API}/reservations/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      dispatch({ type: "DELETE_RESERVATION", payload: id });
      notify("Réservation supprimée", "info");
    } catch (err) {
      notify(err.message, "error");
    }
  }, [notify]);

  return (
    <ReservationContext.Provider
      value={{
        ...state,
        fetchReservations,
        fetchStats,
        fetchConfig,
        fetchDisponibilites,
        createReservation,
        updateStatut,
        deleteReservation,
      }}
    >
      {children}
    </ReservationContext.Provider>
  );
}

export const useReservation = () => useContext(ReservationContext);
