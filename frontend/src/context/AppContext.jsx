/**
 * AppContext — Shared state across all pages.
 *
 * Stores the latest generation result so that Architecture, Verification,
 * Telemetry, and Dashboard pages can all use real data produced by the
 * Requirement Studio without having to re-call the API.
 *
 * Persists to localStorage so a page-refresh doesn't lose data.
 */
import { createContext, useContext, useState, useEffect } from "react";

const AppContext = createContext(null);

const STORAGE_KEY = "autoforge_generation_result";
const GRAPH_KEY = "autoforge_graph";

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [generationResult, setGenerationResultState] =
    useState(loadFromStorage);

  const setGenerationResult = (data) => {
    setGenerationResultState(data);
    if (data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      // Also persist the graph separately for Architecture View
      if (data.graph) {
        localStorage.setItem(GRAPH_KEY, JSON.stringify(data.graph));
      }
    }
  };

  return (
    <AppContext.Provider value={{ generationResult, setGenerationResult }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be inside AppProvider");
  return ctx;
}
