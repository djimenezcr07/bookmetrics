# BookMetrics

[Abrir el dashboard](https://djimenezcr07.github.io/bookmetrics/) · [English](README.md) · [Cuaderno de análisis](analysis/BookMetrics.ipynb) · [SQL](analysis/views.sql)

¿Qué autores regresan al Top 50 de Amazon y con cuántos libros lo consiguen? Explora 550 apariciones en las 11 listas anuales de 2009 a 2019. Pulsa **ES** para ver la interfaz en español.

[![BookMetrics con precios, géneros, autores y libros](docs/dashboard.webp)](https://djimenezcr07.github.io/bookmetrics/)

## Tres recorridos

1. En **Autores**, marca a Jeff Kinney y Gary Chapman. Kinney aparece 12 veces con 12 títulos. Chapman aparece 11 veces con tres. Selecciona un nombre para ver cada registro.
2. En **Libros**, ordena por **Años**. La sexta edición del manual de publicaciones de la APA figura en diez años distintos. Ordena por **Máx. reseñas** y encontrarás *Where the Crawdads Sing* con 87.841 reseñas registradas.
3. En **Tendencias**, pulsa una barra de precio para filtrar el gráfico de dispersión. La correlación de Pearson entre precio y valoración es −0,133 para el conjunto completo. La relación lineal es débil.

Los filtros se conservan al navegar. **Exportar** permite descargar las apariciones seleccionadas en CSV o imprimir un resumen ejecutivo. Elige Guardar como PDF en la ventana de impresión.

## Método

[CSV original](data/bestsellers%20with%20categories.csv) → [validación con Python y pandas](analysis/prepare.py) → [vistas de SQLite](analysis/views.sql) y [datos para la web](src/books.json) → [React y TypeScript](src/main.tsx) con Apache ECharts.

- Hay 351 títulos y 248 nombres de autor tras normalizar los caracteres. Tres combinaciones de título y año tienen dos filas distintas. Se conservan ambas apariciones y el año se cuenta una vez para medir permanencia.
- Los promedios dan el mismo peso a cada fila e incluyen precios de cero. En los rankings usamos el número máximo de reseñas registrado para evitar sumar conteos repetidos. El año corresponde a la lista. El archivo carece de precios fechados, fechas de reseñas, posiciones exactas y unidades vendidas.
- [Resumen anual](analysis/annual.csv) · [Autores](analysis/author_leaders.csv) · [Historial de títulos](analysis/title_history.csv). La no ficción ocupa 310 puestos y la ficción 240. En 2014 la ficción lidera con 29.
- El [cuaderno](analysis/BookMetrics.ipynb) compara una regresión logística con la tasa histórica de reaparición en seis años de prueba. Excluye los precios, las reseñas y las valoraciones como variables predictoras por desconocerse sus fechas de captura.

## Reproducción

Usa Python 3.11 en un entorno virtual y Node.js 24. Ejecuta desde la raíz del proyecto.

```sh
python -m pip install -r analysis/requirements.txt
python analysis/prepare.py
npm ci
npm test
npm run build
npm run dev
```

El script genera una base local SQLite, tres resúmenes CSV y los datos JSON. Para ejecutar el cuaderno instala `analysis/requirements-notebook.txt` y usa `jupyter lab analysis/BookMetrics.ipynb`. [GitHub Actions](.github/workflows/pages.yml) regenera los datos, verifica las métricas, compila y publica la aplicación.

## Créditos

[Sooter Saalu · Amazon Top 50 Bestselling Books 2009–2019](https://www.kaggle.com/datasets/sootersaalu/amazon-top-50-bestselling-books-2009-2019) · CC0. Algunas portadas de [Open Library](https://openlibrary.org/dev/docs/api/covers) ilustran los títulos y pueden corresponder a otras ediciones. Si falla una imagen, se muestra una inicial. Ilustración lateral original generada con ImageGen.

[Danny Jiménez Palma](https://github.com/djimenezcr07) · Heredia, Costa Rica
