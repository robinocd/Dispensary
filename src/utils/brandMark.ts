/**
 * Single source of truth for the Dispensary geometric brand mark:
 * Solid architectural square with a 45° top-right chamfer (4/22) and a
 * centered negative-space Swiss cross cutout (fill-rule: evenodd).
 */
export const BRAND_MARK_VIEWBOX = '0 0 22 22';

export const BRAND_MARK_PATH =
  'M0 0H18L22 4V22H0V0ZM9.4 5.5H12.6V9.4H16.5V12.6H12.6V16.5H9.4V12.6H5.5V9.4H9.4V5.5Z';

/**
 * Draws the exact Dispensary chamfered-square Swiss cross mark onto a 2D Canvas
 * at top-left `(x, y)` with width/height `size` using true `evenodd` negative space.
 */
export function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  const s = size / 22;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();

  // Outer square with 45-degree top-right chamfered corner cut
  ctx.moveTo(0, 0);
  ctx.lineTo(18 * s, 0);
  ctx.lineTo(22 * s, 4 * s);
  ctx.lineTo(22 * s, 22 * s);
  ctx.lineTo(0, 22 * s);
  ctx.closePath();

  // Inner centered negative-space Swiss cross cutout
  ctx.moveTo(9.4 * s, 5.5 * s);
  ctx.lineTo(12.6 * s, 5.5 * s);
  ctx.lineTo(12.6 * s, 9.4 * s);
  ctx.lineTo(16.5 * s, 9.4 * s);
  ctx.lineTo(16.5 * s, 12.6 * s);
  ctx.lineTo(12.6 * s, 12.6 * s);
  ctx.lineTo(12.6 * s, 16.5 * s);
  ctx.lineTo(9.4 * s, 16.5 * s);
  ctx.lineTo(9.4 * s, 12.6 * s);
  ctx.lineTo(5.5 * s, 12.6 * s);
  ctx.lineTo(5.5 * s, 9.4 * s);
  ctx.lineTo(9.4 * s, 9.4 * s);
  ctx.closePath();

  ctx.fillStyle = color;
  ctx.fill('evenodd');
  ctx.restore();
}
