import { Grid3x3Icon } from 'lucide-react'
import { CELL_LIMIT, CELL_LIMIT_ITEMS } from '../../../vf/consts'
import { Selector } from '../selector'

export function CellLimitSelector({
  value,
  onValueChange,
  max,
  phone,
}: {
  value: CELL_LIMIT
  onValueChange: (value: CELL_LIMIT) => void
  max: CELL_LIMIT
  phone: boolean
}) {
  const items = phone
    ? [{ value: CELL_LIMIT.phone, label: '10k' }, ...CELL_LIMIT_ITEMS]
    : CELL_LIMIT_ITEMS
  return (
    <div className='flex items-center gap-4'>
      <div className='flex items-center gap-2 font-semibold text-xl text-zinc-900 dark:text-white'>
        <Grid3x3Icon className='h-5 w-5 text-zinc-900 dark:text-white' />
        Films
      </div>
      <Selector
        className='grow flex-row gap-2'
        itemClassName='flex items-center justify-center rounded-lg px-1 py-1 text-center text-sm leading-none md:text-xs xl:text-sm'
        value={String(value)}
        onValueChange={(next) => onValueChange(Number(next))}
        items={items.map((item) => ({
          label: item.label,
          value: String(item.value),
          disabled: item.value > max,
          disabledReason: 'Needs a browser and graphics card with WebGPU',
        }))}
      />
    </div>
  )
}
