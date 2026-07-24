import { Bloom, EffectComposer, Noise, SMAA, Vignette } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'

export function PostEffects({ quality }: { quality: number }) {
  if (quality <= 0) return null

  return (
    <EffectComposer multisampling={quality >= 2 ? 4 : 0} enableNormalPass={false}>
      {quality === 1 && <SMAA />}
      <Bloom intensity={0.14} luminanceThreshold={0.95} luminanceSmoothing={0.28} mipmapBlur={quality >= 2} />
      {quality >= 2 && <Noise opacity={0.018} blendFunction={BlendFunction.SOFT_LIGHT} />}
      <Vignette eskil={false} offset={0.12} darkness={0.35} />
    </EffectComposer>
  )
}
