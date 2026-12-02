const COLORS = [
  { value: "green", swatch: "#75c71e" },
  { value: "orange", swatch: "#ff7900" },
  { value: "blue", swatch: "#263b80" },
  { value: "cyan", swatch: "#58bfd2" }
];

const ICONS = ["car", "wrench", "building", "home", "people", "paw", "briefcase", "cart"];

const LOCATION_GROUPS = [
  "Popular US Cities",
  "US States",
  "Canadian Cities",
  "Worldwide"
];

export const ICON_OPTIONS = ICONS.map((value) => ({ value, label: value }));

export const COLOR_OPTIONS = COLORS.map(({ value, swatch }) => ({
  value,
  label: value,
  swatch
}));

export const LOCATION_GROUP_OPTIONS = LOCATION_GROUPS.map((value) => ({
  value,
  label: value
}));

export const LISTING_STATUS_OPTIONS = [
  { value: "APPROVED", label: "Approved (live)" },
  { value: "PENDING", label: "Pending" },
  { value: "REJECTED", label: "Rejected" }
];

export const PAGE_SIZE_OPTIONS = [20, 50, 100].map((size) => ({
  value: String(size),
  label: `${size} / page`
}));
