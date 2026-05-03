import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createLeafShape } from '../utils/geometries'
import { createStemMaterial, createLeafMaterial } from '../utils/materials'
import { mapRange, smoothstep, easeOutCubic } from '../utils/animations'

export default function Sprout({ scrollOffset = 0 }) {
  const groupRef = useRef()
  const stemRef = useRef()
  const leavesRef = useRef()

  const stemMat = useMemo(() => createStemMaterial(), [])
  const leafMat = useMemo(() => createLeafMaterial(), [])
  const leafShape = useMemo(() => createLeafShape(), [])

  const leafGeo = useMemo(() => {
    const geo = new THREE.ShapeGeometry(leafShape)
    return geo
  }, [leafShape])

  // Create stem points for the tube
  const stemCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.02, 0.15, 0.01),
      new THREE.Vector3(-0.01, 0.35, -0.01),
      new THREE.Vector3(0.01, 0.55, 0.01),
      new THREE.Vector3(0, 0.7, 0),
      new THREE.Vector3(-0.01, 0.85, -0.01),
      new THREE.Vector3(0, 1.0, 0),
    ])
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime

    // Sprout appears in section 3 (scroll 0.3-0.55)
    const sproutProgress = smoothstep(0.28, 0.5, scrollOffset)
    const visible = scrollOffset > 0.25 && scrollOffset < 0.62
    groupRef.current.visible = visible

    if (!visible) return

    // Growth animation
    const growthScale = easeOutCubic(sproutProgress)

    // Stem grows upward
    if (stemRef.current) {
      stemRef.current.scale.y = growthScale
      stemRef.current.scale.x = 0.8 + growthScale * 0.2
      stemRef.current.scale.z = 0.8 + growthScale * 0.2
    }

    // Leaves unfurl
    if (leavesRef.current) {
      const leafProgress = smoothstep(0.35, 0.5, scrollOffset)
      leavesRef.current.children.forEach((leaf, i) => {
        const delay = i * 0.15
        const lp = Math.max(0, Math.min(1, (leafProgress - delay) / (1 - delay)))
        const ep = easeOutCubic(lp)
        leaf.scale.setScalar(ep * 0.6)
        leaf.rotation.z = leaf.userData.baseRotZ * ep
        // Gentle sway
        leaf.rotation.y = Math.sin(t * 1.5 + i) * 0.05 * ep
      })
    }

    // Gentle sway in wind
    groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.02 * growthScale
    
    // Position
    groupRef.current.position.y = mapRange(scrollOffset, 0.25, 0.35, -1.5, -1.5, true)
  })

  return (
    <group ref={groupRef} visible={false}>
      {/* Stem */}
      <mesh ref={stemRef} castShadow>
        <tubeGeometry args={[stemCurve, 32, 0.02, 8, false]} />
        <primitive object={stemMat} attach="material" />
      </mesh>

      {/* Leaves */}
      <group ref={leavesRef} position={[0, 0.7, 0]}>
        {/* Left leaf */}
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[-0.05, 0.15, 0]}
          rotation={[0, 0, 0.4]}
          userData={{ baseRotZ: 0.4 }}
        />
        {/* Right leaf */}
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[0.05, 0.2, 0]}
          rotation={[0, Math.PI, -0.5]}
          userData={{ baseRotZ: -0.5 }}
        />
        {/* Top leaf pair */}
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[-0.03, 0.28, 0.03]}
          rotation={[0.2, 0.3, 0.3]}
          userData={{ baseRotZ: 0.3 }}
        />
        <mesh
          geometry={leafGeo}
          material={leafMat}
          position={[0.03, 0.3, -0.03]}
          rotation={[-0.2, Math.PI + 0.3, -0.4]}
          userData={{ baseRotZ: -0.4 }}
        />
      </group>
    </group>
  )
}
