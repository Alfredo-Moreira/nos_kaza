// The list of designs (small, bundled with the landing page) and a lazy loader for each
// design's full spec. Each <id>.json becomes its own chunk, fetched only when a design is
// opened or its card draws its plan.
import indexJson from "../data/designs/index.json";
import { createDesign, type Design } from "./design";
import type { DesignIndexEntry, House } from "./types";

export const designIndex = (indexJson as { designs: DesignIndexEntry[] }).designs;

const loaders = import.meta.glob<House>(["../data/designs/*.json", "!../data/designs/index.json"], { import: "default" });
const loaderFor = (id: string) => loaders[`../data/designs/${id}.json`];

export const findEntry = (id: string | null | undefined) => designIndex.find((d) => d.id === id);

/** A design can be opened when it was exported (ready and valid) and its file is bundled. */
export const canOpen = (id: string | null | undefined): id is string => {
  const entry = findEntry(id);
  return !!entry?.exported && !!loaderFor(entry.id);
};

// One promise per design id: the card's plan and the viewer share the loaded Design (and so
// its cached geometry), while different designs never share anything.
const loaded = new Map<string, Promise<Design>>();

export function loadDesign(id: string): Promise<Design> {
  let promise = loaded.get(id);
  if (!promise) {
    const load = loaderFor(id);
    promise = load ? load().then(createDesign) : Promise.reject(new Error(`design '${id}' is not exported`));
    promise.catch(() => loaded.delete(id)); // allow a retry after a failed fetch
    loaded.set(id, promise);
  }
  return promise;
}
