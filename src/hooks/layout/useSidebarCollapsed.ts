import { useSyncExternalStore } from "react";

// The collapsed sidebar is a per-browser preference, kept in localStorage.
const COLLAPSED_KEY = "royal:sidebarCollapsed";
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readCollapsed() {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function toggleCollapsed() {
  try {
    window.localStorage.setItem(COLLAPSED_KEY, readCollapsed() ? "0" : "1");
  } catch {
    /* storage unavailable: the sidebar just stays expanded */
  }
  listeners.forEach((listener) => listener());
}

export function useSidebarCollapsed() {
  const collapsed = useSyncExternalStore(subscribe, readCollapsed);

  return { collapsed, toggleCollapsed };
}
