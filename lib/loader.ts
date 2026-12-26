/** The name on the loading screen. It is the full one on purpose; the rest of the site uses the name from the admin. */
export const LOADER_NAME = { first: "Supun Nishantha", last: "Silva" };

const KEY = "opened";
/** From here on the page opens, whatever is still missing. In ms since the visitor opened the link. */
export const LATEST_MS = 6000;
/** Long enough to see the cube turn, also when everything is ready at once. */
const SHORTEST_MS = 2500;
const SHORTEST_STILL_MS = 1200;

/**
 * Runs in <head>, before anything is painted. The loading screen is only shown while <html> has data-loading: "" until
 * React takes over, "on" while it runs, "leaving" while it opens the page. If React never starts, the page opens by itself.
 */
export const LOADER_SCRIPT = `try{if(!sessionStorage.getItem("${KEY}")){var h=document.documentElement;h.dataset.loading="";setTimeout(function(){if(h.dataset.loading==="")delete h.dataset.loading},${LATEST_MS + 2000})}}catch(e){}`;

/** Once for every visit: it stays away when the page is loaded again in the same tab. */
export function rememberOpened() {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // Saving is blocked in this browser. The script above fails there too, so there is no loading screen at all.
  }
}

/** How long the bar takes at least, when it starts this many ms after the visitor opened the link. */
export const shortest = (startedAt: number, still: boolean) =>
  Math.min(still ? SHORTEST_STILL_MS : SHORTEST_MS, Math.max(600, LATEST_MS - startedAt));

/** What has really arrived, from 0 to 1: the page itself, its fonts, the portrait, and the rest of what is needed at the start. */
export function arrived(fontsReady: boolean) {
  if (performance.now() >= LATEST_MS) return 1;
  const portrait = document.querySelector<HTMLImageElement>(".hero-portrait img");
  return 0.25 + (fontsReady ? 0.2 : 0) + (!portrait || portrait.complete ? 0.35 : 0) + (document.readyState === "complete" ? 0.2 : 0);
}
