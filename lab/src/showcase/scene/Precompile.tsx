import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'

interface Props {
  compiled: boolean
  onCompiled: () => void
  onFirstFrame: () => void
}

export function Precompile({ compiled, onCompiled, onFirstFrame }: Props) {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const camera = useThree((state) => state.camera)
  const invalidate = useThree((state) => state.invalidate)

  useEffect(() => {
    let cancelled = false
    const announce = () => {
      if (!cancelled) {
        onCompiled()
      }
    }
    gl.compileAsync(scene, camera).then(announce, announce)
    return () => {
      cancelled = true
    }
  }, [gl, scene, camera, onCompiled])

  useEffect(() => {
    if (!compiled) {
      return
    }
    invalidate()
    const frame = requestAnimationFrame(onFirstFrame)
    return () => cancelAnimationFrame(frame)
  }, [compiled, invalidate, onFirstFrame])

  return null
}
