// In portrait the lower instrument tray has its own space outside the projection.
// Cache the CSS result at resize time so rendering doesn't force a layout pass.
export const mobile = document.documentElement.hasAttribute('data-mobile')
let height = innerHeight
export const viewHeight = () => mobile ? height : innerHeight
export function measureViewport(canvas: HTMLCanvasElement) {
  if (mobile) height = canvas.clientHeight
}
