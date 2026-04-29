import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { fetchDeviceList, fetchLiveStreamUrl } from '../../services/imouApi'

export default function ImouLivePlayer() {
  const videoRef = useRef(null)
  const hlsRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | loading | playing | error
  const [devices, setDevices] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    setStatus('loading')
    fetchDeviceList()
      .then((list) => {
        setDevices(list)
        if (list.length > 0) setSelectedId(list[0].deviceId)
        else setStatus('error'), setErrorMsg('Chưa có thiết bị nào được liên kết với app. Vào IMOU Cloud → Resource Manage → My Resource → thêm camera.')
      })
      .catch((e) => { setStatus('error'); setErrorMsg(e.message) })
  }, [])

  useEffect(() => {
    if (!selectedId) return
    setStatus('loading')
    setErrorMsg('')

    fetchLiveStreamUrl(selectedId)
      .then((url) => {
        if (!url) throw new Error('Không lấy được stream URL')
        playHls(url)
      })
      .catch((e) => { setStatus('error'); setErrorMsg(e.message) })

    return () => {
      if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null }
    }
  }, [selectedId])

  function playHls(url) {
    const video = videoRef.current
    if (!video) return

    if (hlsRef.current) { hlsRef.current.destroy() }

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: false })
      hlsRef.current = hls
      hls.loadSource(url)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => {}); setStatus('playing') })
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) { setStatus('error'); setErrorMsg('Lỗi stream: ' + data.details) }
      })
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari native HLS
      video.src = url
      video.play().catch(() => {})
      setStatus('playing')
    } else {
      setStatus('error')
      setErrorMsg('Trình duyệt không hỗ trợ HLS. Thử Chrome hoặc Firefox.')
    }
  }

  return (
    <div className="bg-surface rounded-2xl border border-white/10 overflow-hidden">
      {/* Device selector */}
      {devices.length > 1 && (
        <div className="px-4 py-3 border-b border-white/10 flex gap-2 flex-wrap">
          {devices.map((d) => (
            <button
              key={d.deviceId}
              onClick={() => setSelectedId(d.deviceId)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${selectedId === d.deviceId ? 'bg-accent text-bg border-accent' : 'border-white/20 text-muted hover:border-accent/40'}`}
            >
              {d.deviceName || d.deviceId}
            </button>
          ))}
        </div>
      )}

      {/* Video */}
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          muted
          playsInline
          controls
          style={{ display: status === 'playing' ? 'block' : 'none' }}
        />

        {status === 'loading' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-muted text-sm">Đang kết nối camera...</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="text-center max-w-sm">
              <div className="text-4xl mb-3">⚠️</div>
              <p className="text-foreground font-medium mb-2">Không thể kết nối</p>
              <p className="text-muted text-xs leading-relaxed">{errorMsg}</p>
              <button
                onClick={() => setSelectedId((id) => id ? id + '' : id)}
                className="mt-4 text-accent text-xs hover:underline"
              >
                Thử lại
              </button>
            </div>
          </div>
        )}

        {status === 'idle' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-muted text-sm">Đang khởi tạo...</p>
          </div>
        )}

        {/* Live indicator */}
        {status === 'playing' && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 px-2 py-1 rounded-full">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white text-xs font-mono">LIVE</span>
          </div>
        )}
      </div>

      {/* Camera name */}
      {selectedId && devices.length > 0 && (
        <div className="px-4 py-2 border-t border-white/10">
          <p className="text-muted text-xs">{devices.find((d) => d.deviceId === selectedId)?.deviceName || selectedId}</p>
        </div>
      )}
    </div>
  )
}
