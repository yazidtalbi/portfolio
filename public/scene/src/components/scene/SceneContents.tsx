import { AdaptiveDpr, PerformanceMonitor, useDetectGPU } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { useEffect, type Dispatch, type SetStateAction } from 'react'
import { CameraDirector } from './CameraDirector'
import { Character } from './Character'
import { Canopy } from './Canopy'
import { Desk } from './Desk'
import { Monitor } from './Monitor'
import { SketchBoard } from './SketchBoard'
import { Sky } from './Sky'
import { PostEffects } from './PostEffects'

interface SceneContentsProps {
  quality: number
  onQualityChange: Dispatch<SetStateAction<number>>
}

function QualityDirector({ onQualityChange }: Pick<SceneContentsProps, 'onQualityChange'>) {
  const gpu = useDetectGPU()
  const setDpr = useThree((state) => state.setDpr)

  useEffect(() => {
    const tier = Math.max(0, Math.min(3, gpu.tier ?? 2))
    const quality = gpu.isMobile ? Math.min(tier, 1) : tier
    onQualityChange(quality)
    setDpr(quality <= 0 ? 0.8 : quality === 1 ? 1 : Math.min(window.devicePixelRatio, 1.75))
  }, [gpu.isMobile, gpu.tier, onQualityChange, setDpr])

  return <AdaptiveDpr pixelated={gpu.tier === 0} />
}

export function SceneContents({ quality, onQualityChange }: SceneContentsProps) {
  return (
    <>
      <color attach="background" args={['#7ba4d1']} />
      <fog attach="fog" args={['#8eb3d8', 12, 28]} />

      <QualityDirector onQualityChange={onQualityChange} />
      <PerformanceMonitor
        flipflops={3}
        onDecline={() => onQualityChange((current) => Math.max(0, current - 1))}
      />

      <CameraDirector />
      <Sky quality={quality} />
      <Canopy quality={quality} />

      <hemisphereLight args={['#dcecff', '#795c45', 1.35]} />
      <directionalLight
        castShadow
        color="#ffe0b5"
        intensity={3.2}
        position={[-3.5, 6.5, 5.5]}
        shadow-mapSize-width={quality >= 2 ? 2048 : 1024}
        shadow-mapSize-height={quality >= 2 ? 2048 : 1024}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-5}
        shadow-bias={-0.00025}
      />
      <pointLight color="#a9d2ff" intensity={1.6} position={[3.5, 2.8, 3]} distance={10} />

      <group position={[0, -0.05, 0]}>
        <Desk />
        <Monitor />
        <SketchBoard />
        <Character quality={quality} />
      </group>

      <PostEffects quality={quality} />
    </>
  )
}
