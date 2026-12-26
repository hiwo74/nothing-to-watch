import { UAParser } from 'ua-parser-js'
import type { StateCreator } from 'zustand'

import {
  getPersistentSettings,
  updatePersistentSetting,
} from '../utils/settings'
import type {
  ConfigUniforms,
  PerformanceMonitorApi,
  UserConfig,
  VoroforceInstance,
} from '../vf'
import {
  CELL_LIMIT,
  DEFAULT_CELL_LIMIT,
  DEFAULT_VOROFORCE_MODE,
  type Engine,
  type Geometry,
  type VOROFORCE_MODE,
  VOROFORCE_PRESET,
  meshRoundingValue,
} from '../vf/consts'

export interface VoroforceSlice {
  ua: UAParser
  container?: HTMLElement
  setContainer: (container: HTMLElement) => void
  voroforce?: VoroforceInstance
  setVoroforce: (instance: VoroforceInstance) => void
  config?: VoroforceInstance['config']
  setConfig: (instance: VoroforceInstance['config']) => void
  voroforceMediaPreloaded: boolean
  setVoroforceMediaPreloaded: (preloaded: boolean) => void
  mode: VOROFORCE_MODE
  setMode: (mode: VOROFORCE_MODE) => void
  exitSelectMode: () => void
  voroforceDevSceneEnabled: boolean
  setVoroforceDevSceneEnabled: (enabled: boolean) => void
  preset?: VOROFORCE_PRESET
  setPreset: (preset: VOROFORCE_PRESET) => void
  meshRounding: number
  setMeshRounding: (value: number) => void
  engine: Engine
  setEngine: (engine: Engine) => void
  geometry: Geometry
  setGeometry: (geometry: Geometry) => void
  cellLimit?: CELL_LIMIT
  setCellLimit: (cellLimit: CELL_LIMIT) => void
  userConfig: UserConfig
  setUserConfig: (userConfig: UserConfig) => void
  configUniforms: {
    main: ConfigUniforms
    post: ConfigUniforms
    transitioning: ConfigUniforms
  }
  performanceMonitor?: PerformanceMonitorApi
  setPerformanceMonitor: (performanceMonitor: PerformanceMonitorApi) => void
}

export const createEngineSlice: StateCreator<
  VoroforceSlice,
  [],
  [],
  VoroforceSlice
> = (set, get) => {
  const persistentSettings = getPersistentSettings()
  const ua = new UAParser()
  const phone = ua.getDevice().type === 'mobile'

  return {
    ua,
    setContainer: (container: HTMLElement) => set({ container }),
    setVoroforce: (instance: VoroforceInstance) => set({ voroforce: instance }),
    setConfig: (config: VoroforceInstance['config']) => set({ config }),
    voroforceMediaPreloaded: false,
    setVoroforceMediaPreloaded: (voroforceMediaPreloaded: boolean) => {
      set({ voroforceMediaPreloaded })
    },
    mode: DEFAULT_VOROFORCE_MODE,
    setMode: (mode: VOROFORCE_MODE) => set({ mode }),
    exitSelectMode: () => {
      get().voroforce?.controls?.deselectAndPin()
    },
    voroforceDevSceneEnabled: false,
    setVoroforceDevSceneEnabled: (voroforceDevSceneEnabled: boolean) => {
      const voroforce = get().voroforce
      if (voroforce) {
        voroforce.config.display.scene.dev.enabled = voroforceDevSceneEnabled

        if (voroforceDevSceneEnabled) {
          voroforce.display.scene.initDev()
        } else {
          voroforce.display.scene.stopDev()
        }
      }

      set({ voroforceDevSceneEnabled })
    },
    // Phones get larger posters and touch-friendly motion.
    preset: phone ? VOROFORCE_PRESET.mobile : VOROFORCE_PRESET.minimal,
    setPreset: (preset: VOROFORCE_PRESET) => {
      updatePersistentSetting('preset', preset)
      set({ preset })
    },
    engine: persistentSettings.engine ?? 'webgpu',
    setEngine: (engine) => {
      updatePersistentSetting('engine', engine)
      set({ engine })
    },
    geometry: persistentSettings.geometry ?? 'voronoi',
    setGeometry: (geometry) => {
      updatePersistentSetting('geometry', geometry)
      set({ geometry })
    },
    meshRounding: meshRoundingValue(persistentSettings.meshRounding),
    setMeshRounding: (value) => {
      const meshRounding = meshRoundingValue(value)
      updatePersistentSetting('meshRounding', meshRounding)
      set({ meshRounding })
    },
    cellLimit: 
      persistentSettings.cellLimit ??
      (phone ? CELL_LIMIT.phone : DEFAULT_CELL_LIMIT),
    setCellLimit: (cellLimit: CELL_LIMIT) => {
      updatePersistentSetting('cellLimit', cellLimit)
      set({ cellLimit })
    },
    userConfig: persistentSettings.userConfig,
    setUserConfig: (userConfig: UserConfig) => {
      updatePersistentSetting('userConfig', userConfig)
      set({ userConfig })
    },
    configUniforms: {
      main: {} as ConfigUniforms,
      post: {} as ConfigUniforms,
      transitioning: {} as ConfigUniforms,
    },
    setPerformanceMonitor: (performanceMonitor) => {
      set({ performanceMonitor })
    },
  }
}
