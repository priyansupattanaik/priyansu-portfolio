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
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
      const applySystemTheme = () => {
        root.classList.remove("light", "dark")
        root.classList.add(mediaQuery.matches ? "dark" : "light")
      }
      applySystemTheme()

      if (mediaQuery.addEventListener) {
        mediaQuery.addEventListener("change", applySystemTheme)
        return () => mediaQuery.removeEventListener("change", applySystemTheme)
      } else if (mediaQuery.addListener) {
        mediaQuery.addListener(applySystemTheme)
        return () => mediaQuery.removeListener(applySystemTheme)
      }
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
