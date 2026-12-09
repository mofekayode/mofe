"use client";

import { useSite } from "./Providers";
import { MoonIcon, SunIcon } from "./Icons";

/**
 * Both icons render; CSS shows the right one before hydration (no flash) and
 * re-runs a spin-in keyframe each time one appears.
 */
export function ThemeToggle() {
  const { theme, toggleTheme } = useSite();
  return (
    <button
      type="button"
      className="icon-btn theme-btn"
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(e) => toggleTheme(e.detail === 0 ? undefined : { x: e.clientX, y: e.clientY })}
    >
      <SunIcon />
      <MoonIcon />
    </button>
  );
}
