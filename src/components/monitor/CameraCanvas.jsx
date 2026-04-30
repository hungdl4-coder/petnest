// src/components/monitor/CameraCanvas.jsx
import { useEffect, useRef, useState } from 'react'

// Target positions per room/state [x_ratio, y_ratio] of canvas W/H
const PET_TARGETS = {
  grooming: {
    waiting:  [0.45, 0.75],
    bathing:  [0.50, 0.50],
    drying:   [0.50, 0.50],
    done:     [0.55, 0.75],
  },
  hotel: {
    sleeping: [0.27, 0.60],
    waking:   [0.27, 0.57],
    eating:   [0.72, 0.63],
    playing:  [0.50, 0.60],
  },
  waiting: {
    sitting:        [0.28, 0.57],
    looking_around: [0.28, 0.57],
    lying_down:     [0.50, 0.74],
  },
}

function drawBackground(ctx, W, H) {
  // Wall gradient
  const wg = ctx.createLinearGradient(0, 0, 0, H * 0.62)
  wg.addColorStop(0, '#080810')
  wg.addColorStop(1, '#0f0f1e')
  ctx.fillStyle = wg
  ctx.fillRect(0, 0, W, H * 0.62)

  // Wall horizontal texture lines
  ctx.strokeStyle = 'rgba(255,255,255,0.025)'
  ctx.lineWidth = 1
  for (let y = 0; y < H * 0.62; y += 14) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
  }

  // Floor gradient
  const fg = ctx.createLinearGradient(0, H * 0.62, 0, H)
  fg.addColorStop(0, '#141422')
  fg.addColorStop(1, '#0e0e1c')
  ctx.fillStyle = fg
  ctx.fillRect(0, H * 0.62, W, H * 0.38)

  // Wall/floor divider
  ctx.strokeStyle = '#252540'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.moveTo(0, H * 0.62); ctx.lineTo(W, H * 0.62); ctx.stroke()

  // Floor vertical wood grain
  ctx.strokeStyle = 'rgba(255,255,255,0.02)'
  ctx.lineWidth = 1
  for (let x = 0; x < W; x += 20) {
    ctx.beginPath(); ctx.moveTo(x, H * 0.62); ctx.lineTo(x, H); ctx.stroke()
  }
}

function drawGroomingProps(ctx, W, H) {
  const cx = W / 2
  const tableTop = H * 0.54
  const tW = 140, tH = 22, legH = 42

  // Table top
  const tg = ctx.createLinearGradient(0, tableTop, 0, tableTop + tH)
  tg.addColorStop(0, '#303050'); tg.addColorStop(1, '#222235')
  ctx.fillStyle = tg
  ctx.beginPath()
  ctx.roundRect(cx - tW / 2, tableTop, tW, tH, 4)
  ctx.fill()
  ctx.strokeStyle = '#404060'; ctx.lineWidth = 1; ctx.stroke()

  // Table legs
  ctx.fillStyle = '#1e1e35'
  ctx.fillRect(cx - tW / 2 + 10, tableTop + tH, 8, legH)
  ctx.fillRect(cx + tW / 2 - 18, tableTop + tH, 8, legH)

  // Overhead lamp pole
  ctx.strokeStyle = '#2a2a45'; ctx.lineWidth = 3
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, 22); ctx.stroke()

  // Lamp shade
  ctx.fillStyle = '#252540'
  ctx.beginPath()
  ctx.moveTo(cx - 20, 22); ctx.lineTo(cx + 20, 22)
  ctx.lineTo(cx + 13, 38); ctx.lineTo(cx - 13, 38)
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = '#3a3a60'; ctx.lineWidth = 1; ctx.stroke()

  // Lamp warm glow
  const lg = ctx.createRadialGradient(cx, 38, 0, cx, 38, 90)
  lg.addColorStop(0, 'rgba(255,220,100,0.13)'); lg.addColorStop(1, 'rgba(255,220,100,0)')
  ctx.fillStyle = lg
  ctx.fillRect(cx - 90, 20, 180, 180)

  // Wall shelf
  ctx.fillStyle = '#252540'
  ctx.fillRect(W - 82, 42, 64, 7)
  ctx.strokeStyle = '#333355'; ctx.lineWidth = 1; ctx.strokeRect(W - 82, 42, 64, 7)

  // Tools on shelf (emoji drawn on canvas)
  ctx.font = '15px serif'
  ctx.fillText('🧴', W - 78, 40)
  ctx.fillText('✂️', W - 58, 40)
  ctx.fillText('🪮', W - 38, 40)
}

function drawHotelProps(ctx, W, H) {
  // Pet bed (lower-left)
  const bx = W * 0.13, by = H * 0.62, bw = 120, bh = 38
  ctx.fillStyle = '#1a1a30'
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill()
  ctx.strokeStyle = '#2a2a48'; ctx.lineWidth = 1; ctx.stroke()
  // Pillow
  ctx.fillStyle = '#2a2a52'
  ctx.beginPath(); ctx.roundRect(bx + 8, by + 7, 38, 24, 7); ctx.fill()
  // Blanket
  ctx.fillStyle = 'rgba(255,107,107,0.15)'
  ctx.strokeStyle = 'rgba(255,107,107,0.35)'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.roundRect(bx + 48, by + 9, 62, 22, 5); ctx.fill(); ctx.stroke()

  // Food bowl (lower-right)
  const bwlX = W * 0.73, bwlY = H * 0.70
  ctx.fillStyle = '#2a2a42'
  ctx.beginPath(); ctx.ellipse(bwlX, bwlY, 24, 11, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#3a3a58'; ctx.lineWidth = 1.5; ctx.stroke()
  ctx.fillStyle = '#6B3A1F'
  ctx.beginPath(); ctx.ellipse(bwlX, bwlY - 3, 16, 6, 0, 0, Math.PI * 2); ctx.fill()

  // Toy ball
  ctx.fillStyle = '#FF6B6B'
  ctx.beginPath(); ctx.arc(W * 0.55, H * 0.74, 9, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#FF9999'; ctx.lineWidth = 1; ctx.stroke()

  // Window on wall (decorative)
  ctx.strokeStyle = '#1e1e35'; ctx.lineWidth = 2
  ctx.strokeRect(W * 0.72, H * 0.08, 60, 45)
  ctx.strokeStyle = '#252545'; ctx.lineWidth = 1
  ctx.beginPath(); ctx.moveTo(W * 0.72 + 30, H * 0.08); ctx.lineTo(W * 0.72 + 30, H * 0.08 + 45); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(W * 0.72, H * 0.08 + 22); ctx.lineTo(W * 0.72 + 60, H * 0.08 + 22); ctx.stroke()
  // Stars through window
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '6px serif'
  ctx.fillText('★', W * 0.72 + 8, H * 0.08 + 14)
  ctx.fillText('★', W * 0.72 + 42, H * 0.08 + 10)
}

function drawWaitingProps(ctx, W, H) {
  const bench = (cx) => {
    const by = H * 0.61
    ctx.fillStyle = '#251e3a'
    ctx.fillRect(cx - 55, by, 110, 15)
    ctx.strokeStyle = '#352a50'; ctx.lineWidth = 1; ctx.strokeRect(cx - 55, by, 110, 15)
    // Back rest
    ctx.fillStyle = '#201835'
    ctx.fillRect(cx - 55, by - 22, 110, 12)
    ctx.strokeStyle = '#302545'; ctx.lineWidth = 1; ctx.strokeRect(cx - 55, by - 22, 110, 12)
    // Legs
    ctx.fillStyle = '#1a1228'
    ctx.fillRect(cx - 45, by + 15, 7, 22)
    ctx.fillRect(cx + 38, by + 15, 7, 22)
  }
  bench(W * 0.28)
  bench(W * 0.72)

  // Potted plant corner
  ctx.font = '30px serif'
  ctx.fillText('🪴', 8, H * 0.73)

  // Number sign on wall
  ctx.fillStyle = '#1e1e35'
  ctx.fillRect(W * 0.44, H * 0.12, 80, 30)
  ctx.strokeStyle = '#2a2a50'; ctx.lineWidth = 1; ctx.strokeRect(W * 0.44, H * 0.12, 80, 30)
  ctx.fillStyle = 'rgba(124,245,162,0.5)'; ctx.font = 'bold 11px monospace'
  ctx.fillText('WAITING', W * 0.44 + 8, H * 0.12 + 20)
}

function drawPet(ctx, pet, pos, frame) {
  const { x, y } = pos

  // State-based Y oscillation
  let dy = 0
  if (pet.state === 'playing') dy = Math.sin(frame * 0.18) * 7
  else if (pet.state === 'eating') dy = Math.sin(frame * 0.12) * 2 + 2
  else if (pet.state === 'waking') dy = Math.sin(frame * 0.06) * 3

  // Glow halo
  ctx.shadowColor = pet.color
  ctx.shadowBlur = pet.state === 'done' ? 28 : 16

  // Main emoji
  ctx.font = '30px serif'
  ctx.fillText(pet.emoji, x - 15, y + dy)
  ctx.shadowBlur = 0

  // State FX
  if (pet.state === 'bathing') {
    ctx.font = '11px serif'
    const drops = [[-22, -18], [18, -12], [-16, -4], [20, -22], [0, -26]]
    drops.forEach(([dx2, dy2], i) => {
      const alpha = (Math.sin((frame + i * 13) * 0.2) + 1) / 2
      ctx.globalAlpha = alpha * 0.75
      ctx.fillText('💧', x + dx2, y + dy2 + dy - (frame % 30) * 0.2)
    })
    ctx.globalAlpha = 1
  }

  if (pet.state === 'drying') {
    ctx.strokeStyle = 'rgba(180,200,255,0.35)'; ctx.lineWidth = 1.5
    for (let i = 0; i < 4; i++) {
      const wx = x + 20 + i * 10 + (frame % 25) * 0.8
      ctx.beginPath()
      ctx.moveTo(wx, y - 8 + dy)
      ctx.bezierCurveTo(wx + 5, y - 2 + dy, wx - 3, y + 5 + dy, wx + 4, y + 12 + dy)
      ctx.stroke()
    }
  }

  if (pet.state === 'sleeping' || pet.state === 'lying_down') {
    const t = frame % 80
    ctx.font = '12px serif'; ctx.globalAlpha = t / 80
    ctx.fillText('z', x + 18, y - 4 - t * 0.12 + dy)
    if (t > 25) {
      ctx.font = '16px serif'; ctx.globalAlpha = (t - 25) / 55
      ctx.fillText('z', x + 26, y - 14 - (t - 25) * 0.15 + dy)
    }
    ctx.globalAlpha = 1
  }

  if (pet.state === 'done' || pet.state === 'waking') {
    ctx.font = '12px serif'
    const sparks = [[-26, -22], [20, -18], [-20, -6], [22, -4], [0, -28]]
    sparks.forEach(([dx2, dy2], i) => {
      const alpha = (Math.sin((frame + i * 11) * 0.25) + 1) / 2
      ctx.globalAlpha = alpha * 0.9
      ctx.fillText('✨', x + dx2, y + dy2 + dy)
    })
    ctx.globalAlpha = 1
  }

  if (pet.state === 'playing') {
    // Trail dots
    ctx.fillStyle = pet.color
    ctx.globalAlpha = 0.3
    ctx.beginPath(); ctx.arc(x - 5, y + 10 - dy * 0.5, 3, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 0.15
    ctx.beginPath(); ctx.arc(x - 15, y + 8 - dy * 0.25, 2, 0, Math.PI * 2); ctx.fill()
    ctx.globalAlpha = 1
  }

  // Name + state label
  const labelW = 68
  ctx.fillStyle = 'rgba(13,13,20,0.85)'
  ctx.fillRect(x - 18, y + 16 + dy, labelW, 18)
  ctx.fillStyle = pet.color; ctx.font = 'bold 9px monospace'
  ctx.fillText(pet.name, x - 14, y + 26 + dy)
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = '8px monospace'
  ctx.fillText(pet.stateLabel, x - 14, y + 32 + dy)
}

function drawHUD(ctx, W, H, roomLabel, time, frame) {
  // Scanline effect (CCTV feel)
  for (let y = 0; y < H; y += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.055)'
    ctx.fillRect(0, y + 2, W, 2)
  }

  // Subtle vignette
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.8)
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,0.35)')
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H)

  // REC dot (blink every 60 frames)
  if (frame % 120 < 60) {
    ctx.fillStyle = '#FF4444'
    ctx.beginPath(); ctx.arc(14, 14, 5, 0, Math.PI * 2); ctx.fill()
  }

  // LIVE text
  ctx.fillStyle = 'rgba(255,60,60,0.9)'; ctx.font = 'bold 10px monospace'
  ctx.fillText('● LIVE', 24, 18)

  // Timestamp (top-right)
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '10px monospace'
  ctx.fillText(time, W - 65, 16)

  // Room label (bottom-left pill)
  ctx.fillStyle = 'rgba(13,13,20,0.75)'
  ctx.beginPath(); ctx.roundRect(8, H - 26, 130, 18, 4); ctx.fill()
  ctx.fillStyle = 'rgba(124,245,162,0.7)'; ctx.font = '9px monospace'
  ctx.fillText(roomLabel, 14, H - 14)
}

export default function CameraCanvas({ roomId, roomLabel, pets }) {
  const canvasRef = useRef(null)
  const frameRef = useRef(0)
  const animRef = useRef(null)
  const posRef = useRef({}) // { petId: { x, y } }
  const petsRef = useRef(pets)
  const [time, setTime] = useState('')

  // Keep petsRef in sync with latest pets prop (avoids stale closure in rAF)
  useEffect(() => {
    petsRef.current = pets
  }, [pets])

  // Clock update
  useEffect(() => {
    setTime(new Date().toLocaleTimeString('vi-VN'))
    const t = setInterval(() => setTime(new Date().toLocaleTimeString('vi-VN')), 1000)
    return () => clearInterval(t)
  }, [])

  // Init pet positions on first render
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    pets.forEach((pet) => {
      if (!posRef.current[pet.id]) {
        const [rx, ry] = PET_TARGETS[pet.room]?.[pet.state] || [0.5, 0.65]
        posRef.current[pet.id] = { x: canvas.width * rx, y: canvas.height * ry }
      }
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Animation loop — only depends on roomId/roomLabel, reads pets via petsRef
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width, H = canvas.height

    const draw = () => {
      frameRef.current++
      const frame = frameRef.current
      const currentPets = petsRef.current
      const currentTime = new Date().toLocaleTimeString('vi-VN')

      // Interpolate pet positions toward targets
      currentPets.forEach((pet) => {
        const [rx, ry] = PET_TARGETS[pet.room]?.[pet.state] || [0.5, 0.65]
        const tx = W * rx, ty = H * ry
        if (!posRef.current[pet.id]) posRef.current[pet.id] = { x: tx, y: ty }
        const pos = posRef.current[pet.id]
        pos.x += (tx - pos.x) * 0.015
        pos.y += (ty - pos.y) * 0.015
      })

      // Draw layers
      drawBackground(ctx, W, H)
      if (roomId === 'grooming') drawGroomingProps(ctx, W, H)
      if (roomId === 'hotel')    drawHotelProps(ctx, W, H)
      if (roomId === 'waiting')  drawWaitingProps(ctx, W, H)

      // Draw all pets in this room
      currentPets.forEach((pet) => {
        const pos = posRef.current[pet.id] || { x: W / 2, y: H * 0.65 }
        drawPet(ctx, pet, pos, frame)
      })

      drawHUD(ctx, W, H, roomLabel, currentTime, frame)
      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [roomId, roomLabel])

  return (
    <div className="relative bg-bg rounded-2xl overflow-hidden border border-accent/20 shadow-[0_0_40px_rgba(124,245,162,0.05)]">
      <canvas ref={canvasRef} width={640} height={360} className="w-full" />
    </div>
  )
}
