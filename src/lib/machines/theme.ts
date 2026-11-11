/*
 * Colour theme. Source is "stored" (explicit toggle, persisted) or "system"
 * (follows prefers-color-scheme). Resolved theme is what data-theme shows.
 */
export type Theme = "light" | "dark";
type ThemeSource = "stored" | "system";
export type ThemeState = { theme: Theme; source: ThemeSource };

export function resolveTheme(stored: string | null, systemDark: boolean): ThemeState {
  if (stored === "light" || stored === "dark") return { theme: stored, source: "stored" };
  return { theme: systemDark ? "dark" : "light", source: "system" };
}

export type ThemeEvent = { type: "toggle" } | { type: "system"; dark: boolean };

export function themeTransition(state: ThemeState, event: ThemeEvent): ThemeState {
  if (event.type === "toggle") return { theme: state.theme === "dark" ? "light" : "dark", source: "stored" };
  if (state.source === "stored") return state;
  return { theme: event.dark ? "dark" : "light", source: "system" };
}
