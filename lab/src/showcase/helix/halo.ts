import { CanvasTexture } from 'three'

const SIZE = 128
let cached: CanvasTexture | null = null

function paintHalo() {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const context = canvas.getContext('2d')!
  const half = SIZE / 2
  const gradient = context.createRadialGradient(half, half, 0, half, half, half)
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.55)')
  gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.16)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, SIZE, SIZE)
  return new CanvasTexture(canvas)
}

export function haloTexture() {
  cached ??= paintHalo()
  return cached
}
