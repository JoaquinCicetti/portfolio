import { useLayoutEffect, useState } from 'react'
import type { RefObject } from 'react'
import type { Size } from '@react-three/fiber'

export function useElementSize(target: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<Size | null>(null)

  useLayoutEffect(() => {
    const element = target.current
    if (!element) {
      return
    }
    const measure = () => {
      const box = element.getBoundingClientRect()
      const isLaidOut = box.width > 0 && box.height > 0
      if (!isLaidOut) {
        return
      }
      setSize({ width: box.width, height: box.height, top: box.top, left: box.left })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [target])

  return size
}
