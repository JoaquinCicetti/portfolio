import { GOLD, STEEL } from './package/materials.tsx'
import type { Net, Part, PartKind } from './net.ts'

interface Look {
  length: number
  width: number
  height: number
  body: string
  caps: string
  band?: string
}

const LOOK: Record<PartKind, Look> = {
  resistor: { length: 0.2, width: 0.1, height: 0.045, body: '#0f1115', caps: STEEL },
  capacitor: { length: 0.18, width: 0.1, height: 0.08, body: '#a8865c', caps: STEEL },
  diode: {
    length: 0.24,
    width: 0.11,
    height: 0.06,
    body: '#16181d',
    caps: STEEL,
    band: '#d9dde6',
  },
  inductor: { length: 0.17, width: 0.14, height: 0.1, body: '#2c3038', caps: GOLD },
}

const CAP_SHARE = 0.18
const PAD_LENGTH = 0.08

function Piece({ part }: { part: Part }) {
  const look = LOOK[part.kind]
  const cap = look.length * CAP_SHARE
  const capX = look.length / 2 - cap / 2
  const padX = look.length / 2 - PAD_LENGTH / 3

  return (
    <group position={part.at} rotation={[0, 0, part.angle]}>
      {[-1, 1].map((end) => (
        <mesh key={`pad${end}`} position={[end * padX, 0, 0.006]}>
          <boxGeometry args={[PAD_LENGTH, look.width + 0.03, 0.012]} />
          <meshStandardMaterial color={GOLD} metalness={0.5} roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 0, look.height / 2 + 0.012]}>
        <boxGeometry args={[look.length - cap * 2, look.width, look.height]} />
        <meshStandardMaterial color={look.body} roughness={0.6} />
      </mesh>
      {[-1, 1].map((end) => (
        <mesh key={`cap${end}`} position={[end * capX, 0, look.height / 2 + 0.012]}>
          <boxGeometry args={[cap, look.width, look.height]} />
          <meshStandardMaterial color={look.caps} metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      {look.band && (
        <mesh position={[look.length * 0.22, 0, look.height + 0.013]}>
          <boxGeometry args={[0.03, look.width * 0.98, 0.004]} />
          <meshStandardMaterial color={look.band} roughness={0.5} />
        </mesh>
      )}
    </group>
  )
}

export function Parts({ nets }: { nets: Net[] }) {
  const parts = nets.flatMap((trace) => (trace.part ? [trace.part] : []))
  return (
    <>
      {parts.map((part) => (
        <Piece key={part.at.toArray().join()} part={part} />
      ))}
    </>
  )
}
