import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createCupGeometry, createSaucerGeometry, createBottleGeometry } from '../utils/geometries'
import { createCeramicMaterial, createCoffeeLiquidMaterial, createKettleMaterial, createStreamMaterial } from '../utils/materials'
import { mapRange, smoothstep, easeOutCubic } from '../utils/animations'

export default function CoffeePour({ scrollOffset = 0 }) {
  const groupRef = useRef()
  const liquidRef = useRef()
  const streamRef = useRef()
  const kettleRef = useRef()
  const steamRef = useRef()

  const cupGeo = useMemo(() => createCupGeometry(48), [])
  const saucerGeo = useMemo(() => createSaucerGeometry(48), [])
  const kettleGeo = useMemo(() => createBottleGeometry(32), [])
  const ceramicMat = useMemo(() => createCeramicMaterial(), [])
  const liquidMat = useMemo(() => createCoffeeLiquidMaterial(), [])
  const kettleMat = useMemo(() => createKettleMaterial(), [])
  const streamMat = useMemo(() => createStreamMaterial(), [])

  // Pour stream curve
  const streamCurve = useMemo(() => {
    return new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.35, 1.2, 0),
      new THREE.Vector3(0.2, 0.9, 0),
      new THREE.Vector3(0.05, 0.65, 0),
      new THREE.Vector3(0, 0.5, 0),
    ])
  }, [])

  // Steam particles
  const steamPositions = useMemo(() => {
    const positions = new Float32Array(60 * 3)
    for (let i = 0; i < 60; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.3
      positions[i * 3 + 1] = Math.random() * 0.5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.3
    }
    return positions
  }, [])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const pourProgress = smoothstep(0.82, 0.95, scrollOffset)
    const visible = scrollOffset > 0.78
    groupRef.current.visible = visible
    if (!visible) return

    const scale = easeOutCubic(smoothstep(0.78, 0.88, scrollOffset))
    groupRef.current.scale.setScalar(scale * 2)
    groupRef.current.position.y = mapRange(scrollOffset, 0.78, 0.88, -2, -0.5, true)

    // Kettle tilt animation
    if (kettleRef.current) {
      const tilt = mapRange(scrollOffset, 0.88, 0.95, 0, -0.5, true)
      kettleRef.current.rotation.z = tilt
      kettleRef.current.position.x = 0.35 + tilt * 0.1
    }

    // Stream visibility
    if (streamRef.current) {
      const streamVis = smoothstep(0.9, 0.93, scrollOffset)
      streamRef.current.visible = streamVis > 0.1
      streamRef.current.scale.y = streamVis
    }

    // Liquid level rising
    if (liquidRef.current) {
      const liquidLevel = mapRange(scrollOffset, 0.9, 1.0, 0.01, 0.35, true)
      liquidRef.current.scale.y = liquidLevel
      liquidRef.current.position.y = 0.04 + liquidLevel * 0.5
    }

    // Steam particles animation
    if (steamRef.current) {
      const steamVis = smoothstep(0.92, 0.96, scrollOffset)
      steamRef.current.visible = steamVis > 0.1
      const positions = steamRef.current.geometry.attributes.position
      for (let i = 0; i < positions.count; i++) {
        let y = positions.getY(i)
        y += 0.003
        if (y > 0.6) y = 0
        positions.setY(i, y)
        // Drift sideways
        const x = positions.getX(i) + Math.sin(t + i) * 0.0005
        positions.setX(i, x)
      }
      positions.needsUpdate = true
    }
  })

  return (
    <group ref={groupRef} visible={false}>
      {/* Saucer */}
      <mesh geometry={saucerGeo} material={ceramicMat} receiveShadow />

      {/* Cup */}
      <mesh geometry={cupGeo} material={ceramicMat} position={[0, 0.01, 0]} castShadow />

      {/* Coffee liquid inside cup */}
      <mesh ref={liquidRef} position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.38, 0.34, 1, 32]} />
        <primitive object={liquidMat} attach="material" />
      </mesh>

      {/* Kettle */}
      <group ref={kettleRef} position={[0.35, 0.6, 0]}>
        <mesh geometry={kettleGeo} material={kettleMat} scale={0.5} castShadow />
      </group>

      {/* Pour stream */}
      <mesh ref={streamRef} visible={false}>
        <tubeGeometry args={[streamCurve, 20, 0.012, 8, false]} />
        <primitive object={streamMat} attach="material" />
      </mesh>

      {/* Steam particles */}
      <points ref={steamRef} position={[0, 0.55, 0]} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={60}
            array={steamPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial color="#e8ddd0" size={0.015} transparent opacity={0.3} depthWrite={false} />
      </points>
    </group>
  )
}
