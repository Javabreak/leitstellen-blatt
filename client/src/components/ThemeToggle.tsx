import { memo } from "react";
import { useThemeStore } from "../store/themeStore";

export const ThemeToggle = memo(() => {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="ghost theme-toggle"
      onClick={toggleTheme}
      aria-pressed={isDark}
      title="Darstellung wechseln"
    >
      <span className="theme-toggle__icon" aria-hidden>
        {isDark ? "🌙" : "☀️"}
      </span>
      <span className="theme-toggle__label">{isDark ? "Dark" : "Light"}</span>
    </button>
  );
});
