DROP VIEW IF EXISTS annual;
CREATE VIEW annual AS
SELECT year, genre, COUNT(*) AS entries, COUNT(DISTINCT title) AS titles,
       COUNT(DISTINCT author) AS authors, ROUND(AVG(price), 4) AS mean_usd,
       ROUND(AVG(rating), 4) AS mean_rating, ROUND(AVG(reviews), 2) AS mean_reviews
FROM entries GROUP BY year, genre ORDER BY year, genre;

DROP VIEW IF EXISTS author_leaders;
CREATE VIEW author_leaders AS
SELECT author, COUNT(*) AS appearances, COUNT(DISTINCT title) AS titles,
       COUNT(DISTINCT year) AS years, ROUND(AVG(rating), 3) AS mean_rating
FROM entries GROUP BY author ORDER BY appearances DESC, author;

DROP VIEW IF EXISTS title_history;
CREATE VIEW title_history AS
SELECT title, author, genre, COUNT(*) AS appearances, COUNT(DISTINCT year) AS years,
       MIN(year) AS first_year, MAX(year) AS last_year, MAX(reviews) AS peak_reviews
FROM entries GROUP BY title, author, genre ORDER BY years DESC, title;
