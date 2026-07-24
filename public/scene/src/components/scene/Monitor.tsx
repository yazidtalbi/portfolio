import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { sceneObject } from '../../lib/theatre'
import { useTheatreValueRef } from '../../lib/useTheatreValueRef'
import { createMonitorTexture } from './textures'

export function Monitor() {
  const glow = useRef<THREE.MeshStandardMaterial>(null)
  const values = useTheatreValueRef(sceneObject)
  const texture = useMemo(() => createMonitorTexture(), [])

  useEffect(() => () => texture.dispose(), [texture])

  useFrame(() => {
    if (!glow.current) return
    glow.current.emissiveIntensity = 0.25 + values.current.screenGlow * 0.55
  })

  return (
    <group position={[-2.55, 0.38, -0.38]} rotation={[0.015, 0.16, -0.025]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.35, 2.16, 0.16]} />
        <meshStandardMaterial color="#20242a" metalness={0.5} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0, 0.088]}>
        <planeGeometry args={[3.12, 1.92]} />
        <meshStandardMaterial
          ref={glow}
          map={texture}
          emissive="#bfd9ff"
          emissiveMap={texture}
          emissiveIntensity={0.5}
          roughness={0.7}
          toneMapped={false}
        />
      </mesh>
      <mesh castShadow position={[0, -1.35, -0.02]}>
        <boxGeometry args={[0.17, 0.8, 0.17]} />
        <meshStandardMaterial color="#2f3339" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, -1.72, 0.02]}>
        <boxGeometry args={[1.38, 0.09, 0.62]} />
        <meshStandardMaterial color="#2a2d31" metalness={0.55} roughness={0.4} />
      </mesh>
    </group>
  )
}
