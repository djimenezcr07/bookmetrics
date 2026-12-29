"""Validate the CC0 source and build the browser snapshot and audit tables."""
import hashlib
import sqlite3
import unicodedata
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data/bestsellers with categories.csv"
SHA = "ca3612dfac8cbae749c5f6513026bba0510a830936efd157b22643d46044a063"


def prepare():
    if hashlib.sha256(SOURCE.read_bytes().replace(b"\r\n", b"\n")).hexdigest() != SHA:
        raise ValueError("Source digest changed. Review it before rebuilding.")
    data = pd.read_csv(SOURCE).rename(columns={"Name": "title", "User Rating": "rating"})
    data.columns = data.columns.str.lower()
    if data.isna().any().any() or data.duplicated().any():
        raise ValueError("Unexpected missing or identical records")
    for field in ("title", "author"):
        data[field] = data[field].map(
            lambda s: unicodedata.normalize("NFC", s.replace("\x85", "…")).strip()
        )
    if data.groupby("year").size().to_dict() != dict.fromkeys(range(2009, 2020), 50):
        raise ValueError("Expected 50 entries per year")
    if set(data.genre) != {"Fiction", "Non Fiction"}:
        raise ValueError("Unexpected genre")
    if not data.rating.between(1, 5).all() or (data[["price", "reviews"]] < 0).any().any():
        raise ValueError("Invalid measure")
    if data.groupby("title")[["author", "genre"]].nunique().max().max() != 1:
        raise ValueError("Title grouping needs author or genre disambiguation")
    data.index += 1
    data.index.name = "id"
    return data.reset_index()


if __name__ == "__main__":
    df = prepare()
    with sqlite3.connect(ROOT / "analysis/books.sqlite") as db:
        df.to_sql("entries", db, index=False, if_exists="replace")
        db.executescript((ROOT / "analysis/views.sql").read_text(encoding="utf8"))
        for view in ("annual", "author_leaders", "title_history"):
            pd.read_sql_query(f"SELECT * FROM {view}", db).to_csv(
                ROOT / f"analysis/{view}.csv", index=False, lineterminator="\n"
            )
        print(db.execute("SELECT COUNT(*), COUNT(DISTINCT title), COUNT(DISTINCT author), AVG(rating), AVG(price) FROM entries").fetchone())
    print("Price/rating Pearson r:", df.price.corr(df.rating))
    print("Repeated title-years:", df.duplicated(["title", "year"]).sum())
    df.to_json(ROOT / "src/books.json", orient="records", force_ascii=False, indent=2)
