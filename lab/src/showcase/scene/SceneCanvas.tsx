import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { createRoot, events } from '@react-three/fiber'
import type { Frameloop, ReconcilerRoot, RootState } from '@react-three/fiber'
import { ErrorRelay } from './ErrorRelay.tsx'
import { registerSceneElements } from './sceneElements.ts'
import { useElementSize } from './useElementSize.ts'

registerSceneElements()

const CAMERA = { fov: 40, near: 0.05, far: 80, position: [0, 0, 9] as const }
const PIXEL_RATIO: [min: number, max: number] = [1, 2]
const FILL: CSSProperties = {
  position: 'absolute',
  inset: 0,
  overflow: 'hidden',
  touchAction: 'pan-y',
}

interface Props {
  frameloop: Frameloop
  children: ReactNode
}

export function SceneCanvas({ frameloop, children }: Props) {
  const container = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const root = useRef<ReconcilerRoot<HTMLCanvasElement> | null>(null)
  const size = useElementSize(container)
  const [failure, setFailure] = useState<{ error: unknown } | null>(null)

  if (failure) {
    throw failure.error
  }

  useLayoutEffect(() => {
    const element = canvas.current
    if (!size || !element) {
      return
    }
    root.current ??= createRoot(element)
    const current = root.current
    const fail = (error: unknown) => setFailure({ error })
    const listenOnContainer = (state: RootState) => {
      state.events.connect?.(container.current)
    }
    const drawChildren = () => {
      const wasUnmounted = root.current !== current
      if (wasUnmounted) {
        return
      }
      current.render(<ErrorRelay onError={fail}>{children}</ErrorRelay>)
    }
    const configured = current.configure({
      flat: true,
      camera: CAMERA,
      dpr: PIXEL_RATIO,
      frameloop,
      size,
      events,
      onCreated: listenOnContainer,
    })
    configured.then(drawChildren, fail)
  })

  useEffect(() => {
    return () => {
      root.current?.unmount()
      root.current = null
    }
  }, [])

  return (
    <div ref={container} style={FILL}>
      <canvas ref={canvas} style={{ display: 'block' }} />
    </div>
  )
}
