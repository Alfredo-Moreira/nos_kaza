// The only route is the `design` URL parameter: none shows the landing page,
// ?design=<id> opens that design in the viewer (with its own floor/view/... params).
import { useSyncExternalStore } from "react";

const EVENT = "nk:navigate";

/** The query string the page was opened with, before the viewer rewrites the URL to its own
 * state (used by dev-only screenshot options such as `cam` and `look`). */
export const initialSearch = typeof window !== "undefined" ? window.location.search : "";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

const snapshot = () => new URLSearchParams(window.location.search).get("design");

/** The design id in the URL, or null on the landing page. Updates on back/forward. */
export function useDesignParam(): string | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

/** A design's address; `tour` opens it on its guided tour. */
export const designHref = (id: string, tour = false) => `?design=${encodeURIComponent(id)}${tour ? "&tour=1" : ""}`;
export const homeHref = () => window.location.pathname;

function go(url: string) {
  window.history.pushState(null, "", url);
  window.dispatchEvent(new Event(EVENT));
  window.scrollTo(0, 0);
}

export const openDesign = (id: string, tour = false) => go(designHref(id, tour));
export const goHome = () => go(homeHref());

/** For <a> elements: plain left clicks navigate in-app; modified clicks keep browser behaviour. */
export function linkClick(navigate: () => void) {
  return (e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; preventDefault(): void }) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate();
  };
}
