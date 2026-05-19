"use client";

import { useTheme } from "@/components/ThemeProvider";
import { DAISY_THEMES } from "@/lib/themes";

export function ThemeSelector({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <label className={`form-control w-full max-w-xs ${className}`}>
      <span className="label-text font-medium">Theme</span>
      <select
        className="select select-bordered select-sm w-full capitalize"
        value={theme}
        onChange={(e) => setTheme(e.target.value as typeof theme)}
        aria-label="Choose app theme"
      >
        {DAISY_THEMES.map((t) => (
          <option key={t} value={t} className="capitalize">
            {t}
          </option>
        ))}
      </select>
    </label>
  );
}
