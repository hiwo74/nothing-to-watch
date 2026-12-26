import { store } from '@/store'
import { updateUniformsByMode } from '../utils'

import { DEFAULT_VOROFORCE_PRESET, VOROFORCE_MODE } from '../consts'
import type { VoroforceCell } from '../types'
import { updateControlsByMode } from './controls'

export const revealVoroforceContainer = () => {
  // store.getState().container.classList.remove('opacity-0')
  store.setState({
    voroforceMediaPreloaded: true,
  })
}

let afterModeChangeTimeout: NodeJS.Timeout

const handleModeChange = (mode: VOROFORCE_MODE): void => {
  const {
    setMode,
    mode: previousMode,
    geometry,
    preset = DEFAULT_VOROFORCE_PRESET,
    voroforce,
    configUniforms: {
      main: mainUniforms,
      post: postUniforms,
      transitioning: transitioningUniforms,
    },
    config: {
      simulation: { forceStepModeConfigs },
      controls: controlsConfig,
    },
  } = store.getState()

  if (!voroforce?.simulation || !voroforce?.controls) return

  const { simulation, controls } = voroforce

  setMode(mode)

  updateControlsByMode(controls, mode, controlsConfig)
  updateUniformsByMode(
    mainUniforms,
    mode,
    transitioningUniforms,
    previousMode === VOROFORCE_MODE.intro ? undefined : preset,
    voroforce.canvas.dataset.renderer === 'webgpu' && geometry === 'voronoi',
  )
  updateUniformsByMode(postUniforms, mode, transitioningUniforms)

  // when switching modes, temporarily up the neighbor searches in the shader to max supported level (voronoi cell propagation speed limits in shader)
  // updateUniforms(mainUniforms, {
  //   iForcedMaxNeighborLevel: 3,
  // })

  const forceStepConfig = forceStepModeConfigs[mode]
  if (forceStepConfig.parameters.velocityDecayTransitionEnterMode) {
    // when switching from select to preview mode, need to up velocityDecay during the transition (voronoi cell propagation speed limits in shader)
    forceStepConfig.parameters.velocityDecay =
      forceStepConfig.parameters.velocityDecayTransitionEnterMode

    simulation.updateForceStepConfig(forceStepConfig)

    clearTimeout(afterModeChangeTimeout)
    afterModeChangeTimeout = setTimeout(() => {
      // we revert back to default neighbor level as using max is extremely expensive
      // updateUniforms(mainUniforms, {
      //   iForcedMaxNeighborLevel: 0,
      // })

      // revert to default velocityDecay after the transition (voronoi cell propagation speed limits in shader, see above)
      forceStepConfig.parameters.velocityDecay =
        forceStepConfig.parameters.velocityDecayBase
      simulation.updateForceStepConfigParameters(forceStepConfig.parameters)
    }, forceStepConfig.parameters.transitionEnterModeDuration ?? 2000)
  } else {
    simulation.updateForceStepConfig(forceStepConfig)
  }
}
export const handleMode = () => {
  const { voroforce, config } = store.getState()

  if (!voroforce?.loader || !voroforce?.ticker) return

  const { loader, ticker } = voroforce

  if (config.media.enabled && config.media.preload) {
    loader.listenOnce('preloaded', () => {
      // media will be uploaded to gpu on the next tick
      ticker.listenOnce('tick', revealVoroforceContainer)
    })
  } else {
    revealVoroforceContainer()
  }

  if (voroforce.controls) {
    voroforce.controls.listen('selected', (async ({
      cell,
    }: { cell: VoroforceCell }) => {
      const mode = store.getState().mode
      if (mode === VOROFORCE_MODE.intro) return
      const newMode = cell ? VOROFORCE_MODE.select : VOROFORCE_MODE.preview
      if (newMode === mode) return
      handleModeChange(newMode)
    }) as unknown as EventListener)
  }
}
