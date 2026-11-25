// Gallery rows for the dev-only model lab: one entry per furniture type, at a typical
// staging size [width across the front, depth], all facing the camera (south).
export interface GalleryEntry {
  type: string;
  size: [number, number];
  label?: string;
  gap?: number;
  extra?: Record<string, unknown>;
}

export const GALLERY: Record<string, GalleryEntry[]> = {
  basement: [
    { type: "car", size: [1.98, 4.95] },
    { type: "car", size: [1.98, 4.95], label: "car 2" },
    { type: "car", size: [1.98, 4.95], label: "car 3" },
    { type: "bikes", size: [2.0, 1.4] },
    { type: "shelving", size: [2.4, 0.6] },
    { type: "workbench", size: [2.0, 0.6] },
    { type: "tank", size: [1.2, 1.2] },
    { type: "pump", size: [0.7, 0.5] },
    { type: "panel", size: [0.68, 0.25] },
    { type: "battery_rack", size: [1.4, 0.6] },
  ],
  bedroom: [
    { type: "bed", size: [1.8, 2.0], label: "bed (king)" },
    { type: "bed", size: [1.4, 1.9], label: "bed (double)" },
    { type: "nightstand", size: [0.45, 0.4] },
    { type: "wardrobe", size: [1.5, 0.62] },
    { type: "cupboard", size: [0.8, 0.58] },
    { type: "rug", size: [1.8, 2.4] },
    { type: "tv_unit", size: [1.6, 0.45] },
    { type: "plant", size: [0.4, 0.4] },
  ],
  bath: [
    { type: "shower", size: [1.4, 1.4], extra: { glass: "south,east" } },
    { type: "toilet", size: [0.4, 0.7] },
    { type: "vanity", size: [1.2, 0.55], extra: { basins: 2 } },
    { type: "vanity", size: [1.0, 0.45], label: "vanity (1)", extra: { basins: 1 } },
    { type: "basin", size: [0.5, 0.45] },
    { type: "bathtub", size: [1.68, 0.68] },
    { type: "partition", size: [1.2, 0.08] },
  ],
  kitchen: [
    { type: "kitchen_base", size: [2.1, 0.6], extra: { sink: true } },
    { type: "fridge", size: [0.65, 0.7] },
    { type: "cooktop", size: [0.6, 0.6], extra: { hood: true } },
    { type: "sink", size: [0.8, 0.6] },
    { type: "island", size: [2.0, 1.0] },
    { type: "stool", size: [0.4, 0.4] },
    { type: "kitchenette", size: [0.9, 0.4] },
  ],
  living: [
    { type: "sofa", size: [1.85, 0.9] },
    { type: "armchair", size: [0.8, 0.8] },
    { type: "coffee_table", size: [0.9, 0.8] },
    { type: "tv_unit", size: [1.2, 0.45] },
    { type: "rug", size: [1.9, 2.4] },
    { type: "plant", size: [0.4, 0.4] },
    { type: "dining_table", size: [1.8, 0.9], extra: { seats: 6 }, gap: 1.2 },
    { type: "dining_table", size: [2.4, 1.0], label: "dining (8)", extra: { seats: 8 }, gap: 1.0 },
  ],
  office: [
    { type: "desk", size: [1.6, 0.7] },
    { type: "chair", size: [0.5, 0.5] },
    { type: "bookshelf", size: [1.7, 0.35] },
    { type: "armchair", size: [0.8, 0.8] },
    { type: "console", size: [1.5, 0.35] },
    { type: "hall_console", size: [1.6, 0.4], label: "hall console + mirror" },
    { type: "hall_console", size: [1.6, 0.4], label: "hall console + art", extra: { art: true } },
  ],
  laundry: [
    { type: "washer_dryer", size: [0.6, 0.56] },
    { type: "utility_counter", size: [1.54, 0.56], extra: { sink: true } },
    { type: "cupboard", size: [0.8, 0.58] },
  ],
  outdoor: [
    { type: "outdoor_sofa", size: [2.4, 0.8] },
    { type: "outdoor_table", size: [1.2, 0.7], extra: { seats: 4 }, gap: 1.0 },
    { type: "grill", size: [0.9, 0.6] },
    { type: "outdoor_sink", size: [1.2, 0.55] },
  ],
};
