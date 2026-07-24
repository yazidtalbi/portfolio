import { Canvas } from '@react-three/fiber'
import { Suspense, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { SceneContents } from './scene/SceneContents'
import { clamp01 } from '../lib/math'
import { initializeTheatreStudio, project, sheet } from '../lib/theatre'

export default function RenaissanceScene() {
  const root = useRef<HTMLDivElement>(null)
  const progressBar = useRef<HTMLSpanElement>(null)
  const [quality, setQuality] = useState(2)

  useEffect(() => {
    void initializeTheatreStudio()
  }, [])

  useEffect(() => {
    let frame = 0
    let ready = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    project.ready.then(() => {
      ready = true
      if (reducedMotion) sheet.sequence.position = 1.15
    })

    const update = () => {
      frame = 0
      const element = root.current
      if (!element) return

      const rect = element.getBoundingClientRect()
      const travel = Math.max(1, element.offsetHeight - window.innerHeight)
      const progress = reducedMotion ? 0.23 : clamp01(-rect.top / travel)

      if (ready) sheet.sequence.position = progress * 5
      progressBar.current?.style.setProperty('--progress', progress.toString())
    }

    const requestUpdate = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', requestUpdate, { passive: true })
    window.addEventListener('resize', requestUpdate)

    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', requestUpdate)
      window.removeEventListener('resize', requestUpdate)
    }
  }, [])

  return (
    <main ref={root} className="scene-scroll">
      <section className="scene-sticky" aria-label="Interactive three-dimensional Renaissance design scene">
        <Canvas
          className="scene-canvas"
          dpr={[1, 2]}
          shadows
          camera={{ position: [0, 1.55, 7.1], fov: 46, near: 0.1, far: 70 }}
          gl={{
            antialias: quality > 0,
            alpha: false,
            powerPreference: 'high-performance',
            stencil: false,
          }}
          onCreated={({ gl }) => {
            gl.outputColorSpace = THREE.SRGBColorSpace
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
          }}
        >
          <Suspense fallback={null}>
            <SceneContents quality={quality} onQualityChange={setQuality} />
          </Suspense>
        </Canvas>

        <div className="scene-overlay">
          <header>
            <p className="scene-kicker">Product design · Renaissance craft</p>
            <h1 className="scene-title">The scholar’s studio, rebuilt as a real-time 3D scene.</h1>
          </header>

          <footer className="scene-footer">
            <div>
              <span>Scroll to direct the scene</span>
              <div className="scene-progress" aria-hidden="true">
                <span ref={progressBar} />
              </div>
            </div>
            <span>R3F · GLTF · shaders · Theatre.js</span>
          </footer>
        </div>
      </section>
    </main>
  )
}
