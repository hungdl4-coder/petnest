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
