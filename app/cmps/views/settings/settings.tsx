import { useShallowState } from '@/store'
import { useEffect, useState } from 'react'
import { CoreSettingsWidget } from '../../common/core-settings/core-settings-widget'
import { SettingsSwitch } from '../../common/core-settings/settings-switch'
import { Button } from '../../ui/button'

export const Settings = () => {
  const { setOpen } = useShallowState((state) => ({
    setOpen: state.setSettingsOpen,
  }))

  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const sync = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  return (
    <>
      <header className='flex h-9 shrink-0 items-center justify-center'>
        <div className='h-1 w-14 rounded-full bg-foreground/30' />
      </header>
      <div
        data-vaul-no-drag
        className='flex w-full cursor-default flex-col gap-5 bg-background/60 p-4 md:px-6'
      >
        <CoreSettingsWidget />
        <SettingsSwitch
          label='Fullscreen'
          description='Expand the gallery to fill your screen.'
          className='max-md:hidden'
          id='fullscreen'
          checked={fullscreen}
          onCheckedChange={(checked) => {
            const change = checked
              ? document.documentElement.requestFullscreen()
              : document.exitFullscreen()
            change.catch((error) => console.warn('Fullscreen failed', error))
          }}
        />
      </div>
      <footer className='flex w-full shrink-0 flex-row justify-between gap-3 p-4 md:px-6'>
        <Button variant='outline' onClick={() => setOpen(false)}>
          Close
        </Button>
      </footer>
      <p className='px-4 pb-4 text-muted-foreground text-xxs md:px-6'>
        Film data:{' '}
        <a
          href='https://www.kaggle.com/datasets/asaniczka/tmdb-movies-dataset-2023-930k-movies/data'
          target='_blank'
          rel='noreferrer'
          className='underline'
        >
          TMDB Movies Dataset
        </a>{' '}
        (ODC-By). Based on{' '}
        <a
          href='https://github.com/gnovotny/nothing-to-watch'
          target='_blank'
          rel='noreferrer'
          className='underline'
        >
          nothing-to-watch
        </a>
        .
      </p>
    </>
  )
}
