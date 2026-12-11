import { CanvasTexture, SRGBColorSpace } from 'three'

const SIZE = 512
const PADDING = 0.08
const cache = new Map<string, CanvasTexture>()

function sized(svg: string) {
  const box = svg
    .match(/viewBox="([^"]+)"/)?.[1]
    .split(/[\s,]+/)
    .map(Number)
  const width = box ? box[2] : 1
  const height = box ? box[3] : 1
  const scale = SIZE / Math.max(width, height)
  const attributes = `width="${width * scale}" height="${height * scale}" `
  return {
    svg: svg.replace('<svg ', `<svg ${attributes}`),
    width: width * scale,
    height: height * scale,
  }
}

function paint(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  width: number,
  height: number,
) {
  const context = canvas.getContext('2d')
  if (!context) {
    return
  }
  const fit = 1 - PADDING * 2
  const drawnWidth = width * fit
  const drawnHeight = height * fit
  const left = (SIZE - drawnWidth) / 2
  const top = (SIZE - drawnHeight) / 2
  context.drawImage(image, left, top, drawnWidth, drawnHeight)
}

function initials(canvas: HTMLCanvasElement, label: string, color: string) {
  const context = canvas.getContext('2d')
  if (!context) {
    return
  }
  context.fillStyle = color
  context.font = `600 ${SIZE * 0.42}px sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(label, SIZE / 2, SIZE / 2)
}

export function logoTexture(
  key: string,
  svg: string | undefined,
  fallback: string,
  color: string,
) {
  const cached = cache.get(key)
  if (cached) {
    return cached
  }
  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  cache.set(key, texture)

  if (!svg) {
    initials(canvas, fallback, color)
    texture.needsUpdate = true
    return texture
  }
  const { svg: ready, width, height } = sized(svg)
  const image = new Image()
  function draw() {
    paint(canvas, image, width, height)
    texture.needsUpdate = true
  }
  image.addEventListener('load', draw, { once: true })
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(ready)}`
  return texture
}
