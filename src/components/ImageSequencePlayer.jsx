import { useRef, useEffect, useState, useCallback } from 'react'

/**
 * ImageSequencePlayer — Renderiza uma sequência de imagens num canvas,
 * controlada por um valor de progresso (0-1).
 *
 * Funciona como as páginas de produto da Apple:
 * - Pré-carrega todas as imagens
 * - Desenha o frame correto num <canvas> baseado no scroll
 * - Resultado ultra-suave
 *
 * @param {string} basePath - Caminho base das imagens (ex: "/frames/hero")
 * @param {number} frameCount - Número total de frames
 * @param {number} progress - Progresso da animação (0 a 1)
 * @param {string} [extension="jpg"] - Extensão dos arquivos
 * @param {number} [startIndex=1] - Índice inicial (1 = frame_001)
 * @param {string} [className] - Classe CSS adicional
 * @param {function} [onLoadProgress] - Callback com progresso do loading (0-1)
 * @param {function} [onReady] - Callback quando todas as imagens carregaram
 */
export default function ImageSequencePlayer({
  basePath,
  frameCount,
  progress = 0,
  extension = 'jpg',
  startIndex = 1,
  className = '',
  onLoadProgress,
  onReady,
}) {
  const canvasRef = useRef(null)
  const imagesRef = useRef([])
  const [loaded, setLoaded] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const lastFrameRef = useRef(-1)

  /**
   * Gera o nome do arquivo com padding de zeros
   * ex: frame_001.jpg, frame_012.jpg, frame_120.jpg
   */
  const getFramePath = useCallback((index) => {
    const padded = String(index).padStart(3, '0')
    return `${basePath}/frame_${padded}.${extension}`
  }, [basePath, extension])

  /**
   * Pré-carrega todas as imagens na memória
   */
  useEffect(() => {
    const images = []
    let loadedCount = 0
    let cancelled = false

    for (let i = startIndex; i < startIndex + frameCount; i++) {
      const img = new Image()
      img.src = getFramePath(i)

      img.onload = () => {
        if (cancelled) return
        loadedCount++
        const prog = loadedCount / frameCount
        setLoadProgress(prog)
        onLoadProgress?.(prog)

        if (loadedCount === frameCount) {
          setLoaded(true)
          onReady?.()
        }
      }

      img.onerror = () => {
        if (cancelled) return
        loadedCount++
        // Continua mesmo se uma imagem falhar
        console.warn(`Frame não encontrado: ${img.src}`)
        const prog = loadedCount / frameCount
        setLoadProgress(prog)
        if (loadedCount === frameCount) {
          setLoaded(true)
          onReady?.()
        }
      }

      images.push(img)
    }

    imagesRef.current = images

    return () => {
      cancelled = true
    }
  }, [basePath, frameCount, startIndex, extension, getFramePath, onLoadProgress, onReady])

  /**
   * Ajusta o tamanho do canvas ao container
   */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr

      const ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)

      // Re-draw current frame after resize
      lastFrameRef.current = -1
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  /**
   * Desenha o frame correto baseado no progresso
   */
  useEffect(() => {
    if (!loaded || imagesRef.current.length === 0) return

    const canvas = canvasRef.current
    if (!canvas) return

    // Calcula qual frame mostrar
    const frameIndex = Math.min(
      Math.floor(progress * (imagesRef.current.length - 1)),
      imagesRef.current.length - 1
    )

    // Só re-desenha se o frame mudou
    if (frameIndex === lastFrameRef.current) return
    lastFrameRef.current = frameIndex

    const ctx = canvas.getContext('2d')
    const img = imagesRef.current[frameIndex]

    if (!img || !img.complete || img.naturalWidth === 0) return

    const rect = canvas.getBoundingClientRect()

    // Cover fit — preenche o canvas mantendo proporção
    const imgRatio = img.naturalWidth / img.naturalHeight
    const canvasRatio = rect.width / rect.height

    let drawWidth, drawHeight, drawX, drawY

    if (canvasRatio > imgRatio) {
      // Canvas mais largo que a imagem
      drawWidth = rect.width
      drawHeight = rect.width / imgRatio
      drawX = 0
      drawY = (rect.height - drawHeight) / 2
    } else {
      // Canvas mais alto que a imagem
      drawHeight = rect.height
      drawWidth = rect.height * imgRatio
      drawX = (rect.width - drawWidth) / 2
      drawY = 0
    }

    ctx.clearRect(0, 0, rect.width, rect.height)
    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight)
  }, [progress, loaded])

  return (
    <div className={`image-sequence-container ${className}`} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
        }}
      />

      {/* Loading indicator */}
      {!loaded && (
        <div className="image-sequence-loading">
          <div className="image-sequence-loading-bar">
            <div
              className="image-sequence-loading-fill"
              style={{ transform: `scaleX(${loadProgress})` }}
            />
          </div>
          <span className="image-sequence-loading-text">
            Carregando imagens... {Math.round(loadProgress * 100)}%
          </span>
        </div>
      )}
    </div>
  )
}
