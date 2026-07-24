import { useGLTF } from '@react-three/drei'
import { useMemo } from 'react'
import * as THREE from 'three'

interface GltfPartProps {
  src: string
  position?: [number, number, number]
  rotation?: [number, number, number]
  scale?: number | [number, number, number]
}

export function GltfPart({ src, position, rotation, scale = 1 }: GltfPartProps) {
  const gltf = useGLTF(src)
  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true)
    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true
        object.receiveShadow = true
        object.frustumCulled = true
      }
    })
    return clone
  }, [gltf.scene])

  return <primitive object={scene} position={position} rotation={rotation} scale={scale} />
}

if (typeof window !== 'undefined') {
  useGLTF.preload('/models/head.glb')
  useGLTF.preload('/models/torso.glb')
  useGLTF.preload('/models/upper-arm.glb')
  useGLTF.preload('/models/forearm.glb')
  useGLTF.preload('/models/hand.glb')
  useGLTF.preload('/models/pencil.glb')
}
