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
  const petsRef = useRef([]) // mirror of pets state for use in intervals (avoids side effects inside updaters)

  // Sync petsRef whenever pets change
  useEffect(() => { petsRef.current = pets }, [pets])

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

  // Temp + activity fluctuation every 5s (reads pets via petsRef — no side-effects inside setPets)
  useEffect(() => {
    const tick = setInterval(() => {
      const p = petsRef.current
      const active = p.filter((pet) => !['sleeping', 'lying_down', 'waiting'].includes(pet.state)).length
      setMetrics((m) => ({
        ...m,
        temp:     parseFloat(clamp(m.temp + (Math.random() - 0.5) * 0.4, 23, 26).toFixed(1)),
        activity: p.length > 0 ? Math.round((active / p.length) * 100) : 0,
      }))
    }, 5000)
    return () => clearInterval(tick)
  }, [])

  // Humidity fluctuation every 8s (separate interval per spec)
  useEffect(() => {
    const tick = setInterval(() => {
      setMetrics((m) => ({
        ...m,
        humidity: Math.round(clamp(m.humidity + (Math.random() - 0.5) * 2, 50, 65)),
      }))
    }, 8000)
    return () => clearInterval(tick)
  }, [])

  const dismissToast = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), [])

  return { pets, metrics, feed, toasts, dismissToast }
}
