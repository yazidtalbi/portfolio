import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { sceneObject } from '../../lib/theatre'
import { useTheatreValueRef } from '../../lib/useTheatreValueRef'

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  varying vec2 vUv;
  varying float vFold;

  void main() {
    vUv = uv;
    vec3 p = position;

    float longFold = sin(uv.x * 17.0 + uTime * 0.34) * 0.11;
    float crossFold = sin(uv.y * 8.0 - uTime * 0.22 + uv.x * 3.0) * 0.08;
    float drape = -pow(abs(uv.x - 0.5) * 1.75, 1.35) * 0.78;
    float edge = smoothstep(0.0, 0.28, min(uv.x, 1.0 - uv.x));

    p.z += (longFold + crossFold) * (0.35 + uEnergy) * edge;
    p.y += drape + sin(uv.x * 5.0) * 0.05;
    vFold = longFold + crossFold;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying float vFold;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }

  void main() {
    vec3 darkRed = vec3(0.19, 0.018, 0.014);
    vec3 warmRed = vec3(0.67, 0.075, 0.045);
    float stripes = 0.5 + 0.5 * sin(vUv.x * 37.0 + vFold * 18.0);
    float light = smoothstep(-0.2, 0.2, vFold) * 0.45 + stripes * 0.14;
    float edgeShade = smoothstep(0.0, 0.18, min(vUv.y, 1.0 - vUv.y));
    float grain = (hash(vUv * 1200.0 + uTime * 0.01) - 0.5) * 0.06;
    vec3 color = mix(darkRed, warmRed, clamp(light + edgeShade * 0.25, 0.0, 1.0));
    gl_FragColor = vec4(color + grain, 1.0);
  }
`

export function Canopy({ quality }: { quality: number }) {
  const material = useRef<THREE.ShaderMaterial>(null)
  const values = useTheatreValueRef(sceneObject)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uEnergy: { value: 0.35 },
    }),
    [],
  )

  useFrame(({ clock }) => {
    if (!material.current) return
    material.current.uniforms.uTime.value = clock.elapsedTime
    material.current.uniforms.uEnergy.value = values.current.canopyEnergy
  })

  return (
    <mesh position={[0, 3.68, -0.95]} rotation={[1.25, 0, 0.02]} scale={[1.22, 1, 1]} receiveShadow>
      <planeGeometry args={[10.5, 5.1, quality >= 2 ? 72 : 32, quality >= 2 ? 40 : 20]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
