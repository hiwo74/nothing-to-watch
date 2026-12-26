import { useEffect, useState } from 'react'
import { selectAnyModalOpen, store, useShallowState } from '../../../store'
import { VOROFORCE_MODE } from '../../../vf/consts'
import { lighterCellLimit } from '../../../vf/utils/performance-monitor'
import { Button } from '../../ui/button'

export const LowFpsAlert = () => {
  const { monitor, count, ready, preview } = useShallowState(
    (state) => ({
      monitor: state.performanceMonitor,
      count: state.voroforce?.cells.length,
      ready:
        state.voroforceMediaPreloaded &&
        state.mode !== VOROFORCE_MODE.intro &&
        !selectAnyModalOpen(state),
      preview: state.mode === VOROFORCE_MODE.preview,
    }),
  )
  const suggestion = count ? lighterCellLimit(count) : undefined
  const [fps, setFps] = useState<number>()
  const [dismissed, setDismissed] = useState(false)
  const listening = ready && !!suggestion && !dismissed && !fps
  useEffect(() => {
    if (listening) return monitor?.subscribe(setFps)
  }, [monitor, listening])

  if (!fps || !suggestion || dismissed || !ready || !preview) return null

  const apply = () => {
    store.getState().setCellLimit(suggestion)
    window.location.reload()
  }

  return (
    <aside
      aria-label='Performance suggestion'
      className='pointer-events-auto fixed bottom-4 left-4 z-20 max-w-[calc(100vw-2rem)] rounded-xl border bg-background/95 p-4 text-sm shadow-lg'
    >
      <output>
        Averaging {fps} FPS. Try a lighter setting for smoother motion.
      </output>
      <div className='mt-3 flex flex-wrap gap-2'>
        <Button size='sm' onClick={apply}>
          {`Use ${suggestion.toLocaleString('en-US')} films`}
        </Button>
        <Button size='sm' variant='ghost' onClick={() => setDismissed(true)}>
          Keep current settings
        </Button>
      </div>
    </aside>
  )
}
