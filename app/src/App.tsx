import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import EventPicker from './components/EventPicker'
import { currentEvent, eventFromUrl, type EventId, type SiteEvent } from './data/events'
import { useAppHeight } from './lib/hooks'

const experiences: Record<EventId, React.LazyExoticComponent<React.ComponentType>> = {
  birthday: lazy(() => import('./events/BirthdayExperience')),
  christmas: lazy(() => import('./events/ChristmasExperience')),
  newyear: lazy(() => import('./events/NewYearExperience')),
}

export default function App() {
  useAppHeight()

  const [event, setEvent] = useState<SiteEvent>(() => eventFromUrl() ?? currentEvent())
  /** Once someone picks an event (or follows a direct link), the calendar stops deciding. */
  const chosen = useRef(eventFromUrl() !== undefined)

  /* A tab left open past midnight moves on to the new event when it is looked at again. */
  useEffect(() => {
    const onVisible = () => {
      if (!document.hidden && !chosen.current) setEvent(currentEvent())
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [])

  useEffect(() => {
    document.title = event.pageTitle
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', event.themeColor)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [event])

  const pick = useCallback((next: SiteEvent) => {
    chosen.current = true
    setEvent(next)
  }, [])

  const Experience = experiences[event.id]

  return (
    <>
      <EventPicker selected={event} onPick={pick} />
      <Suspense
        fallback={<div className="h-app w-full" style={{ background: event.themeColor }} />}
      >
        <Experience key={event.id} />
      </Suspense>
    </>
  )
}
