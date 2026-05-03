import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import CoffeeBean from './CoffeeBean'
import Ground from './Ground'
import Sprout from './Sprout'
import CoffeeTree from './CoffeeTree'
import CoffeePour from './CoffeePour'
import Particles from './Particles'
import Lighting from './Lighting'
import PostProcessing from './PostProcessing'
import { mapRange, smoothstep, lerp, damp } from '../utils/animations'

export default function Scene({ scrollOffset = 0 }) {
  const cameraRef = useRef({ x: 0, y: 0, z: 4, lookY: 0 })

  useFrame((state, delta) => {
    const cam = state.camera
    const target = cameraRef.current

    // Camera journey based on scroll
    // Hero (0-0.15): Close on bean
    // Planting (0.15-0.3): Pull back, look down
    // Germination (0.3-0.55): Worm's eye looking up
    // Tree (0.55-0.8): Wide shot
    // Cup (0.8-1.0): New angle, close on cup

    let tx, ty, tz, lookY

    if (scrollOffset < 0.15) {
      tx = 0
      ty = 0
      tz = 2.5
      lookY = 0
    } else if (scrollOffset < 0.3) {
      const p = smoothstep(0.15, 0.3, scrollOffset)
      tx = lerp(0, 0.5, p)
      ty = lerp(0, -0.5, p)
      tz = lerp(2.5, 3.5, p)
      lookY = lerp(0, -1, p)
    } else if (scrollOffset < 0.55) {
      const p = smoothstep(0.3, 0.55, scrollOffset)
      tx = lerp(0.5, -0.3, p)
      ty = lerp(-0.5, -1.2, p)
      tz = lerp(3.5, 2.8, p)
      lookY = lerp(-1, -0.5, p)
    } else if (scrollOffset < 0.8) {
      const p = smoothstep(0.55, 0.8, scrollOffset)
      tx = lerp(-0.3, 0.8, p)
      ty = lerp(-1.2, 0, p)
      tz = lerp(2.8, 4.5, p)
      lookY = lerp(-0.5, -0.3, p)
    } else {
      const p = smoothstep(0.8, 1.0, scrollOffset)
      tx = lerp(0.8, 0.6, p)
      ty = lerp(0, 0.3, p)
      tz = lerp(4.5, 2.8, p)
      lookY = lerp(-0.3, -0.2, p)
    }

    // Smooth camera movement
    const lambda = 3
    target.x = damp(target.x, tx, lambda, delta)
    target.y = damp(target.y, ty, lambda, delta)
    target.z = damp(target.z, tz, lambda, delta)
    target.lookY = damp(target.lookY, lookY, lambda, delta)

    cam.position.set(target.x, target.y, target.z)
    cam.lookAt(0, target.lookY, 0)
  })

  return (
    <>
      <Environment preset="warehouse" environmentIntensity={0.3} />
      <Lighting scrollOffset={scrollOffset} />

      <CoffeeBean scrollOffset={scrollOffset} />
      <Ground scrollOffset={scrollOffset} />
      <Sprout scrollOffset={scrollOffset} />
      <CoffeeTree scrollOffset={scrollOffset} />
      <CoffeePour scrollOffset={scrollOffset} />
      <Particles scrollOffset={scrollOffset} />

      <PostProcessing />
    </>
  )
}
