import * as THREE from 'three'

/**
 * Creates a coffee bean geometry using LatheGeometry with a central crease
 */
export function createBeanGeometry(segments = 32) {
  // Bean profile curve (cross-section)
  const points = []
  const steps = 20
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const angle = t * Math.PI
    // Oval bean shape
    const x = Math.sin(angle) * 0.45 * (1 - 0.3 * Math.pow(Math.sin(angle * 2), 2))
    const y = (t - 0.5) * 1.4
    points.push(new THREE.Vector2(x, y))
  }

  const lathe = new THREE.LatheGeometry(points, segments)
  return lathe
}

/**
 * Creates the central crease/line of the coffee bean
 */
export function createBeanCreaseGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.6, 0.46),
    new THREE.Vector3(0, -0.3, 0.48),
    new THREE.Vector3(0, 0, 0.47),
    new THREE.Vector3(0, 0.3, 0.48),
    new THREE.Vector3(0, 0.6, 0.46),
  ])
  return new THREE.TubeGeometry(curve, 20, 0.015, 8, false)
}

/**
 * Creates a coffee leaf shape
 */
export function createLeafShape() {
  const shape = new THREE.Shape()
  // Elliptical leaf with pointed tip
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.15, 0.1, 0.2, 0.4, 0.05, 0.7) // right side
  shape.bezierCurveTo(0, 0.75, 0, 0.75, -0.05, 0.7) // tip
  shape.bezierCurveTo(-0.2, 0.4, -0.15, 0.1, 0, 0) // left side
  return shape
}

/**
 * Creates a leaf mid-vein
 */
export function createLeafVeinGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0.005),
    new THREE.Vector3(0, 0.2, 0.008),
    new THREE.Vector3(0, 0.5, 0.006),
    new THREE.Vector3(0, 0.7, 0.003),
  ])
  return new THREE.TubeGeometry(curve, 10, 0.004, 4, false)
}

/**
 * Creates a cup profile for LatheGeometry
 */
export function createCupGeometry(segments = 32) {
  const points = []
  // Cup profile (from bottom center to top rim)
  points.push(new THREE.Vector2(0, 0))           // center bottom
  points.push(new THREE.Vector2(0.35, 0))         // bottom flat
  points.push(new THREE.Vector2(0.37, 0.02))      // bottom edge
  points.push(new THREE.Vector2(0.38, 0.05))      // lower body
  points.push(new THREE.Vector2(0.42, 0.2))       // mid body
  points.push(new THREE.Vector2(0.48, 0.45))      // upper body (wider)
  points.push(new THREE.Vector2(0.5, 0.55))       // rim start
  points.push(new THREE.Vector2(0.52, 0.58))      // rim outer
  points.push(new THREE.Vector2(0.51, 0.6))       // rim top
  points.push(new THREE.Vector2(0.47, 0.58))      // rim inner
  points.push(new THREE.Vector2(0.45, 0.55))      // inside start
  points.push(new THREE.Vector2(0.4, 0.4))        // inside mid
  points.push(new THREE.Vector2(0.36, 0.2))       // inside lower
  points.push(new THREE.Vector2(0.34, 0.05))      // inside bottom edge
  points.push(new THREE.Vector2(0, 0.04))         // inside bottom center

  return new THREE.LatheGeometry(points, segments)
}

/**
 * Creates a saucer/plate geometry
 */
export function createSaucerGeometry(segments = 32) {
  const points = []
  points.push(new THREE.Vector2(0, 0))
  points.push(new THREE.Vector2(0.2, 0))
  points.push(new THREE.Vector2(0.22, 0.01))
  points.push(new THREE.Vector2(0.25, 0.015))   // cup indent center
  points.push(new THREE.Vector2(0.35, 0.01))     // indent rise
  points.push(new THREE.Vector2(0.55, 0.02))     // plate body
  points.push(new THREE.Vector2(0.7, 0.04))      // plate rim start
  points.push(new THREE.Vector2(0.72, 0.05))     // rim outer
  points.push(new THREE.Vector2(0.71, 0.06))     // rim top
  points.push(new THREE.Vector2(0.68, 0.04))     // rim inner
  points.push(new THREE.Vector2(0.5, 0.025))     // inside 
  points.push(new THREE.Vector2(0.25, 0.02))     // center
  points.push(new THREE.Vector2(0, 0.015))

  return new THREE.LatheGeometry(points, segments)
}

/**
 * Creates a pour spout bottle geometry
 */
export function createBottleGeometry(segments = 24) {
  const points = []
  // Gooseneck kettle profile
  points.push(new THREE.Vector2(0, 0))         // bottom center
  points.push(new THREE.Vector2(0.3, 0))       // bottom
  points.push(new THREE.Vector2(0.35, 0.05))   // lower body
  points.push(new THREE.Vector2(0.38, 0.2))    // body
  points.push(new THREE.Vector2(0.38, 0.5))    // body tall
  points.push(new THREE.Vector2(0.35, 0.65))   // shoulder
  points.push(new THREE.Vector2(0.2, 0.75))    // neck
  points.push(new THREE.Vector2(0.1, 0.82))    // narrow neck
  points.push(new THREE.Vector2(0.08, 0.88))   // top
  points.push(new THREE.Vector2(0.12, 0.9))    // lid rim
  points.push(new THREE.Vector2(0.1, 0.92))    // lid top
  points.push(new THREE.Vector2(0, 0.92))      // top center

  return new THREE.LatheGeometry(points, segments)
}

/**
 * Creates a tree trunk (tapered cylinder)
 */
export function createTrunkGeometry(height = 2, bottomRadius = 0.08, topRadius = 0.04, segments = 8) {
  return new THREE.CylinderGeometry(topRadius, bottomRadius, height, segments)
}

/**
 * Creates a branch curve
 */
export function createBranchCurve(start, end, bendAmount = 0.3) {
  const mid = new THREE.Vector3().lerpVectors(start, end, 0.5)
  mid.y += bendAmount
  return new THREE.CatmullRomCurve3([start, mid, end])
}

/**
 * Creates a sprout stem curve for animation
 */
export function createSproutCurve(height = 1) {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.02, height * 0.3, 0),
    new THREE.Vector3(-0.01, height * 0.6, 0.01),
    new THREE.Vector3(0.01, height * 0.85, -0.01),
    new THREE.Vector3(0, height, 0),
  ])
}
