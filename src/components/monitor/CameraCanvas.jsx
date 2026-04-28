import { useEffect, useRef, useState } from 'react'

const PETS = [
  { name: 'Mochi', emoji: '🐱', color: '#7CF5A2', x: 100, y: 100 },
  { name: 'Buddy', emoji: '🐶', color: '#FF6B6B', x: 300, y: 150 },
]

export default function CameraCanvas({ room }) {
  const canvasRef = useRef(null)
  const petsRef = useRef(PETS.map((p) => ({ ...p, vx: (Math.random() - 0.5) * 1.5, vy: (Math.random() - 0.5) * 1.5 })))
  const animRef = useRef(null)
  const [time, setTime] = useState('')

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString('vi-VN'))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = '#0D0D14'
      ctx.fillRect(0, 0, W, H)

      ctx.strokeStyle = 'rgba(124,245,162,0.05)'
      ctx.lineWidth = 1
      for (let x = 0; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
      for (let y = 0; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }

      ctx.fillStyle = 'rgba(124,245,162,0.3)'
      ctx.font = '11px monospace'
      ctx.fillText(room, 10, H - 10)

      petsRef.current.forEach((pet) => {
        pet.x += pet.vx
        pet.y += pet.vy
        if (pet.x < 30 || pet.x > W - 30) pet.vx *= -1
        if (pet.y < 30 || pet.y > H - 30) pet.vy *= -1

        ctx.shadowColor = pet.color
        ctx.shadowBlur = 20
        ctx.font = '32px serif'
        ctx.fillText(pet.emoji, pet.x - 16, pet.y + 12)
        ctx.shadowBlur = 0

        ctx.fillStyle = 'rgba(19,19,26,0.85)'
        ctx.fillRect(pet.x - 20, pet.y + 16, 56, 16)
        ctx.fillStyle = pet.color
        ctx.font = '10px monospace'
        ctx.fillText(pet.name, pet.x - 16, pet.y + 27)
      })

      animRef.current = requestAnimationFrame(draw)
    }

    animRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(animRef.current)
  }, [room])

  return (
    <div className="relative bg-bg rounded-2xl overflow-hidden border border-accent/20">
      <canvas ref={canvasRef} width={640} height={360} className="w-full" />
      <div className="absolute top-3 left-3 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-danger animate-pulse" />
        <span className="font-mono text-xs text-danger font-bold">LIVE</span>
      </div>
      <div className="absolute top-3 right-3 font-mono text-xs text-muted">{time}</div>
      <div className="absolute bottom-3 left-3">
        <span className="font-mono text-xs bg-surface/80 text-muted px-2 py-1 rounded">{room}</span>
      </div>
    </div>
  )
}
