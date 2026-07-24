import * as THREE from 'three'

const makeCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D context is unavailable')
  return { canvas, context }
}

export const createMonitorTexture = () => {
  const { canvas, context: ctx } = makeCanvas(1024, 640)

  ctx.fillStyle = '#20242b'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.fillStyle = '#353a43'
  ctx.fillRect(0, 0, canvas.width, 58)
  ctx.fillRect(0, 58, 190, canvas.height - 58)
  ctx.fillRect(860, 58, 164, canvas.height - 58)

  ctx.fillStyle = '#59616d'
  for (let i = 0; i < 12; i += 1) ctx.fillRect(25 + i * 31, 19, 18, 18)

  ctx.fillStyle = '#87909c'
  ctx.font = '18px system-ui'
  const labels = ['Pages', 'Layers', 'Assets', 'Components', 'Frame', 'Group', 'Image']
  labels.forEach((label, i) => ctx.fillText(label, 24, 105 + i * 44))

  ctx.fillStyle = '#16191e'
  ctx.fillRect(190, 58, 670, 582)

  const cardX = [250, 465, 680]
  cardX.forEach((x, index) => {
    ctx.fillStyle = '#f3f0e9'
    ctx.fillRect(x, 110, 170, 410)
    ctx.fillStyle = '#b9c0c8'
    ctx.fillRect(x + 18, 138, 134, 14)
    ctx.fillStyle = index === 0 ? '#9daeb6' : index === 1 ? '#879b7e' : '#9a846d'
    ctx.beginPath()
    if (index === 0) {
      ctx.arc(x + 85, 220, 48, Math.PI, 0)
      ctx.fill()
    } else if (index === 1) {
      ctx.fillRect(x + 60, 176, 50, 100)
      ctx.fillStyle = '#6a795e'
      ctx.fillRect(x + 80, 156, 10, 45)
    } else {
      ctx.fillRect(x + 42, 180, 88, 92)
      ctx.fillStyle = '#57483d'
      ctx.fillRect(x + 50, 272, 12, 58)
      ctx.fillRect(x + 110, 272, 12, 58)
    }
    ctx.fillStyle = '#c4c7c9'
    for (let row = 0; row < 5; row += 1) {
      ctx.fillRect(x + 25, 330 + row * 30, 120 - row * 8, 9)
    }
    ctx.fillStyle = '#d5c3a1'
    ctx.fillRect(x + 28, 482, 25, 18)
    ctx.fillStyle = '#b8ada0'
    ctx.fillRect(x + 61, 482, 25, 18)
    ctx.fillStyle = '#8a765f'
    ctx.fillRect(x + 94, 482, 25, 18)
  })

  ctx.fillStyle = '#8c95a0'
  for (let i = 0; i < 10; i += 1) {
    ctx.fillRect(884, 100 + i * 45, 108, 10)
    ctx.fillStyle = '#5f6874'
    ctx.fillRect(884, 118 + i * 45, 82, 8)
    ctx.fillStyle = '#8c95a0'
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export const createBoardTexture = () => {
  const { canvas, context: ctx } = makeCanvas(1024, 720)

  ctx.fillStyle = '#e7ddc9'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  const wash = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
  wash.addColorStop(0, 'rgba(255,255,255,0.4)')
  wash.addColorStop(1, 'rgba(128,98,67,0.12)')
  ctx.fillStyle = wash
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  ctx.strokeStyle = '#8d8273'
  ctx.lineWidth = 3
  ctx.strokeRect(36, 34, 952, 650)

  ctx.lineWidth = 2
  ctx.font = '16px Georgia'
  ctx.fillStyle = '#776d61'
  ctx.fillText('WIREFRAME / ITERATION 03', 62, 72)

  const drawCard = (x: number, y: number, w: number, h: number) => {
    ctx.strokeRect(x, y, w, h)
    ctx.strokeRect(x + 18, y + 20, w - 36, 74)
    ctx.beginPath()
    ctx.moveTo(x + 18, y + 20)
    ctx.lineTo(x + w - 18, y + 94)
    ctx.moveTo(x + w - 18, y + 20)
    ctx.lineTo(x + 18, y + 94)
    ctx.stroke()
    for (let i = 0; i < 4; i += 1) ctx.strokeRect(x + 18, y + 120 + i * 30, w - 60 - i * 10, 8)
  }

  drawCard(66, 112, 170, 360)
  drawCard(260, 112, 170, 360)

  ctx.strokeRect(470, 112, 468, 300)
  ctx.strokeRect(494, 138, 300, 120)
  ctx.beginPath()
  ctx.moveTo(494, 138)
  ctx.lineTo(794, 258)
  ctx.moveTo(794, 138)
  ctx.lineTo(494, 258)
  ctx.stroke()
  ctx.strokeRect(812, 138, 102, 120)

  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      ctx.strokeRect(494 + col * 142, 286 + row * 86, 112, 58)
    }
  }

  ctx.globalAlpha = 0.1
  for (let i = 0; i < 3500; i += 1) {
    ctx.fillStyle = Math.random() > 0.5 ? '#5b4733' : '#ffffff'
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1)
  }
  ctx.globalAlpha = 1

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}
