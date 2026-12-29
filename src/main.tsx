import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  LibraryBig,
  Users,
  LayoutDashboard,
  ChartNoAxesCombined,
  Info,
  Download,
  Globe2,
  Search,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  ArrowUpRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Star,
  CalendarDays,
  Layers,
  Menu,
  X,
  Printer,
  FileSpreadsheet,
  Tags,
  BookMarked,
  Check,
  ExternalLink,
  GitFork,
  MessageSquareText,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/source-serif-4/index.css";
import "./style.css";
import books from "./books.json";
import {
  defaults,
  filter,
  groups,
  distinct,
  mean,
  rank,
  years,
  genres,
  correlation,
  csv,
  type Filters,
  type Group,
  type Entry,
  type Metric,
} from "./data";
import { Chart, axis, colors, grid, tooltip } from "./chart";
import { Cover } from "./covers";

const repo = "https://github.com/djimenezcr07/bookmetrics";
const source =
  "https://www.kaggle.com/datasets/sootersaalu/amazon-top-50-bestselling-books-2009-2019";
const routes = ["overview", "books", "authors", "trends", "about"] as const;
type Page = (typeof routes)[number];
type Detail = { kind: "title" | "author"; name: string };
function getPage(): Page {
  return routes.find((x) => x === location.hash.slice(1)) || "overview";
}
function useDashboard() {
  const [page, navigate] = useState(getPage);
  const [es, language] = useState(() => {
    try {
      return localStorage.getItem("bookmetrics:lang") === "es";
    } catch {
      return false;
    }
  });
  const [f, filters] = useState(defaults);
  const [dialog, open] = useState<"export" | "filters" | Detail | null>(null);
  const [menu, showMenu] = useState(false);
  const t = (en: string, sp: string) => (es ? sp : en);
  const fmt = (v: number, d = 0) =>
    v.toLocaleString(es ? "es-CR" : "en-US", {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  const money = (v: number) => "$" + fmt(v, 2);
  const genre = (g: string) =>
    g === "Fiction" ? t("Fiction", "Ficción") : t("Nonfiction", "No ficción");
  const labels = {
    overview: t("Overview", "Resumen"),
    books: t("Books", "Libros"),
    authors: t("Authors", "Autores"),
    trends: t("Trends", "Tendencias"),
    about: t("Methodology", "Metodología"),
  };
  const title = {
    ...labels,
    overview: t("Amazon Bestsellers", "Más vendidos de Amazon"),
    books: t("Book explorer", "Explorar libros"),
    authors: t("Author rankings", "Ranking de autores"),
    trends: t("Prices & ratings", "Precios y valoraciones"),
  };
  const rows = filter(books, f);
  const period = f.start === f.end ? String(f.start) : f.start + " – " + f.end;
  function patch(changes: Partial<Filters>) {
    filters((prev) => ({ ...prev, ...changes }));
  }
  function toggleLang() {
    language(!es);
    try {
      localStorage.setItem("bookmetrics:lang", es ? "en" : "es");
    } catch {}
  }
  useEffect(() => {
    function change() {
      navigate(getPage());
      showMenu(false);
      open(null);
      window.scrollTo(0, 0);
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") showMenu(false);
    }
    window.addEventListener("hashchange", change);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = es ? "es" : "en";
    document.title = title[page] + " · BookMetrics";
  }, [page, es]);
  return {
    page,
    es,
    t,
    labels,
    title,
    fmt,
    money,
    genre,
    toggleLang,
    menu,
    showMenu,
    f,
    patch,
    filters,
    period,
    rows,
    dialog,
    open,
  };
}
const Context = createContext<ReturnType<typeof useDashboard>>(null!);
const useApp = () => useContext(Context);

function Sidebar() {
  const { labels, page, t, menu, showMenu } = useApp();
  const icons = [LayoutDashboard, LibraryBig, Users, ChartNoAxesCombined, Info];
  return (
    <>
      {menu && (
        <button
          className="shade"
          aria-label={t("Close navigation", "Cerrar navegación")}
          onClick={() => showMenu(false)}
        />
      )}
      <aside className={menu ? "open" : ""}>
        <a className="brand" href="#overview" onClick={() => showMenu(false)}>
          <BookOpen />
          BookMetrics
        </a>
        <nav>
          {routes.map((id, i) => {
            const Icon = icons[i];
            return (
              <a
                key={id}
                className={id === page ? "current" : ""}
                aria-current={id === page ? "page" : undefined}
                href={"#" + id}
                onClick={() => showMenu(false)}
              >
                <Icon />
                {labels[id]}
              </a>
            );
          })}
        </nav>
        <div className="sideBottom">
          <img src="./night.webp" alt="" />
          <a href={repo} target="_blank" rel="noreferrer">
            <GitFork />
            {t("View on GitHub", "Ver en GitHub")}
            <ArrowUpRight />
          </a>
        </div>
      </aside>
    </>
  );
}

function FiltersBar() {
  const { t, f, filters, patch, genre, open, rows, fmt } = useApp();
  const more = f.rating || f.min || f.max !== 105;
  return (
    <div className="filters">
      <label className="search">
        <Search />
        <input
          type="search"
          value={f.query}
          placeholder={t(
            "Search books or authors…",
            "Buscar libros o autores…",
          )}
          aria-label={t("Search books or authors", "Buscar libros o autores")}
          onChange={(e) => patch({ query: e.target.value })}
        />
      </label>
      <div className="select period">
        <CalendarDays />
        <select
          aria-label={t("First year", "Año inicial")}
          value={f.start}
          onChange={(e) =>
            patch({
              start: +e.target.value,
              end: Math.max(f.end, +e.target.value),
            })
          }
        >
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <span>–</span>
        <select
          aria-label={t("Last year", "Año final")}
          value={f.end}
          onChange={(e) =>
            patch({
              end: +e.target.value,
              start: Math.min(f.start, +e.target.value),
            })
          }
        >
          {years.map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        <ChevronDown />
      </div>
      <label className="select">
        <Layers />
        <select
          value={f.genre}
          aria-label={t("Genre", "Género")}
          onChange={(e) => patch({ genre: e.target.value })}
        >
          <option value="">{t("All genres", "Todos los géneros")}</option>
          {genres.map((g) => (
            <option value={g} key={g}>
              {genre(g)}
            </option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <button
        className={"control " + (more ? "applied" : "")}
        onClick={() => open("filters")}
      >
        <SlidersHorizontal />
        {t("Filters", "Filtros")}
        {more ? " •" : ""}
      </button>
      <button
        className="control reset"
        title={t("Reset filters", "Restablecer filtros")}
        aria-label={t("Reset filters", "Restablecer filtros")}
        onClick={() => filters(defaults)}
      >
        <RotateCcw />
      </button>
      {more ? (
        <button
          className="chip"
          onClick={() => patch({ rating: 0, min: 0, max: 105 })}
        >
          $​{f.min} – $​{f.max} · {f.rating}+ ★ <X />
        </button>
      ) : null}
      <span className="sr" role="status">
        {fmt(rows.length)} {t("entries", "apariciones")}
      </span>
    </div>
  );
}

function KPIs() {
  const { t, rows, fmt, money, f } = useApp();
  const cards = [
    {
      label: t("Unique titles", "Títulos únicos"),
      icon: BookMarked,
      metric: (data: Entry[]) => distinct(data, "title"),
      format: (v: number) => fmt(v),
      color: "#147e79",
    },
    {
      label: t("Authors", "Autores"),
      icon: Users,
      metric: (data: Entry[]) => distinct(data, "author"),
      format: (v: number) => fmt(v),
      color: "#5278ae",
    },
    {
      label: t("Avg. rating", "Valoración media"),
      icon: Star,
      metric: (data: Entry[]) => mean(data, "rating"),
      format: (v: number) => fmt(v, 2),
      color: "#ce8016",
    },
    {
      label: t("Avg. price", "Precio medio"),
      icon: Tags,
      metric: (data: Entry[]) => mean(data, "price"),
      format: money,
      color: "#8561ad",
    },
  ];
  const buckets = years
    .filter((y) => y >= f.start && y <= f.end)
    .map((y) => rows.filter((x) => x.year === y));
  return (
    <div className="kpis">
      {cards.map(({ label, icon: Icon, metric, format, color }) => {
        const values = buckets.map((a) => (a.length ? metric(a) : null));
        return (
          <div
            className="panel kpi"
            style={{ "--accent": color } as CSSProperties}
            key={label}
          >
            <div className="klabel">
              <span>
                <Icon />
              </span>
              {label}
            </div>
            <strong>{format(metric(rows))}</strong>
            {values.filter((x) => x != null).length > 1 && (
              <Chart
                height={43}
                label={label + " · " + values.join(", ")}
                option={{
                  grid: { left: 2, right: 2, top: 6, bottom: 2 },
                  xAxis: { type: "category", boundaryGap: false, show: false },
                  yAxis: { type: "value", show: false, scale: true },
                  series: [
                    {
                      type: "line",
                      silent: true,
                      smooth: 0.28,
                      data: values,
                      symbol: "none",
                      lineStyle: { width: 2, color },
                      areaStyle: {
                        color: {
                          type: "linear",
                          x: 0,
                          y: 0,
                          x2: 0,
                          y2: 1,
                          colorStops: [
                            { offset: 0, color: color + "50" },
                            { offset: 1, color: color + "00" },
                          ],
                        },
                      },
                    },
                  ],
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
function Trend() {
  const { rows, t, genre, f, patch, fmt, money } = useApp();
  const [metric, setMetric] = useState<Metric>("price");
  const metrics = {
    price: t("Average price", "Precio medio"),
    rating: t("Average rating", "Valoración media"),
    reviews: t("Average reviews", "Reseñas promedio"),
    count: t("Appearances", "Apariciones"),
  };
  const period = years.filter((y) => y >= f.start && y <= f.end);
  const buckets = period.map((y) => rows.filter((x) => x.year === y));
  const available = genres.filter((g) => rows.some((x) => x.genre === g));
  function label(v: number) {
    return metric === "price" ? money(v) : fmt(v, metric === "rating" ? 2 : 0);
  }
  const series = available.map((g) => {
    const color = colors[genres.indexOf(g)];
    return {
      type: period.length === 1 ? "bar" : "line",
      barMaxWidth: 75,
      name: genre(g),
      smooth: 0.23,
      symbol: "circle",
      symbolSize: 7,
      itemStyle: { color, borderWidth: 1.4, borderColor: "#fff" },
      lineStyle: { width: 2.8, color },
      areaStyle:
        period.length === 1
          ? undefined
          : {
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  { offset: 0, color: color + "44" },
                  { offset: 1, color: color + "03" },
                ],
              },
            },
      data: buckets.map((list) => {
        const items = list.filter((x) => x.genre === g);
        return items.length
          ? mean(items, metric)
          : metric === "count"
            ? 0
            : null;
      }),
    };
  });
  return (
    <section className="panel trend">
      <div className="line">
        <h2>{t("Yearly trends", "Evolución anual")}</h2>
        <label className="select compact">
          <select
            aria-label={t("Trend metric", "Métrica anual")}
            value={metric}
            onChange={(e) => setMetric(e.target.value as Metric)}
          >
            {Object.entries(metrics).map(([id, text]) => (
              <option key={id} value={id}>
                {text}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
      </div>
      <div className="legend">
        {available.map((g) => (
          <button key={g} onClick={() => patch({ genre: f.genre ? "" : g })}>
            <i style={{ background: colors[genres.indexOf(g)] }} />
            {genre(g)}
          </button>
        ))}
      </div>
      <Chart
        label={metrics[metric] + " · " + period.join(", ")}
        onClick={(hit) => patch({ start: +hit.name, end: +hit.name })}
        option={{
          grid,
          tooltip: {
            ...tooltip,
            trigger: "axis",
            valueFormatter: (v: number) => (v == null ? "—" : label(v)),
          },
          xAxis: {
            ...axis,
            type: "category",
            splitLine: { show: false },
            boundaryGap: period.length === 1,
            data: period.map(String),
          },
          yAxis: {
            ...axis,
            type: "value",
            scale: metric === "rating",
            max: metric === "rating" ? 5 : undefined,
            splitNumber: 4,
            minInterval: metric === "count" ? 1 : undefined,
            axisLabel: {
              ...axis.axisLabel,
              formatter: (n: number) =>
                metric === "price"
                  ? "$" + n
                  : n >= 1000
                    ? +(n / 1000).toFixed(1) + "k"
                    : n,
            },
          },
          series,
        }}
      />
    </section>
  );
}
function Genre() {
  const { t, genre, fmt, rows, f, patch } = useApp();
  const list = genres.map((g, i) => ({
    name: genre(g),
    value: rows.filter((x) => x.genre === g).length,
    itemStyle: { color: colors[i] },
  }));
  const choose = (id: number) =>
    patch({ genre: f.genre === genres[id] ? "" : genres[id] });
  return (
    <section className="panel genre">
      <h2>{t("Genre split", "Distribución por género")}</h2>
      <div className="ring">
        <Chart
          label={list.map((x) => x.name + " " + x.value).join(", ")}
          height={198}
          onClick={(e) => choose(e.dataIndex)}
          option={{
            tooltip,
            series: [
              {
                type: "pie",
                radius: ["65%", "86%"],
                label: { show: false },
                emphasis: { scaleSize: 3 },
                itemStyle: {
                  borderWidth: 3,
                  borderColor: "white",
                  borderRadius: 5,
                },
                data: list,
              },
            ],
          }}
        />
        <div className="center">
          <strong>{rows.length}</strong>
          {t("Appearances", "Apariciones")}
        </div>
      </div>
      {list.map((x, i) => (
        <button key={x.name} onClick={() => choose(i)} className="gRow">
          <i style={{ background: colors[i] }} />
          {x.name}
          <span>{x.value}</span>
          <b>{fmt((100 * x.value) / rows.length, 1)}%</b>
        </button>
      ))}
    </section>
  );
}
function Leaders() {
  const { rows, t, fmt, open } = useApp();
  const authors = rank(groups(rows, "author"), "count").slice(0, 6);
  const titles = rank(groups(rows, "title"), "reviews").slice(0, 5);
  return (
    <div className="split lower">
      <section className="panel">
        <div className="line">
          <h2>{t("Most reviewed books", "Libros con más reseñas")}</h2>
          <a href="#books">
            {t("View all", "Ver todos")}
            <ArrowRight />
          </a>
        </div>
        {titles.map((x) => (
          <button
            className="leader"
            key={x.name}
            onClick={() => open({ kind: "title", name: x.name })}
          >
            <Cover title={x.name} />
            <span>
              <b>{x.name}</b>
              <small>{x.items[0].author}</small>
            </span>
            <strong>{fmt(x.reviews)}</strong>
            <MessageSquareText />
          </button>
        ))}
      </section>
      <section className="panel">
        <div className="line">
          <h2>{t("Top authors", "Autores destacados")}</h2>
          <a href="#authors">
            {t("View all", "Ver todos")}
            <ArrowRight />
          </a>
        </div>
        <small>
          {t("Appearances in the Top 50", "Apariciones en el Top 50")}
        </small>
        {authors.map((x) => (
          <button
            key={x.name}
            className="authorBar"
            onClick={() => open({ kind: "author", name: x.name })}
          >
            <span>{x.name}</span>
            <b>{x.count}</b>
            <div>
              <div
                style={{ width: (x.count / authors[0].count) * 100 + "%" }}
              />
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}

function Table({ author }: { author: boolean }) {
  const { rows, t, money, fmt, open, genre } = useApp();
  const [key, sort] = useState<
    "name" | "count" | "titles" | "rating" | "price" | "reviews" | "years"
  >(author ? "count" : "reviews");
  const [asc, setAsc] = useState(false);
  const [offset, move] = useState(0);
  const [pair, choose] = useState<string[]>([]);
  const comparisonYears = years.filter((y) => rows.some((x) => x.year === y));
  const items = rank(groups(rows, author ? "author" : "title"), key, asc);
  const size = 12;
  const fields = [
    ["name", author ? t("Author", "Autor") : t("Book", "Libro")],
    ...(author ? [["titles", t("Titles", "Títulos")]] : []),
    ["count", t("Entries", "Apariciones")],
    ["years", t("Years", "Años")],
    ["rating", t("Avg. rating", "Valoración")],
    ["price", t("Avg. price", "Precio medio")],
    ["reviews", t("Peak reviews", "Máx. reseñas")],
  ] as [typeof key, string][];
  return (
    <section className="panel table">
      <div className="line">
        <h2>
          {items.length}{" "}
          {author ? t("authors", "autores") : t("titles", "títulos")}
        </h2>
        <small>
          {author
            ? t(
                "Select two authors to compare",
                "Selecciona dos autores para comparar",
              )
            : t(
                "Select a title for its history",
                "Elige un título para ver su historial",
              )}
        </small>
      </div>
      {pair.length > 0 && (
        <div className="comparison">
          {pair.map((name) => {
            const row = items.find((x) => x.name === name)!;
            return (
              <div key={name}>
                <button onClick={() => choose(pair.filter((x) => x !== name))}>
                  {name} <X />
                </button>
                {row.titles} {t("titles", "títulos")} · {row.count}{" "}
                {t("entries", "apariciones")} · ★ {fmt(row.rating, 2)} ·{" "}
                {money(row.price)}
              </div>
            );
          })}
        </div>
      )}
      {pair.length === 2 && (
        <Chart
          label={pair.join(" / ")}
          height={184}
          option={{
            grid,
            tooltip: { ...tooltip, trigger: "axis" },
            xAxis: {
              ...axis,
              type: "category",
              data: comparisonYears.map(String),
              splitLine: { show: false },
            },
            yAxis: { ...axis, type: "value", minInterval: 1 },
            series: pair.map((name) => ({
              type: "bar",
              barMaxWidth: 30,
              name,
              itemStyle: { borderRadius: [4, 4, 0, 0] },
              data: comparisonYears.map(
                (y) =>
                  rows.filter((x) => x.author === name && x.year === y).length,
              ),
            })),
          }}
        />
      )}
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {author && <th aria-label={t("Compare", "Comparar")} />}
              {fields.map(([k, label]) => (
                <th
                  key={k}
                  aria-sort={
                    k !== key ? "none" : asc ? "ascending" : "descending"
                  }
                >
                  <button
                    onClick={() => {
                      sort(k);
                      setAsc(k === key ? !asc : k === "name");
                      move(0);
                    }}
                  >
                    {label}
                    {k !== key ? (
                      <ArrowUpDown />
                    ) : asc ? (
                      <ArrowUp />
                    ) : (
                      <ArrowDown />
                    )}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.slice(offset, offset + size).map((x) => (
              <tr key={x.name}>
                {author && (
                  <td>
                    <input
                      type="checkbox"
                      aria-label={x.name}
                      checked={pair.includes(x.name)}
                      disabled={pair.length >= 2 && !pair.includes(x.name)}
                      onChange={(e) =>
                        choose(
                          e.target.checked
                            ? [...pair, x.name]
                            : pair.filter((y) => y !== x.name),
                        )
                      }
                    />
                  </td>
                )}
                <td>
                  <button
                    className="rowName"
                    title={x.name}
                    onClick={() =>
                      open({ name: x.name, kind: author ? "author" : "title" })
                    }
                  >
                    {!author && <Cover title={x.name} />}
                    <span>
                      <b>{x.name}</b>
                      {!author && (
                        <small>
                          {x.items[0].author} · {genre(x.items[0].genre)}
                        </small>
                      )}
                    </span>
                  </button>
                </td>
                {author && <td>{x.titles}</td>}
                <td>{x.count}</td>
                <td>{x.years}</td>
                <td>{fmt(x.rating, 2)}</td>
                <td>{money(x.price)}</td>
                <td>{fmt(x.reviews)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="pager">
        <button
          aria-label={t("Previous", "Anterior")}
          disabled={!offset}
          onClick={() => move(offset - size)}
        >
          <ChevronLeft />
        </button>
        {offset + 1}–{Math.min(offset + size, items.length)} / {items.length}
        <button
          aria-label={t("Next", "Siguiente")}
          disabled={offset + size >= items.length}
          onClick={() => move(offset + size)}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}

function Trends() {
  const { rows, open, t, fmt, money, patch } = useApp();
  const r = correlation(rows);
  const points = genres.map((g) => rows.filter((x) => x.genre === g));
  const bins = [
    [0, 4],
    [5, 9],
    [10, 14],
    [15, 19],
    [20, 29],
    [30, 105],
  ];
  return (
    <>
      <Trend />
      <div className="split lower">
        <section className="panel">
          <h2>{t("Price vs. rating", "Precio y valoración")}</h2>
          <p>
            {t("Pearson correlation", "Correlación de Pearson")}{" "}
            <b>{r === null ? "—" : fmt(r, 3)}</b>
          </p>
          <Chart
            label={t(
              "Price in USD on the horizontal axis and rating on the vertical axis",
              "Precio en dólares en el eje horizontal y valoración en el vertical",
            )}
            onClick={(e) =>
              open({
                kind: "title",
                name: points[e.seriesIndex][e.dataIndex].title,
              })
            }
            option={{
              grid,
              tooltip: {
                ...tooltip,
                formatter: (e: { seriesIndex: number; dataIndex: number }) => {
                  const row = points[e.seriesIndex][e.dataIndex];
                  return (
                    row.title.slice(0, 29) +
                    "\n" +
                    money(row.price) +
                    " · ★ " +
                    fmt(row.rating, 1) +
                    " · " +
                    row.year
                  );
                },
              },
              xAxis: {
                ...axis,
                type: "value",
                axisLabel: { ...axis.axisLabel, formatter: "${value}" },
              },
              yAxis: { ...axis, type: "value", scale: true, max: 5 },
              series: points.map((data) => ({
                type: "scatter",
                symbolSize: 10,
                itemStyle: { opacity: 0.6 },
                data: data.map((x) => [x.price, x.rating]),
              })),
            }}
          />
        </section>
        <section className="panel">
          <h2>{t("Price bands", "Rangos de precio")}</h2>
          <p>
            {t(
              "Choose a bar to filter prices in USD.",
              "Selecciona una barra para filtrar en USD.",
            )}
          </p>
          <Chart
            label={t(
              "Entries per price range",
              "Apariciones por rango de precio",
            )}
            onClick={(e) =>
              patch({ min: bins[e.dataIndex][0], max: bins[e.dataIndex][1] })
            }
            option={{
              grid: { ...grid, left: 40 },
              tooltip,
              xAxis: {
                ...axis,
                type: "category",
                data: bins.map(([a, b]) => (b === 105 ? "30+" : a + "–" + b)),
              },
              yAxis: { ...axis, type: "value", minInterval: 1 },
              series: [
                {
                  type: "bar",
                  itemStyle: { borderRadius: [5, 5, 0, 0] },
                  data: bins.map(
                    ([lo, hi]) =>
                      rows.filter((x) => x.price >= lo && x.price <= hi).length,
                  ),
                },
              ],
            }}
          />
        </section>
      </div>
    </>
  );
}
function About() {
  const { t } = useApp();
  return (
    <section className="panel about">
      <h2>{t("What the numbers mean", "Qué significan las cifras")}</h2>
      <p>
        {t(
          "Sooter Saalu’s Amazon Top 50 dataset covers 2009 to 2019. Each row is one annual list entry. The file has no sales volumes, exact ranking or ISBNs.",
          "El conjunto Top 50 de Amazon de Sooter Saalu cubre de 2009 a 2019. Cada fila representa una aparición en una lista anual. El archivo carece de unidades vendidas, posiciones exactas e ISBN.",
        )}
      </p>
      <h3>{t("Counting titles", "Conteo de títulos")}</h3>
      <p>
        {t(
          "550 appearances correspond to 351 title strings and 248 author names. The Help, Unbroken and The Fault in Our Stars each appear twice in one year. Separate records are retained. Author names follow the file, including spelling variants.",
          "Las 550 apariciones corresponden a 351 títulos y 248 nombres de autor. The Help, Unbroken y The Fault in Our Stars aparecen dos veces en un mismo año. Se conservan ambas filas y las variantes de nombres registradas.",
        )}
      </p>
      <h3>{t("Averages and time", "Promedios y tiempo")}</h3>
      <p>
        {t(
          "Each selected row has equal weight. Prices in USD include zeros. A year refers to list membership. The data cannot establish historical prices or when reviews were written. Peak reviews is the largest recorded count per title or author. Yearly averages describe the books on each list.",
          "Cada fila seleccionada pesa lo mismo. Los precios en USD incluyen ceros. El año indica la lista en la que apareció el título. Los datos no permiten fechar precios ni reseñas. Las reseñas máximas son el mayor conteo registrado por título o autor. Los promedios anuales describen los libros de cada lista.",
        )}
      </p>
      <h3>{t("Sources and reproduction", "Fuentes y reproducción")}</h3>
      <p>
        {t(
          "Illustrative covers from Open Library may represent a different edition. Python, pandas and SQLite validate the snapshot. Filters and charts run in your browser.",
          "Las portadas ilustrativas de Open Library pueden corresponder a otras ediciones. Python, pandas y SQLite validan los datos. Los filtros y gráficos se ejecutan en tu navegador.",
        )}
      </p>
      <a href={source} target="_blank" rel="noreferrer">
        Sooter Saalu · Kaggle · CC0 <ExternalLink />
      </a>
      <a href={repo + "/tree/main/analysis"} target="_blank" rel="noreferrer">
        {t("Explore analysis files", "Explorar archivos del análisis")}{" "}
        <ExternalLink />
      </a>
      <a href="https://openlibrary.org/dev/docs/api/covers">
        Open Library <ExternalLink />
      </a>
    </section>
  );
}
function download(rows: Entry[]) {
  const url = URL.createObjectURL(
    new Blob([csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "bookmetrics.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Popover() {
  const { t, rows, dialog, open, patch, f, fmt, money, genre } = useApp();
  const ref = useRef<HTMLDialogElement>(null);
  const [draft, update] = useState(f);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  const close = () => open(null);
  if (!dialog) return null;
  const items =
    typeof dialog === "object"
      ? rows
          .filter((x) => x[dialog.kind] === dialog.name)
          .sort((a, b) => b.year - a.year)
      : [];
  return (
    <dialog
      ref={ref}
      aria-labelledby="modalTitle"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modal">
        <button
          className="close"
          aria-label={t("Close", "Cerrar")}
          onClick={close}
        >
          <X />
        </button>
        {dialog === "export" ? (
          <>
            <h2 id="modalTitle">
              {t("Export selection", "Exportar selección")}
            </h2>
            <p>
              {rows.length} {t("annual entries", "apariciones anuales")} ·{" "}
              {distinct(rows, "title")} {t("titles", "títulos")}
            </p>
            <button
              className="primary"
              onClick={() => {
                download(rows);
                close();
              }}
            >
              <FileSpreadsheet />
              {t("Download CSV", "Descargar CSV")}
            </button>
            <button
              className="control"
              onClick={() => {
                close();
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => window.print()),
                );
              }}
            >
              <Printer />
              {t("Print report / PDF", "Imprimir informe / PDF")}
            </button>
          </>
        ) : dialog === "filters" ? (
          <>
            <h2 id="modalTitle">{t("More filters", "Más filtros")}</h2>
            {(["min", "max", "rating"] as const).map((k) => (
              <label key={k}>
                {k === "min"
                  ? t("Minimum price", "Precio mínimo")
                  : k === "max"
                    ? t("Maximum price", "Precio máximo")
                    : t("Minimum rating", "Valoración mínima")}
                <b>{k === "rating" ? fmt(draft.rating, 1) : money(draft[k])}</b>
                <input
                  type="range"
                  min={0}
                  max={k === "rating" ? 5 : 105}
                  step={k === "rating" ? 0.1 : 1}
                  value={draft[k]}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    update({
                      ...draft,
                      [k]: v,
                      ...(k === "min"
                        ? { max: Math.max(draft.max, v) }
                        : k === "max"
                          ? { min: Math.min(draft.min, v) }
                          : {}),
                    });
                  }}
                />
              </label>
            ))}
            <button
              className="primary"
              onClick={() => {
                patch(draft);
                close();
              }}
            >
              <Check />
              {t("Apply filters", "Aplicar filtros")} (
              {filter(books, draft).length})
            </button>
          </>
        ) : (
          <>
            <h2 id="modalTitle">{dialog.name}</h2>
            {dialog.kind === "title" && (
              <button
                className="textlink"
                onClick={() => open({ kind: "author", name: items[0].author })}
              >
                {items[0].author}
                <ArrowRight />
              </button>
            )}
            <p>
              {items.length} {t("entries", "apariciones")} ·{" "}
              {distinct(items, "year")} {t("years", "años")} ·{" "}
              {money(mean(items, "price"))} {t("average", "en promedio")}
            </p>
            {items.map((x) => (
              <div className="history" key={x.id}>
                <b>{x.year}</b>
                <div>
                  {dialog.kind === "author" ? (
                    <button
                      onClick={() => open({ kind: "title", name: x.title })}
                    >
                      {x.title}
                    </button>
                  ) : (
                    genre(x.genre)
                  )}
                  <small>
                    ★ {fmt(x.rating, 1)} · {fmt(x.reviews)}{" "}
                    {t("reviews", "reseñas")} · {money(x.price)}
                  </small>
                </div>
              </div>
            ))}
          </>
        )}
      </div>
    </dialog>
  );
}
function Report() {
  const { t, rows, period, f, genre, fmt, money } = useApp();
  const top = rank(groups(rows, "author"), "count")[0];
  const book = rank(groups(rows, "title"), "reviews")[0];
  if (!rows.length) return null;
  return (
    <div className="report">
      <h1>BookMetrics · {period}</h1>
      <p>
        {t("Amazon annual Top 50", "Top 50 anual de Amazon")} ·{" "}
        {f.genre ? genre(f.genre) : t("All genres", "Todos los géneros")} · USD{" "}
        {f.min}–{f.max} · ★ ≥ {f.rating} · {f.query}
      </p>
      <h2>
        {rows.length} {t("appearances", "apariciones")} ·{" "}
        {distinct(rows, "title")} {t("titles", "títulos")} ·{" "}
        {distinct(rows, "author")} {t("authors", "autores")}
      </h2>
      <p>
        {t("Average price", "Precio medio")} {money(mean(rows, "price"))} ·{" "}
        {t("Average rating", "Valoración media")} {fmt(mean(rows, "rating"), 2)}
        /5
      </p>
      <p>
        {t("Most appearances", "Más apariciones")} · {top.name} ({top.count})
      </p>
      <p>
        {t("Peak reviews", "Máximo de reseñas")} · {book.name} (
        {fmt(book.reviews)})
      </p>
      <table>
        <thead>
          <tr>
            {[
              t("Year", "Año"),
              t("Entries", "Apariciones"),
              t("Fiction", "Ficción"),
              t("Nonfiction", "No ficción"),
              "USD",
              t("Rating", "Valoración"),
            ].map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {years.map((y) => {
            const list = rows.filter((x) => x.year === y);
            return list.length ? (
              <tr key={y}>
                <td>{y}</td>
                <td>{list.length}</td>
                {genres.map((g) => (
                  <td key={g}>{list.filter((x) => x.genre === g).length}</td>
                ))}
                <td>{money(mean(list, "price"))}</td>
                <td>{fmt(mean(list, "rating"), 2)}</td>
              </tr>
            ) : null;
          })}
        </tbody>
      </table>
      <p>
        {t(
          "Years refer to annual lists. Prices and reviews are dataset snapshots. Ties are resolved alphabetically.",
          "Los años corresponden a las listas. Precios y reseñas proceden de la captura de datos. Los empates se ordenan alfabéticamente.",
        )}
      </p>
      <small>
        Sooter Saalu · Amazon Top 50 Bestselling Books 2009–2019 · CC0 · Danny
        Jiménez Palma
      </small>
    </div>
  );
}
function App() {
  const state = useDashboard();
  const {
    page,
    t,
    es,
    toggleLang,
    showMenu,
    rows,
    title,
    open,
    filters,
    dialog,
    f,
  } = state;
  return (
    <Context.Provider value={state}>
      <Sidebar />
      <main>
        <div className="wrap">
          <header>
            <button
              className="mobile"
              aria-label={t("Menu", "Menú")}
              onClick={() => showMenu(true)}
            >
              <Menu />
            </button>
            <div>
              <h1>{title[page]}</h1>
              <p>
                {t("Annual Top 50 books", "Top 50 anual de libros")}{" "}
                <span>·</span> 2009–2019
              </p>
            </div>
            <div className="tools">
              <button
                className="control"
                onClick={toggleLang}
                aria-label={es ? "English" : "Español"}
              >
                <Globe2 />
                {es ? "EN" : "ES"}
              </button>
              {page !== "about" && (
                <button
                  className="primary"
                  disabled={!rows.length}
                  onClick={() => open("export")}
                >
                  <Download />
                  {t("Export", "Exportar")}
                </button>
              )}
            </div>
          </header>
          {page === "about" ? (
            <About />
          ) : (
            <>
              <FiltersBar />
              {rows.length ? (
                <>
                  {page === "overview" ? (
                    <>
                      <KPIs />
                      <div className="split">
                        <Trend />
                        <Genre />
                      </div>
                      <Leaders />
                    </>
                  ) : page === "trends" ? (
                    <Trends />
                  ) : (
                    <Table
                      key={page + JSON.stringify(f)}
                      author={page === "authors"}
                    />
                  )}
                </>
              ) : (
                <section className="empty panel">
                  <Search />
                  <h2>{t("No matching books", "Sin coincidencias")}</h2>
                  <button className="primary" onClick={() => filters(defaults)}>
                    {t("Reset filters", "Restablecer filtros")}
                  </button>
                </section>
              )}
            </>
          )}
          <footer>
            BookMetrics ·{" "}
            <a href="https://github.com/djimenezcr07">Danny Jiménez Palma</a>
            <a href={source} target="_blank" rel="noreferrer">
              {t("Data source", "Fuente de datos")} <ArrowUpRight />
            </a>
          </footer>
        </div>
      </main>
      {dialog && <Popover key={JSON.stringify(dialog)} />}
      <Report />
    </Context.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
