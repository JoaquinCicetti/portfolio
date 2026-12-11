import { Canvas } from '@react-three/fiber'
import { Circuit } from '../circuit/Circuit.tsx'
import { Helix } from './Helix.tsx'
import type { HelixProps } from './Helix.tsx'

const PAPER = '#0e1116'
const WANTS_HELIX = new URLSearchParams(location.search).get('scene') === 'helix'
const CAMERA = { fov: 40, near: 0.05, far: 80, position: [0, 0, 9] as const }

interface Props extends HelixProps {
  onReady: () => void
}

export default function HelixScene({ onReady, ...helix }: Props) {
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
      {WANTS_HELIX ? <Helix {...helix} /> : <Circuit {...helix} />}
    </Canvas>
  )
}
