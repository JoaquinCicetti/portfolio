import vullMark from '../../scene/emblems/vullMark.svg?raw'
import {
  GROWCAST_MARK_HEIGHT,
  GROWCAST_MARK_PATH,
  GROWCAST_MARK_WIDTH,
} from '../../scene/emblems/growcastMark.ts'
import rack from './rack.svg?raw'

const FAVICONS = import.meta.glob<string>('../../../../favicons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const TILE = /<rect width="32" height="32"[^>]*\/>/

function faviconOf(id: string) {
  const svg = FAVICONS[`../../../../favicons/${id}.svg`]
  return svg?.replace(TILE, '')
}

function growcast(color: string) {
  const box = `0 0 ${GROWCAST_MARK_WIDTH} ${GROWCAST_MARK_HEIGHT}`
  const path = `<path fill="${color}" d="${GROWCAST_MARK_PATH}"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${path}</svg>`
}

export function logoOf(id: string, color: string) {
  if (id === 'lab') {
    return rack
  }
  if (id === 'vull') {
    return vullMark
  }
  if (id === 'growcast') {
    return growcast(color)
  }
  return faviconOf(id)
}
