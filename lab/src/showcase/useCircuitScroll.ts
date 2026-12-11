import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { clamp01 } from './motion.ts'

function travelOf(section: HTMLElement) {
  return section.offsetHeight - window.innerHeight
}

export function useCircuitScroll(
  sectionRef: RefObject<HTMLElement | null>,
  count: number,
) {
  const progress = useRef(0)
  const [focused, setFocused] = useState(0)
  const lastIndex = Math.max(count - 1, 0)

  useEffect(() => {
    function measure() {
      const section = sectionRef.current
      if (!section) {
        return
      }
      const travel = travelOf(section)
      const scrolled = -section.getBoundingClientRect().top
      const ratio = travel > 0 ? scrolled / travel : 0
      progress.current = clamp01(ratio)
      setFocused(Math.round(progress.current * lastIndex))
    }

    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [sectionRef, lastIndex])

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior) => {
      const section = sectionRef.current
      if (!section) {
        return
      }
      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const share = lastIndex > 0 ? index / lastIndex : 0
      const top = sectionTop + travelOf(section) * share
      window.scrollTo({ top, behavior })
    },
    [sectionRef, lastIndex],
  )

  return { progress, focused, scrollToIndex }
}
