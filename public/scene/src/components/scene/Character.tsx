import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { characterObject } from '../../lib/theatre'
import { useTheatreValueRef } from '../../lib/useTheatreValueRef'
import { damp } from '../../lib/math'
import { GltfPart } from './GltfPart'

export function Character({ quality }: { quality: number }) {
  const root = useRef<THREE.Group>(null)
  const torso = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const upperArm = useRef<THREE.Group>(null)
  const forearm = useRef<THREE.Group>(null)
  const pencil = useRef<THREE.Group>(null)
  const values = useTheatreValueRef(characterObject)

  useFrame(({ clock, pointer }, delta) => {
    const t = clock.elapsedTime
    const v = values.current

    if (root.current) {
      root.current.rotation.y = damp(root.current.rotation.y, v.bodyTurn, 4, delta)
    }

    if (torso.current) {
      const breath = Math.sin(t * 1.45) * 0.007
      torso.current.scale.y = 1 + breath
      torso.current.rotation.z = Math.sin(t * 0.48) * 0.006
    }

    if (head.current) {
      const targetYaw = v.headTurn + pointer.x * 0.035
      head.current.rotation.y = damp(head.current.rotation.y, targetYaw, 5.5, delta)
      head.current.rotation.x = damp(head.current.rotation.x, -0.04 + pointer.y * 0.018, 5.5, delta)
      head.current.rotation.z = Math.sin(t * 0.55) * 0.01
    }

    if (upperArm.current) {
      upperArm.current.rotation.z = damp(upperArm.current.rotation.z, -1.03 - v.armReach * 0.18, 5, delta)
      upperArm.current.rotation.x = damp(upperArm.current.rotation.x, 0.15 + v.armReach * 0.1, 5, delta)
    }

    if (forearm.current) {
      forearm.current.rotation.z = damp(forearm.current.rotation.z, 0.78 - v.armReach * 0.26, 5, delta)
      forearm.current.rotation.x = damp(forearm.current.rotation.x, -0.1 + v.armReach * 0.18, 5, delta)
    }

    if (pencil.current) {
      pencil.current.rotation.y = Math.sin(t * 1.15) * 0.025
      pencil.current.position.y = Math.sin(t * 1.15) * 0.008
    }
  })

  return (
    <group ref={root} position={[0.18, -0.35, 0.78]}>
      <group ref={torso}>
        <GltfPart src="/models/torso.glb" position={[0, -0.02, 0]} scale={[1.18, 1.12, 1.08]} />
      </group>

      <group ref={head} position={[-0.05, 1.42, 0.04]} rotation={[0, 1.22, 0]}>
        <GltfPart src="/models/head.glb" scale={0.92} />
      </group>

      <group ref={upperArm} position={[0.9, 1.05, -0.05]} rotation={[0.15, -0.08, -1.03]}>
        <GltfPart src="/models/upper-arm.glb" position={[0, 0.5, 0]} scale={1.04} />
        <group ref={forearm} position={[0, 1.02, 0]} rotation={[-0.1, 0.08, 0.78]}>
          <GltfPart src="/models/forearm.glb" position={[0, 0.48, 0]} scale={1.02} />
          <group position={[0, 0.95, 0]} rotation={[0.12, -0.05, 0.1]}>
            <GltfPart src="/models/hand.glb" position={[0, 0.12, 0]} scale={0.95} />
            <group ref={pencil} position={[0.05, 0.25, -0.03]} rotation={[0.08, 0.15, -0.65]}>
              <GltfPart src="/models/pencil.glb" scale={0.9} />
            </group>
          </group>
        </group>
      </group>

      {quality >= 2 && (
        <mesh position={[-0.02, 0.52, 0.56]} rotation={[0.1, 0, 0]} castShadow>
          <torusGeometry args={[0.58, 0.035, 10, 48, Math.PI * 1.6]} />
          <meshStandardMaterial color="#d2b98c" metalness={0.25} roughness={0.55} />
        </mesh>
      )}
    </group>
  )
}
