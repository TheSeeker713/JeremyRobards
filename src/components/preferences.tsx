"use client";

import { useSyncExternalStore } from "react";

const themeKey = "jeremyrobards-theme";
const updateEvent = "portfolio-preferences";

function readTheme() {
  try {
    return localStorage.getItem(themeKey);
  } catch {
    return null;
  }
}

function publishTheme(value: string) {
  try {
    localStorage.setItem(themeKey, value);
  } catch {
    // The document setting still applies until a reload.
  }
  document.documentElement.dataset.theme = value;
  window.dispatchEvent(new Event(updateEvent));
}

function subscribeTheme(callback: () => void) {
  const syncTheme = (event: StorageEvent) => {
    if (event.key === themeKey || event.key === null) {
      document.documentElement.dataset.theme = readTheme() === "dark" ? "dark" : "light";
    }
    callback();
  };
  window.addEventListener("storage", syncTheme);
  window.addEventListener(updateEvent, callback);
  return () => {
    window.removeEventListener("storage", syncTheme);
    window.removeEventListener(updateEvent, callback);
  };
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribeTheme, () => document.documentElement.dataset.theme === "dark", () => false);
  return (
    <button className="theme-toggle" type="button" aria-label="Dark theme" aria-pressed={dark}
      onClick={() => publishTheme(dark ? "light" : "dark")}>
      <span aria-hidden="true">◐</span>
    </button>
  );
}
