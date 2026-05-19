export const DAISY_THEMES = [
  "light",
  "dark",
  "cupcake",
  "corporate",
  "emerald",
  "synthwave",
  "retro",
  "cyberpunk",
  "valentine",
  "night",
  "bumblebee",
] as const;

export type DaisyTheme = (typeof DAISY_THEMES)[number];

export const DEFAULT_THEME: DaisyTheme = "emerald";

/** Current key; older builds used concert-tracker-theme */
export const THEME_STORAGE_KEY = "concert-cost-tracker-theme";
export const LEGACY_THEME_STORAGE_KEY = "concert-tracker-theme";

export function isDaisyTheme(value: string | null): value is DaisyTheme {
  return value !== null && (DAISY_THEMES as readonly string[]).includes(value);
}
