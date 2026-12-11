import { Canvas } from '@react-three/fiber'
import { Circuit } from '../circuit/Circuit.tsx'
import type { CircuitProps } from '../circuit/Circuit.tsx'

const PAPER = '#0e1116'
const CAMERA = { fov: 40, near: 0.05, far: 80, position: [0, 0, 9] as const }

interface Props extends CircuitProps {
  onReady: () => void
}

export default function CircuitScene({ onReady, ...circuit }: Props) {
  function afterFirstFrame() {
    requestAnimationFrame(onReady)
  }

  return (
    <Canvas
      flat
      camera={CAMERA}
      dpr={[1, 2]}
      onCreated={afterFirstFrame}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <color attach="background" args={[PAPER]} />
      <fog attach="fog" args={[PAPER, 8, 16]} />
      <Circuit {...circuit} />
    </Canvas>
  )
}
