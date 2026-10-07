import { useEffect } from "react"
import {
  ThemeProviderContext,
  type Theme,
  type ThemeProviderProps,
} from "./theme-context"

export function ThemeProvider({
  children,
  ...props
}: ThemeProviderProps) {
  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light")
    root.classList.add("dark")
  }, [])

  const value = {
    theme: "dark" as Theme,
    setTheme: () => {
      // Dark mode only: enforce dark theme
    },
  }

  return (
    <ThemeProviderContext.Provider value={value} {...props}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export default ThemeProvider
