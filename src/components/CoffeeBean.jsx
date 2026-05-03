import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createBeanGeometry, createBeanCreaseGeometry } from '../utils/geometries'
import { createBeanMaterial, createCreaseMaterial } from '../utils/materials'
import { mapRange, smoothstep } from '../utils/animations'

export default function CoffeeBean({ scrollOffset = 0 }) {
  const groupRef = useRef()
  const beanRef = useRef()

  const beanGeo = useMemo(() => createBeanGeometry(48), [])
  const creaseGeo = useMemo(() => createBeanCreaseGeometry(), [])
  const beanMat = useMemo(() => createBeanMaterial(), [])
  const creaseMat = useMemo(() => createCreaseMaterial(), [])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime

    // Phase 1 (0-0.15): Bean floating in hero
    // Phase 2 (0.15-0.3): Bean descends into soil
    const heroVisibility = 1 - smoothstep(0.22, 0.32, scrollOffset)

    // Floating hover animation
    const floatY = Math.sin(t * 0.8) * 0.1
    const floatRotZ = Math.sin(t * 0.5) * 0.05

    // Position: starts at center, descends
    const descendY = mapRange(scrollOffset, 0.12, 0.28, 0, -2.5, true)
    
    groupRef.current.position.y = floatY + descendY
    groupRef.current.rotation.y = t * 0.15
    groupRef.current.rotation.z = floatRotZ
    groupRef.current.rotation.x = mapRange(scrollOffset, 0.1, 0.25, 0, 0.3, true)

    // Scale: shrinks as it plants
    const scale = mapRange(scrollOffset, 0.15, 0.28, 1, 0.4, true)
    groupRef.current.scale.setScalar(scale)

    // Opacity/visibility
    groupRef.current.visible = heroVisibility > 0.01
    if (beanMat.opacity !== undefined) {
      beanMat.transparent = true
      beanMat.opacity = heroVisibility
    }
  })

  return (
    <group ref={groupRef}>
      <mesh ref={beanRef} geometry={beanGeo} material={beanMat} castShadow />
      <mesh geometry={creaseGeo} material={creaseMat} />
      {/* Second crease on opposite side */}
      <mesh geometry={creaseGeo} material={creaseMat} rotation={[0, Math.PI, 0]} />
    </group>
  )
}
