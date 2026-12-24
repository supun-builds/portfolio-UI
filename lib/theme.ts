/** The two colour themes. Their colours are in globals.css. The page is built once for everybody, so it always starts as the first. */
export const THEMES = ["crimson", "teal"] as const;
export type Theme = (typeof THEMES)[number];

/** The colour of the browser's own bar: --color-night of each theme. */
const BAR: Record<Theme, string> = { crimson: "#0a090b", teal: "#030d0e" };
const KEY = "theme";

const toTheme = (value: unknown): Theme => (value === "teal" ? "teal" : "crimson");

/** Runs in <head>, before anything is painted, so a saved theme never flashes the other one first. */
export const THEME_SCRIPT = `try{if(localStorage.getItem("${KEY}")==="teal")document.documentElement.dataset.theme="teal"}catch{}`;

export const getTheme = () => toTheme(document.documentElement.dataset.theme);

export function paintBar() {
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", BAR[getTheme()]);
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  paintBar();
}

export function saveTheme(theme: Theme) {
  apply(theme);
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Saving is blocked in this browser: the theme still changes, for this visit only.
  }
}

/** Calls back after every change of theme, also one made in another tab. */
export function onThemeChange(callback: () => void) {
  const watch = new MutationObserver(callback);
  watch.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  const other = (e: StorageEvent) => { if (e.key === KEY) apply(toTheme(e.newValue)); };
  window.addEventListener("storage", other);
  return () => {
    watch.disconnect();
    window.removeEventListener("storage", other);
  };
}
