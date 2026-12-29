export type Entry = {
  id: number;
  title: string;
  author: string;
  price: number;
  reviews: number;
  year: number;
  rating: number;
  genre: string;
};
export type Filters = {
  start: number;
  end: number;
  genre: string;
  min: number;
  max: number;
  rating: number;
  query: string;
};
export const defaults: Filters = {
  start: 2009,
  end: 2019,
  genre: "",
  min: 0,
  max: 105,
  rating: 0,
  query: "",
};
export const genres = ["Fiction", "Non Fiction"];
export type Metric = "price" | "reviews" | "rating" | "count";
export const years = Array.from({ length: 11 }, (_, i) => 2009 + i);
export function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}
export function filter(rows: Entry[], f: Filters) {
  const words = normalize(f.query).split(/\s+/);
  return rows.filter(
    (x) =>
      x.year >= f.start &&
      x.year <= f.end &&
      (!f.genre || x.genre === f.genre) &&
      x.price >= f.min &&
      x.price <= f.max &&
      x.rating >= f.rating &&
      words.every((w) => !w || normalize(x.title + " " + x.author).includes(w)),
  );
}
export function distinct(rows: Entry[], key: "title" | "author" | "year") {
  return new Set(rows.map((x) => x[key])).size;
}
export function mean(rows: Entry[], key: Metric) {
  if (key === "count") return rows.length;
  return rows.length ? rows.reduce((s, r) => s + r[key], 0) / rows.length : 0;
}
export function groups(rows: Entry[], key: "author" | "title") {
  const map = new Map<string, Entry[]>();
  for (const x of rows) {
    const list = map.get(x[key]) || [];
    list.push(x);
    map.set(x[key], list);
  }
  return Array.from(map, ([name, items]) => ({
    name,
    items,
    count: items.length,
    titles: distinct(items, "title"),
    years: distinct(items, "year"),
    price: mean(items, "price"),
    rating: mean(items, "rating"),
    reviews: Math.max(...items.map((x) => x.reviews)),
  }));
}
export type Group = ReturnType<typeof groups>[number];
export function rank(
  items: Group[],
  key: Exclude<keyof Group, "items">,
  asc = false,
) {
  return [...items].sort((a, b) => {
    const order =
      key === "name" ? a.name.localeCompare(b.name, "en") : a[key] - b[key];
    return order ? (asc ? order : -order) : a.name.localeCompare(b.name, "en");
  });
}
export function correlation(rows: Entry[]) {
  const p = mean(rows, "price"),
    r = mean(rows, "rating");
  let numerator = 0,
    xx = 0,
    yy = 0;
  for (const x of rows) {
    const a = x.price - p,
      b = x.rating - r;
    numerator += a * b;
    xx += a * a;
    yy += b * b;
  }
  return distinctValues(rows, "price") && distinctValues(rows, "rating")
    ? numerator / Math.sqrt(xx * yy)
    : null;
}
function distinctValues(rows: Entry[], key: "price" | "rating") {
  return rows.some((x) => x[key] !== rows[0][key]);
}
export function csv(rows: Entry[]) {
  const fields = [
    "id",
    "title",
    "author",
    "year",
    "genre",
    "price",
    "rating",
    "reviews",
  ] as const;
  const quote = (s: string | number) =>
    '"' + String(s).replaceAll('"', '""') + '"';
  return (
    "\ufeff" +
    [
      fields.join(","),
      ...rows.map((x) => fields.map((k) => quote(x[k])).join(",")),
    ].join("\r\n")
  );
}
