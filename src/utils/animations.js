/**
 * Easing and interpolation utilities for scroll-driven animations
 */

/**
 * Maps a value from one range to another with optional clamping
 */
export function mapRange(value, inMin, inMax, outMin, outMax, clamp = true) {
  let mapped = ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin
  if (clamp) {
    mapped = Math.max(Math.min(mapped, Math.max(outMin, outMax)), Math.min(outMin, outMax))
  }
  return mapped
}

/**
 * Smooth step interpolation
 */
export function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

/**
 * Ease-out cubic
 */
export function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

/**
 * Ease-in-out cubic
 */
export function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

/**
 * Linear interpolation
 */
export function lerp(a, b, t) {
  return a + (b - a) * t
}

/**
 * Damped lerp — smooth, frame-rate independent
 */
export function damp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * dt))
}

/**
 * Gets a section's visibility factor based on scroll offset
 * @param {number} offset - Current scroll offset (0-1)
 * @param {number} sectionStart - Start of section (0-1)
 * @param {number} sectionEnd - End of section (0-1)
 * @param {number} fadeIn - Fade-in duration as fraction of section
 * @param {number} fadeOut - Fade-out duration as fraction of section
 * @returns {number} Visibility (0-1)
 */
export function sectionVisibility(offset, sectionStart, sectionEnd, fadeIn = 0.15, fadeOut = 0.15) {
  const sectionLen = sectionEnd - sectionStart
  const fadeInEnd = sectionStart + sectionLen * fadeIn
  const fadeOutStart = sectionEnd - sectionLen * fadeOut

  if (offset < sectionStart || offset > sectionEnd) return 0
  if (offset < fadeInEnd) return smoothstep(sectionStart, fadeInEnd, offset)
  if (offset > fadeOutStart) return 1 - smoothstep(fadeOutStart, sectionEnd, offset)
  return 1
}
