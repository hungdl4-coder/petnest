import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import { fetchDeviceList, fetchLiveStreamUrl, bindCamera } from '../../services/imouApi'

export default function ImouLivePlayer() {
  const videoRef = useRef(null)
  const hlsRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | binding | loading | playing | error
  const [devices, setDevices] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [statusMsg, setStatusMsg] = useState('')

  useEffect(() => {
    init()
  }, [])

  async function init() {
    try {
      setStatus('binding')
      setStatusMsg('Đang kết nối tài khoản IMOU...')

      // Try to bind the camera (safe to call even if already bound)
      try {
        await bindCamera()
      } catch (e) {
        // Error code 20002 = already bound — ignore it
        if (!e.message.includes('20002') && !e.message.includes('already')) {
          console.warn('bindCamera warning:', e.message)
        }
      }

      setStatusMsg('Đang lấy danh sách thiết bị...')
      const list = await fetchDeviceList()
      setDevices(list)

      if (list.length === 0) {
        setStatus('error')
        setErrorMsg('Không tìm thấy camera. Hãy kiểm tra lại Serial Number và đảm bảo camera đang online trong app IMOU.')
        return
      }

      setSelectedId(list[0].deviceId)
    } catch (e) {
      setStatus('error')
      setErrorMsg(e.message)
    }
  }

  useEffect(() => {
    if (!selectedId) return
    setStatus('loading')
    setStatusMsg('Đang lấy stream URL...')
    setErrorMsg('')

    fetchLiveStreamUrl(selectedId)
      .then((url) => {
        if (!url) throw new Error('Không nhận được stream URL từ IMOU')
        setStatusMsg('Đang kết nối stream...')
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
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {})
        setStatus('playing')
      })
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          setStatus('error')
          setErrorMsg('Lỗi stream: ' + data.details + '. Camera có thể đang offline.')
        }
      })
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url
      video.play().catch(() => {})
      setStatus('playing')
    } else {
      setStatus('error')
      setErrorMsg('Trình duyệt không hỗ trợ HLS. Dùng Chrome hoặc Firefox.')
    }
  }

  const currentDevice = devices.find((d) => d.deviceId === selectedId)

  return (
    <div className="bg-surface rounded-2xl border border-white/10 overflow-hidden">
      {/* Device selector — only shown when multiple cameras */}
      {devices.length > 1 && (
        <div className="px-4 py-3 border-b border-white/10 flex gap-2 flex-wrap">
          {devices.map((d) => (
            <button
              key={d.deviceId}
              onClick={() => setSelectedId(d.deviceId)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                selectedId === d.deviceId
                  ? 'bg-accent text-bg border-accent'
                  : 'border-white/20 text-muted hover:border-accent/40'
              }`}
            >
              {d.deviceName || d.deviceId}
            </button>
          ))}
        </div>
      )}

      {/* Video area */}
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          muted
          playsInline
          controls
          style={{ display: status === 'playing' ? 'block' : 'none' }}
        />

        {(status === 'binding' || status === 'loading' || status === 'idle') && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-muted text-sm">{statusMsg || 'Đang khởi tạo...'}</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center p-6">
            <div className="text-center max-w-sm">
              <div className="text-4xl mb-3">⚠️</div>
              <p className="text-foreground font-medium mb-2">Không thể kết nối camera</p>
              <p className="text-muted text-xs leading-relaxed">{errorMsg}</p>
              <button
                onClick={init}
                className="mt-4 bg-accent/10 border border-accent/30 text-accent text-xs px-4 py-2 rounded-full hover:bg-accent/20 transition-colors"
              >
                Thử lại
              </button>
            </div>
          </div>
        )}

        {status === 'playing' && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 px-2 py-1 rounded-full">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white text-xs font-mono">LIVE</span>
          </div>
        )}
      </div>

      {/* Camera info bar */}
      <div className="px-4 py-2 border-t border-white/10 flex items-center justify-between">
        <p className="text-muted text-xs">
          {currentDevice ? (currentDevice.deviceName || currentDevice.deviceId) : 'IMOU Ranger 2'}
        </p>
        {status === 'playing' && (
          <span className="text-xs text-accent font-mono">● Đang phát</span>
        )}
      </div>
    </div>
  )
}
