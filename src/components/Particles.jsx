import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { smoothstep } from '../utils/animations'

export default function Particles({ scrollOffset = 0, count = 80 }) {
  const pointsRef = useRef()

  const { positions, speeds, offsets } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    const off = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 4
      pos[i * 3 + 1] = (Math.random() - 0.5) * 4
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4
      spd[i] = 0.2 + Math.random() * 0.5
      off[i] = Math.random() * Math.PI * 2
    }
    return { positions: pos, speeds: spd, offsets: off }
  }, [count])

  useFrame((state) => {
    if (!pointsRef.current) return
    const t = state.clock.elapsedTime

    // Only visible in hero section
    const visibility = 1 - smoothstep(0.15, 0.25, scrollOffset)
    pointsRef.current.visible = visibility > 0.01

    if (!pointsRef.current.visible) return

    const posAttr = pointsRef.current.geometry.attributes.position
    for (let i = 0; i < count; i++) {
      const x = posAttr.getX(i)
      const y = posAttr.getY(i)
      const z = posAttr.getZ(i)

      // Gentle orbiting motion
      posAttr.setX(i, x + Math.sin(t * speeds[i] + offsets[i]) * 0.002)
      posAttr.setY(i, y + Math.cos(t * speeds[i] * 0.7 + offsets[i]) * 0.001)
      posAttr.setZ(i, z + Math.sin(t * speeds[i] * 0.5 + offsets[i] + 1) * 0.002)
    }
    posAttr.needsUpdate = true

    // Scale material opacity
    pointsRef.current.material.opacity = visibility * 0.5
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#d4a84b"
        size={0.025}
        transparent
        opacity={0.5}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
