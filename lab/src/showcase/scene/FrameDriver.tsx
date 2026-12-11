import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

export function FrameDriver({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate)
  const clock = useThree((state) => state.clock)

  useEffect(() => {
    if (!active) {
      return
    }
    let frame = 0
    const draw = () => {
      invalidate()
      frame = requestAnimationFrame(draw)
    }
    const forgetThePause = () => clock.getDelta()

    forgetThePause()
    draw()
    return () => cancelAnimationFrame(frame)
  }, [active, invalidate, clock])

  return null
}
