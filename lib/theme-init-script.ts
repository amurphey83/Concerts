import {
  DAISY_THEMES,
  DEFAULT_THEME,
  LEGACY_THEME_STORAGE_KEY,
  THEME_STORAGE_KEY,
} from "@/lib/themes";

/** Inline script applied before paint so daisyUI theme colors load immediately. */
export function getThemeInitScript(): string {
  return `
(function () {
  var themes = ${JSON.stringify(DAISY_THEMES)};
  var fallback = ${JSON.stringify(DEFAULT_THEME)};
  try {
    var stored =
      localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}) ||
      localStorage.getItem(${JSON.stringify(LEGACY_THEME_STORAGE_KEY)});
    var theme = themes.indexOf(stored) !== -1 ? stored : fallback;
    document.documentElement.setAttribute("data-theme", theme);
  } catch (e) {
    document.documentElement.setAttribute("data-theme", fallback);
  }
})();
`.trim();
}
