import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { cameraObject } from '../../lib/theatre'
import { useTheatreValueRef } from '../../lib/useTheatreValueRef'
import { damp } from '../../lib/math'

export function CameraDirector() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera
  const values = useTheatreValueRef(cameraObject)
  const target = useRef(new THREE.Vector3())

  useFrame(({ pointer }, delta) => {
    const v = values.current
    const parallaxX = pointer.x * 0.08
    const parallaxY = pointer.y * 0.045

    camera.position.x = damp(camera.position.x, v.x + parallaxX, 5, delta)
    camera.position.y = damp(camera.position.y, v.y + parallaxY, 5, delta)
    camera.position.z = damp(camera.position.z, v.z, 5, delta)
    camera.fov = damp(camera.fov, v.fov, 5, delta)

    target.current.set(v.targetX + pointer.x * 0.035, v.targetY + pointer.y * 0.02, v.targetZ)
    camera.lookAt(target.current)
    camera.updateProjectionMatrix()
  })

  return null
}
