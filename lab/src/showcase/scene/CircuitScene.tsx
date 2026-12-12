import { useCallback, useState } from 'react'
import { Circuit } from '../circuit/Circuit.tsx'
import type { CircuitProps } from '../circuit/Circuit.tsx'
import { silenceFiberClockWarning } from './fiberClockWarning.ts'
import { FrameDriver } from './FrameDriver.tsx'
import { Precompile } from './Precompile.tsx'
import { SceneCanvas } from './SceneCanvas.tsx'

silenceFiberClockWarning()

const PAPER = '#0e1116'

interface Props extends CircuitProps {
  active: boolean
  onReady: () => void
}

export default function CircuitScene({ active, onReady, ...circuit }: Props) {
  const [compiled, setCompiled] = useState(false)
  const markCompiled = useCallback(() => setCompiled(true), [])

  return (
    <SceneCanvas frameloop={compiled ? 'demand' : 'never'}>
      <color attach="background" args={[PAPER]} />
      <fog attach="fog" args={[PAPER, 8, 16]} />
      <Circuit {...circuit} />
      <FrameDriver active={active} />
      <Precompile compiled={compiled} onCompiled={markCompiled} onFirstFrame={onReady} />
    </SceneCanvas>
  )
}
