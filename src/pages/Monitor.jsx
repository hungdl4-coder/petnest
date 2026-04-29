import { useState } from 'react'
import CameraCanvas from '../components/monitor/CameraCanvas'
import PetStatusSidebar from '../components/monitor/PetStatusSidebar'
import ImouLivePlayer from '../components/monitor/ImouLivePlayer'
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
            🔴 Live Camera
          </Button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-5">
          {mode === 'simulation' ? (
            ROOMS.map((room) => <CameraCanvas key={room} room={room} />)
          ) : (
            <ImouLivePlayer />
          )}
        </div>
        <PetStatusSidebar />
      </div>
    </div>
  )
}
