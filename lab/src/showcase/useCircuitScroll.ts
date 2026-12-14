import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { clamp01 } from './motion.ts'

type ElementRef = RefObject<HTMLElement | null>

interface CircuitScrollOptions {
  sectionRef: ElementRef
  stageRef: ElementRef
  count: number
  step: number
}

function travelOf(section: HTMLElement, stage: HTMLElement) {
  return section.offsetHeight - stage.offsetHeight
}

export function useCircuitScroll(options: CircuitScrollOptions) {
  const { sectionRef, stageRef, count, step } = options
  const progress = useRef(0)
  const [focused, setFocused] = useState(0)
  const lastIndex = Math.max(count - 1, 0)

  useEffect(() => {
    function measure() {
      const section = sectionRef.current
      const stage = stageRef.current
      if (!section || !stage) {
        return
      }
      const travel = travelOf(section, stage)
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
  }, [sectionRef, stageRef, lastIndex, step])

  const scrollToIndex = useCallback(
    (index: number, behavior: ScrollBehavior) => {
      const section = sectionRef.current
      const stage = stageRef.current
      if (!section || !stage) {
        return
      }
      const sectionTop = section.getBoundingClientRect().top + window.scrollY
      const share = lastIndex > 0 ? index / lastIndex : 0
      const top = sectionTop + travelOf(section, stage) * share
      window.scrollTo({ top, behavior })
    },
    [sectionRef, stageRef, lastIndex],
  )

  return { progress, focused, scrollToIndex }
}
