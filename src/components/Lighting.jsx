import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { mapRange } from '../utils/animations'

export default function Lighting({ scrollOffset = 0 }) {
  const keyLightRef = useRef()
  const fillLightRef = useRef()
  const rimLightRef = useRef()

  useFrame(() => {
    // Shift lighting warmth based on section
    if (keyLightRef.current) {
      // Hero: warm gold → Planting: neutral → Tree: warm → Cup: cozy warm
      const r = mapRange(scrollOffset, 0, 1, 1.0, 1.0, true)
      const g = mapRange(scrollOffset, 0, 0.5, 0.85, 0.75, true)
      const b = mapRange(scrollOffset, 0, 0.5, 0.6, 0.5, true)
      keyLightRef.current.color.setRGB(r, g, b)

      // Intensity changes
      const intensity = mapRange(scrollOffset, 0, 0.5, 2.5, 2.0, true)
      keyLightRef.current.intensity = intensity
    }
  })

  return (
    <>
      {/* Key Light — warm spotlight from upper right */}
      <spotLight
        ref={keyLightRef}
        position={[3, 4, 2]}
        angle={0.5}
        penumbra={0.8}
        intensity={2.5}
        color="#ffe0b0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.001}
      />

      {/* Fill Light — soft ambient from left */}
      <directionalLight
        ref={fillLightRef}
        position={[-2, 2, -1]}
        intensity={0.6}
        color="#e8d5c0"
      />

      {/* Rim Light — back light for silhouettes */}
      <pointLight
        ref={rimLightRef}
        position={[0, 2, -3]}
        intensity={1.5}
        color="#ffd090"
        distance={10}
      />

      {/* Subtle ambient */}
      <ambientLight intensity={0.15} color="#c8b8a0" />
    </>
  )
}
