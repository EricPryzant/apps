// How big a picture must be. The standard shapes are 6.6 arcminutes tall at 20/20 (Hyvärinen's
// calibration against the Landolt C), and the doctor's pictures use the same rule.
export const LEVELS = [60, 50, 40, 30];
export const PRACTICE_LEVELS = [200, 160, 125, 100, 80];
export const PRACTICE = PRACTICE_LEVELS[0];
// A picture with its frame, in picture heights: a half-height gap and a seventh-height bar each side.
export const FRAME = 1 + 2 * (1 / 2 + 1 / 7);
export const MM_PER_FOOT = 304.8;
const ARCMIN = Math.PI / 180 / 60;

export const pictureMm = (level, feet) =>
  2 * feet * MM_PER_FOOT * Math.tan((6.6 * ARCMIN * level) / 20 / 2);

// Width of a 16:9 screen from its diagonal.
export const screenMm = (inches) => (inches * 25.4 * 16) / Math.hypot(16, 9);

// Sharp enough when a pixel covers at most half the finest detail that level asks about.
export const isSharp = (level, feet, mmPerPixel) =>
  Math.atan(mmPerPixel / (feet * MM_PER_FOOT)) / ARCMIN <= level / 20 / 2;

// Phones and tablets draw at a fixed size, so the screen's size in CSS pixels tells how big one is.
// iPhones: 460 dpi at 3x, or 326 at 2x. iPads: 264 dpi at 2x, the mini 326. The card check catches the rest.
export function handheldMmPerPx(width, height, ratio) {
  const short = Math.min(width, height), long = Math.max(width, height);
  const mini = (short === 744 && long === 1133) || (short === 756 && long === 1158);
  if (short >= 600) return 25.4 / (mini ? 163 : 132);
  return 25.4 / (ratio >= 3 ? 460 / 3 : 163);
}
