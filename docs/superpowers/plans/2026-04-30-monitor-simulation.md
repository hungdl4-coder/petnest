# Monitor Simulation Enhancement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Nâng cấp simulation camera từ emoji nảy tường thành trải nghiệm camera giám sát thực tế với phòng chi tiết, hành vi thú cưng theo state machine, và live dashboard.

**Architecture:** `useSimulation()` hook là source of truth → `CameraCanvas` nhận pets per room và vẽ rich scene → `PetStatusSidebar` consume metrics/feed → `ToastContainer` hiện notifications → `Monitor.jsx` wire tất cả lại.

**Tech Stack:** React 18, Canvas 2D API, requestAnimationFrame, react-i18next (existing), Tailwind CSS (existing)

---

## File Structure

| File | Action | Trách nhiệm |
|------|--------|-------------|
| `src/components/monitor/useSimulation.js` | **Create** | State machine engine, metrics, feed, toasts |
| `src/components/monitor/CameraCanvas.jsx` | **Rewrite** | Rich scene renderer, pet animations |
| `src/components/monitor/PetStatusSidebar.jsx` | **Rewrite** | Status cards, health metrics, activity feed |
| `src/components/monitor/ToastContainer.jsx` | **Create** | Toast notification UI |
| `src/pages/Monitor.jsx` | **Modify** | Wire useSimulation, pass data down, add ToastContainer |

---

## Task 1: Simulation Engine (`useSimulation.js`)

**Files:**
- Create: `src/components/monitor/useSimulation.js`

- [ ] **Step 1: Create the file with pet definitions and state machines**

```js
// src/components/monitor/useSimulation.js
import { useState, useEffect, useRef, useCallback } from 'react'

const PETS_DEF = [
  { id: 'mochi', name: 'Mochi', emoji: '🐱', color: '#7CF5A2', room: 'grooming', species: 'Mèo Anh lông ngắn' },
  { id: 'buddy', name: 'Buddy', emoji: '🐶', color: '#FF6B6B', room: 'hotel', species: 'Chó Golden Retriever' },
  { id: 'snow',  name: 'Snowball', emoji: '🐰', color: '#A78BFA', room: 'waiting', species: 'Thỏ trắng' },
]

export const ROOM_STATES = {
  grooming: [
    { state: 'waiting',  duration: 30,  mood: 'relaxing',      label: 'Đang chờ' },
    { state: 'bathing',  duration: 90,  mood: 'being_groomed', label: 'Đang tắm' },
    { state: 'drying',   duration: 60,  mood: 'being_groomed', label: 'Đang sấy' },
    { state: 'done',     duration: 20,  mood: 'just_done',     label: 'Hoàn thành' },
  ],
  hotel: [
    { state: 'sleeping', duration: 120, mood: 'sleeping',  label: 'Đang ngủ' },
    { state: 'waking',   duration: 10,  mood: 'happy',     label: 'Thức dậy' },
    { state: 'eating',   duration: 45,  mood: 'happy',     label: 'Đang ăn' },
    { state: 'playing',  duration: 60,  mood: 'happy',     label: 'Đang chơi' },
  ],
  waiting: [
    { state: 'sitting',        duration: 30, mood: 'relaxing', label: 'Đang ngồi' },
    { state: 'looking_around', duration: 15, mood: 'relaxing', label: 'Nhìn xung quanh' },
    { state: 'lying_down',     duration: 45, mood: 'sleeping', label: 'Nằm nghỉ' },
  ],
}

export const MOOD_MAP = {
  relaxing:      { emoji: '😌', label: 'Thư giãn' },
  being_groomed: { emoji: '🥰', label: 'Đang được chăm sóc' },
  just_done:     { emoji: '🎉', label: 'Vừa xong dịch vụ' },
  sleeping:      { emoji: '😴', label: 'Đang ngủ' },
  happy:         { emoji: '😊', label: 'Vui vẻ' },
}

const TOAST_TRIGGERS = {
  bathing: (name) => `🛁 ${name} bắt đầu được tắm!`,
  done:    (name) => `✨ ${name} đã grooming xong!`,
  eating:  (name) => `🍽️ ${name} đang dùng bữa`,
  waking:  (name) => `☀️ ${name} vừa thức dậy!`,
}

function fmt(date) {
  return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
}

function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)) }
```

- [ ] **Step 2: Add the `useSimulation` hook**

Append to the same file:

```js
export function useSimulation() {
  const [pets, setPets] = useState(() =>
    PETS_DEF.map((p) => {
      const s = ROOM_STATES[p.room][0]
      return { ...p, stateIdx: 0, state: s.state, stateTimer: s.duration,
               mood: s.mood, stateLabel: s.label, stateDuration: s.duration }
    })
  )

  const [metrics, setMetrics] = useState({ temp: 24.2, humidity: 58, activity: 40 })

  const [feed, setFeed] = useState([
    { id: 0, time: fmt(new Date(Date.now() - 5 * 60000)), text: 'Mochi bắt đầu buổi grooming hôm nay', petName: 'Mochi' },
    { id: 1, time: fmt(new Date(Date.now() - 2 * 60000)), text: 'Buddy đã ăn bữa sáng xong', petName: 'Buddy' },
  ])

  const [toasts, setToasts] = useState([])
  const feedId = useRef(2)

  // Main tick — advance state timers every second
  useEffect(() => {
    const tick = setInterval(() => {
      setPets((prev) => {
        const newFeed = []
        const newToasts = []
        const next = prev.map((pet) => {
          if (pet.stateTimer > 1) return { ...pet, stateTimer: pet.stateTimer - 1 }
          const states = ROOM_STATES[pet.room]
          const nextIdx = (pet.stateIdx + 1) % states.length
          const ns = states[nextIdx]
          newFeed.push({ id: feedId.current++, time: fmt(new Date()), text: `${pet.name} — ${ns.label}`, petName: pet.name })
          if (TOAST_TRIGGERS[ns.state]) {
            newToasts.push({ id: Date.now() + Math.random(), text: TOAST_TRIGGERS[ns.state](pet.name) })
          }
          return { ...pet, stateIdx: nextIdx, state: ns.state, stateTimer: ns.duration,
                   mood: ns.mood, stateLabel: ns.label, stateDuration: ns.duration }
        })
        if (newFeed.length) setFeed((f) => [...newFeed, ...f].slice(0, 8))
        if (newToasts.length) setToasts((t) => [...t, ...newToasts].slice(0, 3))
        return next
      })
    }, 1000)
    return () => clearInterval(tick)
  }, [])

  // Metrics fluctuation every 5s
  useEffect(() => {
    const tick = setInterval(() => {
      setPets((p) => {
        const active = p.filter((pet) => !['sleeping', 'lying_down', 'waiting'].includes(pet.state)).length
        setMetrics((m) => ({
          temp:     parseFloat(clamp(m.temp + (Math.random() - 0.5) * 0.4, 23, 26).toFixed(1)),
          humidity: Math.round(clamp(m.humidity + (Math.random() - 0.5) * 2, 50, 65)),
          activity: Math.round((active / p.length) * 100),
        }))
        return p
      })
    }, 5000)
    return () => clearInterval(tick)
  }, [])

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  return { pets, metrics, feed, toasts, dismissToast }
}
```

- [ ] **Step 3: Verify in browser**

Navigate to `/monitor` → switch to Simulation mode. Trước mắt chưa thấy gì thay đổi (chưa wire vào Monitor). Kiểm tra file không có syntax error bằng cách check Vite console.

- [ ] **Step 4: Commit**

```bash
git add src/components/monitor/useSimulation.js
git commit -m "feat: add simulation engine with state machines and metrics"
```

---

## Task 2: Camera Canvas — Rich Scene Renderer

**Files:**
- Rewrite: `src/components/monitor/CameraCanvas.jsx`

- [ ] **Step 1: Write the file skeleton + helper constants**

```jsx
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
```

- [ ] **Step 2: Write `drawBackground(ctx, W, H)` — wall + floor**

Append to file:

```js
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
```

- [ ] **Step 3: Write `drawGroomingProps(ctx, W, H)`**

Append to file:

```js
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
```

- [ ] **Step 4: Write `drawHotelProps(ctx, W, H)` and `drawWaitingProps(ctx, W, H)`**

Append to file:

```js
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
```

- [ ] **Step 5: Write `drawPet(ctx, pet, pos, frame)` — emoji + state animations**

Append to file:

```js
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
```

- [ ] **Step 6: Write `drawHUD(ctx, W, H, roomLabel, time, frame)` — scanlines + overlay**

Append to file:

```js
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
```

- [ ] **Step 7: Write the `CameraCanvas` React component**

Append to file:

```jsx
export default function CameraCanvas({ roomId, roomLabel, pets }) {
  const canvasRef = useRef(null)
  const frameRef = useRef(0)
  const animRef = useRef(null)
  const posRef = useRef({}) // { petId: { x, y } }
  const [time, setTime] = useState('')

  // Clock update
  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString('vi-VN')), 1000)
    return () => clearInterval(t)
  }, [])

  // Init pet positions
  useEffect(() => {
    pets.forEach((pet) => {
      if (!posRef.current[pet.id]) {
        const canvas = canvasRef.current
        if (!canvas) return
        const [rx, ry] = PET_TARGETS[pet.room]?.[pet.state] || [0.5, 0.65]
        posRef.current[pet.id] = { x: canvas.width * rx, y: canvas.height * ry }
      }
    })
  }, [pets])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width, H = canvas.height

    const draw = () => {
      frameRef.current++
      const frame = frameRef.current

      // Interpolate pet positions toward targets
      pets.forEach((pet) => {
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
      pets.forEach((pet) => {
        const pos = posRef.current[pet.id] || { x: W / 2, y: H * 0.65 }
        drawPet(ctx, pet, pos, frame)
      })

      drawHUD(ctx, W, H, roomLabel, time, frame)
      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [roomId, roomLabel, pets, time])

  return (
    <div className="relative bg-bg rounded-2xl overflow-hidden border border-accent/20 shadow-[0_0_40px_rgba(124,245,162,0.05)]">
      <canvas ref={canvasRef} width={640} height={360} className="w-full" />
    </div>
  )
}
```

- [ ] **Step 8: Verify canvas renders (need Monitor.jsx updated first — do step 8 after Task 4)**

- [ ] **Step 9: Commit**

```bash
git add src/components/monitor/CameraCanvas.jsx
git commit -m "feat: rewrite CameraCanvas with rich scene, pet animations, CCTV HUD"
```

---

## Task 3: Enhanced Sidebar (`PetStatusSidebar.jsx`)

**Files:**
- Rewrite: `src/components/monitor/PetStatusSidebar.jsx`

- [ ] **Step 1: Write the full component**

```jsx
// src/components/monitor/PetStatusSidebar.jsx
import { useTranslation } from 'react-i18next'
import { MOOD_MAP } from './useSimulation'

export default function PetStatusSidebar({ pets, metrics, feed }) {
  const { t } = useTranslation()

  return (
    <div className="w-full md:w-80 flex-shrink-0 flex flex-col gap-4">

      {/* Pet Status Cards */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h3 className="font-heading font-semibold text-foreground mb-4">{t('sidebar.title')}</h3>
        <div className="flex flex-col gap-4">
          {pets.map((pet) => {
            const mood = MOOD_MAP[pet.mood] || MOOD_MAP.relaxing
            const progress = Math.round(((pet.stateDuration - pet.stateTimer) / pet.stateDuration) * 100)
            return (
              <div key={pet.id} className="bg-bg rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ background: pet.color + '22' }}>
                    {pet.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground">{pet.name}</div>
                    <div className="text-muted text-xs truncate">{pet.species}</div>
                  </div>
                  <div className="text-lg" title={mood.label}>{mood.emoji}</div>
                </div>

                {/* State badge + progress */}
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded-full border"
                    style={{ color: pet.color, borderColor: pet.color + '44', background: pet.color + '11' }}>
                    {pet.stateLabel}
                  </span>
                  <span className="font-mono text-xs text-muted">{progress}%</span>
                </div>
                <div className="w-full bg-bg rounded-full h-1.5 border border-white/5">
                  <div className="h-1.5 rounded-full transition-all duration-1000"
                    style={{ width: `${progress}%`, background: pet.color }} />
                </div>

                {/* Mood label */}
                <p className="text-muted text-xs mt-2">{mood.emoji} {mood.label}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Health Metrics */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h4 className="font-mono text-xs text-muted uppercase tracking-wider mb-3">
          {t('sidebar.metrics')}
        </h4>
        <div className="flex flex-col gap-3">
          <MetricRow icon="🌡️" label={t('sidebar.temp')} value={`${metrics.temp}°C`} ratio={(metrics.temp - 23) / 3} color="#FF6B6B" />
          <MetricRow icon="💧" label={t('sidebar.humidity')} value={`${metrics.humidity}%`} ratio={(metrics.humidity - 50) / 15} color="#7CF5A2" />
          <MetricRow icon="⚡" label={t('sidebar.activity')} value={`${metrics.activity}%`} ratio={metrics.activity / 100} color="#F59E0B" />
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h4 className="font-mono text-xs text-muted uppercase tracking-wider mb-3">
          {t('sidebar.notifications')}
        </h4>
        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
          {feed.map((item) => (
            <div key={item.id} className="text-xs p-2 rounded-lg bg-bg border border-white/5">
              <p className="text-foreground">{item.text}</p>
              <p className="text-muted mt-0.5 font-mono">{item.time}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

function MetricRow({ icon, label, value, ratio, color }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-muted text-xs">{icon} {label}</span>
        <span className="font-mono text-xs text-foreground">{value}</span>
      </div>
      <div className="w-full bg-bg rounded-full h-1.5 border border-white/5">
        <div className="h-1.5 rounded-full transition-all duration-1000"
          style={{ width: `${Math.min(100, Math.max(0, ratio * 100))}%`, background: color }} />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Add i18n keys to `src/locales/vi.json`**

Trong section `"sidebar"`, thêm:

```json
"metrics": "Môi trường",
"temp": "Nhiệt độ phòng",
"humidity": "Độ ẩm",
"activity": "Mức hoạt động"
```

- [ ] **Step 3: Add i18n keys to `src/locales/en.json`**

Trong section `"sidebar"`, thêm:

```json
"metrics": "Environment",
"temp": "Room Temperature",
"humidity": "Humidity",
"activity": "Activity Level"
```

- [ ] **Step 4: Commit**

```bash
git add src/components/monitor/PetStatusSidebar.jsx src/locales/vi.json src/locales/en.json
git commit -m "feat: rewrite PetStatusSidebar with health metrics and live activity feed"
```

---

## Task 4: Toast Notifications + Wire Everything in Monitor.jsx

**Files:**
- Create: `src/components/monitor/ToastContainer.jsx`
- Modify: `src/pages/Monitor.jsx`

- [ ] **Step 1: Create `ToastContainer.jsx`**

```jsx
// src/components/monitor/ToastContainer.jsx
import { useEffect } from 'react'

export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 4000)
    return () => clearTimeout(t)
  }, [toast.id, onDismiss])

  return (
    <div
      className="pointer-events-auto bg-surface border border-accent/30 rounded-xl px-4 py-3 shadow-[0_0_20px_rgba(124,245,162,0.15)] max-w-xs animate-in"
      style={{ animation: 'slideIn 0.3s ease-out' }}
    >
      <p className="text-sm text-foreground">{toast.text}</p>
    </div>
  )
}
```

- [ ] **Step 2: Add slide-in animation to `src/index.css` (or `tailwind.config.js`)**

In `src/index.css`, append:

```css
@keyframes slideIn {
  from { opacity: 0; transform: translateX(60px); }
  to   { opacity: 1; transform: translateX(0); }
}
```

- [ ] **Step 3: Rewrite `src/pages/Monitor.jsx`**

```jsx
// src/pages/Monitor.jsx
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSimulation } from '../components/monitor/useSimulation'
import CameraCanvas from '../components/monitor/CameraCanvas'
import PetStatusSidebar from '../components/monitor/PetStatusSidebar'
import ImouLivePlayer from '../components/monitor/ImouLivePlayer'
import ToastContainer from '../components/monitor/ToastContainer'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'

const ROOMS = [
  { id: 'grooming', label: 'Grooming Room · Cam 1' },
  { id: 'hotel',    label: 'Pet Hotel · Cam 2' },
  { id: 'waiting',  label: 'Waiting Area · Cam 3' },
]

export default function Monitor() {
  const { t } = useTranslation()
  const [mode, setMode] = useState('simulation')
  const { pets, metrics, feed, toasts, dismissToast } = useSimulation()

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <SectionTitle label={t('monitor.label')} title={t('monitor.title')} subtitle={t('monitor.subtitle')} />
        <div className="flex gap-2 flex-shrink-0">
          <Button size="sm" variant={mode === 'simulation' ? 'primary' : 'outline'} onClick={() => setMode('simulation')}>
            {t('monitor.simulation')}
          </Button>
          <Button size="sm" variant={mode === 'live' ? 'primary' : 'outline'} onClick={() => setMode('live')}>
            {t('monitor.live')}
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-5">
          {mode === 'simulation' ? (
            ROOMS.map((room) => (
              <CameraCanvas
                key={room.id}
                roomId={room.id}
                roomLabel={room.label}
                pets={pets.filter((p) => p.room === room.id)}
              />
            ))
          ) : (
            <ImouLivePlayer />
          )}
        </div>
        <PetStatusSidebar pets={pets} metrics={metrics} feed={feed} />
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  )
}
```

- [ ] **Step 4: Open browser at `http://localhost:5173/monitor` and verify**

Kiểm tra:
- 3 camera feeds hiện rich scene (wall/floor/props)
- Thú cưng ở đúng vị trí theo state (Mochi trên bàn grooming, Buddy trong giường, Snowball trên ghế)
- Sidebar hiện 3 cards với progress bar, mood emoji, và metrics
- Activity feed có entries
- Sau 30 giây, pet chuyển state và toast xuất hiện góc phải

- [ ] **Step 5: Commit**

```bash
git add src/components/monitor/ToastContainer.jsx src/pages/Monitor.jsx src/index.css
git commit -m "feat: wire simulation engine into Monitor page with toast notifications"
```
