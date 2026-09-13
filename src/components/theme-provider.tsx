import { useEffect, useState } from "react"
import {
  ThemeProviderContext,
  type Theme,
  type ThemeProviderProps,
} from "./theme-context"

const readStoredTheme = (storageKey: string, defaultTheme: Theme): Theme => {
  try {
    const stored = localStorage.getItem(storageKey)
    return stored === "dark" || stored === "light" || stored === "system"
      ? stored
      : defaultTheme
  } catch {
    return defaultTheme
  }
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => {
    return readStoredTheme(storageKey, defaultTheme)
  })

  useEffect(() => {
    const root = window.document.documentElement

    root.classList.remove("light", "dark")

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light"

      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  const value = {
    theme,
    setTheme: (newTheme: Theme) => {
      try {
        localStorage.setItem(storageKey, newTheme)
      } catch {
        // Continue with the in-memory theme when storage is unavailable.
      }
      setThemeState(newTheme)
    },
  }

  return (
    <ThemeProviderContext.Provider value={value} {...props}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export default ThemeProvider
