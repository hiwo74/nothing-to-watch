export enum VOROFORCE_MODE {
  preview = 0,
  select = 1,
  intro = 2,
}

export const DEFAULT_VOROFORCE_MODE: VOROFORCE_MODE = VOROFORCE_MODE.preview

export enum VOROFORCE_PRESET {
  mobile = 'mobile',
  minimal = 'minimal',
  contours = 'contours',
  depth = 'depth',
  chaos = 'chaos',
}

export const DEFAULT_VOROFORCE_PRESET: VOROFORCE_PRESET =
  VOROFORCE_PRESET.minimal

export type Engine = 'webgpu' | 'webgl'
export type Geometry = 'voronoi' | 'mesh'

export const DEFAULT_MESH_ROUNDING = 100
export const MAX_MESH_ROUNDING = 200

export function meshRoundingValue(
  input: string | number | null | undefined,
  fallback = DEFAULT_MESH_ROUNDING,
) {
  const value =
    typeof input === 'string' && input.trim() ? Number(input) : input
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MAX_MESH_ROUNDING
    ? value
    : fallback
}

export function supportsMesh(preset?: VOROFORCE_PRESET) {
  return (
    preset === VOROFORCE_PRESET.minimal || preset === VOROFORCE_PRESET.depth
  )
}

export enum CELL_LIMIT {
  phone = 10000,
  lg = 100000,
  xl = 200000,
  xxl = 500000,
}

export const DEFAULT_CELL_LIMIT = CELL_LIMIT.lg

export const CELL_LIMIT_ITEMS = [
  CELL_LIMIT.lg,
  CELL_LIMIT.xl,
  CELL_LIMIT.xxl,
].map((value) => ({ value, label: `${value / 1000}k` }))

