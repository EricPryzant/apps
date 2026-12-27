// How big a picture must be. The standard shapes are 6.6 arcminutes tall at 20/20 (Hyvärinen's
// calibration against the Landolt C), and the doctor's pictures use the same rule.
export const LEVELS = [60, 50, 40, 30];
export const PRACTICE = 200;
export const MM_PER_FOOT = 304.8;
const ARCMIN = Math.PI / 180 / 60;

export const pictureMm = (level, feet) =>
  2 * feet * MM_PER_FOOT * Math.tan((6.6 * ARCMIN * level) / 20 / 2);

// Width of a 16:9 screen from its diagonal.
export const screenMm = (inches) => (inches * 25.4 * 16) / Math.hypot(16, 9);

// Sharp enough when a pixel covers at most half the finest detail that level asks about.
export const isSharp = (level, feet, mmPerPixel) =>
  Math.atan(mmPerPixel / (feet * MM_PER_FOOT)) / ARCMIN <= level / 20 / 2;
