import { useCallback, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Circuit } from '../circuit/Circuit.tsx'
import type { CircuitProps } from '../circuit/Circuit.tsx'
import { silenceFiberClockWarning } from './fiberClockWarning.ts'
import { FrameDriver } from './FrameDriver.tsx'
import { Precompile } from './Precompile.tsx'

silenceFiberClockWarning()

const PAPER = '#0e1116'
const CAMERA = { fov: 40, near: 0.05, far: 80, position: [0, 0, 9] as const }

interface Props extends CircuitProps {
  active: boolean
  onReady: () => void
}

export default function CircuitScene({ active, onReady, ...circuit }: Props) {
  const [compiled, setCompiled] = useState(false)
  const markCompiled = useCallback(() => setCompiled(true), [])

  return (
    <Canvas
      flat
      camera={CAMERA}
      dpr={[1, 2]}
      frameloop={compiled ? 'demand' : 'never'}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y' }}
    >
      <color attach="background" args={[PAPER]} />
      <fog attach="fog" args={[PAPER, 8, 16]} />
      <Circuit {...circuit} />
      <FrameDriver active={active} />
      <Precompile compiled={compiled} onCompiled={markCompiled} onFirstFrame={onReady} />
    </Canvas>
  )
}
