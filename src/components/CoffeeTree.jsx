import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { createLeafShape, createTrunkGeometry } from '../utils/geometries'
import { createBarkMaterial, createLeafMaterial, createCherryMaterial } from '../utils/materials'
import { mapRange, smoothstep, easeOutCubic } from '../utils/animations'

function Branch({ start, end, radius = 0.015, children }) {
  const curve = useMemo(() => {
    const mid = new THREE.Vector3().lerpVectors(start, end, 0.5)
    mid.y += 0.1
    return new THREE.CatmullRomCurve3([start, mid, end])
  }, [start, end])

  return (
    <group>
      <mesh castShadow>
        <tubeGeometry args={[curve, 12, radius, 6, false]} />
        <meshStandardMaterial color="#4a3728" roughness={0.85} />
      </mesh>
      {children}
    </group>
  )
}

function CoffeeCherry({ position, ripe = true }) {
  const mat = useMemo(() => createCherryMaterial(ripe), [ripe])
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[0.035, 12, 12]} />
      <primitive object={mat} attach="material" />
    </mesh>
  )
}

function LeafCluster({ position, rotation, count = 3, scale = 1 }) {
  const leafShape = useMemo(() => createLeafShape(), [])
  const leafGeo = useMemo(() => new THREE.ShapeGeometry(leafShape), [leafShape])
  const leafMat = useMemo(() => createLeafMaterial(), [])

  const leaves = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 0.8 - Math.PI * 0.4
      return {
        pos: [Math.sin(angle) * 0.08, i * 0.06, Math.cos(angle) * 0.05],
        rot: [0.3, angle, angle * 0.5],
        s: 0.4 + Math.random() * 0.3,
      }
    })
  }, [count])

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {leaves.map((leaf, i) => (
        <mesh key={i} geometry={leafGeo} material={leafMat}
          position={leaf.pos} rotation={leaf.rot} scale={leaf.s} />
      ))}
    </group>
  )
}

export default function CoffeeTree({ scrollOffset = 0 }) {
  const groupRef = useRef()
  const trunkGeo = useMemo(() => createTrunkGeometry(1.8, 0.06, 0.03, 8), [])
  const barkMat = useMemo(() => createBarkMaterial(), [])

  const branches = useMemo(() => [
    { s: [0, 0.3, 0], e: [0.6, 0.4, 0.2], ch: [[0.5, 0.42, 0.18]] },
    { s: [0, 0.35, 0], e: [-0.55, 0.45, -0.15], ch: [[-0.45, 0.47, -0.12]] },
    { s: [0, 0.32, 0], e: [0.2, 0.42, -0.5], ch: [[0.15, 0.44, -0.4]] },
    { s: [0, 0.55, 0], e: [0.5, 0.65, -0.25], ch: [[0.4, 0.67, -0.2]] },
    { s: [0, 0.58, 0], e: [-0.45, 0.68, 0.2], ch: [[-0.35, 0.7, 0.17]] },
    { s: [0, 0.6, 0], e: [-0.15, 0.7, 0.45], ch: [] },
    { s: [0, 0.8, 0], e: [0.35, 0.9, 0.15], ch: [[0.28, 0.92, 0.12]] },
    { s: [0, 0.82, 0], e: [-0.3, 0.92, -0.1], ch: [] },
  ], [])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const treeProgress = smoothstep(0.52, 0.68, scrollOffset)
    const visible = scrollOffset > 0.5 && scrollOffset < 0.82
    groupRef.current.visible = visible
    if (!visible) return
    const scale = easeOutCubic(treeProgress)
    groupRef.current.scale.set(scale, scale, scale)
    groupRef.current.position.y = -1.5 + (1 - scale) * -0.5
    groupRef.current.rotation.z = Math.sin(t * 0.4) * 0.01 * scale
    if (scrollOffset > 0.78) {
      const fo = mapRange(scrollOffset, 0.78, 0.85, 1, 0, true)
      groupRef.current.scale.setScalar(scale * fo)
    }
  })

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={trunkGeo} material={barkMat} castShadow />
      {branches.map((b, i) => (
        <Branch key={i} start={new THREE.Vector3(...b.s)} end={new THREE.Vector3(...b.e)} radius={0.012}>
          <LeafCluster position={b.e} rotation={[0, Math.atan2(b.e[0], b.e[2]), 0]} count={3} />
          {b.ch.map((cp, ci) => <CoffeeCherry key={ci} position={cp} ripe={Math.random() > 0.3} />)}
        </Branch>
      ))}
      <LeafCluster position={[0, 1.05, 0]} rotation={[0, 0, 0]} count={5} scale={1.2} />
      <LeafCluster position={[0.1, 1.0, 0.1]} rotation={[0, 1, 0]} count={4} scale={0.9} />
    </group>
  )
}
