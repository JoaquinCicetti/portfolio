import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

const HIDDEN_UNDER_SEAM = '0px 0px -35% 0px'

export function useStageInView(sectionRef: RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) {
      return
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: HIDDEN_UNDER_SEAM },
    )
    observer.observe(section)
    return () => observer.disconnect()
  }, [sectionRef])

  return inView
}
