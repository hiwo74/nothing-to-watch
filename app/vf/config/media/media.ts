import config from '../../../config'

const FILMS_PER_BATCH = 216
const FILM_COUNT = 241 * FILMS_PER_BATCH
const posterPaths = new Map<number, Promise<(string | undefined)[]>>()

const loadPosterPaths = async (batch: number) => {
  const response = await fetch(
    `${import.meta.env.BASE_URL}json/${batch}.json`,
  )
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const films: { poster_path?: string }[] = await response.json()
  return films.map((film) => film.poster_path)
}

// The sharpest posters come straight from TMDB instead of a local copy.
const getPosterUrl = async (id: number, baseUrl: string) => {
  const batch = Math.floor(id / FILMS_PER_BATCH)
  let paths = posterPaths.get(batch)
  if (!paths) {
    paths = loadPosterPaths(batch)
    posterPaths.set(batch, paths)
    paths.catch(() => posterPaths.delete(batch))
  }
  const path = (await paths)[id % FILMS_PER_BATCH]
  return path ? baseUrl + path : undefined
}

const mediaConfig = {
  enabled: true,
  baseUrl: `${import.meta.env.BASE_URL}media`,
  preload: 'first', // 'v0', 'first' or false
  compressionFormat: 'dds', // or 'ktx'
  versions: [
    {
      cols: 512,
      rows: 104,
      width: 2048,
      height: 624,
      layers: 1,
      layerSrcFormat: '/low/{EXT}/{INDEX}.{EXT}',
      type: 'compressed-grid',
    },
    {
      cols: 90,
      rows: 60,
      width: 1980,
      height: 1980,
      layers: 10,
      layerSrcFormat: '/mid/{EXT}/{INDEX}.{EXT}',
      type: 'compressed-grid',
    },
    {
      cols: 18,
      rows: 12,
      width: 1980,
      height: 1980,
      layers: 241,
      layerSrcFormat: '/high/{EXT}/{INDEX}.{EXT}',
      type: 'compressed-grid',
    },
  ],
}

export default mediaConfig

export const uncompressedSingleMediaVersionConfig = {
  cols: 1,
  rows: 1,
  virtualCols: 9,
  virtualRows: 6,
  tileWidth: 220,
  tileHeight: 330,
  width: 1980,
  height: 1980,

  layers: FILM_COUNT,
  virtualLayers: 50,
  layerIndexStart: 0,
  layerSrcFormat: (id: number) => getPosterUrl(id, config.tilePosterBaseUrl),
  type: 'uncompressed-single',
}

// The WebGL cache holds 54 posters here instead of 2700, about 60 MB.
export const phoneMediaConfig = {
  ...mediaConfig,
  compressionFormat: 'ktx',
  versions: [
    ...mediaConfig.versions,
    {
      ...uncompressedSingleMediaVersionConfig,
      virtualCols: 3,
      virtualRows: 3,
      tileWidth: 440,
      tileHeight: 660,
      width: 1320,
      height: 1980,
      virtualLayers: 6,
      layerSrcFormat: (id: number) =>
        getPosterUrl(id, config.phoneTilePosterBaseUrl),
    },
  ],
}

export const mediaConfigWithUncompressedSingleVersion = {
  ...mediaConfig,
  versions: [
    ...mediaConfig.versions,
    uncompressedSingleMediaVersionConfig,
  ],
}
