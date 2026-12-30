// Maps a category slug to a cover accent name consumed by the `.provider-cover`
// `data-accent` styles in styles.css. Every accent is a tint over `--brand-soft`
// built from an existing semantic token, so covers stay on-brand with a hint of
// category hue. Destructive is never used (it reads as an error). When Palette 01
// is approved, swap this map and leave the CSS recipe alone.
const categoryAccents: Record<string, string> = {
  electrical: "amber",
  plumbing: "blue",
  "ac-cooling": "cyan",
  "appliance-repair": "slate",
  carpentry: "clay",
  painting: "green",
  cleaning: "teal",
};

// Falls back to the base brand teal for any unmapped slug, so new backend
// categories still render a valid cover.
export function accentForCategory(slug: string): string {
  return categoryAccents[slug] ?? "teal";
}
