import * as THREE from 'three'

/**
 * Coffee bean material — rich dark brown with subtle sheen
 */
export function createBeanMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#3c1a0e'),
    roughness: 0.55,
    metalness: 0.05,
    clearcoat: 0.3,
    clearcoatRoughness: 0.4,
    envMapIntensity: 0.8,
  })
}

/**
 * Bean crease material — darker recessed line
 */
export function createCreaseMaterial() {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1a0a05'),
    roughness: 0.9,
    metalness: 0,
  })
}

/**
 * Soil/ground material
 */
export function createSoilMaterial() {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b2f2f'),
    roughness: 0.95,
    metalness: 0.0,
    flatShading: false,
  })
}

/**
 * Leaf material — realistic green with translucency
 */
export function createLeafMaterial(opts = {}) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(opts.color || '#2d6b22'),
    roughness: 0.6,
    metalness: 0.0,
    clearcoat: 0.2,
    clearcoatRoughness: 0.3,
    transmission: 0.05,
    thickness: 0.1,
    side: THREE.DoubleSide,
    envMapIntensity: 0.5,
    ...opts,
  })
}

/**
 * Tree bark material
 */
export function createBarkMaterial() {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a3728'),
    roughness: 0.9,
    metalness: 0.0,
  })
}

/**
 * Stem/branch material — young green
 */
export function createStemMaterial() {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3a6b2a'),
    roughness: 0.7,
    metalness: 0.0,
  })
}

/**
 * Coffee cherry (fruit) material
 */
export function createCherryMaterial(ripe = true) {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(ripe ? '#8b1a1a' : '#4a7a30'),
    roughness: 0.3,
    metalness: 0.0,
    clearcoat: 0.5,
    clearcoatRoughness: 0.2,
    envMapIntensity: 0.6,
  })
}

/**
 * Ceramic material (cup & saucer)
 */
export function createCeramicMaterial(color = '#f5f0eb') {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(color),
    roughness: 0.15,
    metalness: 0.0,
    clearcoat: 0.8,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.0,
    reflectivity: 0.5,
  })
}

/**
 * Coffee liquid material
 */
export function createCoffeeLiquidMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#2a1506'),
    roughness: 0.05,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.2,
    reflectivity: 0.8,
  })
}

/**
 * Coffee stream material (pour)
 */
export function createStreamMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#3a1a08'),
    roughness: 0.05,
    metalness: 0.05,
    transmission: 0.3,
    thickness: 0.5,
    transparent: true,
    opacity: 0.9,
  })
}

/**
 * Kettle/bottle material — matte dark metal
 */
export function createKettleMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#1a1a1a'),
    roughness: 0.2,
    metalness: 0.9,
    clearcoat: 0.4,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.0,
  })
}

/**
 * Gold accent material
 */
export function createGoldMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d4a84b'),
    roughness: 0.25,
    metalness: 0.85,
    clearcoat: 0.3,
    envMapIntensity: 1.2,
  })
}
