import { useEffect, useState } from 'react'
import { useShallowState } from '../../store'
import { cn } from '../../utils/tw'
import { FadeTransition } from '../common/fade-transition'

const SETTLE_MS = 600

// Hides the grid while posters load or a resize settles, then fades out.
export const Cover = () => {
  const loaded = useShallowState((state) => state.voroforceMediaPreloaded)
  const [settling, setSettling] = useState(true)

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>
    const settle = () => {
      setSettling(true)
      clearTimeout(timeout)
      timeout = setTimeout(() => setSettling(false), SETTLE_MS)
    }
    settle()
    window.addEventListener('resize', settle)
    return () => {
      clearTimeout(timeout)
      window.removeEventListener('resize', settle)
    }
  }, [])

  const visible = settling || !loaded
  return (
    <FadeTransition
      className={cn('fixed inset-0 z-60 bg-background duration-700', {
        '!duration-0': visible,
      })}
      visible={visible}
      transitionOptions={{
        initialEntered: true,
        timeout: visible ? 0 : 700,
      }}
    >
      {null}
    </FadeTransition>
  )
}
