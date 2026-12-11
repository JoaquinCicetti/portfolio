import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { REDUCED_MOTION } from './motion.ts'

const NUDGE = 0.12
const ALIGNED = 0.01
const SETTLE_MS = 140

type ScrollToIndex = (index: number, behavior: ScrollBehavior) => void

function positionIn(section: HTMLElement, count: number) {
  const travel = section.offsetHeight - window.innerHeight
  const scrolled = -section.getBoundingClientRect().top
  if (travel <= 0 || scrolled < 0 || scrolled > travel) {
    return null
  }
  return (scrolled / travel) * (count - 1)
}

function stepFrom(anchor: number, position: number) {
  const moved = position - anchor
  if (moved > NUDGE) {
    return Math.ceil(position)
  }
  if (moved < -NUDGE) {
    return Math.floor(position)
  }
  return anchor
}

export function useScrollSteps(
  sectionRef: RefObject<HTMLElement | null>,
  count: number,
  scrollToIndex: ScrollToIndex,
) {
  const anchor = useRef(0)

  useEffect(() => {
    let timer = 0

    function settle() {
      const section = sectionRef.current
      const position = section ? positionIn(section, count) : null
      if (position === null) {
        return
      }
      const nearest = Math.round(position)
      if (Math.abs(position - nearest) < ALIGNED) {
        anchor.current = nearest
        return
      }
      const step = stepFrom(anchor.current, position)
      scrollToIndex(step, REDUCED_MOTION ? 'instant' : 'smooth')
    }

    function onScroll() {
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, SETTLE_MS)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [sectionRef, count, scrollToIndex])
}
