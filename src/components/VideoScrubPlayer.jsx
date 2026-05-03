import { useRef, useEffect, useState, useCallback } from 'react'

/**
 * VideoScrubPlayer — Controla um vídeo MP4 pelo scroll.
 * O vídeo não dá play — ele avança frame a frame conforme o progresso.
 *
 * @param {string} src - Caminho do vídeo MP4
 * @param {number} progress - Progresso da animação (0 a 1)
 * @param {string} [className] - Classe CSS adicional
 * @param {function} [onReady] - Callback quando o vídeo está pronto
 */
export default function VideoScrubPlayer({
  src,
  progress = 0,
  className = '',
  onReady,
}) {
  const videoRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handleLoaded = () => {
      setReady(true)
      onReady?.()
    }

    video.addEventListener('loadedmetadata', handleLoaded)
    return () => video.removeEventListener('loadedmetadata', handleLoaded)
  }, [onReady])

  /**
   * Atualiza o currentTime do vídeo baseado no progresso
   */
  useEffect(() => {
    const video = videoRef.current
    if (!video || !ready) return

    const targetTime = progress * video.duration
    // Só atualiza se a diferença for significativa (evita micro-seeks)
    if (Math.abs(video.currentTime - targetTime) > 0.05) {
      video.currentTime = targetTime
    }
  }, [progress, ready])

  return (
    <div className={`video-scrub-container ${className}`}>
      <video
        ref={videoRef}
        src={src}
        muted
        playsInline
        preload="auto"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    </div>
  )
}
