import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { mapRange, smoothstep } from '../utils/animations'

// Vertex shader for displacement
const groundVertexShader = `
  varying vec2 vUv;
  varying float vElevation;
  
  // Simple noise function
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 perm(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  
  float noise(vec3 p) {
    vec3 a = floor(p);
    vec3 d = p - a;
    d = d * d * (3.0 - 2.0 * d);
    vec4 b = a.xxyy + vec4(0.0, 1.0, 0.0, 1.0);
    vec4 k1 = perm(b.xyxy);
    vec4 k2 = perm(k1.xyxy + b.zzww);
    vec4 c = k2 + a.zzzz;
    vec4 k3 = perm(c);
    vec4 k4 = perm(c + 1.0);
    vec4 o1 = fract(k3 * (1.0 / 41.0));
    vec4 o2 = fract(k4 * (1.0 / 41.0));
    vec4 o3 = o2 * d.z + o1 * (1.0 - d.z);
    vec2 o4 = o3.yw * d.x + o3.xz * (1.0 - d.x);
    return o4.y * d.y + o4.x * (1.0 - d.y);
  }
  
  void main() {
    vUv = uv;
    vec3 pos = position;
    
    float n = noise(pos * 2.0) * 0.15 + noise(pos * 5.0) * 0.05;
    pos.y += n;
    vElevation = n;
    
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

// Fragment shader for soil appearance
const groundFragmentShader = `
  varying vec2 vUv;
  varying float vElevation;
  
  void main() {
    vec3 soilDark = vec3(0.18, 0.12, 0.1);
    vec3 soilLight = vec3(0.3, 0.22, 0.18);
    vec3 soilColor = mix(soilDark, soilLight, vElevation * 3.0 + 0.3);
    
    // Add subtle variation
    float grain = fract(sin(dot(vUv * 50.0, vec2(12.9898, 78.233))) * 43758.5453);
    soilColor += (grain - 0.5) * 0.04;
    
    gl_FragColor = vec4(soilColor, 1.0);
  }
`

export default function Ground({ scrollOffset = 0 }) {
  const groupRef = useRef()
  const meshRef = useRef()

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: groundVertexShader,
      fragmentShader: groundFragmentShader,
      side: THREE.DoubleSide,
    })
  }, [])

  useFrame(() => {
    if (!groupRef.current) return

    // Ground appears from section 2 (scroll ~0.15) onwards
    const visibility = smoothstep(0.12, 0.2, scrollOffset)
    groupRef.current.visible = visibility > 0.01
    
    // Rise from below
    const groundY = mapRange(scrollOffset, 0.12, 0.22, -3, -1.5, true)
    groupRef.current.position.y = groundY
    
    // Fade by lowering after tree section
    if (scrollOffset > 0.75) {
      const fadeOut = mapRange(scrollOffset, 0.75, 0.85, 0, -3, true)
      groupRef.current.position.y = groundY + fadeOut
    }
  })

  return (
    <group ref={groupRef} visible={false}>
      <mesh
        ref={meshRef}
        material={shaderMaterial}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[12, 12, 128, 128]} />
      </mesh>
    </group>
  )
}
