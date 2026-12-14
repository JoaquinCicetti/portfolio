export const BASE_FOV = 40
export const BOARD_TILT = -0.42
export const SPACING = 5.2

const BOARD_WIDTH = 5.6
const MIN_DISTANCE = 9
const HALF_FOV_RADIANS = (BASE_FOV / 2) * (Math.PI / 180)
const FIELD_OF_VIEW_TAN = Math.tan(HALF_FOV_RADIANS)

export interface StageSize {
  width: number
  height: number
}

export function orbitDistance(aspect: number) {
  const fitsBoard = BOARD_WIDTH / (2 * FIELD_OF_VIEW_TAN * aspect)
  return Math.max(MIN_DISTANCE, fitsBoard)
}

export function scrollStepOf(stage: StageSize) {
  const distance = orbitDistance(stage.width / stage.height)
  const visibleHeight = 2 * distance * FIELD_OF_VIEW_TAN
  const spacingOnScreen = SPACING * Math.cos(BOARD_TILT)
  return (stage.height * spacingOnScreen) / visibleHeight
}
