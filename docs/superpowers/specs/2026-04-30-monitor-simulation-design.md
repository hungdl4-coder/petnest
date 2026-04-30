# Monitor Simulation Enhancement — Design Spec

**Goal:** Nâng cấp simulation từ emoji nảy tường thành camera giám sát thực tế — vừa làm marketing/trust cho khách hàng, vừa là placeholder cho live camera IMOU.

**Architecture:** Central simulation engine (custom hook) + rich Canvas renderer per room + enhanced sidebar dashboard.

**Tech Stack:** React, Canvas API, CSS animations, react-i18next (existing)

---

## 1. Simulation Engine — `src/components/monitor/useSimulation.js`

Custom hook export `useSimulation()` — single source of truth cho toàn bộ trạng thái simulation.

### Pet data structure
```js
{
  id, name, emoji, color,
  room,       // 'grooming' | 'hotel' | 'waiting'
  state,      // current sub-state
  stateTimer, // seconds remaining in current state
  mood,       // 'comfortable' | 'sleeping' | 'being_groomed' | 'just_done' | 'relaxing'
  x, y,       // canvas position
}
```

### Per-room state machines

| Room | Sub-states (cycle) | Duration |
|------|--------------------|----------|
| Grooming Room | `waiting` → `bathing` → `drying` → `done` → `waiting` | 30s → 90s → 60s → 20s |
| Pet Hotel | `sleeping` → `waking` → `eating` → `playing` → `sleeping` | 120s → 10s → 45s → 60s |
| Waiting Area | `sitting` → `looking_around` → `lying_down` → `sitting` | 30s → 15s → 45s |

### Mood mapping (positive/neutral only)
- `waiting` / `sitting` / `looking_around` → 😌 Relaxing
- `bathing` / `drying` → 🥰 Being Groomed
- `done` → 🎉 Just Done
- `sleeping` / `lying_down` → 😴 Sleeping
- `waking` / `eating` / `playing` → 😊 Happy

### Health Metrics (fluctuating)
- Nhiệt độ: 23–26°C, dao động ±0.2°C mỗi 5s
- Độ ẩm: 50–65%, dao động ±1% mỗi 8s
- Activity level: 0–100, tính từ số pets đang active state

### Activity Feed events (auto-generated)
Engine emit event khi pet chuyển state:
```js
{ time: '10:32', text: 'Mochi bắt đầu được tắm', petName: 'Mochi' }
```
Feed giữ tối đa 8 entries, mới nhất lên đầu.

### Toast Notifications
Subset của events — chỉ emit toast cho milestones: bathing start, drying done, meal served, waking up. Toast tự dismiss sau 4s.

---

## 2. Camera Canvas — `src/components/monitor/CameraCanvas.jsx`

Viết lại hoàn toàn. Canvas 640×360, mỗi room có scene riêng.

### Rich Scene Background (Canvas draw)
Mỗi frame vẽ:
1. **Wall** — gradient tối + repeating horizontal lines (texture)
2. **Floor** — repeating vertical lines (wood grain effect)
3. **Room props** theo room type:
   - Grooming: grooming table (rect + 2 legs), overhead lamp, wall shelf với tools (🧴✂️)
   - Hotel: pet bed (rounded rect), food bowl, toy ball
   - Waiting: two benches, potted plant
4. **Overhead lamp glow** — radial gradient vàng nhạt từ đèn xuống
5. **Scanline effect** — repeating horizontal lines mờ overlay (CCTV feel)
6. **HUD overlay** — `● LIVE`, room label, timestamp, recording dot

### Pet rendering (per state)
Mỗi state có visual khác nhau:
- `bathing`: emoji + water droplet particles (💧) xung quanh
- `drying`: emoji + wind lines (〰️) 
- `sleeping`: emoji + ZZZ bubble nổi lên
- `playing`: emoji bounce nhẹ + trail
- `eating`: emoji cúi xuống bowl
- `done` / `waking`: emoji + sparkle ✨

Pet có smooth position interpolation — không teleport, drift dần về target position.

### State-based positioning
Pet ở position cố định theo state (không random walk):
- `bathing`/`drying` → trên grooming table
- `sleeping` → trên bed
- `eating` → gần bowl
- `waiting`/`sitting` → giữa phòng

---

## 3. Enhanced Sidebar — `src/components/monitor/PetStatusSidebar.jsx`

Viết lại, consume `useSimulation()`.

### Sections
1. **Pet Status Cards** — name, species, mood emoji + label, current state badge, progress bar (stateTimer/stateDuration %)
2. **Health Metrics** — 3 metrics với animated number: 🌡️ Temp, 💧 Humidity, ⚡ Activity
3. **Activity Feed** — scrollable list, 8 entries, timestamp + text, mới nhất lên đầu
4. **Toast Notifications** — absolute positioned, bottom-right của Monitor page, stack tối đa 3

---

## 4. Monitor Page — `src/pages/Monitor.jsx`

Thêm toast container layer. Layout không đổi.

---

## Scope rõ ràng — KHÔNG làm
- Không thêm phòng mới (giữ 3 rooms hiện tại)
- Không animation CSS phức tạp ngoài Canvas
- Không kết nối với booking data thực
