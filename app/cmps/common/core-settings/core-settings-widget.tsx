import { useState } from 'react'

import { useShallowState } from '../../../store'
import { CELL_LIMIT, DEFAULT_CELL_LIMIT } from '../../../vf/consts'
import { reload } from '../../../utils/misc'
import { Button } from '../../ui/button'
import { CellLimitSelector } from './cell-limit-selector'

export function CoreSettingsWidget() {
  const { storeCellLimit, setCellLimit, gpu } = useShallowState((state) => ({
    storeCellLimit: state.cellLimit ?? DEFAULT_CELL_LIMIT,
    setCellLimit: state.setCellLimit,
    gpu: state.voroforce?.canvas.dataset.renderer === 'webgpu',
  }))
  const [cellLimit, setChosen] = useState(storeCellLimit)

  return (
    <div className='flex flex-col gap-4'>
      <CellLimitSelector
        // The WebGL fallback is too slow for more than the smallest grid.
        max={gpu ? CELL_LIMIT.xxl : CELL_LIMIT.lg}
        value={cellLimit}
        onValueChange={setChosen}
      />
      {cellLimit !== storeCellLimit && (
        <Button
          size='lg'
          className='w-full cursor-pointer text-lg'
          onClick={() => {
            setCellLimit(cellLimit)
            reload()
          }}
        >
          Apply
        </Button>
      )}
    </div>
  )
}
