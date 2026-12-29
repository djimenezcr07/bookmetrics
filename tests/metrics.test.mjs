import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  defaults,
  filter,
  groups,
  distinct,
  mean,
  correlation,
  csv,
  rank,
  years,
} from "../src/data.ts";
const data = JSON.parse(
  readFileSync(new URL("../src/books.json", import.meta.url), "utf8"),
);

test("Overview reconciles with the annual lists", () => {
  assert.equal(data.length, 550);
  for (const year of years)
    assert.equal(data.filter((x) => x.year === year).length, 50);
  assert.equal(distinct(data, "title"), 351);
  assert.equal(distinct(data, "author"), 248);
  assert.equal(mean(data, "price"), 13.1);
  assert.equal(mean(data, "rating").toFixed(2), "4.62");
  assert.equal(correlation(data).toFixed(3), "-0.133");
});
test("Search and numerical controls intersect", () => {
  const rows = filter(data, { ...defaults, start: 2019, genre: "Fiction" });
  assert.equal(rows.length, 20);
  assert.equal(filter(data, { ...defaults, query: "harry POTTER" }).length, 9);
  assert.equal(
    filter(data, { ...defaults, query: "Kinney", rating: 5 }).length,
    0,
  );
  assert.equal(correlation(rows.slice(0, 1)), null);
  assert.ok(filter(data, { ...defaults, max: 0 }).length > 0);
});
test("Records, distinct years and review snapshots have independent semantics", () => {
  const titles = groups(data, "title");
  assert.equal(
    titles.reduce((s, x) => s + x.count - x.years, 0),
    3,
  );
  assert.equal(rank(titles, "years")[0].years, 10);
  assert.equal(rank(titles, "reviews")[0].reviews, 87841);
  const first = rank(groups(data, "author"), "count")[0];
  assert.equal(first.name, "Jeff Kinney");
  assert.equal(first.count, 12);
  assert.equal(first.years, 11);
});
test("CSV is scoped, escapes quotes and includes a single header", () => {
  const sample = [{ ...data[0], title: 'A, "B"' }];
  assert.ok(csv(sample).includes('"A, ""B"""'));
  assert.equal(csv(sample).split("\r\n").length, 2);
});
