import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");
  const loaded = useRef(false);
  useEffect(() => {
    let initial: Theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    try {
      const saved = window.localStorage.getItem("alimentia-theme");
      if (saved === "light" || saved === "dark") initial = saved;
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
    loaded.current = true;
    setTheme(initial);
  }, []);
  useLayoutEffect(() => {
    document.documentElement.dataset["theme"] = theme;
    document.documentElement.style.colorScheme = theme;
    if (!loaded.current) return;
    try {
      window.localStorage.setItem("alimentia-theme", theme);
    } catch {
      // The visual preference still applies for the current session.
    }
  }, [theme]);
  return { theme, setTheme, toggleTheme: () => setTheme((t) => (t === "light" ? "dark" : "light")) };
}
