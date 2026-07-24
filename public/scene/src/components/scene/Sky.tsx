import { useMemo } from 'react'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 horizon = vec3(0.77, 0.86, 0.94);
    vec3 zenith = vec3(0.24, 0.53, 0.88);
    float y = smoothstep(0.0, 1.0, vUv.y);
    vec3 color = mix(horizon, zenith, y);
    float grain = (hash(vUv * 900.0) - 0.5) * 0.018;
    gl_FragColor = vec4(color + grain, 1.0);
  }
`

function Cloud({ position, scale }: { position: [number, number, number]; scale: number }) {
  const pieces = useMemo(
    () => [
      [-0.85, 0, 0, 0.7],
      [-0.25, 0.18, 0.08, 0.9],
      [0.42, 0.08, 0, 0.78],
      [0.92, -0.05, -0.08, 0.55],
      [0.05, -0.15, 0.1, 0.72],
    ],
    [],
  )

  return (
    <group position={position} scale={scale}>
      {pieces.map(([x, y, z, s], index) => (
        <mesh key={index} position={[x, y, z] as [number, number, number]} scale={[s * 1.45, s, s * 0.55] as [number, number, number]}>
          <sphereGeometry args={[0.7, 12, 8]} />
          <meshLambertMaterial color="#f7f5ee" transparent opacity={0.76} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}

export function Sky({ quality }: { quality: number }) {
  return (
    <group>
      <mesh position={[0, 1.5, -8]} scale={[18, 10, 1]} frustumCulled={false}>
        <planeGeometry args={[1, 1]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} depthWrite={false} />
      </mesh>

      <Cloud position={[-5.2, 2.35, -6.8]} scale={1.45} />
      <Cloud position={[4.9, 2.65, -7]} scale={quality >= 2 ? 1.7 : 1.45} />
      {quality >= 2 && <Cloud position={[0.7, 3.6, -7.3]} scale={0.95} />}
    </group>
  )
}
