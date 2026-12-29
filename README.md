# BookMetrics

[Open the dashboard](https://djimenezcr07.github.io/bookmetrics/) · [Español](README.es.md) · [Analysis notebook](analysis/BookMetrics.ipynb) · [SQL](analysis/views.sql)

Which authors appear regularly on Amazon's annual Top 50, and how many different books take them there? Explore 550 appearances across 11 lists from 2009 through 2019. No sign-in required.

[![BookMetrics dashboard showing prices by year, genre share, leading titles and authors](docs/dashboard.webp)](https://djimenezcr07.github.io/bookmetrics/)

## Try three comparisons

1. Open **Authors** and select Jeff Kinney and Gary Chapman. Kinney appears 12 times with 12 titles, Chapman 11 times with three. Compare their yearly profiles, then open a name for the individual records.
2. Open **Books** and sort by **Years**. The sixth edition of the APA publication manual appears in ten different years. Sort by **Peak reviews** to find *Where the Crawdads Sing* with 87,841 recorded reviews.
3. Open **Trends** and click a price band. See how the price–rating scatter changes and reset the filters. Across all rows Pearson’s r is −0.133, a weak linear association in this sample.

The search, year, genre, price and rating filters carry across views. **Export** downloads the selected source entries as CSV or opens a printable executive summary. Choose Save as PDF in the print dialog.

## Method

[Raw CSV](data/bestsellers%20with%20categories.csv) → [Python / pandas validation](analysis/prepare.py) → [SQLite views](analysis/views.sql) and [browser snapshot](src/books.json) → [React and TypeScript](src/main.tsx) with Apache ECharts.

- The 550 entries comprise 351 title strings and 248 author names. Preserve the original spellings after Unicode normalization. Three title-year pairs each have two distinct rows. **Years** counts each year once. **Entries** keeps both observations.
- Each row has equal weight in averages, including zero prices. Review counts can recur across lists. Use the maximum recorded count for rankings. The year describes list membership. The source lacks dated prices, review events, exact ranks and sales volumes.
- [Annual breakdown](analysis/annual.csv) · [Author leaderboard](analysis/author_leaders.csv) · [Title histories](analysis/title_history.csv). Nonfiction occupies 310 positions and fiction 240. Fiction leads in 2014 with 29 positions.
- The [notebook](analysis/BookMetrics.ipynb) also tests a logistic model on six future-year cohorts against a historical return-rate baseline. Its predictors exclude snapshot ratings, reviews and prices.

## Reproduce

Use Python 3.11 in a virtual environment and Node.js 24. Run from the repository root.

```sh
python -m pip install -r analysis/requirements.txt
python analysis/prepare.py
npm ci
npm test
npm run build
npm run dev
```

The Python step creates a local SQLite database and regenerates the CSV summaries and JSON. To run the optional notebook, install `analysis/requirements-notebook.txt` and run `jupyter lab analysis/BookMetrics.ipynb`. [GitHub Actions](.github/workflows/pages.yml) checks the regenerated data against version control, tests the metrics, builds the application and publishes to Pages.

## Credits

[Sooter Saalu · Amazon Top 50 Bestselling Books 2009–2019](https://www.kaggle.com/datasets/sootersaalu/amazon-top-50-bestselling-books-2009-2019) · CC0. Selected covers via [Open Library](https://openlibrary.org/dev/docs/api/covers) illustrate titles and may depict other editions. The dashboard works with letter placeholders if covers are unavailable. Original sidebar illustration generated with ImageGen.

[Danny Jiménez Palma](https://github.com/djimenezcr07) · Heredia, Costa Rica
