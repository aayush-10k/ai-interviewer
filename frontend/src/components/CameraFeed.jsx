import React, { useEffect, useRef, useState } from 'react'

export default function CameraFeed() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [state, setState] = useState('pending') // pending | live | denied
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true })
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setState('live')
      } catch {
        setState('denied')
      }
    }
    startCamera()
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
      }
    }
  }, [])

  return (
    <div className="fixed top-16 right-4 z-50 flex flex-col items-end gap-1">
      {/* Toggle button */}
      <button
        onClick={() => setVisible(v => !v)}
        className="text-xs text-slate-400 hover:text-white bg-slate-800 border border-slate-700 px-2 py-1 rounded transition-colors"
      >
        {visible ? 'Hide Camera' : 'Show Camera'}
      </button>

      {visible && (
        <div className="w-48 rounded-xl overflow-hidden border border-slate-700 bg-slate-900 shadow-2xl shadow-black/60">
          {/* Video or placeholder */}
          {state === 'pending' && (
            <div className="h-36 flex items-center justify-center bg-slate-900">
              <div className="w-6 h-6 border-2 border-slate-600 border-t-indigo-400 rounded-full animate-spin" />
            </div>
          )}

          {state === 'live' && (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-36 object-cover"
              style={{ transform: 'scaleX(-1)' }}
            />
          )}

          {state === 'denied' && (
            <div className="h-36 flex flex-col items-center justify-center bg-slate-900 gap-2 px-3">
              <span className="text-2xl">🚫</span>
              <p className="text-slate-500 text-xs text-center">Camera access denied</p>
            </div>
          )}

          {/* Label bar */}
          <div className="px-3 py-1.5 bg-slate-900/80 flex items-center justify-between border-t border-slate-800">
            <span className="text-slate-400 text-xs">You</span>
            {state === 'live' && (
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse-dot" />
                <span className="text-red-400 text-xs font-semibold">LIVE</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
