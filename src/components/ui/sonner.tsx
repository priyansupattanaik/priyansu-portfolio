import { useEffect, useState } from "react"
import { useTheme } from "../theme-provider"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme()
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark")

  useEffect(() => {
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)")
      const apply = () => setResolvedTheme(mq.matches ? "dark" : "light")
      apply()
      mq.addEventListener("change", apply)
      return () => mq.removeEventListener("change", apply)
    }
    setResolvedTheme(theme)
  }, [theme])

  return (
    <Sonner
      theme={resolvedTheme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:glass group-[.toaster]:text-foreground group-[.toaster]:border-white/10 group-[.toaster]:shadow-glass",
          description: "group-[.toast]:text-glass-secondary",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:glass-badge group-[.toast]:text-glass-secondary",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }