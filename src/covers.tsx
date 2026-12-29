import { useState } from "react";
// Illustrative ISBNs identify covers only. The source provides titles rather than edition IDs.
const isbn: Record<string, string> = {
  "Where the Crawdads Sing": "9780735219090",
  "The Girl on the Train": "9781594633669",
  Becoming: "9781524763138",
  "Gone Girl": "9780307588364",
  "The Fault in Our Stars": "9780525478812",
  "The Nightingale: A Novel": "9780312577223",
  "The Martian": "9780553418026",
  "All the Light We Cannot See": "9781476746586",
  "StrengthsFinder 2.0": "9781595620156",
  "The Help": "9780399155345",
  "1984 (Signet Classics)": "9780451524935",
  "The Very Hungry Caterpillar": "9780399226908",
  "Oh, the Places You'll Go!": "9780679805274",
  "Fifty Shades of Grey: Book One of the Fifty Shades Trilogy (Fifty Shades of Grey Series)":
    "9780345803481",
};
export function Cover({ title }: { title: string }) {
  const [broken, setBroken] = useState(false);
  return isbn[title] && !broken ? (
    <img
      className="cover"
      alt=""
      loading="lazy"
      src={
        "https://covers.openlibrary.org/b/isbn/" +
        isbn[title] +
        "-M.jpg?default=false"
      }
      onError={() => setBroken(true)}
    />
  ) : (
    <span
      aria-hidden
      className="cover fallback"
      style={{
        backgroundColor: [
          "#396269",
          "#886349",
          "#446080",
          "#9c5641",
          "#67546b",
        ][title.length % 5],
      }}
    >
      {title[0]}
    </span>
  );
}
