import { useCallback, useEffect, useState } from "react";

export type ThemeChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "accountable-theme";

export function resolveTheme(choice: ThemeChoice): ResolvedTheme {
  if (choice !== "system") return choice;
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  return media?.matches ? "dark" : "light";
}

export function getStoredThemeChoice(): ThemeChoice {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") {
      return stored;
    }
  } catch {
    // Storage may be unavailable in privacy modes.
  }
  return "light";
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(getStoredThemeChoice);
  const [resolved, setResolved] = useState<ResolvedTheme>(() =>
    resolveTheme(choice),
  );

  useEffect(() => {
    const onChoice = (event: Event) => {
      const next = (event as CustomEvent<ThemeChoice>).detail;
      if (next) setChoice(next);
    };
    window.addEventListener("accountable-theme-change", onChoice);
    return () =>
      window.removeEventListener("accountable-theme-change", onChoice);
  }, []);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    const apply = () => setResolved(resolveTheme(choice));
    apply();
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, choice);
    } catch {
      // The resolved theme still applies when storage is unavailable.
    }
    media?.addEventListener("change", apply);
    return () => media?.removeEventListener("change", apply);
  }, [choice]);

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
  }, [resolved]);

  const setThemeChoice = useCallback((next: ThemeChoice) => {
    setChoice(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage may be unavailable.
    }
    window.dispatchEvent(
      new CustomEvent<ThemeChoice>("accountable-theme-change", {
        detail: next,
      }),
    );
  }, []);

  return { choice, resolved, setChoice: setThemeChoice };
}
