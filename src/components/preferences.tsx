"use client";

import { useSyncExternalStore } from "react";

const themeKey = "jeremyrobards-theme";
const motionKey = "jeremyrobards-motion";
const updateEvent = "portfolio-preferences";
const reduceQuery = "(prefers-reduced-motion: reduce)";

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function publish(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The document setting still applies until a reload.
  }
  const { dataset } = document.documentElement;
  if (key === themeKey) dataset.theme = value;
  if (key === motionKey) dataset.motion = value;
  window.dispatchEvent(new Event(updateEvent));
}

function subscribe(callback: () => void) {
  const query = window.matchMedia(reduceQuery);
  const syncTheme = (event: StorageEvent) => {
    if (event.key === themeKey || event.key === null) {
      document.documentElement.dataset.theme = read(themeKey) === "dark" ? "dark" : "light";
    }
    if (event.key === motionKey || event.key === null) {
      delete document.documentElement.dataset.motion;
    }
    callback();
  };
  window.addEventListener("storage", syncTheme);
  window.addEventListener(updateEvent, callback);
  query.addEventListener("change", callback);
  return () => {
    window.removeEventListener("storage", syncTheme);
    window.removeEventListener(updateEvent, callback);
    query.removeEventListener("change", callback);
  };
}

export function useMotionAllowed() {
  return useSyncExternalStore(subscribe, () => {
    const setting = document.documentElement.dataset.motion ?? read(motionKey);
    return setting ? setting === "on" : !window.matchMedia(reduceQuery).matches;
  }, () => false);
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);
  return (
    <button className="theme-toggle" type="button" aria-label="Dark theme" aria-pressed={dark}
      onClick={() => publish(themeKey, dark ? "light" : "dark")}>
      <span aria-hidden="true">◐</span>
    </button>
  );
}

export function MotionToggle() {
  const enabled = useMotionAllowed();
  return (
    <button className="motion-toggle" type="button" aria-pressed={enabled}
      onClick={() => publish(motionKey, enabled ? "off" : "on")}>
      Background motion
    </button>
  );
}
