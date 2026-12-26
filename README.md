# There's nothing to watch (minimal)

A simplified copy of [nothing-to-watch](https://github.com/gnovotny/nothing-to-watch).
Same gallery, colours and motion, with grids of 100k, 200k or 500k posters.

## Run

```sh
npm install
npm run dev     # http://localhost:3000
```

The film details and posters are in `public/`. `npm run films` downloads any that are missing.
Every push to `main` publishes the site to GitHub Pages.

## Good to know

- The collection has 52,056 different films. Larger grids repeat it.
- The sharp version of a focused poster loads from TMDB, so it needs internet.
- 200k and 500k need WebGPU. Phones start with a lighter 10k grid.

## Licences

Code is MIT. Shaders are CC BY-NC-SA 3.0, so this can't be used commercially.
Film data is ODC-By 1.0, from Kaggle's
[TMDB Movies Dataset](https://www.kaggle.com/datasets/asaniczka/tmdb-movies-dataset-2023-930k-movies/data).
See [LICENSE](LICENSE).
