"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { THEME_KEY, type ThemeChoice } from "@/lib/theme/theme";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

function read(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("nocfi:theme", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("nocfi:theme", onChange);
    window.removeEventListener("storage", onChange);
  };
}

export default function ThemeToggle() {
  const choice = useSyncExternalStore(subscribe, read, () => "system" as ThemeChoice);

  function select(value: ThemeChoice) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch {
      // Private mode: the theme still applies for this visit.
    }
    window.dispatchEvent(new Event("nocfi:theme"));
  }

  return (
    <div className="nocfi-theme-toggle" role="group" aria-label="Appearance">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button key={value} type="button" aria-pressed={choice === value} onClick={() => select(value)}>
          <Icon size={17} aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
