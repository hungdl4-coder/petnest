import { useState } from 'react'
import CameraCanvas from '../components/monitor/CameraCanvas'
import PetStatusSidebar from '../components/monitor/PetStatusSidebar'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'

const ROOMS = ['Grooming Room', 'Pet Hotel', 'Waiting Area']

export default function Monitor() {
  const [mode, setMode] = useState('simulation')

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <SectionTitle label="Camera" title="Giám sát thú cưng" subtitle="Theo dõi thú cưng trực tiếp tại cửa hàng." />
        <div className="flex gap-2 flex-shrink-0">
          <Button size="sm" variant={mode === 'simulation' ? 'primary' : 'outline'} onClick={() => setMode('simulation')}>
            Simulation
          </Button>
          <Button size="sm" variant={mode === 'live' ? 'primary' : 'outline'} onClick={() => setMode('live')}>
            Live Camera
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-5">
          {mode === 'simulation' ? (
            ROOMS.map((room) => <CameraCanvas key={room} room={room} />)
          ) : (
            <div className="bg-surface rounded-2xl border border-white/10 p-12 text-center">
              <div className="text-5xl mb-4">📷</div>
              <h3 className="font-heading text-xl font-bold text-foreground mb-2">Kết nối camera IMOU</h3>
              <p className="text-muted text-sm max-w-md mx-auto">
                Tính năng live camera yêu cầu đăng nhập và kết nối tài khoản IMOU. Hiện đang ở chế độ demo.
              </p>
              <div className="mt-6">
                <Button variant="outline">Kết nối IMOU →</Button>
              </div>
            </div>
          )}
        </div>
        <PetStatusSidebar />
      </div>
    </div>
  )
}
