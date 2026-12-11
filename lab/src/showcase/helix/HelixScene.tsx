import { Canvas } from '@react-three/fiber'
import { Helix } from './Helix.tsx'
import type { HelixProps } from './Helix.tsx'

const PAPER = '#0e1116'
const CAMERA = { fov: 40, near: 0.05, far: 80, position: [0, 0, 9] as const }

export default function HelixScene(props: HelixProps) {
  return (
    <Canvas
      flat
      camera={CAMERA}
      dpr={[1, 2]}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <color attach="background" args={[PAPER]} />
      <fog attach="fog" args={[PAPER, 8, 16]} />
      <Helix {...props} />
    </Canvas>
  )
}
