import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { createBoardTexture } from './textures'
import { sceneObject } from '../../lib/theatre'
import { useTheatreValueRef } from '../../lib/useTheatreValueRef'
import { damp } from '../../lib/math'

export function SketchBoard() {
  const group = useRef<THREE.Group>(null)
  const texture = useMemo(() => createBoardTexture(), [])
  const values = useTheatreValueRef(sceneObject)

  useEffect(() => () => texture.dispose(), [texture])

  useFrame((_, delta) => {
    if (!group.current) return
    group.current.rotation.z = damp(group.current.rotation.z, values.current.boardTilt, 5, delta)
  })

  return (
    <group ref={group} position={[2.62, 0.6, -0.2]} rotation={[0.025, -0.2, 0.08]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.25, 2.45, 0.12]} />
        <meshStandardMaterial color="#b99d75" roughness={0.86} />
      </mesh>
      <mesh position={[0, 0, 0.068]}>
        <planeGeometry args={[3.06, 2.25]} />
        <meshStandardMaterial map={texture} color="#f1e8d8" roughness={0.9} />
      </mesh>
    </group>
  )
}
