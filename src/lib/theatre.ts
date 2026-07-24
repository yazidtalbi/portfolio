import { getProject, types } from '@theatre/core'
import projectState from '../theatre/state.json'

export const project = getProject('Renaissance Product Designer', {
  state: projectState as any,
})

export const sheet = project.sheet('Main')

export const cameraObject = sheet.object('Camera', {
  x: types.number(0, { range: [-4, 4] }),
  y: types.number(1.55, { range: [-2, 5] }),
  z: types.number(7.1, { range: [2, 12] }),
  targetX: types.number(0, { range: [-4, 4] }),
  targetY: types.number(0.82, { range: [-2, 5] }),
  targetZ: types.number(0, { range: [-4, 4] }),
  fov: types.number(46, { range: [25, 75] }),
})

export const characterObject = sheet.object('Character', {
  headTurn: types.number(1.22, { range: [0.7, 1.7] }),
  armReach: types.number(0, { range: [0, 1] }),
  bodyTurn: types.number(0, { range: [-0.35, 0.35] }),
})

export const sceneObject = sheet.object('Scene', {
  canopyEnergy: types.number(0.35, { range: [0, 1] }),
  screenGlow: types.number(0.45, { range: [0, 1.5] }),
  boardTilt: types.number(0.08, { range: [-0.3, 0.3] }),
})

export const initializeTheatreStudio = async () => {
  const enabled = import.meta.env.DEV && import.meta.env.PUBLIC_THEATRE_STUDIO !== 'false'
  if (!enabled || typeof window === 'undefined') return

  const [{ default: studio }, { default: extension }] = await Promise.all([
    import('@theatre/studio'),
    import('@theatre/r3f/dist/extension'),
  ])

  studio.initialize()
  studio.extend(extension)
}
