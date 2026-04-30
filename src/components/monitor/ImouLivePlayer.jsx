import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Hls from 'hls.js'
import { fetchDeviceList, fetchLiveStreamUrl, bindCamera } from '../../services/imouApi'

export default function ImouLivePlayer() {
  const { t } = useTranslation()
  const videoRef = useRef(null)
  const hlsRef = useRef(null)
  const [status, setStatus] = useState('idle')
  const [devices, setDevices] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [manualUrl, setManualUrl] = useState('')
  const [showManual, setShowManual] = useState(false)

  useEffect(() => { init() }, [])

  async function init() {
    setShowManual(false)
    try {
      setStatus('binding')
      setStatusMsg(t('monitor.connecting'))
      try { await bindCamera() } catch (e) {
        if (!e.message.includes('20002') && !e.message.includes('already')) console.warn('bindCamera warning:', e.message)
      }
      setStatusMsg(t('monitor.fetchingDevices'))
      const list = await fetchDeviceList()
      setDevices(list)
      if (list.length === 0) { setStatus('error'); setErrorMsg(t('monitor.noCamera')); return }
      setSelectedId(list[0].deviceId)
    } catch (e) { setStatus('error'); setErrorMsg(e.message); setShowManual(true) }
  }

  useEffect(() => {
    if (!selectedId) return
    setStatus('loading')
    setStatusMsg(t('monitor.fetchingStream'))
    setErrorMsg('')

    fetchLiveStreamUrl(selectedId)
      .then((url) => {
        if (!url) throw new Error(t('monitor.noStream'))
        setStatusMsg(t('monitor.connectingStream'))
        playHls(url)
      })
      .catch((e) => { setStatus('error'); setErrorMsg(e.message); setShowManual(true) })

    return () => { if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null } }
  }, [selectedId])

  function playHls(url) {
    const video = videoRef.current
    if (!video) return
    if (hlsRef.current) hlsRef.current.destroy()

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: false })
      hlsRef.current = hls
      hls.loadSource(url)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => {}); setStatus('playing') })
      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) { setStatus('error'); setErrorMsg(t('monitor.streamError', { details: data.details })); setShowManual(true) }
      })
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = url; video.play().catch(() => {}); setStatus('playing')
    } else {
      setStatus('error'); setErrorMsg(t('monitor.noHls'))
    }
  }

  function handleManualPlay(e) {
    e.preventDefault()
    const url = manualUrl.trim()
    if (!url) return
    setStatus('loading'); setStatusMsg(t('monitor.connectingStream')); setErrorMsg(''); setShowManual(false)
    playHls(url)
  }

  const currentDevice = devices.find((d) => d.deviceId === selectedId)

  return (
    <div className="bg-surface rounded-2xl border border-border overflow-hidden">
      {devices.length > 1 && (
        <div className="px-4 py-3 border-b border-border flex gap-2 flex-wrap">
          {devices.map((d) => (
            <button key={d.deviceId} onClick={() => setSelectedId(d.deviceId)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${selectedId === d.deviceId ? 'bg-accent text-bg border-accent' : 'border-border text-muted hover:border-accent/40'}`}>
              {d.deviceName || d.deviceId}
            </button>
          ))}
        </div>
      )}

      <div className="relative aspect-video bg-black">
        <video ref={videoRef} className="w-full h-full object-cover" muted playsInline controls
          style={{ display: status === 'playing' ? 'block' : 'none' }} />

        {(status === 'binding' || status === 'loading' || status === 'idle') && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-10 h-10 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-muted text-sm">{statusMsg || t('monitor.initializing')}</p>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex items-center justify-center p-6 overflow-y-auto">
            <div className="text-center max-w-sm w-full">
              <div className="text-3xl mb-2">⚠️</div>
              <p className="text-foreground font-medium mb-1 text-sm">{t('monitor.cannotConnect')}</p>
              <p className="text-muted text-xs leading-relaxed mb-4">{errorMsg}</p>
              {showManual && (
                <form onSubmit={handleManualPlay} className="text-left mb-3">
                  <p className="text-xs text-muted mb-2 text-center">{t('monitor.manualUrl')}</p>
                  <input type="text" value={manualUrl} onChange={(e) => setManualUrl(e.target.value)}
                    placeholder={t('monitor.urlPlaceholder')}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-xs text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent/50 mb-2"
                  />
                  <button type="submit" className="w-full bg-accent/10 border border-accent/30 text-accent text-xs px-4 py-2 rounded-full hover:bg-accent/20 transition-colors">
                    {t('monitor.playStream')}
                  </button>
                </form>
              )}
              <button onClick={init} className="text-muted text-xs underline underline-offset-2 hover:text-foreground transition-colors">
                {t('monitor.retryAuto')}
              </button>
            </div>
          </div>
        )}

        {status === 'playing' && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/60 px-2 py-1 rounded-full">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <span className="text-white text-xs font-mono">{t('monitor.live_badge')}</span>
          </div>
        )}
      </div>

      <div className="px-4 py-2 border-t border-border flex items-center justify-between">
        <p className="text-muted text-xs">
          {currentDevice ? (currentDevice.deviceName || currentDevice.deviceId) : 'IMOU Ranger 2'}
        </p>
        {status === 'playing' && <span className="text-xs text-accent font-mono">{t('monitor.playing')}</span>}
      </div>
    </div>
  )
}
